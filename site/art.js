/* 元素回响 · 标题画面的像素远景。 */
window.City = (() => {
const TAU=Math.PI*2,pi=Math.PI, fl=Math.floor, round=Math.round;
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function ctxFor(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return g}
function pen(g){
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))},
 l=(x,y,u,v,c,k=1)=>{let n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,k,k,c)},
 disk=(x,y,a,b,c)=>{a=Math.max(1,a);b=Math.max(1,round(b));for(let j=-b;j<=b;j++){let v=round(a*Math.sqrt(1-j*j/(b*b)));r(x-v,y+j,2*v+1,1,c)}},
 ring=(x,y,a,b,c,rot=0,start=0,end=TAU)=>{const cs=Math.cos(rot),sn=Math.sin(rot);for(let t=start;t<end;t+=.61/Math.max(a,b)){const X=a*Math.cos(t),Y=b*Math.sin(t);r(x+X*cs-Y*sn,y+Y*cs+X*sn,1,1,c)}},
 glow=(x,y,a,c)=>{const d=g.createRadialGradient(x,y,0,x,y,a);d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=d;g.fillRect(x-a,y-a,2*a,2*a)},
 star=(x,y,s,c)=>{r(x-s,y,2*s+1,1,c);r(x,y-s-1,1,2*s+3,c);if(s>2)r(x-1,y-1,3,3,c)};
 return {r,l,disk,ring,glow,star}
}
const palettes=[
 ['#080e2b','#19215b','#3155a3','#55c1d0','#ffcc92','#141c46','#0a102d','#88fff3','#faaf52'],
 ['#080d29','#08264c','#105578','#29adab','#c2eeae','#0a2b47','#071329','#79ffff','#ffd080'],
 ['#160e38','#351e60','#723e94','#ea777f','#ffca7e','#2f1e53','#170e2f','#f899c6','#ffd073']
];
function sky(w,h,z,mx,my,rad){
 let p=palettes[z],g=ctxFor(w,h),{r,l,disk,ring,glow,star}=pen(g),rand=rng(14+z),gr=g.createLinearGradient(0,0,0,h*.84);
 [0,.28,.54,.79,1].forEach((t,i)=>gr.addColorStop(t,p[i]));g.fillStyle=gr;g.fillRect(0,0,w,h);
 // diffuse bands of stardust
 glow(mx,my,rad*3.4,p[7]+'43');
 for(let i=0;i<w*1.9;i++){
   let x=rand()*w,y=rand()*h*.69;
   if(i<w*.88)y=h*(.55-.48*x/w)+h*(rand()+rand()-1)*.14;
   r(x,y,1,1,['#96bafc67','#ffffff78','#9baffc99','#bff8ffb0','#96bafc3d'][i%5]);
   if(i%34===0){glow(x,y,6,'#befdff80');star(x,y,i%3+1,i%4?'#b8ffff':'#ffd78a')}
 }
 // ray curtains
 for(let x=0;x<w;x++){
  let y=h*(.38+.065*Math.sin(x*.014)+.009*Math.sin(x*.055)-.18*x/w);
  let a=(.33+.21*Math.sin(x*.036)+rand()*.07);
  g.globalAlpha=a;let d=g.createLinearGradient(x,y-h*.28,x,y);d.addColorStop(0,p[7]+'00');d.addColorStop(.8,p[7]+'42');d.addColorStop(1,p[7]+'03');g.fillStyle=d;g.fillRect(x,fl(y-h*.28),1,fl(h*.28));
 }g.globalAlpha=1;
 // celestial lamp, engraved rings
 glow(mx,my,rad*1.9,p[7]+'91');glow(mx,my,rad*1.27,'#fff6bd90');
 disk(mx,my,rad,rad,'#fffae2');
 for(let j=0;j<rad*1.8;j++){let x=rand()*rad*1.72-rad*.86,y=rand()*rad*1.74-rad*.87;if(x*x+y*y<(rad-5)**2)disk(mx+x,my+y,rand()*rad*.13,rand()*rad*.072,'#ffc98029')}
 disk(mx-rad*.1,my-rad*.13,rad*.86,rad*.83,'#fffde584');
 ring(mx,my,rad+4,rad+4,'#fffddd80');ring(mx,my,rad+10,rad+10,'#fffdd546');
 for (let i=0;i<48;i++){let a=TAU*i/48,dx=Math.cos(a),dy=Math.sin(a),s=i%6===0?8:i%2?1:3;l(mx+dx*(rad+9),my+dy*(rad+9),mx+dx*(rad+9+s),my+dy*(rad+9+s),'#fffacf98')}
 ring(mx,my,rad*1.64,rad*.49,'#ffedab9c',-.49);
 ring(mx,my,rad*1.64,rad*.5,'#ffedab8c',-.49,0,pi);
 star(mx+rad*1.36,my-rad*.83,4,'#fff6ac');star(mx-rad*1.4,my+rad*.8,3,'#fff3b4');
 // stratified pixel clouds
 for(let j=0;j<25;j++){
  const x=fl(rand()*w),y=fl(h*(.34+rand()*.44)),span=15+rand()*53;
  if(Math.abs(x-mx)<rad*1.1&&y<my+rad*.58)continue;
  const col=y<h*.53?'#7ecbf042':'#bbfaff47';
  for(let n=0;n<11;n++){let dx=(rand()-.5)*span*2,a=fl((1-Math.abs(dx)/span)*span*.15*rand()+1);disk(x+dx,y-a,rand()*13+4,a,col);r(x+dx-12,y+2,rand()*42,1,col)}
  r(x-span,y,span*2,1,'#fcfff975')
 }
 return g.canvas
}
function skyline(w,h,z,depth,lit){
 let p=palettes[z],g=ctxFor(w,h),{r,l,disk,ring,glow}=pen(g),rand=rng(333+depth*47+z);
 const deep=depth===0,ink=deep?p[5]:p[6],edge=deep?p[2]:p[5],hl=deep?p[3]+'aa':p[7]+'8c',gold=p[8],shadow='#080e27';
 // layered cliff spine
 if(deep){
   for(let j=0;j<3;j++){
    let y0=.56+j*.085;
    for(let x=0;x<w;x+=2){
     const y=h*(y0+.05*Math.sin((x+j*150)/70)+.028*Math.cos(x/27+j)+Math.sin(x/11)*.012+.022*rand());
     r(x,y,2,h,[p[2]+'78',p[2]+'9a',p[5]+'90'][j]);
    }
   }
 }
 function building(x,y,b,type){
  let cx=x+fl(b/2);
  r(x,y,b,h,ink);r(x,y,b,2,edge);r(x+1,y+1,2,h,edge);r(x+fl(b*.7),y+3,b*.25,h,shadow+'4a');
  if(type===0){
   const a=fl(b*.72);for(let j=0;j<a;j++){let t=fl((b/2+2)*(j/a)**1.48);r(cx-t,y-a+j,2*t+1,1,ink);r(cx-t,y-a+j,1,1,edge)}
   r(cx,y-a-8,1,12,ink);r(cx,y-a-8,1,2,lit?gold:hl)
  }else if(type===1){disk(cx,y,b*.48,b*.5,ink);ring(cx,y,b*.48,b*.5,edge,0,pi,TAU);r(cx-1,y-b*.69,3,5,ink);r(cx,y-b*.95,1,b*.6,ink)}
  else{r(x+2,y-5,b*.35,5,ink);r(x+b-6,y-8,4,8,ink);r(x+b-7,y-9,6,2,ink)}
  r(x-1,y+1,b+3,2,ink);r(x-1,y,b+3,1,edge);
  const win=b>20?3:2;
  for(let sy=y+5;sy<h;sy+=win+5){if(sy%3===0)r(x-1,sy-2,b+2,1,edge);for(let sx=x+4;sx<x+b-2;sx+=win+3){
    let u=rand();r(sx,sy,win,win+1,u<(lit?.49:.12)?(u<.07?'#ffe6a3':gold+'bc'):u<.68?edge:shadow);
    if(u<.04&&!deep)glow(sx,sy,6,'#ffb15575')
  }}
 }
 for(let x=0;x<w;){let b=fl((deep?6:11)+rand()*(deep?16:23)),y=fl(h*((deep?.68:.82)+Math.sin(x/53)*.04-rand()*(deep?.095:.15)));building(x,y,b,fl(rand()*3));x+=b+fl(rand()*5)-2}
 if(!deep){
  const dy=fl(h*.78);
  for(let x=0;x<w;x+=55){
    r(x,dy,55,5,ink);r(x,dy,55,1,hl);
    for(let i=0;i<55;i++){let dh=26-Math.sqrt(Math.max(0,26**2-(i-27)**2));r(x+i,dy+4,1,dh+4,ink);r(x+i,dy+dh+6,1,1,edge)}
    r(x-4,dy+4,10,h,ink);r(x-3,dy+7,2,h,edge);
    for(let a=1;a<55;a+=5)r(x+a,dy-4,1,5,ink);r(x,dy-5,55,1,ink);r(x+2,dy-15,1,13,ink);r(x+1,dy-15,3,4,gold);glow(x+2,dy-14,10,'#ffb3598f')
  }
 }
 return g.canvas
}
function clocktower(g,x,b,s,z,lit=true){
 g.save();g.translate(round(x),round(b));g.scale(s,s);
 let {r,l,disk,ring,glow,star}=pen(g),rand=rng(81),p=palettes[z],a='#090f2a',d='#14214a',e='#2e4771',f='#6ba1ac',br='#b06d43',li=lit?'#ffcd66':'#50769b',hot=lit?'#fff5b1':'#9ec3cd';
 const belt=(x,y,w)=>{r(x-1,y,w+2,5,a);r(x,y,w,1,f);r(x,y+1,w,1,br);r(x+2,y+4,w-4,1,e)};
 r(-22,-104,44,124,a);r(-18,-111,35,135,d);r(-16,-109,10,140,e);
 for(let i=0;i<6;i++) {let u=-19+7*i;r(u,-95,2,100,a);for(let j=-74;j<4;j+=13){r(u+3,j,3,8,a);if(rand()>.24){r(u+3,j,2,6,li);glow(u+4,j+3,5,li+'52')}}}
 belt(-23,-80,46);belt(-24,-120,48);belt(-22,-42,44);
 for(let i=0;i<37;i++){let wid=fl(3+22*(i/37)**1.65);r(-wid,-157+i,wid*2,1,a);r(-wid+1,-157+i,wid*.85,1,i%6?e:f);r(0,-157+i,1,1,br)}
 r(-1,-176,2,22,a);r(0,-179,1,22,li);disk(0,-163,3,3,br);star(0,-178,2,hot);
 for(let i of [-20,20]){r(i-2,-131,4,14,a);r(i,-139,1,20,f);r(i-1,-136,3,5,li)}
 for(let i=0;i<4;i++){let R=22-2*i;disk(0,-100,R,R,[a,br,a,li][i])}
 disk(0,-100,14,14,d);ring(0,-100,13,13,hot);
 for(let i=0;i<12;i++){let t=i*pi/6;r(11*Math.sin(t),-100+11*Math.cos(t),1,i%3?1:2,li)}
 l(0,-100,-5,-106,hot,2);l(0,-100,9,-106,hot);disk(0,-100,2,2,li);
 if(lit){glow(0,-100,35,'#ffa4524d');glow(0,-178,10,'#ffee799e')}
 g.restore()
}
function bridge(g,x,y,w,k=0){
 const {r,l}=pen(g),a='#080e26',b='#1c2b50',c='#43608a',d='#72b5c3';
 r(x,y,w,8,a);r(x,y+2,w,2,c);r(x,y,w,1,d);
 for(let i=0;i<w;i+=12){r(x+i,y,1,4,b);r(x+i+4,y+5,2,1,'#c68754');r(x+i,y-11,1,11,b);r(x+i+1,y-11,1,11,a)}
 r(x,y-12,w,2,a);r(x,y-12,w,1,c);
 for(let i=0;i<w-1;i+=32){let u=x+i;r(u,y+7,3,90,a);l(u,y+8,u+16,y+27,b,2);l(u+16,y+27,u+31,y+8,b,2);r(u,y+27,32,2,a)}
}
function rock(g,x,y,w,h,seed,z=0,moss=true){
 let {r,l,disk}=pen(g),rand=rng(seed),p=palettes[z],a='#070e27',b=p[5],c=['#25385e','#14405a','#432a56'][z],d=['#3c6484','#35748a','#815579'][z],e=['#5b978e','#40a9a7','#ba737e'][z];
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();r(x,y,w,h,a);
 for(let v=y+1,j=0;v<y+Math.min(h,94);v+=10,j++){
   for(let u=x-(j%2)*9;u<x+w;){let len=fl(rand()*11+10);r(u+1,v,len-1,9,j<2?c:b);r(u+2,v,len-3,1,j===0?e:d);r(u+2,v+2,1,5,d);r(u+2,v+8,len-3,1,a);if(rand()>.5)r(u+3,v+2,rand()*10,1,d);if(rand()*7<j)r(u,v,len,10,a+'a3');u+=len}
 }
 r(x,y,w,2,'#b3cfa9');r(x,y+2,w,2,d);r(x,y+7,w,2,a);r(x,y+8,w,1,'#b77a48');
 for(let u=x;u<x+w;u+=10){r(u,y,1,4,a);if(rand()<.38)r(u+3,y+1,4,1,'#fcdb8c')}
 if(moss)for(let u=x;u<x+w;u+=fl(rand()*8+2)){
  let n=rand()**3*37+3;
  for(let j=0;j<n;j+=2){
   let v=u+Math.sin(j*.24)*2;
   r(v,y+j+2,1,4,'#10243d');r(v+(j%4?-2:1),y+j+2,3,2,j<6?e:j<17?c:b)
  }
 }
 g.restore()
}
function flora(g,x,y,n,z,seed,large=false){
 const {r,l,disk,glow}=pen(g),rand=rng(seed),p=palettes[z],pal=[['#07102b','#10345a','#15626c','#32a18d','#85dec1'],['#081432','#0d3a53','#086475','#25b69d','#c5f6b3'],['#190f31','#402053','#9e4264','#e87574','#ffc875']][z];
 for(let i=0;i<n;i++){
 let u=x+rand()*n*1.6,v=y+rand()*4,a=fl((.25+rand()**2)*(large?24:11)),d=(rand()-.5)*a;
 l(u,v,u+d,v-a,pal[1]);for(let j=2;j<a;j+=3){let dx=u+d*j/a;
  let col=pal[fl(rand()*2+1+(j>a*.65?1:0))];l(dx,v-j,dx+(j%2?-1:1)*(rand()*4+1),v-j-3,col,2);r(dx-1,v-j,2,2,col)}
 if(rand()>.83){let c=rand()>.42?'#ffc062':pal[4];r(u+d-1,v-a-1,3,2,c);r(u+d,v-a-2,1,3,'#fff8bc');glow(u+d,v-a,6,c+'52')}
 }
}
function wire(g,x1,y1,x2,y2,sag,on=true){
 const {r,glow}=pen(g);for(let x=x1;x<x2;x++){
  const t=(x-x1)/(x2-x1),y=y1+(y2-y1)*t+4*t*(1-t)*sag;
  r(x,y,1,2,'#10142d');if(on&&(x-x1)%17===8){r(x,y+1,1,4,'#151736');r(x-1,y+4,3,4,'#ffa742');r(x,y+4,1,3,'#fff9a6');glow(x,y+6,10,'#ff892481')}
 }
}
function crystal(g,x,y,h,z=0){
 let {r,l,glow}=pen(g),p=palettes[z];let w=fl(h*.22);
 for(let i=0;i<h;i++){let s=fl(Math.min(1,i/(h*.35))*w),dx=(h-i)*.21;r(x-s+dx,y-h+i,2*s+1,1,p[2]);r(x-s+dx,y-h+i,s,1,p[3]);r(x-s+dx,y-h+i,1,1,p[7]);if(i<h*.35)r(x+dx,y-h+i,s+1,1,p[7])}
 glow(x,y-h*.7,h,p[7]+'63')
}
return {ctxFor,pen,rng,sky,skyline,clocktower,bridge,rock,flora,wire,crystal,palettes}
})();
