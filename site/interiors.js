(()=>{
'use strict';
const rooms=[
[0,1480,262,'旧石工坊','column','石柱端面有一圈圈细小的贝壳。','crystal','Ca · 钙','石灰岩里的碳酸钙和贝壳的主要成分相同。'],
[0,1750,463,'回声花房','echo','你听见有人说：明天会发芽的。','houseplant','Mg · 镁','叶绿素分子的中心有一个镁离子。'],
[1,1213,476,'兄弟的客厅','spaghetti','一盘面条，附有一张认真写满烹饪时间的日历。','table','Na · 钠','桌边的白色晶粒是食盐。里面的钠以离子形式存在。'],
[1,1507,482,'烤架酒吧','stool','有人在高脚凳下刻了一个笑脸。','dining','C · 碳','木炭的主要成分是碳。杯垫上留下了黑指印。'],
[1,1281,200,'雪镇图书馆','shelf','每一本书都按厚度排列。难怪你没找到目录。','book','Pb · 铅','翻开《铅笔的误会》：笔芯的黑色来自石墨，并不是铅。'],
[1,1640,300,'旅店阁楼','armchair','坐垫陷下去，雪从鞋尖融了开来。','plant','O · 氧','窗上的冰花和融化后的水，都含有氢和氧。'],
[1,1514,285,'杂货铺','shelf','货架最上层摆满不同尺寸的空罐。','plates','Al · 铝','盘子下面压着一卷薄铝箔。铝的延展性很好。'],
[1,1456,757,'冰屋暗室','ice','墙里冻住了一张夏日的明信片。','telescope','Ag · 银','在暗室里摇晃旧底片。传统胶片里有感光的卤化银。'],
[2,1219,679,'贝壳琴室','piano','最左边的琴键只会弹出水滴声。','echo','Cu · 铜','琴弦的低音区缠着铜丝，让弦更重。'],
[2,1272,679,'潮汐标本馆','pool','水位停在玻璃上的铅笔线下。','crystal','Si · 硅','水晶的主要成分是二氧化硅。'],
[2,1393,286,'地下研究站','panel','第七次记录：仍在等待回音。','chem','Ne · 氖','按下开关，低压氖气在放电管里发出橙红光。'],
[3,1442,411,'蒸汽调度室','pipe','管道里有规律的响声，像在倒数。','valve','Fe · 铁','阀门上潮湿的一侧生了锈。铁在水和氧气共同作用下容易锈蚀。'],
[3,1507,590,'机组检修间','machine','检修单上每一项都画了勾，除了休息。','gear','Cr · 铬','备件是不锈钢制的。铬能帮助钢表面形成保护膜。'],
[4,278,248,'备用电源室','unit','备用电源被贴上了手写的加油便利贴。','tank','Li · 锂','电池充放电时，锂离子在两极之间移动。'],
[4,1731,482,'舞台幕后','drapes','你拉开帷幕。后面还有一层帷幕。','panel','Ga · 镓','蓝色发光二极管用到了氮化镓类材料。'],
[4,1461,316,'核心观察舱','pod','观察窗外，水汽汇成了一条小河。','fan','He · 氦','冷却系统的图纸旁写着：液氦能用作低温冷却剂。'],
[5,1510,445,'西塔茶室','table','茶杯的把手全都朝着空座位。','plates','Au · 金','瓷盘的金边仍亮着。金在空气中不容易氧化。'],
[5,1808,448,'东塔观星台','telescope','你把镜头对准天花板上最亮的一粒光。','ruby','H · 氢','图册上写着：太阳主要通过氢核聚变释放能量。'],
[5,1840,420,'通道前室','statue','前方仍是一面封闭的墙。你可以原路返回大厅。','flowers','N · 氮','一束干花旁放着袋装肥料，氮能帮助植物生长。'],
[5,1270,254,'北庭花圃','houseplant','旧花盆上有一道浅浅的身高刻度。','bloom','K · 钾','园艺手册上说，钾参与调节叶片气孔的开闭。'],
];
const hall=[5,1736,431,'审判长廊'];
window.createInteriors=({drawItem,description,play,config,hasHall=()=>false,ended=()=>false,faces=['down','left','right','up']})=>{
 let room=null,x,y,face,walk,step,active=-1;
 const seen=new Set(),items=()=>room.props;
 const examined=new Set();
 function close(){room=null;active=-1}
 function enter(r){
  room=r;x=r===hall?58:0;y=r===hall?165:62;face=r===hall?'right':'up';walk=false;step=0;move(0,{});play('door');
 }
 function door(z,dist){
  let pick,d=30;
  for(const r of rooms)if(r[0]===z&&(r!==hall||hasHall())&&dist(r[1],r[2])<d){pick=r;d=dist(r[1],r[2])}
  return pick;
 }
 function use(){
  if(active===-2){close();play('shut');return true}
  if(room===hall){
   if(active!==1||!ended())return false;
   play('chip',2);seen.add(hall);
   description('空试剂瓶',['瓶口系着一张小标签。','“Ca · 20。记得补钙。”','你把瓶子放回原处。没有人接下这个笑话。']);return true;
  }
  if(active<0)return false;
  if(active===0){examined.add(room);play('book');description(room[3],[room[5]])}
  else{play('puzzle');seen.add(room);description(room[7],[room[8]])}
  return true;
 }
 const inside=(a,b,r=room)=>r===hall?a>=28&&a<=1030&&b>=140&&b<=190:Math.abs(a)<=r.width&&b>=-34&&b<=73&&
 !(Math.abs(a)>r.width-32&&b>38)&&
 !r.props.some(([,u,v,w])=>Math.abs(a-u)<w*.43+5&&b>v-12&&b<v+7);
 function move(dt,k){
  let a=+!!k.right- +!!k.left,b=+!!k.down- +!!k.up;
  if(a)face=a<0?'left':'right';else if(b)face=b<0?'up':'down';
  let d=dt*96/(Math.hypot(a,b)||1),ox=x,oy=y;
  if(inside(x+a*d,y))x+=a*d;
  if(inside(x,y+b*d))y+=b*d;
  walk=x!==ox||y!==oy;step+=Math.hypot(x-ox,y-oy);
  if(step>17){play('step');step=0}
  if(room===hall){
   active=x<=62?-2:x>=1016?1:-1;
   if(active===-2&&a<0&&x<30){close();play('shut')}
   return;
  }
  active=Math.abs(x)<18&&y>=56?-2:items().findIndex(([,u,v],i)=>i<2&&Math.hypot(x-u,y-v)<=32);
  if(active===-2&&b>0&&y>71){close();play('shut')}
 }
 const bits=set=>rooms.reduce((v,r,i)=>set.has(r)?v|(1<<i):v,0);
 function snapshot(){
  return [rooms.indexOf(room),room?x:0,room?y:0,room?faces.indexOf(face):0,bits(seen),bits(examined)];
 }
 function restore([id,a,b,f,s,e],entry){
  if(![id,f,s,e].every(Number.isInteger)||id< -1||id>=rooms.length||
   f<0||f>3||s<0||e<0||s>=2**rooms.length||e>=2**rooms.length)return false;
  if(id<0?(a!==0||b!==0||f!==0):(rooms[id]!==entry||!inside(a,b,entry)))return false;
  seen.clear();examined.clear();
  rooms.forEach((r,i)=>{if(s&(1<<i))seen.add(r);if(e&(1<<i))examined.add(r)});
  close();
  if(id>=0){
   room=entry;x=a;y=b;face=faces[f];step=0;walk=false;move(0,{});
  }
  return true;
 }
 const colors=[
 ['#301c45','#533363','#704579','#e9aa73'],['#351e2b','#774239','#965642','#ffd079'],
 ['#0a223c','#144862','#226387','#63edeb'],['#381531','#713237','#904243','#ffba47'],
 ['#12182d','#253e59','#304966','#69ffd0'],['#422335','#834651','#a25a51','#ffdf8b']];
 function drawHall(g,w,h,t){
  const s=Math.min(h/228,w/258,1.82),vw=w/s;
  const start=Math.max(0,Math.min(1140-vw,Math.round(x-vw*.41)));
  function box(a,b,d,e,c){g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),d,e)}
  function poly(points,c){
   g.fillStyle=c;g.beginPath();
   for(const [a,b]of points)g.lineTo(Math.round(a),Math.round(b));g.closePath();g.fill()
  }
  g.save();g.imageSmoothingEnabled=false;box(0,0,w,h,'#0b0713');
  g.translate(Math.round(Math.max(0,w-1140*s)*.5),Math.round(h*(w<h?.43:.51)-s*108));g.scale(s,s);g.translate(-start,0);
  box(0,8,1140,198,'#58263c');
  box(0,15,1140,108,'#b55b36');box(0,18,1140,2,'#ffd766');
  box(0,118,1140,6,'#f69f42');box(0,121,1140,2,'#ffc867');
  for(let j=0;j<6;j++)for(let a=0;a<1140;a+=24){
   if(a<start-24||a>start+vw)continue;
   box(a,124+j*13,24,13,(a/24+j)%2?'#bd6343':'#ae523e');
   box(a,124+j*13,24,1,'#6e363262');box(a,124+j*13,1,13,'#e984477a');
  }
  box(0,147,1140,36,'#6b2536');
  for(const b of [149,179])box(0,b,1140,2,'#fec85e');
  for(let a=0;a<1140;a+=18)poly([[a,165],[a+5,161],[a+10,165],[a+5,169]],'#863143');
  for(let p=74;p<1140;p+=124){
   if(p<start-92||p>start+vw+160)continue;
   const l=p-62;
   box(l+15,26,94,89,'#843734');box(l+18,29,88,84,'#d67336');
   drawItem(g,'castleWin',p,117,60,93);
   box(p-23,60,46,53,'#ffd43a55');
   const glow=g.createRadialGradient(p,74,8,p,74,80);
   glow.addColorStop(0,'#fffeb18a');glow.addColorStop(1,'#fbae1500');
   box(p-80,0,160,152,glow);
   for(const a of [-22,-6,10]){
    poly([[p+a,75],[p+a+12,75],[p+a-59,202],[p+a-82,202]],'#ffef7d4f');
    poly([[p+a-27,124],[p+a-16,124],[p+a-59,202],[p+a-82,202]],'#ffe46741');
   }
   drawItem(g,'column',l,137,55,125);
   poly([[l-21,136],[l+23,136],[l-20,201],[l-74,201]],'#320c3059');
  }
  box(0,202,1140,2,'#ffcc62');box(0,208,1140,3,'#522034');
  drawItem(g,'arch',20,145,74,58);
  for(let n=0;n<4;n++)box(16+n*2,164-n*2,2,2+n*4,'#ffe890');
  if(ended()){
   box(1055,161,14,5,'#34162a');
   box(1058,156,8,8,'#bbf9ff');box(1060,150,4,7,'#cefefe');box(1059,149,6,2,'#fff');box(1060,158,4,4,'#794856');
  }else{
   box(1048,164,28,4,'#33112e88');Walker.npc(g,1062,165,12,t,34);
  }
  if(active!==1&&x>880){
   const top=ended()?135:119;
   for(let i=0;i<3;i++)box(1057+2*i,top+2*i,10-4*i,2,'#fff4a2');
  }
  box(x-9,y-2,18,4,'#320d2c80');Walker.draw(g,x,y,1,face,walk?'run':'idle',t);
  const ts=config.reduced?0:t;
  for(let i=0;i<58;i++){
   const a=(i*79)%1128+Math.sin(i+ts)*3,b=25+((i*23+ts*7)%165);
   box(a,b,2,2,'#fff8b373');
  }
  g.restore()
 }
 function draw(g,w,h,t){
  if(room===hall)return drawHall(g,w,h,t);
  const [bg,wall,base,light]=colors[room[0]],u=room.width+8,s=Math.min(w/(u*2+14),h/221,1.75);
  function box(a,b,c,d,f){g.fillStyle=f;g.fillRect(Math.round(a),Math.round(b),c,d)}
  g.save();g.imageSmoothingEnabled=false;box(0,0,w,h,'#070610');
  g.translate(Math.round(w/2),Math.round(h*(w<h?.425:.51)));g.scale(s,s);
  box(-u,-88,u*2,132,bg);box(32-u,40,2*u-64,45,bg);
  for(let a=-u;a<u;a+=32){
   box(a,-85,31,46,wall);box(a,-84,31,2,light);box(a,-46,31,4,bg);
   box(a+4,-78,23,27,bg);box(a+6,-76,19,23,wall);
  }
  for(let j=0;j<10;j++)for(let a=-u;a<u;a+=16){
   if(j>=7&&(a<-u+32||a>=u-32))continue;
   box(a,-40+j*12,16,12,base);
   g.globalAlpha=.26;box(a,-40+j*12,16,1,bg);
   if((a/16+j)%2===0)box(a,-40+j*12,1,12,bg);g.globalAlpha=1;
  }
  box(-24,-35,48,115,bg);box(-21,-35,42,115,wall);
  for(const a of [-19,18])box(a,-35,1,115,light);
  box(-17,-35,34,115,room.trim);
  for(let j=-32;j<62;j+=14){
   for(let i=0;i<4;i++)box(-i-1,j+i,2+i*2,1,wall);
   for(let i=0;i<4;i++)box(-i-1,j+7-i,2+i*2,1,wall);
  }
  function mount(k,a,b,d,h){
   const [,,w0,h0]=Underground.atlas[k],scale=Math.min(d/w0,h/h0);
   drawItem(g,k,a,b,Math.round(w0*scale),Math.round(h0*scale));
  }
  for(const dir of [-1,1]){
   mount(room.motif,dir*(u-48),-41,49,43);
   if(room.width>120||room.style===4)mount(room.motif,dir*(u-92),-41,42,43);
  }
  mount(room.window,0,-43,58,42);
  const bob=config.reduced?0:Math.round(Math.sin(t*4)*2);
  for(let i=0;i<4;i++)box(i*2-7,70+i*2+bob,14-i*4,2,light);
  const player=['',x,y];
  for(const p of [...items(),player].sort((a,b)=>a[2]-b[2])){
   const [k,a,b,d,e]=p;
   if(!k){Walker.draw(g,x,y,1,face,walk?'run':'idle',t);continue}
   if(Math.abs(a-x)<d*.5+8&&y<b&&y>b-e)g.globalAlpha=.45;
   box(a-d*.4,b-4,Math.ceil(d*.8),6,'#0004');drawItem(g,...p);g.globalAlpha=1;
   const n=items().indexOf(p);
   if(n<2){
    if(n===1&&seen.has(room)){
     const el=room[7].split(' ')[0];
     const top=Math.max(-77,b-e-18);
     box(a-10,top,20,15,'#061828');box(a-10,top,20,1,'#89ffae');
     g.fillStyle='#89ffae';g.textAlign='center';g.font='bold 11px monospace';g.fillText(el,a,top+12);continue
    }
    const f=n===0&&examined.has(room)?'#89ffae':'#fff19c';
    box(a-1,b-e-8+bob,2,8,f);box(a-4,b-e-5+bob,8,2,f);
   }
  }
  g.restore()
 }
 function marks(queue,z){
  for(const r of rooms)if(r[0]===z&&(r!==hall||hasHall()))queue.push({a:z*Underground.W+r[1],b:r[2]+1,door:true,gate:r===hall})
 }
 function drawDoor(g,a,b,gate){
  if(gate){
   g.fillStyle='#ffda6d';g.fillRect(a-18,b-41,36,40);
   drawItem(g,'arch',a,b,74,60);
   g.fillStyle='#fff3a6';g.fillRect(a-23,b-3,46,2);
   g.fillRect(a-1,b-49,2,12);g.fillRect(a-6,b-44,12,2);
   for(let j=0;j<3;j++)g.fillRect(a-5+j*2,b-33+j*2,10-j*4,2);
  }
  g.fillStyle='#150e2c';g.fillRect(a-9,b-5,18,9);
  g.fillStyle='#ffeb99';for(let j=0;j<3;j++)g.fillRect(a-2-j*2,b-4+j*2,4+j*4,2)
 }
 return {snapshot,restore,drawDoor,door,enter,close,move,use,draw,marks,get name(){return room?.[3]||''},
 get atJudgment(){return room===hall&&active===1&&!ended()},
 get hall(){return hall},
 get prompt(){if(room===hall)return active===-2?'返回王座花园':active===1?ended()?'调查空试剂瓶':'与 Sans 交谈':'';return active===-2?'返回室外':active===0?'调查':active===1?'查看元素线索':''},
 get goal(){if(room===hall)return ended()?'向右走 · 回到长廊尽头':'向右走 · 寻找 Sans';return '调查 '+(+seen.has(room)+ +examined.has(room))+'/2 · 从南侧离开'}}
};
const layouts=[
 // Window, corner, front, trim, width, wall motif
 ['hallwin','pillar','brick','#b991c8',136,'column'],
 ['vine','willow','flowers','#669685',104,'vine'],
 ['drapes','shelf','armchair','#ad492d',120,'hallwin'],
 ['panel','vat','stool','#692840',136,'shelf'],
 ['book','shelf','paper','#6a4444',136,'book'],
 ['hallwin','houseplant','bench','#934058',120,'drapes'],
 ['panel','tank','stool','#406449',120,'shelf'],
 ['ice','crystal','snow','#5873ab',104,'ice'],
 ['drapes','echo','stool','#31568c',120,'vine'],
 ['echo','mushroom','paper','#34628a',104,'vine'],
 ['panel','tank','chem','#344855',136,'pod'],
 ['gear','valve','fan','#772d22',120,'pipe'],
 ['fan','pipe','panel','#4d354c',136,'gear'],
 ['panel','tank','unit','#303554',120,'pod'],
 ['gear','pod','stool','#5a3069',136,'drapes'],
 ['fan','cad','panel','#263c5c',104,'pipe'],
 ['castleWin','flowers','armchair','#842a42',120,'drapes'],
 ['castleWin','column','bench','#493770',136,'castleWin'],
 ['crown','pillar','flowers','#793639',120,'column'],
 ['vine','bloom','plant','#4e7240',104,'vine']
];
rooms.forEach((r,i)=>{
 const [win,corner,front,trim,width,motif]=layouts[i];
 Object.assign(r,{width,window:win,trim,motif,style:i});
 const dir=i%2?1:-1,v=i%3*14-19;
 const prop=(k,a,b,d,h)=>{
  const [,,w0,h0]=Underground.atlas[k],scale=Math.min(d/w0,h/h0);
  return [k,a,b,Math.round(w0*scale),Math.round(h0*scale)];
 };
 r.props=[prop(r[4],dir*62,v,53,39),prop(r[6],-dir*58,4-v,52,38),
 prop(front,dir*(width-49),57,34,26),prop(corner,-dir*(width-13),-26,26,42)];
});
rooms.push(hall);
})();
