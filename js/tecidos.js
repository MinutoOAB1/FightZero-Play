/* Só a extremidade do acessório já desenhado. A dobra compartilha a
   mesma raiz e os mesmos deslocamentos entre Canvas e o corpo Pixi. */
(()=>{
 'use strict';
 const V=globalThis.V,{sin,min,max,abs,round,PI}=Math;
 const clamp=(v,m,M)=>min(M,max(m,v));
 // Período, massa, amplitude máxima em unidades do palco.
 const tecido=[[69,.91,13],[88,1.19,6],[75,1.2,3],[51,.66,9],[96,1.35,8],[62,.9,4]];
 const estados=new Set(['idle','walk','dash','jump','fall','guard','guardLow','crouch']);
 let enabled=true;
 function step(arena,fight){
   if(!enabled||!V.prefs.effects||V.movimentoReduzido()||fight.stop||fight.superFreeze||fight.inspector?.hold)return;
   const slots=arena.tecidos??=[null,null];
   for(let i=0;i<2;i++){
     const f=fight.active(i),spec=tecido[f.id];
     if(!spec){slots[i]=null;continue}
     let s=slots[i];
     if(!s||s.id!==f.id||abs(s.x-f.x)>135)
       s=slots[i]={id:f.id,dir:f.dir,x:f.x,y:f.y,vx:0,vy:0,pos:0,vel:0,phase:f.id+i*2.3,age:0,tip:0,mid:0};
     if(s.tick===arena.tick)continue;
     s.tick=arena.tick;
     const [period,mass,limit]=spec;
     const dx=f.x-s.x,dy=f.y-s.y;
     const drive=clamp((dy*.034-dx*f.dir*.03)/mass,-.82,.82);
     const kick=clamp(((dy-s.vy)*.032-(dx-s.vx)*f.dir*.027)/mass,-.9,.9);
     s.vel=(s.vel+(.16*(drive-s.pos)+.21*kick)/mass)*.74;
     s.pos=clamp(s.pos+s.vel,-1,1);
     if(f.dir!==s.dir){s.vel*=.3;s.pos*=.35}
     s.dir=f.dir;s.vx=dx;s.vy=dy;s.x=f.x;s.y=f.y;
     s.phase+=2*PI/period*(1+min(.8,(abs(dx)+abs(dy))*.037));
     // Atualização visual de dois em dois passos, como a arte da animação.
     if(!(s.age++%2)){
       s.tip=limit*clamp(.53*sin(s.phase-1.3)+.13*sin(s.phase*2.1)+.74*s.pos,-1,1);
       s.mid=limit*clamp(.32*sin(s.phase-.2)+.33*s.pos,-.55,.55);
     }
   }
 }
 const base=V.drawFighter;
 V.drawFighter=function(c,f,time,opts){
   const s=V.game?.arena?.tecidos?.[f.side];
   if(!enabled||!s||s.id!==f.id||!estados.has(f.state)||f.move||f.grip||!f.hp||!V.prefs.effects||V.movimentoReduzido())
     return base(c,f,time,opts);
   const old=c.drawImage;
   c.drawImage=function(img,...b){
     const zone=b.length===8&&b[7]>144&&V.PontasSoltas.get(f.id+'/'+round(b[0])+'/'+round(b[1])+'/'+round(b[2])+'/'+round(b[3]));
     if(!zone)return old.call(c,img,...b);
     c.drawImage=old;
     const [L,low,high]=zone,span=L*b[6],amp=min(1,span*.245/tecido[f.id][2]);
     if(span<6)return old.call(c,img,...b);
     s.last=zone;
     V.ImpulsoTecidoElenco.dobrar(c,img,b,false,L,low,high,s.tip*amp/span,s.mid*amp*2/span);
   };
   try{return base(c,f,time,opts)}finally{c.drawImage=old}
 };
 function toggle(g){
   enabled=!enabled;if(g.arena)g.arena.tecidos=null;
   g.notice('Vento nas roupas  ·  '+(enabled?'Ligado':'Desligado'));
 }
 V.Tecidos={step,toggle,get enabled(){return enabled}};
})();