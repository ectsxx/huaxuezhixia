(() => {
  'use strict';
  const sparkle = '<svg class="bk-gem" viewBox="0 0 15 15" fill="currentColor" aria-hidden="true"><path d="M7 0h1v3h1v2h1v1h2v1h3v1h-3v1h-2v1H9v2H8v3H7v-3H6v-2H5V9H3V8H0V7h3V6h2V5h1V3h1z"/></svg>';
  const cross = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="2.4"/></svg>';

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  // 同心环表示各层拥有的电子数，不模拟电子运动轨迹。
  function diagram(el, layer) {
    const n = el.shells.length;
    const rings = el.shells.map((count, i) => {
      const radius = n === 1 ? 67 : 36 + i * 57 / (n - 1);
      const dots = Array.from({ length: count }, (_, k) => {
        const a = 2 * Math.PI * k / count + (i % 2 ? Math.PI / count : 0);
        const x = (100 + Math.sin(a) * radius).toFixed(2);
        const y = (100 - Math.cos(a) * radius).toFixed(2);
        return `<rect x="${x}" y="${y}" width="5" height="5" transform="translate(-2.5 -2.5)"/>`;
      }).join('');
      return `<g class="${i === layer ? 'bk-hot' : ''}"><circle cx="100" cy="100" r="${radius}"/>${dots}</g>`;
    }).join('');
    return `<button type="button" class="bk-model" data-bk="cycle" aria-label="${el.name}原子电子层示意，点按切换电子层">
      <svg viewBox="0 0 200 200" aria-hidden="true">${rings}
        <text x="100" y="108" text-anchor="middle">${el.symbol}</text>
      </svg></button>
      <div class="bk-layers" role="group" aria-label="选择电子层">${el.shells.map((num, i) =>
        `<button type="button" data-bk="layer" data-i="${i}" aria-label="第 ${i+1} 层，${num} 个电子" aria-pressed="${layer === i}">${'KLMNOP'[i]}</button>`
      ).join('')}</div>
      <div class="bk-caption" aria-live="polite">第 ${layer+1} 层 <b>${el.shells[layer]}</b> 个电子 · 共 ${el.z} 个</div>`;
  }

  window.openCodex = function (host, { done = [], errors = [], stars = [], close }) {
    const all = window.ELEMENTS;
    const ids = all.map((_, i) => i);
    const lit = new Set(done);
    const misses = ids.filter(i => errors[i] > 0).sort((a, b) => errors[b] - errors[a]);
    let index = misses[0] ?? done[done.length - 1] ?? 0;
    let layer, run;
    host.classList.add('codex');
    const root = document.createElement('div');
    root.className = 'bk-body';
    host.replaceChildren(root);
    const get = selector => root.querySelector(selector);
    const action = (name, label) => `<button type="button" data-bk="${name}">${label}</button>`;
    const header = (title, count) => `<div class="bk-head">${sparkle}<h2>${title}</h2><span>${count}</span>
      <button type="button" data-bk="close" aria-label="关闭图鉴">${cross}</button></div>`;

    function archive() {
      run = null;
      root.innerHTML = header('元素图鉴', `已点亮 ${lit.size} / ${all.length}`) +
        `<div class="bk-list" role="group" aria-label="元素目录">${all.map((el, i) =>
          `<button type="button" data-bk="item" data-i="${i}" style="--ink:${el.color}"
            aria-label="${el.symbol} ${el.name}，${lit.has(i) ? '已点亮' : '未点亮'}${errors[i] ? '，有错题' : ''}">
            <b>${el.symbol}</b><span>${el.name}</span>${lit.has(i) ? sparkle : ''}
          </button>`).join('')}</div>
        <div class="bk-main"><div class="bk-atom"></div><div class="bk-details"></div></div>
        <div class="bk-foot"><span>${sparkle} 已点亮</span>
          ${misses.length ? action('missed', `错题复习 · ${misses.length}`) : ''}
          ${action('all', '全部练习')}</div>`;
      select(index);
      host.scrollTop = 0;
    }

    function select(i) {
      index = i;
      const el = all[i];
      layer = el.shells.length - 1;
      root.style.setProperty('--ink', el.color);
      root.querySelectorAll('[data-bk="item"]').forEach((btn, j) => {
        btn.setAttribute('aria-pressed', j === i);
        btn.tabIndex = j === i ? 0 : -1;
      });
      get('.bk-atom').innerHTML = diagram(el, layer);
      get('.bk-details').innerHTML = `
        <div class="bk-name"><h3>${el.name}</h3><b>${el.symbol}</b><span>原子序数 ${el.z} · ${el.category}</span></div>
        <div class="bk-record"><span>最佳</span>
          <span class="bk-rating" role="img" aria-label="${stars[i] || 0} 星">${[1, 2, 3].map(n =>
            `<i class="${stars[i] >= n ? 'bk-lit' : ''}">${sparkle}</i>`).join('')}</span>
          <span>${lit.has(i) ? '已点亮' : '未点亮'}</span>${errors[i] ? `<b>答错 ${errors[i]} 次</b>` : ''}
        </div>
        <dl><dt>元素性质</dt><dd>${el.property}</dd>
        <dt>用途 · ${el.use}</dt><dd>${el.why}</dd>
        <dt>发现小史</dt><dd>${el.history}</dd></dl>`;
    }

    function start(missed) {
      const queue = shuffle([...(missed ? misses : ids)]);
      run = { missed, queue, total: queue.length, wrong: new Set(), answered: false };
      question();
    }

    function question() {
      const { queue, missed, total, wrong } = run;
      const title = missed ? '错题复习' : '全部练习';
      const goBack = action('back', '返回图鉴');
      run.answered = false;
      host.scrollTop = 0;
      if (!queue.length) {
        root.innerHTML = header(title, '练习完成') +
          `<div class="bk-end">${sparkle}<h3>${total} 种元素全部答对</h3>
            <p>首次答对 ${total - wrong.size} 题 · 重练掌握 ${wrong.size} 题</p></div>
          <div class="bk-foot">${goBack}${action('again', '再练一次')}</div>`;
        get('[data-bk="back"]').focus({ preventScroll: true });
        return;
      }
      const el = all[queue[0]];
      const options = shuffle([el.symbol, ...el.decoys]);
      root.innerHTML = header(title, `已掌握 ${total - queue.length} / ${total}`) +
        `<div class="bk-quiz">
          <div class="bk-ask">${wrong.has(queue[0]) ? '再试一次' : '实验委托'} · 选出需要的元素</div>
          <h3>${el.challenge}</h3>
          <div class="bk-options">${options.map((symbol, i) => {
            const item = all.find(e => e.symbol === symbol);
            return `<button type="button" data-bk="answer" data-symbol="${symbol}" style="--ink:${item.color}"><small>${i+1}</small><b>${symbol}</b>${item.name}</button>`;
          }).join('')}</div>
          <div class="bk-response" role="status"></div>
        </div><div class="bk-foot">${goBack}<span>练习不影响星级</span></div>`;
      get('[data-bk="answer"]').focus({ preventScroll: true });
    }

    function answer(btn) {
      if (run.answered) return;
      run.answered = true;
      const i = run.queue.shift();
      const el = all[i];
      const correct = btn.dataset.symbol === el.symbol;
      if (!correct) {
        run.wrong.add(i);
        run.queue.push(i);
        btn.classList.add('bk-wrong');
      }
      root.querySelectorAll('[data-bk="answer"]').forEach(option => {
        option.disabled = true;
        option.classList.toggle('bk-right', option.dataset.symbol === el.symbol);
      });
      get('.bk-response').innerHTML = `<b>${correct ? '答对了' : '需要的是' } · ${el.name}（${el.symbol}）</b><p>${el.why}</p>`;
      get('.bk-foot span').outerHTML = action('next', run.queue.length ? (!correct && run.queue.length === 1 ? '再试一次' : '下一题') : '查看成绩');
      get('[data-bk="next"]').focus();
    }

    root.addEventListener('click', event => {
      const btn = event.target.closest('button[data-bk]');
      if (!btn || btn.disabled) return;
      const key = btn.dataset.bk;
      switch (key) {
        case 'close': close(); break;
        case 'item': select(+btn.dataset.i); break;
        case 'cycle':
        case 'layer':
          layer = key === 'cycle' ? (layer + 1) % all[index].shells.length : +btn.dataset.i;
          get('.bk-atom').innerHTML = diagram(all[index], layer);
          get(key === 'cycle' ? '.bk-model' : '.bk-layers [aria-pressed=true]').focus({ preventScroll: true });
          break;
        case 'missed': start(true); break;
        case 'all': start(false); break;
        case 'answer': answer(btn); break;
        case 'next': question(); break;
        case 'again': start(run.missed); break;
        case 'back': archive(); focusItem(); break;
      }
    });

    function focusItem() {
      get('.bk-list [aria-pressed=true]').focus({ preventScroll: true });
    }

    root.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const key = event.key;
      if (run && !run.answered && /^[123]$/.test(key)) {
        const option = get(`.bk-options button:nth-child(${key})`);
        if (option) {
          event.preventDefault();
          option.click();
        }
        return;
      }
      const group = event.target.closest('.bk-list, .bk-layers, .bk-options');
      if (!group || !['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;
      event.preventDefault();
      const buttons = Array.from(group.children);
      const n = buttons.length;
      const columns = buttons.filter(b => b.offsetTop === buttons[0].offsetTop).length;
      const step = columns < n ? columns : 1;
      const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -step, ArrowDown: step };
      const j = key === 'Home' ? 0 : key === 'End' ? n - 1 : (buttons.indexOf(event.target) + delta[key] + n) % n;
      buttons[j].focus();
      if (!run) buttons[j].click();
    });

    archive();
    focusItem();
  };
})();
