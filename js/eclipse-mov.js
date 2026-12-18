/* Eclipse · coordenadas locais à base da pose. As compensações são feitas
   só ao desenhar. Não alteram f.x, f.y, o apoio do golpe nem as caixas. */
(()=>{
 'use strict';
 const V=globalThis.V;
 const {min,max,abs,floor,sin,PI}=Math;
 const cap=(v,a,b)=>min(b,max(a,v));
 const ease=v=>(v=cap(v,0,1),v*v*(3-2*v));
 // Mediana horizontal do tronco e meio da silhueta nas 13 poses do arco.
 // Valores lidos das pranchas Prisma previamente. Sem ler pixels na luta.
 // turn: esquiva 4–11 e retorno 15. plant: sete passos do pouso do Pulso.
 const marks=[
  {x:[19,23,24,19,13,16,21,15,12,16,13,11,10],h:[119,127,129,134,136,144,144,145,132,132,126,123,114],turn:[-3,4,7,7,-19,-20,-25,-12,-1],plant:[15,16,12,9,7,1,3],idle:-3},
  {x:[14,15,9,12,12,12,10,13,3,10,4,-2,-5],h:[129,135,138,146,154,155,153,145,136,135,134,131,120],turn:[15,19,23,11,-8,-11,-18,-7,18],plant:[10,15,9,5,4,5,10],idle:-16},
  {x:[19,22,22,14,9,12,12,11,7,11,12,14,6],h:[139,147,147,149,156,165,171,165,146,143,140,140,131],turn:[4,11,23,8,-19,-24,-24,-13,6],plant:[10,19,8,24,9,-4,-1],idle:-2},
  {x:[9,16,17,15,12,12,11,11,11,17,12,11,-2],h:[120,128,130,137,135,152,153,144,128,129,125,120,113],turn:[-7,12,17,2,-18,-23,-26,-14,-2],plant:[15,12,2,10,-5,-11,-5],idle:-4},
  {x:[11,8,5,7,9,6,3,-2,-6,-5,-2,-3,-3],h:[126,131,135,137,144,148,153,146,133,133,129,129,117],turn:[-1,16,29,6,3,6,13,-3,4],plant:[11,7,10,1,-2,-2,0],idle:-13},
  {x:[20,22,20,15,7,8,6,5,5,8,6,5,-5],h:[127,135,135,141,146,151,154,148,135,133,129,129,119],turn:[1,11,16,8,-8,-12,-6,1,12],plant:[6,12,4,5,8,-8,-4],idle:2}
 ];
 const salto=[-1,0,2,4,6,8,11],curva=[1,3,5,7,9,10,12];
 // Centro local do tronco nas quatro poses de cada caminhada.
 // O recuo usa a mesma âncora e a mesma ordem inversa dos desenhos.
 const walk=[[5,-11,6,2],[-19,-30,-4,-13],[1,-14,5,-7],[8,-4,1,-1],[-12,-21,-11,-4],[7,-10,8,-5]];
 const rest=[null,[-21,-16,-25,-29],[0,-2,5,0],null,[-11,-13,-17,-24],[4,2,-4,-5]];
 const run=[[9,16,13,23,25,12],[27,12,27],[41,22,41],[22,20,19,15,20,14],[7,3,7],[39,30,39]];
 const retreat=[[-14,-14,-14,10,10,10,10,10,-2,-2,-12,-12],null,null,[-10,-10,-10,6,6,6,6,6,-1,-1,11,11]];
 function passada(c,f,t){
   const id=f.id,m=marks[id],old=id!==0&&id!==3;
   let center,goal,gain=.8;
   if(f.state==='dash'||f.rupturaRun){
     const rev=!!f.backstep&&!f.rupturaRun;
     center=rev&&retreat[id]?retreat[id][t%12]:run[id][floor(t/(old?4:2))%run[id].length];
     const follow=f.rupturaRun?1:sin(PI*(t+.5)/V.rules.dash);
     goal=m.idle+(rev?-7:15)*follow;
   }else{
     center=walk[id][V.Passos.fase(f)];
     goal=m.idle*.84;
     // As folhas Astro têm maior distância entre os pivôs dos recortes.
     if(old)gain=.9;
   }
   c.translate(cap((goal-center)*gain,-30,27),0);
 }
 function apoio(c,f,tag,k){
   const m=marks[f.id];
   if(!m)return;
   if(tag==='repouso'){
     const center=rest[f.id]?.[k];
     if(center!=null)c.translate(cap((m.idle-center)*.78,-8,10),0);
     return;
   }
   if(tag==='ignicao'){passada(c,f,k);return}
   if(f.state==='dash'&&f.rupturaDodge==='ground'){
     const center=m.turn[k===15?8:k-4];
     if(center==null)return;
     const progress=(f.t+1)/max(1,f.t+f.remaining);
     const goal=m.idle+(f.backstep?-13:13)*sin(PI*progress);
     c.translate(cap((goal-center)*.8,-29,23),0);
     return;
   }
   const contact=f.passada?.impacto;
   if(f.y<=0){
     if(contact!=null&&contact<7&&(f.state==='idle'||f.move?.air)){
       const goal=m.idle+(9-m.idle)*(1-ease(contact/6));
       c.translate(cap((goal-m.plant[contact])*.81,-21,18),0);
     }
     return;
   }
   const i=tag.startsWith('salto')?salto[k]:tag.startsWith('curva')?curva[k]:-1;
   if(!(i>=0)||f.defesa?.acao==='airTech')return;
   const evade=f.rupturaDodge==='air';
   if(!evade&&f.state!=='jump'&&f.state!=='fall'&&!(f.move?.air&&f.phase==='recovery'))return;
   // Apoio comum durante a retração das pernas. O deslocamento não depende
   // do FPS nem de qual jogador está à esquerda. O eixo Y volta à base no chão.
   const u=ease(1-abs(f.vy)/22);
   const lean=evade?(f.backstep?-7:8)*sin(PI*(f.t+.5)/max(1,f.t+f.remaining)):0;
   const x=6+u*3+lean+cap(f.dir*f.vx*.28,-3,3);
   const y=m.h[0]+u*19;
   c.translate(cap((x-m.x[i])*.86,-17,19),cap(m.h[i]-y,-19,16)*ease(f.y/54));
 }
 V.EclipseMov={apoio};
})();
