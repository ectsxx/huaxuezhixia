// Cloudflare Pages Functions. All persistence, including rate limits, is in D1.
const encoder = new TextEncoder();
const ITERATIONS = 100000;
const LIFETIME = 30 * 86400;
const COOKIE = '__Host-starlight';
const MAX_BYTES = 8192;
const routes = new Map([
  ['/api/register', 'POST'], ['/api/login', 'POST'], ['/api/logout', 'POST'],
  ['/api/sans/start','POST'], ['/api/sans/finish','POST'],
  ['/api/admin/players','POST'], ['/api/admin/delete','POST'],
  ['/api/me', 'GET'], ['/api/save', 'POST'], ['/api/save/delete', 'POST'], ['/api/leaderboard', 'GET']
]);

function reply(data, status = 200, extra = {}) {
  return Response.json(data, { status, headers: {
    'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin', ...extra
  }});
}
function fail(status, error, headers) {
  throw reply({error}, status, headers);
}

function hex(bytes) {
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
const digest = async text => hex(await crypto.subtle.digest('SHA-256', encoder.encode(text)));

async function passwordHash(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations
  }, key, 256);
  return hex(bits);
}

function cookie(token) {
  return `${COOKIE}=${token}; Path=/; Max-Age=${token ? LIFETIME : 0}; HttpOnly; Secure; SameSite=Strict`;
}
async function ticket(request) {
  const raw = request.headers.get('Cookie') || '';
  const token = raw.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}

async function body(request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    fail(415, '请使用 JSON 提交。');
  }
  if (!request.body) fail(400, '请求内容为空。');
  const reader = request.body.getReader();
  const bytes = new Uint8Array(MAX_BYTES);
  let length = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    if (length + value.byteLength > MAX_BYTES) {
      await reader.cancel();
      fail(413, '请求内容过长。');
    }
    bytes.set(value, length);
    length += value.byteLength;
  }
  let data;
  try {
    data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes.subarray(0,length)));
  } catch {
    fail(400, '请求格式不正确。');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail(400, '请求格式不正确。');
  return data;
}

// Atomic fixed windows. Only a scoped digest of the identifying value is stored.
async function limit(db, scope, key, max, seconds) {
  const now = Date.now();
  const bucket = await digest(scope + ':' + key);
  const result = await db.prepare(`
    INSERT INTO rate_limits(bucket,hits,expires_at) VALUES (?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET
      hits=CASE WHEN expires_at<=? THEN 1 ELSE hits+1 END,
      expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END
    RETURNING hits, expires_at`).bind(bucket,now+seconds*1000,now,now).first();
  if (result.hits > max) {
    fail(429,'操作太频繁，请稍后再试。', {'Retry-After': String(Math.ceil((result.expires_at-now)/1000))});
  }
}

async function who(db, token) {
  if (!token) return null;
  return db.prepare(`SELECT p.id,p.name,p.save_json,p.revision FROM players p
    JOIN sessions s ON p.id=s.player_id WHERE s.digest=? AND s.expires_at>?`)
    .bind(token, Date.now()).first();
}
function unpack(json) {
  const value = json ? JSON.parse(json) : null;
  const slots = value?.slots || [value,null,null,null,null];
  for (const save of slots) if (save && !save.story) save.story = firstCycle();
  // Keep the per-file generation even when all five files are empty.
  return {slots,slotVersions:value?.slotVersions ?? Array(5).fill(0)};
}
async function profile(db,row) {
  if (!row) return {user:null,save:null};
  const {slots,slotVersions}=unpack(row.save_json);
  const [awards,role]=await db.batch([
    db.prepare('SELECT route FROM endings WHERE player_id=?').bind(row.id),
    db.prepare('SELECT 1 FROM game_admins WHERE player_id=?').bind(row.id)
  ]);
  return {user:{name:row.name,id:row.id,admin:role.results.length>0},save:slots[0],slots,slotVersions,awards:awards.results.map(x=>x.route)};
}
async function auth(db, request, register, ip) {
  await limit(db,'auth',ip,36,600);
  const {name:raw,password} = await body(request);
  const name = typeof raw === 'string' ? raw.normalize('NFKC').trim() : '';
  if (!/^[\p{L}\p{Nd}_-]{2,16}$/u.test(name)) fail(400,'昵称需为 2–16 个字母、汉字、数字、下划线或短横线。');
  if (typeof password !== 'string' || [...password].length < 8 || [...password].length > 128 ||
      !password.trim() || /\p{Cs}/u.test(password)) fail(400,'密码需为 8–128 个字符，不能全是空白。');
  const key = name.toLowerCase();
  if (register) await limit(db,'register',ip,6,600);
  else await limit(db,'login',ip+':'+key,12,600);

  const token = random(32), ticketHash = await digest(token);
  const now = Date.now(), expires = now + LIFETIME * 1000;
  let row;
  const statements = [];
  if (register) {
    const id = random(16), salt = random(16);
    const hash = await passwordHash(password,salt,ITERATIONS);
    row = {name,id};
    statements.push(db.prepare(`INSERT INTO players(id,name,name_key,salt,password_hash,iterations,registered_at,last_login_at)
      VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(name_key) DO NOTHING`).bind(id,name,key,salt,hash,ITERATIONS,now,now));
  } else {
    row = await db.prepare(`SELECT id,name,salt,password_hash,iterations,save_json
      FROM players WHERE name_key=?`).bind(key).first();
    const hash = await passwordHash(password,row?.salt || random(16),row?.iterations || ITERATIONS);
    const valid = crypto.subtle.timingSafeEqual(encoder.encode(hash),encoder.encode(row?.password_hash || '0'.repeat(64)));
    if (!row || !valid) fail(401,'昵称或密码不正确。');
    statements.push(db.prepare('UPDATE players SET last_login_at=MAX(COALESCE(last_login_at,0),?) WHERE id=?')
      .bind(now,row.id));
  }

  // A duplicate registration inserts no session: its newly generated id does not exist.
  statements.push(
    db.prepare(`INSERT INTO sessions(digest,player_id,expires_at)
      SELECT ?,id,? FROM players WHERE id=?`).bind(ticketHash,expires,row.id),
    db.prepare('DELETE FROM sessions WHERE expires_at<=?').bind(Date.now()),
    db.prepare('DELETE FROM rate_limits WHERE expires_at<=?').bind(Date.now())
  );
  const results = await db.batch(statements);
  if (!results[0].meta.changes) fail(409,register ? '这个昵称已有人使用。' : '账号已变更，请重试。');
  return reply(await profile(db,row),200,{'Set-Cookie':cookie(token)});
}

const bounded = (n,top) => Number.isInteger(n) && n >= 0 && n <= top;
const list = (a,size,top) => Array.isArray(a) && a.length === size && a.every(n => bounded(n,top));
const indices = (a,top) => Array.isArray(a) && a.length <= 128 && a.every(n => bounded(n,top));
function firstCycle() {
  return {named:false, choices:Array(12).fill(0), ending:'', cycle:1};
}
function route(choices) {
  if (choices.includes(0)) return '';
  return choices.every(n => n===1) ? 'peace' : choices.every(n => n===2) ? 'slaughter' : 'neutral';
}
function validStory(story,stars) {
  return story && Object.keys(story).length===4 &&
    typeof story.named==='boolean' && bounded(story.cycle,2147483647) && story.cycle>0 &&
    list(story.choices,12,2) && story.choices.every((n,i) => !n || (story.named && stars[i]>0)) &&
    (story.ending==='' || story.ending===route(story.choices));
}
function validPoint(p){
 if(p==null)return true;
 const vector=(v,max)=>Array.isArray(v)&&v.length<=max&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=2147483647);
 return Object.keys(p).length===3&&Number.isSafeInteger(p.time)&&p.time>=0&&p.time<=Date.now()+86400000&&
   vector(p.map,36)&&p.map.length===36&&p.map[0]===1&&
   (p.fight===null||vector(p.fight,1200)&&p.fight.length>=39&&bounded(p.fight[0],14)&&bounded(p.fight[2],20));
}
function validated(data) {
  const s = data.save;
  if (Object.keys(data).length !== 1 || !s || !indices(s.done,11) || !list(s.stars,12,3) ||
      !list(s.errors,12,2147483647) || !indices(s.gems,35) || !bounded(s.at,11) ||
      Object.keys(s).length!==(Object.hasOwn(s,"point")?8:7) || !validPoint(s.point) || !bounded(s.hp,20) || s.hp===0 || !validStory(s.story,s.stars)) {
    fail(400,'存档格式或数值不正确。');
  }
  return s;
}

function merge(old,s) {
  const best = (key) => s[key].map((n,i) => Math.max(n,old?.[key][i] ?? 0));
  const stars = best('stars');
  const done = stars.flatMap((n,i) => n > 0 ? [i] : []);
  const gems = [...new Set([...(old?.gems ?? []), ...s.gems])].sort((a,b) => a-b);
  // Scores and pickups span cycles. A late save from an older run must not
  // teleport the player back or replace an encounter's first decision.
  const prior = old?.story;
  const stale = prior && (s.story ? prior.cycle > s.story.cycle : prior.named || prior.cycle > 1);
  const behind=prior?.cycle===s.story.cycle && prior.choices.some((x,i)=>x && !s.story.choices[i]);
  const delayed=prior?.cycle===s.story.cycle&&prior.choices.every((x,i)=>x===s.story.choices[i])&&old.point?.time>s.point?.time&&!s.story.ending;
  const slot = stale || behind || delayed ? old : s;
  let story = slot.story || firstCycle();
  if (prior && prior.cycle === s.story?.cycle) {
    const choices = prior.choices.map((n,i) => n || s.story.choices[i]);
    const ending = prior.ending || (s.story.ending===route(choices) ? s.story.ending : '');
    story = {named:prior.named || s.story.named, choices, ending, cycle:prior.cycle};
  }
  return {done,stars,errors:best('errors'),gems,at:slot.at,hp:slot.hp || 20,story,point:slot.point??null};
}

async function saveProgress(db, request, token, deleting) {
  let player = await who(db,token);
  if (!player) fail(401,'请先登录。');
  const expected = request.headers.get('X-Save-User');
  if(request.headers.get('X-Save-Generation')!=='4')fail(409,'存档已重置，请刷新游戏后开始。');
  if (request.headers.get('X-Player-Id') !== player.id || expected !== encodeURIComponent(player.name)) {
    fail(409,'当前账号已切换，请重新加载存档。');
  }
  await limit(db,'save',player.id,60,60);
  const payload = await body(request);
  // A legacy client always writes the first file. Never merge across files.
  const slot = Object.hasOwn(payload,'slot') ? payload.slot : deleting ? null : 0;
  if (!bounded(slot,4)) fail(400,'存档位无效。');
  const version = Object.hasOwn(payload,'slotVersion') ? payload.slotVersion : deleting ? null : 0;
  if (!bounded(version,Number.MAX_SAFE_INTEGER)) fail(400,'存档版本无效。');
  delete payload.slot;
  delete payload.slotVersion;
  if (deleting && Object.keys(payload).length) fail(400,'删除请求格式不正确。');
  const input = deleting ? null : validated(payload);
  for (let attempt=0; attempt<5; attempt++) {
    const {slots,slotVersions} = unpack(player.save_json);
    // Re-check after every concurrent write; a retry must never recreate a deleted run.
    if (version !== slotVersions[slot]) return reply({code:'SLOT_CHANGED',error:'存档已在其他设备上重置。',slot,slotVersion:slotVersions[slot],save:slots[slot]},409);
    if (deleting) slotVersions[slot]++;
    const save = slots[slot] = deleting ? null : merge(slots[slot],input);
    const now = Date.now(), json=JSON.stringify({slots,slotVersions});
    const write = db.prepare(`UPDATE players SET save_json=?,revision=revision+1
      WHERE id=? AND revision=? AND EXISTS
        (SELECT 1 FROM sessions WHERE digest=? AND player_id=players.id AND expires_at>?)`)
      .bind(json,player.id,player.revision,token,now);
    const batch=[write];
    if(save?.story.ending)batch.push(db.prepare(`INSERT OR IGNORE INTO endings(player_id,route,earned_at)
      SELECT id,?,? FROM players WHERE id=? AND save_json=? AND revision=?`)
      .bind(save.story.ending,now,player.id,json,player.revision+1));
    const [result] = await db.batch(batch);
    if (result.meta.changes) return reply({save,slot,slotVersion:slotVersions[slot]});
    player = await who(db,token);
    if (!player) fail(401,'登录已失效，请重新登录。');
  }
  fail(503,'另一个设备正在同步，请稍后重试。');
}

const PAGE_SIZE = 20;
async function managePlayers(db,request,token,path) {
  if (!token) fail(401,'请先登录。');
  const actor = await db.prepare(`SELECT p.id,p.name,a.player_id AS admin
    FROM sessions s JOIN players p ON p.id=s.player_id
    LEFT JOIN game_admins a ON a.player_id=p.id
    WHERE s.digest=? AND s.expires_at>?`).bind(token,Date.now()).first();
  if (!actor) fail(401,'登录已失效，请重新登录。');
  if (!actor.admin) fail(403,'只有管理员可以进行此操作。');
  if (request.headers.get('X-Player-Id')!==actor.id ||
      request.headers.get('X-Save-User')!==encodeURIComponent(actor.name)) {
    fail(409,'账号已切换，请重新登录。');
  }
  const input = await body(request);
  if (path === '/api/admin/players') {
    await limit(db,'admin-list',actor.id,90,60);
    const {query='',page=1}=input;
    if (typeof query!=='string' || query.length>64 || !bounded(page,1000000) || !page)
      fail(400,'请输入有效的昵称或页码。');
    const key=query.normalize('NFKC').trim().toLowerCase();
    // Compute global placement before filtering by name, including places beyond the public top 50.
    const [count,players]=await db.batch([
      db.prepare('SELECT COUNT(*) AS n FROM players WHERE instr(name_key,?)>0').bind(key),
      db.prepare(`WITH ranked AS (
          SELECT player_id,boss,hp,ROW_NUMBER() OVER (PARTITION BY boss ORDER BY hp DESC,won_at,player_id) AS place
          FROM challenge_scores
        )
        SELECT p.id,p.name,p.registered_at AS registeredAt,p.last_login_at AS lastLoginAt,
          r.place,r.hp,f.place AS floweyPlace,f.hp AS floweyHp,
          e.place AS asrielPlace,e.hp AS asrielHp,a.player_id IS NOT NULL AS admin
        FROM players p LEFT JOIN ranked r ON r.player_id=p.id AND r.boss='sans'
        LEFT JOIN ranked f ON f.player_id=p.id AND f.boss='flowey'
        LEFT JOIN ranked e ON e.player_id=p.id AND e.boss='asriel'
        LEFT JOIN game_admins a ON a.player_id=p.id
        WHERE instr(p.name_key,?)>0 ORDER BY p.registered_at DESC,p.name_key
        LIMIT ? OFFSET ?`).bind(key,PAGE_SIZE,(page-1)*PAGE_SIZE)
    ]);
    return reply({page,pageSize:PAGE_SIZE,total:count.results[0].n,
      rows:players.results.map(p=>({...p,admin:!!p.admin}))});
  }

  const {id,name,password}=input;
  if (typeof id!=='string' || !/^[a-f0-9]{32}$/.test(id) || typeof name!=='string' ||
      !name || name.length>32 || typeof password!=='string' || !password || password.length>256)
    fail(400,'请填写目标账号名和管理员密码。');
  if (id===actor.id) fail(403,'不能删除管理员账号。');
  await limit(db,'admin-delete',actor.id,6,300);
  const own=await db.prepare('SELECT salt,password_hash,iterations FROM players WHERE id=?').bind(actor.id).first();
  if (!own) fail(401,'登录已失效，请重新登录。');
  const check=await passwordHash(password,own.salt,own.iterations);
  if (!crypto.subtle.timingSafeEqual(encoder.encode(check),encoder.encode(own.password_hash)))
    fail(422,'管理员密码不正确。');
  // Check identity, session and both roles at the instant of deletion.
  const deleted=await db.prepare(`DELETE FROM players WHERE id=? AND name=? AND id<>?
    AND NOT EXISTS (SELECT 1 FROM game_admins WHERE player_id=players.id)
    AND EXISTS (SELECT 1 FROM sessions s JOIN game_admins a ON a.player_id=s.player_id
      WHERE s.digest=? AND s.player_id=? AND s.expires_at>?)`)
    .bind(id,name,actor.id,token,actor.id,Date.now()).run();
  if (!deleted.meta.changes) fail(404,'账号名不匹配、账号已变更或受保护，请刷新后重试。');
  return reply({ok:true});
}

const challenges = new Map([
  ['sans', {turns:24, minMs:175000}],
  ['flowey', {turns:7, minMs:55000}],
  ['asriel', {turns:10, minMs:55000}]
]);
function checkBoss(boss) {
  if (!challenges.has(boss)) fail(400,'请选择有效的挑战对手。');
  return challenges.get(boss);
}

async function leaderboard(db, token, boss) {
  const player=await who(db,token);
  if(!player) fail(401,'请先登录。');
  checkBoss(boss);
  const top=db.prepare(`SELECT p.name,b.hp FROM challenge_scores b JOIN players p ON p.id=b.player_id
    WHERE b.boss=? ORDER BY b.hp DESC,b.won_at,b.player_id LIMIT 50`).bind(boss);
  const rank=db.prepare(`SELECT 1+(SELECT COUNT(*) FROM challenge_scores b WHERE b.boss=m.boss AND
    (b.hp>m.hp OR (b.hp=m.hp AND (b.won_at,b.player_id)<(m.won_at,m.player_id)))) AS place
    FROM challenge_scores m WHERE m.boss=? AND m.player_id=?`).bind(boss,player.id);
  const [scores,mine]=await db.batch([top,rank]);
  return reply({boss,rows:scores.results,me:mine.results[0]?.place??null});
}

async function sans(db,request,token,start) {
  const p=await who(db,token);
  if(!p) fail(401,'请先登录。');
  if (request.headers.get('X-Player-Id')!==p.id) fail(409,'当前账号已切换。');
  const now=Date.now();
  await limit(db,'duel',p.id,40,60);
  const input=start && !request.body ? {} : await body(request);
  const {boss='sans'}=input;
  const rules=checkBoss(boss);
  const legacy=boss==='sans';
  if(start){
    const run=random(16);
    const create=legacy
      ? db.prepare(`INSERT INTO sans_challenges(player_id,run_id,started) VALUES(?,?,?)
          ON CONFLICT(player_id) DO UPDATE SET run_id=excluded.run_id,started=excluded.started`).bind(p.id,run,now)
      : db.prepare(`INSERT INTO boss_challenges(player_id,boss,run_id,started) VALUES(?,?,?,?)
          ON CONFLICT(player_id,boss) DO UPDATE SET run_id=excluded.run_id,started=excluded.started`).bind(p.id,boss,run,now);
    await create.run();
    return reply({boss,run});
  }
  const {run,hp,turns,hits}=input;
  if(typeof run!=='string'||!/^[0-9a-f]{32}$/.test(run)||!bounded(hp,20)||hp<1||
    !bounded(turns,10000)||turns<rules.turns||!bounded(hits,10000)||
    (legacy&&hp>26-2*hits)||hp<20-2*hits||hp%2)
      fail(400,'挑战结果无效。');
  const match='player_id=? AND run_id=? AND started BETWEEN ? AND ?'+(legacy?'':' AND boss=?');
  const params=[p.id,run,now-7200000,now-rules.minMs];
  if(!legacy) params.push(boss);
  const write=legacy
    ? db.prepare(`INSERT INTO sans_best(player_id,hp,won_at)
        SELECT player_id,?,? FROM sans_challenges WHERE ${match}
        ON CONFLICT(player_id) DO UPDATE SET hp=excluded.hp,won_at=excluded.won_at
        WHERE excluded.hp>sans_best.hp`)
    : db.prepare(`INSERT INTO boss_best(player_id,boss,hp,won_at)
        SELECT player_id,boss,?,? FROM boss_challenges WHERE ${match}
        ON CONFLICT(player_id,boss) DO UPDATE SET hp=excluded.hp,won_at=excluded.won_at
        WHERE excluded.hp>boss_best.hp`);
  const [record,used,best]=await db.batch([
    write.bind(hp,now,...params),
    db.prepare((legacy?'DELETE FROM sans_challenges WHERE ':'DELETE FROM boss_challenges WHERE ')+match).bind(...params),
    db.prepare('SELECT hp FROM challenge_scores WHERE player_id=? AND boss=?').bind(p.id,boss)
  ]);
  if(!used.meta.changes) fail(422,'挑战记录已失效，请重新挑战。');
  return reply({boss,best:best.results[0].hp,improved:!!record.meta.changes});
}

export async function onRequest({request,env}) {
  try {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = routes.get(path);
    if (!method) fail(404,'接口不存在。');
    if (method !== request.method) fail(405,'请求方法不支持。',{Allow:method});
    if (method === 'POST' && (request.headers.get('Origin') !== url.origin ||
        ['cross-site','same-site'].includes(request.headers.get('Sec-Fetch-Site')))) {
      fail(403,'请在游戏页面内操作。');
    }
    const db = env.DB;
    if (!db) fail(503,'云端服务暂不可用。');
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    if (path === '/api/register' || path === '/api/login') {
      return await auth(db,request,path === '/api/register',ip);
    }
    const token = await ticket(request);
    if (path === '/api/me') return reply(await profile(db,await who(db,token)));
    if (path === '/api/save' || path === '/api/save/delete') return await saveProgress(db,request,token,path.endsWith('/delete'));
    if (path.startsWith('/api/admin/')) return await managePlayers(db,request,token,path);
    if (request.headers.has('X-Save-User')) {
      const current = await who(db,token);
      if (!current) fail(401,'登录已失效，请重新登录。');
      if (request.headers.get('X-Save-User') !== encodeURIComponent(current.name)) {
        fail(409,'当前账号已切换，请重新登录。');
      }
    }
    if(path.startsWith('/api/sans/')) return await sans(db,request,token,path.endsWith('/start'));
    if (path === '/api/leaderboard') return await leaderboard(db,token,url.searchParams.get('boss')??'sans');
    if (token) await db.prepare('DELETE FROM sessions WHERE digest=?').bind(token).run();
    return reply({ok:true},200,{'Set-Cookie':cookie('')});
  } catch (error) {
    if (error instanceof Response) return error;
    return reply({error:'云端服务暂不可用，请稍后重试。'},503);
  }
}
