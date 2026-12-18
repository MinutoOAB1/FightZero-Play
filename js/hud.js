/* Placar e painel de prática. A apresentação acompanha os passos da
   simulação, sem escrever no estado de combate. */
(() => {
  'use strict';
  const V = globalThis.V ||= {};
  const {min,max,ceil,floor} = Math;
  const ink='#080d1c', cream='#fff9e9', mint='#82ffc9', gold='#ffe77a';
  const teamColor=['#ff5035','#39dafa'],teamLight=['#ffb477','#abffff'];
  const champagne='#ffe1a0',bronze='#b39060';
  const cap = (v,lo=0,hi=1) => max(lo,min(hi,v));
  const sec = frames => (ceil(frames/6)/10).toFixed(1).replace('.',',')+' s';
  function grad(c,y,h,...colors) {
    const fill=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
    return fill;
  }
  function path(c,pts) {
    c.beginPath(); c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
    c.closePath();
  }
  function poly(c,color,...pts) {
    path(c,pts); c.fillStyle=color; c.fill();
  }
  function box(c,color,x,y,w,h) {
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function slab(c,color,x,y,w,h,cut=7) {
    poly(c,color,x+cut,y,x+w,y,x+w-cut,y+h,x,y+h);
  }
  function text(c,value,x,y,size,opts={}) {
    c.save(); c.translate(x,y);
    if(opts.flip) c.scale(-1,1);
    if(opts.title) c.transform(1,0,-0.13,1,0,0);
    const n = Math.round(size*(V.prefs.large && !opts.title ? 1.15 : 1));
    c.font=opts.title ? n+'px Impact, Haettenschweiler, "Arial Black", sans-serif' :
      'bold '+n+'px "Bahnschrift", "Segoe UI", Arial, sans-serif';
    c.textAlign=opts.center?'center':!!opts.end!==!!opts.flip?'right':'left';
    c.textBaseline='middle'; c.lineJoin='round';
    const s=String(value), width=opts.w||1520;
    if(opts.edge) { c.lineWidth=opts.edge; c.strokeStyle=ink; c.strokeText(s,0,0,width); }
    c.fillStyle=opts.color||cream; c.fillText(s,0,0,width);
    c.restore();
  }
  function bind(game,side,action) {
    const map=(game.devices?.[side]??game.device)==='pad'?V.prefs.pad:V.prefs.keys;
    return V.label(map[side][action]?.[0]);
  }
  const commands = {
    low:['down','medium'],launcher:['down','heavy'],anti:['front','heavy'],
    throw:['light','medium'],rush:['front','special'],skill:['down','special'],
    super:['heavy','special'],jump:['up'],assist:['a1'],alt:['down','a1']
  };
  function command(game,side,id) {
    const front=game.fight.active(side).dir===1?'right':'left';
    return (commands[id]||[id]).map(a=>bind(game,side,a==='front'?front:a)).join('+');
  }
  function face(c,atlas,id,x,y,w,h,cut,dead) {
    c.save();
    path(c,[x+cut,y,x+w,y,x+w-cut,y+h,x,y+h]); c.clip();
    box(c,V.roster[id].color,x,y,w,h);
    if(atlas?.complete && atlas.naturalWidth) {
      const a=atlas.naturalWidth/3, b=atlas.naturalHeight/2;
      const source=min(a,b)*0.85;
      c.translate(x+w,y); c.scale(-1,1);
      c.drawImage(atlas,id%3*a+a*0.063,floor(id/3)*b+b*0.022,source,source,0,0,w,h);
    }
    c.restore();
    if(dead) slab(c,'#080d1cb8',x,y,w,h,cut);
  }
  // O vidro das barras fica sob o traço de dano. A ponta luminosa e
  // as marcas de décimos continuam legíveis em fundos claros.
  function health(c,x,y,w,h,hp,trail,s) {
    const cut=10,track=w-cut,edge=max(2,track*hp);
    slab(c,ink,x-5,y-5,w+10,h+10,cut+4);
    slab(c,'#c3aa7e',x-2,y-2,w+4,h+4,cut+2);
    slab(c,ink,x-1,y-1,w+2,h+2,cut);
    slab(c,'#323344',x,y,w,h,cut);
    if(trail>hp)slab(c,'#ffe7bc',x,y,track*trail+cut,h,cut);
    if(hp>0) {
      const tone=grad(c,y,h,teamLight[s],teamColor[s],s?'#0793ba':'#c32533');
      slab(c,tone,x,y,edge+cut,h,cut);
      slab(c,'#ffffff62',x+cut-1,y,edge+1,2,1);
      slab(c,'#ffffff21',x+cut-4,y+2,edge+3,6,3);
      slab(c,'#07091934',x,y+h-4,edge+2,4,2);
      if(hp<.25)for(let i=0;i+5<edge;i+=14)slab(c,'#170e2a55',x+i,y,cut+5,h,cut);
      slab(c,'#fff7dc',x+edge-min(3,edge),y,cut+min(3,edge),h,cut);
    }
    for(let i=1;i<10;i++){
      const x1=x+track*i/10;
      if(i===5)slab(c,'#06091e85',x1,y,cut+1.8,h,cut);
      else slab(c,'#090f2966',x1,y+h-8,5,8,3);
    }
  }
  function lineup(c,hud,game,s) {
    const f=game.fight, a=f.active(s), r=V.roster[a.id];
    const color=teamColor[s],side=game.sideLabel(s);
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const reserves=f.reserves(s), allyOut=f.assists.some(a=>a.side===s);
    // Chanfros das duas alas seguem a abertura do emblema central.
    poly(c,V.prefs.contrast?ink:'#090f20ec',60,22,738,22,704,94,59,94);
    poly(c,bronze,102,21,736,21,734,23,104,23);
    poly(c,color,129,21,340,21,320,25,128,25);
    slab(c,color,141,28,76,28,8);
    t(side,180,43,19,{center:true,color:ink,w:48});
    t(r.name.toUpperCase(),226,43,34,{title:true,w:167});
    if(V.prefs.simple[s]&&side!=='CPU')t('SIMPLES',392,43,15,{color:teamLight[s],w:82});
    t(a.hp+' / '+a.maxHp,696,44,21,{end:true,w:164,color:cream});
    health(c,145,62,567,25,cap(a.hp/a.maxHp),hud.trails[s]?.value??a.hp/a.maxHp,s);
    // Retratos e brasões conservam o sentido do olhar no espelho.
    slab(c,ink,16,14,144,117,24);
    slab(c,grad(c,17,111,'#fff8df','#c99d65','#ffe6a7'),20,17,136,111,22);
    slab(c,ink,23,20,130,105,21);
    face(c,hud.atlas,a.id,25,22,125,101,20,!a.hp);
    poly(c,color,18,130,21,119,72,119,84,124,130,124,127,130);
    poly(c,cream,25,20,38,20,26,73,14,89);
    poly(c,color,25,20,34,20,22,73,14,82);
    poly(c,cream,38,124,77,124,87,127,44,127);
    for(let i=0;i<reserves.length;i++) {
      const ally=reserves[i],x=139+i*239,ready=ally.hp>0&&!ally.cd&&!allyOut;
      const hp=cap(ally.hp/ally.maxHp);
      const key=side==='CPU'?'A'+(i+1):bind(game,s,i?'a2':'a1');
      slab(c,ink,x-8,117,242,44,9);
      slab(c,ready?color:'#59657e',x-6,119,55,40,8);
      face(c,hud.atlas,ally.id,x-4,121,51,36,7,!ally.hp);
      t(V.roster[ally.id].name.toUpperCase(),52+x,133,17,{color:ally.hp?cream:'#b1bacd',w:72});
      if(!ally.hp)t('FORA',x+215,133,15,{end:true,color:'#bfc8d6',w:80});
      else if(!ready)t(ally.cd?sec(ally.cd):'AGUARDE',x+215,133,15,{end:true,color:teamLight[s],w:84});
      else {
        t('APOIO',x+175,133,13,{end:true,color:teamLight[s],w:48});
        slab(c,color,x+181,122,41,21,5);
        t(key,201+x,133,16,{center:true,color:ink,w:33});
      }
      slab(c,'#3e485e',x+49,147,169,8,3);
      if(ally.hp)slab(c,ready?color:teamLight[s],x+49,147,hp*166+3,8,3);
    }
  }
  function guardMeter(c,game,s){
    const f=game.fight.active(s),d=f.defesa;
    if(!d||!f.hp)return;
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const a=cap(d.guarda/100),broken=f.state==='stagger';
    const color=broken?'#ff7754':d.resposta?mint:a<.31?'#ff895e':a<.55?gold:'#9feeff';
    slab(c,'#080d1df2',134,91,406,25,8);
    poly(c,color,151,98,158,96,165,98,164,106,158,111,152,106);
    poly(c,ink,154,100,158,99,162,100,161,105,158,108,155,105);
    t(broken?'QUEBRA':'GUARDA',171,104,14,{color,w:60});
    const base=240,size=226;
    for(let i=0;i<4;i++){
      const x=base+size*i/4,n=cap(a*4-i);
      slab(c,'#41465b',x,99,size/4+1,8,3);
      if(n)slab(c,color,x,99,(size/4-2)*n+3,8,3);
    }
    t(broken?f.remaining+' q':ceil(d.guarda),514,104,15,{color,w:36,end:true});
  }
  function defenseHint(c,game,s){
    const fight=game.fight,f=fight.active(s),d=f.defesa,team=fight.teams[s];
    if(!d||!f.hp||game.sideLabel(s)==='CPU'||!V.prefs.assistHints||fight.winner!==null)return;
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const key=a=>bind(game,s,a);
    let label='',keys='',cost=0;
    if(d.resposta){label='CONTRA-ATAQUE';keys=[key('light'),key('medium'),key('heavy')].join(' / ')}
    else if(V.Defesa.recupera(f)){label='RECUPERAR';keys=key('up')}
    else if(V.Defesa.interrompe(fight,f)&&team.energy>=2){label='INTERROMPER';keys=key('light')+' + '+key('heavy');cost=2}
    else if(f.state==='block'&&team.energy>=1){label='REVERTER';keys=key('medium')+' + '+key('heavy');cost=1}
    if(label){
      const x=118,y=786;
      slab(c,'#07091afa',x,y,396,30,7);
      slab(c,mint,x+5,y+3,131,24,6);
      t(keys,x+69,y+16,16,{color:ink,center:true,w:109});
      t(label,x+151,y+16,18,{title:true,color:cream,w:168});
      if(cost)t('×'+cost,x+369,y+16,19,{title:true,color:gold,end:true,w:44});
      if(d.resposta)slab(c,mint,x+143,y+27,Math.max(3,233*cap(d.resposta/17)),2,1);
    }
  }

  // Faixa luminosa restrita aos segmentos completos. Sem filtros de blur.
  function chargeLight(c,s,levels,tick,fx){
    if(!levels||!fx)return;
    const full=levels===V.rules.energyMax,w=levels*84-2;
    const wave=.5+.5*Math.sin(tick*.107+s*.85);
    const x=90+((tick*4+s*51)%(w+128))-64;
    c.save();
    c.globalCompositeOperation='lighter';
    const tint=full?'#ffae32':teamLight[s];
    for(let i=0;i<4;i++){
      c.globalAlpha=fx*(.035+wave*.041)*(full?1.55:1);
      slab(c,tint,90-i*2,822-i*3,w+7+i*4,21+i*6,8+i);
    }
    c.beginPath();
    for(let i=0;i<levels;i++){
      const l=90+84*i;
      c.moveTo(l+8,822);c.lineTo(l+89,822);c.lineTo(l+81,843);c.lineTo(l,843);c.closePath();
    }
    c.clip();
    for(let j=0;j<5;j++){
      c.globalAlpha=fx*(.06+j*.023);
      slab(c,cream,x-42+j*9,820,92-j*17,27,14);
    }
    if(full){
      c.globalAlpha=fx*(.62+.29*wave);
      for(let i=0;i<16;i++){
        const px=91+(i*91+tick*(1+i%3))%w,py=825+((i*37+tick*.49)%16);
        box(c,cream,px,py,i%4?2:6,1.4);
        if(i%4===0)box(c,cream,px+2,py-2,1.5,5);
      }
    }
    c.restore();
  }
  // A varredura toca só a parte opaca da barra, sem recompor textos e controles.
  function strip(c,s,levels,tick,partial){
    const maxBars=V.rules.energyMax,full=levels>=maxBars,chunk=420/maxBars,color=teamColor[s];
    if(partial){
      c.save();c.beginPath();c.rect(106,820,407,25);c.clip();
      box(c,ink,105,819,409,27);
    }
    const fill=grad(c,822,21,cream,full?gold:teamLight[s],full?'#f9a02c':color);
    for(let i=0;i<maxBars;i++) {
      const x=90+i*chunk,amount=cap(levels-i);
      slab(c,'#354056',x,822,chunk+5,21,8);
      if(amount>0){
        slab(c,fill,x,822,(chunk-3)*amount+8,21,8);
        slab(c,'#fffdee6b',x+7,822,(chunk-3)*amount+1,2,1);
      }
    }
    chargeLight(c,s,floor(levels),tick,V.prefs.effects??1);
    if(partial)c.restore();
  }
  function energy(c,game,s) {
    const f=game.fight,team=f.teams[s],color=teamColor[s];
    const ai=game.sideLabel(s)==='CPU';
    const levels=cap(team.energy,0,V.rules.energyMax),count=floor(levels);
    const maxBars=V.rules.energyMax,full=levels>=maxBars;
    const moves=V.moves[f.active(s).id],superCost=moves.super.cost,teamCost=moves.team.cost;
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    slab(c,'#080f20f4',51,817,481,62,14);
    slab(c,full?champagne:bronze,65,818,463,29,10);
    slab(c,ink,66,819,460,27,10);
    strip(c,s,levels,f.frame,false);
    // O nível continua legível enquanto a barra ainda está incompleta.
    const shade=full?champagne:color;
    poly(c,ink,30,807,109,807,92,876,48,887,13,875);
    poly(c,shade,33,810,105,810,89,874,48,883,17,873);
    poly(c,ink,36,813,101,813,86,871,48,879,21,870);
    poly(c,champagne,31,808,80,808,72,812,30,812);
    t(count,60,848,59,{title:true,center:true,color:full?gold:cream});
    const alive=f.reserves(s).some(a=>a.hp);
    const canTag=alive&&!team.tagCd&&!f.assists.some(a=>a.side===s);
    const keys=V.prefs.assistHints&&!ai;
    const seq=id=>V.Classico.notacao(id,f.active(s).dir===1,game.devices[s]==='pad',s).replaceAll(' ','');
    const superKey=keys?'  '+seq('super'):'';
    const teamKey=keys?'  '+seq('team'):'';
    const tagKey=keys?'  '+bind(game,s,'tag'):'';
    const inactive=V.prefs.contrast?'#f1f3fa':'#b3bdd4',n=alive?16:17;
    t('SUPER ×'+superCost+superKey,alive?168:194,864,n,{center:true,w:alive?126:181,color:count>=superCost?cream:inactive});
    slab(c,bronze,alive?237:292,856,5,14,3);
    t('CONV. ×'+teamCost+teamKey,alive?311:403,864,n,{center:true,w:alive?126:182,color:count>=teamCost?gold:inactive});
    if(alive){
      slab(c,bronze,380,856,5,14,3);
      t('TROCA'+(team.tagCd?' '+sec(team.tagCd):tagKey),447,864,n,{center:true,w:112,color:canTag?teamLight[s]:inactive});
    }
  }
  function timer(c,fight) {
    const infinite=fight.practice||fight.options.time===0;
    const time=infinite?'∞':String(ceil(fight.time)).padStart(2,'0');
    const urgent=!infinite&&fight.time<=10;
    const rim=urgent?'#ff8c58':champagne;
    // Dois anéis interrompidos formam o eclipse no centro do placar.
    poly(c,ink,713,16,887,16,861,81,800,112,739,81);
    poly(c,bronze,719,20,881,20,857,79,800,108,743,79);
    poly(c,ink,722,22,878,22,855,77,800,105,745,77);
    poly(c,teamColor[0],719,21,729,21,749,76,741,70);
    poly(c,teamColor[1],881,21,871,21,851,76,859,70);
    c.beginPath();c.arc(800,55,51,0,Math.PI*2);
    c.fillStyle=ink;c.fill();
    c.lineWidth=2;c.strokeStyle=rim;c.stroke();
    c.beginPath();c.arc(800,55,46,.06*Math.PI,.94*Math.PI);
    c.strokeStyle=urgent?'#d84438':bronze;c.lineWidth=1.4;c.stroke();
    c.beginPath();c.arc(800,55,46,1.06*Math.PI,1.94*Math.PI);
    c.strokeStyle='#937451';c.lineWidth=1;c.stroke();
    poly(c,rim,792,104,800,97,808,104,800,112);
    poly(c,rim,797,10,800,6,803,10,800,14);
    text(c,time,800,infinite?57:60,infinite?65:63,
      {center:true,title:!infinite,color:urgent?'#ff7954':cream,w:75});
  }
  const directions={left:'←',right:'→',up:'↑',down:'↓'};
  const directionKeys=Object.keys(directions);
  const buttons=['light','medium','heavy','kickLight','kickMedium','kickHeavy','special','tag','a1','a2','team','sol'];
  const mappedKeys=[...buttons,'taunt','pause',...directionKeys];
  const phases={startup:'Preparo',active:'Ativo',recovery:'Recuperação'};
  const states = {
    activation:'Ativação',
    idle:'Parado',taunt:'Provocação',walk:'Andando',dash:'Impulso',guard:'Defesa alta',guardLow:'Defesa baixa',
    crouch:'Agachado',jump:'Salto',fall:'Queda',hit:'Impacto',knockdown:'No chão',parry:'Aparo',
    block:'Bloqueio',enter:'Entrada',exit:'Saída',ko:'Nocaute',win:'Vitória'
  };
  function readInput(track,input) {
    const held=input.held||{},pressed=input.pressed||{};
    let any=pressed.taunt;
    for(const k of directionKeys) any ||= held[k] || pressed[k];
    for(const k of buttons) any ||= pressed[k];
    if(!any){track.direction='';return}
    const arrow=directionKeys.filter(key=>held[key]||pressed[key]);
    const attacks=buttons.filter(k=>pressed[k]);
    if(pressed.taunt)attacks.push('taunt');
    const direction=arrow.join(',');
    if(attacks.length || direction && direction!==track.direction) {
      track.items.push([...arrow,...attacks]);
      if(track.items.length>7) track.items.shift();
    }
    track.direction=direction;
  }
  function practice(c,hud,game,s) {
    const f=game.fight, a=f.active(s), combo=f.combo[s];
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const phase=a.state==='stagger'?'Quebra':a.move?(phases[a.phase]||'Golpe'):(states[a.state]||'—');
    const remaining=a.move && a.phase==='startup'?a.move.startup-a.t:
      a.move && a.phase==='active'?a.move.startup+a.move.active-a.t:a.remaining;
    const data=phase+(remaining>0?' '+remaining+' q':'');
    const label=a.state==='activation'?V.moves[a.id].titan.name:a.estopim?'Super':a.move?.name||hud.lastMove[s]||'—';
    const commands=hud.history[s].items.map(row=>row.map(k=>directions[k]||bind(game,s,k)).join('+'));
    slab(c,V.prefs.contrast?ink:'#090e22ee',23,168,369,84,14);
    slab(c,teamColor[s],23,168,18,84,14);
    t(label,46,185,18,{w:161});
    t(data,373,185,17,{end:true,w:150,color:teamLight[s]});
    t('Dano '+(combo.damage||0),45,206,17,{w:117,color:gold});
    t('Acertos '+(combo.hits||0),177,206,17,{w:95});
    t('Rec. '+(hud.recovery[s]||0)+' q',367,206,17,{end:true,w:91});
    const mark=hud.history[s].bounce;
    const badge=mark&&mark.fighter===a&&game.mode==='training'&&f.frame<mark.until?mark.label:'';
    let recent=commands.join('  ›  ');
    // Com o marcador à direita, priorize os últimos comandos legíveis.
    // O histórico original volta inteiro assim que o marcador expira.
    if(badge && a.id && recent.length>21){
      c.save();c.font='bold '+(V.prefs.large?21:18)+'px Bahnschrift, Segoe UI, Arial, sans-serif';
      for(let i=1;i<commands.length&&c.measureText(recent).width>252;i++)
        recent='… '+commands.slice(i).join('  ›  ');
      c.restore();
    }
    t(recent||'Aguardando comandos',41,232,18,{w:badge?229:320,color:commands.length?cream:'#abb4c9'});
    if(badge)t(badge,367,232,16,{end:true,w:84,color:mint});
  }
  function challenge(c,game) {
    const ex=V.exercises?.[game.exercise];
    if(!ex) return;
    const combo=game.fight.combo[0].moves;
    let progress=0;
    while(progress<ex.moves.length && combo[progress]===ex.moves[progress]) progress++;
    const row=ex.moves.map(m=>command(game,0,m));
    const step=min(110,447/row.length);
    text(c,ex.title.toUpperCase(),800,811,20,{center:true,w:450,color:cream,edge:5});
    for(let i=0;i<row.length;i++) {
      const x=800+(i-(row.length-1)/2)*step;
      const done=i<progress;
      slab(c,done?mint:i===progress?gold:ink,x-step*0.4,826,step*0.8,31,6);
      text(c,row[i],x,842,20,{center:true,w:step*0.65,color:i<=progress?ink:cream});
      if(i<row.length-1) text(c,'›',x+step/2,841,26,{center:true,edge:4});
    }
  }
  function controls(c,game) {
    if(game.fight.winner!==null) return;
    const practice=game.fight.practice, isChallenge=game.mode==='challenge';
    const key=bind(game,0,'pause');
    if(isChallenge) challenge(c,game);
    if(practice) {
      if(!isChallenge) {
        const dummy=V.dummies?.[game.dummy]||game.dummy;
        const tape=game.tape;
        const line=tape?.recording?'●  Gravando J1  '+(tape.frames.length/60).toFixed(1).replace('.',',')+' / 6 s    F6  Parar':'F4   Rival  ·  '+dummy+'      F6   Gravar';
        text(c,line,800,836,20,{center:true,w:465,edge:5,color:tape?.recording?'#ff8763':gold});
      }
      const extra=isChallenge?'':'    F7   Colisões';
      text(c,'F2   Reiniciar    F3   Dados'+extra+'    '+key+'   Pausa',800,878,17,{center:true,w:475,edge:4});
    } else {
      slab(c,'#080f20ea',724,837,152,33,8);
      slab(c,champagne,738,845,10,16,5);slab(c,champagne,746,845,10,16,5);
      text(c,key+'   PAUSA',809,855,16,{center:true,w:98,color:cream});
    }
  }
  function announcements(c,hud,game,s) {
    const f=game.fight,combo=f.combo[s],note=hud.notes[s];
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    let y=f.practice&&game.info?265:180;
    if(combo.hits>1&&combo.timer>0){
      c.save();c.globalAlpha*=cap(combo.timer/13);
      const lift=cap((combo.timer-V.rules.comboDisplay+8)/8);
      const offset=combo.hits>9?137:93;
      poly(c,'#0b0e20df',31,y+18,offset+174,y+8,offset+158,y+63,25,y+71);
      poly(c,teamColor[s],31,y+68,offset+159,y+61,offset+147,y+65,30,y+73);
      t(combo.hits,32,y+42,75+lift*9,{title:true,edge:8,color:gold,w:offset-29});
      t('ACERTOS',offset+5,y+29,28,{title:true,w:151});
      t(combo.damage+' DE DANO',offset+5,y+53,16,{w:143,color:champagne});
      c.restore();y+=84;
    }
    if(note){
      c.save();c.globalAlpha*=cap(note.life/11);
      const w=cap(note.text.length*13+52,135,354);
      const color=note.type==='error'?'#ff977d':note.type==='perfect'||note.type==='parry'?mint:
        note.type==='counter'||note.type==='punish'?gold:cream;
      slab(c,'#070c1eeb',25,y,w,37,8);
      slab(c,teamColor[s],25,y,14,37,8);
      t(note.text.toUpperCase(),47,y+20,23,{title:true,w:w-37,color});
      c.restore();
    }
  }
  function subtitle(c,hud,game,s){
    const caption=hud.captions[s];
    if(!caption||!V.prefs.subtitles)return;
    c.save();c.globalAlpha*=cap(caption.life/12);
    const w=cap(caption.text.length*12.6+62,192,436);
    slab(c,'#080b1eea',29,742,w,41,11);
    slab(c,tint(caption.id),29,742,18,41,11);
    text(c,caption.text.toUpperCase(),54,764,22,{title:true,w:w-38,flip:s});
    c.restore();
  }
  const tint=id=>V.roster[id].color;
  function callout(c,label,large,progress) {
    c.save();c.translate(800,411);
    const scale=1+.16*(1-cap(progress*5));
    c.scale(scale,scale);c.transform(1,-.045,0,1,0,0);
    const w=large?326:441;
    poly(c,'#070d1bf2',-988,-10,-w+52,-63,w+31,-63,988,9,w-42,61,-w-34,61);
    poly(c,teamColor[0],-988,-22,-w+88,-72,-w+60,-59,-w-125,-45);
    poly(c,teamColor[1],988,22,w-88,72,w-60,59,w+125,45);
    for(let i=0;i<2;i++){
      c.rotate(Math.PI);
      poly(c,champagne,-w+39,-62,w+47,-62,w+79,-56,w+27,-59,-w+41,-59);
      poly(c,champagne,-w+38,-59,-w+57,-59,-w+31,-52,-w-75,-46);
      poly(c,champagne,-w-4,-16,-w+9,0,-w-4,16,-w-17,0);
      poly(c,ink,-w-4,-9,-w+3,0,-w-4,9,-w-11,0);
    }
    const size=large?143:107;
    text(c,label,-3,8,size,{title:true,center:true,edge:12,color:teamColor[0],w:w*2-96});
    text(c,label,0,3,size,{title:true,center:true,edge:6,color:cream,w:w*2-96});
    c.restore();
  }
  const defense=new Set(['block','perfect']);
  const messages=new Set(['airTech','guardBreak','reversal','burst','step','block','perfect','parry','evade','counter','punish','error','tag','assist']);
  const captions=new Set(['special','super','team','assist']);
  // Faixas independentes em coordenadas do jogo. As bordas caem em pixels
  // inteiros tanto em 1600 × 900 quanto em 1920 × 1080. A camada de cinema
  // invalida as três, inclusive no primeiro quadro depois da transição.
  const TOP=1,MID=2,BOTTOM=4,CHARGE=8,ALL=TOP|MID|BOTTOM;
  const owner=new WeakMap();
  function changes(c,hud,game){
    if(c.canvas.id!=='hud')return ALL;
    const f=game.fight,p=V.prefs,cinema=game.cinema;
    if(!owner.has(c)){
      owner.set(c,null);
      c.canvas.addEventListener('contextrestored',()=>owner.set(c,null));
    }
    if(game.intro || game.outro || (f.superFreeze&&!f.superFreeze.titan) || f.winner!==null ||
       cinema?.shot || cinema?.film || cinema?.impact ||
       (game.cast?.life>0 && p.subtitles && game.cast.announced!==V.lines.start[0])){
      owner.set(c,null);
      return ALL;
    }
    const prev=hud.visible;
    let dirty=owner.get(c)===prev?0:ALL,i=0;
    const check=(value,mask=ALL)=>{
      if(prev[i]!==value){dirty|=mask;prev[i]=value}
      i++;
    };
    check(c.canvas.width);check(c.canvas.height);
    check(hud.atlas?.complete,TOP);check(hud.atlas?.naturalWidth,TOP);
    check(p.large);check(p.contrast);check(p.assistHints);check(p.subtitles,BOTTOM);
    const selo=f.superFreeze;
    check(selo?.titan&&selo.age<selo.seal?selo.age:-1,MID);
    check(game.mode);check(f.practice);check(game.info);check(p.effects,BOTTOM);
    check(f.options.time===0,TOP);check(ceil(f.time),TOP);
    if(f.practice){
      check(game.dummy,BOTTOM);check(game.tape?.recording?game.tape.frames.length:-1,BOTTOM);
      if(game.mode==='challenge'){
        check(game.exercise,BOTTOM);check(f.active(0).dir,BOTTOM);
        const sequence=V.exercises?.[game.exercise]?.moves;
        if(sequence)for(let i=0;i<sequence.length;i++)check(f.combo[0].moves[i],BOTTOM);
      }
    }
    for(let s=0;s<2;s++){
      const team=f.teams[s],a=f.active(s),d=a.defesa,combo=f.combo[s];
      const map=(game.devices?.[s]??game.device)==='pad'?p.pad:p.keys;
      check(game.sideLabel(s),TOP|BOTTOM);check(p.simple[s],TOP);
      check(a.dir,BOTTOM);
      for(const key of mappedKeys)check(map[s][key]?.[0]);
      check(team.energy>=1&&p.effects?f.frame>>1:0,CHARGE);
      check(a);check(team.members.length);check(team.energy,BOTTOM);check(ceil(team.tagCd/6),BOTTOM);
      check(f.assists.some(ally=>ally.side===s),TOP|BOTTOM);
      for(const ally of team.members){
        check(ally.id,TOP|BOTTOM);check(ally.hp,TOP);check(!!ally.hp,BOTTOM);
        check(ally.maxHp,TOP);check(ceil(ally.cd/6),TOP);
      }
      check(hud.trails[s]?.value,TOP);
      check(d?.guarda,TOP);check(d?.resposta,TOP|BOTTOM);
      check(a.state==='block',BOTTOM);check(a.state==='stagger'?a.remaining:-1,TOP);
      if(p.assistHints&&d){
        check(V.Defesa.recupera(a),BOTTOM);check(V.Defesa.interrompe(f,a),BOTTOM);
      }
      check(combo.hits,MID);check(combo.damage,MID);
      check(combo.hits>1?min(13,combo.timer):0,MID);
      check(combo.hits>1?max(0,combo.timer-V.rules.comboDisplay+8):0,MID);
      const note=hud.notes[s],caption=hud.captions[s];
      check(note?.text,MID);check(note?.type,MID);check(note&&min(11,note.life),MID);
      check(caption?.text,BOTTOM);check(caption?.id,BOTTOM);check(caption&&min(12,caption.life),BOTTOM);
      if(f.practice&&game.info){
        const {bounce,items}=hud.history[s];
        check(a.state,MID);check(a.remaining,MID);check(a.move,MID);check(a.phase,MID);check(a.move&&a.t,MID);
        check(hud.lastMove[s],MID);check(hud.recovery[s],MID);
        check(bounce?.fighter===a&&f.frame<bounce.until?bounce.label:'',MID);
        check(items.length,MID);
        for(let j=0;j<7;j++)check(items[j],MID);
      }
    }
    if(i!==prev.length){prev.length=i;dirty=ALL}
    owner.set(c,prev);
    return dirty;
  }
  class Hud {
    constructor(portraitsImage) {
      this.atlas=portraitsImage;
      this.reset();
    }
    reset() {
      this.visible=[];
      this.notes=[null,null];
      this.captions=[null,null];
      this.history=[0,1].map(()=>({direction:'',items:[]}));
      this.lastMove=['','']; this.recovery=[0,0];
      this.trails=[null,null];
      this.frame=0;
    }
    consume(fight) {
      if(fight.frame<=this.frame) this.reset();
      this.frame=fight.frame;
      for(let s=0;s<2;s++) {
        const a=fight.active(s), ratio=a.hp/a.maxHp, prev=this.trails[s];
        if(!prev || prev.fighter!==a) this.trails[s]={fighter:a,value:ratio,delay:0};
        else if(prev.delay) prev.delay--;
        else prev.value=max(ratio,prev.value-0.012);
        if(this.captions[s]?.taunt && a.state!=='taunt')this.captions[s]=null;
        for(const list of [this.notes,this.captions]) {
          if(list[s] && --list[s].life<=0) list[s]=null;
        }
        if(fight.practice) {
          readInput(this.history[s],fight.inputs[s]);
          if(a.state==='taunt'){this.lastMove[s]='Provocar';this.recovery[s]=0}
          if(a.move) {
            this.lastMove[s]=a.estopim?'Super':a.move.name;
            this.recovery[s]=a.move.recovery;
          }
        }
      }
      for(const e of fight.events) {
        const side=defense.has(e.type)?1-e.side:e.side;
        if(fight.mode==='training' && e.forja && V.roster[e.id] && (e.type==='groundBounce'||e.type==='wallBounce')) {
          const fighter=fight.active(e.side);
          if(fighter.id===e.id)this.history[e.side].bounce={fighter,until:fight.frame+40,label:e.type==='wallBounce'?'PAREDE':'CHÃO'};
        }
        if(e.damage) this.trails[1-e.side].delay=13;
        if(e.ender && e.damage>0) {
          this.notes[e.side]={type:'hit',text:V.moves[e.id][e.move].name,life:52};
        }
        if((e.type==='step'||e.move==='slip') && fight.practice){
          this.lastMove[e.side]=e.text;this.recovery[e.side]=0;
        }
        if(e.text && messages.has(e.type)) {
          const prefix=e.type==='tag'?'Troca  ·  ':e.type==='assist'?'Apoio  ·  ':'';
          this.notes[side]={type:e.type,text:e.resposta?'Contra-ataque':prefix+(e.type==='assist'?V.roster[e.id].name:e.text),life:51};
        }
        if(e.move==='super'&&(e.id===0||e.id===3)&&e.damage>0&&['hit','counter','punish'].includes(e.type)){
          this.captions[e.side]={id:e.id,text:V.roster[e.id].superName,life:59};
        }
        if(e.text && captions.has(e.type)) {
          this.captions[e.side]={id:e.id,text:e.text,life:e.type==='special'?53:77};
        }
      }
    }
    draw(c,game) {
      const dirty=changes(c,this,game);
      if(!dirty)return;
      const f=game.fight;
      c.save();
      if(dirty===ALL)c.clearRect(0,0,1600,900);
      else{
        if(dirty&TOP)c.clearRect(0,0,1600,165);
        if(dirty&MID)c.clearRect(0,165,1600,570);
        if(dirty&BOTTOM)c.clearRect(0,735,1600,165);
      }
      if(game.intro>84){c.restore();return}
      if(game.intro>75)c.globalAlpha*=cap((84-game.intro)/9);
      const selo=f.superFreeze;
      if(dirty&MID&&selo?.preparo&&selo.age<selo.seal)V.Epicentro.ativacao(c,selo);
      if(dirty&TOP)box(c,grad(c,0,165,'#050817aa','#0508173d','#05081700'),0,0,1600,165);
      if(dirty&BOTTOM)box(c,grad(c,735,165,'#05081700','#0508174d','#050817d0'),0,735,1600,165);
      for(let s=0;s<2;s++){
        c.save();
        if(s){c.translate(1600,0);c.scale(-1,1)}
        if(dirty&TOP){
          lineup(c,this,game,s);
          guardMeter(c,game,s);
        }
        if(dirty&MID){
          if(f.practice&&game.info)practice(c,this,game,s);
          announcements(c,this,game,s);
        }
        if(dirty&BOTTOM){
          energy(c,game,s);
          defenseHint(c,game,s);
          subtitle(c,this,game,s);
        }else if((dirty&CHARGE)&&f.teams[s].energy>=1){
          strip(c,s,cap(f.teams[s].energy,0,V.rules.energyMax),f.frame,true);
        }
        c.restore();
      }
      if(dirty&TOP)timer(c,f);
      if(dirty&BOTTOM)controls(c,game);
      if(game.intro>0 && game.intro<=75) {
        const ready=game.intro>18;
        c.globalAlpha*=cap(game.intro/8);
        callout(c,ready?'PREPAREM-SE!':'LUTEM!',!ready,ready?(75-game.intro)/57:(18-game.intro)/18);
      } else if(f.winner!==null && game.outro>=(V.prefs.cinema?24:0)) {
        const elapsed=game.outro-(V.prefs.cinema?24:0);
        c.globalAlpha*=cap((62-elapsed)/11);
        const label=f.winner===-1?'EMPATE':f.reason==='Tempo esgotado'?'TEMPO!':'K.O.';
        callout(c,label,true,elapsed/51);
      }
      c.restore();
    }
  }
  V.Hud=Hud;
})();
