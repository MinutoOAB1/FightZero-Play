(() => {
  'use strict';
  const V=globalThis.V,P=V.prefs;
  const icons={
    cpu:'M7 6h10l4 4v8l-2 2H5l-2-2v-8zM12 6V2M9 2h6M1 12v4m22-4v4M7 12h2m6 0h2M9 16h6',
    versus:'M3 3l4 1 13 13-3 3L4 7zM15 21l6-6M19 19l3 3M14 7l3-3 4-1-1 4-3 3M10 17l-3 3-3-3 3-3M3 15l6 6M5 19l-3 3',
    arcade:'M4 3h16l-2 12 3 3v3H3v-3l3-3zM6 15h12M7 6h10l-1 6H8zM8 18h2m5 0h1',
    survival:'M12 2c2 6-3 6-1 10 3 0 5-3 5-6 8 9 2 16-4 16s-11-6-6-14q0 4 2 4C6 7 11 6 12 2zM13 15c-3 2-4 4-1 7 3-1 3-4 1-7z',
    training:'M20 12a8 8 0 1 1-8-8 8 8 0 0 1 8 8zM12 1v5m0 12v5M1 12h5m12 0h5M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
    challenge:'M14 2L4 14h7l-1 8L21 9h-8z',
    options:'M10 2h4l1 3 2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1 2-1zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    controls:'M8 6h8q4 0 5 6l1 6q-1 4-4 1l-3-3H9l-3 3q-3 3-4-1l1-6q1-6 5-6zM6 11h4M8 9v4m7-1h.3M18 10h.3',
    full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
    back:'M21 12H3m7-7-7 7 7 7',next:'M3 12h18m-7-7 7 7-7 7',
    check:'M3 12l6 6L21 5',reset:'M4 11a8 8 0 1 1 1 6M4 4v7h7',play:'M6 3l14 9-14 9z',
    list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
    home:'M2 11l10-9 10 9M5 10v11h5v-7h4v7h5V10'
  };
  const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]||icons.next}"/></svg>`;
  const modes=V.modes={
    cpu:['Contra CPU','Enfrente uma equipe controlada pelo jogo.'],
    versus:['Versus local','Dois jogadores no mesmo dispositivo.'],
    arcade:['Arcade','Três duelos de dificuldade crescente.'],
    survival:['Sobrevivência','Recupere 15% da vida dos sobreviventes entre as lutas.'],
    training:['Treinamento','Pratique sem limite de tempo e analise cada golpe.'],
    challenge:['Desafios de combo','Domine quatro sequências com cada lutador.']
  };
  V.stageKeys=['cais','jardim','roma','neve'];
  V.stages=['Cais do Sol Partido','Jardim de Néon','Roma • Fórum da Aurora','Santuário da Neve'];
  V.levels=['Fácil','Normal','Difícil'];
  V.dummies={stand:'Parado',local:'Jogador 2',guard:'Defesa',attack:'Ataque',cpu:'CPU',pressure:'Pressão',launch:'Lançador',crush:'Força',replay:'Repetição'};
  V.exercises=[
    {title:'Primeiro impacto',moves:['light','medium']},
    {title:'Cadeia tripla',moves:['light','medium','heavy']},
    {title:'Ascensão',moves:['medium','launcher']},
    {title:'Ruptura',moves:['light','medium','super']}
  ];
  const face=(id,extra='')=>`<div class="face ${extra}" style="background-position:${id%3*50}% ${Math.floor(id/3)*100}%"></div>`;
  const kbd=t=>`<kbd>${t}</kbd>`;
  const toggle=b=>b?'Sim':'Não';
  const cycle=(a,v,d)=>a[(a.indexOf(v)+d+a.length)%a.length];
  const tabs=(a,i)=>`<div class="tabs">${a.map((s,j)=>`<button data-tab="${j}" class="${j===i?'current':''}">${s}</button>`).join('')}</div>`;
  const menuButtons=(rows,cls='',offset=0)=>`<div class="rows ${cls}">${rows.map((r,i)=>
    `<button data-i="${i+offset}" class="row ${r.value!=null?'adjust':''} ${r.primary?'primary':''}">
    ${r.icon?icon(r.icon):''}<span>${r.label}</span>${r.value==null?'':`<b><i data-d="-1">‹</i>${r.value}<i data-d="1">›</i></b>`}
    ${r.primary?icon('next'):''}</button>`).join('')}</div>`;
  const footer=(g,tail='')=>{
    const p=g.device==='pad';
    return `<footer><div>${p?kbd('✚'):kbd('↑ ↓ ← →')} Navegar</div>
    <div>${kbd(p?'A':'Enter')} Confirmar</div>${g.page==='home'?'':`<button data-do="back">${kbd(p?'B':'Esc')} Voltar</button>`}
    <strong>${tail||(!V.persistent?'Apenas nesta sessão':'')}</strong></footer>`;
  };
  function heading(title,sub){
    return `<header><button data-do="back" title="Voltar">${icon('back')}</button><div><small>${sub}</small><h1>${title}</h1></div></header>`;
  }
  function home(g){
    const items=Object.entries(modes).map(([k,v])=>({label:v[0],icon:k,go:()=>g.setup(k)}));
    items.push({label:'Opções',icon:'options',go:()=>g.options()},{label:'Controles',icon:'controls',go:()=>g.controls()});
    items.push({label:'Estúdio',icon:'audio',go:()=>g.sub('studio')});
    items.push({go:()=>{
      g.spotlight??={lead:0,rival:P.difficulty,stage:P.stage};
      g.sub('duel');
    }});
    g.items=items;
    return `<div class="cover"></div><div class="sparks">${Array.from({length:18},(_,i)=>`<em style="left:${(i*31)%100}%;animation-delay:-${i*.59}s;animation-duration:${4+i*.23}s"></em>`).join('')}</div>
      <div class="logo"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgNzI4IDE4MCIgd2lkdGg9IjcyOCIgaGVpZ2h0PSIxODAiIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iRmlnaHRaZXJvIj4KPHRpdGxlPkZpZ2h0WmVybzwvdGl0bGU+CjxkZWZzPgogPGxpbmVhckdyYWRpZW50IGlkPSJhIiB4Mj0iMCIgeTI9IjEiPgogICA8c3RvcCBzdG9wLWNvbG9yPSIjZmZmIi8+PHN0b3Agb2Zmc2V0PSIuNTIiIHN0b3AtY29sb3I9IiNmZmZiZWIiLz48c3RvcCBvZmZzZXQ9Ii41NCIgc3RvcC1jb2xvcj0iI2ZmZjRkZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2U1ZDFiYSIvPgogPC9saW5lYXJHcmFkaWVudD4KIDxsaW5lYXJHcmFkaWVudCBpZD0iYiIgeDI9Ii4xNSIgeTI9IjEiPgogICA8c3RvcCBzdG9wLWNvbG9yPSIjZmZjYTU2Ii8+PHN0b3Agb2Zmc2V0PSIuMjciIHN0b3AtY29sb3I9IiNmZjk3MmQiLz48c3RvcCBvZmZzZXQ9Ii42MiIgc3RvcC1jb2xvcj0iI2ZmNTkyNiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2VjMjAyNCIvPgogPC9saW5lYXJHcmFkaWVudD4KIDxsaW5lYXJHcmFkaWVudCBpZD0iZmxhcmUiIHgyPSIxIiB5Mj0iMCI+PHN0b3Agc3RvcC1jb2xvcj0iI2VkMTczMCIvPjxzdG9wIG9mZnNldD0iLjciIHN0b3AtY29sb3I9IiNmZjcwMjQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmY2YmMiLz48L2xpbmVhckdyYWRpZW50PgogPHBhdGggaWQ9ImZpZ2h0IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0tMjQgMEg3N0w3MiAyNkgzMlY0OUg2N0w2MSA3NEgzMlYxMjZMMCAxMzJWMTJaCiBNODAgMEgxMTFWMTI2SDgwWgogTTEzNSAwSDIwMkwxOTcgMjZIMTUyTDE0OCAzMFY5NkwxNTIgMTAwSDE3MVY3NUgxNThWNTJIMjAyVjExMkwxODcgMTI2SDEzMkwxMTcgMTExVjE4WgogTTIwOSAwSDI0MFY0OUgyNjJWMEgyOTNWMTI2SDI2MlY3NUgyNDBWMTI2SDIwOVoKIE0yOTggMEgzODRMMzc5IDI2SDM1NVYxMjZIMzIzVjI2SDI5OFoiLz4KIDxwYXRoIGlkPSJ6ZXJvIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0zOTEgMEg0NzRWMjNMNDI3IDEwMEg0NzJMNDY2IDEyNkgzODZWMTA0TDQzNCAyNkgzODZaCiBNNDgwIDBINTU1TDU1MCAyNkg1MTFWNDlINTQ2TDU0MSA3NEg1MTFWMTAwSDU1NUw1NDkgMTI2SDQ4MFoKIE01NjAgMEg2MzBMNjQ3IDE2VjY0TDYzMiA3OUw2NTQgMTI2SDYxOEw2MDEgODNINTkyVjEyNkg1NjBaIE01OTIgMjZWNThINjEyTDYxNiA1NFYzMEw2MTIgMjZaCiBNNjczIC0zSDczMEw3NDggMTVWMTA2TDcyNiAxMjhINjcxTDY1MiAxMDlWMTlaIE02ODggMjRMNjg0IDI5Vjk2TDY4OSAxMDFINzExTDcxNiA5NlYyOUw3MTEgMjRaIi8+CiA8ZyBpZD0iYWxsIj48dXNlIHhsaW5rOmhyZWY9IiNmaWdodCIvPjx1c2UgeGxpbms6aHJlZj0iI3plcm8iLz48L2c+CjwvZGVmcz4KPGcgdHJhbnNmb3JtPSJtYXRyaXgoLjg1OCAwIC0uMjM1IDEgNTMgMjIpIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KIDx1c2UgeGxpbms6aHJlZj0iI2FsbCIgeT0iNiIgZmlsbD0iIzBhMTAyMCIgc3Ryb2tlPSIjMGExMDIwIiBzdHJva2Utd2lkdGg9IjExIi8+CiA8dXNlIHhsaW5rOmhyZWY9IiNhbGwiIHN0cm9rZT0iIzBhMTAyMCIgc3Ryb2tlLXdpZHRoPSI5IiBmaWxsPSIjMGExMDIwIi8+CiA8dXNlIHhsaW5rOmhyZWY9IiNmaWdodCIgeT0iNSIgZmlsbD0iIzc5NjU3NCIvPgogPHVzZSB4bGluazpocmVmPSIjemVybyIgeT0iNSIgZmlsbD0iIzgzMTcyYiIvPgogPHVzZSB4bGluazpocmVmPSIjZmlnaHQiIHk9Ii0yIiBmaWxsPSJ1cmwoI2EpIiBzdHJva2U9IiNmZmY1ZGIiIHN0cm9rZS13aWR0aD0iMSIvPgogPHVzZSB4bGluazpocmVmPSIjemVybyIgeT0iLTIiIGZpbGw9InVybCgjYikiIHN0cm9rZT0iI2ZmOWU0NiIgc3Ryb2tlLXdpZHRoPSIxIi8+CiA8cGF0aCBmaWxsPSIjZmZmOWQ5IiBkPSJNMzk1IC0ySDQ3NFYxSDM5MFpNNDgxIC0ySDU1NVYxSDQ4MFpNNTYxIC0ySDYzMEw2NDMgMTIgNjI3IDFINTYwWk02NzIgLTVINzMwTDc0NCAxMCA3MjYgLTJINjcwWiIvPgo8L2c+CjxwYXRoIGZpbGw9IiMwYTEwMjAiIGQ9Ik01ODIgMTcxIDcyMSAzIDU5OCAxNzNaIi8+CjxwYXRoIGZpbGw9IiNmZmYzY2QiIGQ9Ik01NzkgMTczIDcyMiAyIDU5OCAxNjhaIi8+CjxwYXRoIGZpbGw9InVybCgjZmxhcmUpIiBkPSJNNTUxIDE3MCA3MjAgNSA1NjggMTY5WiIvPgo8cGF0aCBmaWxsPSJ1cmwoI2ZsYXJlKSIgZD0iTTQgNjggODIgNjggMjIgNzZaTTIgODggMTE3IDgyIDEyIDk4Wk00IDExMSA1MyAxMDIgMTAgMTEzWiIvPgo8L3N2Zz4K" alt="FightZero" width="728" height="180" draggable="false"><div>Eclipse 4</div></div>
      <div class="homeList">${items.slice(0,6).map((r,i)=>`<button data-i="${i}">${icon(r.icon)}<span>${r.label}</span><i></i></button>`).join('')}</div>
      <div class="utilities">${items.slice(6,9).map((r,i)=>`<button data-i="${i+6}">${icon(r.icon)} ${r.label}</button>`).join('')}</div>
      <button class="duelLink" data-i="9"><i class="nova0"></i><i class="nova3"></i>
      <span><small>Duelo em destaque</small><strong>Kairo × Lume</strong></span>${icon('next')}</button>
      <aside><button data-do="mute" title="Som">${icon(P.mute?'mute':'audio')}</button><button data-do="full" title="Tela cheia">${icon('full')}</button></aside>
      ${footer(g,`${g.input.padCount?icon('controls')+' Controle conectado':kbd('F11')+' Tela cheia'}`)}`;
  }

  function duel(g){
    const duel=g.spotlight;
    const a=duel.lead,b=3-a;
    const opponents=['CPU fácil','CPU normal','CPU difícil','Jogador 2','Treinamento'];
    const change=(key,count)=>d=>{duel[key]=(duel[key]+count+d)%count;g.render()};
    const start=()=>{
      const mode=duel.rival===4?'training':duel.rival===3?'versus':'cpu';
      Object.assign(g,{mode,stage:duel.stage,picks:[[a],[b]],round:1,carry:null,
        size:1,time:P.time,loaded:false,dummy:'stand',duelActive:true});
      g.iniciarPronto();
    };
    g.items=[
      {label:'Iniciar duelo',primary:true,icon:'play',go:start},
      {label:'Lutador J1',value:V.roster[a].name, change:()=>{duel.lead=b;g.render()}},
      {label:'Rival',value:opponents[duel.rival],change:change('rival',5)},
      {label:'Arena',value:V.stages[duel.stage],change:change('stage',V.stages.length)}
    ];
    const half=(id,side)=>`<article class="versusArt nova${id} ${side}">
      <div></div><section><small>${V.roster[id].role}</small><h1>${V.roster[id].name}</h1></section>
      </article>`;
    return `<div class="duelBanner">${half(a,'lead')}${half(b,'rival')}<b>VS</b></div>
      <button class="duelBack" data-do="back">${icon('back')} Voltar</button>
      <div class="duelRules">${menuButtons(g.items.slice(1),'',1)}
      <div class="duelStart"><small>FightZero &nbsp; / &nbsp; 1 × 1</small><h2>Duelo em destaque</h2>
      ${menuButtons([g.items[0]])}</div></div>${footer(g,'← → Ajustar duelo')}`;
  }
  function setup(g){
    const m=g.mode,practice=g.practice,run=g.series?P[m]:null;
    const rows=[],set=(label,k,values,show=x=>x)=>rows.push({label,value:show(P[k]),change:d=>{P[k]=cycle(values,P[k],d);V.save();g.render()}});
    if(run)rows.push({label:`Continuar  ·  Luta ${run.round}`,icon:'play',primary:true,go:()=>g.loadRun(run)});
    rows.push({label:run?'Nova série':'Escolher equipe',primary:!run,icon:'controls',go:()=>g.pick()});
    if(m!=='challenge')set('Lutadores','size',[1,2,3],v=>v+' × '+v);
    if(m==='cpu'||m==='training')set('Dificuldade','difficulty',[0,1,2],v=>V.levels[v]);
    if(!practice)set('Tempo','time',[45,60,99,180,0],v=>v?v+' s':'Livre');
    set('Cenário','stage',V.stages.map((_,i)=>i),v=>'0'+(v+1));
    if(m==='cpu'||m==='training')rows.push({label:'Rivais',value:g.manual?'Escolher':'Sorteio',change:()=>{g.manual=!g.manual;g.render()}});
    g.items=rows;
    const info=m==='survival'?`Recorde de vitórias  •  ${P.record}`:m==='arcade'?`Circuitos vencidos  •  ${P.clears}`:m==='challenge'?`Sequências concluídas  •  ${Object.values(P.challenges).reduce((s,a)=>s+a.length,0)} / 24`:'';
    return `${heading(modes[m][0],'Preparar partida')}
      <section class="setup"><p>${modes[m][1]}</p>${menuButtons(rows)}
      <p>${info}</p></section>
      <div class="scene" data-do="scene"><img src="${V.asset(V.stageKeys[P.stage])}">
        <div><small>Cenário 0${P.stage+1} / 0${V.stages.length}</small><h2>${V.stages[P.stage]}</h2></div><b>‹ &nbsp; ›</b></div>
      ${footer(g,g.series?'A dificuldade aumenta a cada etapa':'← → Ajustar regras')}`;
  }
  function pick(g){
    g.items=V.roster.map(o=>({go:()=>g.choose(o.id)}));
    return V.painelSelecao(g,face,icon);
  }
  function ready(g){
    const card=(s)=>`<div class="rosterLine"><small>${g.sideLabel(s)}</small>${g.picks[s].map((i,j)=>`<div class="fighterRow ${j?'':'lead'}" style="--color:${V.roster[i].color}">${face(i)}<b>${V.roster[i].name}</b><span>${j?'A'+j:'Líder'}</span></div>`).join('')}</div>`;
    g.items=[{label:'Iniciar luta',primary:true,icon:'play',go:()=>g.confirmStart()},{label:'Comandos e combos',icon:'list',go:()=>g.moves()}];
    return `${heading(V.stages[g.stage],modes[g.mode][0]+(g.series?' • Luta '+g.round:''))}<div class="match">${card(0)}<h1>VS</h1>${card(1)}</div>
    ${menuButtons(g.items,'readyActions')}${footer(g,g.mode==='versus'?'Dois jogadores locais':'')}`;
  }
  function overwrite(g){
    g.items=[{label:'Manter série anterior',icon:'back',go:()=>g.back()},{label:'Substituir e jogar',icon:'play',go:()=>g.iniciarPronto()}];
    return `<div class="overlay"><small>${modes[g.mode][0]} • Luta ${P[g.mode].round} salva</small><h1>Substituir a série?</h1>${menuButtons(g.items)}</div>${footer(g)}`;
  }

  function controls(g){
    const s=g.tab%2,device=g.tab<2?'keys':'pad',bindings=P[device][s];
    const list=Object.entries(V.actions).map(([a,label],i)=>`<button class="bind" style="height:27px" data-i="${i}">${label}${bindings[a].map((v,k)=>`<b data-slot="${k}" class="${g.slot===k?'target':''}">${V.label(v)}</b>`).join('')}</button>`).join('');
    g.items=Object.keys(V.actions).map(key=>({go:()=>{g.capture=key;g.render()},change:()=>{g.slot^=1;g.render()}}));
    g.items.push({go:()=>{P[device]=V.defaults()[device];V.save();g.render();g.notice('Padrões dos dois jogadores restaurados')}});
    return `${heading('Controles',g.input.padCount+' controle(s) conectado(s)')}${tabs(['Teclado J1','Teclado J2','Controle J1','Controle J2'],g.tab)}
    <div class="mapping"><div class="columnLabels"><span>Comando</span><span>Principal</span><span>Alternativo</span></div>${list}
    <button class="bind restore" data-i="${Object.keys(V.actions).length}">${icon('reset')}Restaurar ${device==='pad'?'controles':'teclados'}</button></div>
    <section class="explain"><h2>Remapear</h2>
      <p>Use ${kbd('← →')} para escolher uma coluna. Confirme e pressione o novo comando. Teclas já usadas trocam de lugar.</p>
      <p>${kbd('Tab')} ou ${kbd('LB / RB')} muda de aba. ${kbd('Del')} apaga um atalho alternativo.</p>
      <p>O primeiro controle comanda o J${P.firstPad+1}. Altere a atribuição em Opções. No menu, use o direcional e os botões A e B.</p>
      <p>Durante a luta, Tab abre os comandos do líder. No controle, use a pausa e escolha Comandos e combos.</p>
    </section>${g.capture?`<div class="capture"><h2>${V.actions[g.capture]}</h2>Pressione ${device==='pad'?'o botão ou a direção do controle':'a nova tecla'}<p>Esc cancela</p></div>`:''}
    ${footer(g,'Tab • Mudar aba')}`;
  }
  function options(g){
    const rows=[],setting=(label,k,values,show=v=>typeof v==='boolean'?toggle(v):v,ref=P)=>{
      rows.push({label,value:show(ref[k]),change:d=>{ref[k]=cycle(values,ref[k],d);V.save();g.apply();g.render()}});
    };
    const bool=[false,true],pct=v=>Math.round(v*100)+'%',vol=Array.from({length:21},(_,i)=>i*5);
    if(g.tab===0){
      setting('Silenciar','mute',bool);
      for(const [k,label] of [['music','Música'],['sfx','Efeitos'],['voice','Volume de voz']])setting(label,k,vol,v=>v+'%');
      setting('Legendas','subtitles',bool);
      setting('Falas dos lutadores','chatter',bool);
      setting('Locução','announcer',bool);
    }else if(g.tab===1){
      setting('Contraste alto','contrast',bool);setting('Filtro de cor','filter',[0,1,2,3],v=>['Padrão','Protanopia','Deuteranopia','Tritanopia'][v]);
      setting('Texto ampliado','large',bool);
      for(const [k,label] of [['shake','Tremor'],['flash','Flashes'],['effects','Efeitos visuais']])setting(label,k,[0,.2,.4,.6,.8,1],pct);
      rows.push({label:'Lutadores',value:V.Prisma.rotulo(),change:d=>{
        V.Prisma.alternar(d,g);g.apply();g.render();
      }});
      setting('Renderização','eclipse',bool,v=>v&&!V.Eclipse?.failed?'PixiJS híbrido':'Canvas 2D');
      setting('Resolução','adaptive',bool,v=>v?'Adaptativa':'Full HD fixa');
      setting('Cenas de impacto','cinema',bool);
      setting('Animações de apresentação','apresentacao',['on','auto','off'],v=>({on:'Ativadas',auto:'Sistema',off:'Desativadas'})[v]);
      rows.push({label:'Alternar tela cheia',icon:'full',go:()=>g.full()});
    }else{
      setting('Controle 1','firstPad',[0,1],v=>'J'+(v+1));
      for(let s=0;s<2;s++)setting('Super simples J'+(s+1),s,bool,toggle,P.simple);
      setting('Dicas na luta','assistHints',bool);
      setting('Diálogos de entrada','intros',bool);
      rows.push({label:'Remapear controles',icon:'controls',go:()=>g.controls()});
    }
    g.items=rows;
    return `${heading('Opções','Sistema')}${tabs(['Áudio','Vídeo e leitura','Jogabilidade'],g.tab)}
      ${menuButtons(rows,'optionRows')}
      <section class="explain"><h2>${['Mixagem','Visibilidade','Super simples'][g.tab]}</h2>
      <p>${['A música responde à luta. As falas e os anúncios usam vozes sintetizadas em português com tratamento próprio. Visite o Estúdio no menu para ouvir cada camada.','As animações de apresentação dão movimento ao menu, aos retratos, ao confronto e à vitória. “Sistema” segue a preferência de movimento do dispositivo. As cenas de impacto controlam a câmera e os retratos durante a luta.','Se ativado, o comando de Convergência usa um supergolpe com 1 ou 2 níveis de energia. Com 3 ou mais, continua ativando a técnica de equipe. O comando tradicional permanece disponível.'][g.tab]}</p>
      <p>${V.persistent?'As alterações são salvas neste navegador.':'Armazenamento bloqueado. As mudanças valem só nesta sessão.'}</p>
      </section>${footer(g,'Tab • Mudar aba')}`;
  }

  const abertura=[
    'Confirme cada acerto. Pule após Ascensão ou Chaminé rubra. O forte no ar derruba.',
    'Use o alcance de Nyra. Pule após Ascensão e acerte o leve antes do forte.',
    'Chegue perto antes de atacar. Pule assim que Ascensão acertar.',
    'Encurte a distância. Pule após Ascensão ou Roda de tufão.',
    'Puna a recuperação de golpes lentos. Pule após acertar Ascensão.',
    'Use Bobina remota para fechar a saída. Pule após Ascensão.'
  ];
  function forjaTips(g,s,k,id,front){
    const back=k(front==='right'?'left':'right'),down=k('down'),tag=k('tag');
    const longer=[back,down,tag,k('a1'),k('a2')].some(v=>v.length>4);
    const rows=[
      ['No chão',id===0?['light','medium','heavy','down+special']:['light','medium','down+heavy']],
      ['Perseguição',['up','light','heavy']],
      ['Ao pousar',[id===5?'down+medium':front+'+special','heavy+special']]
    ];
    const drawPath=sequence=>sequence.map(([label,steps])=>{
      const keys=steps.map(step=>step.split('+').map(k).join(' + '));
      const weight=keys.join('').length;
      const size=weight>46?'compact wrapped':weight>31?'compact':weight>19?'tight':'';
      return '<div><span>'+label+'</span><strong class="'+size+'">'+
        keys.map(v=>'<kbd>'+v+'</kbd>').join('<i>›</i>')+'</strong></div>';
    }).join('');
    const path=drawPath(rows);
    const pair=a=>'<kbd>'+k(a)+' + '+k('special')+'</kbd>';
    const m=V.moves[id],wall=m[V.footwork[id].wall].name;
    const routes=drawPath([
      [m.ruin.name,['light','down+light',front+'+medium','medium','medium+special']],
      [m.fallFinish.name,['light','medium','down+heavy','up']],
      ['No ar',['light','down+medium','medium','medium+special']]
    ]);
    const launch=id===0?m.skill.name:m.launcher.name;
    const long=longer||['light','medium','heavy','special',front,'up','taunt'].some(a=>k(a).length>4);
    return '<div class="tips forjaTips rupturaTips ascensaoTips'+(long?' longKeys':'')+'">'+
      '<small>Ascensão <em>5 e 7 acertos</em></small>'+
      '<div class="ascensaoSteps">'+routes+'</div>'+
      '<p>'+pair('medium')+' Após 2 acertos, finalize no chão ou no ar. Com <b>Cenas de impacto</b>, há uma cena curta a partir do 5º acerto.</p>'+
      '<p>'+pair('light')+' '+V.ruptura[id].step+' · 1 nível, uma vez por combo. Após o médio, avance e retome com o leve.</p>'+
      '<small>Combo de '+V.roster[id].name+' <em>Super · 1 nível</em></small>'+
      '<div class="forjaSteps">'+path+'</div>'+
      '<p>Pule após a '+launch+'. Cada combo permite um rebote no chão (forte no ar) e um na parede ('+wall+').</p>'+
      '<small>Movimento e equipe</small>'+
      '<p>Esquive no chão ou no ar com lateral + <kbd>'+k('taunt')+'</kbd>. Para correr, toque duas vezes para a frente e segure.</p>'+
      '<p>Defesa com '+back+' ou '+down+' + '+back+'. Apoio com '+k('a1')+' ou '+k('a2')+'. Troca com '+tag+' ou '+down+' + '+tag+'.</p></div>';
  }
  // Teclas compridas ainda precisam caber na coluna de 164 px.
  function teclaGuia(v){
    if(v.length<9)return '<b>'+v+'</b>';
    const size=Math.min(20,Math.floor(240/v.length));
    if(size>=14)return '<b style="font-size:'+size+'px">'+v+'</b>';
    return '<b style="font-size:15px;line-height:1.03">'+v.replace(' + ',' +<br>')+'</b>';
  }
  function moves(g){
    const s=g.tab,id=g.fight?.active(s).id??g.picks[s][0],r=V.roster[id];
    const device=g.fight?(g.devices?.[s]??g.device):g.device;
    const k=a=>V.label(P[device==='pad'?'pad':'keys'][s][a][0]),spec=k('special'),h=k('heavy'),l=k('light'),m=k('medium');
    const dir=g.fight?.active(s).dir??(s?-1:1),front=dir>0?'right':'left';
    const down=k('down')+' + ',ahead=k(front)+' + ';
    const guide=[
      ['light',l],['medium',m],['heavy',h],['light',k('kickLight'),'K'],['medium',k('kickMedium'),'K'],['heavy',k('kickHeavy'),'K'],['chisel',down+l],['knee',ahead+m],['axe',down+m],
      ['low',down+m],['launcher',down+h],['anti',ahead+h],['throw',l+' + '+m],['grab',k('grab')],
      ['special',spec],['rush',ahead+spec],['skill',down+spec],
      ...(id===0||id===2?[[id===2?'titan':'sol',k('sol')]]:[]),['super',h+' + '+spec],['team',k('team')]
    ];
    const compact=' style="height:28px"';
    const rows=guide.map(([a,key,family])=>{
      const o=['light','medium','heavy'].includes(a)?V.golpeSeis(id,V.moves[id][a],family||'P'):V.moves[id][a],extra=['chisel','knee','axe'].includes(a);
      const label=o.name+(a==='axe'?' (ar)':a==='low'?' (chão)':a==='sol'||a==='titan'?' (1 toque)':'');
      return `<div${compact}${extra?' class="ascensaoMove"':''}>${teclaGuia(key)}<span>${label}</span><span>${o.damage}</span><span>${o.startup} / ${o.active} / ${o.recovery}</span><span>${o.cost||'–'}</span></div>`;
    }).join('');
    const gesture=
      '<div>'+teclaGuia(k('taunt'))+'<span>Provocar (parado)</span><span>0</span><span>'+V.tauntFrames+'</span><span>–</span></div>';
    const reversal=V.moves[id][V.perfilDefensivo[id].golpe];
    const defense=
      '<aside class="defenseKeys" aria-label="Defesa">'+
      '<div title="'+reversal.name+' durante um bloqueio">'+teclaGuia(m+' + '+h)+'<span>Reversão na defesa</span><em>1 nível</em></div>'+
      '<div title="Após sofrer dois acertos ou mais">'+teclaGuia(l+' + '+h)+'<span>Interromper combo</span><em>2 níveis</em></div></aside>';
    g.items=[{go:()=>g.back()}];
    return `${heading('Dados',r.name+' • '+r.role)}${tabs(['Equipe 1','Equipe 2'],s)}
      ${defense}
      <div class="moveTable withGesture ascensaoTable" style="--fighter:${r.color}"><div><span>Entrada</span><span>Técnica</span><span>Dano</span><span>Quadros</span><span>Custo</span></div>${rows}${gesture}</div>
      ${forjaTips(g,s,k,id,front)}
      ${footer(g,'Frente '+kbd(k(front))+'  •  Quadros de início / ação / recuperação')}`;
  }
  function pause(g){
    const rows=[{label:'Continuar',icon:'play',primary:true,go:()=>g.resume()}];
    if(g.practice){
      rows.push({label:'Reiniciar posição',icon:'reset',go:()=>g.restart()});
      if(g.mode==='challenge')rows.push({label:'Exercício',value:(g.exercise+1)+' / '+V.exercises.length,change:d=>g.switchExercise(d)});
      if(g.mode==='training'){
        if(!g.tape.recording)rows.push({label:'Adversário',value:V.dummies[g.dummy],change:d=>{g.cycleDummy(d);g.render()}});
        rows.push({label:g.tape.recording?'Parar e repetir':'Gravar J1 no rival',icon:'controls',go:()=>g.record()});
      }
      rows.push({label:'Dados de luta',value:toggle(g.info),change:()=>{g.info=!g.info;g.render()}});
      if(g.mode==='training'){
        const index=g.fight.inspector?.hold?2:g.fight.inspector?1:0;
        rows.push({label:'Colisões',value:['Desligadas','Ao vivo','Quadro a quadro'][index],
          change:d=>{g.inspecionar((index+3+d)%3);g.render()}});
      }
    }
    rows.push({label:'Comandos e combos',icon:'list',go:()=>g.moves()},{label:'Opções',icon:'options',go:()=>g.options()},
      {label:'Controles',icon:'controls',go:()=>g.controls()},{label:'Menu principal',icon:'home',go:()=>g.home()});
    g.items=rows;
    return `<div class="overlay"><small>${modes[g.mode][0]}</small><h1>Pausa</h1>${menuButtons(rows,'paused')}</div>${footer(g)}`;
  }
  function result(g){
    const f=g.fight,w=f.winner,victor=w===-1?null:V.roster[f.active(w).id];
    const won=w===0,end=g.mode==='arcade'&&won&&g.round===3;
    const title=w===-1?'Empate':end?'Arcade concluído':g.mode==='versus'?'Vitória • J'+(w+1):won?'Vitória':'Derrota';
    let summary=f.reason;
    if(g.mode==='survival')summary+=`  •  ${g.round-(won?0:1)} vitória(s)  •  Melhor ${P.record}`;
    if(g.mode==='arcade')summary+=`  •  Etapa ${g.round} / 3`;
    g.items=[];
    if(g.series&&won&&!end)g.items.push({label:'Próxima luta',icon:'play',primary:true,go:()=>g.loadRun(P[g.mode])});
    else if(g.mode!=='survival'&&!end)g.items.push({label:'Revanche',icon:'reset',primary:true,go:()=>g.iniciarPronto()});
    g.items.push({label:g.series?'Nova série':'Mudar equipe',icon:'controls',go:()=>g.pick()},{label:'Menu principal',icon:'home',go:()=>g.home()});
    const portrait=V.closeups[victor?.id]?`<div class="winner winArt nova${victor.id}"></div>`:victor?face(victor.id,'winner'):'';
    return `<div class="result" style="--color:${victor?.color||'#fff'}">${portrait}
      <section><small>${summary}</small><h1>${title}</h1><p>${victor&&P.subtitles?`“${victor.quote}” &nbsp; — &nbsp; ${victor.name}`:''}</p>
      ${menuButtons(g.items)}</section></div>${footer(g)}`;
  }
  function complete(g){
    const ex=g.exercise,final=ex===V.exercises.length-1;
    g.items=[{label:final?'Escolher lutador':'Próximo desafio',primary:true,icon:'play',go:()=>{if(final)g.pick();else{g.exercise++;g.restart()}}},
      {label:'Repetir',icon:'reset',go:()=>g.restart()},{label:'Menu principal',icon:'home',go:()=>g.home()}];
    return `<div class="overlay"><small>${V.exercises[ex].title} • ${ex+1} / ${V.exercises.length}</small><h1>Concluído!</h1>${menuButtons(g.items)}</div>${footer(g)}`;
  }
  V.UI={home,duel,setup,pick,ready,controls,options,moves,pause,result,complete,overwrite,
    studio:g=>g.studio.markup(heading,menuButtons,footer)};
})();
