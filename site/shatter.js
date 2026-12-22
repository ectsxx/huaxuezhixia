/* 国王 · 碎键。只用战斗时钟，切后台或暂停时整段演出一起停住。 */
window.shatterMercy=(({min,max,sin,cos,round,PI,atan2,hypot})=>{
  const trident=new Image();
  trident.src='cast-battle/11.png';
  const clamp=t=>min(1,max(0,t));
  const prime=.18, launch=.67, impact=1.025, end=1.82;
  const cuts=[[0,0],[.31,0],[.68,0],[1,0],[1,.56],[1,1],[.65,1],[.24,1],[0,1],[0,.4]];
  const hub=[.52,.46];
  const point=([x,y])=>x*100+'% '+y*100+'%';
  const play=name=>window.Sonic?.play(name);
  function shatterMercy({root,canvas}){
    const key=root.querySelector('[data-command="3"]');
    if(!key)return {frame:()=>null,update:()=>true};
    const reduced=!!root.closest('.still');
    const veil=document.createElement('div'),effect=document.createElement('canvas');
    veil.setAttribute('aria-hidden','true');
    veil.className='mercy-shatter';
    veil.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:6';
    effect.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:1';
    veil.append(effect);
    root.append(veil);
    const ctx=effect.getContext('2d'),pieces=[];
    let t=0,done=false;
    function breakApart(){
      for(let j=0;j<cuts.length;j++){
        const a=cuts[j],b=cuts[(j+1)%cuts.length];
        const face=key.cloneNode(true);
        face.removeAttribute('data-command');face.removeAttribute('data-pick');
        face.removeAttribute('id');face.tabIndex=-1;
        face.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:none;--mark:#ecabff';
        const item=document.createElement('div');
        item.className='duel-actions';
        item.style.cssText='position:absolute;display:block;pointer-events:none;will-change:transform,opacity';
        const corner=[(a[0]+b[0]+hub[0])/3,(a[1]+b[1]+hub[1])/3];
        item.style.transformOrigin=point(corner);
        item.style.clipPath='polygon('+[a,b,hub].map(point).join(',')+')';
        item.append(face);veil.append(item);
        const dx=corner[0]-hub[0],dy=corner[1]-hub[1];
        pieces.push({item,dx,dy,spin:(j%2?1:-1)*(1.2+(j*7%9)*.32)});
      }
      key.style.visibility='hidden';
    }
    // Match Cast's in-menu scale, including the width cap on portrait screens.
    function layout(){
      const box=root.getBoundingClientRect(),target=key.getBoundingClientRect();
      const scene=canvas?.getBoundingClientRect?.()||box;
      const w=box.width,h=box.height;
      const k=min(1,900/max(w,h));
      if(effect.width!==round(w*k)||effect.height!==round(h*k)){
        effect.width=round(w*k);effect.height=round(h*k);
      }
      ctx.setTransform(k,0,0,k,0,0);
      ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,w,h);
      const ww=scene.width||w,hh=scene.height||h;
      const size=min(ww*.49/90,hh*(ww/hh<1.11?.228:.331)/72);
      const u=min(size*158/284,ww*.88/284);
      const x=scene.left-box.left+ww*.5-u*72;
      const y=scene.top-box.top+hh*.245+u*2;
      const left=target.left-box.left,top=target.top-box.top;
      const bw=target.width,bh=target.height;
      return {x,y,u,w,h,left,top,bw,bh,tx:left+bw*hub[0],ty:top+bh*hub[1]};
    }
    function stroke(color,width,...pts){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
      ctx.stroke();
    }
    function spear(x,y,length,angle,alpha){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.scale(length/172,length/172);ctx.globalAlpha=alpha;
      ctx.shadowColor='#a344ff';ctx.shadowBlur=8;
      stroke('#a847e5',7,-172,0,-90,0);stroke('#fff6ff',2,-172,0,-90,0);
      if(trident.naturalWidth){
        ctx.drawImage(trident,177,32,107,51,-107,-25,107,51);
      }else{
        stroke('#ee92ff',5,-103,0,0,0);stroke('#db76fe',5,-19,-18,-54,-16,-59,0,-54,16,-19,18);
      }
      ctx.restore();
    }

    function draw(){
      const {x,y,u,w,h,left,top,bw,bh,tx,ty}=layout();
      if(!w||!h||!bw||!bh)return;
      const dx=tx-x,dy=ty-y,length=min(max(100,u*178),hypot(dx,dy)*.7);
      const angle=atan2(dy,dx),size=max(1,round(bh/34));
      const age=t-impact;
      if(age<0){
        const flash=clamp((t-prime)/.42);
        ctx.save();ctx.globalAlpha=flash;
        ctx.strokeStyle='#eea6fe';ctx.lineWidth=size;
        ctx.strokeRect(left,top,bw,bh);
        for(const sx of [-1,1])for(const sy of [-1,1]){
          const d=size*(4+8*(1-flash));
          const x=left+bw*(sx>0)+d*sx,y=top+bh*(sy>0)+d*sy;
          stroke('#fff5ab',size,x-sx*6*size,y,x,y,x,y-sy*6*size);
        }
        ctx.restore();
        if(t<launch)return;
        const f=(t-launch)/(impact-launch);
        const arc=min(54,dx*.12);
        const drawAt=(p,alpha)=>{
          const q=p*(1.22-.22*p);
          const a=.28+(angle-.28)*min(1,p*2.3);
          const l=length*(.74+.26*p);
          const tipX=x+l*.65*cos(a),tipY=y+l*.65*sin(a);
          spear(tipX+(tx-tipX)*q+arc*sin(PI*q),tipY+(ty-tipY)*q,l,a,alpha);
        };
        if(!reduced)for(let j=3;j;j--)if(f>j*.105)drawAt(f-j*.105,.25-.055*j);
        drawAt(f,1);return;
      }
      const p=clamp(age/(end-impact));
      const gravity=bh*5.2;
      for(let j=0;j<pieces.length;j++){
        const {item,dx,dy,spin}=pieces[j];
        const speed=.8+(j%3)*.19;
        const x=dx*bw*3.2*speed*p,y=bh*(dy*6-1.4)*p+gravity*p*p;
        const d=reduced?.25:1;
        Object.assign(item.style,{left:left+'px',top:top+'px',width:bw+'px',height:bh+'px',
          transform:'translate('+round(x*d)+'px,'+round(y*d)+'px) rotate('+spin*p*d+'rad)',
          opacity:String(clamp((.88-p)*2.6))});
      }
      if(p<.32)spear(tx+dx*p*.07,ty+dy*p*.07,length,angle,clamp(1.3-p*4.1));
      if(p>.83)return;
      ctx.save();ctx.globalAlpha=clamp(1-p*1.25);
      for(let j=0;j<(reduced?10:34);j++){
        const a=j*2.4,d=bh*(.18+p*(1.1+(j*7%17)*.21));
        const x=tx+cos(a)*d,y=ty+sin(a)*d+bh*2*p*p;
        const color=['#fffde0','#ffe78e','#dd7fff','#a688ff'][j%4];
        const r=(1+(j%3))*size;
        ctx.fillStyle=color;ctx.fillRect(round(x),round(y),r,r);
        if(p<.28&&j%3===0)stroke(color,size,x,y,x+cos(a)*bh*.35,y+sin(a)*bh*.35);
      }
      if(p<.22){
        ctx.globalAlpha=clamp(1-p*4.6);ctx.fillStyle='#fff9d6';
        ctx.fillRect(tx-bw*.53,ty-size*2,bw*1.06,size*4);
        ctx.fillRect(tx-size*2,ty-bh*.84,size*4,bh*1.68);
        ctx.beginPath();ctx.arc(tx,ty,bh*(.1+p*3.9),0,PI*2);
        ctx.lineWidth=size*2;ctx.strokeStyle='#efb4ff';ctx.stroke();
      }
      ctx.restore();
    }
    function update(dt){
      if(done)return true;
      const was=t;
      t+=max(0,dt);
      if(was<prime&&t>=prime)play('charge');
      if(was<launch&&t>=launch)play('swing');
      if(was<impact&&t>=impact){play('break');breakApart()}
      if(t>=end||!key.isConnected){
        done=true;veil.remove();return true;
      }
      draw();
      return false;
    }
    function frame(){
      if(done||t<prime)return null;
      const fraction=t<launch?.47*(t-prime)/(launch-prime):.47+.53*(t-launch)/(end-launch);
      return {fraction,dir:2,smash:true};
    }
    return {update,frame};
  }
  return shatterMercy;
})(Math);
