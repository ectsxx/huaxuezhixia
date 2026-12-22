/* 化学之下 · 地图在同一个世界坐标系内连续滚动，角色、道具和门使用脚底坐标。 */
(()=>{
'use strict';
const {floor,round,sin,cos,abs,hypot,min,max,atan2,PI}=Math;
const cap=(v,a,b)=>max(a,min(v,b));
// 用户提供的立绘和行走姿势：四种朝向，每排四帧，单帧 24×32。脚底为原点。
function castImage(name){
  const pic=new Image();pic.src='cast-map/'+name+'.png';return pic;
}
const chara=castImage('chara'),cast=Array.from({length:13},(_,i)=>castImage(String(i).padStart(2,'0')));
const heights=[39,54,45,68,61,51,63,69,46,60,55,72,49];
window.Walker={
  ready:Promise.all([chara,...cast].map(i=>i.decode().catch(()=>null))),
  draw(g,x,y,s=1,dir='down',state='idle',t=0){
    if(!chara.naturalWidth)return;
    const row=dir==='up'?3:dir==='left'||dir===-1?1:dir==='right'||dir===1?2:0;
    const frame=state==='idle'?0:floor(t*9)%4;
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(chara,24*frame,32*row,24,32,round(x-12*s),round(y-32*s),round(24*s),round(32*s));
    g.restore();
  },
  npc(g,x,y,id,t=0,h=heights[id]){
    const pic=cast[id];if(!pic?.naturalWidth)return;
    const w=round(h*pic.naturalWidth/pic.naturalHeight);
    const bob=id===1||id===6||id===9?round(sin(t*2.7+id)*2):0;
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(pic,round(x-w*.5),round(y-h+bob),w,h);g.restore();
  }
};

const {W,H,step:S,atlas,maps}=Underground;
const cols=W/S,rows=H/S,entries=[466,516,470,580,444,480,480];
const picture=url=>{const p=new Image();p.src='atlas/'+url+'.png';return p};
const sprites=picture('objects'),floors=maps.map((_,i)=>picture('land'+i));
const loaded=Promise.all([sprites,...floors].map(p=>p.decode().catch(()=>null)));
const terrain=maps.map(m=>Uint8Array.from(atob(m.bits),c=>c.charCodeAt(0)));
const free=(z,id)=>(terrain[z][id>>3]&(128>>(id&7)))!==0;
const drawItem=(g,k,x,y,w=atlas[k][2],h=atlas[k][3])=>{
 if(sprites.naturalWidth)g.drawImage(sprites,...atlas[k],round(x-w/2),round(y-h),w,h);
};
const play=(s,n)=>window.Sonic?.play(s,n);
const names=window.Story.faces.slice(0,12);
const areas=['遗迹','雪域','瀑布','热域','核心','城堡'];
const task=['在石块旁按三次交互','把三枚叉踩成圆圈','按亮圈顺序踏响三朵花','指针进入绿色时泄压','转动导流盘','取回北侧档案，再送往南园'];
const locks=['双石压板','冰道计数器','回音花桥','蒸汽阀','导流盘','名签封条'];
const tunes=[[0,2,1],[1,2,0]];
// 地图专属对白。每处物品都有具体位置；少数随角色的命运改变。
const words=[
 [[256,449,names[3],['手上沾面粉的时候，千万别揉眼睛。对了，你的袖口也沾到了一点。','从地毯往右，穿过那道门。Flowey 在金色的花丛里。别急着答应它任何事。'],3],
  [223,375,'壁炉',['铁壶盖微微跳动。壶把上套着一只旧手套，五根指头缝得长短不一。','手套里还夹着一张纸条：出门以前，别忘了自己叫什么。']],
  [298,380,'书架',['故事书是照着身高排的。最底下一格有一行小字：这里留给你。','你量了量。自己刚好够到第二格。']],
  [83,533,'餐桌',['派还留着余温。你把剩下的半块盖好，留给下一个回家的人。','体力恢复了。'],-1,true],
  [176,167,'客房小床',['枕头下面压着一张空白名签。你靠着床沿打了个盹。','醒来时，门外已经换过一次热水。体力恢复了。'],-1,true],
  [275,711,'烤箱',['烤盘上的面糊正鼓起来。Toriel 在配方旁边画了好多小圆圈。','小苏打受热会放出二氧化碳，气泡能让面糊变得松软。']],
  [550,485,'庭院路牌',['花圃向东是断桥。看见红叶，就沿两条岔路各找一块压板。','石头有点固执。站在它身边连续推三次，它才肯挪过去。']],
  [517,646,'枯树',['树干上有十二道刻痕。一枚铜钉钉在最矮的那道旁边。','树下的泥土松了一块，像有人刚刚把旧名牌取走。']],
  [893,550,'侧门告示',['上下两枚压板都要压住。推错方向也没关系，石头认得自己的凹槽。']],
  [1248,570,'录音筒',['黄铜筒里传来一点沙沙声。你没说话，里面的声音也安静下来。']],
  [1608,448,'旧城出口',['雪域在右边。请把沾在鞋底的叶子留下。','你抬起脚。一片红叶并不打算服从。']]],
 [[225,511,'雪松路标',['往北是岔口，往南是邮筒。西边的雪全被人铲成了悲伤的样子。']],
  [176,711,'塞满的邮筒',['一封信的收件人被橡皮擦掉了。地址却还很清楚：第一棵松树背后，第二个爱讲笑话的人。']],
  [453,308,'雪人',['雪人没有嘴。它用胡萝卜鼻尖指着北边的冰湖。','冰面刻着三枚叉，踩过的每一枚都会变成圈。南边也有一组。']],
  [663,633,'冻住的意面',['下面是一张 Papyrus 的便签：放在雪里保鲜，微波炉却忘了通电。','你掰了一下叉子。叉子与意面已经成为不可分割的整体。']],
  [1213,480,'门前的鞋印',['一大一小两排脚印通向门口。小的那排在最后一步变成了两道平行的滑痕。']],
  [1442,482,'烤架边',['窗上凝着一层雾。有人从里面写了个姓氏，又怕写错似的擦了半边。']],
  [1328,200,'借阅处',['温度低时，雪花也能在没有融化的情况下慢慢变小。书上把这叫做升华。','借书卡上歪歪扭扭的签字，居然没有消失。']],
  [1456,757,'冰屋',['你弯下腰。里面贴着“禁止带热汤进来”的告示。']]],


 [[256,192,'望远镜',['透过望远镜，远处城堡的外墙上竟然有花盆。','镜筒上画着三朵花。北岸的顺序是中、右、左。']],
  [342,231,'长椅',['椅脚垫着一叠过期的演出票。纸边潮了，座位号还清楚：两张挨着。']],
  [344,588,'回音花',['花里传出你刚才的脚步声。接着是一声很轻的“再走一遍”。','南边的三朵花依次踩左、右、中。北边是中、右、左。']],
  [483,715,'湿漉漉的钢琴',['你按下三个琴键。水顺着音阶，从左边流到右边，又停在正中间。']],
  [600,726,'撑伞的雕像',['雨落在伞上，没有落到雕像身上。','有人把自己的围巾搭在石头肩膀上，刚好盖住了残缺的铭文。']],
  [1247,679,'贝壳小屋',['窗框贴着一张末班船票。背后是密密麻麻的小字：要是你忘了名字，我再说一遍给你听。']],
  [1408,286,'研究站',['门口两块煤样压住图纸。铅笔画出的导线，真的让小电流通过了。','一行补注：石墨含有可以移动的电子。签名一栏空着。']],
  [1604,279,'试剂台',['两只空烧杯一模一样。左边的标签写着“对照”，右边的写着“再来一次”。']]],
 [[288,453,'蛛丝点心架',['标价牌上写着“两份起送”。架子下面还藏着一份特意装小的。','收据上没有名字，只有八个整整齐齐的指印。']],
  [459,444,'被缠住的告示',['北侧、南侧各有一只泄压阀。等指针移到绿区再操作。','请勿在还冒白气时把手伸进喷口。落款处被糖浆粘住了。']],
  [394,703,'茶水间',['糖溶在茶里，好像不见了。你抿了一口，甜得差点咬到舌头。','桌角写着：看不见，不代表不在了。']],
  [1330,203,'巨型叶轮',['叶轮停了。扇叶上印着一行被高温烤褐的小字：救援通道不得堆放行李。']],
  [1442,411,'维修记录',['冷凝管外壁挂着水珠。刚才看见的白雾，是水蒸气遇冷凝成的小液滴。']],
  [1507,590,'应急供氧箱',['空箱子叠得整整齐齐。每个瓶底都用划痕标了一个班次。','你数到最后，发现有人把自己的那一瓶也交了出去。']]],
 [[326,590,'Temmie 的课桌',['课本上有一排整齐的 H。最后一个 H 长出了两只猫耳朵。','作业：南边导流盘转向右，北边转向上。答：Temmie 会！']],
  [376,168,'旧显示屏',['冷却水在密闭回路里流动。屏幕反复显示同一行字：别把一条支路当成全部。']],
  [470,752,'回路说明',['南盘出口在右手边。每次拨动转四分之一圈，听见咔哒声就算对准了。']],
  [675,200,'北侧泵站',['北盘的标记在正上方。对准后，冷却液就能重新穿过舞台下方。']],
  [1168,503,'后台工具箱',['一只锂离子电池，旁边放着装满旧签名的信封。','信封上写着：直播结束以后，亲手交还。']],
  [1420,699,'录像机',['观众席已经空了。录像里，台上的机器人还认真地向每一个座位鞠躬。']],
  [1608,391,'收音台',['混音器分出十二路。有人在每一路的音量推子旁画了不同的笑脸。']]],
 [[250,488,'城堡铭文',['请先从北廊取下空白名签，再到南园寻找同一笔迹。','名字写在纸上，记得它的人却站在别处。']],
  [447,552,'靠窗的长椅',['椅子下方有两颗玻璃珠，一颗磨得不再圆了。你把它们并排放好。']],
  [580,552,'折起的纸条',['如果有人问你最想带走什么，可以先想想，谁还在等你。']],
  [508,236,'档案匣',['每只匣子上都留着一块没有落灰的地方，正好可以放下一张名签。']],
  [1290,696,'缠藤的窗',['藤蔓从砖缝里长出来。没人照料，却把一扇破窗补得严严实实。']],
  [1650,419,'王座',['扶手上堆着一叠杯垫。有人在背面一笔一画地试写名字，写到最后，字迹才稳了些。']],
  [1840,420,'地面通道',['门框上有十二处浅槽，像是有人把名字从这里取走了。']]]
];
const actors=[24,35,27,43,41,32,37,43,27,39,33,49,31];
const sliceAt=(u,v)=>floor(v/S)*cols+floor(u/S);
function field(z,x,y,stop) {
 const grid=new Int32Array(cols*rows).fill(-1),queue=new Int32Array(grid.length);
 const allowed=id=>free(z,id)&&(!stop||abs((id%cols)*S-stop)>5);
 let origin=sliceAt(x,y);
 if(!allowed(origin))return null;
 grid[origin]=0;queue[0]=origin;
 let head=0,tail=1;
 while(head<tail){
  const id=queue[head++],a=id%cols;
  for(const n of [id-1,id+1,id-cols,id+cols]){
   if(grid[n]!==-1||abs(n%cols-a)>1||!allowed(n))continue;
   grid[n]=grid[id]+1;queue[tail++]=n;
  }
 }
 return grid;
}


window.createWorld=function({save,config={},collect,arrive,inspect}){
 const votes=()=>save.story?.choices||Array(12).fill(0);
 const got=i=>save.gems.includes(i), unlocked=z=>got(z*6)&&got(z*6+1);
 const status=Array(12).fill(0),entered=Array(12).fill(-1);
 let x,y,cx,cy,idx=0,z=0,near=-1,prompt='',action=null,facing='down',speed=0,dx=0,dy=0;
 let dash=0,cool=0,ax=0,ay=0,foot=0,time=0,flair=[],echo=[],marks=[],goal='',memo='',grid=null;
 let ticker='',until=0,wasHouse=false;
 const local=()=>x-z*W,house=()=>x<393;
 const dist=(u,v)=>hypot(local()-u,y-v);
 function toast(msg){ticker=msg;until=time+2.1}
 function description(title,lines,id=-1,heal=false){
  if(inspect)inspect({title,lines,id,heal});
  else toast(lines[0]);
 }
 function burst(u,v,color){
  if(config.reduced)return;
  for(let i=0;i<15;i++)flair.push({x:u,y:v,dx:cos(i*2.4)*(25+i),dy:sin(i*2.4)*30-23,l:.45,color});
 }
 function award(id,px,py){
  if(got(id))return;
  collect?.(id);if(!got(id))save.gems.push(id);
  burst(px+z*W,py-9,'#ffdf75');
  if(id%6>1){play('chip',id%3);return}
  const done=unlocked(z);play(done?'puzzle':'switch');
  toast(done?locks[z]+' · 通道已开':locks[z]+' · 已完成 1/2');
  memo='';
 }
 function allowed(px,py){
  if(px<0||px>=W*6||py<0||py>=H)return false;
  const k=floor(px/W),u=px-k*W;
  return free(k,sliceAt(u,py))&&(abs(u-maps[k].bridge[0])>5||unlocked(k));
 }
 const meter=k=>config.reduced?.5:.5+.47*sin(time*2.4+k);
 function operate(i){
  const a=6*z+i,code=2*z+i,[u,v]=maps[z].gems[i];
  if(got(a))return;
  if(z===0){
   ++status[code];play('knock');burst(u-18+status[code]*6+z*W,v,'#ffcf9d');
   if(status[code]<3){toast('石块向前挪了挪 · '+status[code]+'/3');return}
  }else if(z===3){
   if(abs(meter(i)-.5)>.18){play('knock');toast('等指针进入绿色区域');return}
   play('splash');
  }else if(z===4){
   status[code]=(status[code]+1)%4;play('switch');
   // 0=左、1=上、2=右、3=下。
   if(status[code]!==[2,1][i]){toast('出口方向：'+(i?'上':'右'));return}
  }else if(z===5&&!got(a-1)&&i===1){
   description('空白的花圃',['花茎上还系着一根细绳。先去北廊取回名签，再把它系在这里。']);return;
  }
  award(a,u,v);
  if(z===5)description(i?'南园 · 归还名签':'北廊 · 一封旧档',i?
    ['名签背面被抚摸得发亮。你把它重新系好，十二处刻痕连在了一起。','通往王座花园的门开了。']:
    ['你从档案夹里抽出一张旧名签。正面什么都没有，背面却写着“总爱把花种在左边”。','把它带到南边的花圃去吧。']);
 }
 function tread(i){
  const code=z*2+i,[u,v]=maps[z].gems[i];
  const k=[-30,0,30].findIndex(t=>dist(u+t,v)<=12);
  if(entered[code]===k)return;
  entered[code]=k;
  if(k<0)return;
  if(z===1){
   if(status[code]&(1<<k))return;
   status[code]|=1<<k;play('switch',k);
   if(status[code]===7)award(z*6+i,u,v);
  }else if(z===2){
   if(tunes[i][status[code]]!==k)return;
   play('chip',k);
   if(++status[code]===3)award(z*6+i,u,v);
  }
 }
 const faces=['down','left','right','up'];
 const hasHall=()=>votes().length===12&&votes().every(n=>n===2);
 const indoor=window.createInteriors?.({drawItem,description,play,config,faces,hasHall,ended:()=>!!save.story?.ending});
 function toHall(){
  if(!indoor||!hasHall())return false;
  if(indoor.name===indoor.hall[3])return true;
  warp(11,true);x=cx=5*W+indoor.hall[1];y=cy=indoor.hall[2]+18;
  indoor.enter(indoor.hall);closest();guide();return true;
 }
 function closest(){
  const map=maps[z],base=z*2;
  let d=39;near=-1;prompt='';action=null;
  if(indoor?.name)return;
  map.posts.forEach(([px,py],a)=>{if(dist(px,py)<d){near=base+a;d=dist(px,py)}});
  if(near>=0)return;
  for(let i=0;i<2;i++){
   const [px,py]=map.gems[i];if(got(z*6+i)||dist(px,py)>32)continue;
   if(z===1||z===2)continue;
   const hint=['推动石块','','','打开泄压阀',i?'导流盘 · 转向上':'导流盘 · 转向右',i?'归还名签':'取下名签'];
   prompt=hint[z];action=()=>operate(i);return;
  }
  if(!unlocked(z)&&dist(...map.bridge)<46){
   prompt='查看'+locks[z];
   action=()=>description(locks[z],[task[z]+'。','沿着脚边的路标，分别完成两侧机关，再过桥。']);return;
  }
  const entry=indoor?.door(z,dist);
  if(entry){
   prompt='进入'+entry[3];action=()=>{speed=dx=dy=dash=0;echo=[];facing='down';indoor.enter(entry)};return;
  }
  for(const [px,py,title,lines,id,heal] of words[z]){
   if(id===3&&votes()[3])continue;
   const len=dist(px,py);
   if(len>d)continue;
   d=len;prompt=title;action=()=>{
    play(title.includes('门')?'knock':title.includes('书')?'book':'open');
    const say=id===3&&votes()[0]===2?['你袖口上的花瓣……','先把手洗干净吧。我会去雪镇找你。']:lines;
    description(title,say,id,!!heal);
   };
  }
 }
 function interact(){if(indoor?.name){const ok=indoor.use();closest();return ok}closest();if(!action)return false;action();closest();guide();return true}


 function guide(){
  const m=maps[z],u=local(),current=votes(),target=current.findIndex(v=>!v),first=z*2;
  const [bx,by]=m.bridge;
  let goalX,goalY;
  if(target===-1){goal=hasHall()&&z===5?'王座右侧 · 审判长廊':'十二份签名已齐';marks=[];return}
  const ahead=target>first,back=target<first;
  if(!unlocked(z)&&((u<bx&&ahead)||(u>bx&&!ahead))){
   let a=got(z*6)?1:0;
   if(!a&&!got(z*6+1)&&z!==5&&dist(...m.gems[1])<dist(...m.gems[0]))a=1;
   const [gx,gy]=m.gems[a],part=status[first+a];
   const compass=gy<by?'北':'南';
   goal=compass+' · '+(z===4?'导流盘转向'+(a?'上':'右'):z===5?a?'把名签送往南园':'去北廊取名签':task[z]);
   goalX=gx;goalY=gy;
   if(z===1)goalX+=([-1,0,1].find((_,j)=>!(part&(1<<j)))||0)*30;
   if(z===2)goalX+=(tunes[a][part]-1)*30;
  }else if(back||target>first+1){
   goalX=back?2:W-2;goalY=entries[back?z:z+1];goal='前往'+areas[z+(back?-1:1)]+' · 寻找 '+names[target];
  }else{
   [goalX,goalY]=m.posts[target-first];
   goal=house()?'向右出门 · 寻找 '+names[0]:'寻找 '+names[target];
  }
  const key=[z,goalX,goalY,+unlocked(z)].join(':');
  if(memo!==key){memo=key;grid=field(z,goalX,goalY,unlocked(z)?0:bx)}
  marks=[];
  if(!grid)return;
  let id=sliceAt(u,y),done=0;
  for(let n=0;n<17&&grid[id]>0;n++){
   let next=id,choice=Infinity;
   for(const off of [-1,1,-cols,cols]){
    const j=id+off;
    if((grid[j]??-1)<0||grid[j]>=grid[id]||abs(id%cols-j%cols)>1)continue;
    const v=hypot((j%cols+.5)*S-goalX,(floor(j/cols)+.5)*S-goalY);
    if(v<choice){next=j;choice=v}
   }
   if(next===id)break;
   id=next;
   if(++done%3===0)marks.push([z*W+id%cols*S+2,floor(id/cols)*S+2]);
  }
 }
 function warp(i,station=false){
  indoor?.close();
  idx=cap(Math.trunc(i)||0,0,11);z=floor(idx/2);
  const [px,py]=maps[z].posts[idx%2];
  x=z*W+px-27;y=py+15;
  if(idx===0&&!station&&!votes()[0]){x=204;y=467}
  cx=x;cy=y;facing='down';speed=dx=dy=dash=cool=foot=0;
  flair=[];echo=[];memo='';ticker='';wasHouse=house();
  closest();guide();
 }
 // Version 1: pose + clock, 12 puzzle counters, 12 last pressed pads,
 // interior pose + two room bitsets. Gems and story belong to the outer save.
 const blankRoom=[-1,0,0,0,0,0],limits=[3,3,7,7,3,3,0,0,2,1,0,0];
 function snapshot(){
  return [1,idx,x,y,faces.indexOf(facing),time,...status,...entered,...(indoor?.snapshot()||blankRoom)];
 }
 function restore(data){
  const station=Number.isInteger(save.at)&&save.at>=0&&save.at<12?save.at:0;
  const fallback=()=>{
   status.fill(0);entered.fill(-1);time=0;indoor?.restore(blankRoom);
   warp(station);return false;
  };
  if(!Array.isArray(data)||data.length!==36||data[0]!==1)return fallback();
  for(let i=0;i<36;i++)if(!Number.isFinite(data[i]))return fallback();
  const [,at,a,b,d,t]=data;
  if(at!==station||!Number.isInteger(d)||d<0||d>3||t<0||t>1e9||!allowed(a,b))return fallback();
  const k=floor(a/W),u=a-k*W,side=+(u>maps[k].bridge[0]);
  if(2*k+side!==at||(side&&!unlocked(k)&&!votes()[at]))return fallback();
  for(let i=0;i<12;i++){
   const n=data[6+i],p=data[18+i],maxCount=limits[i];
   if(!Number.isInteger(n)||n<0||n>maxCount||
      (maxCount&&n===maxCount&&!got(6*(i>>1)+(i%2)))||
      !Number.isInteger(p)||p< -1||p>(i>=2&&i<6?2:-1))return fallback();
  }
  const [px,py]=maps[k].posts[side];
  const check=field(k,px,py,unlocked(k)?0:maps[k].bridge[0]);
  if(!check||check[sliceAt(u,b)]<0)return fallback();
  const entry=indoor?.door(k,(sx,sy)=>hypot(u-sx,b-sy));
  if(indoor?!indoor.restore(data.slice(30),entry):!blankRoom.every((n,i)=>n===data[30+i]))return fallback();
  for(let i=0;i<12;i++){status[i]=data[6+i];entered[i]=data[18+i]}
  idx=at;z=k;x=cx=a;y=cy=b;facing=faces[d];time=t;wasHouse=house();
  speed=dx=dy=dash=cool=foot=0;flair=[];echo=[];memo='';ticker='';
  closest();guide();return true;
 }
 function tick(dt,held,pressed){
  time+=dt;dash-=dt;cool-=dt;
  let a=+!!held.right- +!!held.left,b=+!!held.down- +!!held.up;
  if(a)facing=a>0?'right':'left';else if(b)facing=b>0?'down':'up';
  const len=hypot(a,b);
  if(pressed.dash&&cool<=0){
   play('dash');dash=.146;cool=.49;
   ax=len?a/len:facing==='right'?1:facing==='left'?-1:0;
   ay=len?b/len:facing==='down'?1:facing==='up'?-1:0;
  }
  const pace=(house()?86:115)/(len||1);
  dx=dash>0?ax*260:a*pace;dy=dash>0?ay*260:b*pace;
  const ox=x,oy=y;
  if(allowed(x+dx*dt,y))x+=dx*dt;
  if(allowed(x,y+dy*dt))y+=dy*dt;
  speed=hypot(ox-x,oy-y);foot+=speed;
  if(foot>19){foot-=19;if(dash<=0)play('step',z%4)}
  if(dash>0&&!config.reduced&&(!echo.length||hypot(x-echo[0].x,y-echo[0].y)>5))echo.unshift({x,y,l:.14,dir:facing});
  if(wasHouse!==house()){play(wasHouse?'door':'shut');wasHouse=house()}
  z=floor(x/W);
  const m=maps[z],side=local()>m.bridge[0]?1:0;
  const next=z*2+side;
  if(next!==idx){idx=next;arrive?.(idx)}
  for(let i=0;i<6;i++){
   const id=z*6+i;if(got(id))continue;
   const [px,py]=m.gems[i];
   if(i<2){if(z===1||z===2)tread(i)}
   else if(dist(px,py)<16)award(id,px,py);
  }
  for(const p of flair){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=76*dt;p.l-=dt}
  for(const p of echo)p.l-=dt;
  flair=flair.filter(p=>p.l>0);echo=echo.filter(p=>p.l>0);
  cx+=(x+dx*.06-cx)*(1-Math.exp(-11*dt));cy+=(y+dy*.05-cy)*(1-Math.exp(-11*dt));
 }
 function update(dt,held={},pressed={}){
  let rest=cap(dt,0,.12);
  if(indoor?.name){while(rest>0&&indoor.name){const s=min(rest,1/90);indoor.move(s,held);rest-=s}closest();return}
  while(rest>0){const slice=min(1/90,rest);tick(slice,held,pressed);rest-=slice;pressed={}}
  closest();guide();
 }
 warp(save.at);


 function draw(g,w,h,stamp){
  if(indoor?.name)return indoor.draw(g,w,h,stamp);
  const t=config.reduced?0:stamp,s=w<h?1.18:1.57,vw=w/s,vh=h/s;
  const left=cap(round(cx-vw*.5),0,max(0,W*6-vw)),top=cap(round(cy-vh*(w<h?.46:.595)),0,max(0,H-vh));
  const visible=(a,b,m=72,n=140)=>a>=left-m&&a<=left+vw+m&&b>=top-12&&b<=top+vh+n;
  const black='#120e22',gold='#ffde60',mint='#70ffcc',white='#fff6db';
  const box=(a,b,width,height,color)=>{g.fillStyle=color;g.fillRect(round(a),round(b),round(width),round(height))};
  const glow=(a,b,r,color)=>{
   const grad=g.createRadialGradient(a,b,0,a,b,r);
   grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
   g.fillStyle=grad;g.fillRect(a-r,b-r,r*2,r*2);
  };
  const dot=(a,b,r,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(round(a),round(b),r,r*.4,0,0,2*PI);g.fill()};
  const pointer=(a,b,color)=>{
   const j=round(b+sin(t*3)*1.6);
   for(let i=0;i<5;i++){box(a-5+i,j+i,11-i*2,2,black);box(a-4+i,j+i,9-i*2,1,color)}
  };
  const flask=(a,b,id)=>{
   const py=b-10+round(sin(t*2.1+id)*2),col=['#ff995b','#61f3b9','#5edbf3','#fe91c3'][id%4];
   dot(a,b+2,6,'#0b0c2060');glow(a,py,15,col+'8c');
   box(a-3,py-9,7,7,black);box(a-2,py-7,5,6,white);
   box(a-3,py-8,7,2,'#bd7856');
   for(let j=0;j<8;j++){
    const r=3+min(3,j,7-j);box(a-r,py+j-3,r*2+1,1,black);
    if(j<7)box(a-r+1,py+j-3,r*2-1,1,j>1?col:white);
   }
   box(a-3,py,2,2,white);box(a+1,py+2,2,1,white);
   if(cos(3*t+id)>.11){box(a+7,py-7,1,5,white);box(a+5,py-5,5,1,white)}
  };
  const plate=(a,b,active)=>{
   const tile=active?mint:gold;
   dot(a,b+4,15,'#130f30aa');
   box(a-12,b-7,25,15,black);box(a-10,b-5,21,11,tile);box(a-8,b-4,17,8,active?'#24776e':'#93542d');
  };
  function mechanism(k,a,b,i){
   const open=got(k*6+i),count=status[2*k+i],col=open?mint:gold;
   if(k===1||k===2){
    for(let j=0;j<3;j++){
     const px=a-30+j*30,done=open||(k===1?!!(count&(1<<j)):tunes[i].slice(0,count).includes(j));
     plate(px,b,done);
     if(k===1){
      if(done){box(px-4,b-4,9,8,mint);box(px-2,b-2,5,4,'#206063')}
      else for(let n=0;n<8;n++){box(px-4+n,b-4+n,2,1,white);box(px+3-n,b-4+n,2,1,white)}
     }else {
      drawItem(g,'echo',px,b+2,15,21);
      if(!open&&tunes[i][count]===j){pointer(px,b-29,gold);glow(px,b-8,20,'#ffe159a8')}
     }
    }
    return;
   }
   plate(a,b,open);
   if(k===0)drawItem(g,'stump',open?a:a-24+count*8,b+4,23,23);
   else if(k===3){
    drawItem(g,'valve',a,b-1,16,42);
    if(!open){
     box(a-24,b-48,49,9,black);box(a-22,b-46,45,5,'#c4364c');box(a-8,b-46,17,5,'#33db91');
     box(a-1+round((meter(i)-.5)*44),b-49,3,10,white);
    }
   }else if(k===4){
    box(a-12,b-28,25,25,black);box(a-10,b-26,21,21,'#205583');
    g.save();g.translate(a,b-16);g.rotate((open?(i?1:2):count)*PI*.5);
    box(-5,-1,12,3,col);
    for(let j=0;j<6;j++){box(-7+j,-j,3,2,col);box(-7+j,j,3,2,col)}
    g.restore();
   }else if(k===5){
    if(i)drawItem(g,'flowers',a,b,44,27);
    box(a-6,b-22,13,19,black);box(a-5,b-21,11,17,open?mint:white);
    for(let j=0;j<3;j++)box(a-3,b-17+4*j,7,1,black);
   }
   if(!open)pointer(a,b-(k===3?58:k===4?38:31),gold);
  }


  g.save();g.imageSmoothingEnabled=false;
  box(0,0,w,h,'#0f081b');g.scale(s,s);g.translate(-left,-top);
  const queue=[],first=floor(left/W),last=min(5,floor((left+vw)/W));
  for(let k=first;k<=last;k++){
   const off=k*W;
   if(floors[k].naturalWidth)g.drawImage(floors[k],off,0);
  }
  for(let k=first;k<=last;k++){
   const off=k*W,m=maps[k];
   for(const [px,b,key]of m.fx){
    const a=px+off;if(!visible(a,b))continue;
    if(key==='fire'){
     glow(a,b-3,59,'#ff963aad');
     for(let j=0;j<9;j++){
      const d=round(4+6*(1+sin(t*6+j*5)));
      box(a-11+j*2.5,b+6-d,3,d,j%2?'#ff562c':'#ffa431');
      box(a-11+j*2.5,b+6-floor(d*.55),3,floor(d*.55),'#ffea76');
     }
    }else if(key==='spray'){
     for(let j=0;j<21;j++){
      const r=2+round(4*(1+sin(j*3.3)));
      box(a-20+2*j,b-68+r,2,68-r,['#23adcf','#41c5e0','#1a7dae','#2e83c7'][j%4]);
      box(a-20+2*j,b-55+(j*17+t*36)%46,2,6,'#a2f6f9');
     }
     for(let j=0;j<9;j++)dot(a-19+j*5,b+sin(t*5+j)*2,5,j%2?'#a0f2fc':'#43eaff');
     glow(a,b,47,'#37e2fa54');
    }else if(key==='steam'){
     for(let j=0;j<7;j++){
      const d=(t*.5+j/7)%1;
      g.globalAlpha=(1-d)*.6;
      dot(a+sin(d*8)*6,b-32*d,4+9*d,'#ffd8b9');
     }
     g.globalAlpha=1;
    }else if(key==='meter')glow(a,b,27,'#49ed9688');
    else if(key==='shards')glow(a,b,72,'#ffe07d77');
   }
   for(const [key,px,b,width,height] of m.items){
    const a=px+off;
    if(visible(a,b,width,height))queue.push({a,b,key,width,height});
   }
   if(k===0&&!votes()[3])queue.push({a:256,b:449,npc:3,host:true});
   for(const [j,[px,b]]of m.posts.entries()){
    const a=off+px,id=k*2+j;
    if(!visible(a,b))continue;
    if(votes()[id]===2){
     dot(a,b,15,'#15122580');
     for(let f=0;f<11;f++)box(a+13*sin(f*5.9),b-4+cos(f*2.5)*4,2,2,'#bdb8ba');

    }else queue.push({a,b,npc:id});
   }
   for(const [i,[px,b]]of m.gems.entries()){
    const a=off+px;
    if(!visible(a,b))continue;
    if(i<2)mechanism(k,a,b,i);
    else if(!got(k*6+i))flask(a,b,k*6+i);
   }
   const [bx,by]=m.bridge,px=off+bx;
   if(!unlocked(k)&&visible(px,by)){
    for(let v=-24;v<=24;v+=12){
     box(px-5,by+v-14,11,19,black);box(px-3,by+v-13,7,16,'#83374c');
     box(px-2,by+v-13,5,4,'#ff866b');
    }
    for(let j=0;j<2;j++){
     box(px-10+j*12,by-47,10,10,black);
     box(px-8+j*12,by-45,6,6,got(k*6+j)?mint:'#ff5167');
    }
   }
   for(const [px,b,label,,id]of words[k]){
    if(id===3&&votes()[3])continue;
    if(visible(px+off,b)&&hypot(px+off-x,b-y)<70){
     const a=px+off;
     const on=prompt===label;
     const yy=round(b-(id===3?49:19)+sin(t*3)*2);
     const col=on?white:gold;
     box(a-2,yy-4,5,9,black);box(a-4,yy-2,9,5,black);
     box(a-1,yy-3,3,7,col);box(a-3,yy-1,7,3,col);
    }
   }
  }
  if((near<0||votes()[near])&&!action&&marks.length>1){
   for(let j=1;j<marks.length;j++){
    const [a,b]=marks[j];
    g.globalAlpha=.74+.22*sin(t*5-j);
    box(a-2,b-2,5,5,black);box(a-1,b-1,3,3,gold);
   }
   g.globalAlpha=1;
   const [u,v]=marks.at(-1),[a,b]=marks.at(-2);
   g.save();g.translate(u,v);g.rotate(atan2(v-b,u-a));
   for(let j=0;j<6;j++){box(4-j,-j-1,4,j*2+3,black);box(5-j,-j,2,j*2+1,gold)}
   g.restore();
  }


  queue.push({a:x,b:y,player:true});
  indoor?.marks(queue,z);
  queue.sort((a,b)=>a.b-b.b);
  for(const node of queue){
   const {a,b,key,width,height,npc}=node;
   if(node.door){indoor.drawDoor(g,a,b,node.gate);continue}
   if(node.player){
    for(const e of echo){g.globalAlpha=e.l*2.5;Walker.draw(g,e.x,e.y,1,e.dir,'run',t)}
    g.globalAlpha=1;dot(x,y,10,'#100a2759');Walker.draw(g,x,y,1,facing,speed>.001?'run':'idle',stamp);
   }else if(npc!==undefined){
    dot(a,b,11,'#100a2759');Walker.npc(g,a,b,npc,t,actors[npc]);
    if(!node.host&&npc!==12&&!votes()[npc])pointer(a,b-actors[npc]-10,gold);
   }else{
    if(abs(a-x)<width*.5+7&&y<b&&y>b-height)g.globalAlpha=.39;
    drawItem(g,key,a,b,width,height);g.globalAlpha=1;
    if(key==='snowy'||key==='inn'||key==='pub')glow(a,b-25,34,'#ffba5852');
   }
  }
  for(const p of flair){
   g.globalAlpha=min(1,p.l*4);box(p.x,p.y,2,2,p.color);
  }
  g.globalAlpha=1;
  if(!config.reduced&&z>0&&z<4){
   for(let i=0;i<44;i++){
    const a=left+((i*43.82+sin(t+i)*7+vw)%vw);
    const b=top+((i*37.1+(z===1?21:-9)*t%vh+vh)%vh);
    g.globalAlpha=.24+.33*(1+sin(t*2+i));
    box(a,b,z===1?2:1,z===2?3:2,['','#fff','#90faff','#ffcf45'][z]);
   }
   g.globalAlpha=1;
  }
  g.restore();
  if(ticker&&time<until){
   g.save();g.font='bold 12px "Microsoft YaHei",sans-serif';g.textAlign='center';
   const width=g.measureText(ticker).width+22;
   const py=round((y-top)*s)-85;
   box(w/2-width/2,py-16,width,23,'#060517eb');g.fillStyle=gold;g.fillText(ticker,w/2,py);g.restore();
  }
 }
 return {update,draw,warp,interact,snapshot,restore,toHall,get atJudgment(){return !!indoor?.atJudgment},ready:loaded,get near(){return near},get index(){return idx},
  get inStudy(){return false},get roomName(){return indoor?.name||''},get prompt(){return indoor?.name?indoor.prompt:prompt},get objective(){return indoor?.name?indoor.goal:goal},
  get progress(){return cap((x-204)/(W*5+1446),0,1)},
  get music(){return house()?'home':z===1&&local()>1090?'town':z===2&&local()>1300&&y<405?'lab':['ruins','snow','waterfall','hotland','core','castle'][z]}
 };
};
})();

