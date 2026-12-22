// 化学之下 · 设置。只向宿主提交新对象；配置持久化由游戏管理。
(() => {
  'use strict';
  const actions = {
    left: '向左', dash: '冲刺', right: '向右', use: '互动', up: '向上',
    map: '地图', down: '向下', book: '图鉴', item: '补给', pause: '暂停'
  };
  const labels = {
    Space: '空格', Escape: 'Esc', ShiftLeft: '左 Shift', ShiftRight: '右 Shift',
    ControlLeft: '左 Ctrl', ControlRight: '右 Ctrl', AltLeft: '左 Alt', AltRight: '右 Alt',
    ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
    Enter: 'Enter', NumpadEnter: '数字回车', Backspace: '退格',
    Backquote: '`', Minus: '−', Equal: '=', BracketLeft: '[', BracketRight: ']',
    Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
    NumpadAdd: '数字 +', NumpadSubtract: '数字 −', NumpadMultiply: '数字 ×',
    NumpadDivide: '数字 ÷', NumpadDecimal: '数字 .'
  };

  function keyLabel(code) {
    if (!code) return '未设置';
    if (Object.prototype.hasOwnProperty.call(labels, code)) return labels[code];
    return code.replace(/^(?:Key|Digit)([A-Z0-9])$/, '$1').replace(/^Numpad([0-9])$/, '数字 $1');
  }

  const copy = source => ({...source, keys: {...source.keys}});
  const slider = (key, name) => `
    <label class="opt-volume">
      <span>${name}</span>
      <input type="range" min="0" max="100" step="1" data-volume="${key}" aria-label="${name}">
      <output></output>
    </label>`;
  const star = '<i aria-hidden="true" class="opt-star"></i>';
  const hint = '选择按键后按下新键，Esc 取消。方向键和 Enter 固定可用。';

  function openOptions(host, {config, defaults, change, close, guide, exitLab}) {
    let current = copy(config), active = null;
    host.classList.add('options');
    host.setAttribute('aria-label', '游戏设置');
    delete host.dataset.listening;
    host.innerHTML = `
      <div class="opt-content">
        <div class="opt-heading">
          ${star}<h2>游戏设置</h2><i class="opt-rule" aria-hidden="true"></i>
          <button type="button" class="opt-close" aria-label="关闭设置" title="关闭设置"></button>
        </div>
        <div class="opt-body">
          <div class="opt-sound">${slider('music','音乐')}${slider('sfx','音效')}</div>
          <button type="button" class="opt-motion" role="switch" aria-checked="false">
            <span>减弱特效</span><i aria-hidden="true"></i>
          </button>
          <button type="button" class="opt-guide">游戏攻略 <span>机关解法、战斗与结局</span></button>
          <h3>${star}按键设置</h3>
          <div class="opt-keys">${Object.entries(actions).map(([id,label]) => `
            <button type="button" class="opt-key" data-bind="${id}">
              <span>${label}</span><kbd></kbd>
            </button>`).join('')}</div>
          <p class="opt-status" role="status" aria-live="polite"></p>
        </div>
        <div class="opt-foot">
          <span class="opt-author">制作人：ects</span>
          <div class="opt-community"><span>B站昵称：恶臭xx</span><span>粉丝群：766055152</span></div>
          <p class="opt-disclaimer"><b>免责声明</b>一切内容版权归 <strong lang="en">Toby Fox (UNDERTALE)</strong> 所有。</p>
          <button type="button" class="opt-reset">恢复默认</button>
          <button type="button" class="opt-done">完成</button>
        </div>
      </div>`;

    const root = host.firstElementChild;
    const find = name => root.querySelector('.opt-' + name);
    const status = find('status'), motion = find('motion');
    find('guide').onclick=()=>{if(!active)guide()};
    if(exitLab){
      const off=document.createElement('button');off.className='opt-guide opt-exit';off.type='button';
      off.textContent='关闭测试模式 · 返回正式存档';off.onclick=()=>{if(!active)exitLab()};
      find('guide').after(off);
    }
    const inputs = root.querySelectorAll('input');
    const keys = root.querySelectorAll('.opt-key');
    const commit = () => change(copy(current));

    function render() {
      for (const input of inputs) {
        const value = Math.round(current[input.dataset.volume] * 100);
        input.value = value;
        input.style.setProperty('--level', value + '%');
        input.nextElementSibling.textContent = value + '%';
      }
      motion.setAttribute('aria-checked', String(current.reduced));
      for (const button of keys) {
        const id = button.dataset.bind;
        const label = id === active ? '按下新键' : keyLabel(current.keys[id]);
        button.lastElementChild.textContent = label;
        button.setAttribute('aria-label', actions[id] + '：' + label);
        button.setAttribute('aria-pressed', String(id === active));
      }
    }

    function message(text, error = false) {
      status.textContent = text;
      status.classList.toggle('opt-error', error);
    }

    function listen(id = null, text = hint) {
      active = id;
      if (id) host.dataset.listening = '1';
      else delete host.dataset.listening;
      message(text);
      render();
    }

    function finish() {
      delete host.dataset.listening;
      active = null;
      close();
    }

    for (const input of inputs) {
      input.oninput = () => {
        current[input.dataset.volume] = Number(input.value) / 100;
        listen();
        commit();
      };
    }
    motion.onclick = () => {
      current.reduced = !current.reduced;
      listen();
      commit();
    };
    find('reset').onclick = () => {
      current = copy(defaults);
      listen(null, '音量、特效和按键均已恢复默认。');
      commit();
    };
    find('done').onclick = find('close').onclick = finish;

    for (const button of keys) {
      button.onclick = () => {
        const id = button.dataset.bind;
        button.focus({preventScroll:true});
        if (active === id) listen();
        else listen(id, '正在设置「' + actions[id] + '」：按下新键。按 Esc 或再次点选可取消。');
      };
    }
    root.addEventListener('focusin', e => {
      if (active && e.target.dataset.bind !== active) listen();
    });

    // Keep the keyboard hook on the disposable contents, never on the document.
    root.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.code === 'Escape') {
        e.preventDefault();
        if (!e.repeat) active ? listen() : finish();
        return;
      }
      if (!active) {
        if (e.key === 'Tab') {
          const first = find('close'), last = find('done');
          if (e.shiftKey && e.target === first || !e.shiftKey && e.target === last) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }
        return;
      }
      e.preventDefault();
      if (e.repeat || e.isComposing) return;
      const code = e.code;
      if (/^(Arrow(Left|Right|Up|Down)|Enter|NumpadEnter|Digit[1-4]|Numpad[1-4])$/.test(code)) {
        message('方向键、Enter 和 1–4 是固定辅助键，请换一个键。Esc 取消。', true);
        return;
      }
      if (!code || e.metaKey || e.ctrlKey || e.altKey ||
          /^(F\d+|Tab|ContextMenu|Backspace|CapsLock|NumLock|ScrollLock|Pause|PrintScreen|Unidentified)$/.test(code) ||
          /^(Meta|Control|Alt|Browser|Media|Audio|Launch|Power|Sleep|WakeUp)/.test(code)) {
        message('此按键由浏览器或系统保留，请换一个键。Esc 取消。', true);
        return;
      }

      const conflict = Object.keys(actions).find(id => id !== active && current.keys[id] === code);
      if (conflict) {
        message(keyLabel(code) + ' 已用于「' + actions[conflict] + '」，请换一个键。Esc 取消。', true);
        return;
      }
      const id = active;
      current.keys[id] = code;
      listen(null, '「' + actions[id] + '」已设为 ' + keyLabel(code) + '。');
      commit();
    }, true);

    listen();
    host.scrollTop = 0;
    find('close').focus({preventScroll:true});
  }
  window.openOptions = openOptions;
  window.keyLabel = keyLabel;
})();
