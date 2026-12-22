/* Two live encounters. The beat clock and all hit tests use a 320 × 156 logical field.
   Cue parameters are numeric so a cloud save can resume even in the middle of a volley. */
(() => {
'use strict';
const {sin,cos,atan2,hypot,PI,abs,round,min,max,floor}=Math;
const TAU=2*PI, W=320,H=156, clamp=(n,a,b)=>min(b,max(a,n)),limit=n=>clamp(n,0,1);
const hearts=['#62f6ff','#ff9b39','#7194ff','#da73ff','#5df788','#ffed4d'];
const soul=new Image();soul.src='cast-battle/soul.png';
const facts=['放电发光','传导电流','芯片基底','磁性金属','轻质金属','石墨晶格','轻于空气','支持燃烧','双原子分子','电池材料','耐高温灯丝','惰性保护气'];
const echoes=[
 ['碎裂星雨',10,'离开星星的落点，再从星屑之间穿过。'],
 ['交错落雷',1,'闪电沿铜线落下，提前移出亮起的列。'],
 ['双刃切割',3,'双剑从两端斜切，别被挤进角落。'],
 ['棱镜光炮',2,'亮线只锁定一次。等它瞄准，再换位。'],
 ['坍缩引力',5,'逆着吸力走，绕开被卷入的碎片。'],
 ['Undyne',7,'你学着她举起长矛的样子，护在名单前面。'],
 ['Alphys',9,'你念出信里的第一句，她接上了下一句。'],
 ['Papyrus & Sans',4,'你敲了敲桥面。两串脚步，一轻一重。'],
 ['Toriel & Asgore',11,'你把凉掉的茶放回火边，又添了一只杯子。'],
 ['Asriel',0,'你没有叫出名单上的名字。你叫了他的。']
];
const screens=[
 ['荆棘瞄准',3,'旋刀','红色虚线会长出荆棘，别顺着线跑。'],
 ['追踪爆弹',4,'拳阵','准星停下时离开圆圈，注意爆炸后的弹片。'],
 ['焰浪',7,'舞鞋','火焰交替升起，跟着空隙左右移动。'],
 ['记忆覆写',5,'错页','藤蔓会复写上一次锁定的位置。'],
 ['双眼扫射',1,'炽锅','先离开中心线，再穿过两侧飞来的交叉弹。'],
 ['反应堆过载',9,'准星','光束经过后还有一轮追踪爆弹。'],
 ['核心暴露',0,'反击','碰到三次 FIGHT，击破最后一层防御。']
];
const rescued=['有人握住了刀背。','松开的手掌朝你伸了过来。','脚步声慢了下来。','那一页被重新写上了名字。','锅里有一颗热腾腾的星星。','枪声停了。有人敲了敲屏幕。'];
const fmt=n=>String(n).padStart(2,'0');
const keys=['up','right','down','left'];
const white='#fffced',heal='#5dff92',lemon='#ffea54';
const kinds=['cross','petal','knife','fist','shoe','word','fire','spark','star','shard','bone','spear','heart','orb','pan','bolt','vine','saber','beam','bomb','target','trident'];
const linear=k=>['bolt','vine','saber','beam','trident'].includes(k);
const blast=k=>k==='bomb'||k==='target';
function createFinale({id,host,challenge,testing,hp,config,finish,resume,checkpoint}){
 const flow=id===13, score=flow?screens:echoes, last=score.length-1;
 const field=()=>flow?0:phase===2?clamp((time-1)*26,0,54):phase===4?26:phase>=5?23:12;
 let phase=0,time=0,clock=0,hits=0,step=0,wait=0,shield=0,cool=0,dash=0,impact=0,beat=0;
 let roundState='play',alive=true,heldDash=false,drag=null,items=[],trail=[],burst=[],strikes=0;
 let lastX=160,lastY=78,guard=false,dreams=0,blessing=0,healed=0;
 let action=null,cursor=0,since=0,failed=0,shake=0;
 const p={x:160,y:110,dx:1,dy:0},fingers=new Map();
 const current=()=>score[phase], element=()=>current()[1],color=()=>flow?(phase===6?lemon:hearts[phase]):ELEMENTS[element()].color;
 const play=key=>Sonic.play(key,element());
 const main=()=>roundState==='play',controllable=()=>main()||roundState==='answer',targeting=()=>flow?phase<6&&time>=6.45:phase>=5;
 const root=document.createElement('section');
 root.className='duel eclipse '+(flow?'broadcast':'spectrum');
 root.dataset.boss=flow?'flowey':'asriel';root.dataset.mode='dodge';
 root.innerHTML=`<div class="f-life"><b>CHARA</b> <span>HP</span> <strong></strong><div><i></i></div></div>
  <div class="f-name"><b>${flow?'Flowey':'Asriel'}</b><span></span></div>
  <div class="f-meter" aria-hidden="true"></div>
  <div class="f-status"><b></b><span></span></div>
  <div class="duel-drag"></div>
  <div class="duel-pad">${keys.map((d,i)=>'<button type="button" data-dir="'+d+'" aria-label="向'+'上右下左'[i]+'"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 16h4v-4h3V9h2v3h3v4h4v-5h-3V8h-3V5h-4v3H7v3H4z"/></svg></button>').join('')}</div>
  <button type="button" class="duel-dash" aria-label="冲刺">冲刺</button>
  <div class="f-choice"></div><div class="f-caption" aria-live="polite"></div>`;
 host.replaceChildren(root);
 const find=q=>root.querySelector(q),pad=find('.duel-drag'),dashBtn=find('.duel-dash'),choice=find('.f-choice');
 const bar=find('.f-life i'),life=find('.f-life strong'),counter=find('.f-name span'),head=find('.f-status b'),hint=find('.f-status span'),caption=find('.f-caption');
 const set=(el,txt)=>{if(el.textContent!==txt)el.textContent=txt};
 const meters=Array.from({length:flow?6:5},(_,i)=>{const n=document.createElement('i');n.style.setProperty('--tint',flow?hearts[i]:hearts[(i+2)%6]);find('.f-meter').append(n);return n});
 let layout=null;
 function clearTouches(){
   heldDash=false;drag=null;fingers.clear();
   root.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
 }
 for(const b of root.querySelectorAll('[data-dir]')){
   b.onpointerdown=e=>{
     if(!controllable()||e.button!==0)return;
     e.preventDefault();b.setPointerCapture(e.pointerId);
     fingers.set(e.pointerId,b.dataset.dir);b.classList.add('held');drag=null;
   };
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
     fingers.delete(e.pointerId);if(![...fingers.values()].includes(b.dataset.dir))b.classList.remove('held');
   };
   b.oncontextmenu=e=>e.preventDefault();
 }
 pad.onpointerdown=e=>{
   if(!controllable()||!layout||e.button!==0||drag)return;
   pad.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx:p.x,ty:p.y,scale:layout.w/root.clientWidth/layout.s*(e.pointerType==='touch'?1.42:1)};
 };
 pad.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   drag.tx=clamp(drag.tx+(e.clientX-drag.x)*drag.scale,4,W-4);drag.ty=clamp(drag.ty+(e.clientY-drag.y)*drag.scale,4,H-4);
   drag.x=e.clientX;drag.y=e.clientY;
 };
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 dashBtn.onpointerdown=e=>{e.preventDefault();if(controllable())heldDash=true};
 dashBtn.onclick=e=>{if(!e.detail&&controllable())heldDash=true};
 dashBtn.oncontextmenu=e=>e.preventDefault();
 function mode(s,n=0){
   roundState=s;wait=n;root.dataset.state=s;root.dataset.mode=controllable()?'dodge':s;if(!controllable())clearTouches();
   choice.replaceChildren();caption.textContent='';
 }
 function refresh(){
   const el=ELEMENTS[element()], msg=current(),active=targeting(), rescuedCount=flow?phase:phase-5;
   root.dataset.phase=phase;root.dataset.soul=active?'signal':'free';
   root.style.setProperty('--signal',color());
   set(life,hp+' / 20');bar.style.width=hp*5+'%';root.classList.toggle('critical',hp<=4);
   set(counter,flow?(phase===6?'FIGHT '+strikes+'/3':'SOUL '+fmt(phase+1)+' / 06'):(phase>=5?'SAVE '+fmt(phase-4)+' / 05':'PHASE '+fmt(phase+1)+' / 05'));
   meters.forEach((n,i)=>{n.className=i<rescuedCount||i===rescuedCount&&roundState==='answer'?'lit':i===rescuedCount?'now':''});
   set(head,el.symbol+' · '+(flow&&active?msg[2]:msg[0])+'　'+facts[element()]);
   let tip=flow?msg[3]:msg[2];
   if(flow&&active)tip=action?'移动红心碰到 ACT，收集绿色补给。':'信号接通了。躲开弹幕，等待 ACT。';
   if(!flow&&active)tip=action?'碰到 SAVE，唤回 '+msg[0]+'。':'守住红心，等熟悉的声音穿过来。';
   if(roundState==='answer')tip=flow?rescued[phase]:msg[2];
   if(roundState==='finish')tip=flow?'扩音器里只剩自己的呼吸。':'终于，你听见了他的回答。';
   set(hint,tip);
   root.classList.toggle('incoming',!!action);
 }
 function spark(x,y,c,n=12){
   if(config.reduced)return;
   for(let j=0;j<n;j++){
     const a=j*TAU/n+.4, v=22+j%4*12;
     burst.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:.34,c});
   }
 }
 function resetSegment(){
   step=0;time=0;action=null;items=[];trail=[];burst=[];cool=dash=0;
   lastX=p.x;lastY=p.y;beat=1;shield=.7;since=0;healed=0;
 }
 function choose(n){
   if(roundState!=='choice')return;
   if(n===0){guard=true;play('shield')}
   else if(n===1){dreams=min(2,dreams+1);play('save')}
   else if(n===2&&dreams){hp=min(20,hp+6);dreams--;play('heal')}
   else return;
   blessing=n+1;mode('play');refresh();
 }
 function decide(){
   mode('choice');cursor=0;
   choice.innerHTML='<p></p><div><button>希望<small>抵挡一次</small></button><button>梦想<small>存下回复</small></button><button>最后的梦想<small>+6 HP × '+dreams+'</small></button></div>';
   set(choice.querySelector('p'),['星星落在纸上，你想起了第一行字。','铜线响了。听筒那头还有人在等。','两把剑举起时，你看见了熟悉的围巾。','只剩最后一盏灯。把它留给谁？','名单向黑暗深处滑去。别松手。'][phase]);
   [...choice.querySelectorAll('button')].forEach((b,i)=>{b.disabled=i===1&&dreams===2||i===2&&(!dreams||hp>=20);b.onclick=()=>choose(i);b.classList.toggle('picked',i===0)});
 }
 function beginPhase(save){
   resetSegment();guard=false;blessing=0;mode('play');
   if(!flow&&phase<5)decide();
   if(phase===0||flow&&phase===6||!flow&&phase===5)play('rumble');else play('switch');
   if(!flow&&phase===9)Sonic.scene('finale');
   refresh();
   if(save&&!challenge)checkpoint();
 }
 function harm(){
   if(testing||!main()||shield>0||hp<=0)return;
   if(guard){guard=false;shield=1.15;spark(p.x,p.y,lemon);play('shield');return}
   hp=max(0,hp-2);hits++;impact=.34;shield=.85;shake=.14;play('hit');spark(p.x,p.y,'#ff3845');refresh();
   if(!hp){
     failed++;mode(challenge?'out':'refuse',challenge?1.15:1.9);play('break');
     caption.textContent=challenge?'灵魂破碎':flow?'FILE '+fmt(phase+1)+'  •  重新读取信号':'……但它拒绝了。';
   }
 }
 function finishNow(won){
   if(!alive)return;
   alive=false;finish({won,hits,stars:won?(hits<2?3:hits<6?2:1):0,choice:won?flow?2:1:0,mistakes:0,hp,maxHp:20,turns:phase+1});
 }
 // Attacks are born at a fixed beat, with no steering once the telegraph locks.
 function spawn(k,x,y,vx,vy,r,life,delay=0,a=0,b=0){
   items.push({k,x,y,vx,vy,r,life,age:-delay,a,b});
 }
 function shot(k,x,y,angle,speed=90,r=4,bend=0){
   spawn(k,x,y,cos(angle)*speed,sin(angle)*speed,r,4.4,0,bend);
 }
 function fan(k,x,y,target,half=3,spacing=.23,v=116){
   const a=atan2(target.y-y,target.x-x);
   for(let j=-half;j<=half;j++)shot(k,x,y,a+spacing*j,v,3.9);
 }
 function orbit(k,x,y,n,a,v,r=3.6){
   for(let j=0;j<n;j++)shot(k,x,y,a+TAU*j/n,v,r);
 }
 function stripe(k,x,y,a,r,lead=.59,life=.33){
   spawn(k,x,y,cos(a),sin(a),r,life,lead);
 }
 function bomb(x,y,r=23,k='bomb',lead=.77){
   spawn(k,x,y,0,0,r,.21,lead);
 }
 function curtain(k,i,side,gap,speed=96){
   for(let j=0;j<12;j++){
     const x=14+j*26+(i%2?5:-5);
     if(abs(x-gap)>31)shot(k,x,side>0?-6:H+6,side*PI/2,speed,4.2);
   }
 }
 function emitFlow(i){
   const dir=i%2?-1:1,sx=dir===1?0:W,tx=clamp(p.x,20,300),ty=clamp(p.y,16,140);
   if(targeting()){
     switch(phase){
       case 0:
         for(let j=0;j<7;j++)shot('knife',sx,12+j*23,dir===1?-.09:.09+PI,121+j%3*14,4);
         play('swing');break;
       case 1:
         fan('fist',sx,i%3*50+18,p,2,.28,135);play('blast');break;
       case 2:
         for(let j=0;j<5;j++)spawn('shoe',32+64*j,-5,0,79,5,3.2,0,18*dir,j*1.7);
         play('jump');break;
       case 3:
         for(let j=0;j<5;j++)if(j!==(i+2)%5)spawn('word',sx,18+j*30,dir*108,0,6,3.2,0,0,(i+j)%4);
         play('pulse');break;
       case 4:
         for(let j=0;j<5;j++){
           const x=(i*37+j*66)%318;
           spawn('pan',x,159,0,-133,4.3,2,0,0);
         }
         play('fire');break;
       case 5:bomb(tx,ty,29,'target',.65);if(i%2)fan('spark',sx,20,p,2,.32,105);play('charge');break;
     }
     return;
   }
   switch(phase){
     case 0:
       stripe('vine',tx,ty,dir*.87,6,.67,.42);
       if(i%2===0)fan('petal',sx,0,p,2,.24,101);
       play('warning');break;
     case 1:
       bomb(tx,ty);if(i%3===1)bomb(W-tx,H-ty,18,'bomb',.97);
       play('charge');break;
     case 2:
       curtain('fire',i,dir,66+((i*61)%198),110);
       if(i%3===2)fan('fire',sx,0,p,1,.35,100);
       play('fire');break;
     case 3:
       stripe('vine',tx,ty,PI/2,7,.64,.54);
       if(i>0)stripe('vine',lastX,lastY,0,5,.78,.36);
       lastX=tx;lastY=ty;play('web');break;
     case 4:
       if(i%2)for(const x of [35,285])fan('spark',x,0,p,3,.27,110);
       else stripe('beam',tx,ty,dir*.19,8,.59,.34);
       play(i%2?'shoot':'charge');break;
     case 5:
       if(i%3===0)bomb(p.x,p.y,26,'target');
       else stripe('beam',tx,ty,dir*PI*.28,6);
       if(i%2)fan('petal',160,0,p,2,.32,94);
       play('charge');break;
     case 6:
       if(i%3===0){
         stripe('vine',tx,ty,dir*.79,6,.63,.34);
         stripe('vine',tx,ty,dir*.79+PI/2,6,.63,.34);
         play('warning');
       }else if(i%3===1){
         for(const x of [48,272])fan('petal',x,0,p,3,.31,110);
         play('shoot');
       }else{
         bomb(tx,ty,24);orbit('spark',160,0,14,i*.5,91);play('charge');
       }
       break;
   }
 }
 function emitAsriel(i){
   const side=i%2?-1:1,sx=side===1?0:W,tx=clamp(p.x,24,296);
   switch(phase){
     case 0:{
       const x=clamp(tx+22*sin(i*2.6),42,278),y=41+i%3*26;
       spawn('star',x,-7,0,118,7,(y+7)/118,0);
       if(i%3===2)spawn('star',320-x,-7,0,118,7,.67);
       play('star');break;
     }
     case 1:
       for(let j=-4;j<=4;j++){
         const x=tx+j*58;
         if(x>0&&x<W&&j!==side*2)stripe('bolt',x,0,PI/2,8,.62,.32);
       }
       if(i%2===1)fan('spark',sx,0,p,1,.24,110);
       play('charge');break;
     case 2:
       stripe('saber',p.x,p.y,side*.6,8,.52,.34);
       if(i%3===2)stripe('saber',p.x,p.y,-side*.6,8,.66,.32);
       if(i%2===0)orbit('star',sx,0,13,i*.4,86,3);
       play('swing');break;
     case 3:
       if(i%2===0){
         stripe('beam',p.x,p.y,atan2(p.y,tx-160),10,.63,.36);
         stripe('beam',p.x,p.y,.12*side,5,.76,.26);
         play('charge');
       }else{curtain('spark',i,1,tx,102);play('shoot')}
       break;
     case 4:
       for(let j=0;j<8;j++){
         const a=(j+.5)*PI/4+.33*i, dx=175*cos(a),dy=83*sin(a);
         spawn('shard',160+dx,78+dy,-dx*.67,-dy*.67,4.4,1.44);
       }
       if(i%3===1)bomb(160,78,22,'target');
       play('gravity');break;
     case 5:
       fan('spear',sx,18+(i*37)%120,p,2,.26,126);
       if(i%3===2)stripe('bolt',tx,0,PI/2,6);
       play('spear');break;
     case 6:
       for(let j=0;j<5;j++)spawn('orb',sx,16+j*31,side*119,0,4.5,3,0,14,i+j*1.2);
       if(i%2)stripe('beam',tx,0,PI/2,5);
       play('pulse');break;
     case 7:
       for(let j=0;j<6;j++)if(j!==(i*3+2)%6&&j!==(i*3+3)%6)
         shot('bone',sx,14+26*j,side>0?0:PI,121,5);
       if(i%2===0)stripe('saber',tx,p.y,side*.6,4.7);
       play('bone');break;
     case 8:
       if(i%2===0)for(let j=-1;j<=1;j++)stripe('trident',tx+j*19,0,PI*.5,4,.66,.39);
       else for(const x of [48,272])fan('fire',x,0,p,2,.34,109);
       play(i%2?'fire':'spear');break;
     case 9:
       if(i%3===1)stripe('beam',tx,p.y,(i%5-2)*.55,7,.62,.4);
       else for(let j=0;j<2;j++)orbit('spark',100+j*120,0,16,side*.15+i*.31,106);
       play(i%3===1?'charge':'star');break;
   }
 }
 function collide(dt){
   const pending=items;items=[];
   for(const o of pending){
     const {k,vx,vy,r}=o;
     o.age+=dt;
     if(o.age>o.life){
       if(k==='star'&&r>5){orbit('shard',o.x,o.y,10,o.x*.17,92);play('ring');spark(o.x,o.y,lemon)}
       continue;
     }
     if(o.age<0){items.push(o);continue}
     if(linear(k)||blast(k)){
       if(o.age<dt){
         beat=1;shake=max(shake,.08);
         play(({bolt:'shock',vine:'spear',beam:'beam',saber:'slash',bomb:'blast',target:'blast',trident:'spear'})[k]);
         if(k==='bomb')orbit('spark',o.x,o.y,8,time*.63,93);
       }
       const d=linear(k)?abs((p.x-o.x)*vy-(p.y-o.y)*vx):hypot(o.x-p.x,o.y-p.y);
       if(d<r+3)harm();
     }else{
       o.x+=vx*dt;o.y+=vy*dt;
       if(k==='pan'){o.vy+=151*dt}
       if(k==='orb')o.y+=o.a*dt*4.4*cos(4.4*o.age+o.b);
       if(k==='shoe')o.x+=o.a*dt*4*cos(o.age*4+o.b);
       if(o.x< -26||o.y< -22||o.x>W+26||o.y>H+25)continue;
       if(hypot(o.x-p.x,o.y-p.y)<r+(k==='cross'?7:3)){
         if(k==='cross'){
           if(healed<(flow?2:1)&&hp<20){hp=min(20,hp+2);healed++;play('heal');refresh()}
           spark(o.x,o.y,heal);
         }else harm();
         continue;
       }
     }
     items.push(o);
   }
 }
 function movement(dt,input){
   const dirs=new Set(fingers.values()),is=d=>input[d]||dirs.has(d)?1:0;
   let dx=is('right')-is('left'),dy=is('down')-is('up');
   if(drag){dx=drag.tx-p.x;dy=drag.ty-p.y}
   const m=hypot(dx,dy);
   if(m>.01&&!dash){p.dx=dx/m;p.dy=dy/m}
   if(heldDash&&!cool){
     dash=.112;cool=1.68;shield=max(shield,.17);play('dash');spark(p.x,p.y,color(),8);
   }
   heldDash=false;
   const d=dash?dt*397:drag?min(m,dt*191):m>.01?dt*145:0;
   p.x+=p.dx*d;p.y+=p.dy*d;
   if(!flow&&phase===4&&main()){
     const r=hypot(160-p.x,78-p.y)||1,force=min(53,23+time*4.1);
     p.x+=(160-p.x)*force*dt/r;p.y+=(78-p.y)*force*dt/r;
     if(r<15&&time>.9)harm();
   }
   p.x=clamp(p.x,field()+6,W-field()-6);p.y=clamp(p.y,6,H-6);
   if(!config.reduced&&d>0&&(!trail.length||trail.at(-1).life<.082))trail.push({x:p.x,y:p.y,life:.11});
 }
 function answer(){
   play(flow?'heal':'save');spark(p.x,p.y,color(),22);
   action=null;mode('answer',flow?2.15:1.95);shield=2.2;
   items=items.filter(o=>!linear(o.k)&&!blast(o.k)&&o.x>0&&o.x<W&&o.y>0&&o.y<H).slice(0,12)
    .map(o=>({k:'cross',x:o.x,y:o.y,vx:o.vx*.18,vy:(o.vy>0?1:-1)*15,r:5,life:2.3,age:0,a:0,b:0}));
   for(const s of [-1,1])spawn('cross',clamp(p.x+s*45,28,292),clamp(p.y-22,19,134),-s*10,7,5,2.2);

   refresh();
 }
 function progress(){
   if(phase===last){
     mode('finish',2.25);items=[];action=null;beat=1;play('ending');refresh();
     caption.textContent=flow?'SIGNAL  •  OFFLINE':'Asriel  ·  在这里。';return;
   }
   phase++;beginPhase(true);
 }
 function setGoal(){
   let x,y,label;
   if(flow&&phase===6){
     if(time<2.45+strikes*3.25)return;
     [x,y]=[[67,107],[255,40],[160,116]][strikes];label='FIGHT';
   }else{
     if(flow?time<9.1:phase<5||time<6.65)return;
     x=[247,76,219,93,185,69][phase%6];y=[106,53,36,109,52,99][phase%6];label=flow?'ACT':'SAVE';
   }
   action={x,y,label};play('call');refresh();
 }
 function tick(dt,input){
   clock+=dt;
   shield=max(0,shield-dt);cool=max(0,cool-dt);dash=max(0,dash-dt);
   beat=max(0,beat-dt*3.3);shake=max(0,shake-dt);impact=max(0,impact-dt);
   for(const o of burst){o.x+=dt*o.vx;o.y+=dt*o.vy;o.life-=dt}
   burst=burst.filter(o=>o.life>0);trail=trail.filter(o=>(o.life-=dt)>0);
   if(!main()){
     if(roundState==='choice')return;
     if(roundState==='answer'){movement(dt,input);collide(dt)}
     wait-=dt;if(wait>0)return;
     if(roundState==='finish'||roundState==='out'){finishNow(roundState==='finish');return}
     if(roundState==='refuse'){
       hp=flow?14:20;p.x=160;p.y=110;
       if(flow){strikes=0;resetSegment()}
       else{items=[];trail=[];shield=1.7}
       mode('play');play('heal');refresh();return;
     }
     progress();return;
   }
   time+=dt;since-=dt;movement(dt,input);
   if(!main())return;
   if(flow&&phase<6&&time>=6.45&&time-dt<6.45){
     items=[];shield=.87;step=0;since=.37;beat=1;play('warp');refresh();
   }
   if(time>.74&&since<=0){
     if(flow)emitFlow(step);else emitAsriel(step);
     step++;beat=1;
     since=flow?(phase===6?.71:targeting()?.84:[.89,.96,1,.94,.76,.77][phase]):
       [.84,.96,.82,.87,.75,.82,.88,1.05,.8,.75][phase];
   }
   collide(dt);if(!main())return;
   if(!flow&&phase<5&&time>=8.3){progress();return}
   if(!action)setGoal();
   if(action&&abs(p.x-action.x)<25&&abs(p.y-action.y)<13){
     if(flow&&phase===6){
       action=null;strikes++;items=[];shield=.86;shake=.16;beat=1;play('slash');spark(p.x,p.y,lemon,18);
       if(strikes===3){progress();return}
       time=2.45+3.25*(strikes-1);refresh();
     }else answer();
   }
 }
 function update(dt,held={},pressed={}){
   if(!alive)return;
   if(roundState==='choice'){
     clock+=dt;beat=max(0,beat-dt*3.3);
     const buttons=[...choice.querySelectorAll('button')];
     const delta=pressed.up||pressed.left?-1:pressed.down||pressed.right?1:0;
     if(delta){
       do{cursor=(cursor+buttons.length+delta)%buttons.length}while(buttons[cursor].disabled);
       buttons.forEach((b,i)=>b.classList.toggle('picked',i===cursor));play('hover');
     }
     const n=['one','two','three'].findIndex(key=>pressed[key]);
     if(pressed.use||n!==-1)buttons[n<0?cursor:n]?.click();
     return;
   }
   if(pressed.dash&&controllable())heldDash=true;
   const n=max(1,Math.ceil(dt*100));
   for(let i=0;i<n&&alive;i++)tick(dt/n,held);
   const percent=round(100*(1-cool/1.68))+'%';
   dashBtn.style.setProperty('--charge',percent);set(dashBtn,cool>0?cool.toFixed(1):'冲刺');
 }
 const states=['play','choice','answer','refuse','finish'];
 function snapshot(){
   if(challenge||!alive)return null;
   // Preserve the legacy identity/turn/HP prefix; unknown older layouts restart safely.
   const a=[id,phase+1,hp,726,states.indexOf(roundState),time,clock,step,wait,shield,cool,dash,impact,beat,
     strikes,lastX,lastY,+guard,dreams,blessing,healed,cursor,since,failed,hits,p.x,p.y,p.dx,p.dy,+!!action,
     action?.x||0,action?.y||0,shake,0,0,0,0,0,items.length];
   for(const o of items)a.push(kinds.indexOf(o.k),o.x,o.y,o.vx,o.vy,o.r,o.life,o.age,o.a,o.b);
   return a.map(n=>round(n*1e6)/1e6);
 }
 function restore(a){
   if(!Array.isArray(a)||a.length<39||a[0]!==id||a[3]!==726||!a.every(Number.isFinite)||
      !Number.isInteger(a[1])||a[1]<1||a[1]>score.length||a[2]<0||a[2]>20||!states[a[4]]||
      !Number.isInteger(a[38])||a[38]<0||a[38]>100||a.length!==39+a[38]*10)return false;
   const restored=[];
   for(let i=39;i<a.length;i+=10){
     const [kind,x,y,vx,vy,r,life,age,u,v]=a.slice(i,i+10);
     if(!kinds[kind])return false;
     restored.push({k:kinds[kind],x,y,vx,vy,r,life,age,a:u,b:v});
   }
   if(!Number.isInteger(a[14])||a[14]<0||a[14]>(a[4]===4?3:2)||!Number.isInteger(a[18])||a[18]<0||a[18]>2)return false;
   phase=a[1]-1;hp=a[2];items=restored;
   [time,clock,step,wait,shield,cool,dash,impact,beat,strikes,lastX,lastY,guard,dreams,blessing,
      healed,cursor,since,failed,hits,p.x,p.y,p.dx,p.dy]=a.slice(5,29);
   shake=a[32];mode(states[a[4]],a[8]);
   if(a[29])action={x:a[30],y:a[31],label:flow?phase===6?'FIGHT':'ACT':'SAVE'};
   if(roundState==='choice'){
     const selected=cursor;decide();
     const buttons=[...choice.querySelectorAll('button')];
     if(buttons[selected]&&!buttons[selected].disabled)cursor=selected;
     buttons.forEach((b,i)=>b.classList.toggle('picked',i===cursor));
   }

   if(roundState==='refuse')caption.textContent=flow?'FILE '+fmt(phase+1)+'  •  重新读取信号':'……但它拒绝了。';
   if(roundState==='finish')caption.textContent=flow?'SIGNAL  •  OFFLINE':'Asriel  ·  在这里。';
   if(!flow&&phase===9)Sonic.scene('finale');
   refresh();return true;
 }
 // The battlefield is drawn in device-independent game coordinates. The overlay uses CSS pixels.
 function resize(w,h){
   const portrait=w/h<1.11, mobile=!!root.closest('.mobile'),land=mobile&&!portrait;
   const s=min(w*(portrait?.925:land?.565:flow?.79:.72)/W,h*(portrait?.36:.445)/H);
   const x=(w-W*s)/2,y=h*(portrait?.394:.445);
   layout={w,h,x,y,s,portrait,land,mobile};
   root.classList.toggle('portrait',portrait);
   root.style.setProperty('--field-y',100*y/h+'%');
   root.style.setProperty('--field-end',100*(y+H*s)/h+'%');clearTouches();
 }
 function draw(g,w,h){
   if(!layout||layout.w!==w||layout.h!==h)resize(w,h);
   const {x,y,s,portrait}=layout,reduced=config.reduced,t=reduced?0:clock,c=color();
   const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(round(x),round(y),round(w),round(h))};
   function line(x,y,x1,y1,col,width=1){
     g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();
   }
   function circle(x,y,r,col,fill=true,lw=1){
     g.beginPath();g.arc(x,y,r,0,TAU);
     if(fill){g.fillStyle=col;g.fill()}else{g.lineWidth=lw;g.strokeStyle=col;g.stroke()}
   }
   function star(x,y,r,col,n=5){
     g.beginPath();
     for(let j=0;j<2*n;j++){
       const a=j*PI/n-PI/2,d=j%2?r*.45:r;
       g.lineTo(x+cos(a)*d,y+sin(a)*d);
     }
     g.closePath();g.fillStyle=col;g.fill();
   }
   function label(str,x,y,sz,col){
     g.textAlign='center';g.textBaseline='middle';g.font='900 '+sz+'px Consolas,monospace';g.fillStyle=col;g.fillText(str,x,y);
   }
   g.save();g.imageSmoothingEnabled=false;
   const mid=w/2,top=portrait?h*.095:2,bottom=y-(portrait?16:10),cy=(top+bottom)*.5;
   const center=cy,ah=bottom-top,aw=min(w*.955,ah*(flow?2.1:2.4));
   rect(0,0,w,h,flow?'#040407':'#060717');
   const gradient=g.createRadialGradient(mid,center,0,mid,center,max(.6*w,y));
   gradient.addColorStop(0,flow?'#32321b':phase<5?'#431963':'#113881');
   gradient.addColorStop(.52,flow?'#120f12':'#151038');gradient.addColorStop(1,flow?'#020203':'#040511');
   g.fillStyle=gradient;g.fillRect(0,0,w,h);
   if(flow){
     for(let j=0;j<44;j++){
       const yy=(j*79+t*41)%h;
       const side=j%2===0?1:-1,xx=side===1?0:w;
       rect(xx,yy,side*(7+j%9*5)*(.75+.22*sin(j*41+t*4)),1,j%2?c+'36':'#fff4ad22');
     }
     for(let j=0;j<2;j++){
       const yy=(t*31+j*h/2)%h;
       rect(0,yy,w,3,'#ccffd007');
     }
     if(targeting()){
       g.fillStyle='#010103aa';g.fillRect(0,0,w,h);
     }
   }else{
     for(let j=0;j<88;j++){
       const a=j*2.39996+t*.055,d=((j*41+t*(32+j%4*8))%(w*.76));
       const xx=mid+cos(a)*d,yy=center+sin(a)*d*.91;
       if(yy<0||yy>h)continue;
       const tint=hearts[j%6];
       if(j%6===2)star(xx,yy,2+1.2*sin(j*13+t*2),tint+'c0',4);
       else line(xx,yy,xx+cos(a)*d*.068,yy+sin(a)*d*.061,tint+'44',j%4===2?1.5:.8);
     }
     g.save();g.translate(mid,center);g.rotate(t*.1);
     for(let i=0;i<36;i++){
       g.rotate(TAU/36);rect(0,ah*.54,1,i%3?5:11,hearts[i%6]+'62');
     }
     g.restore();
   }
   const kick=reduced?0:shake*13*sin(clock*120);
   g.save();
   if(flow&&targeting())g.globalAlpha=.56;
   if(roundState==='finish')g.globalAlpha=limit(wait/1.9);
   if(!window.FinaleArt?.draw(g,{id,x:mid+kick,y:center,w:aw,h:ah,t,phase,beat:reduced?0:beat,color:c,reduced})){
     Cast.draw(g,mid,center,min(ah/80,aw/125),id,'charge',t,null);
   }
   g.restore();
   if(flow){
     for(let yy=0;yy<y;yy+=3)rect(0,yy,w,1,'#0000001a');
     if(!reduced&&beat>.87)for(let i=1;i<=3;i++){
       const yy=clamp(round(y*.7*sin(i+step)+y*.48),0,y-3);
       g.drawImage(g.canvas,0,yy,w,2,i%2?3:-4,yy,w,2);
     }
   }
   // The live signal occupies the CRT; the arena below stays unobstructed.
   if(flow&&targeting()){
     const k=min(aw/454,ah/270),cx=mid+kick,yy=center-30*k;
     g.save();g.translate(cx,yy);g.scale(k,k);
     rect(-58,-36,116,73,'#060509');
     for(let j=-30;j<=30;j+=5)rect(-58,j,116,1,c+'24');
     const pulse=1+.08*sin(6*t);
     g.scale(pulse,pulse);
     for(const [row,bits] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries())
       for(let j=0;j<7;j++)if(bits[j]==='1')rect(7*j-24,7*row-21,7,7,roundState==='answer'?heal:c);
     g.restore();
   }
   if(!flow&&phase>=5&&roundState==='answer'){
     const cast=[[7],[5],[4,14],[3,11],[10]][phase-5],z=min(ah/100,w/215);
     g.save();g.fillStyle='#020313c9';g.fillRect(0,top,w,ah);
     cast.forEach((friend,j)=>Cast.draw(g,mid+(j-(cast.length-1)*.5)*92*z,center,z,friend,'lit',t));
     g.restore();
   }
   if(roundState==='choice'){g.restore();return}
   g.save();g.translate(x+kick,y);g.scale(s,s);
   const edge=field();
   if(flow){
     // No white box: six signal lamps and corner marks delimit an open broadcast stage.
     rect(0,0,W,H,'#01010270');
     for(const xx of [0,W])for(const yy of [0,H]){
       const dx=xx?-1:1,dy=yy?-1:1;
       rect(xx,yy,dx*12,dy*1.5,c);rect(xx,yy,dx*1.5,dy*9,c);
     }
     for(let j=1;j<32;j++)rect(j*10,H,1,j%4?1:3,c+'85');
   }else{
     rect(edge-3,-3,W-2*edge+6,H+6,impact?'#ff6169':white);
     rect(edge,0,W-2*edge,H,'#04030c');
     if(phase===4){
       for(let j=1;j<=6;j++)circle(160,78,16+((j*18+108-t*29%108)%108),'#9d74ff45',false);
       circle(160,78,15,'#040305');circle(160,78,15,c,false,2);
     }
     if(guard)rect(edge,H+6,W-2*edge,2,lemon);
   }
   g.save();g.beginPath();g.rect(edge,0,W-2*edge,H);g.clip();
   const projectile=o=>{
     const {k,x,y,vx,vy,r,age}=o, warn=age<0;
     if(linear(k)){
       g.save();g.translate(x,y);g.rotate(atan2(vy,vx));
       if(warn){
         rect(-400,-r,800,2*r,'#ff2a4c2d');g.setLineDash([5,4]);
         line(-400,0,400,0,'#ff6662',1.2);
         g.setLineDash([]);
         for(let u=-360;u<360;u+=47){
           line(u-3,-3,u,0,'#ffc091');line(u-3,3,u,0,'#ffc091');
         }
       }else if(k==='bolt'){
         rect(-400,-r,800,r*2,'#5f99f58f');
         for(let j=-32;j<32;j++){
           line(j*12,j%2*4,(j+1)*12,(j+1)%2*4,'#7cdfef',7);
           line(j*12,j%2*4,(j+1)*12,(j+1)%2*4,white,2.8);
         }
       }else if(k==='vine'){
         rect(-400,-r,800,r*2,'#568133');rect(-400,-3,800,3,'#b7e164');
         for(let u=-390;u<380;u+=18){
           line(u,1,u+5,6,'#f57945',3);line(u+9,-1,u+15,-6,'#ff8054',3);
         }
       }else{
         rect(-400,-r-3,800,2*r+6,c+'55');rect(-400,-r,800,2*r,k==='trident'?'#f88a24':c);
         rect(-400,-r*.65,800,r*1.3,white);
         if(k==='saber')for(let j=-16;j<=16;j++)star(j*23+age*90,0,5,lemon,4);
       }
       g.restore();return;
     }
     if(blast(k)){
       if(warn){
         circle(x,y,r,'#e2384928');circle(x,y,r,'#ff604a',false,1.5);
         circle(x,y,r*limit(-age*1.25),'#ffcd6b',false);
         for(const s of [-1,1]){line(x+s*r*1.24,y,x+s*r*.59,y,white);line(x,y+s*r*1.24,x,y+s*r*.59,white)}
         if(k==='target')circle(x,y,2,'#fffba4');
       }else{
         circle(x,y,r,'#ff5b32');circle(x,y,r*.8,lemon);star(x,y,r,white,9);
       }
       return;
     }
     g.save();g.translate(round(x),round(y));
     const tint=flow&&targeting()?hearts[phase]:c;
     switch(k){
       case 'cross':circle(0,0,7,'#24d37635');rect(-1.6,-5,3.2,10,heal);rect(-5,-1.6,10,3.2,heal);break;
       case 'star':case 'spark':g.rotate(t*1.9);star(0,0,r+2,tint,k==='star'?5:4);circle(0,0,r*.55,white);break;
       case 'fire':case 'pan':
         if(k==='pan'){rect(-6,-2,12,4,tint);rect(3,-1,8,2,white)}
         else{circle(0,0,5,'#ff5827');star(0,vy>0?-3:3,5,'#ffb327',4);circle(0,0,2.6,lemon)}
         break;
       case 'bone':
         rect(-1.5,-6,3,12,white);
         for(const a of [-1,1])for(const b of [-1,1])circle(2*a,5*b,1.8,white);
         break;
       case 'knife':case 'spear':
         g.rotate(atan2(vy,vx));rect(-8,-1,9,2,k==='knife'?'#e89830':white);
         rect(-2,-3,2,6,tint);rect(0,-2,5,4,tint);rect(5,-1,3,2,white);break;
       case 'shoe':
         rect(-4,-5,4,9,tint);rect(-3,1,9,4,tint);rect(-5,4,11,1,white);break;
       case 'fist':
         g.scale(vx>0?1:-1,1);rect(-6,-3,5,6,tint);rect(-2,-5,6,10,tint);
         for(let j=-4;j<5;j+=3)rect(2,j,4,2,white);break;
       case 'word':label(['Fe','Cu','Si','Ne'][o.b],0,1,10,tint);break;
       case 'petal':
         g.rotate(atan2(vy,vx));rect(-6,-2,12,4,white);rect(-4,-3,8,6,white);rect(-3,-1,5,2,tint);break;
       case 'orb':circle(0,0,5,'#10204a');circle(0,0,4.5,tint,false,1.5);rect(-2,0,4,1,white);break;
       default:g.rotate(t*3);rect(-4,-4,8,8,tint);rect(-2,-2,4,4,white);
     }
     g.restore();
   };
   for(const o of items)if(o.age<0)projectile(o);
   for(const o of items)if(o.age>=0)projectile(o);
   for(const o of burst)rect(o.x,o.y,2,2,o.c);
   if(action){
     const {x,y,label:word}=action,col=word==='FIGHT'?'#ff964a':lemon;
     rect(x-24,y-11,48,22,col);rect(x-22,y-9,44,18,'#080609');
     label(word,x,y+.5,13,col);
     star(x-29,y,3.8+sin(t*6),col,4);star(x+29,y,3.8+sin(t*6),col,4);
   }
   for(const u of trail)rect(u.x-3,u.y-3,6,6,'#ff305347');
   if(roundState!=='choice'){
     if(shield>0&&main())circle(p.x,p.y,10,'#a4ffff86',false,1);
     if(hp<=0){
       const d=roundState==='refuse'?min(1,wait*2):1;
       for(let j=0;j<9;j++)rect(p.x+d*19*cos(j*2.4),p.y+d*19*sin(j*2.4),3,3,'#fe2c3b');
     }else{
       circle(p.x,p.y,7.3,'#120514a0');
       if(soul.naturalWidth)g.drawImage(soul,round(p.x-6),round(p.y-5),12,11);
       else{rect(p.x-5,p.y-4,10,6,'#ff172c');rect(p.x-2,p.y+2,4,3,'#ff172c')}
     }
   }
   g.restore();
   if(!flow&&phase<5)rect(edge,H+4,(W-edge*2)*limit(1-time/8.3),1.5,c);
   g.restore();g.restore();
 }
 if(challenge||!restore(resume))beginPhase(false);
 return {update,draw,snapshot,clearTouches,destroy(){alive=false;clearTouches();root.remove()}};
}
window.createFinale=createFinale;
})();
