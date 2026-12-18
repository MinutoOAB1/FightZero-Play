// Orun • Martelo do Titã. Coreografia local, o combate decide cada contato.
(()=>{
'use strict';
const V=globalThis.V, {sin,cos,min,max,abs,PI,floor,exp}=Math;
const atlas=n=>V.prancha('impulso_titan_'+n,2);
const rock=atlas('pedras'),bolt=atlas('feixe'),burst=atlas('ruptura'),smoke=atlas('po'),shock=atlas('choque'),ring=atlas('onda');
const seal=V.prancha('impulso_tita_selo',2);
const clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(x,y,t)=>x+(y-x)*t;
const since=(g,n)=>n<0?-1:g.frame-n;
function tile(c,img,i,n,w,h,x,y,a,b){
  if(img.naturalWidth&&a>0&&b>0)c.drawImage(V.Prisma.fonte(img),i%n*w,floor(i/n)*h,w,h,x,y,a,b);
}
let seed=490381;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const points=Array.from({length:204},(_,i)=>({r:rand(),h:rand(),u:rand(),v:rand(),s:i%2?1:-1,k:floor(rand()*6)}));
function canvas(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d');
}
const glow=canvas(256,256),halo=glow.createRadialGradient(128,128,0,128,128,128);
halo.addColorStop(0,'#ffffd9');halo.addColorStop(.11,'#fff588');halo.addColorStop(.3,'#ff9914ad');halo.addColorStop(.61,'#ff531344');halo.addColorStop(1,'#ff370000');
glow.fillStyle=halo;glow.fillRect(0,0,256,256);
function light(c,x,y,w,h,alpha){
 if(alpha<.003)return;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha);c.drawImage(glow.canvas,x-w/2,y-h/2,w,h);c.restore();
}
function streak(c,x,y,dx,dy,w){
 const d=Math.sqrt(dx*dx+dy*dy)||1,u=w*dy/d,v=-w*dx/d;
 c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*.2+u,y+dy*.2+v);c.lineTo(x+dx,y+dy);c.lineTo(x+dx*.2-u,y+dy*.2-v);c.fill();
}
const get=g=>g.active(0).epicentre?g.active(0):g.active(1).epicentre?g.active(1):null;
const rise=['ataque1','ataque1','ataque2','launcher2','launcher2','launcher3','launcher3'];
const lower=['launcher6','launcher7','launcher8','fortes3','preparo1','ataque0','ataque1','ataque2','ataque3','guard2','guard1','guard0'];
function pose(c,f,o){
 const e=f.epicentre,a=f.t-e.hitAt-13;
 const name=a<0?rise[a+7]:e.burst<0?'guard2':a<4?'launcher4':a<23?'launcher5':lower[min(11,floor((a-23)*.48))];
 const r=V.Pulso.records[2][name];
 if(!r?.im?.naturalWidth)return false;
 const b=r.b;
 c.save();if(o?.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
 c.drawImage(V.Prisma.fonte(r.im),b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);c.restore();
 return true;
}
const cam={};
function camera(g,base,motion,cinema){
 const f=get(g);if(!f||!cinema||!motion)return base;
 const d=g.active(1-f.side),e=f.epicentre,t=f.t,b=since(g,e.burst),h=since(g,e.crack),l=since(g,e.land);
 const enter=ease(t/9),travel=ease((t-10)/6),aim=ease(h/19),punch=b<0?0:1-ease((b-3)/16);
 const end=e.crack<0?ease((t-20)/21):l>=0?ease((l-3)/18):ease((t-69)/18);
 const weight=clamp(motion)*enter*(1-end);
 let x=mix(f.x+f.dir*58,mix(f.x,d.x,.51+.09*aim),travel),z=mix(1.97,1.56,travel)+aim*.2;
 if(b>=0){x=mix(x,e.x,punch*.36);z=1.25+punch*.6+.18*ease((b-43)/9)}
 const hit=b>=0?21*exp(-b*.105):h>=0?10*exp(-h*.148):0;
 const q=hit+(l>=0?17*exp(-l*.18):0);
 Object.assign(cam,base);
 cam.z=mix(base.z,z,weight);
 cam.x=mix(base.x,x+sin(2.82*g.frame)*q*.54,weight);
 cam.y=mix(base.y,(b<0?738:773-41*punch)+q*cos(2.53*g.frame),weight);
 return cam;
}
function sky(c,g,fx,flash){
 const f=get(g);if(!f||!fx)return;
 const e=f.epicentre,b=since(g,e.burst),t=f.t,h=since(g,e.crack);
 const power=(1-ease((t-11)/8))*.43+ease(h/17)*.69*(1-ease((b-12)/30));
 c.save();c.globalAlpha*=clamp(power)*fx;c.fillStyle='#080827';c.fillRect(0,0,1600,900);
 for(let i=0;i<73;i++){
  const r=points[i],x=r.r*1660,y=970-((r.u*1370+g.frame*(5+28*r.h))%1370);
  c.fillStyle=i%3?'#ffba42':'#fffcc3';streak(c,x,y,4,r.h*79+5,r.v*1.7);
 }
 c.restore();
}
function stone(c,r,x,y,w,angle){
 c.save();c.translate(x,y);c.rotate(angle);tile(c,rock,r.k,3,192,192,-w*.5,-w*.5,w,w);c.restore();
}
function ripple(c,x,y,a,w,h,rot=0){
 if(a<0||a>=8)return;
 c.save();c.translate(x,y);c.rotate(rot);tile(c,ring,floor(a),4,1024,520,-w*.5,-h*.5,w,h);c.restore();
}
function energy(c,x,y,a,amp,dir){
 const w=250*amp;
 c.save();c.translate(x,y);c.rotate(a*.13*dir);
 tile(c,seal,floor(a)%8,4,512,512,-w/2,-w/2,w,w);
 c.restore();light(c,x,y,w*1.7,w*.58,.84);light(c,x,y,w*.6,w*.8,.6);
}
function fault(c,x,to,a){
 const dx=to-x;
 c.save();c.translate(x,1);c.scale(Math.sign(dx)||1,1);
 const n=max(2,floor(abs(dx)/13));
 for(let k=0;k<3;k++){
  c.beginPath();c.moveTo(0,0);
  for(let i=1;i<=n;i++){
   const r=points[i];c.lineTo(i*abs(dx)/n,(r.u-.5)*13);
   if(i%3===0){c.lineTo(i*abs(dx)/n-16,r.s*16);c.lineTo(i*abs(dx)/n,(r.u-.5)*13)}
  }
  c.strokeStyle=k===0?'#1d0a24':k===1?'#ff7e11':'#fff9a4';c.lineWidth=k===0?14:k===1?7:2.7;c.stroke();
 }
 light(c,abs(dx)/2,1,abs(dx)*2,62,.72);
 c.restore();
}
function back(c,g,actors,fx,flash){
 const f=get(g);if(!f||!fx)return;
 const e=f.epicentre,t=f.t,a=since(g,e.crack),b=since(g,e.burst),dir=f.dir,x=f.x+dir*112;
 c.save();c.globalAlpha*=fx;
 if(t<13){
  const k=ease((t+2)/11);
  light(c,f.x,-138,530,595,.32+.52*k);
  ripple(c,f.x,0,t*.49,454,87);
  for(let i=0;i<26;i++){
   const r=points[i];
   stone(c,r,f.x+r.s*(72+r.r*149),-r.h*(k*145+12),10+r.v*30,k*4*r.s);
  }
 }else{
  const tip=a<0?f.x+dir*min(436,112+max(0,t-13)*41):e.x;
  const tail=b<0?(a<0?1-ease((t-24)/18):1):1-ease((b-17)/26);
  c.save();c.globalAlpha*=tail;
  if(tail>0){
   fault(c,x,tip,t);
   if(b<0){
    const d=t-13+(a<0?0:min(8,a));
    if(d<21)tile(c,burst,min(11,floor(d*.55)),4,820,420,x-193,-191,386,209);
    ripple(c,x,2,d*.4,530,93);
    light(c,tip,0,240,126,.95);
    if(a<0)for(let i=0;i<17;i++){
      const r=points[i];stone(c,r,mix(x,tip,r.r),-r.u*68,14+r.h*36,r.v*t*.41);
    }
   }
  }
  c.restore();
  if(a>=0&&b<0){
   const k=ease(a/21);
   light(c,e.x,-120,410+90*k,630,.51+.46*k);
   light(c,e.x,0,628,96,1);
   for(let i=0;i<33;i++){
    const r=points[i],s=r.s,rx=e.x+s*(65+r.u*125)*(1-k*.44);
    stone(c,r,rx,-12-r.h*(26+210*k)-sin(a*.32+13*r.v)*7,r.r*48+11,a*.11*s+r.r*6);
   }
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.35+k*.65;
   for(let i=0;i<24;i++){
    const r=points[i],rx=e.x+r.s*(r.v*134+20)*(1-.66*k);
    c.fillStyle=i%4?'#ff7426':'#fff6b5';streak(c,rx,6,e.x-rx,-(52+284*r.h)*k,1+3*r.r);
   }
   c.restore();ripple(c,e.x,0,(a*.31)%8,501,107);
  }
  const d=actors[1-f.side];
  if(b>=39&&b<=56&&d.y>0&&d.titanFall){
   const k=ease((b-39)/6);
   c.save();c.translate(d.x,-d.y-128);c.globalAlpha*=k;
   light(c,0,0,398,333,.61);
   const tail=c.createLinearGradient(0,0,0,-307);
   tail.addColorStop(0,'#fffbbb');tail.addColorStop(.35,'#ffba2eac');tail.addColorStop(1,'#ff490000');
   c.fillStyle=tail;
   for(let i=0;i<47;i++){
    const r=points[i],x=r.s*(r.r*137),y=48-100*r.v;
    streak(c,x,y, -f.dir*(25+44*r.u),-k*(111+r.u*251),r.h**4*14+1);
   }
   ripple(c,-f.dir*25,-115,(b-39)*.5,400,102,-f.dir*.15);c.restore();
  }
  if(e.land>=0){
   const l=since(g,e.land);
   c.save();c.globalAlpha*=1-ease((l-9)/14);
   c.translate(d.x,7);c.scale(1,.21);
   c.beginPath();
   for(let i=0;i<38;i++){
    const r=points[i],a=i*PI/19,R=49+(i%2===0?23:48+r.h*129);
    c.lineTo(cos(a)*R,sin(a)*R*.89);
   }
   c.closePath();c.fillStyle='#2a161e';c.fill();c.strokeStyle='#ffa535';c.lineWidth=2.6;c.stroke();
   light(c,0,0,380,340,.85);c.restore();
  }
  if(b>=0&&b<48){
   const u=max(0,b-3),full=ease((u+2)/6)*(1-ease((u-22)/19));
   const w=(310+90*exp(-u*.08)+sin(u*1.78)*17)*full+18;
   const n=u<23?u%7:min(13,7+floor((u-23)/2.8));
   const h=965+114*sin(u*.68);
   light(c,e.x,-225,898,1490,.88*full);
   tile(c,bolt,n,7,440,816,e.x-w*.5,-h*.984,w,h);
   for(let i=0;i<38;i++){
    const r=points[i],y=-((u*r.h*18+u*15+368*r.u)%697);
    if(full>.07)stone(c,r,e.x+r.s*(104+44*r.v+u*r.v*4),y,full*(13+r.r*69),r.v*5+r.s*u*.14);
   }
   if(u<30)tile(c,burst,min(11,floor(u*.4)),4,820,420,e.x-469,-442,938,478);
   light(c,e.x,0,1072,110,full);
  }
 }
 c.restore();
}
const stencil=canvas(1080,783);
function impact(c,actors,layers,x,b,alpha){
 const n=b<2?0:b===2?1:b===3?2:3;
 c.save();c.globalAlpha*=alpha;
 tile(c,shock,n,2,1024,768,x-958,-877,1916,1437);
 for(let i=0;i<2;i++){
  const f=actors[i],s=stencil,body=layers?.[i]?.body?.canvas;
  if(!body)continue;
  s.clearRect(0,0,1080,783);
  s.drawImage(body,0,0,1080,783);
  s.globalCompositeOperation='source-in';s.fillStyle=n===1||n===2?'#fffce6':'#210d1c';s.fillRect(0,0,1080,783);
  s.globalCompositeOperation='source-over';
  c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);
  c.drawImage(s.canvas,-304,-359,608,440);
  s.globalCompositeOperation='source-in';s.fillStyle=n===1||n===2?'#160f17':'#fff8ce';s.fillRect(0,0,1080,783);
  s.globalCompositeOperation='source-over';c.drawImage(s.canvas,-300,-355,600,435);
  c.restore();
 }
 light(c,x,-102,765,22,.9);light(c,x,-102,74,730,.8);
 c.restore();
}
function eject(c,x,a,scale,span){
 if(a<0||a>span)return;
 const p=a/span;
 c.save();c.translate(x,4);c.scale(scale,scale);
 c.globalAlpha*=1-ease((p-.55)*2.22);
 for(let i=0;i<30;i++){
  const r=points[i],t=max(0,p*1.31-r.u*.23),y=(t*t-t)*r.h*1370;
  if(y<=1)stone(c,r,r.s*(t*(r.v*523+169)+43),y+11,r.r*47+8,r.s*(t*10+r.v*4));
 }
 for(let i=0;i<11;i++){
  const r=points[i],s=r.s,t=max(0,p*1.3-r.u*.26),w=(48+132*r.r)*(.72+t);
  c.save();c.globalAlpha*=.8*(1-ease(t));c.translate(s*(40+r.u*156+t*(150+r.h*299)),6-55*r.v*t+17*(r.h-.5));
  c.scale(-s,1);tile(c,smoke,i%5,5,310,300,-w/2,-w*.74,w,w*.81);c.restore();
 }
 c.restore();
}
function sparks(c,x,y,a,weight,vertical){
 if(a<0||a>1)return;
 c.save();c.translate(x,y);c.scale(weight,weight);c.globalAlpha*=1-ease((a-.56)*2.28);
 c.globalCompositeOperation='lighter';
 for(let i=0;i<145;i++){
  const r=points[i],t=max(0,a*1.22-r.u*.21),dx=(28+674*r.h)*r.s*(vertical?.78:1),dy=-(90+635*r.v)*(vertical?1.54:.82);
  const rx=dx*t,ry=dy*t+320*t*t;
  c.fillStyle=i%5?'#fe8419':'#fff9bf';
  const k=r.r**3*.105+.003;
  streak(c,rx,ry,-dx*k,(-dy-640*t)*k,1.9*r.h+.66);
 }
 c.restore();
}
// A arena e o WebGL ficam intactos durante o selo. Só as faíscas e a luz
// da manopla seguem animadas, projetadas no mesmo ponto sob a interface.
function ativacao(c,q){
 const {m,actors,fx,flash,k}=q.preparo;
 if(fx){
   const t=q.age/q.seal,amp=ease((q.age+1)/6)*(1-ease((t-.8)/.2))
   c.save();c.globalAlpha*=fx
   c.beginPath();c.rect(0,165,1600,570);c.clip();
   c.transform(m.a*k,m.b*k,m.c*k,m.d*k,m.e*k,m.f*k);
   for(const a of actors)if(q.mask&(1<<a.side)){
     const x=a.x+a.dir*46,y=-a.y-139
     energy(c,x,y,q.age,.73*amp,a.dir)
     if(q.age<q.flash)light(c,x,y,650,68,flash*q.intensity*(1-q.age/q.flash))
     for(let j=0;j<30;j++){
       const p=points[j],u=(p.h+t*1.47)%1,angle=p.r*6.283+t*.66
       const dx=cos(angle),dy=sin(angle),r=(1-u)*151+31
       c.fillStyle=j%3?'#ffbe44':'#fffdd5'
       streak(c,x+r*dx,y+r*dy,-24*dx*amp,-24*dy*amp,2*p.v*amp)
     }
   }
   c.restore()
 }

}
function front(c,g,actors,layers,fx,flash){
 const q=g.superFreeze;
 if(q?.titan&&q.age<q.seal){
   q.preparo={m:c.getTransform(),k:1600/c.canvas.width,fx,flash,
     actors:actors.map(({side,x,y,dir})=>({side,x,y,dir}))};
   return;
 }
 const f=get(g);if(!f||!fx)return;
 const e=f.epicentre,d=actors[1-f.side],t=f.t,a=since(g,e.crack),b=since(g,e.burst),l=since(g,e.land),x=f.x+f.dir*110;
 c.save();c.globalAlpha*=fx;
 if(t<13){
  if(t>6&&t<12)energy(c,f.x+f.dir*(t>=11?57:5),t>=11?-279:-291,t,clamp((t-6)/4)*.76,f.dir);
 }else{
  const r=t-13+(a<0?0:min(8,a));
  eject(c,x,r,.62,24);sparks(c,x,0,r/21,.71,false);
  if(a>=0&&b<0){
   const k=ease(a/21);
   light(c,e.x,-4,390,65,.78);light(c,e.x,-57,11+13*k,59+k*780,.88);
   ripple(c,e.x,-24-k*56,(a*.32)%8,339,74,-.09);
   for(let i=0;i<42;i++){
    const p=points[i],u=(1-k)*p.v*317+35;
    c.fillStyle=i%3?'#ffb537':'#fffcdb';streak(c,e.x+p.s*u,-9-p.h*u,-p.s*31,p.h*26,r%2+1);
   }
  }
  if(b>=0&&b<5&&flash>0)impact(c,actors,layers,e.x,b,b===4?flash*.64:flash);
  if(b>=4){
   const u=b-4;
   if(u<33){
    const amp=1-ease((u-19)/14);
    light(c,e.x,-60,560,359,amp*(.48+.35*flash));
    light(c,e.x,-122,914,14,amp*(.5+.5*flash));
    light(c,e.x,-9,1085,101,amp);
    ripple(c,e.x,0,u/2.75,1140,208);
    for(let i=0;i<3;i++){
     const t=(u+5*i)%17;
     c.save();c.globalAlpha*=amp;
     ripple(c,e.x,-9-t*37,t*.44,520+t*9,132+t*6,-.22+i*.045);
     c.restore();
    }
   }
   eject(c,e.x,u,1.15,46);sparks(c,e.x,-39,u/40,1.25,true);
   if(b<32)energy(c,f.x+f.dir*(b<21?77:48),-263,b,.53*(1-ease((b-18)/14)),f.dir);
  }
  if(l>=0){
   const dest=d.x;
   if(l<12)tile(c,burst,l,4,820,420,dest-278,-129,556,144);
   eject(c,dest,l,.91,24);ripple(c,dest,0,l*.48,792,154);
   sparks(c,dest,3,l/20,.79,false);
   light(c,dest,-12,597,119,1-ease(l/14));
  }
 }
 c.restore();
}
// Camada de pressão e subgrave gerada uma vez, junto ao banco local.
let tones;
function prepare(ctx){
 if(!ctx||tones)return;
 tones=[.55,.45,1.32,.68].map((len,i)=>{
  const sr=ctx.sampleRate,buf=ctx.createBuffer(2,Math.ceil(sr*len),sr);
  for(let ch=0;ch<2;ch++){
   const out=buf.getChannelData(ch);
   let lp=0,bass=0,phase=0,hp=0;
   for(let k=0;k<out.length;k++){
    const t=k/sr,p=t/len,sweep=i===0;
    const a=sweep?ease(p)*ease((1-p)*9):min(1,k/136)*exp(-(i===2?2.25:3.5)*p)*ease(12*(1-p));
    const hz=sweep?46+87*p*p:40+i*2+120*exp(-t*47);
    phase+=2*PI*hz/sr;
    const v=rand()*2-1;lp+=.19*(v-lp);hp+=.04*(lp-hp);bass+=.008*(v-bass);
    const rumble=bass*6+sin(phase)*.66+.28*sin(phase*2)+.1*sin(phase*3.01);
    const noise=(lp-hp)*(.73+sin(t*64+ch)*.23)+.13*v;
    const l=sweep?sin(phase*4+ch*.35)*.26+noise+rumble*.5:rumble+noise*(1.6*exp(-t*27)+(i===2?.84:.24));
    out[k]=a*Math.tanh(l*1.52);
   }
  }
  return buf;
 });
}
function sound(sound,e,f,pan){
 if(!sound.ctx||V.prefs.mute||!V.prefs.sfx)return;
 prepare(sound.ctx);
 const tone=(i,vol)=>sound.play(tones[i],sound.sfx,sound.ctx.currentTime,vol,1,pan*.54);
 if(e.type==='activation'){tone(0,.25);f('edgeRock',.21,.69,.048,.25)}
 if(e.type==='fault'){tone(1,.4);f('floorHit',.42,.82);f('breakFx',.23,1.14,.032,.45)}
 if(e.type==='hit'||e.type==='counter'||e.type==='punish'){
  if(e.pillar){
   tone(2,.65);f('breakFx',.45,.64);f('gale',.31,.61,.06,-.18);
   f('stone',.4,.72,.17,.24);f('edgeRock',.22,.54,.34,-.21);f('air',.25,1.06,.71);
  }else{f('rise',.44,1.3,0,.25);f('bell',.12,1.38,.08)}
 }
 if(e.type==='seismicFall'){tone(3,.47);f('fallBody',.48,.81);f('stone',.31,.82,.035,-.2);f('floorHit',.31,.89)}
}
V.Epicentro={prepare,camera,sky,back,front,pose,sound,ativacao};
})();
