/* Ruptura Integral • Kairo
   Os desenhos são registrados pela luva, pelo pé e pelo ponto atingido.
   A leitura ocorre nos dois planos da arena, sem avançar a simulação. */
(()=>{
 'use strict';
 const V=globalThis.V,P=V.Poderes,frames={"punho":[[0,0,418,418,-262,-211],[418,0,418,418,-255,-215],[836,0,418,418,-269,-219],[0,418,418,418,-267,-213],[418,418,418,418,-268,-213],[836,418,418,418,-276,-214],[0,836,418,418,-276,-213],[418,836,418,418,-268,-213],[836,836,418,418,-269,-213]],"solar":[[0,0,543,362,-504,-191],[543,0,543,362,-504,-197],[0,362,543,362,-504,-193],[543,362,543,362,-502,-193],[0,724,543,362,-504,-195],[543,724,543,362,-504,-195],[0,1086,543,362,-504,-194],[543,1086,543,362,-504,-188]],"chamine":[[0,0,443,443,-220,-427],[443,0,444,443,-221,-427],[887,0,443,443,-219,-427],[1330,0,444,443,-219,-427],[0,443,443,444,-220,-427],[443,443,444,444,-221,-427],[887,443,443,444,-219,-427],[1330,443,444,444,-219,-427]],"impacto":[[0,0,418,418,-209,-209],[418,0,418,418,-209,-209],[836,0,418,418,-209,-209],[0,418,418,418,-209,-209],[418,418,418,418,-209,-209],[836,418,418,418,-209,-209],[0,836,418,418,-209,-209],[418,836,418,418,-209,-209],[836,836,418,418,-209,-209]],"palma":[[0,0,341,768,-260,-360],[341,0,342,768,-247,-367],[683,0,341,768,-262,-357],[0,768,341,768,-291,-377],[341,768,342,768,-279,-371],[683,768,341,768,-285,-381]],"queda":[[0,0,418,418,-355,-365],[418,0,418,418,-347,-365],[836,0,418,418,-337,-365],[0,418,418,418,-345,-370],[418,418,418,418,-332,-362],[836,418,418,418,-347,-363],[0,836,418,418,-359,-369],[418,836,418,418,-338,-369],[836,836,418,418,-352,-369]],"passo":[[0,0,296,296,-252,-290],[296,0,295,296,-251,-290],[591,0,296,296,-252,-290],[887,0,295,296,-251,-290],[1182,0,293,296,-252,-290],[1475,0,299,296,-255,-290],[0,296,296,295,-280,-285],[296,296,295,295,-279,-285],[591,296,296,295,-280,-285],[887,296,296,295,-279,-285],[1183,296,295,295,-279,-285],[1478,296,296,295,-280,-285],[0,591,296,296,-280,-276],[296,591,295,296,-279,-276],[591,591,296,296,-280,-276],[887,591,296,296,-279,-276],[1183,591,295,296,-279,-276],[1478,591,296,296,-280,-276]]},sheets={};
 for(const key of Object.keys(frames)){
   sheets[key]=V.prancha('labareda_'+key,0);
 }
 const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,k)=>a+(b-a)*k;
 function ramp(a,b,x){const t=limit((x-a)/(b-a));return t*t*(3-2*t)}
 const at=(t,cuts)=>{let i=0;while(i<cuts.length&&t>=cuts[i])i++;return i};
 const ready=key=>F.enabled&&sheets[key]?.naturalWidth>0;
 function put(c,key,i,x,y,s,k=1,a=0){
   if(k<.005||!ready(key))return;
   const list=frames[key], [sx,sy,w,h,dx,dy]=list[limit(Math.floor(i),0,list.length-1)];
   c.save();c.globalAlpha*=limit(k);
   c.translate(x,y);if(a)c.rotate(a);
   V.Pranchas.efeito(c,sheets[key],sx,sy,w,h,dx*s,dy*s,w*s,h*s);
   c.restore();
 }
 function halo(c,x,y,w,h,a){
   if(a<.01)return;
   c.save();c.globalAlpha*=limit(a);c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'#fff0a5');g.addColorStop(.15,'#ffc243');g.addColorStop(.48,'#ff501195');g.addColorStop(1,'#ff330000');
   c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 // Um único avanço por passo de jogo. A ponta do ataque fica firme durante
 // o hit stop, enquanto a borda da chama e as partículas continuam vivas.
 function clock(f){
   const h=f.rupturaHit;
   if(!h||V.game?.page!=='play')return 0;
   return limit(V.game.fight.frame-h.at,0,h.total);
 }
 function local(c,f,fx){
   c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);c.globalAlpha*=fx;
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 }
 function mask(c,x,y,rx,ry){
   c.beginPath();c.rect(-900,-900,1800,1800);c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.clip('evenodd');
 }
 const power={special:'punho',rush:'solar',skill:'chamine',assist:'solar',alt:'chamine'};
 const original=P.draw,impact=P.impact;
 P.draw=function(c,f,tick,fx,front,flash=.6){
   const id=f.move.id,key=power[id];
   if(f.id!==0||!ready(key))return original.call(this,c,f,tick,fx,front,flash);
   if(!fx)return;
   const assist=id==='assist'||id==='alt',m=f.move,t=f.t-m.startup;
   const stop=clock(f),age=t+stop*.39,alive=1-ramp(m.active+4,m.active+13,age);
   if(!alive)return;
   // Com o Pixi, as brasas acompanham a luva no lote de partículas.
   if(!V.Eclipse?.active&&front){
     c.save();c.globalAlpha*=key==='chamine'?.51:.34;
     original.call(this,c,f,tick,fx,front,flash);c.restore();
   }
   local(c,f,fx*alive);
   if(assist){c.translate(0,-9);c.scale(.92,.92);c.globalAlpha*=.79}
   const mao=V.Cartum?.emissao?.local(f);
   const launch=ramp(-5,0,t),back=ramp(m.active,m.active+8,t),heat=ramp(-m.startup-1,-1,t);
   if(key==='punho'){
     const x=mao?mao.x:m.air?mix(35,126,launch):t<0?mix(28,80,ramp(-8,0,t)):mix(107,92,back);
     const y=mao?mao.y:m.air?-107:t<0?mix(-144,-109,ramp(-7,0,t)):mix(-104,-144,back);
     const i=at(age,[-6,-4,-2,0,2,5,8,12]);
     const s=(.324+.172*launch)*(m.air?.86:1);
     if(!front){
       put(c,key,i,x,y,s,.96);
       if(!m.air)halo(c,69,-4,161,20,.57*heat*flash);
     }else{
       // A órbita envolve apenas a luva, deixando o rosto e os dedos livres.
       mask(c,36,-196,49,43);
       mask(c,x,y,17+13*launch,15+12*launch);
       put(c,key,i,x,y,s,.94);
       halo(c,x+37,y-5,51,55,launch*.32*flash);
     }
   }else if(key==='solar'){
     const i=at(age,[-8,-6,-3,0,4,7,11]);
     const h=1-back;
     const reach=mao?.x??(mix(20,141,launch)-32*back);
     const shoulder=mao?.y??(mix(-109,-151,launch)+36*back);
     if(!front){
       put(c,key,i,reach,shoulder,.65+.18*launch,.97,-.065);
       halo(c,reach,shoulder,94,69,.82*flash*launch*h);
     }else{
       // Une o fim da esteira à luva por fora da silhueta.
       c.save();c.beginPath();c.rect(reach-44,-340,190,324);c.clip();
       put(c,'punho',at(age,[-6,-4,-2,0,2,5,8,12]),reach+4,shoulder-5,.345,.83*launch);
       c.restore();
       put(c,'passo',limit(f.t+stop*.34-2,0,17),-32,-2,.44,.85*heat*(1-ramp(2,9,t)));
     }
   }else{
     const i=at(age,[-5,-3,0,3,6,10,14]);
     const s=.65+.31*launch;
     const x=mao?limit(mao.x,56,104):56+9*launch;
     if(!front){
       halo(c,48,-4,208,34,.65*flash*heat);
       put(c,key,i,x,0,s,.99);
     }else{
       // A borda do fogo acompanha o braço pelo lado externo da silhueta.
       mask(c,23,-189,56,60);
       c.beginPath();c.moveTo(-230,4);c.lineTo(-190,-23);
       c.bezierCurveTo(102,-30,147,-117,88,-264);c.lineTo(9,-397);
       c.lineTo(210,-440);c.lineTo(287,4);c.closePath();c.clip();
       put(c,key,i,x,0,s,.99);
       put(c,'passo',limit(f.t+stop*.4-2,0,17),112,-3,.58,.67*heat);
     }
   }
   c.restore();
 };
 P.impact=function(c,e,fx,front,flash=.6){
   if(e.id!==0||!ready('impacto'))return impact.call(this,c,e,fx,front,flash);
   if(!(e.damage>0)||!fx)return;
   const t=e.age,k=t/e.life,up=power[e.move]==='chamine',dash=power[e.move]==='solar';
   c.save();c.globalAlpha*=front?.47:.39;
   impact.call(this,c,e,fx,front,flash);c.restore();
   const direction=e.dir||1;
   c.save();c.translate(e.x,-e.y);c.scale(direction,1);
   c.globalAlpha*=fx;
   const frame=at(t,[1,2,3,4,5,7,9,11]);
   const s=(dash?.565:up?.49:.45)*(.87+.33*ramp(0,8,t));
   const angle=up?-1.14:dash?-.11:.14;
   if(!front){
     halo(c,0,0,151,125,flash*(1-k)*.8);
     if(frame>=2)put(c,'impacto',frame,0,0,s*1.43,.68*(1-k),angle);
   }else{
     put(c,'impacto',frame,0,up?-2.6*t:0,s,(.54+.43*flash)*(1-ramp(.61,1,k)),angle);
   }
   c.restore();
 };
 // Os dois finais são golpes diretos. Suas estrelas e o dano continuam
 // sendo controlados pela camada de contato da Ruptura.
 function final(c,f,fx,front,flash){
   if(!fx||f.id||!f.move?.ender||f.state!=='attack'||!F.enabled)return false;
   const air=f.move.id==='fallFinish',key=air?'queda':'palma';
   if(!ready(key))return false;
   const t=f.t-f.move.startup,age=t+.32*clock(f);
   if(age<-5||age>14)return true;
   const foe=V.game.fight?.active(1-f.side);
   const gap=foe?Math.abs(f.x-foe.x):175;
   const mao=V.Cartum?.emissao?.local(f);
   const x=mao?mao.x:air?132+limit(gap-145,-14,43):125+limit(gap-149,-6,53);
   const y=mao?.y??(air?-74:-146);
   const k=ramp(-6,0,t)*(1-ramp(7,14,age));
   local(c,f,fx);
   if(!front)halo(c,x,y,112,115,.73*k*flash);
   if(air){
     const i=at(age,[-4,-2,0,2,4,6,8,11]);
     if(front){mask(c,19,-169,59,64);mask(c,x-9,y-5,29,26)}
     put(c,key,i,x+9,y+4,.59,(front?.53:1)*(1-ramp(9,14,age)));
   }else{
     const i=at(age,[-2,0,3,6,9]);
     if(front)mask(c,x-14,y,22,28);
     put(c,key,i,x+15,y,.403,(front?.85:1)*(1-ramp(9,14,age)));
   }
   c.restore();return true;
 }
 function step(c,e,fx,front,flash){
   if(front||!fx||!ready('passo')||e.id!==0)return;
   const alpha=1-ramp(11,18,e.age);
   c.save();c.translate(e.x,e.air?112-e.y:0);c.scale(e.dir,1);
   c.globalAlpha*=fx*alpha;
   halo(c,-41,-24,149,67,flash*alpha*.54);
   put(c,'passo',e.age,0,-3,e.air?.56:.68,.96,e.air?.22:0);
   c.restore();
 }
 const F=V.Fornalha={sheets,frames,enabled:true,final,step};
})();
