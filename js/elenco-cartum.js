// Cartum • Nyra, Orun, Sael e Íon. Relógio e colisões seguem a partida.
// Índices das pranchas: marcha 0, contato 12, defesa 24, preparo 36,
// técnicas 48 e respiração 60. Cada célula é um desenho, sem morph.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,vel=C.Velocidade,ids=[1,2,4,5],pacote=C.elenco23;
 const tem=id=>ids.includes(id),usa=id=>C.on&&tem(id)&&C.books?.[id]?.q60;
 const max=Math.max,min=Math.min,cap=(n,a,b)=>min(b,max(a,n));
 const alturas=[268,269,281,257,269,252];
 const proporcao=[
  1,.98,.88,.71,1,.99,1,.99,.69,.82,1,.74,
  1,.98,.88,1.1,.86,1,1,.99,.72,.57,.78,.72,
  .96,.71,.95,.85,.79,.55,.32,.61,.9,.7,1.15,.68,
  .98,.94,.98,.97,.87,.98,.98,.72,.83,.85,.75,.68,
  .97,.98,1.09,.8,1,.77,.91,.67,1.04,1,1.1,.84,1,.993,.986,.995
 ];
 const baseX={8:.52,9:.51,12:.42,13:.4,14:.39,15:.52,16:.38,17:.386,18:.39,
  19:.49,20:.421,21:.385,22:.43,23:.39,32:.41,34:.49,38:.43,42:.402,46:.43,47:.42,
  49:.42,50:.47,51:.45,53:.45,54:.43,55:.44,57:.49};
 const ponta={12:[.97,.23],13:[.97,.24],14:[.97,.29],15:[.79,.068],16:[.96,.83],
  17:[.966,.391],18:[.96,.183],19:[.88,.51],20:[.967,.28],21:[.965,.83],22:[.948,.62],
  23:[.966,.41],46:[.94,.6],47:[.96,.58],49:[.938,.296],50:[.91,.08],51:[.92,.35],53:[.97,.28],
  54:[.57,.07],55:[.5,.945]};
 // A ponta é medida na célula recortada, antes de girar para o lado do oponente.
 function medir(ctx,r){
  const w=r.w,h=r.h,uv=ponta[r.i];if(!uv)return;
  const [u,v]=uv;
  ctx.canvas.width=w;ctx.canvas.height=h;ctx.drawImage(r.im,0,0);
  const data=ctx.getImageData(0,0,w,h).data;
  let n=0,x=0,y=0;
  const up=r.i===15||r.i===50;
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
   if(data[4*(i*w+j)+3]<180)continue;
   if(up?(i/h>.095||j/w<.43):(u<.9||j/w<.938||Math.abs(i/h-v)>.32))continue;
   x+=j;y+=i;n++;
  }
  r.uv=n>15?[x/n/w,y/n/h]:uv;
 }
 function perfil(r){
  const i=r.i,[x,y]=r.uv;
  if(i===15)return [x-.146,.36,x,y,.092,-.102,.289,.042];
  if(i===19)return [.53,.58,x,y,.13,-.14,.22,.028];
  if([16,17,18,21,23,47].includes(i)){
   const baixo=i===16||i===21;
   return [x-.34,baixo?.735:i===18?.45:.5,x,y,.123,-.245,baixo?-.198:i===47?-.236:.249,baixo?-.066:.065];
  }
  const ar=i===22||i===46;
  return [x-.337,ar?.355:y-.034,x,y,.095,-.265,ar?-.213:.048,ar?-.038:.022];
 }
 const abrir=async url=>{const im=new Image();im.src=url;await im.decode();return im};
 const rostos=C.rostos23={};
 for(const id of ids){rostos[id]=pacote[id].retrato}
 const carregar=async id=>{
  const {list,retrato}=pacote[id],book={};
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const face=await createImageBitmap(await abrir(retrato));
  book.retrato0={im:face,key:'retrato0',w:face.width,h:face.height};
  vel.comuns[id]={};vel.atlas[id]={};
  for(let j=0;j<list.length;j++){
   const {url,rects}=list[j],sheet=await C.folha30(url);
   for(let k=0;k<rects.length;k++){
    const b=rects[k],i=list[j].offset+k,key='q'+i,im=await createImageBitmap(sheet,...b),w=im.width,h=im.height;
    const r=book[key]={im,key,i,w,h};
    C.registrar(im);
    if(!ponta[i])continue;
    medir(ctx,r);
    if(i>23&&i!==46&&i!==47)continue;
    vel.desenhar(ctx,r,perfil(r),true);
    const rapido=await createImageBitmap(ctx.canvas);
    C.registrar(rapido);
    vel.comuns[id][key]=vel.atlas[id][key]={...r,im:rapido};
   }
   sheet.close?.();list[j]=null;
  }
  ctx.canvas.width=ctx.canvas.height=1;
  const total=id===2||id===4?188:book.q176?180:176;
  if(Object.keys(book).length!==total+1)throw Error('Prancha incompleta '+id);
  Object.defineProperty(book,'base',{value:book.q60});
  return book;
 };
 C.ready=Promise.all([C.ready,...ids.map(carregar)]).then(([, ...books])=>{
   ids.forEach((id,i)=>C.books[id]=books[i]);
   delete C.elenco23;
 });
 const ficha=(seq,t,n)=>seq[cap(Math.floor(seq.length*t/max(1,n)),0,seq.length-1)];
 const lista=(p,a,v)=>[p,a,v];
 // Cada grupo tem preparação, instante ativo e retorno. Os borrões
 // ocupam os dois últimos passos de preparação, sem alterar o golpe.
 const jab=lista([112,113],[12],[114,115]);
 const cross=lista([116,37,117],[13],[118,119,39]);
 const forte=lista([120,37,121],[14],[122,38,123,39,36]);
 const alto=lista([124,125,126],[15],[127,39,36]);
 const pe1=lista([128,129],[16],[130,131]);
 const pe2=lista([40,132,133],[17],[134,135,36]);
 const pe3=lista([136,137,41],[18],[138,42,139,135,131]);
 const poder=lista([168,169,48,170],[49],[171,38,39,36]);
 const arrancar=lista([80,81,82,37],[51,53],[53,92,93,94,95]);
 const subir=lista([124,125,48,172],[50],[173,127,39,36]);
 const solo={P1:jab,P2:cross,P3:forte,light:jab,medium:cross,heavy:forte,
   K1:pe1,K2:pe2,K3:pe3,launcher:alto,anti:alto,knee:lista([128,41],[19],[134,135,36]),
   chisel:lista([1,2,3],[20],[147,146,1]),low:lista([140,141],[21],[142,143,2,1]),
   rush:arrancar,ruin:forte,fallFinish:forte,titan:lista([168,48,172,173,174],[55],[175,154,155,107]),
   super:lista([168,169,48,52,37],[53,54,55],[175,154,155,107]),
   team:lista([168,48,172,173,51],[53,54,55],[175,154,155,107])};
 const punhoAr=lista([160,45],[22],[161,101]),martelo=lista([160,162,54],[46],[163,101,102]);
 const botaAr=lista([164,165],[23],[167,101]),mergulho=lista([99,164,165],[47],[166,167,102]);
 const voo={P1:punhoAr,P2:lista([99,160,45],[22],[161,163,101]),P3:martelo,light:punhoAr,medium:punhoAr,heavy:martelo,
   K1:botaAr,K2:lista([99,164,165],[23],[166,167,101]),K3:mergulho,axe:mergulho,fallFinish:mergulho};
 // Técnicas particulares seguem o tipo definido na própria ficha de combate.
 function trilha(f){
  const m=f.move,id=m.labStrike||m.id;
  if(m.air&&voo[id])return voo[id];
  // Os estágios de extensão do joelho de Íon e a mão de Orun
  // caem em células diferentes. Evitar um segundo golpe na volta.
  if(!m.air){
    if(id==='P3'&&f.id===2)return lista(forte[0],forte[1],[122,123,39,36]);
    if(id==='K3'&&f.id===5)return lista([136,137,132],[18],[138,42,139,134,135]);
    if(id==='K2'&&f.id===5)return lista([40,129,132],[17],[133,134,135,36]);
    if(id==='K3'&&f.id===4)return lista([136,137,41],[18],[138,134,139,135,131]);
  }
  if(solo[id])return solo[id];
  if(m.type==='shot'||m.type==='pulse'||m.type==='trap')return poder;
  if(m.anti||m.launch>8)return subir;
  if(f.id===4&&id==='skill')return lista([36,24],[57,38],[39,36]);
  return m.drive>3?arrancar:forte;
 }
 function ataque(f){
  const m=f.move,t=f.t-m.startup,[pre,hit,back]=trilha(f);
  if(t<0)return ficha(pre,f.t,m.startup-(C.somenteMembro(f)?2:0));
  if(t<m.active)return ficha(hit,t,m.active);
  if(m.air&&f.y<=0)return ficha([104,105,106,107],f.passada?.impacto??t-m.active,7);
  // Manter a continuação do arco por apenas dois passos após o contato.
  const r=t-m.active;
  if([114,118,122,130,134,138,142,161,166].includes(back[0])&&m.recovery>6)
   return r<2?back[0]:ficha(back.slice(1),r-2,m.recovery-2);
  return ficha(back,r,m.recovery);
 }
 const mapa={ataque0:36,agarrar0:32,agarrar1:157,agarrar2:34,agarrar3:159,agarrar4:27,agarrar5:28,ligar0:60,
   ligar1:38,ligar3:156,atitude5:33,encaixe1:158,ataque5:34,soltar2:158,soltar3:34,salto0:104,baixo1:2,baixo5:2,
   defesa0:24,defesa1:26,defesa2:27,defesa3:31,defesa4:29,defesa5:30,pausa4:27,encaixe4:28,salto3:11,
   queda0:30,queda1:30,queda2:31,queda3:43,queda4:28,queda5:29,baixo0:1,baixo3:3};
 // O som usa dois contatos por volta de 20 passos. A metade entre os
 // contatos tem dois desenhos próprios. O recuo tem uma prancha distinta.
 const andar=[64,65,66,67,68,69,70,71],recuar=[72,73,74,75,76,77,78,79];
 const correr=[84,85,86,87,88,89,90,91];
 function ciclo(seq,t,duracao){return ficha(seq,t%duracao,duracao)}
 // Sael e Orun. A volta é dividida em vinte frações de distância.
 // A dianteira assenta no primeiro quarto, a traseira no terceiro.
 // Na volta o pé de trás abre a base antes que o da frente a feche.
 const guarda27=[60,61,62,63,184,185,186,187];
 const passos27={
   2:{
     curso:[94,78],
     frente:[177,177,178,178,179,66,75,180,74,181,181,182,182,183,183,77,77,176,176,176],
     tras:  [181,181,73,73,74,75,75,67,76,76,65,65,177,177,176,176,77,183,182,182],
   },
   4:{
     curso:[108,88],
     frente:[177,178,178,179,66,71,75,180,74,181,181,182,182,183,183,77,77,176,131,177],
     tras:  [181,181,74,74,180,75,75,76,79,179,178,178,177,131,176,77,77,183,182,182],
   }
 };
 const novo=id=>!!(passos27[id]&&C.books?.[id]?.q187);
 const marcas=new WeakMap();
 // Guardar apenas a fase visual da passada da simulação. Uma virada
 // percorre o arco de volta sobre a mesma perna de apoio. A câmera,
 // os reflexos e a taxa de desenho nunca avançam o relógio.
 function registrarPasso(f,anterior){
   const a=f.passada,id=f.id;
   if(!C.on||!novo(id)||!a||a===anterior||f.rupturaRun||f.rupturaBrake||f.y)return;
   const m=anterior?.dir===a.dir?marcas.get(anterior):null;
   if(a.move){
     const tras=a.state==='guard';
     let fase=0;
     if(m&&!m.saida){
       const distancia=Math.abs(a.x-anterior.x)*20/passos27[id].curso[+tras];
       const de=m.tras===tras?m.fase:(10-m.fase+20)%20;
       fase=(de+min(1.3,distancia))%20;
       // Apenas o sinal de contato que o som consome. A posição,
       // a velocidade e os eventos de combate permanecem intactos.
       a.foot=de<5&&fase>=5?(tras?2:1):de<15&&fase>=15?(tras?1:2):0;
     }
     marcas.set(a,{fase,tras});
   }else if(m&&f.state==='idle'&&a.impacto==null&&!a.rise&&!a.release){
     const saida=(m.saida||0)+1;
     if(saida<=4)marcas.set(a,{fase:m.fase,tras:m.tras,saida});
   }
 }
 if(V.Passos){
   const passo=V.Passos.update;
   V.Passos.update=function(f){
     const anterior=f.passada;
     passo(f);
     if(!C.Passada28?.atualizar(f,anterior))registrarPasso(f,anterior);
   };
 }
 const exposicao=t=>Math.floor(t)%20;
 function marcha(f,t){
   const recuo=f.state==='guard';
   if(!novo(f.id))return ciclo(recuo?recuar:andar,t,20);
   const fase=marcas.get(f.passada)?.fase??t;
   return passos27[f.id][recuo?'tras':'frente'][exposicao(fase)];
 }
 function repouso(f,t){
   const m=marcas.get(f.passada);
   if(m?.saida){
     // Um último apoio compatível com a abertura da base. Ao soltar o
     // recuo com a perna de trás longe, primeiro assentar a bota no piso.
     if(f.id===2){
       const ultima=passos27[2][m.tras?'tras':'frente'][exposicao(m.fase)];
       if(m.saida>2)return 64;
       if(ultima===180||ultima===74||ultima===75)return 67;
       if(ultima===77||ultima===176||ultima===182||ultima===183)return 183;
       return 64;
     }
     const apoiaFrente=(m.fase>=5&&m.fase<15)!==m.tras;
     if(m.saida<3)return apoiaFrente?67:65;
     return 64;
   }
   const ritmo=(f.id===2?104:89)*(f.hp<f.maxHp*.28?.8:1);
   return ciclo(guarda27,t+(f.side??0)*7,ritmo);
 }
 function salto(f){
   // R11: acompanhar a curva real, inclusive se soltar o botão antes do ápice.
   const v=f.vy,y=f.y;
   if(v>0){
    if(f.t<2&&y<50)return 96;
    if(v>13)return 97;
    if(v>9)return 98;
    if(v>4)return 99;
    return 100;
   }
   if(y<104)return 103;
   if(v> -2)return 100;
   return v> -11?101:102;
 }
 // A guarda baixa do Sael tem quatro etapas de descida e outra
 // sequência na retomada. Uma ordem nova interrompe a transição na hora.
 function guardaSael(f,a,t){
  const s=f.state;
  if(s==='block'||s==='parry')return f.low||f.defesa?.low?7:t<5?5:4;
  if(f.y>0||f.rupturaRun||f.rupturaBrake)return;
  if(s==='guardLow')return a?.landing?7:t<1?4:t<3?6:7;
  if(s==='crouch')return a?.landing?3:t<1?0:t<2?1:t<4?2:3;
  if(s==='guard'&&!(a?.move??(Math.abs(f.vx)>.03)))return t<3?4:5;
  if(s==='idle'&&a?.rise)return 12-a.rise;
  if(s==='idle'&&a?.release)return a.level===2?6:4;
 }
 function estado(f){
  const t=f.t||0,s=f.state,a=f.passada,u=t+max(f.remaining||0,1);
  if(f.entrada14!=null)return f.entrada14<48?(novo(f.id)?marcha(f,f.entrada14*20/24):ciclo(andar,f.entrada14,24)):60;
  if(f.id===4){
   const pose=guardaSael(f,a,t);if(pose!=null)return pose;
  }
  if(s==='taunt')return ficha([36,56,57,57,57,56,36],t,u);
  if(s==='win')return t<14?56:t<30?52:58;
  if(s==='activation')return ficha([36,168,169,52,50,48],t,u);
  if(s==='enter')return ficha([81,83,98,102,104,105,106,107],t,u);
  if(s==='exit')return ficha([108,109,110,111],t,u);
  if(s==='block'||s==='parry'){
    if(f.low||f.defesa?.low)return t<2?147:25;
    return t<2?145:t<5?24:144;
  }
  if(s==='ko'||s==='knockdown'){
   if(f.y>0)return f.vy>0?28:29;
   return !f.hp||s==='ko'?30:ficha([30,30,30,30,152,153,154,155,107],t,u);
  }
  if(s==='hit'||s==='stagger'){
   if(f.y>8||f.vy>4)return f.vy>0?28:29;
   if(s==='stagger')return ficha([149,59,150,151],t,u);
   return ficha(f.low||['low','body'].includes(f.recoil?.zone)?[27,150,150,151]:[26,148,149,151],t,u);
  }
  if(f.rupturaRun)return ciclo(correr,t+6,f.id===2?18:16);
  if(s==='dash'){
   if(f.rupturaDodge==='air')return ficha(f.backstep?[109,110,111]:[99,100,101,102],t,u);
   return ficha(f.backstep?[108,109,110,111,79]:[80,81,82,83,84,85,86],t,u);
  }
  if(s==='jump'||s==='fall'||f.y>0)return salto(f);
  if(f.rupturaBrake)return ficha([92,93,94,95],6-f.rupturaBrake,6);
  if((s==='walk'||s==='guard')&&(a?.move??(Math.abs(f.vx)>.03))){
   return marcha(f,t);
  }
  if(a?.impacto!=null&&a.impacto<7)return ficha([104,105,106,107],a.impacto,7);
  if((s==='crouch'||s==='guardLow')&&t<4&&a?.landing)return s==='guardLow'?147:3;
  if(a?.rise)return a.rise>2?2:1;
  if(a?.release)return a.level===2?146:144;
  if(s==='crouch')return t<2?1:t<4?2:3;
  if(s==='guardLow')return t<2?146:t<4?147:25;
  if(s==='guard')return t<2?144:t<4?145:24;
  if(V.movimentoReduzido())return 60;
  if(novo(f.id))return repouso(f,t);
  if(!V.prefs.cel)return 60;
  const ritmo=[0,101,115,0,112,86][f.id]*(f.hp<f.maxHp*.28?.76:1);
  return ciclo([60,60,61,62,62,63,60],t+f.side*13,ritmo);
 }
 const escolhe=(f,o)=>{
  const g=C.grab(f,o);
  if(g)return ['q'+(mapa[g.key]??60),null,g];
  if(f.lancamento){const [k,,pose]=C.lancamento16(f);return ['q'+(mapa[k]??60),null,pose]}
  return ['q'+((f.state==='attack'||f.state==='throw')&&f.move?ataque(f):estado(f))];
 };
 const original=C.ataque16;
 C.ataque16=(f,o,b)=>usa(f.id)?['q'+ataque(f)]:original(f,o,b);
 C.novo23=(f,o)=>tem(f.id)?escolhe(f,o):null;
 const antes=C.enquadrar;
 // Tamanhos de exposição em relação à guarda. O desenho sempre
 // conserva a proporção original. O registro é independente do cabelo.
 const alturas25=[
  1,.994,.974,.953,.963,.99,1.01,1, 1,.994,.969,.955,.966,.99,1.008,1,
  .958,.903,.865,.88,.884,.852,.884,.91, .885,.854,.883,.91,.921,.895,.926,.978,
  .862,1, .922,.844,.791,.816,.883,.908, .766,.817,.898,.978,.915,.854,.862,.927,
  .978,.986,.989,1,.983,.972,.97,.982, .90,.936,.957,.963,.853,.868,.973,1.031,
  .983,.971,.991,.979,.993,.99,.981,.99, .97,.993,1.018,.979,.822,.681,.65,.718,
  .98,.943,.814,.702,1,.993,.862,.905, .56,.647,.72,.862,.939,.924,.98,.815,
  .769,.795,.868,.765,.785,.8,.853,.766, .924,.9,.944,.962,.91,1.12,.94,.718
 ];
 // Altura de cada desenho do salto em relação à guarda.
 const alturaSalto={
  1:[.764,.912,.979,.89,.812,.845,.891,.796,.79,.84,.92,.987],
  2:[.746,.849,1.002,.937,.796,.815,.842,.799,.762,.851,.93,.992],
  4:[.758,.91,.989,.933,.831,.872,.909,.817,.791,.851,.93,.982],
  5:[.749,.878,.978,.913,.779,.832,.868,.801,.762,.838,.911,.996]
 };
 // Extremos das solas medidos nos desenhos. Nos quadros 3, 7 e 8,
 // não confundir a barra da capa com a bota de trás. O registro
 // mantém ambos os apoios da guarda, sem esticar o tronco.
 const solasSael=[[38,500],[40,519],[48,533],[52,537],
   [32,487],[30,481],[43,496],[39,518],[40,497],[22,520],[8,505],[21,507]];
 // Altura e desvio horizontal de cada desenho de marcha. Medidos no
 // centro de apoio das botas, com o intervalo de ar sob a perna livre.
 // A troca de pé acontece sem recortar as extremidades da figura.
 const registros27={
  2:{
   64:[279,2],65:[279,3],66:[275,6],67:[275,2],70:[278,-3],73:[278,-4],74:[276,-4],
   75:[274,-1],76:[276,-1],77:[281,-5],
   176:[282,-5],177:[280,3],178:[278,8],179:[276,9],
   180:[274,-5],181:[278,-3],182:[280,-1],183:[281,-4]
  },
  4:{
   64:[268,5],65:[267,5],66:[264,1],67:[265,-3],71:[263,6],74:[265,-1],
   75:[262,8],76:[264,4],77:[271,9],79:[265,2],
   176:[271,9],177:[270,1],178:[269,-5],179:[266,-7],
   180:[263,3],181:[267,-2],182:[269,-1],183:[270,-3]
  }
 };
 // Altura de exposição e ponto médio entre as duas solas na célula.
 // A distribuição da carga preserva o centro dos apoios ao respirar.
 const botas27={
  2:[[281,199],[282,198.5],[277,198.5],[268,199],[261,199.5],[260,199.5],[266,199.5],[272,199.5]],
  4:[[269,255],[270,259.5],[264,259],[258,268.5],[264,266],[263,264.5],[267,265],[264,263.5]]
 };
 const centros={80:.51,81:.51,82:.52,83:.53,92:.494,93:.49,
   113:.465,117:.466,118:.446,122:.435,123:.476,130:.43,133:.43,
   138:.422,142:.393,156:.443,157:.454,161:.446,165:.44,166:.409,170:.463,171:.417};
 function caixa(id,i,marchaAtiva=false){
  const r=C.books[id]['q'+i],base=C.books[id].q60,H=alturas[id];
  if(novo(id)){
   // A perna livre de q131 atravessa a mesma posição no fim do chute
   // curto e na troca de apoios. Preservar a altura do golpe original.
   const j=guarda27.indexOf(i),passo=id===4&&i===131&&marchaAtiva?[271,-7]:registros27[id][i];
   if(j!==-1||passo){
    const [h,ref]=j!==-1?botas27[id][j]:passo,w=h*r.w/r.h;
    const x=j!==-1?(id===4?-2.5:-8)-ref*h/r.h:ref-w*(id===4?.531:.501);
    return {im:r.im,key:r.key,sw:r.w,sh:r.h,x,y:1-h,w,h};
   }
  }
  if(id===4&&solasSael[i]){
   // A folha da guarda foi substituída, a régua destas poses permanece
   // a de 500 × 582 em que foram medidas as solas originais.
   const [tras,frente]=solasSael[i],escala=H/582;
   const z=(499-40)*escala/(frente-tras),w=r.w*z,h=r.h*z;
   const x=(40-.531*500)*escala-tras*z;
   return {im:r.im,key:r.key,sw:r.w,sh:r.h,x,y:1-h,w,h};
  }
  const idle=i>=60&&i<64||i>=184;
  const h=idle?H*r.h/base.h:H*(i<64?proporcao[i]:i>=96&&i<=107?alturaSalto[id][i-96]:i>=176?1:alturas25[i-64]),w=h*r.w/r.h;
  const noAr=i>=96&&i<=103||i>=160&&i<=167||[11,22,23,44,45,46,47,109,110].includes(i);
  const rise=noAr?max(0,(H-h)*.42):0;
  const eixo=id===1||id===4?.531:.501;
  const x=idle?H*base.w/base.h*(1-eixo)-w:-w*(centros[i]??baseX[i]??eixo);
  return {im:r.im,key:r.key,sw:r.w,sh:r.h,x,y:1-h-rise,w,h};
 }
 C.enquadrar=function(f,o,choice){
  if(!tem(f.id))return antes(f,o,choice);
  const r=C.books[f.id][choice[0]],box=caixa(f.id,r.i,f.state==='walk'||f.state==='guard');
  box.transform=choice[2];
  if(f.move&&C.somenteMembro(f)&&r.uv&&!box.transform){
   const m=f.move,t=cap(f.t,m.startup,m.startup+m.active-1);
   const tip=V.Corpo.tip({...f,t,phase:'active'},o.separation??220);
   if(tip&&Number.isFinite(tip.x))box.x+=cap(tip.x-box.x-box.w*r.uv[0],-28,42);
  }
  return box;
 };
 C.fisico=(id,move)=>C.on&&['light','medium','heavy','knee','anti','low','chisel','launcher','axe'].includes(move);
 const alinhar=V.ContatoVisual.alinhar;
 V.ContatoVisual.alinhar=function(e,f,d){
   const ok=alinhar.call(this,e,f,d),q=e.toque;
   if(!ok||f.endeavor||!q||!usa(f.id)||!C.fisico(f.id,q.move.id))return ok;
   const a={id:f.id,state:'attack',move:q.move,t:q.t,phase:'active',y:f.y},dist=(d.x-f.x)*q.dir;
   const key='q'+ataque(a),uv=C.books[f.id][key].uv;
   if(!uv)return ok;
   const b=C.enquadrar(a,{separation:dist},[key]),x=b.x+b.w*uv[0],y=f.y-b.y-b.h*uv[1];
   const limite=dist-(e.damage>0?0:V.Caixas.half),dx=cap(limite-x,-V.Caixas.half,55);
   e.x=f.x+(x+dx)*q.dir;e.y=cap(y,q.lo,q.hi);
   delete e.elo;delete e.ligacao;delete e.desvio;
   if(dx>6)e.ligacao={dx,dy:y-e.y,grau:q.move.labStrike?.[1]-1||0};
   return ok;
 };
 C.Atlas23={tem,usa,caixa,mapa,alturas,estado,ataque};
})();
