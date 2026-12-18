(() => {
  'use strict';
  const V=globalThis.V, P=V.prefs;
  const TAU=Math.PI*2, {sin,cos,min,max}=Math;
  // Uma escolha controla a apresentação inteira. "Sistema" acompanha a preferência
  // do SO em tempo real. Os ajustes de efeitos e câmera da luta são independentes.
  const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const reduce=()=>P.apresentacao==='off'||(P.apresentacao==='auto'&&systemMotion.matches);
  systemMotion.addEventListener('change',()=>{
    const g=V.game;
    if(P.apresentacao==='auto'&&['home','pick','duel','ready','result'].includes(g?.page))g.render();
  });
  function tag(root,element,cls){
    const el=document.createElement(element);
    el.className=cls;root.appendChild(el);return el;
  }
  function glow(c,x,y,r,col,amount){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.21,col+'76');g.addColorStop(1,col+'00');
    c.globalAlpha=min(1,amount);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  // Incandescência acompanhando a coroa do eclipse, entre as nuvens e o lenço.
  function eclipse(c,t,amount){
    const ox=930,oy=174;
    c.globalCompositeOperation='lighter';
    const wave=sin(t*1.56);
    glow(c,804,oy+101,185,'#ff5518',amount*(.19+.06*wave));
    glow(c,789,oy-51,128,'#ff9930',amount*(.15-.055*wave));
    for(let i=0;i<28;i++){
      const a=2.11+i*.086,ag=a+.033*sin(t*2+i*5);
      const x=ox+cos(ag)*167,y=oy+sin(ag)*167;
      const k=.5+.5*sin(i*7+t*2.4);
      glow(c,x,y,23+k*29,i%3?'#ff6415':'#ffe7a4',amount*(.07+.39*k*k*k));
      if(i%3)continue;
      c.save();c.translate(x,y);c.rotate(ag);c.globalAlpha=.46*k*amount;
      c.beginPath();c.moveTo(0,-13);
      c.bezierCurveTo(23+k*27,-5,4,16,10+4*wave,37);
      c.quadraticCurveTo(8,20,0,15);c.closePath();c.fillStyle='#ff963a';c.fill();c.restore();
    }
    // O brilho na luva e o reflexo nos olhos coincidem uma vez por ciclo.
    const beat=Math.pow(max(0,cos(t*.94-.9)),26)*amount*P.flash;
    if(beat>.003){
      for(const [x,y,r] of [[1136,173,26],[1072,222,14],[1030,550,105]]){
        glow(c,x,y,r,'#ff9420',beat*.77);
        c.save();c.translate(x,y);c.rotate(-.34);c.scale(3,.145);
        glow(c,0,0,r,'#fff7c4',beat*.77);c.restore();
      }
    }
    c.globalCompositeOperation='source-over';
  }
  // Três planos de cinzas em trajetórias turbulentas, com inércia ao mudar de opção.
  function ash(c,t,energy,amount){
    c.globalCompositeOperation='lighter';
    for(let i=0;i<Math.round(96*amount);i++){
      const n=i%3,age=(t*(.086+n*.032+.016*sin(i))+i*.613)%1;
      const y=928-age*1030,x=377+((37+i*407)%1350)-age*(108+n*170)+38*sin(i+t*(.84+.31*n)+age);
      if(x<465||x>1610||(y<387&&x>917&&x<1346))continue;
      const size=(.8+n*.5)*(1+.39*cos(i+t*2)),a=sin(age*3.14)*(.44+.22*cos(i+t*5));
      glow(c,x,y,size*(7+n),'#ff5b11',a*.74);
      c.globalAlpha=a;c.fillStyle=i%3?'#ffc173':'#ffe495';
      c.save();c.translate(x,y);c.rotate(.6+.54*sin(t*2+i));c.beginPath();c.moveTo(-size,0);
      c.lineTo(-size*.48,-size*1.4);c.lineTo(size*(2+energy*5+n),.12);
      c.lineTo(0,size);c.fill();c.restore();
    }
    c.globalCompositeOperation='source-over';
  }
  // Cada tela libera sua animação ao trocar de página ou de retrato.
  function frame(root,w,h,draw){
    const canvas=tag(root,'canvas','p-fx');
    canvas.setAttribute('aria-hidden','true');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    let id=0,last=-100,origin=performance.now(),closed=false;
    function loop(now){
      if(closed||!root.isConnected)return;
      if(now-last>=1000/45&&!document.hidden){
        last=now;ctx.clearRect(0,0,w,h);
        ctx.save();draw(ctx,(now-origin)/1000);ctx.restore();
      }
      id=requestAnimationFrame(loop);
    }
    loop(origin);
    return ()=>{closed=true;cancelAnimationFrame(id)};
  }
  function home(g,screen){
    const cover=screen.querySelector('.cover');
    if(!cover||reduce())return;
    const amount=min(1,P.effects);
    const logo=screen.querySelector('.logo');
    const ink=tag(logo,'div','p-light');
    ink.style.opacity=String(P.flash);
    ink.style.maskImage='url("'+logo.querySelector('img').src+'")';
    ink.setAttribute('aria-hidden','true');
    if(!amount)return;
    screen.querySelectorAll('.homeList button').forEach((b,i)=>b.style.setProperty('--p-index',i));
    let previous=g.focus,kick=0;
    return frame(cover,1600,900,(c,t)=>{
      if(previous!==g.focus){kick=1;previous=g.focus}
      kick*=.91;
      eclipse(c,t,amount);
      ash(c,t,kick,amount);
    });
  }
  // Maestria · os cortes, a órbita e os reflexos só vivem na tela de confronto.
  // O selo é vetorial. A única camada animada das letras é o grupo já composto.
  const selo=`<svg viewBox="0 0 360 360" role="img" aria-label="Contra">
    <defs>
      <radialGradient id="cf-lua" cx=".4" cy=".22" r=".77">
        <stop stop-color="#252745"/><stop offset=".65" stop-color="#090e20"/><stop offset=".95" stop-color="#100d1a"/><stop offset="1" stop-color="#983f1c"/>
      </radialGradient>
      <linearGradient id="cf-ouro" x1=".33" y1="0" x2=".67" y2="1">
        <stop stop-color="#ac6734"/><stop offset=".12" stop-color="#fffad6"/><stop offset=".39" stop-color="#ffcc69"/>
        <stop offset=".54" stop-color="#b96e35"/><stop offset=".78" stop-color="#f8c36a"/><stop offset="1" stop-color="#fff4d0"/>
      </linearGradient>
      <linearGradient id="cf-esmalte" x1="0" y1="0" x2=".23" y2="1">
        <stop stop-color="#fffef6"/><stop offset=".48" stop-color="#fff7d8"/><stop offset=".51" stop-color="#ffd27d"/>
        <stop offset=".85" stop-color="#f69c40"/><stop offset="1" stop-color="#f86427"/>
      </linearGradient>
      <path id="cf-vs" d="M29 104 119 92 106 103 112 211 181 75 235 67 210 86 108 273 69 281 61 240 69 252 53 110Z
        M325 93 306 137 300 129 242 138 214 171 277 164 287 175 276 197 220 254 126 268 162 221 155 238 206 229 235 195 168 201 163 185 224 111 281 103 267 113Z"/>
      <path id="cf-grande" d="m180 24 4 17-4 14-4-14Z" fill="#ffdf97"/>
      <path id="cf-raio" fill="#ffecc2" d="m180 0 5 27 23 5-23 4-5 27-5-27-23-4 23-5Z"/>
    </defs>
    <circle cx="180" cy="180" r="132" stroke="url(#cf-ouro)" stroke-width="3.8" fill="url(#cf-lua)"/>
    <circle cx="180" cy="180" r="126" stroke="#f29b57" stroke-width="1" opacity=".5" fill="none"/>
    <g class="cf-orbita" fill="none">
      <circle cx="180" cy="180" r="149" stroke="url(#cf-ouro)" stroke-width="2" stroke-dasharray="106 8 112 8"/>
      <circle cx="180" cy="180" r="141" stroke="#fad285" stroke-opacity=".78" stroke-width="5" stroke-dasharray="1 8.23"/>
      <circle cx="180" cy="180" r="155" stroke="#ffe6b5" stroke-opacity=".68" stroke-width="1" stroke-dasharray="58 185.48"/>
      ${[0,60,120,180,240,300].map(angle=>'<use href="#cf-grande" transform="rotate('+angle+' 180 180)"/>').join('')}
    </g>
    <g transform="rotate(18 180 180)"><use href="#cf-raio"/><use href="#cf-raio" transform="rotate(180 180 180)"/></g>
    <g transform="rotate(-4 180 180)">
      <path d="m8 103 103-32-10 8 62-11-31 26Zm162 38 162-63-19 18L194 140ZM4 267l65-24-4 11Zm323-38-84 38 12-16Z" fill="#f98c38"/>
      <use href="#cf-vs" fill="#070b16" stroke="#070b16" stroke-width="18" stroke-linejoin="round"/>
      <use href="#cf-vs" y="7" fill="#a1371c" stroke="#f17226" stroke-width="3"/>
      <use href="#cf-vs" fill="url(#cf-esmalte)" stroke="#ffefba" stroke-width="2"/>
      <path d="m2 115 74-22-4 8Zm134 128 78-12-32 9Zm99-138 97-20-20 9Zm-71 87 80-12-30 10Zm-23-60 48-77-5 15ZM77 273l-20 31 15-29Z" fill="#fffbe0"/>
      <path d="m79 107 5 91-7-40Zm74 65 68-78-38 48Zm21 24 57-10-27 8Zm84 1 36-18-43 27Zm-47 50 54-31-45 19Z" fill="#0a0c17"/>
    </g>
  </svg>`;
  // A posição dos olhos de cada desenho foi alinhada à mesma linha de confronto.
  const enquadramentos=[
    [1320,-174,-102],[1300,-213,-70],[1284,-155,-166],
    [1337,-198,-96],[1324,-201,-79],[1260,-128,-110]
  ];
  const feixes=`<svg viewBox="0 0 920 560" preserveAspectRatio="none" aria-hidden="true">
    <path fill="currentColor" opacity=".48" d="M0 0h78l630 219L0 52Zm0 95 567 119L0 122Zm0 74 415 47L0 185Zm0 335 621-184L0 535Zm92 56 511-208-422 208Z"/>
    <path fill="#fff7dd" opacity=".75" d="M20 0h22l492 171ZM0 64l496 121L0 70ZM0 136l397 61L0 139ZM0 480l511-129L0 484ZM0 546l560-187L0 553Z"/>
  </svg>`;
  function confrontoLado(g,root,id,s,duelo){
    const r=V.roster[id],lado=duelo?(s?(g.spotlight.rival===3?'J2':'CPU'):'J1'):g.sideLabel(s);
    const [largura,x,y]=enquadramentos[id];
    const apoios=root.querySelectorAll('.fighterRow:not(.lead)');
    root.className='cf-time cf-t'+s+' cf-id'+id;
    root.replaceChildren();
    root.style.setProperty('--tinta',r.color);
    const fundo=tag(root,'div','cf-fundo');
    fundo.setAttribute('aria-hidden','true');
    tag(fundo,'div','cf-feixes').innerHTML=feixes;
    const imagem=tag(fundo,'div','cf-retrato');
    imagem.style.cssText='width:'+largura+'px;left:'+x+'px;top:'+y+'px;background-image:url("'+V.asset('rito'+id+'retrato')+'")';
    const placa=tag(root,'div','cf-placa');
    const perfil=tag(placa,'div','cf-perfil');
    tag(perfil,'b','cf-lado').textContent=lado;
    tag(perfil,'span','cf-papel').textContent=r.role;
    tag(placa,'h2','cf-nome').textContent=r.name;
    if(apoios.length){
      const grupo=tag(placa,'div','cf-reserva');
      grupo.setAttribute('aria-label','Apoios');
      for(const row of apoios)grupo.appendChild(row);
    }
  }
  function confrontation(g,screen){
    const duelo=g.page==='duel',host=screen.querySelector(duelo?'.duelBanner':'.match');
    const ids=duelo?[g.spotlight.lead,3-g.spotlight.lead]:g.picks.map(team=>team[0]);
    const arena=duelo?g.spotlight.stage:g.stage;
    const nome=V.stageKeys[arena];
    screen.style.setProperty('--cf-local','url("'+V.asset(nome)+'")');
    const amount=min(1,P.effects);
    host.classList.add('cf-embate');
    host.style.setProperty('--cf-fx',amount);
    host.style.setProperty('--cf-flash',amount*P.flash);
    host.querySelector(duelo?'b':'h1').remove();
    const times=[...host.children];
    times.forEach((time,s)=>confrontoLado(g,time,ids[s],s,duelo));
    if(!duelo){
      const top=screen.querySelector('header small');
      top.appendChild(document.createTextNode('   /   '+g.picks.map(t=>t.length).join(' × ')));
    }
    const corte=tag(host,'div','cf-corte');
    corte.setAttribute('aria-hidden','true');
    const marca=tag(host,'div','cf-marca');
    marca.innerHTML=selo;
    if(amount){
      const po=tag(host,'div','cf-po');po.setAttribute('aria-hidden','true');
      // Um único conjunto de brasas em cada direção, fora dos olhos dos lutadores.
      for(let s=0;s<2;s++){
        const coluna=tag(po,'div','cf-faisca');
        coluna.style.setProperty('--tinta',V.roster[ids[s]].color);
        for(let n=0;n<2;n++){
          const grupo=tag(coluna,'div','cf-fio');
          let cor='',luz='';
          for(let i=0;i<35;i++){
            const x=(i*527+51*n+101*s)%780,y=(i*191+87*n+154*s)%520;
            // Reservar os olhos, os letreiros e os ícones de assistência.
            if(x>174&&y>245||x>128&&x<534&&y>30&&y<244)continue;
            const k=2+i%4;
            cor+='M'+x+' '+y+'l'+(-2*k)+' '+k+' '+(k*1.5)+' '+(-1.45*k)+' '+(k*1.8)+' '+(-.08*k)+'z';
            if(i%2)luz+='M'+x+' '+y+'l'+(-1.3*k)+' '+(.48*k)+' '+k+' '+(-.8*k)+'z';
          }
          grupo.innerHTML='<svg viewBox="0 0 800 560"><path fill="currentColor" d="'+cor+'"/><path fill="#fff5ae" d="'+luz+'"/></svg>';
        }
      }
    }
    if(!reduce()&&!screen.classList.contains('p-rest')){
      // O áudio segue o primeiro desenho e o encontro dos retratos mesmo com leitura a frio.
      times[0].querySelector('.cf-retrato').addEventListener('animationstart',e=>{
        if(e.animationName==='cf-ataque'&&host.isConnected&&!document.hidden)
          g.sound.fx('sweep',.124,1.14,-.6,0,.52);
      },{once:true});
      function impacto(e){
        if(e.animationName!=='cf-selo')return;
        marca.removeEventListener('animationstart',impacto);
        if(!marca.isConnected||document.hidden||g.page!==(duelo?'duel':'ready'))return;
        g.sound.fx('sub',.19,1.22);
        g.sound.fx('gate',.147,1.09);
      }
      marca.addEventListener('animationstart',impacto);
    }
    return ()=>screen.style.removeProperty('--cf-local');
  }
  V.confrontoConfirmado=screen=>{
    // O impulso usa apenas o tempo já necessário para preparar a próxima luta.
    if(!reduce())screen.querySelector('.cf-embate')?.classList.add('cf-partida');
  };
  let lastPage='',lastLead=-1;
  V.palco=(g,screen)=>{
    const lead=g.spotlight?.lead;
    screen.classList.toggle('p-rest',g.page==='duel'&&lastPage===g.page&&lastLead===lead);
    lastPage=g.page;lastLead=lead;
    const still=reduce();
    screen.classList.toggle('p-motion',!still);
    screen.classList.toggle('p-still',still);
    switch(g.page){
      case 'home':return home(g,screen);
      case 'pick':return V.selecao(g,screen);
      case 'duel':case 'ready':return confrontation(g,screen);
      case 'result':return V.vitoria(g,screen);
    }
  };
})();
