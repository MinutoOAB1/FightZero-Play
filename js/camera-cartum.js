// O cenário, as sombras, os efeitos e os
// corpos recebem uma única projeção em coordenadas de arena (1600 × 900).
(()=>{
 'use strict';
 const V=globalThis.V,{max,min}=Math,clamp=(v,a,b)=>max(a,min(b,v));
 const cartum=V.Cartum??={on:true};
 cartum.dupla=dupla;
 cartum.hide=g=>g.mode==='training'&&!g.info&&!g.fight.inspector&&dupla(g.stage,g.fight);
 cartum.toggle=g=>{cartum.camera=cartum.camera===false;g.redraw=true;
   g.notice(cartum.camera?'Câmera próxima':'Câmera de combate')};
 const planos=new WeakMap(),camera=V.CameraR2;
 const {update,frame}=camera;
 const amplos=new Set(['team','titan','super']);
 const grande=f=>f.estopim||f.lancamento||amplos.has(f.move?.id);
 const margem=fight=>fight.practice&&(V.game?.info||fight.inspector)?242:V.game?.mode==='training'&&!V.game.info?49:144;
 function dupla(stage,fight){
   if(fight.transition)return false;
   return !!(fight.active(0)&&fight.active(1));
 }
 // Não encostar em arena.camera. Ela continua acompanhando a partida
 // original e pode voltar ao visor no próprio quadro da alternância.
 function acompanhar(arena,fight){
   const a=fight.active(0),b=fight.active(1),l=min(a.x,b.x),r=max(a.x,b.x);
   const topo=margem(fight);
   const anterior=planos.get(arena);
   const p=anterior?.topo===topo?anterior:null;
   const ar=max(0,a.y,b.y),subida=max(ar,a.y+max(0,a.vy||0)*2.65,b.y+max(0,b.vy||0)*2.65);
   const longe=max(0,((b.vx||0)-(a.vx||0))*Math.sign(b.x-a.x));
   const piso=topo===49?831+min(16,ar*.10):781;
   const y=p?p.y+(piso-p.y)*.19:piso;
   // 268 × 2,28 = 611 pixels na guarda de Kairo. A margem para a fita é
   // reservada nos dois lados, inclusive se os lutadores trocarem de lado.
   const margemVertical=a.id===2||b.id===2?289:271;
   const altura=ar+margemVertical, teto=min((y-topo)/altura,1554/(r-l+310));
   const efeito=grande(a)||grande(b)||fight.grip?1.74:
       a.move?.id==='special'||b.move?.id==='special'?2.055:2.28;
   const meta=min(efeito,1536/(r-l+306+2*longe),(y-topo-8)/(subida+margemVertical));
   // Antecipar a subida, manter o ápice e fechar a câmera mais devagar
   // na aterrissagem. Pequenos recuos continuam com escala constante.
   const z=p?min(teto,p.z+(meta-p.z)*(meta<p.z ? .27 : .102)):min(teto,meta);
   const meio=(l+r)*.5,limite=777/z-155;
   const x=clamp(p?p.x+clamp((meio-p.x)*.22,-20,20):meio,r-limite,l+limite);
   const plano={x,y,z,topo,teto,l,r};
   planos.set(arena,plano);
   return plano;
 }
 camera.update=function(arena,fight){
   update(arena,fight);
   if(dupla(arena.stage,fight))acompanhar(arena,fight);
   else planos.delete(arena);
 };
 camera.frame=function(arena,fight,base){
   const original=frame(arena,fight,base);
   if(!V.Cartum.on||V.Cartum.camera===false||!dupla(arena.stage,fight)||!arena.camera)return original;
   let q=planos.get(arena);
   if(q?.topo!==margem(fight))q=acompanhar(arena,fight);
   const anterior=arena.camera;
   // A câmera cinematográfica já recebeu as pancadas e o tremor neste
   // quadro. Manter esse deslocamento em pixels mesmo no plano próximo.
   const corte=arena.solView&&arena.cinema?clamp(arena.solView.weight,0,1):0;
   const peso=1-corte*corte*(3-2*corte);
   const z=min(q.teto,q.z+clamp(original.z-anterior.z,-.26,.12));
   const largura=788/z-150;
   const x=clamp(q.x+(original.x-anterior.x)*anterior.z/z,q.r-largura,q.l+largura);
   const y=q.y+original.y-anterior.y;
   if(peso===1)return {x,y,z};
   return {...original,x:original.x+(x-original.x)*peso,
      y:original.y+(y-original.y)*peso,z:original.z+(z-original.z)*peso};
 };
})();
