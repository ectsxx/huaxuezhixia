/* 像素角色取自本地提供的角色表；配色与设备对应各站的实验。 */
window.Cast=(()=>{
  'use strict';
  const names=['Flowey','Napstablook','Monster Kid','Toriel','Papyrus','Alphys','Muffet','Undyne','Temmie','Mettaton','Asriel','Asgore','Asriel','Flowey','Sans'];
  const paths=names.map((_,i)=>'cast-battle/'+i+'.png');
  const sprites=paths.map(src=>{const s=new Image();s.src=src;return s});
  const sweep=new Image();
  sweep.src='cast-battle/sweep.png';
  const expressions=new Image();
  expressions.src='cast-battle/sans-emotion.png';
  function sansFace(g,left,top,k,t,{sleep=0,flash=0,defeat=0}){
    const {sin,round,min,max,floor}=Math;
    const f=defeat>0?(defeat<.23?7:defeat<.61?8:9):
      flash>0?6:min(5,floor(sleep*5.75));
    const sx=f*80,x=left-round(k*6),y=top-round(k*6);
    const breath=defeat?defeat*4:flash?-flash*1.4:sleep*(1.4+1.8*sin(t*2.3));
    const offset=round(k*breath);
    const w=round(80*k),waist=round(64*k);
    // The shirt rises and falls; the feet share a fixed baseline with idle.
    g.drawImage(expressions,sx,0,80,64,x,y+offset,w,waist-offset);
    g.shadowBlur=0;
    g.drawImage(expressions,sx,64,80,20,x,y+waist,w,round(k*84)-waist);
    const paint=(a,b,width,height,color)=>{
      g.fillStyle=color;
      g.fillRect(left+round(a*k),top+round(b*k),max(1,round(width*k)),max(1,round(height*k)));
    };
    if(defeat){
      if(f>=8)for(let n=0;n<4;n++){
        const q=(defeat*2.3+n*.23)%1;
        paint(66+n*1.2+(f===9?3:0),42+19*q+(f===9?12:0),1.4,2.5,'#54bdff');
      }
    }else if(flash){
      const power=min(flash,1);
      const ey=10+breath*.74,ex=33;
      g.shadowColor='#4cffff';g.shadowBlur=k*(6+6*power);
      paint(ex-8*power,ey,21*power,1.6,'#5cf8ff');
      paint(ex,ey-6*power,1.5,12*power,'#49eaff');
      paint(ex-1,ey-1,3,3,'#ffffff');
      for(let i=0;i<8;i++){
        const x=ex+2.4*i,dy=ey-i*1.3*power+sin(t*16+i)*i*.19;
        paint(x,dy,2.4-i*.15,2-i*.14,i%2?'#58e8ff':'#daffff');
      }
      g.shadowBlur=0;
    }else{
      if(sleep>.27){
        const p=t*.82%1;
        paint(10-p,10+p*10+breath,2,3,'#2d94fd');
        paint(10-p,10+p*10+breath,1,1,'#b6f7ff');
      }
      if(sleep>=.8){
        for(let n=0;n<3;n++){
          const q=(n+t*1.08)%3;
          const x=43+q*6+sin(t*2+n)*2,y=9-q*6.3;
          const unit=.86+q*.28;
          const color=q>2.58?'#6d9eac':'#c3faff';
          paint(x,y,unit*5,unit,color);paint(x,y+unit*4,unit*5,unit,color);
          for(let i=1;i<4;i++)paint(x+(4-i)*unit,y+i*unit,unit,unit,color);
        }
      }
    }
  }
  // Six frames per actor. Symmetric transparent margins preserve the original
  // pivot while elbows, wings, weapons and other moving parts leave the body.
  const actions=names.slice(0,14).map((_,i)=>{
    const image=new Image();
    image.src='cast-battle/action-'+i+'.png';
    return image;
  });
  const release=new Image();
  release.src='cast-battle/action-smash.png';
  function attackFrame(g,s,i,x,y,k,gesture){
    const {fraction:f,dir,smash}=gesture;
    const thrown=i===11&&smash&&f>=.47;
    const image=thrown?release:actions[i];
    if(!image?.naturalWidth||f<=0||(!thrown&&f>=.97))return false;
    // The release frame coincides with the end of the battle's warning.
    const frame=thrown?(f<.66?0:f<.84?1:2):
      f<.14?0:f<.34?1:f<.47?2:f<.65?3:f<.82?4:5;
    const fw=image.naturalWidth/(thrown?3:6),fh=image.naturalHeight;
    const {round}=Math;
    const dx=round(x-(fw-s.naturalWidth)*k*.5),dy=round(y-(fh-s.naturalHeight)*k*.5);
    const dw=round(fw*k),dh=round(fh*k);
    const mirror=dir===1&&[0,2,4,8].includes(i);
    if(mirror){g.save();g.translate(dx*2+dw,0);g.scale(-1,1)}
    g.drawImage(image,fw*frame,0,fw,fh,dx,dy,dw,dh);
    if(mirror)g.restore();
    return true;
  }
  // The sheet aligns all eight movements at the collar so the body stays planted.
  const gestures=[[1,0,2,3,4,4],[4,2,1,0,0,1],[0,2,5,6,7,6]];
  const heights=[56,63,64,72,72,60,72,72,54,67,72,72,72,72,72];
  const colors=['#ff7041','#f4904e','#78dcff','#ffbf71','#99e8ff','#7cf2c3','#f69eed','#40e8ed','#6aeeff','#ff66ad','#ffda7c','#da88ff','#7dfaff','#cbff5b','#3edbff'];
  function draw(g,x,y,scale,i,state='idle',t=0,gesture=null,mood=null,emotion=mood) {
    const s=sprites[i];
    if(!s?.naturalWidth||!scale)return;
    const {round,sin,cos,min,max}=Math;
    const charge=state==='charge',flash=state==='lit',hurt=state==='hurt';
    const color=flash?'#fff5b4':colors[i];
    const wide=i===11?158:i===13?126:96;
    const k=scale*min(heights[i]/s.naturalHeight,wide/s.naturalWidth,g.canvas.width*.88/scale/s.naturalWidth);
    const w=round(s.naturalWidth*k),h=round(s.naturalHeight*k);
    const left=round(x-w*.5),top=round(y-h*.5);
    const u=max(1,round(scale));
    const dot=(cx,cy,c=color,size=u)=>{g.fillStyle=c;g.fillRect(round(cx),round(cy),size,size)};
    const glint=(cx,cy,a=1)=>{for(let j=-a;j<=a;j++){dot(cx+u*j,cy);dot(cx,cy+u*j)}dot(cx,cy,'#fff')};
    g.save();
    g.imageSmoothingEnabled=false;
    if(flash||charge||hurt){
      g.shadowColor=hurt?'#ff4770':color;g.shadowBlur=scale*(hurt?7:4);
    }
    if(i===14&&expressions.naturalWidth&&
        (emotion?.defeat>0||emotion?.flash>0||(!gesture&&emotion?.sleep>0))){
      sansFace(g,left,top,k,t,emotion);
      g.restore();
      return;
    }
    if(i===14&&gesture&&sweep.naturalWidth){
      const {fraction,dir}=gesture;
      const f=gestures[dir][min(5,Math.floor(fraction*6))];
      g.drawImage(sweep,f*96,0,96,80,left-round(k*2),top-round(k*4),round(k*96),round(k*80));
      g.shadowBlur=0;
      const ex=left+32*k,ey=top+13*k;
      const flicker=(Math.floor(fraction*12)%3)?'#44faff':'#ffe63f';
      for(let j=0;j<8;j++){
        const x=ex+j*2.2*k,y=ey-(j*.7+sin(fraction*23+j*.9)*j*.35)*k;
        g.fillStyle=flicker;g.globalAlpha=1-j*.115;
        g.fillRect(round(x),round(y),max(1,round(k*(3-j*.32))),max(1,round(k*2)));
      }
      g.globalAlpha=1;
      glint(ex,ey,1);
    }else if(!gesture||!attackFrame(g,s,i,left,top,k,gesture)){
      g.drawImage(s,left,top,w,h);
    }
    g.shadowBlur=0;
    for(let n=0;n<(charge?5:3);n++){
      const a=(t*(charge?1.13:.67)+n*.372)%1;
      const side=n%2?-1:1;
      const dx=x+side*w*(.55+.04*sin(a*8+n));
      const dy=y+h*(.25-.64*a);
      if([6,7,8,14].includes(i)){
        const cx=i===14&&!gesture?left+w*(.89+.05*sin(a*7+n)):dx;
        const cy=i===14&&!gesture?top+h*(.37-.32*a):dy;
        const r=a>.35?2*u:u;
        dot(cx-r,cy);dot(cx+r,cy);dot(cx,cy-r,'#defcff');dot(cx,cy+r);
      }else if(i===1){
        dot(dx,dy,color,2*u);dot(dx+u,dy-2*u);dot(dx+u,dy-u);dot(dx+2*u,dy-2*u);
      }else if(i===12||i===13){
        const angle=(a+n*.17)*Math.PI*2;
        const cx=x+w*.62*cos(angle),cy=y+h*.4*sin(angle);
        dot(cx,cy,i===12?['#ff6a90','#ffe973','#7dfaff','#bb88ff'][n%4]:color,2*u);
      }else if(a>.16&&a<.84){
        glint(i===11?left+w*(.85+.08*cos(a*8)):dx,i===11?y+h*(.13+.2*sin(a*8)):dy,a>.4&&a<.6?2:1);
      }
    }
    g.restore();
  }
  return {names,paths,draw};
})();


