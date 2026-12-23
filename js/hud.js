/* Placar e painel de prática. A apresentação acompanha os passos da
   simulação, sem escrever no estado de combate. */
(() => {
  'use strict';
  const V = globalThis.V ||= {};
  const {min,max,ceil,floor} = Math;
  const ink='#080d1c', cream='#fff9e9', mint='#82ffc9', gold='#ffe77a';
  const teamColor=['#ff4439','#3ae7f2'],teamLight=['#ffb477','#abffff'];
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
    if(!V.Cartum?.filme?.retrato(c,id,x+w*.57,y+h*.405,h*2.17)&&atlas?.complete&&atlas.naturalWidth) {
      const a=atlas.naturalWidth/3, b=atlas.naturalHeight/2;
      const source=min(a,b)*0.85;
      c.translate(x+w,y); c.scale(-1,1);
      c.drawImage(atlas,id%3*a+a*0.063,floor(id/3)*b+b*0.022,source,source,0,0,w,h);
    }
    c.restore();
    if(dead) slab(c,'#080d1cb8',x,y,w,h,cut);
  }
  // Vida e guarda usam as mesmas cores dos dois lados. Vermelho e ciano
  // identificam os jogadores nos retratos, nas cargas e nos dois indicadores.
  function health(c,hp,trail){
    slab(c,ink,152,69,587,46,25);
    slab(c,cream,155,72,581,40,22);
    slab(c,ink,157,74,575,36,20);
    const fill=(amount,color)=>{
      if(amount>0)slab(c,color,165,79,545*cap(amount)+14,26,14);
    };
    fill(1,'#451528');
    if(trail>hp)fill(trail,'#ff7054');
    fill(hp,hp<.2?'#ff723e':'#ffbc31');
    if(hp>0)slab(c,'#ffe887',178,79,545*hp+1,3,1);
  }
  const real=f=>V.idLutador?.(f)??f.id;
  function lineup(c,hud,game,s) {
    const f=game.fight, a=f.active(s), r=V.roster[real(a)];
    const color=teamColor[s],side=game.sideLabel(s);
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const reserves=f.reserves(s), allyOut=f.assists.some(a=>a.side===s);
    const simple=V.prefs.simple[s]&&side!=='CPU';
    const detailed=f.practice||V.prefs.assistHints||V.prefs.contrast;
    const width=detailed?475:280;
    slab(c,ink,152,22,width+6,52,23);
    slab(c,cream,155,25,width,47,21);
    slab(c,ink,157,27,width-6,43,19);
    slab(c,color,164,30,97,37,17);
    t(side,219,50,28,{title:true,center:true,color:ink,w:51});
    t(r.name.toUpperCase(),267,50,39,{title:true,w:simple&&!detailed?83:133});
    if(simple)t('SIMPLES',detailed?402:355,50,15,{color:teamLight[s],w:61});
    if(detailed)t(a.hp+' / '+a.maxHp,592,50,20,{end:true,w:120});
    // O primeiro ponto indica o custo do Super, o segundo o da Convergência.
    const moves=V.moves[real(a)],energy=f.teams[s].energy;
    for(let j=0;j<2;j++){
      const ready=energy>=(j?moves.team:moves.super).cost;
      c.beginPath();c.arc(674+33*j,49,11,0,2*Math.PI);
      c.fillStyle=ready?color:ink;c.fill();
      c.strokeStyle=ink;c.lineWidth=6;c.stroke();
      c.strokeStyle=cream;c.lineWidth=2;c.stroke();
    }
    health(c,cap(a.hp/a.maxHp),hud.trails[s]?.value??a.hp/a.maxHp);
    slab(c,ink,12,22,180,123,48);
    slab(c,cream,16,25,172,117,46);
    slab(c,ink,20,28,164,111,44);
    face(c,hud.atlas,real(a),24,31,156,105,42,!a.hp);
    for(let i=0;i<reserves.length;i++) {
      const ally=reserves[i],x=146+i*184,ready=ally.hp>0&&!ally.cd&&!allyOut;
      const hp=cap(ally.hp/ally.maxHp);
      const key=side==='CPU'?'A'+(i+1):bind(game,s,i?'a2':'a1');
      slab(c,ink,x,137,184,26,9);
      face(c,hud.atlas,real(ally),x+5,138,34,24,6,!ally.hp);
      t(V.roster[real(ally)].name.toUpperCase(),x+43,148,15,{color:ally.hp?cream:'#b1bacd',w:62});
      if(ready){
        slab(c,color,x+129,139,42,17,5);
        t(key,x+150,148,15,{center:true,color:ink,w:32});
      }else{
        const label=!ally.hp?'FORA':ally.cd?sec(ally.cd):'AGUARDE';
        t(label,x+168,148,14,{end:true,color:teamLight[s],w:61});
      }
      slab(c,'#3e485e',x+42,157,125,4,2);
      if(ally.hp)slab(c,ready?color:teamLight[s],x+42,157,hp*123+2,4,2);
    }
  }
  function guardMeter(c,game,s){
    const f=game.fight.active(s),d=f.defesa;
    if(!d||!f.hp)return;
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const a=cap(d.guarda/100),broken=f.state==='stagger';
    const color=broken?'#ff7754':d.resposta?mint:a<.31?'#ff895e':a<.55?gold:'#9feeff';
    const detail=broken||game.fight.practice||V.prefs.contrast||a<.99;
    slab(c,ink,156,113,457,24,14);
    slab(c,'#3b4057',169,119,428,11,7);
    if(a)slab(c,color,169,119,421*a+7,11,7);
    if(detail){
      slab(c,ink,576,113,133,24,14);
      t(broken?'QUEBRA':'GUARDA',594,126,14,{color,w:59});
      t(broken?f.remaining+' q':ceil(d.guarda),688,126,15,{color,w:32,end:true});
    }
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
      if(d.resposta){
        const eco=f.id===4&&f.escolaR2?.eco?V.EscolasR2?.info(fight,f):null;
        slab(c,mint,x+143,y+27,Math.max(3,233*cap(eco?.progress??d.resposta/17)),2,1);
      }
    }
  }

  // A faixa de brilho se move só dentro das cargas completas. Ao atualizar
  // a animação, o recorte evita tocar na moldura, no contador ou nas dicas.
  function strip(c,s,levels,tick){
    const n=V.rules.energyMax,step=285/n,full=levels>=n,solid=floor(levels);
    const color=full?'#ffba38':teamColor[s],fx=V.prefs.effects;
    c.save();
    path(c,[119,821,404,821,391,846,106,846]);c.clip();
    box(c,ink,105,820,301,27);
    for(let i=0;i<n;i++){
      const x=106+step*i,amount=cap(levels-i);
      slab(c,s?'#102e3d':'#43162b',x,821,step+9,25,13);
      if(amount>0)slab(c,color,x,821,(step-4)*amount+13,25,13);
    }
    if(solid&&fx){
      c.beginPath();
      for(let i=0;i<solid;i++){
        const x=106+step*i;
        c.moveTo(x+13,821);c.lineTo(x+step+9,821);c.lineTo(x+step-4,846);c.lineTo(x,846);c.closePath();
      }
      c.clip();
      const x=45+((tick*4+s*55)%(solid*step+130));
      c.globalAlpha=fx*(.12+.06*Math.sin(tick*.107+s));
      box(c,cream,105,821,300,3);
      slab(c,cream,x,821,66,25,13);
      slab(c,cream,x+18,821,31,25,13);
      if(full){
        c.globalAlpha=fx*.8;
        for(let i=0;i<12;i++)box(c,cream,107+(i*91+tick*(1+i%3))%285,823+(i*37+tick*.49)%21,4,2);
      }
    }
    c.restore();
  }
  function energy(c,game,s) {
    const f=game.fight,team=f.teams[s],color=teamColor[s];
    const ai=game.sideLabel(s)==='CPU';
    const levels=cap(team.energy,0,V.rules.energyMax),count=floor(levels);
    const maxBars=V.rules.energyMax,full=levels>=maxBars;
    const moves=V.moves[real(f.active(s))],superCost=moves.super.cost,teamCost=moves.team.cost;
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    const alive=f.reserves(s).some(a=>a.hp);
    const keys=V.prefs.assistHints&&!ai;
    if(alive||keys||f.practice)slab(c,ink,78,850,449,29,12);
    slab(c,ink,87,812,332,43,22);
    slab(c,cream,90,815,324,37,19);
    slab(c,ink,94,817,316,33,17);
    strip(c,s,levels,f.frame);
    slab(c,ink,25,795,108,77,34);
    slab(c,full?gold:color,29,798,100,71,32);
    slab(c,ink,35,802,88,63,28);
    t(count,78,836,57,{title:true,center:true,color:full?gold:cream});
    if(!alive&&!keys&&!f.practice)return;
    const canTag=alive&&!team.tagCd&&!f.assists.some(a=>a.side===s);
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
    c.beginPath();c.arc(800,81,60,0,Math.PI*2);
    c.fillStyle=ink;c.fill();c.lineWidth=7;c.strokeStyle=ink;c.stroke();
    c.lineWidth=2.5;c.strokeStyle=rim;c.stroke();
    if(!infinite){
      c.beginPath();c.arc(800,81,56,-Math.PI*.5,-Math.PI*.5+2*Math.PI*cap(fight.time/fight.options.time));
      c.lineWidth=4;c.strokeStyle=urgent?'#ff553d':'#ffbf35';c.stroke();
    }
    text(c,time,800,infinite?80:85,infinite?68:72,
      {center:true,title:!infinite,color:urgent?'#ff7954':cream,w:84});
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
    t('Acertos '+((combo.hits+(combo.extra37||0))||0),177,206,17,{w:95});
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
        const camera=V.Cartum?.dupla(game.stage,game.fight)?'    F1   Câmera':'';
        const line=tape?.recording?'●  Gravando J1  '+(tape.frames.length/60).toFixed(1).replace('.',',')+' / 6 s    F6  Parar':'F4   Rival  ·  '+dummy+camera+'    F6   Gravar    F10   Tecidos';
        text(c,line,800,836,19,{center:true,w:578,edge:5,color:tape?.recording?'#ff8763':gold});
      }
      const extra=isChallenge?'':'    F7   Colisões';
      text(c,'F2   Reiniciar    F3   Dados'+extra+'    '+key+'   Pausa',800,878,17,{center:true,w:475,edge:4});
    } else if(V.prefs.assistHints){
      slab(c,'#080f20ea',724,837,152,33,8);
      slab(c,champagne,738,845,10,16,5);slab(c,champagne,746,845,10,16,5);
      text(c,key+'   PAUSA',809,855,16,{center:true,w:98,color:cream});
    }
  }
  function announcements(c,hud,game,s) {
    const f=game.fight,combo=f.combo[s],note=hud.notes[s];
    const t=(v,x,y,n,opts={})=>text(c,v,x,y,n,{flip:s,...opts});
    let y=f.practice&&game.info?265:180;
    if((combo.hits+(combo.extra37||0))>1&&combo.timer>0){
      c.save();c.globalAlpha*=cap(combo.timer/13);
      const lift=cap((combo.timer-V.rules.comboDisplay+8)/8);
      const offset=(combo.hits+(combo.extra37||0))>9?137:93;
      poly(c,'#0b0e20df',31,y+18,offset+174,y+8,offset+158,y+63,25,y+71);
      poly(c,teamColor[s],31,y+68,offset+159,y+61,offset+147,y+65,30,y+73);
      t((combo.hits+(combo.extra37||0)),32,y+42,75+lift*9,{title:true,edge:8,color:gold,w:offset-29});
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
    check(selo?.titan&&selo.age<selo.seal?selo.age:-1,ALL);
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
      const school=V.EscolasR2?.info(f,a),aviso=game.arena?.avisosR2?.[s];
      check(school?.text,TOP);check(Math.floor((school?.progress||0)*24),TOP);
      check(aviso&&aviso.ate>game.arena.tick?aviso.text:'',TOP);
      const map=(game.devices?.[s]??game.device)==='pad'?p.pad:p.keys;
      check(game.sideLabel(s),TOP|BOTTOM);check(p.simple[s],TOP);
      check(a.dir,BOTTOM);
      for(const key of mappedKeys)check(map[s][key]?.[0]);
      check(floor(team.energy),TOP);
      check(team.energy>=1&&p.effects?f.frame>>1:0,CHARGE);
      check(a);check(team.members.length);check(team.energy,BOTTOM);check(ceil(team.tagCd/6),BOTTOM);
      check(f.assists.some(ally=>ally.side===s),TOP|BOTTOM);
      for(const ally of team.members){
        check(real(ally),TOP|BOTTOM);check(ally.hp,TOP);check(!!ally.hp,BOTTOM);
        check(ally.maxHp,TOP);check(ceil(ally.cd/6),TOP);
      }
      check(hud.trails[s]?.value,TOP);
      check(d?.guarda,TOP);check(d?.resposta,TOP|BOTTOM);
      check(a.state==='block',BOTTOM);check(a.state==='stagger'?a.remaining:-1,TOP);
      if(p.assistHints&&d){
        check(V.Defesa.recupera(a),BOTTOM);check(V.Defesa.interrompe(f,a),BOTTOM);
      }
      check((combo.hits+(combo.extra37||0)),MID);check(combo.damage,MID);
      check((combo.hits+(combo.extra37||0))>1?min(13,combo.timer):0,MID);
      check((combo.hits+(combo.extra37||0))>1?max(0,combo.timer-V.rules.comboDisplay+8):0,MID);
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
        if(fight.mode==='training' && e.forja && V.roster[real(e)] && (e.type==='groundBounce'||e.type==='wallBounce')) {
          const fighter=fight.active(e.side);
          if(fighter.id===e.id)this.history[e.side].bounce={fighter,until:fight.frame+40,label:e.type==='wallBounce'?'PAREDE':'CHÃO'};
        }
        if(e.damage) this.trails[1-e.side].delay=13;
        if(e.ender && e.damage>0) {
          this.notes[e.side]={type:'hit',text:V.moves[real(e)][e.move].name,life:52};
        }
        if((e.type==='step'||e.move==='slip') && fight.practice){
          this.lastMove[e.side]=e.text;this.recovery[e.side]=0;
        }
        if(e.text && messages.has(e.type)) {
          const prefix=e.type==='tag'?'Troca  ·  ':e.type==='assist'?'Apoio  ·  ':'';
          this.notes[side]={type:e.type,text:e.resposta?'Contra-ataque':prefix+(e.type==='assist'?V.roster[real(e)].name:e.text),life:51};
        }
        if(e.move==='super'&&(e.id===0||e.id===3)&&e.damage>0&&['hit','counter','punish'].includes(e.type)){
          this.captions[e.side]={id:e.id,text:V.roster[real(e)].superName,life:59};
        }
        if(e.text && captions.has(e.type)) {
          this.captions[e.side]={id:e.id,text:e.text,life:e.type==='special'?53:77};
        }
      }
    }
    draw(c,game) {
      if(V.Cartum?.hide(game)){
        if(!this.artHidden){c.clearRect(0,0,1600,900);owner.set(c,null);this.artHidden=true}
        return;
      }
      this.artHidden=false;
      const dirty=changes(c,this,game);
      if(!dirty)return;
      const f=game.fight;
      c.save();
      if((dirty&ALL)===ALL)c.clearRect(0,0,1600,900);
      else{
        if(dirty&TOP)c.clearRect(0,0,1600,165);
        // O painel de treino e os avisos só ocupam as laterais. Cenas,
        // alterações de layout e o selo de ativação invalidam o HUD inteiro.
        if(dirty&MID){c.clearRect(0,165,420,240);c.clearRect(1180,165,420,240)}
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
          strip(c,s,cap(f.teams[s].energy,0,V.rules.energyMax),f.frame);
        }
        c.restore();
      }
      if(dirty&TOP)timer(c,f);
      if(dirty&TOP&&game.intro<=0)for(let s=0;s<2;s++){
        const a=f.active(s),note=game.arena?.avisosR2?.[s],info=V.EscolasR2?.info(f,a);
        const label=(note&&note.ate>game.arena.tick&&note.text)||info?.text;
        if(!label||!a.hp||f.winner!==null)continue;
        const left=f.teams[s].members.length>1?516:164;
        const x=s?1600-left-226:left,col=V.roster[real(a)].color;
        c.fillStyle='#071021ed';c.fillRect(x,138,226,25);
        c.fillStyle=col;c.fillRect(x,138,4,25);
        if(info)c.fillRect(x+5,160,220*info.progress,3);
        c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';
        c.font='bold 16px Segoe UI, Arial';c.fillText(label,x+12,150,205);
      }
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
