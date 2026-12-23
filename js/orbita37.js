// Órbita do Vendaval. Só o primeiro soco usa a caixa de ataque. Os pulsos
// posteriores repartem o dano já calculado, inclusive contra-ataque e punição.
(()=>{
 'use strict';
 const V=globalThis.V,R=V.rules,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x)),mix=(x,y,p)=>x+(y-x)*ease(p);
 const hit=e=>e.move==='super'&&e.id===3&&['hit','counter','punish'].includes(e.type)&&e.damage>0;
 const freeze=(q,start,end)=>({orbita:true,age:0,frames:end-start,mask:1<<q.side,from:start});
 const bounds=x=>clamp(x,R.margin,R.width-R.margin);
 function open(g) {
   // Duas ativações simultâneas continuam a usar a resolução de trocas do motor.
   let s=-1;
   for(let i=0;i<2;i++){
     const f=g.active(i);
     if(f.move?.id!=='super'||f.t!==0||f.state!=='attack')continue;
     if(f.id!==3||s!==-1)return false;
     s=i;
   }
   if(s<0||!V.Lume37)return false;
   const a=g.active(s),b=g.active(1-s);
   const q=g.orbita37={side:s,t:0,dir:a.dir,start:a.x,phase:'opening',
      actor:a,foe:b,count:0,lastHit:-1,move:a.move};
   g.superFreeze=freeze(q,0,38);
   g.stop=0;a.vx=0;
   return true;
 }
 function pulse(g,q,i){
   const a=q.actor,b=q.foe,combo=g.combo[q.side];
   q.lastHit=q.t;q.count=i+1;
   // 23 + 23 + 13 × 6 + 126 = 250. Usar o acumulado evita perdas de arredondamento.
   const units=i===0?23:i===15?250:46+6*(i-1);
   const part=Math.round(q.damage*units/250);
   const next=Math.max(g.practice?1:i===15?0:1,q.hp-part);
   const change=b.hp-next;
   b.hp=next;b.lastDamage=change;
   combo.damage=q.previousDamage+part;
   combo.extra37=i;combo.timer=R.comboDisplay;
   // A regra de limite e o redutor de combo enxergam uma única técnica paga.
   if(i)g.emit('orbita',a,'super','',{index:i+1,damage:change,dir:a.dir,x:b.x,y:b.y+157});
 }
 function position(q){
   const a=q.actor,b=q.foe,t=q.t,r=V.Lume37.route(t);
   // Abrir espaço para a passagem pelo lado de trás mesmo em uma parede.
   const x=mix(q.origin,q.base,(t-49)/9);
   q.anchor=x;
   const ax=bounds(x+q.dir*(r.x-1070)),bx=bounds(x+q.dir*(r.bx-1070));
   a.vx=ax-a.x;a.x=ax;a.y=r.y;a.vy=0;a.dir=r.dir*q.dir;
   b.vx=bx-b.x;b.x=bx;b.y=mix(q.y,r.by,(t-49)/6);b.vy=0;b.dir=r.bdir*q.dir;
 }
 function after(g){
   const q=g.orbita37;
   if(!q||q.phase!=='approach')return;
   const a=q.actor,b=q.foe;
   if(a.move!==q.move||a.state!=='attack'||a.hp<=0||g.active(q.side)!==a||g.active(1-q.side)!==b){
     g.orbita37=null;return;
   }
   q.t=38+Math.min(11,a.t);
   const e=g.events.find(e=>e.side===q.side&&hit(e));
   if(!e){
     if(a.spent||a.phase==='recovery'||a.t>=a.move.startup+a.move.active){
       q.phase='exit';q.t=49;q.blocked=true;
     }
     return;
   }
   // Uma troca que interrompeu a atacante ou rompeu o limite não vira captura.
   if(!a.landed||b.state!=='hit'||g.combo[q.side].hits>=R.maxHits){g.orbita37=null;return}
   const c=g.combo[q.side];
   q.phase='combo';q.t=49;q.y=b.y;q.origin=b.x;q.base=clamp(b.x,R.margin+421,R.width-R.margin-421);
   q.damage=e.damage;q.previousDamage=c.damage-e.damage;q.hp=q.before;
   b.hp=q.hp;b.recoil=null;b.vx=b.vy=0;
   a.vx=0;a.rupturaHit=null;
   g.stop=0;g.forjaSlow=0;
   for(const team of g.teams)team.queued=null;
   position(q);pulse(g,q,0);
   e.orbita37=true;e.damage=b.lastDamage;
 }
 function advance(g){
   const q=g.orbita37;
   if(!q)return false;
   if(g.active(q.side)!==q.actor||g.active(1-q.side)!==q.foe||g.winner!==null||g.transition){
     if(g.superFreeze?.orbita)g.superFreeze=null;
     g.orbita37=null;return false;
   }
   if(q.phase==='exit'){
      // Até num nocaute, a queda deve chegar ao chão antes de results() zerar vx.
      if(q.finishing){
        const b=q.foe;
        g.events=[];g.pulsoContato=null;
        q.t++;g.frame++;b.t++;b.remaining--;
        g.physics(b);
        if(!b.y){g.orbita37=null;g.results()}
        return true;
      }
      if(++q.t>=(q.blocked?78:V.Lume37.duration)||q.actor.move!==q.move)g.orbita37=null;
      return false;
   }
   if(q.phase==='approach'){
     q.before=q.foe.hp;
     if(g.superFreeze)g.orbita37=null;
     return false;
   }
   g.events=[];g.pulsoContato=null;
   q.t++;
   if(q.phase==='opening'){
      if(++g.superFreeze.age>=38){g.superFreeze=null;q.phase='approach'}
      return true;
   }
   if(q.t===158)g.superFreeze=freeze(q,158,214);
   if(q.t===216)g.superFreeze=freeze(q,216,V.Lume37.launch);
   if(g.superFreeze?.orbita){
     const pause=g.superFreeze;
     pause.age=q.t-pause.from;
     if(pause.age>=pause.frames)g.superFreeze=null;
   }
   if(!g.superFreeze)g.frame++;
   const a=q.actor,b=q.foe;
   if(q.t<V.Lume37.launch){
     position(q);
     const i=V.Lume37.hits.indexOf(q.t);
     if(i>0)pulse(g,q,i);
     return true;
   }
   // A partir do lançamento, colisões, gravidade, queda e KO voltam ao motor.
   q.phase='exit';
   a.dir=q.dir;a.t=a.move.startup+a.move.active;a.remaining=V.Lume37.duration-q.t;
   a.phase='recovery';a.vx=a.vy=a.y=0;a.spent=true;
   Object.assign(b,{x:bounds(q.base+q.dir*50),y:3+V.Lume37.alturaFinal(b.endeavor?6:b.id),dir:-q.dir,t:0,remaining:73,
      vx:q.dir*17.8,vy:21.5,inv:0,atritoR2:.976,recoil:null,airTech:false});
   g.combo[q.side].timer=R.comboDisplay;
   q.finishing=!g.practice&&b.hp===0;
   return true;
 }
 V.Orbita37={open,advance,after};
})();
