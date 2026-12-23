// Rivals R30 • jogo principal. Um passo de combate equivale a 1/60 s.
(()=>{
 'use strict';
 const V=globalThis.V,{PI,sin,cos,max,min,abs,floor}=Math,TAU=2*PI;
 const clamp=x=>min(1,max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const eff=true;
 const ativo=f=>f?.ignicao!=null&&f?.endeavor&&f.move?.tecnica==='super';
 const warmup=[['heavy special',362,[1,24,74,84,85,90,98,105,114,128,137,147,156]],
  ['special',370,[1,8,15,22,31]],['front special',296,[1,10,13,23,34]],['down special',157,[1,5,9,18,30]],['team',295,[1,13,26,37,48,57,70,84]]];
 const weights=(f)=>smooth(f.ignicao/11)*(1-smooth((f.t-f.move.startup-13)/22));
 function shade(c,fight,arena){
   let k=0;
   for(let i=0;i<2;i++){const f=fight.active(i);if(ativo(f))k=max(k,weights(f))}
   if(k&&arena.cinema){c.save();c.globalAlpha*=k*(V.movimentoReduzido()?.26:.60);c.fillStyle='#03010a';c.fillRect(0,0,1600,900);c.restore()}
 }
 function camera(view,arena,fight){
   arena.fundo30=null;
   for(let i=0;i<2;i++){
    const f=fight.active(i);if(!ativo(f))continue;
    if(!arena.cinema||!arena.motion||fight.inspector||V.movimentoReduzido())return view;
    const pause=fight.superFreeze;
    if(pause?.prominence&&pause.camera30&&pause.age>=12)return pause.camera30;
    const p=fight.active(1-i),dist=abs(f.x-p.x),k=weights(f),mid=(p.x+f.x)/2;
    const z=max(view.z,min(view.z*(1+.15*k),1430/(dist+242),(view.y-65)/(max(f.y,p.y)+307)));
    const margin=max(0,740/z-112),left=max(f.x,p.x)-margin,right=min(f.x,p.x)+margin;
    const x=view.x+(mid-view.x)*.58*k;
    const result={...view,z,x:left>right?mid:max(left,min(right,x))};
    if(pause?.prominence&&pause.age>=12)pause.camera30=result;
    // Durante a sequência de acertos no solo, o enquadramento permanece
    // ancorado até o último impacto. O recuo reabre a câmera gradualmente.
    const d=f.t-f.move.startup;
    if(d<0)arena.ancora30=null;
    if(f.landed&&d>=5&&d<=15&&f.y===0&&p.y===0&&dist<=520){
      const a=arena.ancora30;
      if(!a||a.h!==f||a.p!==p||a.px!==p.x||a.xHero!==f.x)
        arena.ancora30={h:f,p,px:p.x,xHero:f.x,cam:result,age:12};
      arena.fundo30=arena.ancora30;
      return arena.fundo30.cam;
    }
    if(d>15&&d<24&&arena.ancora30?.h===f){
      const m=arena.ancora30.cam,w=smooth((d-15)/9);
      return {...result,x:m.x+(result.x-m.x)*w,y:m.y+(result.y-m.y)*w,z:m.z+(result.z-m.z)*w};
    }
    if(d>=24)arena.ancora30=null;
    return result;
   }
 }
 const sparks=[],tex=new Image();let seed=130;const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
 // As fagulhas do A são calculadas em tempo de preparação. O B lê 24
 // fotografias de uma simulação de Brasa.efkefc no Effekseer WebGL.
 if(eff)tex.src=V.chuva30;
 const init=async()=>{
   if(eff){await tex.decode();return}
   const p=Array.from({length:178},(_,i)=>({u:rand(),x:rand(),sign:i%2?-1:1,h:rand(),w:rand(),v:rand(),angle:rand(),period:i%3?12:24}));
   for(let i=0;i<24;i++){
    const a=document.createElement('canvas');a.width=736;a.height=512;const c=a.getContext('2d');
    for(const b of p){
      const t=(b.u+i/b.period)%1,alpha=sin(PI*t)**.6;
      const x=83+472*b.x+148*t,y=256+b.sign*(42+77*b.h+96*t*t);
      const l=(3+b.v**4*59)*alpha,dy=b.sign*l*(.06+.56*b.angle),w=.65+b.w*2.7;
      c.globalAlpha=alpha;c.fillStyle=b.v>.84?'#fff69b':b.h<.48?'#ffa512':'#ff5a16';
      c.beginPath();c.moveTo(x-l,y-dy);c.lineTo(x+2,y-w);c.lineTo(x+5,y);c.lineTo(x,y+w);c.fill();
      if(b.w>.76){c.fillStyle='#fffcd4';c.fillRect(x,y-1,3,2)}
    }
    sparks.push(await createImageBitmap(a));
   }
 };
 let ready;function prepare(){return ready??=init()}
 // A coroa acompanha os 520 pontos de alcance. O traço branco afina nas duas pontas.
 function beam(c,t,size,v){
   const y=-149,amp=size*(1+.05*sin(t*1.74)),a=40,b=520;
   c.save();c.translate(a,y);c.scale(1,amp);
   v.jets(c,-12,0,485,0,525,t);
   v.jets(c,-5,-9,483,2,406,t+4);
   for(let j=0;j<2;j++){
    c.save();c.scale(1,j?-1:1);
    for(let k=0;k<7;k++){
     const x=(k*71+t*19+j*53)%464,h=79+41*sin(k*36+t*.77),l=min(118,510-x);
     c.fillStyle=k%2?'#ec3908':'#ff8411';c.beginPath();c.moveTo(x-13,25);
     c.quadraticCurveTo(x+27,h,x+l,h+29);c.lineTo(x+l*.46,h*.57);c.lineTo(x+l,h*.64);c.lineTo(x,2);c.fill();
    }
    c.restore();
   }
   v.streak(c,-15,0,481,3,109,sin(t*.72)*9,t);
   v.streak(c,-16,5,479,-3,59,10*sin(t),t+2);
   c.fillStyle='#ffffe6';c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(157,-58,472,0);c.quadraticCurveTo(281,34,-22,0);c.fill();
   for(let j=0;j<3;j++){
     const q=(t*.069+j*.333)%1,x=q*459;
     v.volume(c,0,t+j*3,x,0,93+q*35,264+104*q,-.13,.92*sin(q*PI));
     c.strokeStyle='#fff68e';c.globalAlpha*=.91;c.lineWidth=2;
     c.beginPath();c.ellipse(x,0,22+8*q,81+66*q,.14,1.6,4.4);c.stroke();
   }
   v.volume(c,0,t,15,2,155,298,-.1,1);
   c.restore();
 }
 // Quatro desenhos recebem a pausa de contato. Manter a definição do
 // recorte até uma escala de três pixels por unidade de mundo.
 const contacts=new Map();
 function warmBeam(v){
   if(contacts.size||!v)return;
   for(const d of [0,5,10,15]){
     const a=document.createElement('canvas');a.width=1812;a.height=1596;
     const c=a.getContext('2d');c.setTransform(3,0,0,3,180,1245);c.globalAlpha=.93;
     beam(c,d,1,v);contacts.set(d,a);
   }
 }
 function paint(c,f,s,front,flash,fx,v){
   const age=f.ignicao,d=s.d,t=d<0?age:84+d;
   const u=smooth(age/77),x=35,y=-151;
   if(!front){
     v.volume(c,0,t,0,-143,155+268*u,146+281*u,t*.057,.52+.36*u);
     v.glow(c,20,y,153+83*u,196+77*u,.43+.21*u);
     if(d>=0)v.glow(c,267,y,376,270,.58);
     return;
   }
   if(d<0){
     const size=(39+129*u)*(1+.057*sin(t*.67))*(1-.50*smooth((t-73)/10));
     v.volume(c,0,t,x,y,size,size,-t*.08,.93);v.glow(c,x,y,.8*size,.8*size,.64);
     if(age>16&&age<82&&fx&&!V.movimentoReduzido()){
       c.strokeStyle='#ffdd64';c.lineWidth=2;c.beginPath();c.arc(x,y,52+(1-(age%22)/22)*110,t*.053,t*.053+4);c.stroke();
     }
     if(age===83){
       // A pincelada nasce na luva e ocupa apenas a última exposição.
       c.save();c.translate(28,-157);
       for(const [dy,w,l,col] of [[-9,12,112,'#f2400a'],[4,15,133,'#ffb21e'],[4,9,132,'#fffed8'],[13,3,87,'#fff2a2'],[-15,3,104,'#fff9df']]){
         c.beginPath();c.fillStyle=col;c.moveTo(-16,dy+w);
         c.quadraticCurveTo(12,dy-w*1.7,l,dy-7);
         c.lineTo(l*.48,dy+1);c.lineTo(l*.71,dy);c.lineTo(4,dy+w);c.closePath();c.fill();
       }
       c.restore();
     }
     return;
   }
   const size=1-smooth((d-17)/8);if(size<.01)return;
   const saved=contacts.get(d);
   if(saved&&size===1&&fx&&c.globalAlpha>.91){
     c.save();c.globalAlpha=1;c.drawImage(saved,-60,-415,604,532);c.restore();
   }else beam(c,d,size,v);
   if(d===0)v.glow(c,86,-149,124,148,.55*flash);
   if(fx&&!V.movimentoReduzido()){
     const n=d%24;
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=size;
     if(tex.complete&&tex.naturalWidth)c.drawImage(tex,n%4*736,(n>>2)*512,736,512,-83,y-256,736,512);
     c.restore();
   }
 }
 function dots(g,f,s){
   const age=f.ignicao,d=s.d,dir=f.dir;
   const t=d<0?age:84+d;
   for(let i=0;i<136*g.fx;i++){
     const q=(i*.618034+t*.047)%1,ang=i*2.39+t*.033,w=sin(q*PI),r=22+(1-q)*178;
     const x=d<0?28+r*cos(ang):46+465*q,y=d<0?-153+r*sin(ang):-149+sin(ang)*(76+63*w);
     g.dot(f.x+dir*x,-f.y+y,4+18*w,2+i%3,dir>0?(d<0?ang:sin(ang)*.32):PI-(d<0?ang:sin(ang)*.32),i%4?0xffb72b:0xfff2a1,w*s.amp);
   }
 }
 const sounds=new WeakMap();
 function prepareSound(a){
   if(!sounds.has(a))sounds.set(a,{
     impacto:V.decodeHD(a,V.pancada30),
     carga:V.decodeHD(a,V.pulso31.carga,2),
     disparo:V.decodeHD(a,V.pulso31.disparo,2)
   });
   return sounds.get(a);
 }
 // A carga termina no quadro de soltura. O disparo depende do relógio
 // do Super, não de dano, defesa ou pausas entre os quatro contatos.
 function syncSound(s,q){
   const disparo=q.age===q.frames;
   if(!disparo&&q.age!==q.frames-24)return;
   if(!s.ctx||V.prefs.mute||!V.prefs.sfx||document.hidden)return;
   const banco=prepareSound(s.ctx),pan=q.mask===3?0:q.mask===1?-.12:.12;
   const clip=disparo?banco.disparo:banco.carga;
   s.play(clip,s.sfx,s.ctx.currentTime+.001,disparo?1.12:.88,1,pan,clip.duration,.004,disparo?-pan:pan);
 }
 function sound(s,e,play){
   if(e.type==='super'){
     play('sub',.45,.62,.53);
     s.duck(2.22,.32);return true;
   }
   if(!e.damage||!['hit','counter','punish'].includes(e.type))return false;
   const end=e.hitIndex===4,first=e.hitIndex===1;
   if(s.ctx&&!V.prefs.mute&&V.prefs.sfx&&!document.hidden)
    s.play(prepareSound(s.ctx).impacto,s.sfx,s.ctx.currentTime+.001,end?.98:first?.77:.38,end?.86:first?1.07:1.46,e.side===0?.15:-.15);
   play('fzForte',end?.85:first?.68:.32,end?.72:1.13,.001);
   play('snap',end?.54:.31,end?.85:1.08,.007);
   if(end)play('sub',.64,.70,.021);
   s.duck(end?.49:.22,end?.31:.47);return true;
 }
 V.R30={eff,warmBeam,get ready(){return prepare()},paint,dots,camera,shade,warmup,sound,prepareSound,syncSound,
   partida:g=>g.fight?.active(0)?.endeavor||g.fight?.active(1)?.endeavor};
})();