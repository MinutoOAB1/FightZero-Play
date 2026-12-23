// A versão anterior ao Cartum escolhe a pose. Só se troca a chave do desenho.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 C.guarda19=M=>{
   const fixar=(anc,altura,h)=>Array.from({length:8},()=>[altura,anc,0,627*altura/h]);
   M[0].folego=fixar(.535,269,605);
   M[3].folego=fixar(.492,258,614);
   // A largura é dada pela mesma escala para a sola em todas as etapas.
   M[0].direto=[[258,.538],[257,.538],[256,.516],[258,.537]];
   M[3].direto=[[252,.502],[244,.491],[244,.467],[252,.493]];
   M[0].remate=[[185,.458],[178,.43],[207,.458,32],[193,.425,39]];
   M[3].remate=[[173,.39],[146,.353],[253,.367],[184,.406,43]];
   M[0].pique=[[200,.528],[206,.538,5],[209,.535],[204,.515]];
   M[3].pique=[[191,.508],[200,.49,4],[197,.499],[194,.475]];
   // A segunda mão abre por dois passos antes da descarga.
   // Projetar o alcance entre as duas posições da palma no mesmo eixo.
   M[0].ligar[5]=[247,.528];
   // Limitar a variação aparente do topo durante o voo. A trajetória
   // do eixo continua integralmente sob o controle da simulação R11.
   for(const id of [0,3]){
     const m=M[id],queda=id?239:250;
     m.voo[5][2]=queda-m.voo[5][0];
     m.voo[1][2]=queda+5-m.voo[1][0];
     m.salto[2][2]=queda+2-m.salto[2][0];
     m.arranque[0][2]=0;
     m.arranque[3][2]=0;
   }
   M[0].arco=[[265,.55,4],[189,.57,57],[235,.54,15],[218,.557]];
   M[3].arco=[[253,.536,4],[177,.52,54],[224,.498,14],[209,.508]];
 };
 // Ordem dos nomes de Brasa e Constelação. As mesmas entradas controlam
 // o cansaço a 28% de vida e o retorno à guarda depois dos cancelamentos.
 const brasa={g0:0,2:1,1:2,0:3,g3:4,g1:5,g2:6,r3:7};
 const astro={g0:1,g1:0,g2:2,g3:4,r3:5};
 C.repouso=f=>{
   const sec=(V.game?.fight?.frame??f.t??0)/60+(f.side??0)*.31;
   const neutral=f.state==='idle'?f:{...f,state:'idle'};
   const k=f.id===3?astro[V.guardaAstro19(neutral,sec)]:brasa[V.guardaBrasa19(neutral,sec)];
   return 'folego'+(k??0);
 };
})();
