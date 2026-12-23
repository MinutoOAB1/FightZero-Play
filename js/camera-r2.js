// Correções cinematográficas no espaço do palco, calculadas uma vez por passo.
(()=>{
 'use strict';
 const V=globalThis.V,{min,max,abs,sin,PI}=Math,clamp=(x,a,b)=>min(b,max(a,x));
 // avanço sobre o ponto alvo, altura, aproximação e abertura na fase ativa
 const plans=[[.18,9,.074,.045],[.29,17,.055,.065],[.13,6,.035,.093],
              [.10,27,.032,.078],[.22,12,.098,.055],[.24,16,.043,.086]];
 function update(arena,fight){
   if(!V.recursos?.camera||arena.ambiente?.reduzido()||!arena.motion||arena.cinema===false){
     arena.r2Cine=null;return;
   }
   const state=arena.r2Cine??={dx:0,dy:0,zoom:0};
   const subjects=[fight.active(0),fight.active(1)];
   const [a,b]=subjects;
   const center=(a.x+b.x)*.5;
   let dx=0,dy=0,z=0,blend=.22,weight=0;
   for(const f of subjects){
     const m=f.move,q=f.convergence;
     if(!q||!m||m.id!=='team'||f.state!=='attack')continue;
     const [pan,height,press,open]=plans[f.id],age=f.t-m.startup;
     const ramp=clamp((f.t+1)/m.startup,0,1);
     const u=clamp((age+4)/7,0,1),ease=u*u*(3-2*u);
     const k=(1-clamp((age-m.active)/max(1,m.recovery*.67),0,1))*(.45+.55*ramp);
     const target=f.id===1?q.aim:f.id===5&&q.boost?(q.node+q.aim)/2:(q.from+q.to)/2;
     dx+=clamp(((Number.isFinite(target)?target:center)-center)*pan,-59,59)*k;
     dy+=height*k*(.55+.45*ease);z+=(press-(press+open)*ease)*k;weight++;
   }
   if(weight>1){dx/=weight;dy/=weight;z/=weight}
   if(fight.grip){
     const q=fight.grip,apex=sin(PI*q.age/q.land);
     dx-=apex*q.dir*(q.orun?44:32);dy+=14*apex;
     z+=.075*apex-.13*clamp((q.age-q.release+4)/10,0,1)*apex;
   }
   const beat=arena.events.find(e=>e.type==='ko')||arena.events.find(e=>e.type==='counter'||e.type==='punish'||e.type==='wallBounce'||e.type==='perfect');
   if(beat){
     const ko=beat.type==='ko',k=(1-beat.age/beat.life)**2;
     dx+=clamp(beat.x-center,-180,180)*(ko?.48:.23)*k;
     dy+=k*(ko?21:6);
     z+=k*(ko?.138:.062);blend=ko?.24:.38;
   }
   state.dx+=(dx-state.dx)*blend;state.dy+=(dy-state.dy)*blend;state.zoom+=(z-state.zoom)*blend;
   if(!weight&&!fight.grip&&!beat&&abs(state.dx)+abs(state.dy)+abs(state.zoom)*100<.035)arena.r2Cine=null;
 }
 function frame(arena,fight,base){
   const q=arena.r2Cine;
   if(!q||!arena.cinema||!arena.motion||fight.superFreeze||arena.solView||fight.inspector||!V.recursos?.camera)return base;
   const a=fight.active(0),b=fight.active(1),left=min(a.x,b.x),right=max(a.x,b.x);
   const top=fight.practice?233:176;
   const k=arena.motion,y=min(785,base.y+q.dy*k);
   const z=max(.45,min(base.z+q.zoom*k,(y-top)/(max(a.y,b.y)+269),1280/max(right-left,1)));
   const x=clamp(base.x+q.dx*k,right-640/z,left+640/z);
   return {x,y,z};
 }
 V.CameraR2={update,frame};
})();
