// 所有声音均来自本机提供的素材。曲号沿用音乐目录的编号，按场景加载。
(() => {
  'use strict';
  const themes = {
    silent:0, menu:7, fall:18, home:10, ruins:6, snow:15, town:5, waterfall:30,
    lab:27, hotland:19, core:35, castle:24, challenge:22,
    peace:4, neutral:33, slaughter:2, finale:3,
    world:6, port:30, peak:19, study:26, show:28
  };
  const battles = [17,1,32,21,12,16,20,13,11,31,28,14,4,33,2];
  // 用每首曲子的实测平均响度校准，压限前保留瞬态。
  const levels = {1:1.53,2:1.97,3:1.53,4:1.68,5:1.93,6:1.86,7:2.45,10:2.57,11:1.43,12:1.86,13:2.09,14:1.14,15:3.05,16:1.55,17:2.32,18:3.39,19:1.72,20:1.64,21:0.87,22:1.84,24:1.95,26:2.07,27:1.41,28:0.92,30:2.66,31:1.72,32:1.29,33:0.89,35:3.39};

  // 合并 78 段短采样，切片单位为秒：[开始位置, 时长]。
  // s = 补充音效·战斗与场景，v = 补充音效·角色与文字，r = 原音效根目录。
  const cuts = {
    s01:[0.1,0.24317], s03:[0.40317,0.06313], s04:[0.52629,0.32712], s05:[0.91342,0.26412],
    s08:[1.23754,0.31], s10:[1.60754,0.44], s11:[2.10754,0.31158], s12:[2.47912,0.16254],
    s14:[2.70167,0.34054], s16:[3.10221,0.18], s17:[3.34221,0.03271], s19:[3.43492,0.05333],
    s21:[3.54825,0.75246], s22:[4.36071,0.42312], s23:[4.84383,1.04], s24:[5.94383,0.34],
    s26:[6.34383,0.16254], s27:[6.56637,0.41208], s28:[7.03846,0.52], s30:[7.61846,2.83721],
    s32:[10.51567,0.11417], s33:[10.68983,0.71008], s36:[11.45992,0.0945], s37:[11.61442,0.41654],
    s38:[12.09096,0.45238], s40:[12.60333,0.077], s44:[12.74033,0.46825], s45:[13.26858,0.06208],
    s46:[13.39067,0.18], s47:[13.63067,0.18], s49:[13.87067,0.47], s50:[14.40067,1.07142],
    s51:[15.53208,0.64], s52:[16.23208,0.33], s53:[16.62208,0.54854], s54:[17.23062,0.12483],
    s55:[17.41546,0.18425], s56:[17.65971,0.13933], s57:[17.85904,0.56], s58:[18.47904,0.38],
    s59:[18.91904,0.31], s60:[19.28904,0.16], s61:[19.50904,0.32], s64:[19.88904,0.61],
    s66:[20.55904,0.29], s68:[20.90904,0.39], s71:[21.35904,1.21396], s72:[22.633,1.013],
    s74:[23.706,0.15], v03:[23.916,0.09375], v04:[24.06975,0.05871], v05:[24.18846,0.05483],
    v06:[24.30329,0.07004], v08:[24.43333,0.05804], v09:[24.55138,0.10229], v10:[24.71367,0.09821],
    v11:[24.87187,0.11858], v12:[25.05046,0.08038], v13:[25.19083,0.06533], v14:[25.31617,0.06533],
    v15:[25.4415,0.10883], v16:[25.61033,0.13787], v17:[25.80821,0.10883], v18:[25.97704,0.10883],
    v19:[26.14588,0.07983], v20:[26.28571,0.04354], v21:[26.38925,0.07983], v22:[26.52908,0.10883],
    v30:[26.69792,0.04354], v31:[26.80146,0.04354], v32:[26.905,0.04354], v33:[27.00854,0.04354],
    v34:[27.11208,0.04354], v35:[27.21562,0.04354], r02:[27.31917,0.71], r06:[28.08917,0.65],
    r16:[28.79917,0.38], r26:[29.23917,1.74883]
  };
  // 采样、增益、变速、最短间隔（秒）。同时发射的同类弹幕共用一声。
  const cues = {
    hover:['s54',.22,1,.072], click:['s55',.31], back:['s54',.27,.78],
    start:['s04',.54], fall:['s30',.48], warp:['r26',.41,1.15],
    step:['s40',.105,1,.105], dash:['s52',.23,1.42,.14],
    jump:['s45',.26,.82,.068], land:['s12',.31,.85,.12], knock:['s12',.3],
    open:['s26',.32], door:['s22',.37], shut:['s21',.37], switch:['s46',.36],
    puzzle:['s50',.49], call:['s14',.37], book:['s11',.32], save:['s53',.49],
    chip:['s08',.27,1.12], splash:['s61',.29,1,.14],
    correct:['s37',.47,1.18], wrong:['s27',.41], shield:['s26',.46,.82],
    heal:['s37',.48], level:['s44',.52], flee:['s52',.35],
    slash:['s58',.48], stamp:['s24',.53], hurt:['s24',.5],
    hit:['s38',.62,1,.075], break:['s32',.59], lose:['s33',.54],
    dust:['s23',.46], win:['s71',.42], ending:['s72',.46],
    warning:['s01',.38,1,.098], shoot:['s56',.29,1,.058], ring:['s64',.23,1.32,.106],
    swing:['s66',.32,1.2,.055], bone:['s47',.36,.88,.07], charge:['r06',.36,1.08,.14],
    beam:['s57',.42,.85,.107], blast:['s10',.42,1,.13], spear:['r16',.37,1.09,.075],
    gravity:['s68',.42,.91,.11], fire:['s59',.29,.9,.078], star:['r02',.31,1.3,.098],
    shock:['s49',.39,1.18,.12], web:['s74',.34,.9,.1], bubble:['s16',.34,1.24,.096],
    pulse:['s05',.42], laser:['s36',.31], rumble:['s51',.31], flash:['s60',.33],
    drop:['s28',.35], press:['s17',.31], attack:['s58',.43]
  };

  const voices = ['v08','s19','s19','v12','v10','v05','s19','v13','v30','v15','v04','v03','v06','v09','v11'];
  let syllable = 0;
  function speech(id) {
    const n = syllable++;
    const key = id === 8 ? 'v'+(30+n%6) : id === 9 ? 'v'+(15+n%8) : voices[id] || 's19';
    const pitch = id === 1 ? .77 : id === 2 ? 1.19 : id === 6 ? 1.37 : 1;
    return [key, .255, pitch * [1,1.02,.99,1.01][n%4], .041];
  }

  let ctx, musicBus, effectBus, current, bank, decoding, loading, retry, raw;
  let selected = 0, hidden = false, music = .66, sfx = .8, bankOffset = 0;
  const pending = new Map(), last = new Map();
  const clamp = x => Math.min(1,Math.max(0,Number(x)||0));
  const available = key => Object.prototype.hasOwnProperty.call(themes,key);
  function bus(parent, amount) {
    const gain = ctx.createGain();
    gain.gain.value = amount;
    gain.connect(parent);
    return gain;
  }
  async function bytes(path, signal) {
    const res = await fetch('audio/'+path+'.mp3',{signal});
    if (!res.ok) throw new Error('audio '+path+': '+res.status);
    return res.arrayBuffer();
  }

  // 先取短音包。首个手势再开声卡，手机也不会在登录前尝试自动播放。
  function preload() {
    if (!raw) raw = bytes('effects-v3').catch(() => { raw = null; return null; });
    return raw;
  }
  if (location.protocol !== 'file:') preload();

  async function prepareBank() {
    if (bank || decoding || !ctx || !sfx) return;
    decoding = true;
    try {
      const data = await preload();
      if (!data) return;
      const result = await ctx.decodeAudioData(data);
      // 各解码器处理 MP3 前置补零不同；按首个采样实际起音点校准切片。
      const a = result.getChannelData(0), rate = result.sampleRate;
      let start = 0;
      while (start < rate*.24 && Math.abs(a[start]) < .05) ++start;
      if (start < rate*.24) bankOffset = start/rate - .1002;
      bank = result;
      const now = performance.now();
      for (const [name,{n,expires}] of pending) if (expires >= now) play(name,n);
    } catch (_) {
      // 网络短暂中断或解码器未就绪；下次操作重试，不让错误打断游戏。
    } finally {
      decoding = false;
      raw = null;
      pending.clear();
      if (!bank && !hidden && sfx) {
        clearTimeout(retry);
        retry = setTimeout(() => { retry = null; prepareBank(); },4500);
      }
    }
  }
  function unlock() {
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio({latencyHint:'interactive'});
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 10;
        limiter.ratio.value = 9;
        limiter.attack.value = .003;
        limiter.release.value = .16;
        limiter.connect(ctx.destination);
        musicBus = bus(limiter,music);
        effectBus = bus(limiter,sfx);
        const prime = ctx.createBufferSource();
        prime.buffer = ctx.createBuffer(1,1,ctx.sampleRate);
        prime.connect(ctx.destination);
        prime.start();
      }
      if (hidden) return;
      const resume = ctx.state !== 'running' ? ctx.resume().catch(() => {}) : undefined;
      if (!retry) prepareBank();
      switchTrack();
      return resume;
    } catch (_) { /* 声卡忙时，保留下一次手势重启的机会。 */ }
  }

  function mix(m, s) {
    music = clamp(m);
    sfx = clamp(s);
    if (!ctx) return;
    musicBus.gain.setTargetAtTime(music,ctx.currentTime,.012);
    effectBus.gain.setTargetAtTime(sfx,ctx.currentTime,.012);
    if (!sfx) pending.clear();
    else if (!retry) prepareBank();
    switchTrack();
  }
  function suspend(value) {
    hidden = !!value;
    if (!ctx) return;
    if (!hidden) return unlock();
    pending.clear();
    return ctx.suspend().catch(() => {});
  }
  function scene(key, id) {
    if (key !== 'battle' && !available(key)) return;
    selected = key === 'battle' ? battles[id] || 16 : themes[key];
    switchTrack();
  }
  function fadeOut() {
    if (!current) return;
    const {source,env} = current, now = ctx.currentTime;
    env.gain.cancelScheduledValues(now);
    env.gain.setTargetAtTime(0,now,.045);
    source.stop(now+.285);
    current = null;
  }
  async function switchTrack() {
    if (!ctx || hidden) return;
    const id = music ? selected : 0;
    if (loading?.id === id) return;
    if (loading) {
      loading.controller.abort();
      loading = null;
    }
    if (!id) { fadeOut(); return; }
    if (current?.id === id) return;
    const job = loading = {id,controller:new AbortController()};
    try {
      const data = await bytes('m'+String(id).padStart(2,'0'),job.controller.signal);
      if (loading !== job) return;
      // 配乐已为 22.05 kHz，按原采样率解码，避免每首展开成双倍大小的缓存。
      const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const decoder = Offline ? new Offline(2,1,22050) : ctx;
      const buffer = await decoder.decodeAudioData(data);
      if (loading !== job) return;
      const source = ctx.createBufferSource(), env = bus(musicBus,0);
      source.buffer = buffer;
      source.loop = true;
      source.connect(env);
      source.onended = () => { source.disconnect(); env.disconnect(); };
      fadeOut();
      env.gain.setTargetAtTime(levels[id] || 1,ctx.currentTime,.067);
      source.start();
      current = {id,source,env};
    } catch (_) {
      if (loading === job) {
        // 切场时不要让上个场景的音乐一直留在战斗里。
        fadeOut();
        setTimeout(() => { if (selected === id && music && !hidden) switchTrack(); },3600);
      }
    } finally {
      if (loading === job) loading = null;
    }
  }

  function sample(key,volume,rate,when) {
    const [offset,length] = cuts[key];
    const source = ctx.createBufferSource(), env = bus(effectBus,0);
    source.buffer = bank;
    source.playbackRate.value = rate;
    const end = when + length/rate;
    env.gain.setValueAtTime(0,when);
    env.gain.linearRampToValueAtTime(volume,when+.0015);
    env.gain.setValueAtTime(volume,end-.006);
    env.gain.linearRampToValueAtTime(0,end);
    source.connect(env);
    source.onended = () => { source.disconnect(); env.disconnect(); };
    source.start(when,offset+bankOffset,length);
  }
  function play(name, n = -1) {
    if (!ctx || hidden || !sfx || (name !== 'voice' && !Object.hasOwn(cues,name))) return;
    if (!bank) {
      // 只补播仍在画面内的提示，短音包加载后不集中倾倒旧操作。
      const grace = name === 'fall' ? 1600 : name === 'start' ? 550 : name === 'voice' ? 85 : 210;
      pending.set(name,{n,expires:performance.now()+grace});
      if (!retry) prepareBank();
      return;
    }
    const now = ctx.currentTime;
    const [clip,volume,rate=1,gap=.033] = name === 'voice' ? speech(n) : cues[name];
    if (now-(last.get(name) ?? -1)<gap) return;
    last.set(name,now);
    let speed = rate;
    if (name === 'shoot' || name === 'ring' || name === 'chip') speed *= 1 + Math.max(0,n%4)*.047;
    if (name === 'step') speed *= [.93,1.06,1.15,.84][Math.abs(n|0)%4];
    if (name === 'start') sample('s03',.46,1,now);
    sample(clip,volume,speed,now + (name === 'start' ? .10 : 0));
    if (name === 'beam') sample('s51',.25,1.21,now);
    if (name === 'bone') sample('s60',.22,1.45,now);
    if (name === 'fire') sample('s10',.18,1.68,now);
  }

  window.Sonic = {unlock,mix,scene,play,suspend};
})();
