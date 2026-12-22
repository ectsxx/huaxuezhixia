/* 化学之下 · 实验签名。每次反击有同一条预警、演出、音效与判定时间线。 */
(() => {
  'use strict';
  const {abs,min,max,round,floor,sin,cos,atan2,hypot,PI}=Math, TAU=PI*2;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const W=320,H=160,R=3,CD=1.8;
  const white='#ffffff',blue='#37deff',orange='#ffa02b';
  const dirs=['up','right','down','left'],nums=['one','two','three','four'];
  const sound=(name,n=0)=>Sonic.play(name,n);
  const soul=new Image();
  soul.src='cast-battle/souls.png';
  const finalId={peace:12,neutral:13,slaughter:14};
  const titles=['氖光花粉','铜线夜曲','晶片折线','铁芯磁场','铝骨阶梯','石墨晶格','氦气丝网','氧气突围','双原子舞','锂离子回路','钨丝星爆','氩弧三叉戟','记忆重组','名单劫持','终末滴定'];
  const facts=['氖气放电发出橙红光','铜能拉丝，善于导电','硅能制造半导体芯片','铁芯能增强磁场','铝质轻，表面有氧化膜','石墨的碳原子排成六边形','氦气比空气轻','氧气支持燃烧','两个氢原子组成氢分子','锂离子在两极间迁移','钨的熔点极高','氩气可做焊接保护气'];
  const scripts=[
    ['别急着签名。看，花粉也会认得你的名字！',['合上笔帽','你说签名得本人同意。Flowey 悄悄把根松开了。'],['等它落笔','纸上多了一圈歪歪扭扭的花瓣，里面写着它的名字。']],
    ['……我怕写完就又没人记得。能先陪我听一会儿吗？',['戴上耳机','一阵电流声过后，你听见有人用低音哼出自己的名字。'],['接着哼','你慢半拍跟上了。耳机那边传来一声很轻的笑。']],
    ['别动！镜头抓住我了……不对，怎么又只拍到你？',['蹲低一点','你蹲下来，把自己的脸挪到和他一样高的位置。'],['一起倒数','三、二、一。快门响时，他大声报出了自己的名字。']],
    ['孩子，答应我。门外有人伸手时，先看看他需要什么。',['放下武器','Toriel 看见你空着的双手，火焰慢慢往两边散开。'],['说想回家','“我明白。只是……我还没习惯一个人吃早饭。”'],['约好再来','她从围裙口袋里掏出一支笔，写了很久。']],
    ['伟大的 Papyrus 准备了超轻骨架。跨过去，才算正式认识！',['夸奖机关','“当然轻巧！我连说明书都用铝箔写了！”'],['请他示范','他跳过第一根骨头，又跑回来扶正第二根。'],['邀请合影','他在照片背面签上全名，末尾画了一个特别大的感叹号。']],
    ['清除键卡住了！快看看有没有来得及复写的那一层。',['找铅笔印','你侧过纸，最下面一页还有上一次落笔的压痕。'],['帮忙拓印','石墨擦过凹痕。Alphys 读出了第一个名字。']],
    ['客人，最上面那封急信，让你带走也不是不行哦。',['托住邮袋','你托起邮袋的绳结。最细的一根蛛丝终于松开。'],['解开丝结','没有一根丝被扯断。Muffet 抬起六只手，为你鼓掌。']],
    ['备用阀就在那儿！我扳开它时，你能替他们挡住第一枪吗？',['站到前面','你没有抢她的矛，而是挡在名单和矛尖之间。'],['归还氧气瓶','你把呼吸器推给了身后的人。Undyne 的眼神变了。'],['正面回答','“好！你说的话，我可都记下了！”她把笔当成矛递了过来。']],
    ['Temmie 正忙着堵洞！人类！把气泡两个两个排好！',['递去杯子','你在杯底贴上纸条。漏出的水在纸上洇开两团圆斑。'],['托住水泵','Temmie 的爪子终于空出来了。她高兴地甩了你一脸水。']],
    ['亲爱的观众，今晚的压轴题：片尾到底漏了谁？',['转动镜头','你把摄像机转向幕后。工作人员惊讶地停下了手里的活。'],['滚动字幕','Mettaton 开始逐个念出幕后人员的名字。收视率还在上涨。']],
    ['两个圈都在动。你能把胶片停在它们重叠的那一格吗？',['倒带','你把手指放到倒带键上。他的手在另一头跟着你画了个圈。'],['停格','胶片停住。Flowey 的影子落在他的掌心，他没有把手抽走。']],
    ['一旦打开通道，名单上每个名字的重量，都要由你承担。',['压住纸边','你用茶杯压住纸角。长戟的光越过杯口，落在一行行字上。'],['念出名单','念到熟悉的那行时，国王把三叉戟放低了一点。'],['请求同行','“让他们自己来决定吧。”国王让开了通往门前的位置。']],
    ['我把十二个名字混在一起了。你还能认出他们的声音吗？',['听低音','耳机里的低音穿过噪声。Napstablook 还在哼那支曲子。'],['喊出朋友','一阵大笑压过了电流声。Papyrus 也在！'],['接住回声','说过的话一声声重叠，排成了十二行笔迹。'],['呼唤 Asriel','最后一个声音终于回答：“嗯。我在这里。”']],
    ['名单在我手里。你留住了几个，又亲手划掉了几个？',['翻到背面','背面也有字。那是没来得及签名的人留下的压痕。'],['承认选择','你没有把划掉的名字涂白。Flowey 失去了笑容。'],['留一段安静','你没有模仿谁的声音。扩音器里，一秒，两秒，什么也没传出来。']],
    ['十二个空位。你倒是省了我不少点名的工夫。']
  ];
  const afterwords=['你看，没签字也不一定是拒绝。','……这小节，咱们再来一次吧。','嘿，你真的在听我说！','别怕。听见门外的脚步声了吗？','现在，试试我的第二套精妙机关！','我、我好像知道出了什么问题。','小心呀，这根丝还绷得很紧。','别低头！看清矛尖从哪边来！','Temmie！还有一个！','再给后台一个特写！','再退一格。对，就到我还没松手的地方。','一行也不要漏掉。','有一个声音还没回来。','每一笔可都算数。','你听见了吧？纸擦破的声音。'];
  const actionIcons=[
    'M3 17h3v-3h3v-3h3V8h3V5h3V3h3v6h-3v3h-3v3h-3v2h3v3h-5v-2H8v3H3z',
    'M5 2h13v3H5zM2 5h3v11H2zM18 5h3v11h-3zM5 16h13v3H5zM15 19h4v2h3v3h-5v-2h-2zM10 6h3v3h3v3h-3v3h-3v-3H7V9h3z',
    'M7 2h10v3H7zM8 5h3v4H8zM13 5h3v4h-3zM5 9h14v3H5zM3 12h18v8H3zM5 20h14v2H5z',
    'M2 4h3v3h4v3h2v5H7v-2H4v-3H2zM22 4h-3v3h-4v3h-2v5h4v-2h3v-3h2zM7 15h10v3h-4v3h-2v-3H7z'
  ];
  const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="'+actionIcons[n]+'"/></svg>';
  function createBattle({resume=null,testing=false,shatter=false,index,finale='',challenge=false,hp=20,maxHp=20,host,config={},wrong=()=>{},finish=()=>{}}){
    const beast=finalId[finale]??index, name=Cast.names[beast], script=scripts[beast];
    const boss=[3,4,7,11,12,13,14].includes(beast), sans=beast===14;
    let restTime=0,pushX=0,pushY=0,blink=0,landed=false;
    let mercy=!challenge&&!sans,smash=null,slashes=0,stall=false,trap=false;
    const goal=script.length-1;
    const foeMax=sans?1:beast>=12?240:boss?180:126;
    maxHp=challenge?20:clamp(round(maxHp),1,99);hp=challenge?20:clamp(round(hp),1,maxHp);
    let foe=foeMax,turn=1,hits=0,mistakes=0,insight=0,stock=challenge||sans?1:2;
    let mode='menu',clock=0,after=0,ended=false,choice=0,cursor=0,move=[],meter=0;
    let shield=0,guard=false,studied=false,damage=0,shake=0,hurt=0,release=0;
    let arena,view,elapsed=0,duration=0,phase=0,affinity,act='';
    let cues=[],objects=[],particles=[],trail=[],platforms=[],gesture=null;
    let gravity=0,web=false,blocking=false,facing=0,jump=0,keyWas=false,gate=0;
    let dash=0,cooldown=0,request=false,drag=null,turnHint='',nextLane=1;
    const fingers=new Map(), p={x:160,y:80,v:0,dx:1,dy:0,grounded:false};
    const text=(el,v)=>{if(el.textContent!==String(v))el.textContent=v};
    const element=()=>beast<12?beast:(beast===12?[0,1,4,8,11]:beast===13?[5,9,7,3,0]:[4,3,10,5,7,0,11])[(turn-1)%(beast===14?7:5)];
    host.innerHTML=`<div class="duel" data-mode="menu" data-ending="${finale}">
      <div class="duel-life"><div class="duel-label">CHARA <span>HP</span></div><div class="duel-vital"><i></i></div><b></b><small> / ${maxHp}</small><div class="duel-stock"></div></div>
      <div class="duel-enemy"><b>${name}</b><div class="duel-armor"><i></i></div><small></small></div>
      <div class="duel-center"></div><div class="duel-console"></div>
      <div class="duel-telegraph"><b></b><span></span></div>
      <div class="duel-drag" aria-hidden="true"></div>
      <div class="duel-pad">${dirs.map((d,i)=>`<button type="button" data-dir="${d}" aria-label="向${'上右下左'[i]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 16h4v-4h3V9h2v3h3v4h4v-5h-3V8h-3V5h-4v3H7v3H4z"/></svg></button>`).join('')}</div>
      <button class="duel-dash" type="button" aria-label="冲刺"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 1 3 14h7l-1 9 12-14h-8Z"/></svg><span>冲刺</span></button>
      <div class="duel-help"></div></div>`;
    const root=host.firstElementChild,get=k=>root.querySelector('.duel-'+k);
    root.classList.toggle('judgment',sans);
    const life=get('life').querySelector('b'),pad=get('drag'),dashBtn=get('dash'),dashText=dashBtn.querySelector('span');
    const panel=get('console'),card=get('telegraph'),help=get('help'),center=get('center');
    const meterBar=get('armor').firstElementChild,enemy=get('enemy').lastElementChild;
    function refresh(){
      text(life,hp); get('vital').firstElementChild.style.width=100*hp/maxHp+'%';
      text(get('stock'),'补给 × '+stock);root.classList.toggle('critical',hp<=5);
      root.classList.toggle('ready',mercy&&insight===goal);
      meterBar.style.width=100*foe/foeMax+'%';text(enemy,'HP '+foe+' / '+foeMax);
      center.innerHTML='<span>'+(challenge?'挑战模式':beast>=12?'终幕':boss?'首领战':'遭遇战')+'</span><b>第 '+turn+' 回合</b>';
    }
    function clearTouches(){
      drag=null;request=keyWas=false;fingers.clear();
      get('pad').querySelectorAll('button').forEach(b=>b.classList.remove('held'));
    }
    function setMode(next){
      mode=root.dataset.mode=next;after=0;clearTouches();move=[];
      panel.replaceChildren();refresh();
    }
    function pick(n,fx=true){
      if(n!==cursor&&fx)sound('hover');cursor=n;
      panel.querySelectorAll('[data-pick]').forEach((b,i)=>b.classList.toggle('picked',i===n));
    }
    function bind(fn,n=0){
      move=Array.from(panel.querySelectorAll('[data-pick]'));
      move.forEach((b,i)=>{
        b.onclick=()=>{if(!ended&&panel.contains(b)&&!b.disabled)fn(i)};
        b.onpointerenter=b.onfocus=()=>{if(!b.disabled)pick(i)};
      });
      pick(n,false);
    }
    function menu(msg=''){
      setMode('menu');affinity=element();
      const offer=sans&&slashes===13&&!challenge,ready=offer||mercy&&insight===goal;
      const labels=['战斗','行动','道具','宽恕'];
      const subs=['瞄准出击',mercy?(ready?'已理解':script[insight+1][0]):'观察招式','余 '+stock+' 次',sans?(offer?'接受停战':'放下武器'):ready?'和平离场':'尚未和解'];
      const line=msg||(sans?(stall?'他睡着了。现在，试着再挥一次。':Judgment.lines[slashes]):ready?name+'收起了攻击。现在可以宽恕了。':turn===1?script[0]:afterwords[beast]);
      panel.innerHTML=`<div class="duel-log"><div class="duel-caption"><span>${name}</span><b>${mercy?'理解 '+insight+' / '+goal:titles[beast]}</b></div>
        <div class="duel-line" aria-live="polite">${line}</div></div>
        <div class="duel-actions">${labels.slice(0,stall?1:mercy||sans&&!challenge?4:3).map((v,n)=>`<button data-command="${n}" data-pick="${n}" type="button" class="${n===3&&ready?'free':''}">
          ${icon(n)}<strong>${v}</strong><small>${subs[n]}</small></button>`).join('')}</div>
        <div class="duel-foot"><span>方向键选择 · Enter 确认</span><span>轻触选择行动</span></div>`;
      bind(command,offer?0:ready?3:!mercy||foe<foeMax?0:1);
    }
    function command(n){
      if(ended||mode!=='menu')return;
      sound('open');
      if(n===0){
        setMode('strike');meter=0;
        panel.innerHTML='<button class="duel-strike" type="button"><b>瞄准 · '+name+'</b><div class="duel-track"><i></i><em></em></div><span>指针接近中央时，按确认或点击出击。</span></button>';
        get('strike').onclick=attack;
      }else if(n===1){
        setMode('act');
        const canTalk=mercy&&insight<goal, el=ELEMENTS[affinity];
        const opts=[canTalk?script[insight+1][0]:'观察招式','元素解析','返回'];
        const guide=canTalk?'用行动回应对方，或解析元素获得一次护盾。':facts[affinity]+'。';
        panel.innerHTML=`<div class="duel-log"><div class="duel-caption"><span>行动 · ${name}</span><b>${el.symbol}　${el.name}</b></div>
        <div class="duel-line">${guide}</div>
        <div class="duel-choices decisions">${opts.map((v,i)=>`<button type="button" data-pick="${i}">${v}</button>`).join('')}</div></div>`;
        bind(i=>{
          if(i===2){menu();pick(1,false);return}
          if(i===1){question();return}
          if(!canTalk){
            menu(facts[affinity]+'。'+hints[beast]);return;
          }
          const [label,line]=script[++insight];
          sound('voice',beast);announce(label,line,'talk');
        });
      }else if(n===2){
        if(!stock||hp===maxHp){
          text(get('line'),!stock?'背包里只剩下一张包装纸。':'HP 已满。派可以留到下一回合。');sound('back');return;
        }
        const amount=min(6,maxHp-hp);hp+=amount;stock--;sound('heal');
        announce('奶油派 · HP +'+amount,'你把最后一点碎屑也吃掉了。','supply');
      }else if(n===3&&sans&&slashes===13&&!challenge){
        trap=true;defense();
      }else if(n===3&&sans&&!challenge){
        text(get('line'),slashes<13?'你放下了刀。他依旧挡在路中间。':'……你已经给过我答案了。');sound('back');
      }else if(n===3&&mercy){
        if(insight===goal){victory(1);return}
        text(get('line'),'对方还没准备好。试着行动：「'+script[insight+1][0]+'」。');pick(1);
      }
    }
    function question(){
      setMode('quiz');
      const el=ELEMENTS[affinity], options=[el,...el.decoys.map(sym=>ELEMENTS.find(item=>item.symbol===sym))];
      for(let i=2;i>0;i--){const j=floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
      panel.innerHTML=`<div class="duel-log duel-quiz"><div class="duel-caption"><span>元素解析</span><button class="duel-back" type="button">返回</button></div>
        <div class="duel-question">${el.challenge}</div>
        <div class="duel-clues">${el.clues[0]}</div>
        <div class="duel-choices">${options.map((it,i)=>`<button type="button" data-pick="${i}" style="--chip:${it.color}"><small>${i+1}</small><b>${it.symbol}</b><span>${it.name}</span></button>`).join('')}</div>
        <div class="duel-answer" aria-live="polite">${!challenge&&!studied?'首次答对可挡一次伤害':'答题不消耗回合'}</div></div>`;
      get('back').onclick=()=>menu();
      bind(i=>{
        if(options[i]===el){
          const gain=!challenge&&!studied;
          if(gain)guard=true;
          studied=true;sound('correct');menu((gain?'护盾 +1。':'')+el.why);
        }else{
          mistakes++;wrong(affinity);sound('wrong');move[i].disabled=true;
          text(get('answer'),options[i].name+'：'+options[i].clues[0]+'。再试一次！');
          text(get('clues'),el.clues[1]);pick(move.findIndex(b=>!b.disabled),false);
        }
      });
    }
    function attack(){
      if(mode!=='strike'||ended)return;
      if(sans){
        if(!stall)slashes++;
        turn=slashes+1;sound('slash');
        announce('MISS',stall?'他闪开了。你的另一只手握住了笔。':'第 '+slashes+' 次闪避','miss');return;
      }
      const dmg=testing?foe:meter>=.84?50:meter>=.52?41:28;
      foe=max(0,foe-dmg);sound('slash');sound('hurt');damage=dmg;
      if(!foe){victory(2);return}
      if(insight)insight--;
      announce((dmg===50?'正中目标':'命中')+' · −'+dmg+' HP',sans?'他的笔划过一行空白。下一滴，正悬在管口。':name+'稳住身形，准备反击。','impact');
    }
    function announce(title,line,kind){
      setMode(kind);
      panel.innerHTML='<div class="duel-log duel-call"><b>'+title+'</b><span>'+line+'</span></div>';
    }
    function victory(route){
      choice=route;sound(route===1||!challenge&&[12,13].includes(beast)?'heal':'dust');
      announce(route===1?'宽恕 · '+name:!challenge&&beast===12?'分开了重叠的声音':!challenge&&beast===13?'切断了扩音器':'击败 · '+name,challenge?'挑战结束。剩余 HP '+hp+' / '+maxHp:
        beast===12?'纸的两边不再争抢同一行。':beast===13?'一秒，两秒。录音里还留着一小段安静。':
        route===1?'你收起了武器。对方也向你走近了一步。':'纸面上留下了一行空白。','victory');
      root.dataset.choice=route;
    }
    function end(won){
      if(ended)return;ended=true;
      finish({won,stars:won?(mistakes||hits>2?1:hits?2:3):0,hits,mistakes,choice:won?choice:0,hp,maxHp,turns:turn});
    }
    const hints=['从花瓣的空隙穿过。','别让音符把你赶进角落。','斜线亮起，立刻让开。','看准火球之间的空隙。','逆着重力跳上台阶。','六边形会向外扩散。','上下切换蛛丝，避开气泡。','朝来矛方向举盾。','两颗气泡一组，留出距离。','蓝色停，橙色动。','离开交叉的虚线。','留意三叉戟的颜色。','飞星之间留有空隙。','躲开花瓣的中心。','重力时逆向跳；激光锁定后横移。'];
    // Relative touchpad works anywhere, so the thumb need not obscure the core.
    pad.onpointerdown=e=>{
      if (mode!=='dodge'||drag||!arena||e.button!==0)return;
      pad.setPointerCapture(e.pointerId);
      const rect=root.getBoundingClientRect();
      drag={id:e.pointerId, x:e.clientX,y:e.clientY, tx:p.x,ty:p.y,
        factor:view.w/rect.width/arena.s*(e.pointerType==='touch'?1.45:1.18)};
    };
    pad.onpointermove=e=>{
      const p=drag;
      if (!p||e.pointerId!==p.id)return;
      p.tx=clamp(p.tx+(e.clientX-p.x)*p.factor,5,W-5);
      p.ty=clamp(p.ty+(e.clientY-p.y)*p.factor,5,H-5);
      p.x=e.clientX;p.y=e.clientY;
    };
    pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{
      if(e.pointerId===drag?.id)drag=null;
    };
    function requestDash(){
      if(mode==='dodge'&&cooldown<=0&&!blocking)request=true;
    }
    // A second finger can press dash while the first holds a direction.
    // Browsers need not synthesize a click for a non-primary touch.
    dashBtn.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();
      requestDash();
    };
    dashBtn.onclick=e=>{if(e.detail===0)requestDash()};
    dashBtn.oncontextmenu=e=>e.preventDefault();

    get('pad').querySelectorAll('button').forEach(b=>{
      b.onpointerdown=e=>{
        if(mode!=='dodge'||e.button!==0)return;
        e.preventDefault();b.setPointerCapture(e.pointerId);
        fingers.set(e.pointerId,b.dataset.dir);
        pressDir(b.dataset.dir);
        b.classList.add('held');
        drag=null;
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
        fingers.delete(e.pointerId);
        if(![...fingers.values()].includes(b.dataset.dir))b.classList.remove('held');
      };
      b.oncontextmenu=e=>e.preventDefault();
    });
    function pressDir(dir){
      if(blocking)facing=dirs.indexOf(dir);
      if(web&&(dir==='up'||dir==='down'))nextLane=clamp(nextLane+(dir==='up'?-1:1),0,2);
      if(gravity&&dir===(gravity===1?'up':'down'))jump=.13;
    }
    function spark(x,y,c,count=9){
      for(let i=0;i<(config.reduced?2:count);i++){
        const a=i*TAU/count,v=32+Math.random()*45;
        particles.push({x,y,c,vx:v*cos(a),vy:v*sin(a),life:.21+Math.random()*.16});
      }
    }
    // Lock aim once, at the start of the preview. No retargeting after this point.
    function cue(when,fx,make,lead=.48,dir=2,wheel=false){
      cues.push({when,lead,fx,make,dir,wheel,started:false,sent:false});
    }
    // Snapshots round seconds to five decimals. Treat values in the same
    // half-unit as one beat so reloading cannot advance a cue by a tick.
    const due=when=>elapsed+.000005>=when;
    const windTime=c=>c.wheel?.058:min(.24,c.lead*.6);
    function pose(c){
      const lead=windTime(c),start=c.when-lead,span=lead+(c.wheel?.06:.21);
      if(elapsed>=start+span||gesture&&gesture.start>start)return;
      const gun=c.items?.[0];
      gesture={start,span,dir:c.dir,left:sans&&gun?.cannon&&gun.x<125};
    }
    function launch(){
      for(const c of cues){
        if(!c.started&&due(c.when-c.lead)){
          c.started=true;
          const aim={x:p.x,y:p.y},items=[];
          c.ax=aim.x;c.ay=aim.y;c.sign=gravity;
          c.make(items,aim);
          c.items=items;
          for(const o of items){o.age=elapsed-c.when;o.lead=c.lead;objects.push(o)}
          sound(c.fx==='beam'?'charge':'warning',affinity);
        }
        if(!c.wind&&due(c.when-windTime(c))){
          c.wind=true;pose(c);
          if(sans)sound('swing');
        }
        if(!c.sent&&due(c.when)){
          c.sent=true;sound(c.fx,affinity);release=.17;
          shake=max(shake,c.wheel?.045:sans?.14:boss?.09:.055);
          if(c.flip){setGravity(-gravity);sound('gravity')}
          for(const o of c.items){
            if(!o.wheel&&(o.kind==='laser'||o.kind==='bone'))spark(o.x,o.y,o.col,5);
          }
        }
      }
    }
    function setGravity(sign){
      gravity=sign;
      p.v=0;p.grounded=false;keyWas=false;jump=0;
      platforms=[{x:25,y:117,w:72},{x:129,y:80,w:62},{x:226,y:43,w:68}];
      if(sign<0)platforms.forEach(b=>b.y=H-b.y);
      turnHint=sign>0?'向上跳跃 · 站上台阶躲骨刺':'重力反转 · 向下跳跃';
    }
    function pellet(out,x,y,vx,vy,r=4,kind='petal',col=white,extra={}){
      out.push({kind,x,y,bx:x,by:y,vx,vy,r,col,life:4,...extra});
    }
    function fan(out,x,y,aim,half,spread,speed,kind='petal',color=white){
      const angle=atan2(aim.y-y,aim.x-x);
      for(let k=-half;k<=half;k++){
        const a=angle+k*spread;
        pellet(out,x,y,cos(a)*speed,sin(a)*speed,4,kind,color);
      }
    }
    function orbit(out,x,y,n,angle,v,kind='star',col=white,rad=0){
      for(let j=0;j<n;j++){
        const a=angle+TAU*j/n;
        pellet(out,x+rad*cos(a),y+rad*sin(a),cos(a)*v,sin(a)*v,4,kind,col);
      }
    }
    function laser(out,x,y,a,r=6,col=white,cannon=false){
      const dx=cos(a),dy=sin(a);
      const d=min(abs(dx)<.0001?Infinity:(dx>0?x:x-W)/dx,abs(dy)<.0001?Infinity:(dy>0?y:y-H)/dy);
      out.push({kind:'laser',x:x-d*dx,y:y-d*dy,dx,dy,r,col,cannon,life:cannon?.53:.27});
    }
    function ray(out,x,y,dx,dy,len,col=white,kind='bone',extra={}){
      out.push({kind,x,y,dx,dy,len,col,r:3.8,life:.65,...extra});
    }
    function erupt(out,x,sign=1,count=3,length=64,col=white,kind='bone'){
      const mid=clamp(x,15,305);
      for(let j=0;j<count;j++){
        const px=mid+13*(j-(count-1)/2);
        if(px<0||px>W)continue;
        ray(out,px,sign===1?H:0,0,-sign,length-abs(j-(count-1)/2)*7,col,kind);
      }
    }
    function strafe(out,side,height,color=white,speed=147,sign=1){
      ray(out,side===1?-4:W+4,sign===1?H:0,0,-sign,height,color,'bone',{vx:side*speed,life:336/speed});
    }
    function sweep(out,side,color,kind='bar',speed=195){
      ray(out,side===1?0:W,0,0,1,H,color,kind,{vx:side*speed,life:W/speed+0.04});
    }
    function ready(s,tag){turnHint=s;act=tag}
    function defense(){
      setMode('dodge');
      cues=[];objects=[];particles=[];trail=[];platforms=[];gesture=null;
      gravity=jump=gate=0;web=blocking=keyWas=false;facing=0;nextLane=1;
      elapsed=cooldown=dash=hurt=shield=release=shake=0;
      Object.assign(p,{x:160,y:80,dx:1,dy:0,v:0,grounded:false});
      phase=(turn-1)%(sans?7:3);
      affinity=element();
      const el=ELEMENTS[affinity];
      duration=sans?7.6:beast>=12?6.6:boss?5.8:4.9;
      ready(hints[beast],titles[beast]);
      if(sans){
        if(trap){
          duration=1.55;ready('骨牢合拢了。','沉淀');
          cue(.72,'bone',out=>{for(let x=0;x<=320;x+=8)for(const d of [1,-1])ray(out,x,d===1?160:0,0,-d,105,white,'bone',{life:1.1})});
        }else sansPattern();
      }else extraVolley({beast,turn,affinity,duration,white,blue,orange,cue,ready,pellet,fan,orbit,laser,ray,erupt,strafe,sweep,flip,setGravity,setWeb:()=>{web=true},setBlocking:()=>{blocking=true}});
      text(card.firstElementChild,el.symbol+' · '+el.name+'　'+act);
      text(card.lastElementChild,facts[affinity]);root.style.setProperty('--power',el.color);
      root.dataset.soul=blocking?'shield':web?'web':gravity?'gravity':'free';
      root.dataset.phase=phase;root.dataset.element=el.symbol;
      dashBtn.hidden=blocking;
      sound(gravity?'gravity':web?'web':blocking?'shield':'open');
      updateHelp();
    }
    function flip(when){
      cue(when,'shock',out=>out.push({kind:'flip',x:160,y:80,life:.08,col:blue}),.65,gravity===1?1:0);
      cues[cues.length-1].flip=true;
    }
    function sansPattern(){
      const lines=['铝骨断层','铁磁倒置','高温熔线','石墨断键','增氧连锁','霓虹滴定','惰性终点'];
      const tips=['按上跳跃 · 蓝骨静止安全','看重力箭头，向反方向跳','炮口锁定后，横移避开白线','跳上台阶避开低位骨墙','离开骨刺预警区，留意两侧炮口','蓝色静止 · 橙色移动 · 白色避让','绕开锁定的交叉炮线'];
      ready(tips[phase],lines[phase]);
      if([0,1,3].includes(phase)){setGravity(1);turnHint=tips[phase]}
      const cannon=(t,a,spread=0,width=7)=>cue(t,'beam',(out,q)=>{
        laser(out,q.x,q.y,a,width,white,true);
        if(spread)laser(out,q.x,q.y,a+spread,width-1,white,true);
      },.67,2);
      const stakes=(t,sign,n=4,l=94)=>cue(t,'bone',(out,q)=>erupt(out,q.x,sign||gravity,n,l),.49,sign===-1?1:0);
      const low=(t,dir,h,c=white)=>cue(t,'bone',out=>strafe(out,dir,h,c,183,gravity),.43,dir===1?0:1);
      const side=(t,s)=>cue(t,'bone',(out,q)=>{
        for(let j=-2;j<=2;j++)ray(out,s===1?0:W,clamp(q.y+13*j,6,H-6),s,0,128-abs(j)*13);
      },.54,2);
      if(slashes===23){
        duration=21.05;setGravity(1);ready('逆重力跳跃 · 随后沿圆周移动','终点 · 五重回旋');
        stakes(.9,1);flip(1.52);stakes(2.22,-1);flip(2.87);
        low(3.15,1,52);side(4,1);side(4.8,-1);
        cue(5.42,'gravity',out=>{
          for(let x=12;x<W;x+=18)for(const d of [1,-1])erupt(out,x,d,1,34);
        });
        Judgment.wheel({cue,white});return;
      }
      const cycle=floor(slashes/7);
      if(cycle){
        cannon(1.32,PI*(.13*slashes),0,4);
        if(cycle>=2)stakes(3.93,slashes%2?1:-1,3,70);
        if(cycle>=3)cannon(5.61,PI*.35,PI/2,4);
      }
      switch(phase){
        case 0:
          low(.9,1,42);stakes(1.65,1,3,68);low(2.43,-1,78,blue);low(3.47,1,48);
          stakes(4.31,-1,5,112);low(5.15,-1,56);cannon(6.2,PI/2);stakes(7,1,5,89);
          break;
        case 1:
          stakes(.96,1);flip(1.7);low(2.56,-1,42);stakes(3.45,-1,5,72);
          flip(4.17);low(4.98,1,79);cannon(5.77,PI/2);stakes(6.65,1,5,93);
          break;
        case 2:
          for(let i=0;i<8;i++)cannon(.9+i*.83,PI*(i*.28+.5),i%3===1?PI/2:0,8);
          break;
        case 3:
          low(.96,1,68);low(1.84,-1,61);cannon(2.72,PI/2);stakes(3.54,1,4,114);
          low(4.28,-1,88);cannon(5.12,.88);low(5.93,1,55);stakes(6.92,-1,4,121);
          break;
        case 4:
          for(let i=0;i<3;i++){
            const t=.88+i*2.17,s=i%2?1:-1;
            side(t,s);stakes(t+.68,-s,5,116);cannon(t+1.41,i*.72+.23,PI/2);
          }
          break;
        case 5:
          for(let i=0;i<4;i++){
            const t=.85+i*1.68;
            cue(t,'shock',out=>sweep(out,i%2?-1:1,i%2?orange:blue,'bone',253),.52,i%2);
            cannon(t+.97,PI*(.25+i*.2),0,6);
          }
          break;
        case 6:
          for(let i=0;i<8;i++){
            const t=.84+i*.83;
            if(i===2||i===5)stakes(t,i===2?1:-1,6,128);
            else cannon(t,PI*.17*(i+1),i===7?PI/3:PI/2,7);
          }
          break;
      }
      if(cycle)Judgment.pressure({cycle,phase,cue,white,laser,ray,erupt,ready});
    }
    function hit(){
      if(shield>0||mode!=='dodge'||hp<=0)return;
      if(testing||beast===3||trap)return;
      if(guard){guard=false;shield=.9;sound('shield');spark(p.x,p.y,'#7fffea',16);return}
      damage=min(hp,boss&&!sans?3:2);hp-=damage;hits++;hurt=.38;shake=.16;
      shield=sans?.46:boss?.74:.94;sound('hit');spark(p.x,p.y,'#ff3159',14);refresh();
      if(hp===0){setMode('out');sound('break')}
    }
    function moveSoul(dt,input){
      let vx=+!!input.right-+!!input.left,vy=+!!input.down-+!!input.up;
      const px=p.x,py=p.y;
      if(drag){
        vx=drag.tx-p.x;vy=drag.ty-p.y;
        if(blocking&&hypot(vx,vy)>5)facing=abs(vx)>abs(vy)?(vx>0?1:3):(vy>0?2:0);
        if(web)nextLane=clamp(round((drag.ty-36)/44),0,2);
      }
      if(blocking)return false;
      const dy=web||gravity?0:vy,m=hypot(vx,dy);
      if(m>.02&&!dash){p.dx=vx/m;p.dy=dy/m}
      if(request&&cooldown<=0){
        dash=.105;cooldown=CD;shield=max(shield,.16);spark(p.x,p.y,'#81fff1');sound('dash');
      }
      request=false;
      const d=dash?dt*398:drag?min(m,dt*181):m>0?dt*139:0;
      p.x=clamp(p.x+p.dx*d,6,W-6);
      if(gravity){
        const lift=drag?vy*gravity<-7:gravity>0?input.up:input.down;
        if(lift&&!keyWas)jump=.13;
        keyWas=!!lift;
        if(jump>0&&(p.grounded||gate>0)){
          p.v=-gravity*326;jump=gate=0;p.grounded=false;sound('jump');
        }
        jump=max(0,jump-dt);gate=max(0,gate-dt);
        p.v+=gravity*677*dt;p.y+=p.v*dt;
        const was=p.grounded;
        p.grounded=false;
        if(p.v*gravity>=0){
          for(const b of platforms){
            const floor=b.y-gravity*6;
            if(p.x>=b.x-2&&p.x<=b.x+b.w+2&&(py-floor)*gravity<=.01&&(p.y-floor)*gravity>=0){
              p.y=floor;p.grounded=true;
            }
          }
          if((gravity>0&&p.y>=H-6)||(gravity<0&&p.y<=6)){
            p.y=gravity>0?H-6:6;p.grounded=true;
          }
          if(p.grounded){if(!was&&abs(p.v)>60)sound('land');p.v=0;gate=.07}
        }
        if(p.y<6||p.y>H-6){p.y=clamp(p.y,6,H-6);p.v=0}
      }else if(web){
        p.y+=clamp(36+nextLane*44-p.y,-dt*310,dt*310);
      }else p.y=clamp(p.y+p.dy*d,6,H-6);
      const moving=hypot(p.x-px,p.y-py)>dt*1.3;
      if(!config.reduced&&moving&&(!trail.length||trail[trail.length-1].life<.075))trail.push({x:p.x,y:p.y,life:.1});
      return moving;
    }
    const extend=o=>o.vx||o.kind==='laser'?1:clamp(min(o.age/.12,(o.life-o.age)/.15),0,1);
    function updateObject(o,dt,moving){
      o.age+=dt;
      if(o.age<0||o.age>o.life||o.kind==='flip')return;
      if(o.kind==='laser'||o.len){
        if(o.vx)o.x+=o.vx*dt;
        const len=o.kind==='laser'?(o.reach??400):o.len*extend(o);
        const proj=clamp((p.x-o.x)*o.dx+(p.y-o.y)*o.dy,0,len);
        const distance=hypot(p.x-o.x-proj*o.dx,p.y-o.y-proj*o.dy);
        const radius=o.cannon?Blaster.radius(o):o.r;
        if(radius>0&&distance<R+radius&&len>1&&(o.col===blue?moving:o.col===orange?!moving:true))hit();
        return;
      }
      if(o.path){const xy=o.path(o.age);o.x=xy.x;o.y=xy.y}else{
      const bend=o.sway?o.sway*sin(o.age*4+(o.angle||0)):0;
      o.x=o.bx+o.vx*o.age+(o.vy?bend:0);
      o.y=o.by+o.vy*o.age+(o.vx?bend:0);
      }
      if(o.x<-16||o.y<-16||o.x>W+16||o.y>H+16){o.age=10;return}
      const d=hypot(p.x-o.x,p.y-o.y);
      if(beast===3&&d<32){
        // Toriel consciously turns her flames aside before contact.
        const a=atan2(o.y-p.y,o.x-p.x);
        o.path=null;
        o.x=p.x+max(24,d)*cos(a);o.y=p.y+max(24,d)*sin(a);
        o.bx=o.x;o.by=o.y;o.vx=105*cos(a);o.vy=105*sin(a);o.age=0;return;
      }
      if(blocking&&d<=22&&o.from===facing){
        o.age=10;spark(o.x,o.y,'#78ffd2');sound('shield');return;
      }
      if(d<o.r+R){o.age=10;hit()}
    }
    function commandFinal(){
      mode='menu';command(0);attack();
    }
    function tick(dt,input){
      elapsed+=dt;
      shield=max(0,shield-dt);cooldown=max(0,cooldown-dt);dash=max(0,dash-dt);
      release=max(0,release-dt);hurt=max(0,hurt-dt);shake=max(0,shake-dt);
      if(gesture&&elapsed>=gesture.start+gesture.span)gesture=null;
      if(stall){
        restTime+=dt;blink=max(0,blink-dt*2);request=false;
        const left=input.left||drag&&drag.tx<=89,down=input.down||drag&&drag.ty>=150;
        moveSoul(dt,input);p.x=clamp(p.x,86,234);
        if(restTime<6){
          if(left&&p.x<=86&&blink<=0){
            p.x=160;p.y=80;blink=1;sound('gravity');shake=.16;
          }
          turnHint=restTime<2.3?'我的特殊攻击？我只要……不结束回合。':blink?'……别动。':'……就这么，等到你……';
        }else if(pushX<1){
          if(left&&p.x<=86)pushX=min(1,pushX+dt*.64);
          turnHint=pushX>0?'继续向左顶住边框':'他睡着了。试着向左推。';
        }else if(pushY<1){
          if(down&&p.y>=154&&p.x<114)pushY=min(1,pushY+dt*.88);
          turnHint='抵住左下角，再往下推';
        }else if(!landed){
          landed=true;sound('open');turnHint='现在！按确认或点「战斗」';
          const b=document.createElement('button');b.className='last-cut';b.textContent='战斗';
          b.onclick=()=>{if(mode==='dodge'&&landed){b.remove();commandFinal()}};
          root.append(b);
        }
        trail=[];return;
      }
      if(trap&&elapsed>.88&&!testing){
        hp=0;setMode('out');sound('break');return;
      }
      if(sans&&slashes===23&&elapsed>=5.65&&gravity){
        gravity=0;platforms=[];p.v=0;root.dataset.soul='free';turnHint='跟着炮口旋转，避开中心';
      }
      if(sans&&slashes===23&&elapsed>=5.65){
        const inset=80*clamp((elapsed-5.65)*3,0,1);
        p.x=clamp(p.x,inset+6,W-inset-6);
      }
      launch();
      const moving=moveSoul(dt,input);
      if(sans&&slashes===23&&elapsed>5.95)p.x=clamp(p.x,86,234);
      for(const o of objects)updateObject(o,dt,moving);
      objects=objects.filter(o=>o.age<=o.life);
      for(const o of particles){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=dt*78;o.life-=dt}
      particles=particles.filter(o=>o.life>0);
      for(const o of trail)o.life-=dt;
      trail=trail.filter(o=>o.life>0);
      if(mode==='dodge'&&elapsed>=duration){
        gesture=null;
        if(!sans)turn++;
        if(trap){trap=false;menu('骨牢没能留住你。');return}
        if(sans&&slashes===23){
          stall=true;objects=[];trail=[];particles=[];shield=0;
          p.x=160;p.y=80;dash=0;dashBtn.hidden=true;card.hidden=true;root.classList.add('waiting');
          turnHint='……';return;
        }
        menu();
      }
    }
    function updateHelp(){
      const warn=objects.find(o=>o.kind==='flip'&&o.age<0);
      const color=objects.find(o=>o.kind!=='flip'&&o.col!==white);
      const txt=warn?(gravity>0?'即将反转 · 向下跳':'即将反转 · 向上跳'):
        color?(color.col===blue?'蓝色攻击 · 站着别动':'橙色攻击 · 保持移动'):
        beast===3?'Toriel 把火焰拨向了两边。':hurt>0?'受击 · HP −'+damage:guard?'护盾生效 · '+turnHint:turnHint;
      text(help,txt);
      help.style.color=warn?blue:color?color.col:hurt?'#ff7469':guard?'#74f6cb':'#f7f7fd';
    }
    function update(dt,held={},pressed={}){
      if(ended)return;
      dt=clamp(dt,0,.16);
      clock+=dt;after+=dt;
      if(smash){
        if(smash.update(dt)){smash=null;mercy=false;menu('三叉戟击碎了宽恕。国王把碎片拨到脚边。')}
        return;
      }
      if(mode==='miss'){
        if(after>.86){
          if(stall){foe=0;sound('slash');sound('hurt');victory(2)}
          else if(slashes===13&&!challenge)menu();
          else defense();
        }
        return;
      }
      if(mode==='supply'&&sans){if(after>1)menu();return}
      if(mode==='dodge'){
        if(landed&&(pressed.use||pressed.one)){root.querySelector('.last-cut')?.click();return}
        request||=!!pressed.dash;
        const input={...held};
        for(const dir of fingers.values())input[dir]=true;
        for(const dir of dirs)if(pressed[dir])pressDir(dir);
        if(blocking&&!drag&&dirs.filter(k=>input[k]).length===1)facing=dirs.findIndex(k=>input[k]);
        let left=dt;
        while(left>0&&mode==='dodge'){
          const step=min(left,1/120);tick(step,input);left-=step;
        }
        dashBtn.disabled=cooldown>0;
        text(dashText,cooldown?cooldown.toFixed(1)+'s':'冲刺');
        dashBtn.style.setProperty('--charge',round(100*(1-cooldown/CD))+'%');
        updateHelp();return;
      }
      if(move.length){
        if(mode==='menu'&&pressed.item){command(2);return}
        const delta=pressed.left||pressed.up?-1:pressed.right||pressed.down?1:0;
        if(delta){
          let n=cursor;
          do{n=(n+move.length+delta)%move.length}while(move[n].disabled);
          pick(n);
        }
        const n=nums.findIndex(key=>pressed[key]);
        if(n>=0&&n<move.length||pressed.use)move[n>=0?n:cursor]?.click();
        return;
      }
      if(mode==='strike'){
        const speed=sans?.82:1.09;
        const x=1-abs(1-2*((after/speed*.5)%1));meter=1-2*abs(x-.5);
        get('track').lastElementChild.style.left=100*x+'%';
        if(pressed.use||pressed.one)attack();
        return;
      }
      if(mode==='out'){
        if(after>1.16)end(false);return;
      }
      if(mode==='victory'&&after>(sans?2.4:1.2)){end(true);return}
      if(['impact','supply','talk'].includes(mode)){
        if(after>(mode==='talk'?3.1:1.14)||after>.19&&pressed.use)defense();
      }
    }

    function layout(w,h){
      const portrait=w/h<1.11;
      const mobile=root.closest('.mobile');
      const s=min(w*(portrait?(sans?.78:.885):mobile?.55:.72),h*(portrait?.625:.855))/W;
      const x=round((w-W*s)/2),y=round(h*(portrait?.392:.407));
      arena={x,y,s};view={w,h,portrait};
      root.style.setProperty('--deck-top',100*(y+H*s)/h+'%');
      root.style.setProperty('--deck-y',100*y/h+'%');
      root.classList.toggle('portrait',portrait);clearTouches();
    }
    function dial(g){
      const {s:scale}=arena;
      const wheel=sans&&slashes===23&&elapsed>=5.65&&!stall;
      const s=wheel?scale*(view.portrait?1:.84):scale;
      const mobile=root.closest('.mobile'),land=mobile&&!view.portrait;
      const gap=land?view.h*.05:view.portrait?view.h*.047:view.h*.12;
      const travel=min(view.w*.255,view.w/2-80*s-(land?view.h*.38:14));
      const x=arena.x+(scale-s)*160-travel*pushX,y=arena.y+(scale-s)*80+pushY*gap-(wheel?scale*8:0);
      const edge=stall?80:wheel?round(80*clamp((elapsed-5.65)*3,0,1)):0;
      p.x=clamp(p.x,edge+6,W-edge-6);
      root.classList.toggle('spinning',wheel);
      if(stall){
        root.style.setProperty('--target-x',100*(arena.x+80*s-travel)/view.w+'%');
        root.style.setProperty('--target-y',100*(arena.y+160*s+gap)/view.h+'%');
      }
      g.save();g.translate(x,y);g.scale(s,s);g.imageSmoothingEnabled=false;
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
      function line(x,y,x2,y2,c,w=1){
        g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
      }
      function circle(x,y,r,c,fill=false){
        g.beginPath();g.arc(x,y,r,0,TAU);
        if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=1;g.stroke()}
      }
      function arrow(x,y,a,c){
        const dx=cos(a),dy=sin(a);
        line(x-8*dx,y-8*dy,x+7*dx,y+7*dy,c,2);
        line(x+7*dx,y+7*dy,x+dy*6,y-dx*6,c,2);
        line(x+7*dx,y+7*dy,x-dy*6,y+dx*6,c,2);
      }
      const v=clamp(1-elapsed/duration,0,1);
      rect(edge-3,-3,W-2*edge+6,H+6,hurt?'#ff5463':white);rect(edge,0,W-2*edge,H,'#020207');
      if(!stall&&!wheel){rect(0,H+7,W,2,'#383843');rect(0,H+7,W*v,2,ELEMENTS[affinity].color)}
      if(stall&&!landed){
        const tx=80-(1-pushX)*travel/s,ty=H+(1-pushY)*gap/s;
        g.save();g.font='bold 15px monospace';g.textAlign='center';g.fillStyle='#ff9232';
        g.strokeStyle='#ff9232';g.lineWidth=2;g.strokeRect(tx-8,ty-11,65,25);g.fillText('战斗',tx+24,ty+7);g.restore();
      }
      g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
      if(web)for(let j=0;j<3;j++){
        const py=36+44*j;
        line(0,py,320,py,'#d686f6',1.5);
        for(let i=1;i<16;i++)rect(i*20-1,py-1,2,3,'#f5dafa');
      }
      if(gravity){
        for(const b of platforms){
          rect(b.x,b.y-2,b.w,5,'#537995');rect(b.x,b.y-gravity,b.w,2,'#c0f7ff');
          for(let u=6;u<b.w;u+=10)rect(b.x+u,b.y+gravity*2,3,1,'#8fb9dd');
        }
        for(const u of [12,308])arrow(u,80,gravity*PI/2,'#468aba');
      }
      for(const o of objects)if(!o.wheel&&o.age<0)previewObject(o);
      for(const o of objects)if(!o.wheel&&o.age>=0)drawObject(o);
      for(const o of particles)rect(o.x,o.y,2,2,o.c);
      for(const o of trail){g.globalAlpha=o.life*3;rect(o.x-3,o.y-3,6,6,gravity?'#497eff':'#ff2d4b')}
      g.globalAlpha=1;
      g.restore();
      if(wheel){
        const next=objects.find(o=>o.wheel&&o.age<0);
        if(next)line(next.x,next.y,next.x+next.dx*next.reach,next.y+next.dy*next.reach,'#85edff96',1.2);
        for(const o of objects)if(o.wheel)Blaster.beam(g,o,config.reduced);
      }
      for(const o of objects)if(o.cannon)Blaster.head(g,o,config.reduced);
      g.save();g.beginPath();g.rect(0,0,W,H);g.clip();drawSoul();g.restore();
      g.restore();
      function previewObject(o){
        const {x,y,dx,dy,len,kind,col}=o;
        const k=1+o.age/o.lead,c=col===white?'#ff6364':col;
        if(kind==='flip'){
          for(let i=0;i<5;i++)arrow(64+i*48,80,-gravity*PI/2,blue);
        }else if(sans&&len&&o.vx){
          // Show both ends of an incoming gate *inside* the arena, even
          // while the physical bones are waiting beyond the clipped edge.
          if(x< -6||x>W+6)return;
          const edge=o.vx>0?3:W-3,tip=y+dy*len;
          line(edge,y,edge,tip,c+'80',4);
          arrow(o.vx>0?12:W-12,(y+tip)/2,o.vx>0?0:PI,c);
        }else if(kind==='laser'||len){
          const length=kind==='laser'?(o.reach??400):len;
          line(x,y,x+dx*length,y+dy*length,c+'32',o.r*2);
          g.setLineDash([4,4]);line(x,y,x+dx*length,y+dy*length,c,1+k);g.setLineDash([]);
          rect(x-3,y-3,6,6,c);
        }else{
          const a=atan2(o.vy,o.vx);
          circle(x,y,10-5*k,c);
          for(let t=5;t<29;t+=5)rect(x+cos(a)*t,y+sin(a)*t,1,1,c);
          if(o.from!==undefined)arrow(x,y,a,'#ffce5d');
        }
      }
      function drawObject(o){
        const {x,y,r,kind,col,dx,dy}=o;
        if(kind==='flip')return;
        if(kind==='laser'){
          if(o.cannon){Blaster.beam(g,o,config.reduced);return}
          const fx=x+(o.reach??400)*dx,fy=y+(o.reach??400)*dy,glow='#f69942';
          line(x,y,fx,fy,glow+'77',r*2+7);line(x,y,fx,fy,col,r*2);
          line(x,y,fx,fy,glow+'be',1);return;
        }
        if(o.len){
          const len=o.len*extend(o);
          if(len<1)return;
          const ex=x+dx*len,ey=y+dy*len;
          if(kind==='bone'){
            line(x,y,ex,ey,col,5);
            for(const [bx,by] of [[x,y],[ex,ey]]){
              for(const d of [-1,1])circle(bx+dy*d*2.5,by-dx*d*2.5,3.2,col,true);
            }
          }else if(kind==='lance'){
            line(x,y,ex,ey,col,3);
            arrow(ex-6*dx,ey-6*dy,atan2(dy,dx),col);
          }else{
            line(x,y,ex,ey,col,6);line(x,y,ex,ey,'#ffffff88',1);
            for(let u=7;u<len;u+=21)arrow(x+dx*u,y+dy*u,o.vx<0?PI:0,col);
          }
          return;
        }
        if(kind==='spear'){arrow(x,y,atan2(o.vy,o.vx),o.from!==undefined?'#fff596':col);return}
        if(kind==='bubble'){
          circle(x,y,r,col);circle(x-1.5,y-2,1.5,col,true);return;
        }
        if(kind==='note'){
          circle(x-1.5,y+2.5,3,col,true);line(x+1,y+3,x+1,y-6,col,1.8);line(x+1,y-6,x+5,y-4,col,2);return;
        }
        if(kind==='spider'){
          circle(x,y,5,col,true);
          for(const d of [-1,1])for(let i=-1;i<=1;i++)line(x+d*3,y+i*2,x+d*8,y+i*5,col);
          rect(x-3,y-2,2,3,'#16101c');rect(x+1,y-2,2,3,'#16101c');return;
        }
        if(kind==='drop'||kind==='fire'){
          circle(x,y,4,col,true);
          for(let i=-1;i<=1;i++)line(x+i*2,y-1,x+i*3+sin(clock*31+i),y-(kind==='fire'?7:5)+abs(i)*2,col,1.9);
          rect(x-1,y,2,3,'#442f50');return;
        }
        const petal=kind==='petal',n=kind==='hex'?6:kind==='star'?10:4;
        g.save();g.translate(x,y);g.rotate(petal?atan2(o.vy,o.vx):o.age*2);
        g.fillStyle=col;g.beginPath();
        for(let j=0;j<n;j++){
          const a=TAU*j/n,radius=n===10&&j%2?2.5:5.5;
          g.lineTo(cos(a)*radius,sin(a)*radius*(petal?.54:1));
        }
        g.closePath();g.fill();if(kind==='hex')rect(-2,-2,4,4,'#070812');g.restore();
      }
      function drawSoul(){
        const {x,y}=p;
        if(mode==='out'&&after>.45){
          for(let j=0;j<10;j++){
            const a=j*TAU/10,t=after-.45;
            rect(x+cos(a)*t*92,y+sin(a)*t*110+t*t*101,3,3,'#ff193c');
          }return;
        }
        if(blocking){
          const a=(facing-1)*PI/2,dx=cos(a),dy=sin(a);
          const bx=x+dx*19,by=y+dy*19;
          line(bx-14*dy,by+14*dx,bx+14*dy,by-14*dx,'#66f684',4);
          circle(x,y,25,'#51996b');
        }
        if(guard||shield>0)circle(x,y,10,guard?'#7fffd4':white);
        g.save();g.translate(round(x),round(y));
        if(gravity<0)g.rotate(PI);
        if(shield>0&&floor(clock*17)%2)g.globalAlpha=.48;
        if(soul.naturalWidth){
          if(mode==='out'){
            g.drawImage(soul,0,0,8,16,-8,-6,6,12);g.drawImage(soul,8,0,8,16,2,-6,6,12);
          }else g.drawImage(soul,gravity?16:web?32:blocking?48:0,0,16,16,-6,-6,12,12);
        }
        g.restore();
      }
    }
    function draw(g,w,h){
      if(!view||view.w!==w||view.h!==h)layout(w,h);
      const t=config.reduced?0:clock,active=mode==='dodge'||mode==='out',portrait=view.portrait;
      const x=round(w/2),y=round(h*(active?(portrait?.194:.162):(portrait?.244:.245)));
      const size=min(w*.49/90,h*(active?(portrait?.178:.231):(portrait?.228:.331))/72);
      const col=ELEMENTS[affinity].color;
      let gestureFrame=smash?smash.frame():gesture&&mode==='dodge'?{fraction:clamp((elapsed-gesture.start)/gesture.span,0,1),dir:gesture.dir,left:gesture.left}:null;
      if(sans&&slashes===23&&mode==='dodge'&&!stall&&elapsed>=6.24&&elapsed<20.62){
        // Conduct a single sweep per quadrant instead of restarting all six
        // arm poses for every skull in a dense volley.
        const u=(elapsed-6.24)/.7,q=floor(u)%4;
        gestureFrame={fraction:config.reduced?.68:u%1,dir:[2,0,2,1][q],left:q===1||q===2};
      }
      const pose=mode==='victory'&&choice===1?'lit':mode==='impact'||mode==='victory'?'hurt':gestureFrame||active&&objects.some(o=>o.age<0)?'charge':'idle';
      g.save();g.imageSmoothingEnabled=false;g.fillStyle='#030305';g.fillRect(0,0,w,h);
      const orbit=round(size*50);
      g.save();g.translate(x,y);g.rotate(-.28);
      for(let i=0;i<2;i++){
        g.lineWidth=1;g.strokeStyle=col+(i?'36':'21');g.beginPath();
        g.ellipse(0,0,orbit*(1.45+i*.2),orbit*(.32+i*.13),0,0,TAU);g.stroke();
        const a=t*(.53+i*.17)+i*PI;
        g.fillStyle=col;g.fillRect(round(cos(a)*orbit*(1.45+i*.2))-1,round(sin(a)*orbit*(.32+i*.13))-1,3,3);
      }
      g.restore();
      for(let j=0;j<42;j++){
        const px=round((sin(j*121.76)+1)*w*.5),py=round((sin(j*7.436)+1)*h*.38);
        if(hypot(px-x,py-y)<orbit)continue;
        g.fillStyle=col+(j%5?'42':'87');g.fillRect(px,py,1,1);
      }
      let sx=0,sy=0;
      if(!config.reduced){
        if(pose==='hurt')sx=round(6*max(0,1-after*2)*sin(after*55));
        else if(active){sx=round(29*shake*sin(123*t));sy=round(15*shake*cos(91*t))}
      }
      g.save();
      if(mode==='victory'&&choice===2&&(challenge||![12,13].includes(beast)))g.globalAlpha=clamp(1-(sans?after-1.25:after)*.91,0,1);
      if(gestureFrame&&!config.reduced){
        const k=sin(gestureFrame.fraction*PI);
        g.translate(x+sx,y+sy+(gestureFrame.dir===1?-4:4)*k);
        g.rotate((gestureFrame.dir===0?1:-1)*k*(sans?.027:.081));
        g.scale(1+.047*k,1-.035*k);g.translate(-x,-y);
        if(gestureFrame.left){g.translate(2*x,0);g.scale(-1,1)}
      }
      if(mode==='miss'){
        const offset=(slashes%2?1:-1)*min(w*.22,size*45)*min(1,after*9,(.86-after)*4);
        g.globalAlpha=.21;Cast.draw(g,x+offset*.48,y,size,beast,pose,t,null);
        g.globalAlpha=1;sx+=offset;
      }
      Cast.draw(g,x+sx,y+sy+round(1.5*sin(t*2)),size,beast,pose,t,gestureFrame,sans?{
        sleep:stall?clamp((restTime-2.3)/3.7,0,1)*(mode==='miss'?max(0,1-after*6):1):0,
        flash:blink,defeat:mode==='victory'?clamp(after*2.4,0,1):0
      }:null);
      g.restore();
      if(active&&release>0){
        g.globalAlpha=release/.17;
        for(let i=0;i<12;i++){
          const a=TAU*i/12,d=orbit*(1.15-release*2);
          g.fillStyle=col;g.fillRect(round(x+d*cos(a)),round(y+d*sin(a)*.61),2,2);
        }
        g.globalAlpha=1;
      }
      if((mode==='miss'||mode==='impact'||mode==='victory'&&choice===2)&&after<.55){
        const k=clamp(after*4,0,1),b=orbit;
        g.beginPath();g.moveTo(x-b,y+b*.68);g.lineTo(x-b+2*b*k,y+b*.68-1.36*b*k);
        g.lineWidth=4;g.strokeStyle='#f44a3c';g.stroke();g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke();
      }
      if(active)dial(g);
      g.restore();
    }
    // Only store the live cue IDs and numeric state. Rebuild paths from the local attack definitions.
    function snapshot(){
      if(challenge||ended||mode==='out')return null;
      const states=['menu','dodge','miss','strike','impact','talk','supply','victory','smash','act','quiz'];
      const data=[beast,turn,hp,foe,slashes,insight,stock,hits,mistakes,+guard,+studied,states.indexOf(mode),after,elapsed,
        +trap,+stall,restTime,pushX,pushY,blink,choice,gravity,facing,nextLane,jump,gate,shield,dash,cooldown,p.x,p.y,p.dx,p.dy,p.v,+p.grounded,+mercy,meter,cursor,clock];
      if(mode==='dodge'&&!stall){
        for(let i=0;i<cues.length;i++){
          const c=cues[i];if(!c.started||!c.items?.some(o=>o.age<=o.life))continue;
          const live=[];
          c.items.forEach((o,j)=>{if(o.age<=o.life){
            live.push(j,o.age,o.x,o.y);
            if(beast===3)live.push(o.bx,o.by,o.vx,o.vy,+!!o.path);
          }});
          data.push(i,c.ax,c.ay,c.sign,live.length,...live);
        }
      }
      return data.map(n=>Number.isFinite(n)?round(n*100000)/100000:0);
    }
    function resumeBattle(a){
      if(!Array.isArray(a)||a.length<39||!a.every(Number.isFinite)||a[0]!==beast||a[1]<1||a[2]<1||a[2]>20||a[3]>foeMax||
        a[5]>goal||a[4]>23||a[11]>10||!a.slice(0,12).every(n=>Number.isInteger(n)&&n>=0))return false;
      const state=a[11];
      if(state===8)return false;
      turn=a[1];hp=a[2];foe=a[3];slashes=a[4];insight=a[5];stock=a[6];hits=a[7];mistakes=a[8];guard=!!a[9];studied=!!a[10];
      mercy=!!a[35]&&!sans;affinity=element();clock=a[38];
      trap=sans&&!!a[14];stall=sans&&!!a[15];restTime=a[16];pushX=a[17];pushY=a[18];blink=a[19];
      if(state===1){
        defense();elapsed=a[13];
        for(const c of cues){
          c.started=due(c.when-c.lead);
          c.sent=due(c.when);
          c.wind=due(c.when-windTime(c));
          c.items=[];
        }
        for(let i=39;i+5<=a.length;){
          const c=cues[a[i++]],ax=a[i++],ay=a[i++],sign=a[i++],n=a[i++];
          if(!c||n<0||!Number.isInteger(n)||i+n>a.length)break;
          const end=i+n,tmp=[];gravity=sign;
          c.make(tmp,{x:ax,y:ay});Object.assign(c,{ax,ay,sign,started:true});
          while(i<end){
            const o=tmp[a[i++]],age=a[i++],x=a[i++],y=a[i++];
            if(!o||i>end){i=end;break}
            // Wheel diameters are fixed by the score. Recompute their origins
            // when a save came from the old, top-entry version of the attack.
            Object.assign(o,{lead:c.lead,age});
            if(!o.wheel)Object.assign(o,{x,y});
            if(beast===3){
              o.bx=a[i++];o.by=a[i++];o.vx=a[i++];o.vy=a[i++];if(!a[i++])o.path=null;
            }
            c.items.push(o);objects.push(o);
          }
        }
        if(!stall)for(const c of cues)if(c.wind)pose(c);
        if(a[21])setGravity(a[21]);else{gravity=0;platforms=[]}
        root.dataset.soul=blocking?'shield':web?'web':gravity?'gravity':'free';
        facing=a[22];nextLane=a[23];jump=a[24];gate=a[25];shield=a[26];dash=a[27];cooldown=a[28];
        Object.assign(p,{x:a[29],y:a[30],dx:a[31],dy:a[32],v:a[33],grounded:!!a[34]});
        if(stall){root.classList.add('waiting');dashBtn.hidden=true;card.hidden=true}
        else if(sans&&slashes===23&&!gravity)turnHint='跟着炮口旋转，避开中心';
        updateHelp();
      }else if(state===2&&sans)announce('MISS','第 '+slashes+' 次闪避','miss');
      else if(state>=4&&state<=6)announce(state===6?'补给完成':'准备迎击',name+'看着你。',['impact','talk','supply'][state-4]);
      else if(state===7)victory(a[20]===1?1:2);
      else{
        menu();
        if(state===3){command(0);meter=a[36]}
        if(state===9)command(1);
        if(state===10)question();
        if(move.length)pick(clamp(floor(a[37]),0,move.length-1),false);
      }
      after=a[12];return true;
    }
    if(!challenge&&resumeBattle(resume))refresh();
    else if(sans)defense();
    else{
      menu();
      if(shatter&&beast===11&&!challenge){
        mode=root.dataset.mode='smash';move=[];
        smash=shatterMercy({root,canvas:document.getElementById('scene')});
      }
    }
    return {update,draw,snapshot,clearTouches,destroy(){ended=true;clearTouches();root.remove()}};
  }
  window.createBattle=createBattle;
})();
