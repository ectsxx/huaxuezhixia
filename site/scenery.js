window.Scenery=(()=>{
 const {ctxFor,rng,pen,sky,skyline,clocktower,bridge,rock,flora,wire,crystal,palettes}=City;
 const {PI,cos,sin,round,floor,abs,max,min}=Math;
 function title(){
  const g=document.getElementById('logo').getContext('2d'),ink=ctxFor(136,44),{r,l}=pen(ink);
  const c='#fff';
  function stroke(x,y,d){let a=x,b=y;for(let i=0;i<d.length;i+=2){l(a,b,d[i],d[i+1],c,3);a=d[i];b=d[i+1]}}
  function rect(x,y,w,h){r(x,y,w,h,c)}
  // 化
  stroke(14,7,[10,15,5,20]);rect(10,16,4,16);
  rect(20,7,4,22);stroke(29,12,[25,16,18,20]);stroke(20,27,[22,29,29,29,30,25]);
  // 学
  stroke(40,5,[42,8]);stroke(48,4,[49,8]);stroke(59,5,[56,9]);rect(37,12,28,3);rect(37,14,3,5);rect(62,14,3,5);
  stroke(44,18,[55,18,50,22,50,30,46,30]);rect(37,24,28,3);
  // 之
  stroke(79,6,[83,9]);rect(71,13,20,3);stroke(89,13,[83,19,75,25]);
  stroke(69,29,[74,24,80,28,85,29,95,29]);rect(85,28,13,3);
  // 下
  rect(102,8,27,4);rect(113,11,4,21);stroke(118,16,[122,18,127,23]);
  for(let y=5;y>=0;y--){
   g.save();g.filter='none';const m=ctxFor(136,44);
   m.drawImage(ink.canvas,0,0);m.globalCompositeOperation='source-in';m.fillStyle=['#fff5ce','#ffdc7f','#ffb33f','#df7335','#87344a','#291e40'][y];
   m.fillRect(0,0,136,44);
   if(y===5){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)g.drawImage(m.canvas,i,j+2)}
   g.drawImage(m.canvas,0,y);g.restore()
  }
  g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#fffbec';g.fillRect(0,0,36,18);g.fillRect(66,0,69,18);g.restore();
  const {star}=pen(g);star(34,8,2,'#ffde76');star(101,26,2,'#fff2a1');star(93,5,1,'#ffee83');
 }
 const far=new Map();
 function getLayer(key,create){if(!far.has(key)){if(far.size>15)far.clear();far.set(key,create())}return far.get(key)}
 function clear(){far.clear()}
 function dust(g,w,h,t,amt,drift=0){
  const {r,star}=pen(g),rand=rng(521);
  for(let i=0;i<amt;i++){let x=(rand()*w+sin(t*.7+i)*8+t*(1+rand()*2)-drift%w+w)%w,y=(rand()*h-t*(2+rand()*5)%h+h)%h;g.globalAlpha=.5+sin(i*4+t*(1+i%3)*.65)*.45;
   const c=i%4?'#fff5ae':'#93ffff';if(i%14===0)star(x,y,1,c);else r(x,y,1+i%2,1+i%2,c)}
  g.globalAlpha=1
 }
 let zones=null;
 function menu(g,w,h,t,gate=false,platform=0,red=false){
  const ph=w/h<1.15,front=gate&&ph,wide=gate&&innerHeight<=520&&!ph;
  const py=round(h*(front?(platform||.46):ph?.616:wide?.845:.765));
  const px=round(w*(front?.52:ph?.58:wide?.27:.742)),rad=round(min(w*.207,h*(front?.097:.178))),mx=round(w*(front?.48:ph?.56:wide?.28:.727)),my=round(front?py-rad*.86:h*(ph?.418:.343));
  const bg=getLayer('menu'+gate+':'+py+':'+w+':'+h,()=>{
   let b=ctxFor(w,h),{r,l,disk,ring,glow,star}=pen(b);
   b.drawImage(sky(w,h,0,mx,my,rad),0,0);
   b.drawImage(skyline(w,h,0,0,true),0,0);
   const shift=ph?h*.09:0;
   clocktower(b,round(w*(ph?.9:.925)),h*.817-shift,ph?.96:1.28,0);
   clocktower(b,round(w*(ph?.2:.53)),h*.872-shift,.76,0);
   b.drawImage(skyline(w,h,0,1,true),0,0);
   const k=ph?35:61,x=px-k,wd=w-x;
   wire(b,x+6,py-24,w,py-82,43);
   bridge(b,x+6,py+4,wd);
   rock(b,x,py,wd,h-py,76);
   let rand=rng(646);
   // interlocking ledge, cables and illuminated windows under platform
   for(let j=0;j<wd;j+=36){
    r(x+j+3,py+22,30,85,'#080d23');r(x+j+3,py+21,30,2,'#192343');
    r(x+j+5,py+26,26,52,'#0d1531');r(x+j+5,py+26,25,1,'#21375a');
    for(let i=0;i<3;i++){r(x+j+9+i*6,py+32,4,19,'#060e1f');if(rand()>.51)r(x+j+10+i*6,py+33,2,16,'#ffb95d')}
    l(x+j+4,py+21,x+j+16,py+31,'#22355d',2);l(x+j+32,py+21,x+j+20,py+31,'#22355d',2)
   }
   for(let j=0;j<wd;j+=8){
    let h0=rand()**2*52;
    for(let i=0;i<h0;i+=2){r(x+j+sin(i*.18)*2,py+11+i,1,3,'#0d4c58');r(x+j+sin(i*.18)*2+(i%4?1:-2),py+11+i,3,2,i<8?'#329280':'#104154')}
   }
   crystal(b,x+6,py,19);crystal(b,x+13,py,10);
   flora(b,x,py-2,14,0,34);flora(b,px+25,py-1,wd*.5,0,25,true);
   // basalt overhang, trailing leaves
   for(let xx=0;xx<w;xx+=3){
    const fac=Math.pow(abs(xx/w-.53)*1.8,5);
    const len=round((.005+fac*.22)*h*(.56+.54*rand()));
    r(xx,0,4,len,'#070d26');if(len>6&&rand()>.42)for(let y=len;y<len+rand()*38;y+=3){
     r(xx,y,1,4,'#0d1b3b');r(xx+(y%2?1:-3),y,3,2,'#12294a')
    }
   }
   if(!ph){wire(b,0,9,w*.25,-32,37);wire(b,w*.82,-10,w,18,19)}
   for(let xx=0;xx<w;xx+=5){
    let high=7+32*Math.pow((xx-w*.52)/w*2,2)+rand()*13;r(xx,h-high,6,high,'#080c24')
   }
   for(let i=0;i<15;i++){let xx=rand()*w;flora(b,xx,h-12,16,0,100+i,true)}
   let shade=b.createLinearGradient(0,0,ph?0:w*.63,ph?h:h*.25);shade.addColorStop(0,'#050a23a5');shade.addColorStop(.55,ph?'#09112c00':'#0a0c308c');shade.addColorStop(1,ph?'#070b24db':'#070a2800');b.fillStyle=shade;b.fillRect(0,0,w,h);
   return b.canvas
  });
  g.drawImage(bg,0,0);const {glow,star,l,disk,r}=pen(g);
  for(let i=0;i<3;i++){let f=(t*.13+i*.33)%1,ox=w*(.58+i*.2),oy=h*.07;
    if(f<.25){g.globalAlpha=sin(f*4*PI);let x=ox-f*530,y=oy+f*214;for(let j=0;j<20;j++){g.globalAlpha=sin(f*4*PI)*(1-j/20);r(x+j*1.6,y-j*.65,2,1,'#fff5b4')}star(x,y,1,'#fffde0');g.globalAlpha=1}
  }
  dust(g,w,h,t,ph?46:75);
  const a=front?Math.min(1.95,h*.003):wide?1.78:ph?1.95:2.33;
  glow(px,py-29,52,'#ffb95d70');disk(px,py,22,3,'#050725ae');
  Walker.npc(g,px+(ph?46:65),py,3,t,ph?63:88);
  Walker.draw(g,px,py,a,'down','idle',t);
  const ts=ph?.96:1.28,tx=w*(ph?.90:.925),ty=h*(ph?.727:.817);
  zones={person:[px-12*a,py-32*a,24*a,33*a],tower:[tx-ts*26,ty-182*ts,52*ts,180*ts]};
  if(red&&!gate){
   for(const dx of [-4,1]){
    const ex=round(px-12*a)+round((dx+12)*round(24*a)/24),ey=round(py-32*a)+round(10*round(32*a)/32);
    glow(ex,ey+a*1.5,7,'#ff00106e');r(ex,ey,round(a),round(3*a),'#ff112a');r(ex,ey+1,1,2,'#ffb199');
   }
   glow(tx,ty-178*ts,10,'#ff2d4270');
  }
  const fx=px-(ph?30:42)+cos(t*1.3)*5,fy=py-52+sin(t*2.7)*5;
  glow(fx,fy,17,'#ffca536a');star(fx,fy,3,'#fff9aa');
  for(let i=0;i<3;i++){let f=(t*.2+i/3)%1;g.globalAlpha=1-f;star(fx-8-f*18,fy+8*f,1,'#ffcf6a')}g.globalAlpha=1
 }
 function fall(g,w,h,time,reduced){
  const wide=w/h>1.14,x=round(w*(wide?.25:.5)),y=round(h*(wide?.45:.23)),t=reduced?time*.18:time;
  const {r,star,glow}=pen(g),rand=rng(101);
  r(0,0,w,h,'#03020a');
  glow(x,y,h*.62,'#261a5999');
  for(let layer=0;layer<3;layer++){
   const shift=t*[18,53,110][layer];
   for(const dir of [-1,1])for(let i=0;i<24;i++){
    const scroll=(i*40+shift)%960, yy=round(h-scroll);
    const edge=round(min(w*.39,h*.55)*(1-.23*layer)*(.5+rand()*.5));
    const tint=['#16112c','#201542','#32255c'][layer];
    r(dir===-1?0:w-edge,yy,edge,41,tint);
    for(let j=0;j<5;j++){
     const a=round(rand()*edge),b=rand()*27+3;
     r(dir===-1?a:w-a-4,yy+rand()*15,3+rand()*3,b,'#09091e');
    }
    if(rand()>.7)crystal(g,dir===-1?edge:w-edge,yy+24,8+rand()*14,2);
   }
  }
  for(let i=0;i<95;i++){
   const xx=rand()*w,rate=rand(),yy=(rand()*h-t*(15+rate*140)%h+h)%h;
   if(i%6===0)star(xx,yy,1,'#bcabff');
   else r(xx,yy,1,1+rate*8,rate>.7?'#b2beff':'#584c9d');
  }
  const a=sin(t*1.6),b=cos(t*1.1);
  g.save();g.translate(round(x+a*7),round(y+b*11));
  glow(0,0,57,'#e5b36040');g.rotate(-.24+a*.19);
  const scale=min(2.85,h/(wide?145:225));
  Walker.draw(g,0,round(14*scale),scale,'down','idle',t);
  g.restore();
  for(let i=0;i<6;i++){
   const f=(t*.16+i/6)%1,dx=x+cos(i*3+f*4)*(40+12*rand()),dy=y+85-f*186;
   g.save();g.translate(round(dx),round(dy));g.rotate(f*3);r(0,0,5,2,'#e7b946');r(2,2,2,1,'#ffe59c');g.restore();
  }
 }
 return {title,menu,clear,dust,getLayer,fall,get zones(){return zones}};})();
