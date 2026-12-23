// Mesmo catálogo do reconhecimento de entradas. O guia segue o lado do rival.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Classico;
 const extensions=new Set(['step','ruin','fallFinish']);
 const tabs=['Poderes','Combos','Golpes','Defesa e movimento'];
 const abreviar={grab:'X',a1:'Q',a2:'E',tag:'R',special:'T',team:'Y','light':'F','medium':'G','heavy':'H','kickLight':'V','kickMedium':'B','kickHeavy':'N','taunt':'C','up':'W','down':'S'};
 const estado={};
 const ler=(s,pad,action)=>V.label(V.prefs[pad?'pad':'keys'][s][action][0]);
 function mapas(side,right,pad){
   const m={};
   for(const k in abreviar)m[abreviar[k]]=ler(side,pad,k);
   m.D=ler(side,pad,right?'right':'left');
   m.A=ler(side,pad,right?'left':'right');
   return m;
 }
 function abrir(g){
   if(g.page==='play')g.pause();
   if(g.page!=='pause')return;
   g.lerLado=0;g.sub('seisGuia');
 }
 function alternar(g){g.lerLado=1-g.lerLado;g.focus=0;g.sound.ui('move');g.render()}
 function fixar(g,s,key){
   if(!g.fight||g.mode!=='training'){g.sub('moves');g.switchTab(s);return}
   if(s&&g.dummy!=='local'){
     if(g.tape.recording){g.notice('Encerre a gravação antes de habilitar o J2.');return}
     g.dummy=g.fight.dummy='local';
   }
   g.desafio={s,key,id:V.idLutador(g.fight.active(s))};for(const t of g.fight.teams)t.classicLast=null;
   g.info=true;g.stack=[];g.resume();
 }
 function atualizar(g,force=false){
   const f=g.fight,dupla=g.dummy==='local';
   const t0=f.teams[0].classicLast,t1=dupla&&f.teams[1].classicLast;
   const last=t1&&(!t0||t1.frame>t0.frame)?t1:t0;
   const feito=last&&last.actor===V.idLutador(f.active(Number(last===t1)))&&f.frame-last.frame<64;
   const s=feito?Number(last===t1):dupla&&g.desafio?.s?1:0;
   const id=V.idLutador(f.active(s));
   const k=feito?last.id:g.desafio?.s===s&&g.desafio.id===id?g.desafio.key:'skill';
   const right=feito?last.front==='right':f.active(s).dir===1;
   const pad=g.devices[s]==='pad',shortcut=!!(feito&&last.shortcut);
   if(!force&&estado.id===id&&estado.s===s&&estado.k===k&&estado.right===right&&estado.feito===feito&&estado.pad===pad&&estado.shortcut===shortcut)return;
   Object.assign(estado,{id,s,k,right,feito,pad,shortcut});
   const el=document.getElementById('dica-classica');if(!el)return;
   el.classList.toggle('acertou',!!feito);
   const acao=shortcut?'ATALHO':feito?'✓ EXECUTADO':(dupla?'J'+(s+1)+'  ·  ':'')+'TREINE';
   el.innerHTML='<strong>'+acao+'</strong> '+(k==='estopim'?'Super':C.titulo(id,k))+' <b>'+C.notacao(k,right,pad,s)+'</b>';
 }
 function listaBasica(id){
   const list=[],m=V.moves[id],t=V.labNames[id];
   ['fraco','médio','forte'].forEach((n,i)=>list.push(['Soco '+n+' · '+t['P'+(i+1)],'FGH'[i]]));
   ['fraco','médio','forte'].forEach((n,i)=>list.push(['Chute '+n+' · '+t['K'+(i+1)],'VBN'[i]]));
   list.push(['Agarrar para trás','X'],['Projeção · de perto','FG'],[m.chisel.name+' · agachado','SF'],[m.knee.name,'DG'],[m.low.name,'SG'],[m.launcher.name,'SH'],[m.anti.name,'DH'],[m.axe.name+' · no ar','SG'],['Provocar · parado','C']);
   return list;
 }
 function defesa(id){
   const rev=V.moves[id][V.perfilDefensivo[id].golpe].name;
   return [
    ['Defesa alta · segure para trás','A'],['Defesa baixa','SA'],['Defesa perfeita · últimos 4 quadros','A'],['Reversão · '+rev+' · 1 nível','GH'],
    ['Interromper combo · 2 níveis','FH'],['Recuperação aérea · fim da reação','W'],
    ['Salto · J1 pode segurar W para repetir','W'],['Avançar · segure no segundo toque','D D'],['Recuar rapidamente','A A'],['Esquiva à frente · chão ou ar','DC'],['Esquiva para trás · chão ou ar','AC'],['Assistência 1','Q'],['Assistência 2','E'],['Troca · baixo para a 2ª reserva','R']
   ];
 }
 function guide(g){
   const s=g.lerLado||0,p=g.fight?.active(s),id=V.idLutador(p)??g.picks[s][0],right=p?p.dir===1:!s;
   const rival=V.idLutador(g.fight?.active(1-s))??g.picks[1-s][0],pad=g.device==='pad';
   const keys=mapas(s,right,false),buttons=mapas(s,right,true);
   const device=pad?buttons:keys,other=V.roster[rival].name;
   const comb=(seq,map)=>seq.split(' ').map(part=>[...part].map(k=>map[k]).join(' + ')).join(' › ');
   const cat=(key)=>C.notacao(key,right,pad,s);
   const tab=g.tab;
   g.items=[];
   let body='',hint='';
   const command=m=>{
     const n=g.items.push({go:()=>fixar(g,s,m.id)})-1;
     const num=String(n+1).padStart(2,'0');
     const compacto=id===6&&m.id==='team'?' style="font-size:21px"':'';
     return '<button class="cmd-line" data-i="'+n+'"><span'+compacto+'><i>'+num+'</i>'+C.titulo(id,m.id)+'</span><b>'+C.setas(m.id,right)+' + '+keys[abreviar[m.key]]+'</b><strong>'+C.notacao(m.id,right,false,s)+'</strong><b>'+C.notacao(m.id,right,true,s)+'</b><em>'+m.where+'</em></button>';
   };
   const head='<div class="cmd-line cmd-head"><span>Técnica</span><span>Direções</span><span>Teclado J'+(s+1)+'</span><span>Controle</span><span>Quando usar</span></div>';
   if(id===6&&tab===1){
     const rows=[
       ['Três socos','F G H','Perto do rival'],['Ritmo alternado','V G N','Chute baixo'],
       ['Hell Spider','F G T','Média distância'],['Jet Burn','F G DT','Avanço'],
       ['Hell Curtain','G ST','Lançamento'],['Prominence Burn','F G HT','Super · 3 níveis'],
       ['Plus Ultra',V.prefs.simple?.[s]?'F G SY':'F G Y','Convergência · 3 níveis']
     ];
     body='<div class="cmd-line cmd-head"><span>Combinação</span><span>Passos</span><span>Teclado J'+(s+1)+'</span><span>Controle</span><span>Quando usar</span></div>'+
       rows.map(([name,seq,use])=>'<div class="cmd-line"><span>'+name+'</span><b>'+seq.split(' ').length+'</b><strong>'+comb(seq,keys)+'</strong><b>'+comb(seq,buttons)+'</b><em>'+use+'</em></div>').join('');
     hint='Comece perto e dê o próximo comando durante o impacto. Prominence Burn acerta até quatro vezes. Plus Ultra lança o rival antes da explosão aérea.';
   }else if(tab===0){
     body=head+C.lista.filter(m=>!extensions.has(m.id)&&(m.only===undefined||id===m.only)).map(command).join('');
     hint='Para '+C.titulo(id,'skill')+', toque em '+keys.S+' e aperte '+keys.A+' + '+keys.F+' juntos. Inverta a direção ao trocar de lado. Super e Convergência também funcionam no ar.';
     if(id===2)hint='Use '+ler(s,pad,'sol')+' no chão. O Martelo do Titã causa 105 de dano no primeiro contato e chega a 307 com a coluna.';
     if(id===0)hint='Atalho do Estopim Solar no chão · '+ler(s,pad,'down')+' + '+ler(s,pad,'sol')+'.';
   }else if(tab===1){
     body=head+C.lista.filter(m=>extensions.has(m.id)).map(command).join('');
     const line=(label,...parts)=>'<div><span>'+label+'</span><strong>'+parts.map(x=>x[0]==='@'?'<b>'+cat(x.slice(1))+'</b>':x[0]==='!'?'<i>'+x.slice(1)+'</i>':comb(x,device)).join(' &nbsp;→&nbsp; ')+'</strong></div>';
     body+='<section class="cmd-routes">'+line('Habilidade em 3 acertos','F','G','@special')+line('Socos e chutes','V','G','N')+
      line('Finalização no chão','F','G','@ruin')+
      line('Passo de combo','F','G','@step','F','G','@ruin')+
      line('Finalização aérea','F','G','SH','W','F','G','@fallFinish')+
      line((id===0?'8':'7')+' acertos com super',...(id===0?['F','G','H','@skill']:['F','G','SH']),'W','F','H','!pouso',id===5?'SG':'@rush','@super')+'</section>';
     hint='Comece perto e digite as direções durante o impacto. Solte o salto antes do soco aéreo. '+['A Chaminé lança o rival para a perseguição.','Use a distância a seu favor antes do disparo.','Confirme os golpes pesados antes de avançar.','Use a velocidade da Lume para encurtar a distância.','Guarde a reversão para a pressão do rival.','Ao pousar, use a rasteira antes do Super.'][id];
   }else{
     const rows=tab===2?listaBasica(id):defesa(id);
     const col=list=>'<section class="cmd-cols"><div><span>Ação</span><span>Teclado J'+(s+1)+'</span><span>Controle</span></div>'+
       list.map(([name,seq])=>'<div><span>'+name+'</span><strong>'+comb(seq,keys)+'</strong><b>'+comb(seq,buttons)+'</b></div>').join('')+'</section>';
     const mid=rows.length/2;
     body='<div class="cmd-split">'+col(rows.slice(0,mid))+col(rows.slice(mid))+'</div>';
     hint=tab===2?'Os seis ataques neutros também funcionam no ar. O chute fraco no chão exige defesa baixa. No teclado numérico, J2 usa 1, 2 e 3 para socos e 7, 8 e 9 para chutes.':'Com 6 barras, acerte um Super e chame uma reserva para emendar outro. Cada Super custa 3 barras. Segure ↓ para variar a assistência comum.';
   }
   if(id!==6&&tab===1&&V.recursos?.freio){
     const [entrada,saida]=V.RotasR2.brake[id],m=V.moves[id];
     hint='Freio em '+m[entrada].name+' · Use '+comb('VN',device)+
       ' no preparo para parar uma vez por equipe na rodada. Ao acertar, use os mesmos botões para emendar '+m[saida].name+' por 1 nível, uma vez por combo. '+hint;
   }
   const pick=tab===0||id!==6&&tab===1;
   if(!pick)g.items.push({go:()=>g.back()});
   const foot=pick&&g.fight&&g.mode==='training'?(s&&g.dummy!=='local'?'Selecionar técnica ativa o J2 e fixa a sequência':'Selecione uma técnica para fixá-la na arena'):(pad?'View':'F1')+' troca o lutador consultado';
   const retrato=id===6?"background-size:cover;background-position:50% 32%;background-image:url('"+V.asset('rosto6')+"')":'background-position:'+(id%3*50)+'% '+(id<3?'top':'bottom');
   return '<section class="cmd-guide" style="--theme:'+V.roster[id].color+';--fade:'+V.roster[id].color+'42"><div class="cmd-intro"><div class="cmd-portrait face" style="'+retrato+'"></div>'+
    '<div><small>J'+(s+1)+' &nbsp; / &nbsp; RIVAL À '+(right?'DIREITA':'ESQUERDA')+'</small><h1>'+V.roster[id].name+' <span>· Comandos clássicos</span></h1></div>'+
    '<button data-do="dadosClassicos">Dados dos golpes · X</button><button style="margin-left:16px" data-do="outroMapa">Ver '+other+' &nbsp; · &nbsp; '+(pad?'View':'F1')+'</button></div>'+
    '<div class="cmd-tabs">'+tabs.map((x,i)=>'<button data-tab="'+i+'" class="'+(i===tab?'atual':'')+'">'+x+'</button>').join('')+'</div>'+
    '<div class="cmd-body">'+body+'</div><div class="cmd-hint"><strong>›</strong> em sequência &nbsp; <strong>+</strong> ao mesmo tempo &nbsp; &nbsp; '+hint+'</div>'+
    '<div class="cmd-foot"><button data-do="back">‹ &nbsp; Voltar &nbsp; · &nbsp; '+(pad?'B':'Esc')+'</button><span>'+foot+'</span><span>← &nbsp; → &nbsp; Mudar aba</span></div></section>';
 }
 V.UI.seisGuia=guide;
 V.GuiaClassico={abrir,alternar,atualizar};
})();
