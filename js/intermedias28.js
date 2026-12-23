// R28. Transições desenhadas no relógio da luta. Cada amostra é uma
// célula inteira. O simulador conserva as durações, as colisões e o dano.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 const atlas=id=>id!==0&&id!==3;
 const fase=(seq,t,n)=>seq[Math.max(0,Math.min(seq.length-1,Math.floor(t*seq.length/Math.max(1,n))))];
 // O fôlego completa uma inspiração e uma expiração em oito originais.
 // A mão aberta de Lume atinge o extremo antes de voltar ao centro.
 const folgos={
   0:[0,1,3,5,7,6,4,2],3:[0,2,4,6,7,5,3,1],
   1:[60,61,176,179,178,177,62,63],5:[60,61,62,178,176,177,179,63]
 };
 const tempos=[89,101,104,76,89,86];
 function repouso(f){
   const id=f.id,seq=folgos[id];
   if(!seq||atlas(id)&&!C.books?.[id]?.q179)return;
   if(V.movimentoReduzido()||V.prefs.cel===false)return atlas(id)?60:'folego0';
   const n=Math.round(tempos[id]*(f.hp<=.28*f.maxHp?.79:1));
   const i=fase(seq,((f.t||0)+(f.side||0)*5)%n,n);
   return atlas(id)?i:'folego'+i;
 }
 // Registrar até onde os joelhos chegaram antes de soltar a direção.
 // Um toque rápido volta dali mesmo, sem completar o resto da descida.
 const pernas=new WeakMap(),baixo=s=>s==='crouch'||s==='guardLow';
 const passo=V.Passos.update;
 V.Passos.update=function(f){
   const antes=f.passada;
   passo(f);
   const a=f.passada;
   if(!a||antes===a||!C.on)return;
   const velha=pernas.get(antes);
   if(baixo(f.state)){
     const nivel=a.landing||antes?.level===2?4:Math.min(4,(velha?.nivel||0)+1);
     pernas.set(a,{nivel,fechada:f.state==='guardLow'});
   }else if(a.rise&&velha)pernas.set(a,{nivel:Math.max(0,velha.nivel-1),fechada:velha.fechada});
 };
 const livre=['baixo0','baixo1','baixo5','baixo2'];
 // Terminar já no primeiro desenho de respiração da guarda. Sacar a
 // defesa mais fechada por dois passos criava um aparo sem contato.
 const fechar=['baixo0','baixo1','baixo5','bloco3'];
 const subir=['ataque0','baixo0','baixo1','baixo5'];
 const abrir=['ataque0','bloco2','baixo1','baixo5'];
 const descida=[0,1,2,3],escudo=[144,146,147,25],guarda=[144,145,146,24];
 const erguer=[60,0,1,2],soltar=[60,144,146,147];
 const cair=[30,152,153,154,155,107];
 const joelho=['defesa5','baixo3','queda1','queda2','queda3','baixo5','baixo1','baixo0'];
 function neutro(f){
   const id=f.id,a=f.passada,s=f.state,t=f.t||0,q=atlas(id);
   if(f.entrada14!=null||f.rupturaRun||f.rupturaBrake||f.grip||f.lancamento||f.y>0||f.estopim)return;
   if(s==='knockdown'&&f.hp){
     // Primeiro a queda, então o apoio de braço, joelho e pé.
     const n=t+(f.remaining||1),pausa=Math.floor(n*.33);
     if(t<pausa)return q?30:t<2?'queda0':'defesa5';
     return fase(q?cair:joelho,t-pausa,n-pausa);
   }
   if((s==='guard'||s==='walk')&&(a?.move??Math.abs(f.vx)>.03))return;
   if(s==='guard'&&id!==4){
     const age=a?.still??t;
     if(age<6)return fase(q?guarda:['ataque0','bloco0','bloco1','bloco2'],age,6);
     if(q)return 24;
     return;
   }
   if(baixo(s)){
     const livreBaixa=s==='crouch',nivel=pernas.get(a)?.nivel??(a?.landing?4:Math.min(4,t+1));
     if(id===4)return livreBaixa?nivel-1:nivel<2?4:nivel<4?6:7;
     if(q)return (livreBaixa?descida:escudo)[nivel-1];
     if(t>=5&&nivel===4)return;
     return (livreBaixa?livre:fechar)[nivel-1];
   }
   if(s!=='idle'||a?.impacto!=null&&a.impacto<7)return;
   if(a?.rise){
     const de=pernas.get(a),j=de?.nivel??a.rise-1;
     if(id===4)return 11-j;
     const bloqueio=de?.fechada;
     return q?(bloqueio?soltar:erguer)[j]:(bloqueio?abrir:subir)[j];
   }
   if(a?.release)return;
   return repouso(f);
 }
 // O tempo de golpe e os dois borrões pré-contato não passam pela
 // nova seleção. A troca começa quando termina o último passo ativo.
 const retorno={
   P1:[114,113,115,60],P2:[118,117,119,39,36],
   P3:[122,117,123,119,39,36],K1:[130,129,131,128],
   K2:[134,133,132,135,40,36],K3:[138,42,139,135,131,128],
   knee:[134,132,135,40,36],anti:[127,126,125,39,36],launcher:[127,126,125,39,36],
   low:[142,143,3,2,1,0],chisel:[147,3,2,1,0]
 };
 const recuo={
   P1:['soltar0','direto1','soltar1','direto0','ataque0'],
   P2:['ataque4','ligar3','golpe0','direto0','ataque0','ligar0'],
   P3:['soltar2','ataque4','golpe0','ataque2','baixo0','ataque0','ligar0','folego0'],
   K1:['baixo4','encaixe0','baixo2','baixo5','baixo1','baixo0'],
   K2:['perna2','encaixe3','perna0','passo3','ataque0','ligar0'],
   K3:['tecnica4','encaixe3','perna0','passo3','baixo0','ataque0','ligar0','folego0'],
   low:['remate1','baixo4','encaixe0','baixo2','baixo5','baixo1','baixo0']
 };
 const especiais={
   2:{P3:[122,123,119,39,36]},
   4:{K3:[138,134,139,135,131,128]},
   5:{K2:[133,134,135,40,36],K3:[138,42,139,134,135,40,36]},
   3:{P2:['ataque4','ligar3','golpe0','ataque0','ligar0','folego0'],
      K1:['remate0','baixo2','baixo5','baixo1','baixo0','ataque0'],
      K3:['tecnica4','encaixe3','perna0','passo3','ataque0','ligar0','folego0'],
      low:['remate0','baixo2','baixo5','baixo1','baixo0','ataque0']}
 };
 function retornoDoGolpe(f,pose){
   const m=f.move,age=f.t-m.startup-m.active;
   if(age<0||m.air||f.y>0||f.grip||f.lancamento||pose?.[2])return pose;
   const tipo=m.labStrike||m.id,grupo=atlas(f.id),fotos=especiais[f.id]?.[tipo]||(grupo?retorno:recuo)[tipo];
   if(!fotos||!pose)return pose;
   const n=m.recovery;
   // O primeiro desenho conserva o movimento residual por no máximo
   // dois passos. A recolha da mão ou joelho ocupa o restante da janela.
   const k=age<2?fotos[0]:fotos[Math.min(fotos.length-1,1+Math.floor((age-2)*(fotos.length-1)/Math.max(1,n-2)))];
   return [grupo?'q'+k:k,pose[1]];
 }
 const pose16=C.pose16,novo23=C.novo23,ataque16=C.ataque16;
 C.pose16=f=>{
   const k=neutro(f);
   return k==null?pose16(f):[k];
 };
 C.novo23=(f,o)=>{
   if(!C.Atlas23.tem(f.id))return;
   if(f.move&&f.state==='attack')return retornoDoGolpe(f,novo23(f,o));
   const k=neutro(f);
   return k==null?novo23(f,o):['q'+k];
 };
 C.ataque16=(f,o,base)=>{
   const p=ataque16(f,o,base);
   return f.move&&f.state==='attack'?retornoDoGolpe(f,p):p;
 };
 // Centro entre as duas solas e última linha opaca. A escala permanece
 // fixa durante toda a volta, inclusive com a mão de Nyra estendida.
 const solas={
  1:[[251.6,565],[249.2,562],[250.15,564],[245.5,566],[275.4,574],[267.15,578],[296.15,566],[280.1,569]],
  5:[[222.95,594],[222.95,589],[222.9,589],[223,596],[222.4,595],[222.85,595],[222.9,579],[222.8,591]]
 };
 const enquadrar=C.enquadrar;
 C.enquadrar=(f,o,choice)=>{
   const r=enquadrar(f,o,choice),id=f.id,b=solas[id];
   if(!b||r.transform||choice[0][0]!=='q')return r;
   const i=Number(choice[0].slice(1)),j=i>=176&&i<180?i-172:i>=60&&i<64?i-60:-1;
   if(j<0)return r;
   const base=C.books[id].q60,z=C.Atlas23.alturas[id]/base.h;
   r.x=(b[0][0]-base.w*(id===1?.531:.501)-b[j][0])*z;
   r.y=1-(b[j][1]+1)*z;
   r.w=r.sw*z;r.h=r.sh*z;
   return r;
 };
})();
