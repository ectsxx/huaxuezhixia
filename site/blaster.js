// All six poses come from the local 44 × 58 sheet. The origin is the open jaw,
// not the centre of the skull: recoil slides along the locked ray.
window.Blaster=(()=>{
  'use strict';
  const {min,max,sin,cos,atan2,floor,PI}=Math;
  const atlas=new Image();
  atlas.src='cast-battle/cannons.png';
  const unit=x=>max(0,min(1,x));
  const white='#fff';
  const live=o=>o.wheel?.392:.34;
  function radius(o){
    const a=o.age;
    if(a<0||a>=live(o))return 0;
    return o.r*unit(min((a+.012)/.047,(live(o)-a)/.052));
  }
  function beam(g,o,reduced){
    const r=radius(o);
    if(!r)return;
    const len=o.reach??400;
    g.save();g.translate(o.x,o.y);g.rotate(atan2(o.dy,o.dx));
    const strip=(half,c)=>{g.fillStyle=c;g.fillRect(0,-half,len,half*2)};
    if(!reduced){
      strip(r+4,'#66cfff21');
      strip(r+1.8,'#94eaff67');
    }
    strip(r,white);
    if(!reduced&&!o.wheel){
      g.fillStyle='#baf5ff';
      for(let j=0;j<6;j++){
        const x=(j*53+o.age*475)%len;
        g.fillRect(x,(j%2?1:-1)*(r+1),10+(j%3)*5,1);
      }
    }
    g.restore();
  }
  function head(g,o,reduced){
    if(!atlas.naturalWidth)return;
    const a=o.age,wheel=o.wheel;
    const t=unit((a+o.lead)/(wheel?.24:.3)),z=(1-t)**3;
    const exit=unit((a-live(o))/(o.life-live(o)));
    const fire=radius(o),aim=atan2(o.dy,o.dx);
    const kick=reduced?0:unit(a/.11)*(wheel?10:8)+exit*exit*(wheel?35:24);
    const frame=a<-.21?0:a<-.13?1:a<-.06?2:a<0?3:4+floor(a*19)%2;
    const side=o.dy<0?-1:1;
    const entry=reduced?0:z;
    const size=(wheel?.91:o.r>=7?.85:.71)*(1-entry*.17);
    const x=o.x+entry*(wheel?51:-o.dx*34+o.dy*17);
    const y=o.y+entry*(wheel?56:-o.dy*34-o.dx*17);
    g.save();g.translate(x,y);g.rotate(aim-PI/2+entry*side*.72);
    g.globalAlpha=(reduced?1:unit(t*2.2))*(1-exit);
    if(fire){
      // Fill the gap from the travelling muzzle to the fixed arena entrance.
      g.fillStyle=white;g.fillRect(-fire,-kick-3,fire*2,kick+5);
    }
    g.translate(0,-kick);g.scale(size,size);
    if(!reduced&&!wheel&&a>-.18&&a<.13){
      g.shadowColor='#5fdbff';g.shadowBlur=5;
    }
    g.drawImage(atlas,44*frame,0,44,58,-22,-44,44,58);
    g.shadowBlur=0;
    if(a<0){
      const k=unit(1+a/.28);
      g.fillStyle=k>.74?'#fff075':'#7ef3ff';
      for(const s of [-1,1])g.fillRect(s*8-1,-19,2,3);
      if(k>0){
        const r=k*5;
        g.fillStyle='#baf8ff';g.fillRect(-r,-r,r*2,r*2);
        if(!reduced)for(let j=0;j<5;j++){
          const d=18*(1-k)+5,theta=j*PI*.4+a*6;
          g.fillRect(d*cos(theta),d*sin(theta),1.6,1.6);
        }
      }
    }else if(fire){
      g.fillStyle=white;
      const r=fire/size;
      g.fillRect(-r,-4,2*r,9);
      if(!reduced&&a<.14){
        for(const s of [-1,1]){
          g.fillRect(s*(r+3),-1,2,6);
          g.fillRect(s*(r+8),-5,1.5,3);
        }
      }
    }
    g.restore();
  }
  return {radius,beam,head};
})();
