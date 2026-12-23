// Correspondência dos gestos da versão de combate com as células do cartum.
// Tempo em passos inteiros. Nenhuma articulação é deslocada dentro do desenho.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,M=C.metrics;
 // Mesmo fator de desenho em todo o ciclo. O registro é a sola de trás
 // medida no recorte já espelhado da Lume, não a beirada da faixa solta.
 const fixo=(lista,sx,sy,apoio)=>lista.map(([w,h,u])=>[h*sy,(apoio+u*sx)/(w*sx),0,w*sx]);
 Object.assign(M[0],{
   bloco:[...fixo([[474,518,64],[472,509,62.5],[471,504,62]],.594,.516,129),
     [190,.562,0,224],[190,.562,0,224],[188,.553,0,235]],
   voo:[[272,.551],[228,.56,26],[207,.549,39],[193,.537,54],[217,.559,33],[255,.557,8]],
   forja:[[262,.554],[262,.554],[262,.554],[262,.554],[262,.53],[262,.53]],
   golpe:[[264,.543],[264,.536],[259,.416],[219,.501,25],[267,.493,4],[259,.382]],
   encaixe:[[199,.516],[272,.558],[268,.424],[266,.525],[198,.560,50],[235,.525,19]],
   arranque:[[215,.55],[176,.53,39],[228,.56],[216,.55],[247,.521],[182,.63]],
   queda:[[124,.514],[166,.528],[184,.511],[219,.531],[187,.55,19],[223,.532,9]]
 });
 Object.assign(M[3],{
   bloco:[...fixo([[452,546,46],[447,544,40],[455,537,43.5]],.548,.469,113),
     [186,.55,0,194],[179,.541,0,200],[176,.517,0,210]],
   voo:[[261,.505],[203,.542,37],[189,.542,51],[176,.531,64],[223,.537,24],[249,.51,8]],
   golpe:[[253,.48],[253,.53],[251,.4],[209,.445,27],[256,.5,7],[250,.397]],
   encaixe:[[179,.52],[260,.52],[255,.419],[257,.521],[198,.515,36],[251,.492,10]],
   arranque:[[205,.534],[163,.485,41],[215,.552],[206,.531],[240,.494],[140,.56]],
   queda:[[146,.546],[151,.5],[180,.528],[205,.517],[184,.505,23],[220,.48,7]]
 });
 // Pranchas completas. O registro da sola e da cintura é invariável em cada ciclo.
 C.guarda19(M);
 M[0].soltar=[[255,.507],[257,.515],[267,.511],[279,.52]];
 M[3].soltar=[[246,.482],[248,.482],[265,.486],[267,.476]];
 const P=V.Pulso;
 // O mesmo relógio de fase do som de passos (dois contatos por volta).
 const andar=[['passo4','passo5','passo1','passo2'],null,null,
             ['passo4','passo5','passo1','passo2']];
 C.andar19=f=>andar[f.id][V.Passos.fase(f)];
 const correr=['pique0','pique1','arranque0','pique2','arranque3','pique3'];
 const passo={
   salto:['baixo1','arco0','salto1','salto2','arco1','voo4','arco2','baixo2','baixo0'],
   curva:['voo0','voo1','voo2','voo3','voo5','arco3','arco3','bloco3','bloco4'],
   retomada:['queda0','defesa5','baixo3','queda1','queda2','baixo4','queda3','baixo5','baixo0'],
   desvio:['ataque0','arranque0','arranque1','arranque2','baixo1','pausa3','arranque5','baixo2',
      'ataque0','arranque4','atitude3','bloco2','salto2','encaixe4','salto4','folego0'],
   passagem:['ataque0','bloco2','baixo1','bloco0','bloco2','bloco4','atitude5','bloco1','bloco5'],
   guarda:['bloco0','bloco1','defesa0','bloco2','ataque0','defesa0','bloco3','bloco4','bloco5']
 };
 function passos(f){
   const p=V.Passos.pose(f);
   return p&&passo[p[0].slice(0,-1)]?.[p[1]];
 }
 const sample=(xs,q)=>xs[Math.max(0,Math.min(xs.length-1,Math.floor(q*xs.length)))];
 // Pulso escolhe as exposições da aterrissagem e das substituições.
 const anatomia={curva7:'bloco3',salto7:'baixo2',curva8:'bloco4',salto0:'baixo1',salto8:'baixo0',
   passagem1:'ligar0',passagem0:'ataque0',passagem2:'baixo1',
   corrida2:'arranque3',corrida3:'pique2',corrida0:'pique3',
   desvio8:'ataque0',desvio9:'arranque4',desvio10:'atitude3',desvio11:'andar2'};
 const ler=k=>anatomia[k];
 const entrar=P.arrival.map(ler),sair=P.depart.map(ler);
 const pouso=C.pouso17=P.plant.map(ler);
 const baixa=P.lowHold.map(ler);
 const ativar=['folego2','folego1','folego0','folego3','folego4'];
 const nocaute=['defesa1','pausa4','defesa2','queda1','queda0','defesa5'];
 const vitoria=['folego0','cinema0','atitude0','atitude2','gesto1','atitude1'];
 function defesa(f){
   const d=f.defesa||{},t=d.tempo??f.t??0,rem=f.remaining||0;
   const q=t/Math.max(1,d.duracao??(t+rem)),low=d.altura==='low'||f.low||f.passada?.level===2;
   if(d.acao==='airTech')return q<.19?'queda4':q<.56?'encaixe4':'queda5';
   if(d.acao==='guardBreak')return q<.275?'defesa0':q<.69?'pausa4':'pausa5';
   if(d.acao==='burst')return t<2?'baixo1':'atitude2';
   if(d.acao==='perfect')return low?t<2?'bloco4':'bloco5':t<2?'bloco0':t<4?'atitude5':'bloco1';
   if(f.state==='parry')return passos(f)||sample(['defesa0','atitude5','bloco1','ataque0'],q);
   if(!d.acao&&!d.altura&&f.id===3&&!low)return 'bloco2';
   if(!d.acao&&!d.altura)return low?(t<4?'bloco4':rem<3?'bloco3':'bloco5'):
     (t<4?'bloco0':rem<3?'ataque0':'defesa0');
   const n=q>=.84?3:t<2?0:q<.68?1:2;
   return (low?['bloco4','bloco5','bloco4','bloco3']:d.altura==='high'?
     ['bloco0','bloco1','bloco0','ataque0']:['bloco2','defesa0','bloco2','ataque0'])[n];
 }
 const reacao={alto:['defesa1','pausa4','atitude3','folego1'],
   meio:['defesa2','pausa5','baixo1','folego4'],baixo:['pausa0','baixo1','bloco3','baixo0']};
 const lume=['defesa1','pausa4','atitude3','defesa2','pausa5','baixo1','pausa0','baixo1','bloco3'];
 const stepK=[['baixo1','pique0','pique1','pique2','pique3','baixo1','baixo0','baixo0','ataque0'],
   ['baixo1','pique0','pique1','pique2','pique3','arranque4','arranque4','arranque4','atitude3','atitude3','bloco2']];
 // Guardar o fim da subida por lutador, inclusive quando a renderização
 // usa uma cópia do estado. A contagem pausa junto com o ator no impacto.
 const erguendo=new WeakMap();
 C.pose16=f=>{
   const s=f.state,t=f.t||0,a=f.passada,rem=f.remaining||0,u=t/Math.max(1,t+rem);
   // Uma defesa baixa, mesmo seguida de agachamento, precisa soltar
   // os braços após erguer o quadril. O agachamento livre sobe direto.
   const origem=V.game?.fight?.active?.(f.side)??f;
   if(s==='guardLow')erguendo.set(origem,{bloqueio:true});
   else if(s!=='crouch'&&s!=='idle')erguendo.delete(origem);
   if(s==='activation')return [ativar[V.novaPose(f,t/60)-32]||'folego0'];
   if(f.estopim)return [t<2?'baixo1':'atitude2'];
   if(s==='taunt')return [C.gesto(f)==='base'?'folego0':C.gesto(f)];
   if(s==='enter'||s==='exit')return [sample(s==='enter'?entrar:sair,u)];
   if(s==='win')return [vitoria[t<10?0:t<20?1:t<30?2:t<39?3:t<49?4:5]];
   if(s==='block'||s==='parry'||(s==='stagger'&&f.defesa?.acao==='guardBreak')||
     (f.y>0&&f.defesa?.acao==='airTech'&&['jump','fall','dash'].includes(s)))
     return [defesa(f)];
   if(s==='hit'||s==='stagger'){
     if(s==='hit'){
       // Reutilizar os índices de zona e força de Ápice e Auge da R10.
       const q=f.id===0?V.AscensaoK.recoilPose(f):V.Auge.pose(f);
       if(q&&f.id===0)return [reacao[q.key][q.index]];
       if(q&&q[0]==='reacao3')return [lume[q[1]]];
       const resposta=C.reagir(f);if(resposta)return resposta;
     }
     if(f.y>18||f.vy>5)return [t<5?'queda4':'defesa4'];
     if(s==='stagger'&&f.id===3)return [t<10?'pausa4':t<16?'pausa5':t<22?'baixo1':'folego3'];
     if(s==='stagger')return [t<9?'defesa1':t<18?'pausa5':'baixo1'];
     return [rem>0&&rem<4?'ligar0':t<7||rem>10?'defesa1':'defesa2'];
   }
   if(s==='knockdown'||s==='ko'){
     if(f.y>0)return [f.vy>0?'queda4':'defesa4'];
     if(s==='ko')return [nocaute[t<4?0:t<8?1:t<13?2:t<17?3:t<21?4:5]];
     if(!f.hp)return ['defesa5'];
     return [passos(f)||sample(passo.retomada,u)];
   }
   if(f.rupturaRun)return [correr[Math.floor((t%V.rules.dash)/2)]];
   if(s==='dash'){
     const p=passos(f);
     if(f.rupturaDodge&&p){
       // Na esquiva para a frente, abrir os joelhos em etapas e
       // manter a linha da cabeça durante a troca do pé-guia.
       if(f.rupturaDodge==='air'&&!f.backstep&&(t===4||t===5))return [t===4?'voo2':'voo1'];
       if(f.rupturaDodge==='air'&&t===2)return [f.backstep?'queda5':'salto3'];
       if(f.rupturaDodge==='ground'&&t===4)return [f.backstep?'defesa0':'salto0'];
       return [p];
     }
     if(f.rupturaStep&&f.y>0)return [t<2?'salto2':t<4?'encaixe4':'salto4'];
     if(f.rupturaStep&&f.id===0)return [stepK[+!!f.backstep][Math.min(f.backstep?10:8,t)]];
     if(f.rupturaStep){
       if(f.backstep)return [t<3?'baixo0':t<5?'atitude3':t<8?'arranque4':t<10?'passo4':'passo5'];
       return [t<3?'baixo0':t<5?'pique1':t<8?'arranque1':t<10?'pique2':'baixo1'];
     }
     if(f.backstep)return [t<2?'ataque0':t<3?'atitude3':t<8?'arranque4':t<10?'passo4':'passo5'];
     return [t===2?'andar3':correr[Math.floor(Math.min(t,11)/2)]];
   }
   if(s==='jump'||s==='fall'||f.y>0)return [passos(f)||(f.y<=0?'baixo0':f.vy>0?'salto1':'salto4')];
   if((s==='walk'||s==='guard')&&(a?a.move:Math.abs(f.vx)>.03))return [C.andar19(f)];
   if(s==='idle'&&a?.impacto!=null&&a.impacto<7){
     if(V.prefs.cel===false)return [passos(f)||C.repouso(f)];
     return [pouso[a.impacto]];
   }
   if(s==='idle'&&f.rupturaBrake&&!a?.rise&&!a?.release)return [f.rupturaBrake>3?'baixo1':f.rupturaBrake>1?'baixo0':'ataque0'];
   if(a?.rise){
     if(s==='idle'&&erguendo.has(origem))erguendo.set(origem,{fim:t+a.rise,quadro:(V.game?.fight?.frame??0)+a.rise});
     return [a.rise>2?'baixo1':'baixo0'];
   }
   const subir=erguendo.get(origem);
   if(subir&&s==='idle'){
     const d=t-subir.fim;
     if(s==='idle'&&d>=0&&d<4&&Math.abs((V.game?.fight?.frame??0)-subir.quadro-d)<2)return [d<2?'ataque0':'ligar0'];
     erguendo.delete(origem);
   }
   if(a?.release)return [passos(f)||'baixo0'];
   if(s==='walk')return ['passo0']; // pé de apoio, avanço contido pela parede
   if(s==='guard'||s==='guardLow'||s==='crouch'){
     const age=s==='guard'?(a?.still??t):t;
     if(age<5){
       if(s==='crouch')return [age<2?'baixo0':age<4?'baixo1':'baixo2'];
       return [s==='guard'?(age<1?'ataque0':age<3?'bloco0':'bloco1'):
          (age<3?'baixo1':age===3?'baixo2':'bloco4')];
     }
     if(V.prefs.cel===false&&s!=='crouch')return [s==='guard'?'bloco1':'bloco4'];
     const periodo=s==='crouch'?Math.floor(P.tempo[f.id]*.52):P.tempo[f.id];
     const u=((age-5)%periodo)/periodo;
     if(s==='crouch')return [V.prefs.cel?sample(baixa,u):passos(f)||'baixo2'];
     const v=sample(P.guardCycle,u);
     return [s==='guardLow'?(v?'bloco4':'bloco3'):(v?'bloco1':'bloco2')];
   }
   return [C.repouso(f)];
 };
})();
