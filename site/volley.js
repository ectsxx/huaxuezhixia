// Elemental scores. Each cue owns its warning, attack pose, impact and sound.
window.extraVolley = function ({
  beast,turn,affinity,duration,white,blue,orange,cue,ready,pellet,fan,orbit,
  laser,ray,erupt,strafe,sweep,flip,setGravity,setWeb,setBlocking
}) {
  if (!(beast >= 0 && beast < 14)) return false;
  const {sin,cos,PI,max,min} = Math;
  const phase=(turn-1)%3, loop=Math.floor((turn-1)/(beast<12?3:5));
  const side=loop%2?-1:1, edge=s=>s>0?0:320;
  const pick=(a,b,c)=>[a,b,c][phase];
  const aimX=q=>max(24,min(296,q.x));
  // Reserve travel time after the final beat, even on short encounters.
  function beats(n,fx,play,tail=1.12,lead=.48){
    for(let i=0;i<n;i++){
      const s=i%2?-side:side;
      cue(.58+i*(duration-tail-.58)/(n-1),typeof fx==='string'?fx:fx(i),
        (out,q)=>play(out,q,i,s),lead,s>0?0:1);
    }
  }
  function curve(out,kind,path,r=4,life=3){
    const {x,y}=path(0);
    pellet(out,x,y,0,0,r,kind,white,{path,life});
  }
  function curtain(out,gap,sign,kind,step=24,v=114){
    for(let x=(loop%2?14:6);x<320;x+=step)if(Math.abs(x-gap)>30)
      pellet(out,x,sign>0?0:160,0,sign*v,4,kind);
  }
  function petals(out,q,i,s){
    const x=aimX(q),y=max(30,min(130,q.y));
    for(let j=1;j<12;j++){
      const a=j*PI/6+i*1.4+loop;
      curve(out,'petal',t=>{
        const r=61-59*t;
        return {x:x+r*cos(a+s*t),y:y+r*sin(a+s*t)};
      },3.6,1.24);
    }
  }
  switch(beast){
    case 0:
      ready(pick('离开花心，花瓣会向内收','穿过两束花瓣之间的空隙','橙光亮时保持移动'),pick('霓虹合萼','双生花冠','氖灯闪烁'));
      if(!phase)beats(3,'shoot',petals,1.36);
      if(phase===1)beats(4,'ring',(o,q,i,s)=>{
        for(const y of [22,138])fan(o,edge(s),y,{x:160,y:80},2,.18,124);
      },1.42);
      if(phase===2)beats(4,i=>i%2?'shoot':'flash',(o,q,i,s)=>{
        if(i%2)fan(o,aimX(q),0,q,3,.33,106);
        else laser(o,q.x,q.y,PI/2,11,orange);
      });
      break;
    case 1:
      ready(pick('上下避开起伏的音符','雨帘里有一个休止符','先离开虚线，再躲开回声'),pick('铜线颤音','雨中休止','耳机回授'));
      beats(4,phase===1?'drop':'pulse',(o,q,i,s)=>{
        if(phase===1)return curtain(o,[96,160,224,160][i]+side*12,1,'drop',22);
        if(phase===2&&i%2===0)return laser(o,160,q.y,0,5);
        for(let j=0;j<4;j++){
          const y=23+j*38;
          curve(o,'note',t=>({x:edge(s)+s*154*t,y:y+19*sin(t*5+phase*j)*s}));
        }
      },1.33);
      break;
    case 2:
      ready(pick('离开十字对焦点','从斜线之间穿过','移到取景框内侧或外侧'),pick('硅片对焦','棱镜分光','快门连拍'));
      beats(4,'flash',(o,q,i,s)=>{
        if(!phase){const tilt=loop%2?PI/8:0;laser(o,q.x,q.y,tilt,4);laser(o,q.x,q.y,tilt+PI/2,4)}
        if(phase===1)for(const d of [-76,0,76])laser(o,max(0,min(320,q.x+d)),q.y,s*PI/4,4);
        if(phase===2){
          for(const d of [-1,1]){
            laser(o,max(0,min(320,q.x+42*d)),80,PI/2,4);
            laser(o,160,max(0,min(160,q.y+28*d)),0,4);
          }
          orbit(o,q.x,q.y,6,i+loop,76,'shard');
        }
      },.78,.54);
      break;
    case 3:
      ready(pick('火焰从两极绕过来','留意火雨弯出的空隙','火环会像门闩一样打开'),pick('铁芯磁弧','炉边细雨','松开的门闩'));
      beats(4,'fire',(o,q,i,s)=>{
        if(!phase){
          for(const d of [-1,1])for(let j=0;j<5;j++)
            curve(o,'fire',t=>({x:edge(d)+d*(107+j*9)*t,
              y:80+d*s*(52-j*9)*cos(2.3*t)+16*sin(t*3+i)}));
        }else if(phase===1){
          for(let j=0;j<12;j++)if(Math.abs(j-(i%2?7:4))>1)
            curve(o,'fire',t=>({x:16+j*26+s*21*sin(t*3),y:t*99}));
        }else{
          for(let j=0;j<14;j++){
            const a=j*PI/7+i+loop;
            curve(o,'fire',t=>({x:160+(35+86*t)*cos(a+s*t),y:80+(28+42*t)*sin(a+s*t)}),4,1.62);
          }
        }
      },1.45);
      break;
    case 4:
      setGravity(1);
      ready(pick('向上跳，落脚在高台','重力翻转后向下跳','蓝骨停步，白骨起跳'),pick('轻铝栈道','倒悬铝桥','双色栏杆'));
      if(phase===1)flip(duration*(loop%2?.49:.53));
      beats(phase===1?4:5,'bone',(o,q,i,s)=>{
        if(phase===2&&i%2)return laser(o,q.x,q.y,PI/2,14,blue);
        if(phase===1)return erupt(o,q.x,i<2?1:-1,4,57);
        if(i%2===0)erupt(o,q.x,1,3,91);
        else strafe(o,s,38,white,174);
      },.9);
      break;
    case 5:
      ready(pick('绕出六边形的中心','在层与层之间换位','离开复写的轨迹'),pick('碳环成键','石墨层间','复写晶格'));
      beats(4,'ring',(o,q,i,s)=>{
        if(!phase){
          for(let j=0;j<6;j++){
            const a=j*PI/3+i*.3;
            curve(o,'hex',t=>({x:q.x+58*t*cos(a+s*t),y:q.y+58*t*sin(a+s*t)}),5,2);
          }
        }else if(phase===1){
          for(let k=0;k<5;k++)if(k!==(i+2+loop)%5)
            for(let j=0;j<3;j++)pellet(o,edge(s)+s*j*16,16+k*32,s*150,0,5,'hex');
        }else{
          laser(o,q.x,q.y,s*PI/6,4);
          orbit(o,aimX(q),s>0?0:160,12,i*.23,102,'hex');
        }
      });
      break;
    case 6:
      setWeb();
      ready(pick('上下换线，寻找空的蛛丝','避开上升的氦气泡','小心迎面交错的邮袋'),pick('蛛丝邮路','氦气升袋','往返急件'));
      beats(5,i=>i%2?'bubble':'web',(o,q,i,s)=>{
        if(phase===1)return curtain(o,q.x+72*s,-1,'bubble',30,95);
        const gap=(i*2+loop)%3;
        for(let k=0;k<3;k++)if(k!==gap){
          const d=phase===2&&k===1?-s:s;
          pellet(o,edge(d),36+k*44,d*176,0,5,k===1?'spider':'bubble');
        }
      },1.18);
      break;
    case 7:
      if(phase===1){
        ready('离开枪尖标出的交叉点','氧阀泄压');
        beats(5,'spear',(o,q,i,s)=>{
          if(i%2)erupt(o,q.x,s,5,111,white,'lance');
          else for(let k=-1;k<=1;k++)ray(o,edge(s),q.y+23*k,s,0,280,white,'lance');
        },.84,.54);
      }else{
        setBlocking();
        ready('朝长矛来的方向按住举盾',phase?'加压连刺':'四向氧盾');
        const order=phase?[3,0,2,2,1,0,3,1]:[0,3,1,2,1,3];
        beats(order.length,'spear',(o,q,i)=>{
          const from=(order[i]+loop)%4,a=(from-1)*PI/2;
          pellet(o,160+74*cos(a),80+74*sin(a),-119*cos(a),-119*sin(a),5,'spear',white,{from});
        },.91,.42);
      }
      break;
    case 8:
      ready(pick('从成对气泡的侧面绕过','留意分开又合拢的气泡','从气泡列的空隙上浮'),pick('氢分子','共用电子','双泡上浮'));
      beats(4,'bubble',(o,q,i,s)=>{
        if(phase===2)return curtain(o,[96,168,216,132][i],-1,'bubble',19,109);
        for(const d of [-1,1])for(let j=0;j<3;j++){
          const y=28+j*52;
          curve(o,'bubble',t=>({x:edge(s)+s*139*t+d*10*cos(t*5),
            y:y+d*(phase?23:10)*sin(t*5)+s*9*sin(t*3)}),5);
        }
      },1.4);
      break;
    case 9:
      ready('蓝色静止 · 橙色移动 · 白色闪避',pick('锂电舞台','正负极','追光返场'));
      beats(phase===1?3:5,i=>i%2?'laser':'shock',(o,q,i,s)=>{
        if(phase===1)return sweep(o,s,i%2?blue:orange,'bar',253);
        if(i%2){
          laser(o,q.x,q.y,phase?s*PI/3:0,6);
          if(phase)laser(o,q.x,q.y,-s*PI/3,6);
        }else laser(o,q.x,q.y,PI/2,22,(i/2+phase+loop)%2?blue:orange);
      },phase===1?1.36:.7,.47);
      break;
    case 10:
      ready(pick('从星芒的缝隙穿过','让开亮起的胶片','离开星星聚集的地方'),pick('钨丝星芒','曝光残影','星屑倒放'));
      beats(4,'star',(o,q,i,s)=>{
        if(!phase)orbit(o,160+s*66,80,13,i*.4+loop,89);
        if(phase===1){
          laser(o,q.x,q.y,PI/2,5);
          curtain(o,q.x,s,'star',37,94);
        }
        if(phase===2)for(let j=0;j<10;j++){
          const a=j*PI/5+i;
          curve(o,'star',t=>({x:aimX(q)+(65-91*t)*cos(a+s*t),
            y:q.y+(65-91*t)*sin(a+s*t)}),4,1.7);
        }
      });
      break;
    case 11: {
      ready('蓝色静止 · 橙色移动 · 白色闪避',pick('氩弧三叉戟','王冠焊弧','逆焰封门'));
      const score=pick('BOWOWB','WOBWBO','OWBOWB');
      beats(6,i=>score[i]==='W'?'spear':'shock',(o,q,i,s)=>{
        if(score[i]==='W'){
          if(!phase)erupt(o,q.x,s,3,145,white,'lance');
          if(phase===1)for(let j=-1;j<=1;j++)
            ray(o,edge(s),q.y+j*19,s,0,310,white,'lance');
          if(phase===2)for(const d of [-1,1])erupt(o,q.x+15*d,d,3,119,white,'lance');
        }else{
          const col=score[i]==='B'?blue:orange;
          for(let j=-1;j<=1;j++)
            ray(o,q.x+j*17,s>0?160:0,0,-s,160,col,'lance',{life:.45});
        }
      },.8,.49);
      break;
    }
    case 12:
      if(affinity===0){
        ready('离开每朵花收拢的位置','花瓣的名字');
        beats(5,'ring',petals,1.35);
      }else if(affinity===1){
        ready('绕过向内交汇的声部','铜线二重奏');
        beats(5,'pulse',(o,q,i,s)=>{
          for(const d of [-1,1])for(let k=0;k<3;k++)
            curve(o,'note',t=>({x:edge(d)+d*134*t,y:29+51*k+d*s*23*sin(t*4+i+1.47)}));
        },1.5);
      }else if(affinity===4){
        setGravity(1);ready('跳上台阶，留心重力翻转','桥的另一端');
        flip(3.27);
        beats(6,'bone',(o,q,i,s)=>i%2?strafe(o,s,43,white,170,i<3?1:-1):
          erupt(o,q.x,i<3?1:-1,4,99),1.13);
      }else if(affinity===8){
        ready('从双螺旋的空隙游出去','两颗氢的约定');
        beats(5,'bubble',(o,q,i,s)=>{
          for(let k=0;k<5;k++)for(const d of [-1,1])
            curve(o,'bubble',t=>({x:32+64*k+d*19*cos(t*5+i),y:80+s*(80-t*98)}));
        });
      }else{
        ready('躲开白色三叉戟，再穿过橙光','父亲的焊弧');
        beats(6,i=>i%2?'shock':'spear',(o,q,i,s)=>{
          if(i%2)laser(o,q.x,q.y,0,24,orange);
          else erupt(o,q.x,i===2?-1:1,3,149,white,'lance');
        },.8);
      }
      break;
    case 13:
      if(affinity===5){
        ready('离开复写的十字线，绕开碳环','反应堆 · 复写');
        beats(6,i=>i%2?'laser':'ring',(o,q,i,s)=>{
          if(i%2){laser(o,q.x,q.y,0,4);laser(o,q.x,q.y,PI/2,4)}
          else orbit(o,q.x,q.y,12,i*.4+loop,97,'hex');
        },.8);
      }else if(affinity===9){
        ready('蓝色静止 · 橙色移动 · 白色闪避','反应堆 · 倒极');
        beats(7,'shock',(o,q,i,s)=>{
          const color=[orange,white,blue,white][i%4];
          laser(o,q.x,q.y,s*PI/4,color===white?6:22,color);
          if(color===white)laser(o,q.x,q.y,-s*PI/4,6);
        },.72);
      }else if(affinity===7){
        ready('在枪阵之间左右换位','反应堆 · 超压');
        beats(6,'spear',(o,q,i,s)=>{
          erupt(o,q.x,s,4,140,white,'lance');
          fan(o,edge(s),80,q,1,.29,143,'spear');
        },1.16);
      }else if(affinity===3){
        ready('穿出转动的铁芯火轮','反应堆 · 过热');
        beats(5,'fire',(o,q,i,s)=>{
          for(let j=0;j<11;j++){
            const a=j*PI*2/11;
            curve(o,'fire',t=>({x:160+60*s+90*t*cos(a+t*s),y:80+90*t*sin(a+t*s)}));
          }
        });
      }else{
        ready('躲开花环，橙光闪烁时移动','反应堆 · 重启');
        beats(6,i=>i%2?'flash':'shoot',(o,q,i,s)=>{
          if(i%2)laser(o,q.x,q.y,0,17,orange);
          else petals(o,q,i,s);
        },.86);
      }
      break;
  }
  return true;
};

