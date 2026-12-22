(() => {
'use strict';
const $=q=>document.querySelector(q), stage=$('#stage'), cv=$('#scene'),g=cv.getContext('2d',{alpha:false}), panel=$('#panel'), shade=$('#shade'), hud=$('#hud'), note=$('#note'), touch=$('#touch'), home=$('#home'), tools=$('#tools');
const svg={
 save:'<path d="M3 3h14l4 4v14H3zM7 3v7h9V3M7 21v-7h10v7"/>',
 rank:'<path d="M6 3h12v5c0 10-12 10-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v4m-5 1h10"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>',
 heart:'<path fill="#ff344b" stroke="none" d="M2 5h3V3h5v3h4V3h5v2h3v8h-3v3h-3v3h-3v3h-2v-3H8v-3H5v-3H2z"/>',
 home:'<path d="M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V10"/>',
 play:'<path fill="currentColor" d="M5 2L22 12 5 22Z"/>',
 book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/>',
 gear:'<path d="M10 2h4l.7 2.7 2.2 1.2 2.7-.7 2 3.5-2 2.1v2.4l2 2.1-2 3.5-2.7-.7-2.2 1.2L14 22h-4l-.7-2.7-2.2-1.2-2.7.7-2-3.5 2-2.1v-2.4l-2-2.1 2-3.5 2.7.7 2.2-1.2z"/><circle cx="12" cy="12" r="3.3"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',pause:'<path stroke-width="4" d="M8 4v16M16 4v16"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
 left:'<path d="m16 4-8 8 8 8"/>',right:'<path d="m8 4 8 8-8 8"/>',
 jump:'<path d="m4 12 8-8 8 8m-8-8v17"/>',dash:'<path d="m12 2-8 12h7l-1 8 10-13h-7z"/>',
 star:'<path fill="currentColor" d="m12 2 2.5 6.5L22 12l-7.5 3.5L12 22l-2.5-6.5L2 12l7.5-3.5Z"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+svg[k]+'</svg>';
const btn=(a,k,h)=>'<button class="icon" data-do="'+a+'" aria-label="'+h+'" title="'+h+'">'+icon(k)+'</button>';
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const {min,max,sin,cos,hypot,floor,round,abs,PI}=Math, clamp=(a,b,c)=>min(c,max(a,b)), TAU=2*PI;
let W,H,mobile=false,gateFoot=0;
function positionGate(){
 if(stage.dataset.mode!=='gate'||!panel.classList.contains('so-gate'))return;
 const y=panel.getBoundingClientRect().top-15;
 gateFoot=clamp(y/stage.clientHeight,.29,.61);
}
new ResizeObserver(positionGate).observe(panel);
function resize(){
 let ratio=stage.clientWidth/stage.clientHeight;
 let sc=ratio<1.15?max(320/stage.clientWidth,410/stage.clientHeight):max(360/stage.clientHeight,480/stage.clientWidth);
 W=cv.width=round(stage.clientWidth*sc);H=cv.height=round(stage.clientHeight*sc);
 g.imageSmoothingEnabled=false;Scenery.clear()
}

const arena=$('#battle'), begin=$('#begin'), pop=$('#toast');
const names=['落花庭院','回声长廊','雪松岔口','雪镇南门','悬索桥','晶簇研究站','蛛丝茶室','蒸汽闸口','冷却池','直播舞台','金色长廊','王座花园'];
// Do not resurrect a deleted player's legacy offline progress on re-registration.
try{for(const k of Object.keys(localStorage)) if(/^lamp\.v1\.((v3\.)?(account\.|last\.)|save$)/.test(k))localStorage.removeItem(k)}catch{}
const defaults={music:.48,sfx:.72,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
 keys:{left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',use:'KeyE',dash:'ShiftLeft',item:'Space',map:'KeyM',book:'KeyB',pause:'Escape'}};
function read(key){try{return JSON.parse(localStorage.getItem('lamp.v1.'+key))}catch{return null}}
function store(key,data){try{localStorage.setItem('lamp.v1.'+key,JSON.stringify(data));return true}catch{return false}}
const config={...defaults,...read('options'),keys:{...defaults.keys,...read('options')?.keys}};
let muted=!!read('muted'), mode='gate', modal='', world=null, battle=null, user=null;
let time=1.3, prev=0, chosen=0, selected=0, back=null, hudKey='', toastTimer, cloudTimer, activeRun=false;
let held={}, pressed={}, keydown=new Map(), fingers=new Map(), lastFocus;
let playerId="",awards=new Set(),challenge=false,runTicket=null,duelId=0,slot=0,files=Array(5).fill(null);
const localKey=(i=slot,version=Cloud.slotVersion(i))=>'v4.account.'+playerId+(i?'.slot.'+i:'')+(version?'.rev.'+version:'');
function discardOldFile(i){
 const version=Cloud.slotVersion(i);
 if(!version)return;
 const base='lamp.v1.'+localKey(i,0),prefix=base+'.rev.';
 try{
  localStorage.removeItem(base);
  for(const key of Object.keys(localStorage))if(key.startsWith(prefix)&&Number(key.slice(prefix.length))<version)localStorage.removeItem(key);
 }catch{}
}
let lab=null,taps=0;
function exitLab(){
 if(!lab)return;
 clearTimeout(cloudTimer);leave();
 const original=lab;lab=null;taps=0;
 files=original.files;awards=original.awards;selectFile(original.slot);toolbar();
 notify('测试已关闭，已恢复正式存档。');
}
function symbolEntry(){
 sheet('naming','输入符号','<form id="nameform"><input autofocus name="sigil" inputmode="numeric" maxlength="12" aria-label="符号" autocomplete="off" placeholder="∗ ∗ ∗ ∗ ∗ ∗"><p role="status" class="after">△　○　✧</p><div class="actions"><button type="submit" class="gold">确认</button></div></form>');
 const form=$('#nameform'),box=form.elements.sigil;
 form.onsubmit=e=>{
  e.preventDefault();
  if(box.value.normalize('NFKC').trim()!=='114514'){Sonic.play('wrong');form.querySelector('p').textContent='没有回应。';box.select();return}
  lab={files,awards,slot};files=files.map(s=>s?validated(s):null);awards=new Set(awards);save=files[slot]||validated();
  close();Sonic.play('puzzle');notify('测试已开启 · 进度仅本次有效，可在设置中关闭。');
 };
}
stage.addEventListener('click',e=>{
 if(!user||mode!=='home'||modal||lab||e.target.closest('button,input')||!Scenery.zones)return;
 const rect=cv.getBoundingClientRect(),x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height;
 const [a,b,w,h]=taps<10?Scenery.zones.person:Scenery.zones.tower;
 if(x<a||x>a+w||y<b||y>b+h)return;
 taps++;
 if(taps===10)Sonic.play('shock');
 if(taps===20){taps=10;Sonic.play('open');symbolEntry()}
});
function selectFile(i){
 slot=i;save=files[i]||validated();
 if(!lab)store('v4.last.'+playerId,i);
}
function slots(focus=slot){
 const fromPause=activeRun;
 sheet('files','选择存档','<div class="filelist">'+files.map((s,i)=>{
  const t=s?.story,r=t?.ending||t&&Story.route(t.choices);
  const f=s?.point?.fight;
  const title=f&&Number.isInteger(f[0])&&Number.isInteger(f[1])&&Number.isInteger(f[2])?Story.faces[f[0]]+' · 第 '+f[1]+' 回合　HP&nbsp;'+f[2]+'/20':s?areas[floor(s.at/2)]+' · '+names[s.at]+'　HP&nbsp;'+s.hp+'/20':'空存档';
  const sub=s?'第 '+t.cycle+' 周目　'+t.choices.filter(Boolean).length+'/12　'+(r?Story.finals[r].label+'线'+(t.ending?' · 完结':' · 终战'):'样本 '+s.gems.length+'/36'):'为坠落的人类命名';
  const remove=s&&!lab?'<button data-do="delete-file" data-slot="'+i+'" aria-label="删除存档 '+ord(i)+'">删除</button>':'';
  return '<div class="file-row"><button data-do="file" data-slot="'+i+'" aria-pressed="'+(i===slot)+'"><b>'+ord(i)+'</b><span><strong>'+title+'</strong><small>'+sub+'</small></span><i>'+(s?(fromPause&&slot===i?'当前':'读取'):'新建')+'</i>'+icon('right')+'</button>'+remove+'</div>';
 }).join('')+'</div><p class="after">暂停菜单可随时存档　·　五档共用结局成就</p>',fromPause?pause:null);
 panel.querySelector('[data-do=file][data-slot="'+focus+'"]').focus({preventScroll:true});
}
function confirmDelete(i){
 if(lab||!files[i])return;
 const s=files[i];
 sheet('delete-file','删除存档 '+ord(i)+'？','<p class="lead">第 '+s.story.cycle+' 周目　·　'+names[s.at]+'　·　样本 '+s.gems.length+'/36</p>'+
  '<p>此存档的云端进度和本机副本将永久删除，无法恢复。其他存档、账号、排行榜成绩和结局成就都会保留。</p>'+
  '<p role="alert" hidden></p><div class="actions">'+button('cancel-delete','取消',true)+
  '<button class="ghost" data-do="confirm-delete" data-slot="'+i+'">确认删除</button></div>',()=>slots(i));
}
async function deleteFile(i){
 if(modal!=='delete-file'||lab||!files[i])return;
 const confirm=panel.querySelector('[data-do=confirm-delete]');
 modal='deleting';
 for(const b of panel.querySelectorAll('button'))b.disabled=true;
 confirm.textContent='删除中…';
 try{
  await Cloud.deleteFile(i);
  if(modal==='deleting')slots(i);
 }catch(error){
  if(!confirm.isConnected)return;
  modal='delete-file';
  for(const b of panel.querySelectorAll('button'))b.disabled=false;
  confirm.textContent='确认删除';
  const alert=panel.querySelector('[role=alert]');
  alert.hidden=false;alert.textContent=error.message;
  panel.querySelector('[data-do=cancel-delete]').focus();
 }
}
function loadFile(i){
 if(activeRun&&i===slot){close();return}
 if(activeRun)leave();else close();
 selectFile(i);toolbar();
 if(save.story.ending)ending();else if(save.story.named)enter();else nameEntry();
}

const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const ord=i=>String(i+1).padStart(2,'0');
const total=a=>a.reduce((sum,v)=>sum+v,0);


delete config.keys.jump;
if(Object.values(config.keys).filter(c=>c===config.keys.item).length>1)config.keys.item=Array.from('QITRXV').map(s=>'Key'+s).find(k=>!Object.values(config.keys).includes(k));
const areas=['遗迹','雪域','瀑布','热域','核心','城堡'];
const count=()=>save.story.choices.filter(Boolean).length;
const route=()=>Story.route(save.story.choices);
const newStory=(cycle=1)=>({named:false,cycle,choices:Array(12).fill(0),ending:''});
function validated(s){
 const safe=(v,top)=>Number.isInteger(v)?clamp(v,0,top):0;
 const stars=seq(12,i=>safe(s?.stars?.[i],3)), t=s?.story;
 const story=newStory(safe(t?.cycle,2147483647)||1);
 story.named=t?.named===true;
 if(story.named)story.choices=seq(12,i=>stars[i]?safe(t.choices?.[i],2):0);
 if(t?.ending&&t.ending===Story.route(story.choices))story.ending=t.ending;
 return {stars,done:stars.flatMap((v,i)=>v?[i]:[]),errors:seq(12,i=>safe(s?.errors?.[i],2147483647)),
 gems:[...new Set(Array.isArray(s?.gems)?s.gems.filter(n=>Number.isInteger(n)&&n>=0&&n<36):[])],
 at:safe(s?.at,11),hp:safe(s?.hp,20)||20,story,point:story.named&&Array.isArray(s?.point?.map)&&s.point.map.length===36&&s.point.map.every(Number.isFinite)?JSON.parse(JSON.stringify(s.point)):null};
}
function combine(remote,local,active=false){
 const r=validated(remote), l=validated(local);
 const t=!remote||l.story.cycle>r.story.cycle||l.story.cycle===r.story.cycle&&(active||l.story.choices.filter(Boolean).length>r.story.choices.filter(Boolean).length||l.story.choices.filter(Boolean).length===r.story.choices.filter(Boolean).length&&(l.point?.time||0)>(r.point?.time||0))?l:r;
 const base=r.story.cycle>=l.story.cycle?r:l;
 const story={...base.story};
 if(r.story.cycle===l.story.cycle){
  story.named=r.story.named||l.story.named;
  story.choices=r.story.choices.map((n,i)=>n||l.story.choices[i]);
  story.ending=r.story.ending||l.story.ending;
 }
 return validated({...t,story,stars:r.stars.map((n,i)=>max(n,l.stars[i])),errors:r.errors.map((n,i)=>max(n,l.errors[i])),gems:[...r.gems,...l.gems]});
}
let save=validated(),warned=false,finale='',typing=null,lastSong='';
function persist(now=false){
 if(!user||modal==='deleting'&&Number(panel.querySelector('[data-do=confirm-delete]')?.dataset.slot)===slot)return;
 if(activeRun&&world&&!challenge&&save.story.named){
   const map=world.snapshot();
   save.at=map[1];
   save.point={map,time:Date.now(),fight:mode==='battle'&&battle?battle.snapshot():null};
 }
 hudKey='';files[slot]=save;if(lab)return;
 if(!store(localKey(),save)&&!warned){warned=true;notify('浏览器未能保存进度，请检查存储权限。')}
 clearTimeout(cloudTimer);
 if(now)return Cloud.push(save,slot);else{
  const i=slot,s=save,version=Cloud.slotVersion(i);
  cloudTimer=setTimeout(()=>{if(version===Cloud.slotVersion(i))Cloud.push(s,i)},700);
 }
}
async function saveNow(){
 if(!activeRun||challenge||!world||!['world','battle'].includes(mode))return;
 const i=slot,uid=playerId,practice=lab,version=Cloud.slotVersion(i);
 const pending=persist(true), stamp=save.point?.time;
 if(practice){notify('进度已暂存，关闭测试后恢复正式存档。');return}
 const local=read(localKey(i))?.point?.time===stamp;
 notify(local?'已存到本机，正在同步…':'正在同步存档…');
 const ok=await pending;
 if(uid!==playerId||i!==slot||lab!==practice||version!==Cloud.slotVersion(i))return;
 notify(ok?'存档 '+ord(i)+' 已同步到云端':local?'已存到本机，云端待同步':'保存失败，请重试');
 if(ok)Sonic.play('heal');
}
function notify(msg){
 clearTimeout(toastTimer);pop.textContent=msg;pop.hidden=false;
 toastTimer=setTimeout(()=>pop.hidden=true,2700);
}
function syncMix(){Sonic.mix(muted?0:config.music,muted?0:config.sfx);stage.classList.toggle('still',config.reduced)}
function unpress(){battle?.clearTouches?.();held={};pressed={};keydown.clear();fingers.clear();touch.querySelectorAll('.on').forEach(el=>el.classList.remove('on'))}
function setMode(next){
 mode=next;stage.dataset.mode=mode;
 (mode==='gate'?shade:home).prepend($('.brand'));home.hidden=mode!=='home';hud.hidden=mode!=='world';note.hidden=true;
 arena.hidden=mode!=='battle';hudKey='';unpress();toolbar();soundtrack()
}
function toolbar(){
 const acc='<button class="ghost account" data-do="account">'+icon('user')+'<span></span></button>';
 tools.innerHTML=mode==='home'?acc+btn('mute',muted?'mute':'volume',muted?'打开声音':'静音')+
 (document.fullscreenEnabled?btn('full','full','全屏'):''):mode==='world'?btn('map','map','地下城地图')+btn('book','book','元素图鉴')+btn('pause','pause','暂停'):
 mode==='battle'?btn('pause','pause','暂停'):'';
 if(mode==='home'){
  tools.querySelector('span').textContent=user;
  begin.disabled=false;begin.innerHTML=icon('heart')+'剧情模式';
  $('#awardTally').textContent=awards.size+'/3';
 }
 touch.hidden=mode!=='world'||!mobile;
}
function flash(){
 if(!config.reduced)$('#flare').animate([{opacity:.6},{opacity:0}],{duration:460,easing:'ease-out'});
}
function close(){
 if(!modal&&shade.hidden)return;stopTyping();
 modal='';back=null;shade.hidden=true;panel.className='';panel.replaceChildren();
 panel.removeAttribute('data-listening');unpress();stage.classList.remove('dialog');
 for(const n of [tools,hud,home,touch,arena])n.inert=false;
 if(mode==='home'&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
 else document.activeElement?.blur();
}
function returnTo(){if(modal==='deleting')return;const f=back;close();if(f)f()}
function open(kind,label,goBack=null){
 clearTimeout(toastTimer);pop.hidden=true;
 stopTyping();if(!modal)lastFocus=document.activeElement;
 modal=kind;back=goBack;unpress();shade.hidden=false;
 for(const n of [tools,hud,home,touch,arena])n.inert=true;
 stage.classList.add('dialog');panel.className='';panel.replaceChildren();panel.setAttribute('aria-label',label);
 panel.scrollTop=0;
}
const button=(action,label,primary=false)=>'<button class="'+(primary?'gold':'ghost')+'" data-do="'+action+'">'+label+'</button>';
function sheet(kind,title,body,goBack=null,dismiss=true){
 open(kind,title,goBack);
 panel.className='paper '+kind;
 panel.innerHTML='<div class="paper-inner"><header>'+icon('star')+'<h2>'+title+'</h2><i></i>'+(dismiss?btn('close','close','关闭'):'')+'</header>'+body+'</div>';
 (panel.querySelector('[autofocus],.gold')||panel.querySelector('button'))?.focus({preventScroll:true});
}


function enter(first=false){
 if(!user||!save.story.named)return;close();challenge=false;activeRun=true;finale='';if(first)Sonic.play('land');
 world=createWorld({save,config,inspect({title,lines,id=-1,heal=false}){
  if(heal){save.hp=20;persist(true);Sonic.play('heal')}
  dialogue(lines.map(s=>[id,s,title]),close,'收起');
 },collect(id){
  if(!save.gems.includes(id)){save.gems.push(id);save.hp=20;persist();notify('样本 '+save.gems.length+' / 36　·　HP 已恢复')}
 },arrive(i){
  if(i===save.at)return;
  if(floor(i/2)!==floor(save.at/2))notify('抵达 · '+areas[floor(i/2)]);
  save.at=i;soundtrack();persist();
 }});
 const resume=save.point?.fight;
 const ok=world.restore(save.point?.map);setMode('world');
 if(ok&&!first&&Array.isArray(resume)&&!save.story.ending){
    const id=resume[0],r=route(),finalId=r&&Story.finals[r].id;
    if(id===count()&&id<12||id===finalId&&(id!==14||world.atJudgment)){
      chosen=id>=12?11:id;finale=id>=12?r:'';fight(resume);pause();return;
    }
 }
 persist(true);flash();updateHUD();if(first)dialogue(Story.arrival,close,'起身探索');
}
function leave(){
 challenge=false;duelId++;
 if(activeRun)persist(true);
 battle?.destroy();battle=null;world=null;activeRun=false;close();setMode('home');flash();
}
function sansAtThrone(){
 return world.near===11&&!save.story.ending&&route()==='slaughter';
}
function updateHUD(){
 const i=world.index,n=world.near, done=count(),prompt=world.prompt||'',task=world.objective||'';
 const marker=[world.roomName,n,i,save.hp,save.gems.length,done,save.story.ending,mobile,config.keys.use,prompt,task].join('-');
 if(hudKey===marker)return;
 hudKey=marker;
 hud.innerHTML='<div class="location"><strong>'+ (world.roomName||(world.music==='home'?'Toriel 的家':areas[floor(i/2)]))+'</strong><span>'+icon('heart')+save.hp+'/20</span><span>签名 '+done+'/12</span></div><div id="mission"></div>';
 $('#mission').textContent=task;
 const label=sansAtThrone()?'':prompt||(n>=0?['交谈','回访','查看痕迹'][save.story.choices[n]]+' · '+Story.faces[n]:'');
 if(label)note.innerHTML='<button class="prompt" data-do="use">'+(mobile?'':'<kbd>'+keyLabel(config.keys.use)+'</kbd>')+label+icon('right')+'</button>';
 else note.innerHTML=mobile?'':[['up','left','down','right','移动'],['dash','冲刺'],['map','地图']].map(row=>{
   const words=row.pop();return '<span>'+row.map(k=>'<kbd>'+keyLabel(config.keys[k])+'</kbd>').join('')+words+'</span>'
  }).join('');
 if(route()&&!world.roomName)note.innerHTML=button(save.story.ending?'end':'last',save.story.ending?'回顾结局':route()==='slaughter'?'走向审判长廊':'进入终战 · '+Story.finals[route()].name,true)+(label?note.innerHTML:'');
 note.hidden=mobile&&!label&&(!route()||!!world.roomName);
}
function pause(){
 if(!['world','battle'].includes(mode))return;
 const fight=mode==='battle',opponent=finale?Story.finals[finale].id:chosen;
 const tip=opponent===12?'希望挡一次攻击 · 梦想储存回复 · 变身后碰 SAVE':opponent===13?'碰 ACT 呼救 · 捡绿色补给 · 碰 FIGHT 反击':'白色躲开　·　蓝色停下　·　橙色移动';
 sheet('pausebox',challenge?'挑战暂停':'旅程暂停','<p class="lead">'+(challenge?Story.faces[chosen]+' · 挑战模式':'存档 '+ord(slot)+'　·　'+(world?.roomName||names[save.at])+'　·　样本 '+save.gems.length+'/36')+'</p><div class="pause-list">'+
 button('resume',icon('play')+'继续'+(fight?'战斗':'探索'),true)+
  (!challenge?button('save',icon('save')+'立即存档'):'')+
 (fight?button('retry','重新挑战')+button('withdraw',challenge?'返回选人':'撤回地图'):
 button('map',icon('map')+'地下城地图')+button('phone','拨打电话')+button('slots','切换存档')+button('account',icon('user')+'账号'))+
 button('settings',icon('gear')+'设置与攻略')+button('home',icon('home')+'回到标题')+'</div><p class="after">'+(fight?tip:'第 '+save.story.cycle+' 周目　·　宽恕 '+save.story.choices.filter(x=>x===1).length+'　·　击败 '+save.story.choices.filter(x=>x===2).length)+'</p>');
}
function extras(a,parent){
 const from=parent||(modal==='pausebox'?pause:modal==='ending'?ending:modal==='duelResult'?challenges:null);
 if(a==='account'||a==='rank'){
  if(activeRun&&user)persist(true);
  open('online',a==='rank'?'排行榜':'我的账号',from);Cloud.open(panel,a,returnTo,from===challenges?boardFor(chosen):from===ending?boardFor(Story.finals[save.story.ending].id):'sans');
 }else if(a==='book'){
  open('book','元素图鉴',from);openCodex(panel,{...save,close:returnTo});
 }else{
  open('settings','游戏设置',from);openOptions(panel,{config,defaults,exitLab:lab?exitLab:null,guide:()=>guide(()=>extras('settings',from)),change(next){
   Object.assign(config,next);store('options',config);hudKey='';
   if(muted){muted=false;store('muted',false);toolbar()}
   syncMix();Sonic.play('hover');
  },close:returnTo});
 }
}


function canWarp(i){
 const gem=6*floor(i/2);
 return !!save.story.choices[i]||(i<=count()&&(!(i%2)||save.gems.includes(gem)&&save.gems.includes(gem+1)));
}
function stars(i){return '<span class="stars" aria-label="'+save.stars[i]+' 星">'+'★'.repeat(save.stars[i])+'<em>'+'★'.repeat(3-save.stars[i])+'</em></span>'}
function mapView(i=world.index,fromPause=false){
 selected=i;
 sheet('atlas','地下城地图','<div class="track">'+seq(6,z=>
  '<section><h3>'+areas[z]+'</h3><div>'+seq(2,k=>{
   const j=z*2+k;return '<button data-do="station" data-index="'+j+'" aria-label="'+names[j]+'" aria-pressed="'+(i===j)+'" class="'+(!canWarp(j)?'locked ':'')+(save.story.choices[j]?'lit ':'')+(world.index===j?'here':'')+'">'+(save.story.choices[j]?ELEMENTS[j].symbol:ord(j))+'</button>';
  }).join('')+'</div></section>').join('')+'</div><div class="where"><div><strong>'+ord(i)+'　'+names[i]+'</strong>'+stars(i)+'</div><small>'+
 (world.index===i?'当前位置附近　·　':'')+(Story.entries[i][0]+'　·　'+['未接触','已宽恕','已击败'][save.story.choices[i]])+'　·　'+(canWarp(i)?'可传送':(i>count()?'先完成前一场遭遇':'激活本区两处机关后开放'))+'</small></div>'+
 '<div class="actions">'+button('close','返回')+(canWarp(i)?button('warp',icon('map')+'传送到这里',true):button('guide','查看攻略'))+'</div>',fromPause?pause:null);
 panel.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function warp(){
 const dest=selected;if(!canWarp(dest)){notify('尚未解锁这里。');return}close();world.warp(dest,true);save.at=dest;soundtrack();persist(true);
 flash();Sonic.play('warp');notify('抵达 · '+names[dest]);updateHUD();
}
function soundtrack(){
 const id=finale?Story.finals[finale].id:chosen;
 const song=mode==='battle'?'battle':mode==='world'?world.music||'ruins':mode==='end'?save.story.ending:mode==='fall'?'fall':'menu';
 const key=song==='battle'?song+id:song;
 if(lastSong!==key){Sonic.scene(song,id);lastSong=key}
}
function gate(){
 clearTimeout(cloudTimer);activeRun=challenge=false;duelId++;battle?.destroy();world=battle=null;save=validated();slot=0;files=Array(5).fill(null);finale='';
 close();setMode('gate');open('gate','注册或登录');Cloud.open(panel,'gate',()=>{});
}
function nameEntry(){
 close();setMode('fall');Sonic.play('fall');
 sheet('naming','为坠落的人类命名','<form id="nameform"><input name="fallen" maxlength="16" spellcheck="false" aria-label="名字" autocomplete="off" placeholder="输入名字" required><p class="after" role="status">最多 8 个字</p><div class="actions">'+button('close','返回')+'<button type="submit" class="gold">确认名字</button></div></form>',()=>setMode('home'));
 const form=$('#nameform'),box=form.elements.fallen;
 form.querySelector('[data-do=close]').type='button';box.focus();
 const resetVoid=()=>{
  if(modal!=='naming'||!form.isConnected||FallenNames(box.value)?.kind!=='void')return false;
  box.value='';Sonic.play('shock');time=0;
  if(!config.reduced)stage.animate([{filter:'grayscale(1) brightness(0)'},{filter:'grayscale(1) brightness(0)',offset:.52},{filter:'none'}],760);
  nameEntry();return true;
 };
 box.oninput=e=>{if(!e.isComposing)resetVoid()};
 box.oncompositionend=resetVoid;
 form.onsubmit=e=>{
  e.preventDefault();const n=box.value.trim();
  const egg=FallenNames(n);
  // 仅预设角色全名（如 Napstablook）可以超出普通名字的长度限制。
  if(!n||(!egg&&Array.from(n).length>8)){form.querySelector('p').textContent='请填写 1–8 个字。';return}
  if(resetVoid())return;
  const awake=()=>{save.story.named=true;save.hp=20;enter(true)};
  const confirm=()=>talk(-1,'下坠中','「'+n+'」？\n你无法决定自己的名字。你的名字是 Chara。','睁开眼睛',awake);
  if(!egg){confirm();return}
  if(egg.kind==='true'){
   Sonic.play('ring');talk(-1,'下坠中',egg.line+'\n纸上早就写着 Chara。','睁开眼睛',awake);return;
  }
  const denied=egg.kind==='refuse',warn=egg.kind==='warning';
  Sonic.play(warn?'warning':denied?'back':'chip');
  talk(egg.id,egg.id<0?'下坠中':Story.faces[egg.id],egg.line,denied?'重新命名':warn?'仍然继续':'继续',denied?nameEntry:confirm);
  if(warn){
   const b=document.createElement('button');b.className='ghost';b.textContent='换个名字';b.onclick=nameEntry;
   panel.querySelector('footer').prepend(b);
  }
 };
}
function stopTyping(){
 if(typing){clearInterval(typing.timer);typing=null}
}
function talk(id,title,line,action,next,tip='',canLeave=false){
 open('talk',title);panel.className='speech';
 const closeBtn=(activeRun&&mode==='world'?btn('save','save','立即存档'):'')+(canLeave?btn('close','close','离开'):'');
 const face=[3,4,5,7,10,11,14].includes(id)?'faces/'+id+'.png':id===12?'faces/10.png':'cast-battle/'+id+'.png';
 const art=id<0?'<canvas width="76" height="92" aria-label="Chara"></canvas>':'<img src="'+face+'" alt="">';
 panel.innerHTML='<header><b></b>'+closeBtn+'</header><div class="spoken">'+art+'<p></p></div>'+(tip?'<aside>'+tip+'</aside>':'')+'<footer><button class="gold" type="button" id="advance">'+action+icon('right')+'</button></footer>';
 panel.querySelector('b').textContent=title;
 if(id<0)Walker.draw(panel.querySelector('canvas').getContext('2d'),38,88,2.7,'down','idle',0);
 const body=panel.querySelector('p'),chars=Array.from(line),advance=$('#advance');let j=0;
 function reveal(){stopTyping();body.textContent=line}
 if(config.reduced){reveal();Sonic.play('voice',id)}
 else typing={timer:setInterval(()=>{
  body.textContent+=chars[j++];
  if(j%2&&chars[j-1].trim())Sonic.play('voice',id);
  if(j>=chars.length)reveal();
 },28)};
 advance.onclick=()=>{if(typing)reveal();else next()};
 advance.focus({preventScroll:true});
}
function dialogue(lines,finish=close,label='继续',escape=false,tip=''){
 let n=0;
 function show(){
  const [id,line,title]=lines[n++],last=n===lines.length;
  talk(id,title||Story.faces[id]||'Chara',line,last?label:'继续',last?finish:show,last?tip:'',escape);
 }
 if(lines.length)show();else finish();
}
function inspect(){
 if(world.atJudgment){last();return}
 if(!world.roomName&&(sansAtThrone()||(route()&&world.near<0&&!world.prompt))){last();return}
 if(world.interact?.())return;
 if(world.near<0){notify('靠近人物或调查点再互动。');return}
 chosen=world.near;finale='';challenge=false;Sonic.play('open');
 const i=chosen, past=save.story.choices[i], c=Story.chapters[i];
 if(past){dialogue([[past===1?i:-1,past===1?c[8]:c[7],past===1?Story.faces[i]:names[i]]],close,'离开');return}
 if(i!==count()||!canWarp(i)){notify('先去'+names[count()]+'，完成沿途的委托和机关。');return}
 const offer=()=>{
   const pick=k=>dialogue([[i,c[k][1]],[-1,c[5],names[i]]],fight,'进入战斗',true,
    i===0?'想和平离开，先在「行动」里回应对方。名字变黄后选「宽恕」。':'首次胜利的选择将写进本周目。');
   open('answer',Story.faces[i]);panel.className='speech response';
   panel.innerHTML='<header><b>'+Story.faces[i]+'　·　'+Story.entries[i][1]+'</b>'+btn('close','close','离开')+'</header><div class="spoken"><img alt="" src="cast-battle/'+i+'.png"><p>'+c[2]+'</p></div><footer>'+[3,4].map(k=>'<button class="ghost" data-answer="'+k+'">'+c[k][0]+'</button>').join('')+'</footer>';
   for(const b of panel.querySelectorAll('[data-answer]'))b.onclick=()=>pick(+b.dataset.answer);
   panel.querySelector('[data-answer]').focus({preventScroll:true});
 };
 dialogue([...Story.before(i,save.story.choices),[i,c[0]],[i,c[1]]],offer,'回答',true);
}
function last(){
 if(!route())return;
 if(save.story.ending){ending();return}
 if(route()==='slaughter'&&!world.atJudgment){
   close();
   if(world.toHall()){save.at=world.index;persist(true);hudKey='';updateHUD();flash();soundtrack()}
   return;
 }
 challenge=false;finale=route();chosen=11;const f=Story.finals[finale];
 dialogue(f.intro,fight,'开始终战',true,f.label+'线　·　'+f.art);
}
const boardFor=id=>['asriel','flowey','sans'][id-12];
function fight(resume=null){
 const ticket=++duelId;
 battle?.destroy();battle=null;runTicket=null;
 const start=()=>{
  if(ticket!==duelId||!user)return;
  close();setMode('battle');Sonic.play('start');
  const opponent=finale?Story.finals[finale].id:chosen;
  const build=opponent===12||opponent===13?createFinale:createBattle;
  battle=build({id:opponent,checkpoint:()=>persist(true),resume:Array.isArray(resume)?resume:null,index:chosen,finale,challenge,testing:!!lab,shatter:!challenge&&!finale&&chosen===11&&save.story.choices.slice(0,11).every(n=>n===2),hp:challenge?20:save.hp,maxHp:20,host:arena,config,wrong(i){
    if(challenge)return;
    const n=i??chosen;if(n>=0&&n<12){save.errors[n]++;persist()}
  },finish:result});
 };
 if(!lab&&challenge&&boardFor(chosen)){
   sheet('ticket',Story.faces[chosen],'<p class="lead">正在登记本次挑战…</p>',()=>{duelId++;challenges()});
   Cloud.duel('start',{boss:boardFor(chosen)}).then(data=>{if(ticket===duelId){runTicket=data.run;start()}}).catch(err=>{
     if(ticket===duelId&&user){challenges();notify(err.message)}
   });
 }else start();
}
function withdraw(){
 battle?.destroy();battle=null;close();
 if(challenge){challenges();return}
 setMode('world');persist(true);updateHUD();
}
function result({won,stars:earned,hits,mistakes,choice,hp,turns}){
 const i=chosen, ticket=duelId;
 battle?.destroy();battle=null;close();
 Sonic.play(won?'win':'lose');
 if(challenge){
  setMode('home');
  const ranked=won&&boardFor(i)&&runTicket;
  sheet('duelResult',won?'挑战成功':'灵魂破碎','<div class="challenge-result"><img src="cast-battle/'+i+'.png" alt=""><div><strong>'+Story.faces[i]+'</strong><p>HP '+hp+' / 20　·　'+turns+' 回合</p><p>受击 '+hits+' 次</p></div></div><p class="lead" id="duelmsg">'+(lab&&won?'本次为练习，不计入排行榜。':ranked?'正在提交 '+Story.faces[i]+' 挑战成绩…':won?'三位终战对手的挑战成绩可上榜。':'观察前摇，试着把冲刺留给交叉火力。')+'</p><div class="actions">'+button('challenges','换对手')+(boardFor(i)?button('rank','排行榜'):'')+button('retry','再来一次',true)+'</div>',challenges);
  if(ranked){
   const box=$('#duelmsg'),data={boss:boardFor(i),run:runTicket,hp,turns,hits};
   const submit=()=>Cloud.duel('finish',data).then(d=>{box.textContent=(d.improved?'刷新个人纪录！':'已保留更好成绩。')+' 最佳剩余 HP '+d.best+' / 20'}).catch(err=>{
    if(!user||ticket!==duelId)return;
    box.textContent=err.message;
    if(!err.status){const b=document.createElement('button');b.textContent='重试提交';b.className='ghost';b.onclick=()=>{b.remove();submit()};box.append(b)}
   });submit();
  }
  return;
 }
 setMode('world');
 if(!won){
  save.hp=20;persist(true);updateHUD();
  sheet('result','灵魂破碎','<p class="lead">HP 已恢复到 20。'+(finale?'已保留终战前的名单。':'这次失利不会改写你的选择。')+'</p><p class="after">白色躲开，蓝色停下，橙色移动。注意攻击前的标记。</p><div class="actions">'+button('close','返回探索')+button('retry','再试一次',true)+'</div>');return;
 }
 save.hp=clamp(hp||1,1,20);
 if(finale){
  save.story.ending=finale;awards.add(finale);persist(true);
  dialogue(Story.finals[finale].outro,ending,'翻到最后一页');return;
 }
 if(!save.stars[i])save.done.push(i);
 save.stars[i]=max(save.stars[i],earned||1);
 if(!save.story.choices[i])save.story.choices[i]=choice;
 save.at=i;persist(true);updateHUD();
 const showResult=()=>{
  const el=ELEMENTS[i],next=route();
  sheet('result',Story.faces[i]+' · '+(choice===1?'宽恕':'击败'),
   '<div class="rating">'+stars(i)+'<small>HP '+save.hp+' / 20　·　受击 '+hits+' 次</small></div>'+
   '<div class="sample"><div style="--element:'+el.color+'"><small>'+el.z+'</small><b>'+el.symbol+'</b></div><div><strong>'+el.name+' · '+el.use+'</strong><p>'+el.why+'</p></div></div>'+
   '<p class="outcome">'+(next?'十二行都填满了。王座后面的门正在打开。':'下一站 · '+names[i+1]+'　'+Story.faces[i+1])+'</p><div class="actions">'+(next?button('close','稍后再去'):'')+button(next?'last':'close',next?'走向终战':'继续探索',true)+'</div>');
 };
 dialogue([[choice===1?i:-1,Story.chapters[i][choice===1?6:7],names[i]]],showResult,'查看记录');
}
function challenges(){
 challenge=true;finale='';activeRun=false;world=null;
 battle?.destroy();battle=null;
 close();setMode('home');Sonic.scene('challenge');lastSong='challenge';
 sheet('opponents','挑战模式','<p class="lead">选择对手　·　20 HP　·　挑战中没有宽恕</p><div class="roster">'+Story.faces.map((n,i)=>
 '<button data-do="duel" data-foe="'+i+'"><img src="cast-battle/'+i+'.png" alt=""><span>'+n+'</span><small>'+(i<12?ELEMENTS[i].symbol:'终战 · '+['星河','噩梦','审判'][i-12])+'</small></button>').join('')+'</div><p class="after">终战分榜　·　各自保留最佳剩余 HP</p>',()=>{challenge=false;soundtrack()});
 panel.querySelector('[data-foe="'+chosen+'"]')?.focus({preventScroll:true});
}
function medals(){
 sheet('medals','结局成就','<div class="medallist">'+Object.entries(Story.finals).map(([key,f])=>'<div class="'+(awards.has(key)?'earned':'')+'"><img src="cast-battle/'+f.id+'.png" alt=""><div><strong>'+f.badge+'</strong><small>'+f.label+'线 · '+f.title+'</small></div><b>'+(awards.has(key)?'已达成':'未解锁')+'</b></div>').join('')+'</div><p class="after">每条路线完成终战后解锁，五个档位共享。</p>');
}
function ending(){
 if(!save.story.ending)return;
 const f=Story.finals[save.story.ending];close();pop.hidden=true;setMode('end');Sonic.play('ending');flash();
 open('ending','终章');panel.className='epilogue';
 panel.innerHTML='<small>第 '+save.story.cycle+' 周目　 /　'+f.label+'线</small><h2>'+f.title+'</h2><p>'+f.end+'</p><div class="tally">'+icon('star')+' 成就 · '+f.badge+'　样本 '+save.gems.length+' / 36</div><div class="actions">'+button('rank','排行榜')+button('home','标题')+button('explore','自由探索')+button('cycle','新周目',true)+'</div>';
 panel.querySelector('[data-do=explore]').focus({preventScroll:true});
}
function restored(){
 close();if(!world)enter();else{setMode('world');updateHUD()}
}
function cycle(){
 sheet('cycle','再一次坠落？','<p class="lead">开启第 '+(save.story.cycle+1)+' 周目，重新选择十二场遭遇的结果。保留图鉴、已收集样本、错题与账号成就。</p><div class="actions">'+button('close','先等等')+button('restart','确认开启',true)+'</div>',ending);
}
function guide(goBack){
 const k=keyLabel;
 const notes=[
  ['初到地下', '从 Toriel 家向右出门，跟着路标到落花庭院。靠近人或物件按 '+k(config.keys.use)+' / Enter，手机点「互动」。用方向键移动，'+k(config.keys.dash)+' 冲刺。对话中按确认可显示整句，再按进入下一句。'],
  ['签名、样本和 HP','每区有两位签名人和六枚样本。先见第一位，再解决两处机关开桥。已开放地点可用地图传送。拿到新样本、在家休息或战败后恢复 20 HP。暂停菜单里可以打电话。'],
  ['随时存档','剧情中按暂停 → 立即存档，电脑也可按 Ctrl + S。战斗读档后先暂停，确认再继续。挑战模式不写入剧情存档。'],
  ['灵魂与攻击','红心可以四向走。白色要避开，遇蓝色攻击停下，遇橙色要持续移动。重力改变时留意方向，向重力的反方向跳起，利用平台避开骨刺。瞄准线锁定后再让开。'],
  ['战斗、行动与道具','要出击，在游标经过中线时确认。想宽恕，重复角色的专属行动，等名字变黄再选宽恕。元素解析可选，错题在图鉴中复习。挑战模式没有宽恕，终战需完成各自目标。'],
  ['遗迹 · 推石','找到上下两块压板，在对应的石头旁分别互动三次，让两块石头都落在压板上。'],
  ['雪域 · 踩冰','两片冰面各有三个叉。走到叉上把它变成圈，每一片都要全部踩过。'],
  ['瀑布 · 回音花','看亮圈的顺序。南岸依次踏左、右、中，北岸依次踏中、右、左。'],
  ['热域 · 蒸汽阀','在两侧阀门旁，等指针进入绿色刻度时互动泄压。开启减弱特效可以直接操作。'],
  ['核心 · 导流盘','互动旋转导流盘，让南面的箭头朝右，北面的箭头朝上。'],
  ['城堡 · 归还名签','先触碰北侧档案，再带名签到南侧花园。国王签完最后一行后，点「进入终战」。'],
  ['三条路线与成就（剧透）','十二场全部宽恕进入和平线，全部击败进入屠杀线，混合选择进入中立线。每条线赢下终战各解锁一枚成就。新周目可以重新选择。'],
  ['Flowey · 六次呼救','在没有白框的战场移动红心。躲过第一波，在彩色弹幕中碰到 ACT，危险物会变成绿色补给。救齐六颗灵魂后，依次碰到三个 FIGHT 击破核心。剧情模式失败时会从最近一颗灵魂继续。'],
  ['Asriel · 唤回同伴','「希望」可以抵挡一次攻击；「梦想」可存两份，受伤后用「最后的梦想」恢复 6 HP。躲开星雨、落雷、双剑、光炮和引力漩涡。变身后移动到 SAVE，依次唤醒朋友，再去寻找最后一个名字。剧情中灵魂破碎会重组；挑战模式没有重组。'],
  ['Sans · 最后的审判','观察挥手，先判断重力和落脚点，再看炮口。大风车转起来时，跟着光束间的空隙移动。沉默也会是一次攻击。'],
  ['三张挑战榜','从主页挑战模式选择标有「终战」的对手。每场胜利按剩余 HP 独立排名，同分先达成者在前。剧情模式不计分。']
 ];
 sheet('guide','游戏攻略','<div class="guide-list">'+notes.map(([title,txt],i)=>'<details '+(i===0?'open':'')+'><summary>'+title+'</summary><p>'+txt+'</p></details>').join('')+'</div><div class="actions">'+button('close','返回',true)+'</div>',goBack);
}
function phone(){
 const c=save.story.choices;
 const calls=[
 [3,'Toriel',['我在听。怎么只听见一个人走路？','对了，是你把听筒带走了。慢慢说，我不挂。','回来的时候，从地图去落花庭院，往左就到家。床一直给你留着。']],
 [1,'Napstablook',['……这首曲子有两个声道。你走到瀑布的时候，能听见另一半。','……刚才我把电话放进了耳机。现在整条走廊都能听见你的脚步。']],
 [4,'Papyrus',['人类！按一接通 Papyrus。按二也行！按三就会……接通一个非常耐心的 Papyrus！','你已经会过桥了。现在，我要教你更难的事。怎么用一把叉子把整盘意面卷起来！']],
 [5,'Alphys',['我检查了复写板。笔迹就像一层层石墨，擦掉表面那层，下一层还记得。',c[7]===1?'她回信了！我、我先去找个安静的地方，读完再打给你。':'如果见到 Undyne，能不能跟她说……还是让我自己来说吧。']],
 [7,'Undyne',['喂！你的电话为什么这么小声？……啊，我刚才把听筒拿反了！','碰上那台爱演的机器，别躲镜头。看准它抬手的时候再动！']]
 ];
 const unlocked=calls.filter(([i])=>i===3||c[i]===1);
 sheet('phone','拨打电话','<div class="pause-list">'+unlocked.map(([i,name])=>'<button class="ghost" data-call="'+i+'">'+name+'</button>').join('')+'</div><p class="after">熟悉的声音，或许能给你一些提示。</p>',pause);
 for(const b of panel.querySelectorAll('[data-call]'))b.onclick=()=>{
  const [id,n,lines]=calls.find(a=>a[0]===+b.dataset.call);
  dialogue(c[id]===2?[[-1,'听筒里只有风声。你没挂断。过了一会儿，风也停了。','未接通']]:lines.map(x=>[id,x,n+' · 电话']),phone,'挂断');
 };
}
function go(action,el){
 if(!action||!user)return;
 if(action!=='mute')Sonic.play(action==='close'?'back':'click');
 switch(action){
 case 'save':saveNow();break;
 case 'begin':case 'slots':slots();break;
 case 'file':loadFile(Number(el.dataset.slot));break;
 case 'delete-file':confirmDelete(Number(el.dataset.slot));break;
 case 'cancel-delete':returnTo();break;
 case 'confirm-delete':deleteFile(Number(el.dataset.slot));break;
 case 'challenges':challenges();break;
 case 'duel':chosen=Number(el.dataset.foe);challenge=true;finale='';fight();break;
 case 'medals':medals();break;
 case 'guide':{const n=selected,p=!!back;guide(()=>mapView(n,p));break}
 case 'phone':phone();break;
 case 'last':last();break;
 case 'cycle':cycle();break;
 case 'restart':save.point=null;save.story=newStory(save.story.cycle+1);save.at=0;save.hp=20;leave();persist(true);nameEntry();break;
 case 'use':if(mode==='world'&&!modal)inspect();break;
 case 'fight':case 'retry':fight();break;
 case 'withdraw':withdraw();break;
 case 'home':leave();break;
 case 'end':ending();break;
 case 'explore':restored();break;
 case 'pause':pause();break;
 case 'resume':close();break;
 case 'close':returnTo();break;
 case 'settings':case 'book':case 'account':case 'rank':extras(action);break;
 case 'map':mapView(world.index,modal==='pausebox');break;
 case 'station':mapView(Number(el.dataset.index),!!back);break;
 case 'warp':warp();break;
 case 'mute':muted=!muted;store('muted',muted);syncMix();toolbar();if(!muted)Sonic.play('click');break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen()).catch(()=>notify('当前浏览器无法进入全屏。'));break;
 }
}
stage.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(el&&!el.disabled){
  if(el.dataset.do)go(el.dataset.do,el);
  else if(!el.closest('#battle,#touch'))Sonic.play('click');
 }else if(e.target===shade&&!['gate','result','talk','ending'].includes(modal))returnTo();
});
stage.addEventListener('pointerover',e=>{
 if(e.pointerType==='mouse'&&e.target.closest('button')&&!e.target.closest('button').contains(e.relatedTarget))Sonic.play('hover');
});
const reserved={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'use',NumpadEnter:'use',Escape:'pause'};
const numbers={Digit1:'one',Digit2:'two',Digit3:'three',Digit4:'four',Numpad1:'one',Numpad2:'two',Numpad3:'three',Numpad4:'four'};
function actionOf(code){
 return reserved[code]||Object.keys(config.keys).find(k=>config.keys[k]===code)||numbers[code];
}
function moveHome(d){const buttons=[...home.querySelectorAll('button')];const p=buttons.indexOf(document.activeElement);buttons[p<0?0:(p+d+buttons.length)%buttons.length].focus()}
function moveFocus(delta,selector){
 const options=[...panel.querySelectorAll(selector)],i=options.indexOf(document.activeElement);
 if(options.length)options[(max(i,0)+delta+options.length)%options.length].focus();
}
document.addEventListener('keydown',e=>{
 if(modal==='deleting'){e.preventDefault();return}
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyS'&&user&&activeRun&&!challenge){
   e.preventDefault();if(!e.repeat)saveNow();return;
 }
 if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
 Sonic.unlock();
 if(!user||modal==='gate')return;
 const a=actionOf(e.code);
 if(modal==='talk'&&e.target.closest('button.ghost')&&(e.code==='Enter'||e.code==='Space'))return;
 if(modal==='talk'){if(a==='use'||e.code==='Space'){e.preventDefault();if(!e.repeat)$('#advance').click()}else if(e.code==='Escape'&&panel.querySelector('[data-do=close]'))returnTo();return}
 if(modal){
  if(e.code==='Escape'){
   e.preventDefault();
   if(!e.repeat){if(modal==='ending')restored();else returnTo()}
   return;
  }
  if(modal==='guide'&&e.target.closest('summary'))return;
  if(modal==='naming'||e.target.matches('input,textarea')||['online','settings'].includes(modal))return;
  if(modal==='book'){if(!e.repeat&&a==='book')returnTo();return}
  const d=a==='left'||a==='up'?-1:a==='right'||a==='down'?1:0;
  if(d){
   e.preventDefault();
   if(modal==='atlas')mapView((selected+d*(a==='up'||a==='down'?2:1)+12)%12,!!back);
   else moveFocus(d,'.paper-inner button:not(.icon):not(:disabled),.epilogue button,.response [data-answer]');
  }else if(a==='use'){
   e.preventDefault();if(!e.repeat){
    if(modal==='atlas'&&document.activeElement?.dataset.index!=null)warp();
    else (panel.contains(document.activeElement)?document.activeElement:panel.querySelector('.gold'))?.click();
   }
  }else if((a==='map'&&modal==='atlas')||(a==='pause'&&modal==='pausebox')){
   e.preventDefault();if(!e.repeat)returnTo();
  }
  return;
 }
 if(mode==='home'){
  if(['left','right','up','down'].includes(a)){e.preventDefault();moveHome(a==='left'||a==='up'?-1:1);return}
  if((a==='use'||e.code==='Space')&&!e.repeat&&!e.target.closest('button')){e.preventDefault();begin.click()}
  return;
 }
 if(!a||!['world','battle'].includes(mode))return;
 e.preventDefault();if(e.repeat)return;
 if(a==='pause'){pause();return}
 if(mode==='world'&&['map','book','use'].includes(a)){go(a);return}
 keydown.set(e.code,a);held[a]=pressed[a]=true;
});
function release(a){
 if(a&&![...keydown.values(),...fingers.values()].includes(a))delete held[a];
}
document.addEventListener('keyup',e=>{const a=keydown.get(e.code);keydown.delete(e.code);release(a)});


touch.innerHTML=['up','left','right','down','dash'].map((k,i)=>'<button data-key="'+k+'" aria-label="'+['向上','向左','向右','向下','冲刺'][i]+'">'+icon(k==='up'||k==='down'?'jump':k)+'</button>').join('')+'<button data-do="use" aria-label="交谈">互动</button>';
document.addEventListener('pointerdown',()=>Sonic.unlock(),{capture:true});
touch.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-key]');if(!b)return;
 e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');
 const a=b.dataset.key;fingers.set(e.pointerId,a);held[a]=pressed[a]=true;
});
function lift(e){
 const a=fingers.get(e.pointerId);fingers.delete(e.pointerId);release(a);
 if(a&&!held[a])touch.querySelector('[data-key="'+a+'"]').classList.remove('on');
}
for(const kind of ['pointerup','pointercancel','lostpointercapture'])touch.addEventListener(kind,lift);
touch.addEventListener('contextmenu',e=>e.preventDefault());
function layout(){
 mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches;
 stage.classList.toggle('mobile',mobile);resize();touch.hidden=mode!=='world'||!mobile;hudKey='';
}
window.addEventListener('resize',layout);
window.addEventListener('blur',()=>{unpress();if(!modal&&mode==='battle')pause()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  unpress();if(!modal&&mode==='battle')pause();
  if(activeRun&&user)persist(true);
 }
 Sonic.suspend(document.hidden);prev=0;
});
function render(stamp){
 const dt=prev?clamp((stamp-prev)/1000,0,.05):0;prev=stamp;
 if(!modal||mode==='fall'||mode==='home'||mode==='end'||mode==='gate')time+=dt;
 if(!modal&&user){
  if(mode==='world')world.update(dt,held,pressed);
  else if(mode==='battle')battle.update(dt,held,pressed);
 }
 pressed={};
 const t=config.reduced?1.3:time;
 if(mode==='home'||mode==='gate')Scenery.menu(g,W,H,t,mode==='gate',gateFoot,taps>=10);
 else if(mode==='fall')Scenery.fall(g,W,H,time,config.reduced);
 else if(mode==='world'){world.draw(g,W,H,time);soundtrack();updateHUD()}
 else if(mode==='battle')battle?.draw(g,W,H,time);
 else StoryStage(g,W,H,t,save.story);
 requestAnimationFrame(render);
}
layout();Scenery.title();syncMix();setMode('gate');requestAnimationFrame(render);
Cloud.init({notify,onUser(name,source,id,badges=[]){
 lab=null;taps=0;playerId=id;awards=new Set(badges);
 clearTimeout(cloudTimer);user=name;
 if(!name)gate();
},onSave(remote,source,cloudFiles){
 if(!user)return;
 files=seq(5,i=>{
  discardOldFile(i);
  const local=source==='register'?null:read(localKey(i));
  const remoteFile=cloudFiles?.[i]??(i===0?remote:null);
  if(!local&&!remoteFile)return null;
  const merged=combine(remoteFile,local);if(merged.story.ending)awards.add(merged.story.ending);
  store(localKey(i),merged);
  if(local&&JSON.stringify(merged)!==JSON.stringify(validated(remoteFile)))Cloud.push(merged,i);
  return merged;
 });
 const recent=read('v4.last.'+playerId);
 selectFile(Number.isInteger(recent)&&files[recent]?recent:max(0,files.findIndex(Boolean)));
 close();setMode('home');
},onReset(i,remote,own){
 discardOldFile(i);
 const next=remote?validated(remote):null;
 if(next)store(localKey(i),next);
 if(lab){lab.files[i]=next;return}
 files[i]=next;
 const inFiles=modal==='files'||modal==='delete-file'||modal==='deleting';
 if(i===slot){
  clearTimeout(cloudTimer);
  // leave() would save the deleted world back into the new generation.
  if(!challenge&&(activeRun||mode==='fall'||mode==='end')){
   activeRun=false;duelId++;battle?.destroy();world=battle=null;finale='';close();setMode('home');
  }
  selectFile(i);
 }
 if(inFiles)slots(i);
 notify(own?'存档 '+ord(i)+' 已删除':'存档 '+ord(i)+' 已在其他设备上重置。');
},onMerged(remote,i){
 if(!user)return;
 if(lab){lab.files[i]=combine(remote,lab.files[i],true);store(localKey(i),lab.files[i]);if(remote.story?.ending)lab.awards.add(remote.story.ending);return}
 if(remote.story?.ending)awards.add(remote.story.ending);
 if(i!==slot){
  files[i]=combine(remote,files[i],true);
  store(localKey(i),files[i]);return;
 }
 const next=combine(remote,save,true);
 if(next.story.cycle>save.story.cycle){
  battle?.destroy();world=battle=null;activeRun=false;close();save=files[i]=validated(remote);setMode('home');notify('已同步另一设备的新周目。')
 }else Object.assign(save,next);
 store(localKey(i),save);hudKey='';
}});
})();
