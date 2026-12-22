window.Judgment={
 lines:[
 '……怎么，站着不动就能等到我让路？',
 '第一刀就冲着脖子来的。省了自我介绍。',
 '你知道下一根骨头会从哪儿出来，对吧。',
 '别急着回答。你的脚已经说了。',
 '你跨过那座桥的时候，低头看过吗？',
 '桥下有一条红围巾。昨天还在他脖子上。',
 '他到最后，还以为你们在玩。',
 '我猜，他大概还给你留了一次机会。',
 '……可惜，我没他那么好的脾气。',
 '每次你回来，这个房间里的钟都会慢一秒。',
 '我试过把电池拆了。',
 '结果，慢的是我。',
 '等等。就一会儿。',
 '听着。把刀放下。走过来。……咱们到此为止，好吗？',
 '……嗯。我想也是。',
 '你本来可以一直待在雪镇的。',
 '我弟弟连你的那份盘子都买好了。',
 '……哈。你还真是一点都不累。',
 '这瓶子里装的是什么？只是水。我的手在抖。',
 '别盯着我。看好你脚下。',
 '窗外那只鸟，已经唱了同一句好多遍了。',
 '好了。让它把这首歌唱完吧。',
 '下一招之后……就轮不到你了。'
 ],
 // Append cues after the original score. Existing mid-turn saves store the
 // index of each live cue; introducing the second voice must not shift it.
 pressure({cycle,phase,cue,white,laser,ray,erupt,ready}){
   const hard=cycle>=2,last=cycle===3,half=Math.PI/2;
   const gate=(t,dir,mid,space)=>cue(t,'bone',out=>{
     const speed=158+cycle*9;
     for(let k=0;k<2;k++){
       const x=(dir>0?0:320)-dir*k*13;
       const options={vx:dir*speed,life:348/speed};
       ray(out,x,0,0,1,mid-space/2-k*6,white,'bone',options);
       ray(out,x,160,0,-1,160-mid-space/2-k*6,white,'bone',options);
     }
   },.6,dir>0?0:1);
   const pair=(t,x,wide=100)=>cue(t,'beam',out=>{
     laser(out,x,80,half,6,white,true);
     laser(out,x+wide,80,-half,6,white,true);
   },.7,2);
   const comb=(t,side,offset)=>cue(t,'bone',out=>{
     for(let x=offset;x<320;x+=84)erupt(out,x,side,2,hard?56:43);
   },.58,side>0?0:1);
   const arc=(t,dir,n)=>{for(let i=0;i<n;i++){
     const a=dir*(i-(n-1)*.5)*.33;
     cue(t+i*.21,'beam',out=>laser(out,160,80,a,6,white,true),.66,dir>0?0:1);
   }};
   switch(phase){
     case 0:
       ready('穿过上下骨墙的空隙 · 蓝骨静止','铝骨 · 交错闸门');
       gate(1.9,1,90,hard?78:94);gate(4.65,-1,65,hard?78:94);
       if(hard)pair(3.71,55,202);
       if(last){comb(2.85,-1,64);pair(6.75,110)}
       break;
     case 1:
       ready('留意重力反转 · 横移避开双炮','铁磁 · 两极分离');
       pair(2.93,64,184);pair(6.37,112);
       if(hard){comb(2.14,1,44);comb(4.92,-1,11)}
       if(last){pair(.92,84,138);gate(5.23,1,84,94)}
       break;
     case 2:
       ready('绕开扇形炮阵 · 不要停在中心','钨丝 · 扇形熔断');
       arc(2.93,1,hard?5:3);
       if(hard)arc(5.45,-1,4);
       break;
     case 3:
       ready('上下骨齿交替 · 看准空位跳跃','石墨 · 双层夹击');
       comb(2.35,-1,50);comb(5.48,1,14);
       if(hard){gate(1.65,-1,91,88);pair(6.35,71,178)}
       break;
     case 4:
       ready('先钻过骨墙 · 再避开交叉炮线','氧气 · 狭缝喷流');
       gate(1.58,1,62,72);gate(4.64,-1,103,76);
       if(hard){pair(2.73,82,156);pair(6.21,119,83)}
       break;
     case 5:
       ready('蓝色停 · 橙色动 · 注意上下骨齿','氖灯 · 错拍脉冲');
       comb(2.15,1,54);comb(5.56,-1,16);
       if(hard){pair(3.43,61,198);pair(6.93,84,152)}
       break;
     case 6:
       ready('两轮扇形扫射 · 从外侧绕行','氩弧 · 逆向回旋');
       arc(2.03,-1,hard?5:3);arc(5.23,1,hard?5:3);
       break;
   }
 },
 wheel({cue,white}){
   // 15° per beat, one turn in 2.8 s. At radius 48 a matching orbit needs
   // 108 px/s, below the soul's 139 px/s even without using dash.
   const n=24;
   for(let j=0;j<5*n;j++){
     const angle=j*Math.PI*2/n, c=Math.cos(angle),s=Math.sin(angle);
     const shot=6.5+2.8*j/n;
     cue(shot,'beam',out=>out.push({kind:'laser',wheel:true,cannon:true,
       x:160+106*c,y:80+106*s,dx:-c,dy:-s,r:9,reach:260,col:white,life:.58}),.7,j%2,true);
   }
 }
};
