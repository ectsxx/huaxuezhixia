/* Layered sprites from the supplied local character sheets. All pivots are in
   design pixels; a single transform fits the actor into the supplied arena. */
window.FinaleArt=(()=>{
  'use strict';
  const {sin,cos,PI,min,max,floor}=Math, tau=2*PI;
  const atlas=name=>{const i=new Image();i.src='finale-art/'+name+'.png';return i};
  const graft=atlas('graft'), prism=atlas('prism');
  function disc(g,x,y,r,c){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
  }
  function light(g,x,y,r,c,a){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
    g.save();g.globalAlpha*=a;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  function orbit(g,x,y,r,t,c,beat){
    g.save();g.translate(x,y);g.rotate(t*.43);
    g.lineWidth=max(.6,r*.042);
    for(let i=0;i<3;i++){
      g.rotate(PI/3);g.strokeStyle=c+'aa';g.beginPath();
      g.ellipse(0,0,r,.39*r,0,0,tau);g.stroke();
      const a=t*2.8+i*2.1;
      disc(g,cos(a)*r,sin(a)*r*.39,r*.105,'#fffefa');
    }
    disc(g,0,0,r*(.21+.08*beat),c);disc(g,-r*.04,-r*.05,r*.09,'#fff');
    g.restore();
  }
  function flowey(g,t,p,b,c){
    const pulse=sin(t*2.8),swing=sin(t*1.75),cycle=floor(t*7)%36;
    const arm=[0,1,2,3,4,3,2,1][floor(t*5+p)%8];
    const blit=(...args)=>g.drawImage(graft,...args);
    // Two trailing vines hinge at the shoulders. The lit leaves cover their joints.
    for(const side of [-1,1]){
      g.save();g.scale(-side,1);
      g.translate(-50,-27+side*swing*3);
      g.save();g.rotate(.23+.12*sin(t*2.1+side)-.09*b);
      blit(483,557,232,99,-164,-9,177,69);
      g.restore();
      g.save();g.rotate(.54+.12*sin(t*1.8+side)+.1*b);
      blit(483,557,232,99,-150,14,156,44);g.restore();
      g.scale(-1,1);
      blit(160,0,190,181,-34,-27,110,116);
      g.restore();
    }
    blit(355,0,297,149,-130,-57+3*swing,260,124);
    // A brass reaction chamber, with a live electron model below the CRT.
    g.save();g.translate(0,68+2*pulse);light(g,0,0,62,c,.5);
    for(const [r,k] of [[52,'#141318'],[49,'#778577'],[46,'#1c2728'],[40,'#ac894a'],[35,'#141921'],[30,'#101e23']])disc(g,0,0,r,k);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      disc(g,43*cos(a),43*sin(a),3,j%2?'#302328':c);
    }
    light(g,0,0,30,c,.53+.35*b);orbit(g,0,0,26,t,c,b);g.restore();
    for(const side of [-1,1]){
      g.save();g.scale(-side,1);g.translate(-112,-49+4*sin(t*2+side));
      g.rotate(-.06+.12*sin(t*1.8+side)+.11*b);
      blit(175*arm,186,172,276,-60,-9,108,171);
      g.restore();
      g.save();g.scale(side,1);g.translate(87,-4+4*cos(t*2.7+side));
      g.rotate(.32);blit((t+side*.15+1)%3.4<.13?699:655,0,42,107,-15,-43,30,76);
      g.restore();
    }
    g.save();g.translate(3*swing,-126+3*pulse-3*b);g.rotate(.024*sin(t*1.6));
    const screen=p>=6?'#ffac6b':p%2?'#d4ff77':'#e0ff78';
    g.fillStyle=screen;g.fillRect(-64,55,128,86);
    let f=cycle<11?cycle:cycle<19?10:cycle<32?11+cycle%3:14;
    if(p>=5)f=cycle<22?11+cycle%3:15+(cycle%2);
    const tall=f>10;
    blit((tall?f-11:f)*80,tall?558:464,80,tall?91:65,-41,60,82,tall?78:65);
    g.fillStyle='#181c2629';
    for(let line=57;line<140;line+=4)g.fillRect(-64,line,128,1);
    g.fillStyle='#ffffff47';g.fillRect(-63,58+(t*46)%78,126,2);
    blit(0,0,155,167,-77.5,0,155,167);g.restore();
  }
  function asriel(g,t,p,b,c){
    const blit=(...args)=>g.drawImage(prism,...args);
    const lift=sin(t*2.6),frame=floor(t*7)%4;
    g.translate(0,lift*2-1.4*b);
    if(p<5){
      // Sweep a tilted set of electron orbits behind the robe.
      light(g,0,-9,57,c,.35+.17*b);
      g.save();g.globalAlpha*=.7;orbit(g,0,-5,55,t*.7,c,b);g.restore();
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        const x=42+2*cos(t*2.6),y=10+sin(t*3+side)*8;
        light(g,x,y,14,c,.76);orbit(g,x,y,10,t*side,c,b);g.restore();
      }
      blit(0,0,63,116,-31.5,-58,63,116);
      const face=[0,1,2,3,5][p]+(floor(t*3)%11===2?1:0);
      const fw=face<4?33:31;
      blit(68+face*36,0,fw,36,-fw/2,-58+.6*lift,fw,36);
      light(g,0,-5,11,c,.32+.3*b);
      return;
    }
    const strain=p>=8, open=floor(t*2.4)%9>=6;
    const f=open?7+(p-5)%6:[0,1,3,4,6][p-5];
    for(const side of [-1,1]){
      g.save();g.scale(-side,1);g.translate(-14,-15);
      // Three iridescent layers fan out from a shared hinge.
      for(let j=2;j>=0;j--){
        const width=135-18*j+(4+b*3)*sin(t*2.25+j*.52);
        g.save();g.rotate(-.023-.20*j+.076*sin(t*2.25+j*.65)+.025*b);
        g.globalAlpha*=[1,.79,.61][j];
        blit(160*((p+j)%3),220,156,113,-width,-50+j*6,width,87-j*9);
        g.restore();
      }
      g.restore();
    }
    light(g,0,-6,60,c,.4);
    for(const side of [-1,1]){
      g.save();g.scale(-side,1);
      blit(164+50*frame,40,48,62,-53,-59,48,62);
      g.translate(-29,-5);g.rotate(-.07+.08*sin(t*2.1+side)+.13*b);
      const hue=side<0?'#ff6d91':'#42cbfa';
      light(g,0,35,19,hue,.49);blit(70+frame*22,40,20,75,-10,-8,20,75);
      disc(g,0,30,2.5,hue);g.restore();
    }
    blit(358+30*(floor(t*5)%5),164,27,50,-13.5,9,27,50);
    blit(370+43*(floor(t*5)%3),40,41,34,-20.5,-17,41,34);
    light(g,0,-.5,15,c,.67);disc(g,0,-.5,2.3,c);
    blit((f%8)*65,120+floor(f/8)*46,65,45,-32.5,-61+lift,65,45);
    for(const side of [-1,1]){
      const x=side*(79+5*sin(t*2.25)),y=-19+6*cos(t*2.25);
      orbit(g,x,y,11+2*b,t*side,c,b);
      if(strain)light(g,x,y,17,c,.42);
    }
  }
  function draw(g,{id,x,y,w,h,t=0,phase=0,beat=0,color='#71eaff',reduced=false}){
    if((id!==12&&id!==13)||w<=0||h<=0)return false;
    const isPlant=id===13,sprite=isPlant?graft:prism;
    if(!sprite.naturalWidth)return false;
    const p=max(0,min(isPlant?6:9,floor(phase)));
    const [dw,dh]=isPlant?[454,270]:p<5?[128,128]:[326,150];
    const k=min(w/dw,h/dh);
    g.save();
    try{
      g.beginPath();g.rect(x-w/2,y-h/2,w,h);g.clip();
      g.translate(x,y);g.scale(k,k);g.imageSmoothingEnabled=false;
      (isPlant?flowey:asriel)(g,reduced?1.83:max(0,t),p,reduced?0:min(1,max(0,beat)),color);
    }finally{g.restore()}
    return true;
  }
  return {draw};
})();

