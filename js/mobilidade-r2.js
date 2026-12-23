// Impulso horizontal por passo fixo de 60 Hz. Mantém as velocidades máximas,
// o tempo de guarda, o toque curto e a perseguição confirmada.
(()=>{
 'use strict';
 const V=globalThis.V,F=V.Fight.prototype,control=F.control;
 const passoSael=[.62,.78,.56]; // Arranque, inversão e frenagem na caminhada.
 const profile=V.MobilidadeR2=[
   // arranque, giro, freio, direção no ar, corrida, freio no ar, freio da corrida
   [.69,.57,.31,1.04,.34,.90,.97], // Kairo conserva o embalo.
   [.51,.42,.25,.93,.23,.78,.89], // Nyra desliza e precisa antecipar a parada.
   [...passoSael,.72,.17,.62,.81], // Orun e Endeavor mantêm a corrida e o controle no ar.
   [.93,.86,.61,1.21,.55,1.23,1.13], // Lume corrige rápido no ar.
   [...passoSael,.98,.35,1.14,1.19], // Sael freia para responder.
   [.81,.64,.42,1.12,.46,1.02,1.04] // Íon acelera em deslocamentos curtos.
 ];
 const walk=new Set(['idle','guard','walk']);
 const approach=(v,to,step)=>v<to?Math.min(v+step,to):Math.max(v-step,to);
 F.control=function(s){
   if(!V.recursos?.fisica)return control.call(this,s);
   const f=this.active(s),before=f.state,v=f.vx,running=f.rupturaRun;
   control.call(this,s);
   if(this.active(s)!==f)return;
   // perform() zera a velocidade ao comprometer um golpe no chão.
   // Guardar só a entrada do próprio ataque. Um cancelamento não pode
   // receber o embalo da corrida anterior uma segunda vez.
   if(f.state!=='attack')f.entradaR4=0;
   else if(!f.t)f.entradaR4=!f.y&&walk.has(before)?v:0;
   if(f.rupturaDodge||f.rupturaStep||f.pursuit)return;
   const [initial,turn,stop,air,run,airBrake,runBrake]=profile[f.id],speed=V.roster[V.idLutador(f)].speed;
   const h=this.inputs[s].held||{},dir=+!!h.right-+!!h.left;
   if(f.y>0&&(before==='jump'||before==='fall')&&(f.state==='jump'||f.state==='fall')){
     const dest=dir*V.impulseSpeed(f)*1.2;
     f.vx=approach(v,dest,Math.abs(f.vx-v)*(dir?air:airBrake));
     return;
   }
   if(f.y||f.vy||!walk.has(f.state)||!walk.has(before))return;
   if(f.rupturaRun&&running){
     f.vx=approach(v,f.vx,V.impulseSpeed(f)*run);
   }else if(f.state==='idle'&&f.rupturaBrake&&!dir){
     // No último passo o freio-base encerra a corrida. Não deixar
     // velocidade residual atravessar a passagem para o repouso.
     f.vx=f.rupturaBrake>1?approach(v,0,V.ruptura[f.id].brake*runBrake):0;
   }else if((f.state==='walk'||f.state==='guard')&&!f.rupturaRun&&dir&&f.vx){
     // A inversão já se desloca na direção pedida no primeiro passo.
     if(v*dir<0)f.vx=turn*f.vx;
     else f.vx=approach(v,f.vx,speed*initial);
   }else if(f.state==='idle'&&!f.rupturaTap&&!f.rupturaBrake&&!running&&!dir&&before!=='guard'){
     // Saída curta e limitada. Nunca prolongar a guarda nem empurrar um rival próximo.
     const other=this.active(1-s);
     if((other.x-f.x)*Math.sign(v)>V.rules.body+Math.abs(v)+5&&Math.abs(v)<=speed+.01)
       f.vx=approach(v,0,speed*stop);
   }
 };
})();
