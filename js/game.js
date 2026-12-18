(() => {
  'use strict';
  const V=globalThis.V,P=V.prefs,$=id=>document.getElementById(id);
  const screen=$('screen'),battle=$('battle'),hud=$('hud'),stage=$('stage');
  const world=battle.getContext('2d',{alpha:false}),overlay=hud.getContext('2d');
  // A simulação mantém as coordenadas originais de 1600 × 900.
  world.scale(battle.width/1600,battle.height/900);
  overlay.scale(hud.width/1600,hud.height/900);
  const filmCanvas=$('film'),theater=filmCanvas.getContext('2d',{alpha:false});
  const load=name=>{const im=new Image();im.src=V.asset(name);return im};
  const atlas=load('rostos'),scenes=[load('cais'),load('jardim')];
  // Kairo e Lume anunciam o super no contato com dano.
  const attempt=e=>e.type==='super'&&e.move==='super'&&(e.id===0||e.id===3);
  const stepMs=1000/60;
  const mod=(v,m)=>(v+m)%m;
  function resize(){
    const scale=Math.min(innerWidth/1600,innerHeight/900);
    stage.style.transform=`translate(-50%,-50%) scale(${scale})`;
  }
  addEventListener('resize',resize);
  resize();
  const nav={
    ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
    Enter:'ok',NumpadEnter:'ok',Space:'ok',Escape:'back',Backspace:'back',Tab:'next',Delete:'delete',
    0:'ok',1:'back',4:'prev',5:'next',9:'ok',12:'up',13:'down',14:'left',15:'right',16:'up',17:'down',18:'left',19:'right'
  };
  class Game{
    constructor(){
      this.sound=new V.Sound();
      this.cast=new V.Cast(this.sound);
      this.studio=new V.Studio(this);
      this.cinema=new V.Cinema(atlas);
      filmCanvas.addEventListener('click',()=>this.endFilm());
      this.device='keys';
      this.devices=['keys','keys'];
      this.input=new V.Input((...args)=>this.key(...args));
      this.focus=0;
      this.stack=[];
      this.info=true;
      this.manual=false;
      this.acc=0;this.stamp=0;
      this.apply();
      this.home();
      screen.addEventListener('pointermove',e=>{
        const button=e.target.closest('[data-i]');
        if(button&&!this.capture&&e.pointerType==='mouse'&&(e.movementX||e.movementY))this.select(+button.dataset.i);
      });
      screen.addEventListener('click',e=>{
        this.sound.unlock();
        if(this.capture){this.capture=null;this.render();return}
        const b=e.target.closest('[data-i],[data-do],[data-tab]');
        if(!b)return;
        const d=b.dataset;
        if(d.do==='mute'){P.mute=!P.mute;this.apply();V.save();this.render()}
        if(d.do==='full')this.full();
        if(d.do==='back')this.back();
        if(d.do==='outroMapa'&&this.page==='seisGuia')V.GuiaClassico.alternar(this);
        if(d.do==='dadosClassicos'){this.sub('moves');this.switchTab(this.lerLado||0)}
        if(d.do==='ficha'&&this.page==='pick')this.ficha();
        if(d.do==='escolher'&&this.page==='pick')this.accept();
        if(d.do==='scene'){P.stage=(P.stage+1)%V.stages.length;V.save();this.render();this.sound.ui('move')}
        if(d.tab!=null)this.switchTab(+d.tab);
        if(d.i!=null){
          if(e.target.dataset.slot!=null)this.slot=+e.target.dataset.slot;
          this.select(+d.i);
          if(e.target.dataset.d&&this.items[this.focus].change){
            this.items[this.focus].change(+e.target.dataset.d);
            if(this.page!=='studio'||this.focus<2)this.sound.ui('move');
          }else this.accept();
        }
      });
      addEventListener('pointerdown',()=>this.sound.unlock());
      addEventListener('blur',()=>this.pause());
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden)this.pause();this.sound.update();this.stamp=0;
      });
      this.loop=this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }
    apply(){
      this.sound.update();
      stage.classList.toggle('large',P.large);
      stage.classList.toggle('high',P.contrast);
      battle.style.filter=['none','url(#protan)','url(#deutan)','url(#tritan)'][P.filter];
      filmCanvas.style.filter=battle.style.filter;
      V.Eclipse?.settings(battle.style.filter,this);
    }
    notice(text){
      const toast=$('notice');toast.textContent=text;toast.classList.add('on');
      clearTimeout(this.toast);this.toast=setTimeout(()=>toast.classList.remove('on'),2600);
    }
    async full(){
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{this.notice('Use F11 para alternar a tela cheia.')}
    }
    sideLabel(s){return !s?'J1':this.mode==='versus'||this.mode==='training'&&this.dummy==='local'?'J2':'CPU'}
    get series(){return ['arcade','survival'].includes(this.mode)}
    get practice(){return ['training','challenge'].includes(this.mode)}
    show(page,focus=0,tab=0,slot=0){
      $('notice').classList.remove('on');
      if(this.page==='studio'&&page!=='studio')this.studio.close();
      if(this.page==='result'&&page!=='result')this.cast.reset();
      this.iniciando=null;this.fichaAtiva=false;
      this.page=page;this.focus=focus;this.tab=tab;this.slot=slot;this.capture=null;
      // Subtelas como a lista de golpes herdam a faixa de onde vieram.
      if(page==='home'||page==='result'){
        this.sound.scene='menu';this.sound.urgent=false;
      }else if(['setup','duel','pick','ready','overwrite'].includes(page)){
        this.sound.scene='select';this.sound.urgent=false;
      }
      this.input.flush();this.acc=0;
      V.Classico.limpar(this.fight,0);V.Classico.limpar(this.fight,1);V.Seis.painel(this);
      this.render();
    }
    sub(page){
      this.stack.push([this.page,this.focus,this.tab,this.slot]);
      this.show(page);
    }
    options(){this.sub('options')}
    controls(){this.sub('controls')}
    moves(){this.lerLado=0;this.sub('seisGuia')}
    render(){
      const page=this.page;
      if(page==='setup')V.anteciparSelecao();
      if(page==='ready'||page==='duel')V.Paisagens.prepare(page==='duel'?this.spotlight.stage:this.stage);
      if(page==='ready')this.aquecer(this.picks.flat());
      if(page==='duel')this.aquecer([0,3]);
      if(page==='studio')this.aquecer([this.studio.id,(this.studio.id+3)%6]);
      const inGame=['play','pause','complete'].includes(page);
      if(page!=='play')V.EstSom?.clear();
      if(page==='play'&&this.fight?.inspector)this.fight.inspector.drawn=false;
      if(page==='play'&&this.fight?.superFreeze)this.fight.superFreeze.drawn=false;
      filmCanvas.hidden=true;
      battle.hidden=hud.hidden=!inGame;
      if(!inGame)V.Eclipse?.hide();
      this.sairDoPalco?.();this.sairDoPalco=null;
      screen.className='page-'+page;
      screen.hidden=page==='play';
      screen.innerHTML=page==='play'?'':V.UI[page](this);
      if(page!=='play'){
        this.highlight();
        if(['home','pick','duel','ready','result'].includes(page))this.sairDoPalco=V.palco(this,screen);
      }
    }
    highlight(){
      screen.querySelectorAll('[data-i]').forEach(b=>{
        b.classList.toggle('active',+b.dataset.i===this.focus);
      });
    }
    select(index){
      if(this.focus===index||index<0||index>=this.items.length)return;
      this.focus=index;
      this.sound.ui('move');
      this.highlight();
      if(this.page==='pick')this.sairDoPalco?.atualizar?.();
    }
    ficha(){
      this.fichaAtiva=!this.fichaAtiva;
      this.sound.ui(this.fichaAtiva?'ok':'back');
      this.sairDoPalco?.atualizar?.();
    }
    accept(direction=1){
      const item=this.items[this.focus];
      if(item.go){if(this.page!=='studio')this.sound.ui('ok');item.go()}
      else if(item.change){item.change(direction);this.sound.ui('move')}
    }
    switchTab(i){
      this.sound.ui('move');this.show(this.page,i===this.tab?this.focus:0,i);
    }
    back(){
      if(this.page==='pick'&&this.fichaAtiva)return this.ficha();
      this.sound.ui('back');
      if(this.stack.length){this.show(...this.stack.pop());return}
      switch(this.page){
        case 'pause':this.resume();break;
        case 'ready':
          if(this.loaded){this.setup(this.mode);break}
          if(!this.selectBoth)this.picks[1]=[];
          this.unpick();break;
        case 'pick':this.unpick();break;
        case 'home':break;
        default:this.home();
      }
    }
    key(code,side,actions){
      this.sound.unlock();
      const device=side===undefined?'keys':'pad';
      if(this.page==='studio'&&this.cinema.film){
        if(['back','ok'].includes(nav[code]))this.endFilm();
        return;
      }
      if(this.capture){
        if(code==='Escape'){this.capture=null;this.render();return}
        if(['Tab','F2','F3','F4','F6','F7','F8','F9','MetaLeft','MetaRight','AltLeft','AltRight','ControlLeft','ControlRight'].includes(code)){this.notice('Tecla reservada. Escolha outra.');return}
        if(device!==(this.tab<2?'keys':'pad'))return;
        const message=V.rebind(device,this.tab%2,this.capture,this.slot,code);
        if(message){this.sound.ui('error');this.notice(message);return}
        this.capture=null;this.sound.ui('ok');this.input.flush();this.render();return;
      }
      if(this.page==='play'){
        for(const [s] of actions)this.devices[s]=device;
        if(actions.some(([s,a])=>a==='pause')){this.pause();return}
        if(this.cinema.film){
          if(nav[code]==='ok')this.endFilm();
          return;
        }
        if(code==='Tab'&&!actions.length){V.GuiaClassico.abrir(this);return}
        if(this.intro>75&&(nav[code]==='ok'||actions.some(([,a])=>['light','medium','heavy','kickLight','kickMedium','kickHeavy','special'].includes(a)))){
          this.intro=75;this.input.flush();this.cast.stop();return;
        }
        if(this.mode==='training'&&!actions.length){
          const lab=this.fight.inspector;
          if(lab)lab.drawn=false;
          if(lab||['F7','F8','F9'].includes(code))this.device=device;
          if(code==='F7'){this.inspecionar(lab?0:1);return}
          if(code==='F8'||lab&&code===10){this.inspecionar(lab?.hold?1:2);return}
          if(code==='F9'||lab&&code===11){
            this.inspecionar(2);
            this.fight.inspector.steps++;return;
          }
        }
        if(this.practice){
          if(code==='F2')this.restart();
          if(code==='F3'){this.info=!this.info;V.Seis.painel(this)}
          if(code==='F6'&&this.mode==='training')this.record();
          if(code==='F4'&&this.mode==='training'&&!this.tape.recording){
            this.cycleDummy(1);
            this.notice('Adversário • '+V.dummies[this.dummy]);
          }
        }
        return;
      }
      if(this.page==='seisGuia'&&(code==='F1'||code===8)){V.GuiaClassico.alternar(this);return}
      if(this.page==='seisGuia'&&(code==='KeyX'||code===2)){this.sub('moves');this.switchTab(this.lerLado||0);return}
      if(device!==this.device){this.device=device;this.render()}
      const k=nav[code];
      if(!k)return;
      const tabs=screen.querySelectorAll('[data-tab]').length;
      if(this.page==='pick'&&(k==='next'||k==='prev'))return this.ficha();
      if(k==='ok')return this.accept();
      if(k==='back')return this.back();
      if(k==='delete'&&this.page==='controls'&&this.slot===1&&this.focus<Object.keys(V.actions).length){
        P[this.tab<2?'keys':'pad'][this.tab%2][Object.keys(V.actions)[this.focus]][1]=null;V.save();this.render();return;
      }
      const horizontal=k==='left'||k==='right',d=['up','left','prev'].includes(k)?-1:1;
      if(k==='next'||k==='prev'||horizontal&&['moves','seisGuia'].includes(this.page)){
        if(tabs)this.switchTab(mod(this.tab+d,tabs));return;
      }
      if(!horizontal&&k!=='up'&&k!=='down')return;
      if(this.page==='pick')return this.select(mod(this.focus+(horizontal?d:3*d),6));
      if(horizontal&&this.items[this.focus].change){
        this.items[this.focus].change(d);
        if(this.page!=='studio'||this.focus<2)this.sound.ui('move');
        return;
      }
      if(horizontal&&this.page==='home')return this.select(this.focus<6?(d>0?9:6):6+mod(this.focus-6+d,4));
      this.select(mod(this.focus+d,this.items.length));
    }
    home(){
      this.fight?.cancelSuperFreeze();
      this.cinema.impact=null;
      if(this.cinema.film){this.cinema.film=null;this.sound.stopFilm()}
      this.duelActive=false;
      this.cast.reset();
      this.sound.scene='menu';this.sound.urgent=false;
      this.fight=null;this.arena=null;this.hud=null;
      this.stack=[];this.show('home',Math.max(0,Object.keys(V.modes).indexOf(this.mode)));
      if(!V.persistent)this.notice('Salvamento indisponível. Progresso válido nesta sessão.');
    }
    setup(mode){this.mode=mode;this.show('setup')}
    pick(){
      this.duelActive=false;
      this.fight=null;this.round=1;this.loaded=false;this.carry=null;
      this.stage=P.stage;this.time=P.time;
      this.size=this.mode==='challenge'?1:P.size;
      this.selectBoth=this.mode==='versus'||this.manual&&['cpu','training'].includes(this.mode);
      this.picks=[[],[]];this.picking=0;this.dummy='stand';this.exercise=0;
      this.show('pick');
    }
    choose(id){
      const ids=this.picks[this.picking];
      if(ids.includes(id)){this.sound.ui('error');this.notice('Este lutador já está na equipe.');return}
      this.aquecer([id]);
      ids.push(id);
      if(ids.length<this.size){
        const next=V.roster.find(c=>!this.picks[0].includes(c.id)&&!this.picks[1].includes(c.id)).id;
        this.show('pick',next);return;
      }
      if(!this.picking&&this.selectBoth){
        this.picking=1;this.show('pick',V.roster.find(c=>!ids.includes(c.id)).id);return;
      }
      if(!this.selectBoth)this.picks[1]=this.rivals();
      if(this.mode==='challenge'){
        const done=P.challenges[id]||[];
        this.exercise=Math.max(0,V.exercises.findIndex((_,i)=>!done.includes(i)));
      }
      this.show('ready');
    }
    confirmStart(){
      if(this.series&&!this.loaded&&P[this.mode])this.sub('overwrite');
      else this.iniciarPronto();
    }
    rivals(){
      const pool=V.roster.map(c=>c.id).filter(id=>!this.picks[0].includes(id)),out=[];
      while(out.length<this.size)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      return out;
    }
    unpick(){
      if(!this.picks[this.picking].length){
        if(!this.picking){this.setup(this.mode);return}
        this.picking=0;
      }
      this.show('pick',this.picks[this.picking].pop());
    }
  
    loadRun(save){
      this.loaded=true;this.fight=null;this.dummy='stand';
      this.round=save.round;this.stage=save.stage;this.size=save.size;this.time=save.time;
      this.picks=save.picks.map(t=>t.slice());this.carry=save.carry;this.show('ready');
    }
    saveRun(){
      P[this.mode]={round:this.round,stage:this.stage,size:this.size,time:this.time,picks:this.picks,carry:this.carry};
      V.save();
    }
    aquecer(ids){
      if(!this.preparo)this.preparo=new Map();
      return Promise.all(ids.map(id=>{
        if(this.preparo.has(id))return this.preparo.get(id);
        // As telas de seleção e confirmação continuam interativas.
        const wait=Promise.all([V.Pranchas.preparar([id]),V.Convergencia.preload(id),id===0&&V.Sol?.prepare()]).then(()=>true,err=>{
          this.preparo.delete(id);console.error(err);return false;
        });
        this.preparo.set(id,wait);
        return wait;
      }));
    }
    iniciarPronto(){
      if(this.iniciando)return;
      const ids=this.picks.flat();
      const token=this.iniciando={};
      V.confrontoConfirmado?.(screen);
      const timer=setTimeout(()=>{
        if(this.iniciando===token)this.notice('Preparando os lutadores…');
      },350);
      const lideres=this.picks.map(t=>t[0]);
      Promise.all([this.aquecer(ids),V.Paisagens.prepare(this.stage),V.Eclipse?.load(ids)]).then(async ([ok,arena])=>{
        if(arena&&ok.every(Boolean)&&P.style===0)
          await V.Pranchas.antecipar(lideres,()=>this.iniciando===token);
        clearTimeout(timer);
        if(this.iniciando!==token)return;
        const aviso=$('notice');
        if(aviso.textContent==='Preparando os lutadores…')aviso.classList.remove('on');
        this.iniciando=null;
        if(arena&&ok.every(Boolean))this.start();
        else this.notice('Falha ao carregar a arte. Tente iniciar a luta novamente.');
      });
    }

    start(){
      this.aquecer(this.picks.flat());
      if(this.picks.some(ids=>ids.includes(2)))V.Epicentro.prepare(this.sound.ctx);
      V.Eclipse?.load(this.picks.flat());
      this.stack=[];
      this.sound.scene='battle';this.sound.urgent=false;
      this.devices=[0,1].map(s=>this.input.padSides.includes(s)?'pad':'keys');
      this.tape=new V.Tape();this.desafio=null;
      const difficulty=this.series?Math.min(2,this.round-1):this.duelActive?Math.min(2,this.spotlight.rival):P.difficulty;
      this.fight=new V.Fight({teams:this.picks,mode:this.mode,time:this.time,difficulty,
        dummy:this.dummy,simple:P.simple});
      if(this.series)this.saveRun();
      if(this.carry){
        this.fight.teams[0].members.forEach((f,i)=>{f.hp=this.carry.hp[i]});
        this.fight.teams[0].energy=this.carry.energy;
      }
      this.resetView(this.practice?0:P.intros?V.dialogueLength:75);
    }
    resetView(intro){
      V.EstSom?.clear();
      this.hud=new V.Hud(atlas);this.arena=new V.Arena(this.stage,scenes[this.stage]||V.Paisagens.bg(this.stage));
      this.intro=intro;this.outro=0;this.delay=0;
      if(this.mode==='challenge'){
        this.fight.active(0).x=943;this.fight.active(1).x=1057;
      }
      this.show('play');
      this.cinema.reset();
      const duelo=this.fight.active(0).id+'-'+this.fight.active(1).id;
      this.cast.opening(this,V.rivais[duelo]);
    }
    inspecionar(mode){
      if(this.mode!=='training'||!this.fight)return;
      const f=this.fight;
      if(mode){
        const recent=f.stop && f.lastImpact?.until>=f.frame;
        const lab=f.inspector??=recent?f.lastImpact:new V.Inspector(f);
        if(mode===2&&!lab.hold)lab.time=performance.now()/1000;
        lab.hold=mode===2;lab.drawn=false;
        if(!lab.hold)lab.steps=0;
      }else{
        if(f.inspector){f.inspector.hold=false;f.inspector.steps=0}
        f.inspector=null;
      }
      this.acc=0;
    }
    restart(){
      this.tape.position=0;this.tape.recording=false;
      const lab=this.fight.inspector;
      this.fight.reset();this.resetView(0);
      if(lab)this.inspecionar(lab.hold?2:1);
    }
    switchExercise(direction){
      const index=this.focus;
      this.exercise=mod(this.exercise+direction,V.exercises.length);
      this.restart();this.show('pause',index);
    }
    cycleDummy(d){
      const states=Object.keys(V.dummies).filter(k=>k!=='replay'||this.tape.frames.length);
      this.dummy=this.fight.dummy=states[mod(states.indexOf(this.dummy)+d,states.length)];
      this.tape.position=0;
      V.Classico.limpar(this.fight,0);V.Classico.limpar(this.fight,1);
      this.input.flush();V.Seis.painel(this);
    }
    record(){
      const stopping=this.tape.recording;
      if(!stopping)this.tape=new V.Tape();
      this.fight.dummy=this.dummy=stopping&&this.tape.frames.length?'replay':'stand';
      this.restart();
      this.tape.recording=!stopping;
      this.notice(stopping?'Gravação encerrada • '+V.dummies[this.dummy]:'Gravando J1 • F6 encerra e repete no rival');
    }
    pause(){
      if(this.page==='studio'&&this.cinema.film){this.endFilm();return}
      if(this.page==='play'&&!this.outro&&!this.delay){
        if(this.cinema.film)this.sound.stopFilm();
        this.cast.stop();
        this.sound.ui('back');this.show('pause');
      }
    }
    resume(){this.show('play')}
    advanceRun(){
      const f=this.fight,w=f.winner;
      if(this.mode==='survival'){
        P.record=Math.max(P.record,this.round-(w===0?0:1));
        P.survival=null;
      }
      if(this.series&&w===0){
        if(this.mode==='arcade'&&this.round===3){
          P.arcade=null;P.clears++;
        }else{
          const t=f.teams[0],alive=t.members.filter(m=>m.hp>0);
          const carry=this.mode==='survival'?{
            hp:alive.map(m=>Math.min(m.maxHp,m.hp+Math.round(.15*m.maxHp))),
            energy:t.energy
          }:null;
          P[this.mode]={
            round:this.round+1,size:this.size,stage:(this.stage+1)%V.stages.length,time:this.time,
            picks:[carry?alive.map(m=>m.id):this.picks[0],this.rivals()],carry
          };
        }
      }
      V.save();
      if(!V.persistent)this.notice('Progresso disponível somente nesta sessão.');
    }
    endFilm(){
      const film=this.cinema.film;
      if(!film)return;
      this.cinema.film=null;
      filmCanvas.hidden=true;
      this.sound.stopFilm();this.input.flush({keepDirections:!film.studio});
      if(film.studio){this.cast.stop('story');this.acc=0;return}
      const f=this.fight;
      f.events=film.events;
      for(const e of f.events)if(e.type==='ko')this.sound.event(e);
      this.finishTick();
      f.events=[];
    }
    tick(){
      const movie=this.cinema.film;
      if(movie){
        this.fight.events=[];
        if(++movie.age>=V.AscensaoK.ticks(movie.air)||!P.cinema)this.endFilm();
        else V.AscensaoK.cue(this.sound,movie);
        return;
      }
      const hit=this.cinema.impact;
      if(hit){
        this.fight.events=[];
        if(--hit.left<=0||!P.cinema){
          this.cinema.impact=null;
          this.cinema.film=hit;
          this.input.flush();
          if(!P.cinema)this.endFilm();
          else V.AscensaoK.cue(this.sound,hit);
        }
        return;
      }
      const f=this.fight;
      if(this.intro>0){
        this.cast.intro(this);
        this.intro--;
        if(!this.intro)this.input.read();
        return;
      }
      const freeze=f.superFreeze;
      // Os especiais de Kairo e Orun consomem somente o relógio da sequência e os eventos
      // de áudio. No contato, descarte bordas acumuladas durante a parada.
      if(freeze && freeze.age+1<(freeze.release??freeze.frames) && f.winner===null && !f.transition){
        f.step();
        for(const e of f.events)this.sound.event(e);
        return;
      }
      const inputs=this.input.read();
      if(!freeze&&this.tape.recording&&this.tape.record(inputs[0],f.active(0).dir)){
        this.record();return;
      }
      if(!freeze&&this.dummy==='replay')inputs[1]=this.tape.play(f.active(1).dir);
      const lastAttacks=this.cinema.capture(f);
      f.step(inputs);
      if(this.mode==='training')V.Seis.registrar(this);
      if(f.superFreeze){
        for(const e of f.events)this.sound.event(e);
        return;
      }
      // A tentativa consome energia e tempo conforme o combate original.
      // A apresentação de Kairo e Lume aguarda a confirmação de dano.
      let presentation=f;
      if(f.events.some(attempt)){
        presentation=Object.create(f);
        presentation.events=f.events.filter(e=>!attempt(e));
      }
      this.cinema.consume(presentation,lastAttacks);
      this.arena.consume(presentation);
      this.hud.consume(presentation);
      for(const e of f.events){
        if(e.type==='hit'||e.type==='punish'||e.type==='counter')e.targetId=f.active(1-e.side).id;
        this.cast.contact(e);
        if(!this.cinema.impact||e.type!=='ko')this.sound.event(e);
      }
      V.EstSom?.sync(f);
      this.sound.motion?.(f);
      if(this.cinema.impact){
        if(this.cinema.impact.ascensao&&this.cinema.impact.id)V.Convergencia.prepare(this.cinema.impact.id);
        this.cinema.impact.events=f.events.slice();
        return;
      }
      this.finishTick();
    }
    finishTick(){
      const f=this.fight;
      this.cast.process(this);
      this.sound.urgent=!this.practice&&(f.time>0&&f.time<=20||f.teams.some(t=>t.members.reduce((a,x)=>a+x.hp/x.maxHp,0)<.35));
      if(this.mode==='challenge'){
        const combo=f.combo[0].moves,seq=V.exercises[this.exercise].moves;
        if(!this.delay&&seq.every((m,i)=>combo[i]===m))this.delay=28;
        if(this.delay&&!--this.delay){
          const list=P.challenges[f.active(0).id]??=[];
          if(!list.includes(this.exercise))list.push(this.exercise);
          V.save();this.sound.ui('win');this.cast.say('challenge');this.show('complete');
        }
      }
      if(f.winner!==null){
        this.outro++;
        if(this.outro===1&&this.series)this.advanceRun();
        if(this.outro===112){
          this.sound.scene='menu';this.sound.urgent=false;
          this.sound.ui(f.winner===0||this.mode==='versus'?'win':'lose');
          this.cast.result(this);
          this.show('result');
        }
      }
    }
    loop(now){
      const previous=this.input.padCount;
      this.input.poll();
      if(this.input.padCount<previous)this.pause();
      if(previous!==this.input.padCount&&['home','controls'].includes(this.page))this.render();
      const dt=this.stamp?Math.min(100,now-this.stamp):0;
      this.stamp=now;
      if(this.page==='studio'){
        if(this.cinema.film){
          this.acc+=dt;
          while(this.acc>=stepMs&&this.cinema.film){this.acc-=stepMs;this.tick()}
        }
        if(!this.cinema.film)this.studio.draw(now);
      }
      if(this.page==='play'){
        const slow=P.cinema&&this.fight.reason==='Nocaute'&&this.outro>0&&this.outro<=23;
        const accent=P.cinema && !this.fight.superFreeze && this.fight.forjaSlow && !this.fight.stop &&
          !this.cinema.impact && !this.cinema.film && this.fight.winner===null;
        const hold=this.fight.inspector?.hold?this.fight.inspector:null;
        if(hold){
          this.acc=0;
          // O canvas conserva o quadro parado. Continue lendo controles,
          // sem redesenhar cenário, partículas e HUD a cada atualização.
          if(hold.steps>0){hold.steps--;hold.time+=stepMs/1000;hold.drawn=false;this.tick()}
        }else{
          this.acc+=dt*(slow?this.arena.ritmoFinal():accent?.76:1);
          while(this.acc>=stepMs&&this.page==='play'){this.acc-=stepMs;this.tick()}
        }
        if(this.page==='play'&&!this.cinema.film&&!hold?.drawn){
          // Reutiliza as camadas já desenhadas. Até as poses que usam o
          // relógio de apresentação ficam imóveis, sem copiar o WebGL.
          const freeze=this.fight.superFreeze;
          if(!freeze||freeze.solar||!freeze.drawn||freeze.titan&&freeze.age>=freeze.seal){
            const view=this.cinema.view(this),time=hold?hold.time:now/1000;
            const clock=freeze?(freeze.time??=time):time;
            if(!hold&&!freeze)V.Eclipse?.speed?.step(dt,world);
            try { this.arena.draw(world,view,clock,P) }
            catch(err){
              if(!V.Eclipse?.active)throw err;
              V.Eclipse.fail(err);
              world.reset();world.scale(battle.width/1600,battle.height/900);
              this.arena.draw(world,view,clock,P);
            }
            if(freeze)freeze.drawn=true;
          }
          this.hud.draw(overlay,this);
          if(!freeze)this.cinema.draw(overlay,this);
          if(hold)hold.drawn=document.fonts?.status!=='loading';
        }
      }
      if((this.page==='studio'||this.page==='play')&&this.cinema.film){
        filmCanvas.hidden=false;
        V.AscensaoK.draw(theater,this.cinema.film,P);
      }
      requestAnimationFrame(this.loop);
    }
  }
  V.game=new Game();
})();
