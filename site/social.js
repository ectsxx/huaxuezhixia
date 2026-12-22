(() => {
  'use strict';
  const gem = '<svg class="so-star" viewBox="0 0 15 15" fill="currentColor" aria-hidden="true"><path d="M7 0h1v3h1v2h1v1h2v1h3v1h-3v1h-2v1H9v2H8v3H7v-3H6v-2H5V9H3V8H0V7h3V6h2V5h1V3h1z"/></svg>';
  const cross = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="2.4"/></svg>';
  const offline = '暂时连不上服务器，请检查网络后重试。';
  const typeName = /^[\p{L}\p{Nd}_-]{2,16}$/u;
  const noOp = () => {};
  const boards = new Map([['sans', 'Sans'], ['flowey', 'Flowey'], ['asriel', 'Asriel']]);
  let onUser = noOp, onSave = noOp, onMerged = noOp, onReset = noOp, notify = noOp;
  let slotVersions = Array(5).fill(0);
  let playerId = null, name = null, account = 0, pending = new Map(), saving = false, fault = '';
  let busy = false, ready = false, admin = false, issue = '', active, queue = Promise.resolve();

  // 身份切换、读榜和保存共用串行队列；账号切换后旧请求自动失效。
  function enqueue(task) {
    const result = queue.then(task);
    queue = result.catch(noOp);
    return result;
  }

  async function api(endpoint, body, owner) {
    if (!/^https?:$/.test(location.protocol)) throw new Error('请打开游戏网站登录。');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), endpoint === 'me' ? 5500 : 12000);
    try {
      const headers = { Accept: 'application/json' };
      if (endpoint==='save' || endpoint==='save/delete') headers['X-Save-Generation']='4';
      if (body) headers['Content-Type'] = 'application/json';
      if (owner) {headers['X-Save-User'] = encodeURIComponent(owner); headers['X-Player-Id']=playerId;}
      const response = await fetch('/api/' + endpoint, {
        method: body ? 'POST' : 'GET', headers, credentials: 'same-origin',
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal, mode: 'same-origin', cache: 'no-store', redirect: 'error',
        keepalive: endpoint === 'save'
      });
      const data = response.status === 204 ? {} : await response.json();
      if (!response.ok) {
        const err = new Error(typeof data?.error === 'string' ? data.error : '服务器暂时无法处理请求，请稍后重试。');
        err.status = response.status;
        if (response.status===409 && data?.code==='SLOT_CHANGED') err.reset=data;
        throw err;
      }
      return data;
    } catch (error) {
      if (error.status) throw error;
      throw new Error(offline);
    } finally {
      clearTimeout(timeout);
    }
  }

  function panelOpen(view) {
    return view === active && view.root.parentNode === view.host && view.host.classList.contains('social');
  }

  function refresh() {
    if (!active || !panelOpen(active) || active.mode === 'rank') return;
    if (active.mode === 'admin') {
      if (admin) return; // Cloud saves must not replace the search or confirmation form.
      active.display('account');
    } else showAccount(active);
  }

  function switchUser(data, source) {
    const next = data?.user?.name || null;
    if (source !== 'logout' && !next && source !== 'auto') throw new Error('账号信息不完整，请重试。');
    ++account;
    name = next; playerId=data?.user?.id||null;
    slotVersions = data?.slotVersions || Array(5).fill(0);
    admin = !!name && data.user.admin === true;
    pending.clear();
    fault = issue = '';
    busy = false;
    onUser(name, source, playerId, data?.awards||[]);
    if (name) onSave(data?.save ?? null, source, data?.slots);
  }

  function expired(error) {
    if (!name || (error.status !== 401 && error.status !== 409)) return false;
    switchUser(null, 'logout');
    issue = '登录状态已变更，请重新登录。';
    refresh();
    return true;
  }

  function resetSlot({slot,slotVersion,save}, own=false) {
    if (!(slotVersion > slotVersions[slot])) return;
    pending.delete(slot);
    if (!pending.size) fault='';
    slotVersions[slot]=slotVersion;
    onReset(slot,save,own);
  }

  function deleteFile(slot) {
    const owner=account, slotVersion=slotVersions[slot];
    return enqueue(async () => {
      if (!name || owner!==account || busy || slotVersion!==slotVersions[slot]) return false;
      try {
        const result=await api('save/delete',{slot,slotVersion},name);
        resetSlot(result,true);
        try {
          localStorage.setItem('lamp.v1.reset',playerId);
          localStorage.removeItem('lamp.v1.reset');
        } catch { /* On visibility or the next save, other tabs also recheck the version. */ }
        return true;
      } catch (error) {
        if (error.reset) resetSlot(error.reset);
        else if (!expired(error)) throw error;
        return false;
      }
    });
  }

  async function sendPending(slot) {
    const snapshot = pending.get(slot);
    if (!snapshot || snapshot.account !== account || !name) return true;
    saving = true;
    refresh();
    try {
      const {save} = await api('save', { slot, slotVersion:snapshot.slotVersion, save: snapshot.save }, name);
      if (pending.get(slot) === snapshot) {
        pending.delete(slot);
        if (!pending.size) fault='';
        if (save) onMerged(save,slot);
      }
      return true;
    } catch (error) {
      if (error.reset) resetSlot(error.reset);
      else if (!expired(error) && pending.get(slot) === snapshot) {
        fault = '存档 '+(slot+1)+'：'+error.message;
        notify('存档未同步，可在账号页重试。');
      }
      return false;
    } finally {
      saving = false;
      refresh();
    }
  }

  async function flush() {
    for (const id of [...pending.keys()]) await sendPending(id);
    return !pending.size;
  }
  function retry() {
    return enqueue(flush);
  }
  function push(save,slot=0) {
    if (!name || !save || busy) return Promise.resolve(false);
    const snapshot = {account,slotVersion:slotVersions[slot],save:JSON.parse(JSON.stringify(save))};
    pending.set(slot,snapshot);
    return enqueue(()=>pending.get(slot)===snapshot ? sendPending(slot) : false);
  }

  function identify(source, body, view) {
    if (busy) return Promise.resolve(false);
    const owner = account;
    busy = true;
    issue = '';
    if (view) refresh();
    return enqueue(async () => {
      try {
        if (owner !== account) return false;
        // A failed save must not make it impossible to sign out on a shared
        // computer. Retry once, then discard only the old account's queue.
        if (source === 'logout' && pending.size) await flush();
        if (owner !== account) return false;
        const unsynced = !!pending.size;
        const data = await api(source === 'auto' ? 'me' : source, body, source === 'logout' ? name : null);
        switchUser(source === 'logout' ? null : data, source);
        if (view && panelOpen(view) && view.mode !== 'gate') view.close();
        if (source !== 'auto') notify(source === 'logout' ? (unsynced ? '已退出登录，最后一次进度未同步。' : '已退出登录') :
          (source === 'register' ? '注册成功，' : '欢迎回来，') + name);
        return true;
      } catch (error) {
        if (source === 'logout' && expired(error)) return true;
        busy = false;
        issue = error.message;
        if (source === 'auto') onUser(null, 'auto');
        if (source !== 'auto' && (!view || !panelOpen(view))) notify(issue);
        return false;
      } finally {
        if (owner === account) {
          busy = false;
          refresh();
        }
      }
    });
  }

  function init(callbacks = {}) {
    ({ onUser = noOp, onSave = noOp, onMerged = noOp, onReset = noOp, notify = noOp } = callbacks);
    if (ready) return queue;
    ready = true;
    window.addEventListener('online', () => {
      if (pending.size && !busy) retry();
    });
    function checkProfile() {
      if (!name || busy) return;
      const owner = account;
      enqueue(async () => {
        if (owner !== account) return;
        try {
          const current = await api('me');
          if (current.user?.id !== playerId) expired({status:401});
          else {
            current.slotVersions?.forEach((slotVersion,slot)=>resetSlot({slot,slotVersion,save:current.slots[slot]}));
            if (admin === (current.user.admin === true)) return;
            admin = current.user.admin === true;
            refresh();
          }
        } catch { /* A temporary outage is not proof of logout. */ }
      });
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkProfile(); });
    window.addEventListener('storage', e => { if (e.key==='lamp.v1.reset' && e.newValue===playerId) checkProfile(); });
    return identify('auto').catch(() => false);
  }

  function button(action, label, main = false) {
    return `<button type="button" class="${main ? 'so-primary' : 'so-alt'}" data-so="${action}">${label}</button>`;
  }

  function header(title) {
    return `<div class="so-head">${gem}<h2>${title}</h2><button type="button" data-so="close" aria-label="关闭弹窗">${cross}</button></div>`;
  }

  function showAccount(view) {
    const { root, register } = view;
    const find = s => root.querySelector(s);
    const focus = root.contains(document.activeElement) ? document.activeElement.dataset.so : null;
    let contents;
    if (busy) {
      contents = `<div class="so-state" role="status">${name ? '正在退出…' : '正在连接服务器…'}</div>`;
    } else if (name) {
      contents = `<div class="so-player">
        <div class="so-portrait">${gem}</div>
        <div><small>当前账号</small><strong></strong></div></div>
        <div class="so-sync" role="status">${fault ? '云存档尚未同步' : (saving || pending.size ? '正在同步进度…' : '已连接云存档')}</div>
        <p class="so-message" role="alert"></p>
        ${admin ? '<div class="so-manage">' + button('admin', '账号管理') + '</div>' : ''}
        <div class="so-bar">${button('logout', '退出登录')}${fault ? button('retry', '重试同步', true) : button('rank', '查看排行榜', true)}</div>`;
    } else {
      contents = `<div class="so-tabs" role="group" aria-label="账号操作">
        <button type="button" aria-pressed="${register}" data-so="register">注册</button>
        <button type="button" aria-pressed="${!register}" data-so="login">登录</button></div>
        <form class="so-form" novalidate>
          <label><span>账号名</span><input name="name" required autocomplete="username" autocapitalize="off" spellcheck="false"
            maxlength="64" placeholder="2–16 个字母、汉字、数字、_ 或 -"></label>
          <label><span>密码</span><input name="password" type="password" required autocomplete="${register ? 'new-password' : 'current-password'}"
            maxlength="256" placeholder="8–128 个字符"></label>
          <p class="so-message" role="alert"></p>
          <p class="so-hint">${register ? '账号名会显示在排行榜上。' : '登录后自动读取云存档。'}</p>
          <button type="submit" class="so-primary">${register ? '创建账号' : '登录'}</button>
        </form>`;
    }
    root.innerHTML = (view.mode === 'gate' ? '' : header('我的账号')) + contents;
    if (find('.so-message')) find('.so-message').textContent = issue || fault;
    if (find('.so-player strong')) find('.so-player strong').textContent = name;
    if (find('form')) find('form').elements.namedItem('name').value = view.nick;
    if (focus) find(`[data-so="${focus}"]`)?.focus({ preventScroll: true });
  }

  function submit(view, form) {
    if (busy || name || !panelOpen(view)) return;
    const field = form.elements.namedItem('name');
    const pwd = form.elements.namedItem('password');
    const message = form.querySelector('.so-message');
    const nick = field.value.normalize('NFKC').trim();
    if (!typeName.test(nick)) {
      message.textContent = '账号名需为 2–16 个字，只能用字母、汉字、数字、下划线和短横线。';
      field.focus();
      return;
    }
    const length = Array.from(pwd.value).length;
    if (length < 8 || length > 128 || !pwd.value.trim()) {
      message.textContent = '密码需为 8–128 个字符，不能全是空白。';
      pwd.focus();
      return;
    }
    view.nick = nick;
    identify(view.register ? 'register' : 'login', { name: nick, password: pwd.value }, view);
  }

  function renderRows(table, rows) {
    const body = table.createTBody();
    for (const [i, entry] of rows.slice(0, 50).entries()) {
      const row = body.insertRow();
      if (entry.name === name) {
        row.className = 'so-me';
        row.setAttribute('aria-current', 'true');
      }
      for (const value of [i + 1, entry.name, entry.hp+' / 20']) {
        row.insertCell().textContent = String(value);
      }
    }
  }

  async function showRank(view) {
    const { root, boss } = view;
    const token = ++view.revision;
    const current = () => panelOpen(view) && view.mode === 'rank' && view.revision === token;
    if (!root.querySelector('.so-board')) {
      root.innerHTML = header('挑战排行榜') +
        `<div class="so-tabs so-bosses" role="group" aria-label="选择挑战榜">
          ${Array.from(boards, ([id, label]) => `<button type="button" data-boss="${id}">${label}</button>`).join('')}
        </div><div class="so-board"></div>`;
      for (const tab of root.querySelectorAll('[data-boss]')) {
        tab.onclick = () => {
          if (!panelOpen(view) || view.mode !== 'rank' || view.boss === tab.dataset.boss) return;
          view.boss = tab.dataset.boss;
          showRank(view);
        };
      }
    }
    for (const tab of root.querySelectorAll('[data-boss]')) {
      tab.setAttribute('aria-pressed', String(tab.dataset.boss === boss));
    }
    const board = root.querySelector('.so-board');
    const label = boards.get(boss);
    board.innerHTML = '<div class="so-state" role="status">正在读取排名…</div>';
    try {
      const owner = account;
      const data = await enqueue(() => current() && owner === account ? api('leaderboard?boss=' + boss, null, name) : null);
      if (!current()) return;
      if (!Array.isArray(data?.rows) || (data.boss ?? 'sans') !== boss) throw new Error(offline);
      const mine = Number.isInteger(data.me) && data.me > 0 ? '我的名次：第 ' + data.me + ' 名' :
        (name ? '我的名次：暂未上榜' : '登录后查看我的名次');
      board.innerHTML = `<div class="so-ranktop"><b role="status">${mine}</b><span>前 50 名</span></div>
        <div class="so-scroll" tabindex="0" role="region" aria-label="${label} 排名列表">
          <table><thead><tr><th>名次</th><th>昵称</th><th>剩余 HP</th></tr></thead></table>
          ${data.rows.length ? '' : '<div class="so-state">还没有人击败' + label + '。</div>'}
        </div>
        <p class="so-formula">只收录挑战模式击败${label}的最佳剩余 HP，同血量先达成者优先。</p>
        <div class="so-bar">${button('account', name ? '我的账号' : '登录 / 注册')}${button('rank', '刷新排名', true)}</div>`;
      renderRows(board.querySelector('table'), data.rows);
    } catch (error) {
      if (!current() || expired(error)) return;
      board.innerHTML = `<div class="so-state" role="alert"></div>
        <div class="so-bar">${button('close', '返回')}${button('rank', '重新连接', true)}</div>`;
      board.querySelector('.so-state').textContent = error.message;
    }
  }

  const beijing = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const adminDate = value => Number.isFinite(value) ? beijing.format(value) : '旧记录未知';

  function adminScreen(view, title) {
    const owner = account, revision = ++view.revision;
    view.host.scrollTop = 0;
    view.host.setAttribute('aria-label', title);
    view.root.innerHTML = header(title);
    return () => admin && owner === account && panelOpen(view) &&
      view.mode === 'admin' && revision === view.revision;
  }

  async function showAdmin(view, query = '', page = 1, notice = '') {
    if (!admin || !panelOpen(view) || view.mode !== 'admin') return;
    const current = adminScreen(view, '账号管理');
    const { root } = view;
    const find = s => root.querySelector(s);
    root.insertAdjacentHTML('beforeend', `
      <form class="so-form so-admin-search" role="search">
        <input type="search" name="query" aria-label="按昵称搜索" placeholder="按昵称搜索" maxlength="64" autocomplete="off" spellcheck="false">
        <button type="submit" class="so-primary">搜索</button>${button('admin-refresh', '刷新')}
      </form>
      <div class="so-admin-meta"><span role="status"></span><small>时间均为北京时间</small></div>
      <p class="so-admin-notice" role="status"></p>
      <div class="so-admin-list" role="region" aria-label="账号列表" tabindex="0"></div>
      <div class="so-bar so-admin-nav">${button('account', '我的账号')}
        ${button('admin-prev', '上一页')}<span></span>${button('admin-next', '下一页')}
      </div>`);
    const search = find('.so-admin-search'), input = find('[name=query]');
    const status = find('.so-admin-meta span'), list = find('.so-admin-list');
    const prev = find('[data-so=admin-prev]'), next = find('[data-so=admin-next]');
    const refreshButton = find('[data-so=admin-refresh]');
    input.value = query;
    search.onsubmit = event => {
      event.preventDefault();
      if (current()) showAdmin(view, input.value.trim());
    };
    refreshButton.onclick = () => showAdmin(view, query, page);
    prev.disabled = next.disabled = refreshButton.disabled = true;
    status.textContent = '正在读取账号…';
    find('.so-admin-notice').textContent = notice;
    try {
      const data = await enqueue(() => current() ? api('admin/players', { query, page }, name) : null);
      if (!current()) return;
      if (!Array.isArray(data?.rows) || !(data.pageSize > 0)) throw new Error(offline);
      const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
      if (data.page > pages && page > pages) return showAdmin(view, query, pages, notice);
      status.textContent = '共 ' + data.total + ' 个账号';
      find('.so-admin-nav span').textContent = data.page + ' / ' + pages;
      prev.disabled = data.page <= 1;
      next.disabled = data.page >= pages;
      prev.onclick = () => showAdmin(view, query, data.page - 1);
      next.onclick = () => showAdmin(view, query, data.page + 1);
      if (!data.rows.length) list.textContent = query ? '没有匹配的昵称。' : '暂无账号。';
      for (const player of data.rows) {
        const row = document.createElement('article');
        row.className = 'so-admin-row';
        const protectedPlayer = player.admin === true || player.id === playerId || player.name === name;
        row.innerHTML = `<div><strong></strong></div>
          <div class="so-admin-times"><span></span><span></span></div>
          ${protectedPlayer ? '<b>管理员</b>' : button('admin-delete', '删除')}`;
        row.querySelector('strong').textContent = player.name;
        const scores = [
          ['Sans', player.place, player.hp],
          ['Flowey', player.floweyPlace, player.floweyHp],
          ['Asriel', player.asrielPlace, player.asrielHp]
        ].filter(([, place]) => place > 0);
        if (!scores.length) scores.push(['未上榜']);
        for (const [label, place, hp] of scores) {
          const score = document.createElement('small');
          score.textContent = place ? `${label} 第 ${place} 名 · ${hp} HP` : label;
          row.firstElementChild.append(score);
        }
        const times = row.querySelectorAll('span');
        times[0].textContent = '注册时间　' + adminDate(player.registeredAt);
        times[1].textContent = '上次登录　' + adminDate(player.lastLoginAt);
        if (!protectedPlayer) {
          const remove = row.querySelector('button');
          remove.setAttribute('aria-label', '删除账号 ' + player.name);
          remove.onclick = () => {
            if (current()) confirmDeletion(view, player, query, data.page);
          };
        }
        list.append(row);
      }
    } catch (error) {
      if (!current() || expired(error)) return;
      status.textContent = '读取失败';
      list.textContent = error.message;
    } finally {
      refreshButton.disabled = false;
    }
  }

  function confirmDeletion(view, player, query, page) {
    if (!admin || player.admin || player.id === playerId || player.name === name) return;
    const current = adminScreen(view, '删除账号');
    const { root } = view;
    root.insertAdjacentHTML('beforeend', `
      <form class="so-form so-admin-confirm" autocomplete="off" novalidate>
        <p class="so-admin-warning">即将永久删除账号「<strong></strong>」及其云存档、排行榜成绩和成就。删除后无法恢复。</p>
        <label>重新输入要删除的完整昵称<input name="name" required maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <label>你本人的管理员密码<input name="password" type="password" required maxlength="256" autocomplete="off"></label>
        <p class="so-message" role="alert"></p>
        <div class="so-bar">${button('admin-cancel', '取消')}<button class="so-danger" type="submit">永久删除</button></div>
      </form>`);
    const form = root.querySelector('form');
    const nick = form.elements.namedItem('name'), pwd = form.elements.namedItem('password');
    const message = form.querySelector('.so-message'), submitButton = form.querySelector('[type=submit]');
    const cancel = form.querySelector('[data-so=admin-cancel]');
    form.querySelector('strong').textContent = player.name;
    // The game can dismiss the whole panel with Escape outside this form.
    const cleanup = new MutationObserver(() => {
      if (view.host.contains(form)) return;
      pwd.value = '';
      cleanup.disconnect();
    });
    cleanup.observe(view.host, { childList: true, subtree: true });
    nick.focus({ preventScroll: true });
    cancel.onclick = () => {
      pwd.value = '';
      if (current()) showAdmin(view, query, page);
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!current() || submitButton.disabled) return;
      if (nick.value !== player.name) {
        message.textContent = '昵称不匹配，请重新输入完整昵称。';
        nick.focus();
        return;
      }
      if (!pwd.value) {
        message.textContent = '请输入你本人的管理员密码。';
        pwd.focus();
        return;
      }
      submitButton.disabled = cancel.disabled = nick.disabled = pwd.disabled = true;
      message.textContent = '正在核验并删除…';
      try {
        const result = await enqueue(() => {
          if (!current()) return null;
          const request = api('admin/delete', { id: player.id, name: nick.value, password: pwd.value }, name);
          pwd.value = '';
          return request;
        });
        if (!current()) return;
        if (result?.ok !== true) throw new Error('无法确认删除结果，请返回列表刷新。');
        showAdmin(view, query, page, '已删除账号「' + player.name + '」。');
      } catch (error) {
        if (!current() || expired(error)) return;
        message.textContent = error.status ? error.message : '无法确认删除结果，请返回列表刷新。';
      } finally {
        pwd.value = '';
        submitButton.disabled = cancel.disabled = nick.disabled = pwd.disabled = false;
      }
    };
  }

  function open(host, mode, close = noOp, boss = 'sans') {
    if (!name) mode = 'gate';
    const root = document.createElement('div');
    root.className = 'so-box';
    host.classList.add('social');
    host.classList.toggle('so-gate', mode === 'gate');
    host.replaceChildren(root);
    const view = { host, root, mode, close, register: mode === 'gate', nick: '', revision: 0,
      boss: boards.has(boss) ? boss : 'sans' };
    active = view;

    function display(target) {
      if (target === 'admin' && !admin) return;
      view.mode = target;
      host.classList.toggle('so-wide', target === 'rank');
      host.classList.toggle('so-admin', target === 'admin');
      if (target !== 'gate') host.setAttribute('aria-label', target === 'admin' ? '账号管理' : target === 'rank' ? '排行榜' : '我的账号');
      host.scrollTop = 0;
      if (target === 'rank') showRank(view);
      else if (target === 'admin') showAdmin(view);
      else showAccount(view);
    }
    view.display = display;

    root.addEventListener('submit', event => {
      event.preventDefault();
      if (view.mode !== 'admin') submit(view, event.target);
    });
    root.addEventListener('click', event => {
      const action = event.target.closest('button[data-so]')?.dataset.so;
      if (!action || !panelOpen(view) || busy) return;
      if (view.mode === 'gate' && action !== 'login' && action !== 'register') return;
      switch (action) {
        case 'close': active = null; close(); break;
        case 'admin':
        case 'account':
        case 'rank': display(action); break;
        case 'retry': retry(); break;
        case 'logout': identify('logout', {}, view); break;
        case 'login':
        case 'register':
          if (view.register === (action === 'register')) return;
          view.nick = root.querySelector('[name="name"]').value;
          view.register = !view.register;
          issue = '';
          showAccount(view);
          break;
      }
    });
    display(mode);
  }

  function duel(action, result = {}) {
    const owner=account;
    return enqueue(async()=>{
      if(!name||owner!==account) throw new Error('登录已失效。');
      try { return await api('sans/'+action,result,name) }
      catch(error){expired(error);throw error}
    });
  }
  window.Cloud = { init, push, open, duel, deleteFile, slotVersion:i=>slotVersions[i] };
})();
