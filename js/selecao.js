/* Ignição • animação de retratos no seletor de equipe. */
(() => {
  'use strict';
  const V=globalThis.V, P=V.prefs, tau=2*Math.PI;
  const {sin,cos,min,max}=Math;
  // A página recebe a decisão de movimento já resolvida em V.palco.
  const ink=['#ff8a5d','#7befff','#ffcd64','#8effbd','#d7acff','#ff8fbf','#ff6837'];
  const speed=[1.85,1.32,1.23,2.4,1.52,2.18,1.36];
  V.elencoSelecao=()=>V.roster;
  const frac=x=>x-Math.floor(x);
  let atlas,rosto6;
  function portrait(){
    if(!atlas){atlas=new Image();atlas.src=V.asset('rostos')}
    return atlas;
  }
  function canvas(w,h,where){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;el.setAttribute('aria-hidden','true');where.appendChild(el);
    return el.getContext('2d');
  }
  // Traços em coordenadas das células de 512 px, seguindo o desenho individual
  // do olho visível e do olho mais distante no ângulo de três quartos.
  const lids=[
    ['#b35c37','#f6a86c','#240e0f',
      [188,151,204,126,236,126,211,141,3.7]],
    ['#7c352d','#ac5544','#190e26',
      [182,158,194,125,248,126,217,147,4.6],
      [134,183,132,163,153,166,145,177,3.1]],
    ['#8b4028','#d07a4f','#241315',
      [209,119,218,104,252,108,230,114,3]],
    ['#e6915e','#ffc590','#21141b',
      [212,158,208,116,269,116,244,147,5.1],
      [157,192,133,156,177,172,170,184,3.9]],
    ['#c38793','#ffc6b8','#221027',
      [177,133,180,109,230,102,207,119,4.1],
      [127,168,119,157,135,155,131,164,2.3]],
    ['#9a175f','#fb49a5','#681345',
      [205,165,204,129,261,128,237,153,4.5],
      [144,195,138,170,165,175,154,187,3.3]],
    ['#9e250f','#ff7914','#150d16',
      [189,169,195,151,228,148,210,166,4]]
  ];
  function blink(c,id,value){
    if(value<=0)return;
    const [shadow,skin,stroke,...paths]=lids[id];
    for(const [x,y,x1,y1,x2,y2,u,v,w] of paths){
      const p=x1+(u-x1)*value, q=y1+(v-y1+6)*value;
      const grad=c.createLinearGradient(x,y1-4,x,y);
      grad.addColorStop(0,shadow);grad.addColorStop(.95,skin);
      c.fillStyle=grad;c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo(x1-3,y1-7,x2+2,y2-2);
      c.lineTo(x2+1,y2);c.quadraticCurveTo(p,q,x,y);c.closePath();c.fill();
      c.fillStyle=stroke;c.beginPath();c.moveTo(x-1,y+1);
      c.quadraticCurveTo(p-w*.8,q-w*1.25,x2+3,y2-1);
      c.quadraticCurveTo(p+w*.5,q+w,x-1,y+1);c.fill();
    }
  }
  function pose(c,id,t,anim){
    const phase=t*speed[id]+id*.85;
    const breath=sin(phase)*anim,sway=cos(phase*.62)*anim;
    c.translate(260+2*sway,257-3*breath);
    c.rotate((sway+breath*.25)*.005);
    c.scale(1.044+breath*.005,1.044+breath*.005);
    c.translate(-256,-256);
    if(id===6)c.drawImage(rosto6,0,0,512,512);
    else c.drawImage(atlas,id%3*512,(id/3|0)*512,512,512,0,0,512,512);
    const period=[4.1,5.7,5.1,3.65,6.3,4.34,5.82][id],clock=(t+id*.73)%period;
    // Fechamento rápido, pausa breve e abertura desacelerada.
    if(anim&&clock<.165)blink(c,id,min(1,clock/.046,(.165-clock)/.068));
  }
  // Pequenas mechas desenhadas à mão. A ponta segue o vento com atraso em relação à raiz.
  function hair(c,id,t,amount){
    if(!amount||id===2||id===6)return;
    const a=(t*speed[id]*1.68),dx=(sin(a)*6+cos(a*.53)*3)*amount,dy=cos(a-.81)*10*amount;
    function lock(x,y,bx,by,cx,cy,u,v,bend,w,shadow,base,edge){
      c.save();
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(bx,by,cx,cy,u,v);
      c.bezierCurveTo(cx+bend,cy+w,bx+bend*.6,by+w*.85,x,y);
      c.closePath();
      c.fillStyle=base;c.fill();c.strokeStyle=shadow;c.lineWidth=.95;c.stroke();
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(bx,by,cx,cy,u,v);
      c.strokeStyle=edge;c.lineWidth=1;c.stroke();
      c.restore();
    }
    if(id===0){
      lock(155,62,109,88,81,113+dy*.3,46+dx,118+dy,8,4,'#1f0717','#a00423','#fd464a');
      lock(413,289,453,259,482,278+dy*.6,525,239+dy*2,5,11,'#420515','#af0011','#ff3835');
    }else if(id===1){
      lock(142,52,128,95,108+dx*.7,171,48+dx,196+dy,5,0,'#251c49','#a9baff','#fff');
      lock(330,85,398,113,418+dx,211,385+dx,257+dy,6,2,'#232455','#95abea','#dbeaff');
    }else if(id===3){
      lock(303,45,377,55,426,102+dy*.75,473+dx,63+dy,4,6,'#113133','#68d7a1','#ddffba');
      lock(376,153,450,186+dy*.45,459+dx,228,440+dx,261+dy,6,-2,'#093238','#31b590','#77f8bd');
    }else if(id===4){
      lock(224,73,283,92,379,25+dy,464+dx,99+dy,3,5,'#290d41','#c892ee','#fcdfff');
      lock(365,151,427,193+dy*.4,455,164+dy,514,203+dy*1.75,-3,5,'#361052','#ddacfb','#ffefff');
    }else{
      lock(275,55,337,53,415+dx,165,379+dx,206+dy,4,-1,'#200c1c','#5c254c','#a24c7b');
      lock(309,197,340,271,358+dx,290,407+dx,271+dy,-2,5,'#18091a','#492641','#a95f80');
    }
  }
  function star(c,x,y,size,r,color){
    if(size<=0)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(size,size);
    c.beginPath();c.moveTo(0,-1);
    for(let i=0;i<4;i++){c.quadraticCurveTo(.05,-.05,.78,0);c.rotate(Math.PI/2)}
    c.fillStyle=color;c.fill();c.restore();
  }
  function light(c,x,y,r,color,alpha){
    c.save();c.globalAlpha*=alpha;
    const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
    c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // Brilhos nos acessórios, desenhados antes da atmosfera.
  function detail(c,id,t,amount){
    if(!amount||id===6)return;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=amount;
    const pulse=.5+.5*sin(t*2.7+id);
    if(id===0){
      light(c,149,97,69,'#ff2f05',.14+.25*pulse);
      light(c,259,346,92,'#ff4a0d',.26+.18*pulse);
      c.strokeStyle='#ffa535';c.lineWidth=1.85;c.globalAlpha*=.58;
      for(let j=0;j<3;j++){
        const k=t*2.2+j;
        c.beginPath();c.moveTo(192,71);
        c.bezierCurveTo(167,27-j*8,109,125+12*j,72-j*7+4*sin(k),135+j*6+8*cos(k));c.stroke();
      }
    }else if(id===1){
      for(const [x,y,index] of [[310,258,0],[136,271,1],[326,39,2],[350,435,3]]){
        const intensity=(.5+.5*sin(t*2.5+index*2))**6;
        light(c,x,y,43,'#33c8ff',.14+.49*intensity);
        star(c,x,y-8,3+intensity*17,.2*t,'#e9ffff');
      }
    }else if(id===2){
      const th=.92*t;
      for(let j=0;j<2;j++){
        const a=th+j*Math.PI;
        const x=337+70*cos(a)-14*sin(a),y=390+70*sin(a)-14*cos(a);
        light(c,x,y,57,'#ffb500',.22+.16*pulse);
        star(c,x,y,4+10*pulse,th,'#ffe9b1');
      }
      for(let i=0;i<3;i++)light(c,390+i*40,237-i*22,32,'#ffbc20',.16+.1*sin(t*2.3-i));
    }else if(id===3||id===4){
      const wind=id===3;
      c.lineWidth=1.35;c.strokeStyle=wind?'#beffd3':'#d9adff';
      c.globalAlpha*=.62;
      for(let j=0;j<3;j++){
        const a=t*(wind?2:1.25)+.82*j;
        const v=sin(a)*7+3*j;
        c.beginPath();
        if(wind){
          c.moveTo(270,24);
          c.bezierCurveTo(335,38+16*j,393,34+v,424+10*j,12+2*v);
        }else{
          c.moveTo(182,24);
          c.bezierCurveTo(250,129+v,381,-12+v,466+10*j,82+3*v);
        }
        c.stroke();
      }
      light(c,wind?349:377,wind?205:241,88,wind?'#35ffd3':'#b04aff',.28+.35*pulse);
      if(wind)star(c,348,210,4+12*pulse,-t*.2,'#ddffff');
    }else{
      const d=frac(t*.33);
      c.save();
      c.beginPath();
      c.moveTo(95,194);c.lineTo(123,166);c.lineTo(232,116);c.lineTo(318,115);c.lineTo(273,164);
      c.lineTo(193,193);c.lineTo(168,178);c.lineTo(112,226);c.closePath();c.clip();
      const grad=c.createLinearGradient(70+300*d,120,35+300*d,182);
      grad.addColorStop(0,'#ffabf300');grad.addColorStop(.6,'#fff5ff80');grad.addColorStop(.67,'#fffaffad');grad.addColorStop(1,'#fff0ff00');
      c.fillStyle=grad;c.fillRect(80,108,258,125);c.restore();
      light(c,269,133,48,'#ff1d88',.12+.2*pulse);
      star(c,285,130,5+11*pulse,.3,'#fff7ff');
    }
    c.restore();
  }

  // A arte de cada personagem é alinhada pelo rosto e pela direção do golpe.
  const cortes=[
    [913,0,80],[938,-27,82],[902,-151,86],
    [905,0,82],[920,-90,80],[930,0,78],[912,-130,82]
  ];
  const versus=`<svg viewBox="0 0 198 227" class="sl-vs" aria-label="Versus">
    <path d="M13 41l8 8 7-4 7 11 6 77 53-99-8 23 22-32 11-7-3 13 15-19-3 18 10-8-56 95-37 53-5-6-10 13-6-41-9-48 4 6zM172 56l17 6-12 27-20 16 6-19q-25 3-48 25l37-8 20 14-16 22-24 18-101 58 20-17-49 24 105-70 27-23-46 11-9-10 10-23q34-41 83-51M94 63l19-49-9 9zM21 158l-8-46 1 19zM50 213l85-50-9 9z" fill="#161416"/>
  </svg>`;
  const teclado=(key,txt)=>`<kbd>${key}</kbd>${txt}`;
  function bandeira(g,side,face){
    const ids=g.picks[side],vez=side===g.picking;
    if(g.size===1)return `<div class="sl-banner solo"><b>${g.sideLabel(side)}</b></div>`;
    const lista=Array.from({length:g.size},(_,i)=>{
      const id=ids[i],marca=vez&&ids.length===i;
      return `<span class="sl-slot ${marca?'sl-now':''}${id!=null?' sl-locked':''}" aria-label="${id==null?'Posição '+(i+1):V.roster[id].name}">${id==null?i+1:face(id)}</span>`;
    });
    return `<div class="sl-banner ${vez?'sl-turn':''}">
      <b>${g.sideLabel(side)}</b>${lista.join('')}</div>`;
  }
  function lado(g,side,face){
    return `<section class="sl-side sl-${side}" aria-label="${g.sideLabel(side)}">
      <div class="sl-number"></div><div class="sl-image"><div class="sl-crop"></div></div>
      ${bandeira(g,side,face)}
      <div class="sl-title"><h2></h2></div>
    </section>`;
  }
  function ficha(r){
    const stat=(n,v)=>`<div>${n}<b aria-label="${v} de 5">${[1,2,3,4,5].map(i=>'<u class="'+(v>=i?'lit':'')+'"></u>').join('')}</b></div>`;
    const special=[...r.specials,r.superName];
    const termos=['Especial','→ + Especial','↓ + Especial','Forte + Especial'];
    return `<article class="bio" style="--color:${ink[r.id]}">
      <div class="bioHead"><h2>${r.name}</h2><small>${r.role}</small></div>
      <p>${r.bio}</p><div class="stats"><div>Vida<b>${r.hp}</b></div>${stat('Mobilidade',r.mobility)}${stat('Alcance',r.range)}${stat('Dificuldade',r.difficulty)}</div>
      <div class="ability">${special.map((a,i)=>`<div><span>${termos[i]}</span><b>${a}</b></div>`).join('')}</div>
      <button class="sl-close" data-do="ficha" aria-label="Fechar ficha">×</button></article>`;
  }
  const marcadores=(g,id,icon)=>g.picks.map((team,j)=>team.includes(id)?
    `<span class="sl-pin sl-${j}">${g.sideLabel(j)} ${icon('check')}</span>`:'').join('');
  const instrucao=g=>{
    const turn=g.picks[g.picking].length;
    if(!g.selectBoth&&g.size===1)return '<span>CPU</span> Sorteio';
    const hint=turn?'Escolha a reserva '+turn:g.size>1?'Escolha o líder':'Escolha o lutador';
    return `<span>${g.sideLabel(g.picking)}</span> ${hint}`;
  };
  V.painelSelecao=(g,face,icon)=>{
    const pad=g.device==='pad',side=g.picking,ids=g.picks[side],turn=ids.length;
    const grid=V.elencoSelecao(g).map(o=>{
      const taken=ids.includes(o.id);
      const locked=marcadores(g,o.id,icon);
      return `<button data-i="${o.id}" data-rival="${g.sideLabel(1)}" class="tile ${taken?'taken':''}" aria-label="${o.name}" aria-pressed="${taken}" style="--color:${o.color}">
        ${face(o.id)}<strong>${o.name}</strong><div class="sl-confirmed">${locked}</div>
        <span class="sl-pointer">${g.sideLabel(side)}</span></button>`;
    }).join('');
    return `<div class="sl-deck sl-${side} ${g.size===1?'single':'squad'}">
      <div class="sl-scene"></div>
      <div class="signature">Rivals</div><h1 class="sl-header">Escolha seu lutador</h1>
      ${lado(g,0,face)}${lado(g,1,face)}
      <div class="sl-heat">${versus}</div>
      <div class="sl-instruction">${instrucao(g)}</div>
      <div class="sl-info"></div>
      <div class="sl-rack"><div class="grid" aria-label="Lutadores">${grid}</div></div>
      <footer><div>${teclado(pad?'✚':'← →','Navegar')}</div>
        <button data-do="ficha" class="sl-file">${teclado(pad?'LB / RB':'Tab','Ficha')}</button>
        <button data-do="back">${teclado(pad?'B':'Esc',side||turn?'Desfazer':'Voltar')}</button>
        <button data-do="escolher">${teclado(pad?'A':'Enter','Confirmar')}${icon('next')}</button>
      </footer></div>`;
  };
  let ilustracoes;
  V.anteciparSelecao=()=>{
    if(!ilustracoes||ilustracoes.length!==V.roster.length)ilustracoes=V.roster.map(o=>{
      const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
      // A guarda do Orun é exclusiva da seleção. Os filmes usam a pose de ataque.
      img.src=V.asset(o.id===2?'orunguarda':'rito'+o.id+'retrato');
      img.decode().catch(()=>{});
      return img;
    });
    return ilustracoes;
  };
  // Os retratos mudam no lugar. Mover o cursor não reinicia os
  // desenhos animados da grade nem a posição do ponteiro sobre os botões.
  V.selecao=(g,screen,face,icon)=>{
    const root=screen.querySelector('.sl-deck'),motion=screen.classList.contains('p-motion')?1:0;
    const sides=Array.from(root.querySelectorAll('.sl-side')),grid=Array.from(root.querySelectorAll('.tile'));
    const info=root.querySelector('.sl-info'),file=root.querySelector('.sl-file');
    const close=root.querySelector('button[data-do="back"]');
    // Uma instância de cada imagem por lado permite confrontos espelhados.
    // Enquanto a arte nova decodifica, conservar o retrato visível.
    const cache=V.anteciparSelecao().slice(0,grid.length),visiveis=[null,null];
    const paineis=sides.map((el,s)=>{
      const target=el.querySelector('.sl-crop');
      const imgs=cache.map((original,id)=>{
        const img=s?original.cloneNode(false):original;
        const [w,x,y]=cortes[id];
        img.className='';
        img.style.cssText='width:'+w+'px;left:'+x+'px;top:'+y+'px';
        target.appendChild(img);
        return img;
      });
      return {imgs,number:el.querySelector('.sl-number'),name:el.querySelector('h2')};
    });
    function show(s,id){
      const el=sides[s],r=V.roster[id],painel=paineis[s];
      if(el.dataset.id===String(id))return;
      el.dataset.id=id;
      const img=painel.imgs[id];
      const exibir=()=>{
        if(!root.isConnected||el.dataset.id!==String(id)||visiveis[s]===img)return;
        visiveis[s]?.classList.remove('sl-on');
        img.classList.add('sl-on');visiveis[s]=img;
      };
      if(img.naturalWidth)exibir();
      else img.onload=exibir;
      painel.number.textContent=String(id+1).padStart(2,'0');
      painel.name.textContent=r.name;
    }
    const previews=[3,0,1,2,4,5,6].slice(0,grid.length);
    let anterior=-1;
    function update(){
      const id=g.focus,s=g.picking;
      const other=previews.find(n=>n!==id&&!g.picks[0].includes(n));
      show(0,s?g.picks[0][0]:id);
      show(1,s?id:other);
      root.querySelector('.sl-instruction').classList.toggle('random',!g.selectBoth);
      for(let j=0;j<grid.length;j++)grid[j].classList.toggle('rival',!s&&g.selectBoth&&other===j&&g.size===1);
      if(anterior!==id){
        grid[anterior]?.removeAttribute('aria-current');
        grid[id].setAttribute('aria-current','true');anterior=id;
      }
      if(!g.fichaAtiva&&!root.classList.contains('sl-reading'))return;
      root.classList.toggle('sl-reading',g.fichaAtiva);
      file.setAttribute('aria-expanded',String(!!g.fichaAtiva));
      file.lastChild.nodeValue=g.fichaAtiva?'Fechar ficha':'Ficha';
      close.lastChild.nodeValue=g.fichaAtiva?'Fechar':s||g.picks[0].length?'Desfazer':'Voltar';
      info.innerHTML=g.fichaAtiva?ficha(V.roster[id]):'';
    }
    function equipe(){
      // Reaproveitar os retratos só enquanto a lista e o tamanho da equipe
      // forem os mesmos.
      if(grid.length!==V.elencoSelecao(g).length||root.classList.contains('single')!==(g.size===1)){
        g.render();return;
      }
      const s=g.picking;
      root.classList.toggle('sl-0',!s);root.classList.toggle('sl-1',!!s);
      root.querySelector('.sl-instruction').innerHTML=instrucao(g);
      close.lastChild.nodeValue=s||g.picks[0].length?'Desfazer':'Voltar';
      sides.forEach((el,i)=>{el.querySelector('.sl-banner').outerHTML=bandeira(g,i,face)});
      grid.forEach((b,i)=>{
        const taken=g.picks[s].includes(i);
        b.classList.toggle('taken',taken);
        b.setAttribute('aria-pressed',String(taken));
        b.querySelector('.sl-confirmed').innerHTML=marcadores(g,i,icon);
        b.querySelector('.sl-pointer').textContent=g.sideLabel(s);
      });
      update();
    }
    function dispositivo(){
      const pad=g.device==='pad';
      root.querySelectorAll('footer kbd').forEach((el,i)=>{
        el.textContent=(pad?['✚','LB / RB','B','A']:['← →','Tab','Esc','Enter'])[i];
      });
    }
    file.setAttribute('aria-expanded','false');
    update();
    const cards=grid.map(b=>canvas(256,256,b.querySelector('.face')));
    if(cards.length>6&&!rosto6){rosto6=new Image();rosto6.src=V.asset('rosto6')}
    const img=portrait();
    let last=-1,frame=0,pass=0,disposed=false;
    const tick=new Float64Array(cards.length);
    function paint(now){
      if(disposed||!root.isConnected)return;
      if(motion)frame=requestAnimationFrame(paint);
      if(pass&&now-last<15&&motion||!img.naturalWidth)return;
      const t=motion?now*.001:0;
      for(let i=0;i<cards.length;i++){
        if(i===6&&!rosto6.naturalWidth)continue;
        if(i!==g.focus&&pass&&motion&&(now-tick[i]<45||i%3!==pass%3))continue;
        tick[i]=now;
        const c=cards[i];
        c.setTransform(.50,0,0,.50,0,0);
        pose(c,i,t,motion);hair(c,i,t,motion);detail(c,i,t,motion*P.effects*P.flash*.75);
      }
      pass++;last=now;
    }
    function start(){if(!disposed)paint(performance.now())}
    if(img.naturalWidth)start();
    else img.addEventListener('load',start,{once:true});
    const release=()=>{
      if(g.page!=='pick')ilustracoes=null;
      for(const p of paineis)for(const im of p.imgs)im.onload=null;
      disposed=true;cancelAnimationFrame(frame);img.removeEventListener('load',start);
    };
    release.atualizar=update;
    release.equipe=equipe;
    release.dispositivo=dispositivo;
    return release;
  };
})();
