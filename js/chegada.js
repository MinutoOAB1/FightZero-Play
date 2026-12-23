// A entrada usa a arte local da própria arena e não executa a simulação.
// Movimento em transform e opacity para a câmera continuar durante a decodificação.
(()=>{
  'use strict';
  const V=globalThis.V;
  const mapas=[
    {cor:'#ffb45d',glow:'#ff7a28',x:49,y:16,dx:-2.2,dy:-2.6,
      simbolo:'M8 34a16 16 0 1 1 32 0M24 3v6M5 14l5 5m33-5-5 5M2 34h44M9 40h30m-21 5h12'},
    {cor:'#ffb9de',glow:'#ffd1e7',x:83,y:23,dx:-3.2,dy:1.2,
      simbolo:'M24 18C9 1 39 1 24 18ZM30 22C42 3 52 32 30 22ZM28 29C51 34 26 53 28 29ZM20 29C22 53-3 34 20 29ZM18 22C-4 32 6 3 18 22ZM24 22v5'},
    {cor:'#ffdb84',glow:'#ffcd62',x:51,y:47,dx:3.1,dy:-1.2,
      simbolo:'M3 15 24 4l21 11H3Zm5 5h32M11 21v15m9-15v15m8-15v15m9-15v15M7 37h34M3 43h42'},
    {cor:'#96eeff',glow:'#71e7fc',x:34,y:28,dx:2.3,dy:-2.9,
      simbolo:'M24 3v42M6 13l36 22M6 35l36-22M17 9l7 7 7-7M17 39l7-7 7 7M7 21l10-2-2-9M7 27l10 2-2 9M41 21l-10-2 2-9M41 27l-10 2 2 9'}
  ];
  function clima(id){
    if(!V.prefs.effects)return '';
    const total=Math.round([27,25,12,39][id]*Math.min(1,V.prefs.effects));
    let arte='';
    for(let i=0;i<total;i++){
      const n=(i*71+13)%101,prof=(i*17+4)%13;
      const size=id===1?6+prof:id===3?2+prof*.5:2+prof*.38;
      const time=(id===1?9:id===3?7:6)+(12-prof)*.38;
      arte+='<i style="left:'+n+'%;width:'+size+'px;--t:'+time+'s;--r:'+((i*73)%360)+
        'deg;--dx:'+((i%3-1)*80+(id===1?-240:80))+'px;animation-delay:-'+time*((i*37)%61)/61+'s"></i>';
    }
    if(id===2){
      for(let i=0;i<5;i++){
        arte+='<b style="top:'+(16+i*2.7)+'%;animation-delay:-'+(4+i*1.27)+'s;--k:'+(1-i*.1)+'"><u></u><u></u></b>';
      }
    }
    return '<div class="ch-clima" aria-hidden="true">'+arte+'</div>';
  }
  function time(g,s,face){
    const ids=g.picks[s];
    return `<div class="ch-team sl-${s}">
      <div class="ch-roster">${ids.map((id,i)=>`<div class="ch-face" title="${V.roster[id].name}" aria-label="${V.roster[id].name}">${face(id)}</div>`).join('')}</div>
      <div class="ch-name"><span>${g.sideLabel(s)}</span> ${V.roster[ids[0]].name}</div>
    </div>`;
  }
  function tela(g,face){
    const id=g.stage,m=mapas[id],nome=V.stages[id],key=V.stageKeys[id];
    const modo=V.modes[g.mode][0]+(g.series?'  /  Luta '+g.round:'');
    return `<section class="ch-arrival ch-${key}" data-stage="${id}" aria-label="${nome}"
      style="--cor:${m.cor};--glow:${m.glow};--dx:${m.dx}%;--dy:${m.dy}%;--x:${m.x}%;--y:${m.y}%;--fx:${Math.min(1,V.prefs.effects)};--luz:${V.prefs.flash}">
      <div class="ch-pan"><img src="${V.asset(key)}" alt="" draggable="false"><div class="ch-ray"></div><div class="ch-atmos"></div></div>
      ${clima(id)}<div class="ch-shade"></div>
      <img class="ch-logo" src="assets/titulo.svg" alt="Rivals">
      <button type="button" data-do="back" class="ch-back"><kbd>${g.device==='pad'?'B':'Esc'}</kbd> Voltar</button>
      <div class="ch-title">
        <div class="ch-kicker"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${m.simbolo}"/></svg>
          <span>Arena 0${id+1}</span><i></i>${modo}</div>
        <h1>${nome.replace(' • ','<br><span>')}${id===2?'</span>':''}</h1>
      </div>
      <div class="ch-vs">${time(g,0,face)}<b>VS</b>${time(g,1,face)}</div>
      <div class="ch-cut" aria-hidden="true"></div></section>`;
  }
  function movimento(g){
    const screen=document.getElementById('screen');
    if(g.page!=='loading')return;
    screen.classList.toggle('p-motion',!V.movimentoReduzido());
    screen.classList.toggle('p-still',V.movimentoReduzido());
  }
  const aguardar=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const quadro=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  function acompanhar(screen,continua){
    const raiz=screen.querySelector('.ch-arrival');
    let inicio;
    async function abrir(){
      await quadro();
      inicio=performance.now();
      if(continua())await quadro();
    }
    async function fechar(){
      if(V.movimentoReduzido())return;
      // Sobrepor a entrada ao trabalho real. Um reencontro com todo o
      // material em cache só completa a tomada curta de apresentação.
      await aguardar(Math.max(0,950-(performance.now()-inicio)));
      if(!continua()||V.movimentoReduzido())return;
      raiz.classList.add('ch-pronta');
      await aguardar(185);
    }
    return {abrir,fechar};
  }
  V.Chegada={tela,movimento,acompanhar,clima,simbolo:id=>mapas[id].simbolo};
})();
