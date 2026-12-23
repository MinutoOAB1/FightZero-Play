// Sala R19. A simulação fornece o pivô, a altura e as viradas. Cada desenho
// vem do acervo cartum. A apresentação só permite deslocar e girar a célula.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 const cap=x=>Math.max(0,Math.min(1,x));
 const ease=x=>(x=cap(x),x*x*(3-2*x));
 const pose=(key,dx=0,dy=0,angle=0,pivot=[0,-115],flip=false)=>
   ({key,dx,dy,angle,pivot,flip});

 // Os relógios de throw (F+G) e grab (X) são diferentes. Na projeção
 // curta não há grip. A elevação segue o acerto e nunca ocorre no vazio.
 function entrada(f,gap){
   const m=f.move,t=f.t,r=f.remaining;
   const dx=Math.max(-36,Math.min(24,gap-(f.id===0?131:108)));
   if(m.id==='throw'){
     if(t<(f.id?2:1))return pose('ataque0');
     if(t<(f.id?4:3))return pose('agarrar1');
     if(t<5)return f.id===3?pose('ligar1',dx-4):pose('ligar3',dx-4);
     if(t<8)return pose('agarrar0',dx);
     if(t<12)return pose(f.landed?'agarrar1':'ligar3',f.landed?9:dx-9);
     if(t<17)return pose(f.landed?'agarrar2':'agarrar1',f.landed?6:0);
     if(t<21)return pose(f.landed?'agarrar3':'baixo1',4);
     if(t<26)return pose('salto0');
     if(t<30)return pose('ataque0');
     // A última marca da R11 só recompõe a faixa da mesma célula de apoio.
     return pose('ligar0');
   }
   if(f.landed)return pose(r>7?'ligar0':'folego0');
   if(f.phase==='recovery'){
     if(r>18)return pose(r===19?'ligar3':'agarrar0',dx-12*ease((25-r)/7));
     return pose(r>11?'agarrar1':'folego0');
   }
   if(t<2)return pose('ataque0');
   if(t<4)return pose('agarrar1',dx*ease((t-2)/3));
   if(t<6)return pose('ligar3',dx-5);
   return pose('agarrar0',dx);
 }

 // Mesmos marcos que js/agarrao.js e js/fluxo.js. A mão sobe em duas
 // etapas, o braço se estende e a abertura acompanha a troca de lado da
 // simulação. Sem cisalhamento e sem alongar o tronco para cobrir o alcance.
 function lancador(f,gap,q){
   const t=q.age,u=t-q.release+14;
   // As exposições combinam attacker() da R11 e as passagens intermediárias
   // de Fluxo. A frente já muda no motor em u=10. Não aplicar outro espelho.
   const alcance=Math.max(-24,Math.min(13,gap-(f.id?108:126)));
   if(t<4)return pose('agarrar0',alcance);
   if(t<6)return pose('ligar3',-14);
   if(u<1)return pose('atitude5',-11);
   if(u<3)return pose('encaixe1',-11);
   if(u<5)return pose('ataque5',-8);
   if(u<6)return pose('soltar2',-4);
   if(u<8)return pose('agarrar2',2);
   if(u<10)return pose('soltar3',-4);
   if(u<12)return pose('ataque5',-5);
   if(u<14)return pose('encaixe1',-8);
   // A partir da soltura, a palma acompanha o rival para baixo. A sequência
   // de passagem evita alternar duas vezes entre o punho alto e o antebraço.
   if(u===14)return pose('atitude5',-5);
   if(u===15)return pose('ligar3',-2);
   if(u<18)return pose('agarrar0',2);
   if(u<20)return pose('agarrar3',3);
   if(u<25)return pose('baixo5',4);
   if(u<30)return pose('agarrar1',2);
   return pose(u<34?'ataque0':'folego0');
 }
 function levado(f,q){
   const t=q.age,u=t-q.release+14;
   if(u<0){
     const apertar=q.orun?ease((t-21)/8)*(1-ease((t-33)/6)):0;
     const ang=-.08-.12*ease((t-5)/16)+.19*apertar;
     const subir=q.orun?t>=10&&t<=12:t===4||t===5;
     const key=q.orun&&t>=13?t>=21&&t<36?'agarrar5':'defesa4':subir?'defesa1':'agarrar4';
     return pose(key,0,0,ang,[0,-111]);
   }
   // Ângulo e centro de victim() na R11. O relógio só avança em gripStep.
   // Orun prolonga a primeira fase em 30 passos e o voo em quatro.
   const v=Math.max(0,(t-q.release)/(q.land-q.release));
   const a=Math.PI*(1.07*ease(u/15)+.93*v),centro=[0,-105];
   // Não espelhar no meio do voo. A direção lógica ainda é a da captura.
   if(v>.78)return pose(v>.91?'defesa5':'queda0',0,0,a,centro);
   if(v>=.52){
     const cair=q.land-t<=10&&q.land-t>=6;
     return pose(cair?'defesa4':'queda4',0,0,a,centro);
   }
   if(ease(u/15)<=.29)return pose(u>=1&&u<=4?'queda4':'defesa4',0,0,a,centro);
   const giro=u>=6&&u<=9||u>=14&&u<=16;
   return pose(giro?'encaixe4':'agarrar5',0,0,a,centro);
 }
 function projetado(f){
   const t=f.t;
   if(t<1)return pose('defesa1');
   if(t<3)return pose('agarrar4',0,0,-.06);
   if(f.y>0||f.vy>0){
     const fall=ease((-f.vy+2)/11);
     const key=t<7?'pausa4':t<9?'queda4':t<17?'defesa4':'queda5';
     return pose(key,0,0,.06-.15*fall,[0,-119]);
   }
   if(f.remaining>(f.id?5:4))return pose('defesa3');
   if(f.remaining>2)return pose('baixo5');
   return pose(f.id?'folego3':'folego4');
 }
 const subida=['baixo3','queda1','queda2','queda3','baixo5','baixo1','baixo0'];
 C.retomada16=function(f){
   const n=V.rules.knockdown.rise;
   if(f.remaining>n)return f.t<3?'queda0':'defesa5';
   return subida[Math.min(subida.length-1,Math.floor((n-f.remaining)*subida.length/n))];
 };
 function pouso(f){
   // gripStep troca d.dir no contato com o chão. Compensar a inversão
   // até o lutador apoiar a mão e girar de volta à posição de combate.
   const giro=f.reactionMove==='grab';
   if(f.state==='ko'||!f.hp)return pose('defesa5',0,0,0,[0,-105],giro);
   const key=C.retomada16(f);
   const noChao=key==='queda0'||key==='defesa5'||key==='baixo3'||key==='queda1';
   return pose(key,0,0,0,[0,-105],giro&&noChao);
 }
 C.grab=function(f,o={}){
   if(!C.on)return null;
   const q=f.grip,gap=o.separation??108;
   if(q)return q.s===f.side?lancador(f,gap,q):levado(f,q);
   if(f.state==='throw'&&(f.move?.id==='grab'||f.move?.id==='throw'))return entrada(f,gap);
   if(f.reactionMove==='throw'||f.reactionMove==='grab'){
     if(f.state==='hit')return projetado(f);
     if(f.state==='knockdown'||f.state==='ko')return pouso(f);
   }
   return null;
 };

 // O Estopim inclui dois contatos sucessivos com o piso. Os índices vêm
 // do arquivo de tempos da luta, sem acessar as texturas antigas. As marcas
 // do rastro e o corpo da vítima consultam a mesma tabela de substituições.
 const choque=['defesa1','pausa4','queda4','defesa4','queda4','defesa4',
   'queda4','defesa4','agarrar5','salto3','defesa4','queda4',
   'queda0','defesa5','queda0','defesa5','queda0','defesa5',
   'queda1','baixo3','queda2','queda3','baixo0','base'];
 const clipes={};
 C.rastro16=index=>choque[index];
 C.lancamento16=function(f){
   const e=f.lancamento;
   if(!e)return ['base'];
   if(!f.hp&&e.age>=66)return ['defesa5'];
   const seq=clipes[f.id]??=Object.values(V.EstFichas['r'+f.id]).map(row=>row[4]).sort((a,b)=>a-b);
   const tick=e.age?16+e.age:0;
   let i=0;
   while(i+1<seq.length&&tick>=seq[i+1])i++;
   const key=choque[i];
   if(i>=2&&i<=11){
     const angle=[0,0,-.12,-.25,-.44,-.28,-.19,-.12,.05,.23,.2,.09][i];
     return [key,null,pose(key,0,0,angle*cap(f.y/62))];
   }
   return [key];
 };
})();
