/* Impulso • Kairo, Prisma 2.5D. Exposição em passos do golpe. Não cria um
   relógio, quadro de simulação ou espera entre o botão e o ataque.
   Cada lista ocupa EXATAMENTE o preparo original. O último número é a base
   do desenho de velocidade. 4 aqui não habilita colisões antecipadas. */
(()=>{
 'use strict';
 const V=globalThis.V;
 const plan={
   // Uma posição por passo. O fechamento curto (um ou dois passos) conduz ao disparo.
   light:   '0 1 2 4',
   medium:  '0 1 1 2 2 3 4',
   heavy:   'passagem1 0 0 light1 1 1 knee1 2 2 2 2 2 3 3',
   low:     '0 chisel1 1 1 2 2 3 3',
   knee:    '0 launcher0 1 1 2 2 3 3',
   chisel:  '0 1 2 3 4',
   anti:    '0 chisel0 1 2 2 3 3',
   launcher:'0 1 1 salto0 2 2 2 3 4',
   airLight:'0 1 2 4',
   airMedium:'0 1 2 2 3 3',
   airHeavy:'0 1 1 2 2 2 2 3 4',
   axe:     '0 1 2 2 3 4'
 };
 const retreat={
   light:'5 6 6 7 7 8 8 passagem3',
   medium:'5 6 6 elo4 elo4 7 7 8 8 passagem1 passagem0',
   heavy:'5 5 6 6 6 7 7 7 knee1 knee1 heavy1 heavy1 light1 8 8 passagem1 passagem3 passagem3',
   low:'5 6 6 6 7 7 salto8 salto8 8 8 8 passagem1 passagem1',
   knee:'5 6 6 6 7 7 7 knee1 knee1 8 8 8 passagem1 passagem0 passagem0',
   chisel:'5 6 6 7 7 salto8 salto8 8 8 passagem1 passagem1',
   anti:'5 5 6 6 6 7 7 7 chisel1 chisel1 chisel1 8 8 8 light1 light1 passagem1 passagem1 passagem1 passagem0 passagem0 passagem0 passagem0',
   launcher:'5 6 6 6 7 7 7 7 8 8 8 light1 light1 light1 passagem1 passagem1 passagem1 passagem3 passagem3 passagem3 passagem3 passagem3',
   airLight:'5 6 6 7 curva3 8 8 *',
   airMedium:'5 6 6 6 airLight8 7 7 8 8 * *',
   airHeavy:'5 5 6 6 6 airLight7 7 7 7 8 8 8 curva3 curva3 * * * *',
   axe:'5 5 6 6 7 7 7 8 8 8 curva3 curva3 * *'
 };
 // As técnicas preservam a célula ativa e o disparo original dos efeitos.
 const wind={
   special:'passagem1 encaixe1 medium2 medium2 nova76 nova76 nova77 nova78',
   rush:'passagem1 preparo0 preparo0 preparo1 preparo1 nova80 impulso0 impulso0 impulso0 nova81 nova82',
   skill:'salto0 ascendente0 launcher2 launcher2 gancho0 gancho0 nova46 gancho1',
   air:'ar0 ar0 airLight1 airLight1 airLight2 airLight2 airLight2 airLight3',
   throw:'passagem1 passagem4 passagem4 nova60 nova60'
 };
 const cut={
   light:[57,-188,84,40],heavy:[75,-137,62,55],chisel:[85,-122,82,32],
   low:[74,-41,64,41],anti:[75,-205,47,42],launcher:[62,-229,90,90],
   airLight:[68,-181,70,38],airMedium:[99,-119,66,56],
   airHeavy:[85,-103,70,68],axe:[73,-104,112,80]
 };
 const art=V.prancha('kairo_impulso',0);
 const clips=Object.create(null);
 const names=Object.keys(plan);
 // Gerado por arte/impulso.cjs, com os deslocamentos de cada desenho.
 const boxes=[[1158,756,267,77,19.666666666666664,-178],[6,756,417,120,-19,-183],[762,6,387,341,36,-180.66666666666666],[787,450,369,129,26,-46],[6,450,230,294,45,-162],[435,756,420,87,-15.666666666666666,-117],[248,450,136,278,65.33333333333333,-213.66666666666666],[1161,6,261,330,28,-199],[867,756,279,78,21,-171],[396,450,379,210,34,-135],[6,6,315,432,50,-222],[333,6,417,396,34,-215]];
 function parse(k,s){return s.split(' ').map(n=>/^\d$/.test(n)?k+n:n)}
 for(const [i,k] of names.entries()){
   plan[k]=parse(k,plan[k]);retreat[k]=parse(k,retreat[k]);
   clips[k]={box:boxes[i],base:plan[k].at(-1),cut:cut[k]};
 }
 for(const k in wind)wind[k]=parse(k,wind[k]);
 function cell(k,pre,t,len,current){
   const row=(pre?plan:retreat)[k];
   if(!row||row.length!==len)return current;
   const n=row[t];
   return !n||n==='*'?current:n;
 }
 // Braço ou perna de velocidade, sobre um recorte com a extremidade retirada.
 // A posição e a orientação vêm da mesma matriz do corpo (inclusive J2).
 function draw(c,f,key,name,b,img){
   const tile=clips[key];
   if(!tile||name!==tile.base||!art.naturalWidth)return false;
   const h=tile.cut;
   if(h){
     c.save();c.beginPath();c.rect(-340,-460,740,600);c.rect(...h);c.clip('evenodd');
   }
   c.drawImage(img,b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
   if(h)c.restore();
   const [sx,sy,w,height,dx,dy]=tile.box;
   c.drawImage(V.Prisma.fonte(art),sx,sy,w,height,dx,dy,w/3,height/3);
   return true;
 }
 V.Impulso={plan,retreat,wind,cell,draw,art};
})();
