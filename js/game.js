(() => {
  'use strict';
  const V=globalThis.V,P=V.prefs,$=id=>document.getElementById(id);
  V.registrarEndeavor?.();
  const real=f=>V.idLutador?.(f)??f.id;
  const elenco=g=>V.elencoSelecao?.(g)??V.roster;
  const modelos=ids=>[...new Set(ids.map(i=>i===6?2:i))];
  const screen=$('screen'),battle=$('battle'),hud=$('hud'),stage=$('stage');
  const world=battle.getContext('2d',{alpha:false}),overlay=hud.getContext('2d');
  // A simulação mantém as coordenadas originais de 1600 × 900.
  world.scale(battle.width/1600,battle.height/900);
  overlay.scale(hud.width/1600,hud.height/900);
  const filmCanvas=$('film'),theater=filmCanvas.getContext('2d',{alpha:false});
  const load=name=>{const im=new Image();im.src=V.asset(name);return im};
  const atlas=load('rostos');
  // A apresentação de impacto começa no dano confirmado. A voz e o som
  // continuam recebendo a tentativa no quadro em que o comando é aceito.
  const attempt=e=>e.orbita37||e.type==='orbita'||e.type==='super'&&e.move==='super'&&(e.id===0||e.id===3||e.endeavor);
  const stepMs=1000/60;
  const mod=(v,m)=>(v+m)%m;
  function resize(){
    if(V.game)V.game.redraw=true;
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
        if(button&&!this.capture&&e.pointerType==='mouse'&&(e.movementX||e.movementY)){
          this.repeticao=null;this.select(+button.dataset.i);
        }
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
        if(d.do==='escolher'&&(this.page==='pick'||this.page==='home'))this.accept();
        if(d.do==='arena'&&this.page==='ready'&&!this.loaded){
          this.chooseStage(d.arena!=null?+d.arena:mod(this.stage+(+d.step),V.stages.length));
          this.sound.ui('move');
        }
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
      this.redraw=true;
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
      const mesmaGrade=page==='pick'&&this.page==='pick'&&this.sairDoPalco?.equipe;
      this.repeticao=null;
      this.redraw=true;
      if(page==='play'&&this.page!=='play')this.stamp=0;
      $('notice').classList.remove('on');
      if(this.page==='studio'&&page!=='studio')this.studio.close();
      if(this.page==='result'&&page!=='result')this.cast.reset();
      if(page!=='loading'){this.iniciando=null;this.fundoPronto=null}
      this.fichaAtiva=false;
      this.page=page;this.focus=focus;this.tab=tab;this.slot=slot;this.capture=null;
      // Subtelas como a lista de golpes herdam a faixa de onde vieram.
      if(page==='home'||page==='result'){
        this.sound.scene='menu';this.sound.urgent=false;
      }else if(['setup','duel','pick','ready','overwrite'].includes(page)){
        this.sound.scene='select';this.sound.urgent=false;
      }
      this.input.flush();this.acc=0;
      V.Classico.limpar(this.fight,0);V.Classico.limpar(this.fight,1);V.Seis.painel(this);
      if(mesmaGrade){this.highlight();mesmaGrade();return}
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
      if(page==='setup'){
        V.anteciparSelecao();
        // As miniaturas compartilham as imagens do palco. Antecipar apenas a
        // decodificação, deixando a composição da luta para o cenário escolhido.
        V.stageKeys.forEach((_,i)=>V.Paisagens.bg(i));
      }
      if(page==='ready'||page==='duel')V.Paisagens.prepare(page==='duel'?this.spotlight.stage:this.stage);
      if(page==='ready')this.aquecer(this.picks.flat());
      if(page==='duel')this.aquecer([0,3]);
      if(page==='studio')this.aquecer([this.studio.id,(this.studio.id+3)%6]);
      const inGame=['play','pause','complete'].includes(page);
      if(page!=='play'){V.EstSom?.clear();this.sound.sons34?.clear()}
      if(page==='play'&&this.fight?.inspector)this.fight.inspector.drawn=false;
      if(page==='play'&&this.fight?.superFreeze)this.fight.superFreeze.drawn=false;
      filmCanvas.hidden=true;
      battle.hidden=hud.hidden=!inGame;
      if(!inGame)V.Eclipse?.hide();
      this.sairDoPalco?.();this.sairDoPalco=null;
      screen.className='page-'+page;
      screen.hidden=page==='play';
      screen.innerHTML=page==='play'?'':V.UI[page](this);
      if(page==='loading'){
        this.items=[];
        V.Chegada.movimento(this);
        return;
      }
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
      const old=this.focus;
      this.focus=index;
      this.sound.ui('move');
      if(this.page==='pick'){
        const grid=screen.querySelector('.grid').children;
        grid[old]?.classList.remove('active');grid[index].classList.add('active');
        this.sairDoPalco.atualizar();
      }else this.highlight();
    }
    ficha(){
      this.fichaAtiva=!this.fichaAtiva;
      this.sound.ui(this.fichaAtiva?'ok':'back');
      this.sairDoPalco?.atualizar?.();
    }
    accept(direction=1){
      if(this.iniciando)return;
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
      if(this.page==='loading')return this.show(...this.iniciando.origem);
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
      if(this.page==='loading'){
        if(nav[code]==='back')this.back();
        return;
      }
      if(this.page==='studio'&&this.cinema.film){
        if(['back','ok'].includes(nav[code]))this.endFilm();
        return;
      }
      if(this.capture){
        if(code==='Escape'){this.capture=null;this.render();return}
        if(['Tab','F2','F3','F4','F6','F7','F8','F9','F10','F1','MetaLeft','MetaRight','AltLeft','AltRight','ControlLeft','ControlRight'].includes(code)){this.notice('Tecla reservada. Escolha outra.');return}
        if(device!==(this.tab<2?'keys':'pad'))return;
        const message=V.rebind(device,this.tab%2,this.capture,this.slot,code);
        if(message){this.sound.ui('error');this.notice(message);return}
        this.capture=null;this.sound.ui('ok');this.input.flush();this.render();return;
      }
      if(this.page==='play'){
        if(code==='F1'&&V.Cartum.dupla(this.stage,this.fight)){V.Cartum.toggle(this);return}
        if(code==='F10'){V.Tecidos.toggle(this);return}
        for(const [s] of actions)this.devices[s]=device;
        if(actions.some(([s,a])=>a==='pause')){this.pause();return}
        if(this.cinema.film){
          if(nav[code]==='ok')this.endFilm();
          return;
        }
        if(code==='Tab'&&!actions.length){V.GuiaClassico.abrir(this);return}
        if(this.chegada14&&this.intro&&(nav[code]==='ok'||actions.length)){this.intro=0;this.chegada14=false;if(nav[code]==='ok'){this.input.flush();return}}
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
      if(device!==this.device){
        this.device=device;
        if(this.page==='pick')this.sairDoPalco.dispositivo();
        else this.render();
      }
      const k=nav[code];
      if(!k)return;
      const tabs=screen.querySelectorAll('[data-tab]').length;
      if(this.page==='pick'&&(k==='next'||k==='prev'))return this.ficha();
      if(this.page==='ready'&&(k==='next'||k==='prev'))return this.moves();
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
      if(this.page==='pick'){
        this.repeticao=horizontal?{token:this.input.token(code,side),d,proxima:performance.now()+310}:null;
        return this.select(mod(this.focus+(horizontal?d:3*d),elenco(this).length));
      }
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
    chooseStage(id){
      if(this.page!=='ready'||this.loaded||!V.stageKeys[id])return;
      this.focus=0;this.highlight();
      if(id===this.stage)return;
      P.stage=this.stage=id;V.save();
      V.Paisagens.prepare(id);
      screen.querySelectorAll('.panoramas img').forEach((img,i)=>img.classList.toggle('current',i===id));
      screen.querySelectorAll('[data-arena]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)));
      const wind=screen.querySelector('.atlas-wind');
      wind.className='atlas-wind ch-'+V.stageKeys[id];
      wind.innerHTML=V.Chegada.clima(id);
      screen.querySelector('.atlas-caption path').setAttribute('d',V.Chegada.simbolo(id));
      screen.querySelector('.atlas-caption span').textContent='0'+(id+1);
      screen.querySelector('.atlas-caption h1').textContent=V.stages[id];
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
      ids.push(id);
      if(ids.length<this.size){
        const next=elenco(this).find(c=>!this.picks[0].includes(c.id)&&!this.picks[1].includes(c.id)).id;
        this.show('pick',next);
        this.aquecer([id]);return;
      }
      if(!this.picking&&this.selectBoth){
        this.picking=1;this.show('pick',elenco(this).find(c=>!ids.includes(c.id)).id);
        this.aquecer([id]);return;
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
      const pool=elenco(this).map(c=>c.id).filter(id=>!this.picks[0].includes(id)),out=[];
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
      this.round=save.round;this.stage=V.arenaValida(save.stage);this.size=save.size;this.time=save.time;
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
        const wait=Promise.all([V.Cartum?.ready,V.Pranchas.preparar(modelos([id])),V.Convergencia.preload(id),id===6?V.R30?.ready:null]).then(()=>true,err=>{
          this.preparo.delete(id);console.error(err);return false;
        });
        this.preparo.set(id,wait);
        return wait;
      }));
    }
    async iniciarPronto(){
      if(this.iniciando)return;
      const ids=[...new Set(this.picks.flat())],lideres=this.picks.map(t=>t[0]);
      const token=this.iniciando={origem:[this.page,this.focus,this.tab,this.slot]};
      const continua=()=>this.iniciando===token;
      this.show('loading');
      const transicao=V.Chegada.acompanhar(screen,continua);
      try{
        // Apresentar o mapa antes de enviar as primeiras texturas à GPU.
        await transicao.abrir();
        if(!continua())return;
        const arena=V.Paisagens.prepare(this.stage).then(ok=>{
          if(!ok)throw Error('Cenário indisponível');
        });
        const elenco=ids.map(async id=>{
          const [ok]=await this.aquecer([id]);
          if(!ok)throw Error('Imagens indisponíveis para '+V.roster[id].name);
        });
        await Promise.all([arena,V.Eclipse?.load(modelos(ids)),...elenco]);
        if(!continua())return;
        // Uma preparação cancelada ainda pode estar devolvendo os recursos
        // do Pixi. A próxima começa só depois do finally da anterior.
        if(P.style===0){
          if(this.aquecimento)await this.aquecimento;
          if(!continua())return;
          const tarefa=this.prepararTitulares(lideres,continua);
          this.aquecimento=tarefa.catch(()=>{});
          await tarefa;
        }
        if(!continua())return;
        await transicao.fechar();
      }catch(err){
        if(!continua())return;
        console.error(err);
        this.show(...token.origem);
        this.notice('Não foi possível preparar a luta. Tente novamente.');
        return;
      }
      if(continua())this.start();
    }

    async prepararTitulares(lideres,continua){
      await V.Pranchas.antecipar(modelos(lideres),continua);
      if(!continua())return;
      await V.Cartum.warm(lideres,continua);
      // Os últimos sprites entram na fila *depois* de prepararCena.
      if(this.stage===1&&continua())await this.esperarGPU(continua);
    }
    async esperarGPU(continua){
      const gpu=V.Eclipse;
      // Na transição, hide() apaga active, mas o contexto ainda está
      // recebendo as texturas dos titulares.
      if(!gpu?.ready||gpu.failed||!P.eclipse)return;
      const gl=gpu.gl;
      if(!gl?.fenceSync||gl.isContextLost())return;
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      if(!fence)return;
      gl.flush();
      try{
        const fim=performance.now()+450;
        while(continua()&&performance.now()<fim&&!gl.isContextLost()&&
              gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
          await new Promise(resolve=>setTimeout(resolve,5));
      }finally{gl.deleteSync(fence)}
    }

    // Preparar a primeira pintura no canvas oculto durante a confirmação.
    // A cena é descartável. A partida do jogador, os controles e o áudio
    // continuam parados até que a confirmação termine.
    async prepararCena(ids,continua){
      const gpu=V.Eclipse;
      // A desduplicação de modelos reduz Endeavor contra Orun a [2].
      if(ids.length===1&&this.picks?.some(t=>t.includes(6)))ids=[ids[0],ids[0]];
      if(!battle.hidden||!continua()||!P.effects||ids.length!==2||!gpu?.ready||gpu.failed)return;
      const antigo=gpu.fight,cenario=gpu.arena,especial=gpu.hasSkill;
      const estatisticas=gpu.skills.stats;
      try{
        const f=new V.Fight({teams:ids.map(i=>[i]),mode:'training',time:0,dummy:'local',simple:[false,false]});
        const a=new V.Arena(this.stage,V.Paisagens.bg(this.stage));
        gpu.preparando=true;
        gpu.skills.stats={peakDots:0,peakTraces:0,discarded:[0,0]};
        // A primeira composição do palco inclui as superfícies de céu,
        // piso e primeiro plano. Fazer isso antes de liberar os controles.
        a.prepararPalco=true;
        if(a.ambiente)a.ambiente.prepararPlaca=true;
        a.draw(world,f,0,P);
        a.prepararPalco=false;
        // Só superfícies estáticas podem atravessar a transição. Câmera,
        // eventos, partículas, comandos e relógios pertencem à nova luta.
        if(continua())this.fundoPronto={stage:a.stage,layer:a.stageLayer,
          plate:a.ambiente?.plate,plateKey:a.ambiente?.plateKey};
        // O primeiro efeito exige mais do que transferir os pixels. O
        // navegador cria máscaras, filtros e lotes na primeira composição.
        // Exercitar as fases de lançamento com os dois titulares, sem
        // enviar o roteiro à entrada da partida nem despachar seus eventos.
        if(navigator.deviceMemory>=8&&gpu.active){
          // Projétil, avanço e golpe de contato usam programas e recortes
          // distintos. Usar a entrada de cada lado, sem tocar na luta real.
          const abrir=async(movimento,distancia,passos)=>{
            const ensaio=new V.Fight({teams:ids.map(i=>[i]),mode:'training',time:0,dummy:'local',simple:[false,false]});
            const cena=new V.Arena(this.stage,a.bg);
            const comandos=ids.map((_,s)=>{
              const teclas=movimento==='rush'?{special:true,[s?'left':'right']:true}:{[movimento]:true};
              ensaio.active(s).x=1000+(s?1:-1)*distancia/2;
              return {held:teclas,pressed:{...teclas}};
            });
            let anterior=0;
            for(const passo of passos){
              if(!continua()||!battle.hidden||!gpu.active||gpu.failed)return false;
              for(let i=anterior;i<passo;i++){
                if(i===0)ensaio.step(comandos);else ensaio.step();
                cena.consume(ensaio);
              }
              anterior=passo;
              cena.draw(world,ensaio,passo/60,P);
              await new Promise(resolve=>setTimeout(resolve,4));
            }
            return true;
          };
          // O convidado usa o índice 2 apenas para colisões. Aqui é preciso
          // exercitar sua arte real e o caminho de partículas do Super.
          if(this.picks?.some(team=>team.includes(6))){
            await V.R30.ready;V.R30.warmBeam(V.Chama29.pinceis);
            const audio=this.sound.ctx;
            if(audio){
              V.R30.prepareSound(audio);
              for(let j=0;j<V.elencoHD.super6.length;j++){
                const id='hd:super6:'+j;
                if(!this.cast.bank.has(id))this.cast.bank.set(id,V.decodeHD(audio,V.elencoHD.super6[j]));
              }
            }
            const pair=this.picks.map(t=>t[0]);
            const s=pair[1]===6?1:0;pair[s]=6;
            for(const [key,gap,times] of V.R30.warmup){
              const m=new V.Fight({teams:pair.map(i=>[i]),mode:'versus',time:99,simple:[false,false]});
              const room=new V.Arena(this.stage,a.bg);
              m.teams[s].energy=V.rules.energyMax;
              m.active(0).x=1000-gap/2;m.active(1).x=1000+gap/2;
              const press=Object.fromEntries(key.split(' ').map(k=>[k==='front'?(s?'left':'right'):k,true]));
              const input=[{held:{},pressed:{}},{held:{},pressed:{}}];input[s]={held:press,pressed:press};
              let n=0;
              for(const t of times){
                if(!continua()||!battle.hidden||!gpu.active||gpu.failed)return;
                while(n<t){m.step(n++?undefined:input);if(!m.superFreeze)room.consume(m)}
                room.draw(world,m,0,P);
                await new Promise(r=>setTimeout(r,5));
              }
            }
          }
          if(!await abrir('special',640,[1,3,6,9,12,16,21,27,34]))return;
          if(!await abrir('rush',440,[1,4,8,11,14,19,26,34]))return;
          if(!await abrir('heavy',148,[1,5,10,13,17,21]))return;
        }
        if(ids.includes(3)&&gpu.active&&continua()&&battle.hidden)
          await V.Vendaval37?.warm(world,a,f,continua);
        if(this.stage===1&&gpu.active&&continua()&&battle.hidden&&this.picks?.length===2){
          // As fontes do placar e as poses iniciais também têm um custo
          // de primeiro uso. Pintar uma luta descartável ainda sob a transição.
          const previa=Object.create(this);
          previa.intro=previa.outro=0;previa.mode='versus';previa.page='play';previa.chegada14=false;
          previa.fight=new V.Fight({teams:this.picks.map(t=>t.slice()),mode:'versus',time:99,simple:[false,false]});
          previa.arena=new V.Arena(this.stage,a.bg);
          previa.arena.stageLayer=a.stageLayer;
          previa.arena.prepararPalco=true;
          previa.arena.draw(world,previa.fight,0,P);
          previa.hud=new V.Hud(atlas);
          previa.hud.draw(overlay,previa);
        }
        await this.esperarGPU(continua);
      }catch(e){console.warn('Preparação de arena indisponível',e)}
      finally{
        gpu.preparando=false;
        gpu.skills.stats=estatisticas;
        if(battle.hidden){gpu.hide();gpu.fight=antigo;gpu.arena=cenario;gpu.hasSkill=especial}
      }
    }
    start(){
      this.aquecer(this.picks.flat());
      if(this.picks.some(ids=>ids.includes(2)))V.Epicentro.prepare(this.sound.ctx);
      V.Eclipse?.load(modelos(this.picks.flat()));
      this.stack=[];
      this.sound.scene='battle';this.sound.urgent=false;
      this.devices=[0,1].map(s=>this.input.padSides.includes(s)?'pad':'keys');
      this.tape=new V.Tape();this.desafio=null;
      const difficulty=this.series?Math.min(2,this.round-1):this.duelActive?Math.min(2,this.spotlight.rival):P.difficulty;
      this.fight=new V.Fight({teams:this.picks,mode:this.mode,time:this.time,difficulty,
        dummy:this.dummy,simple:P.simple});
      if(this.series)this.saveRun();
      if(this.carry){
        this.fight.teams[0].members.forEach((f,i)=>{
          f.hp=V.vidaRetomada(real(f),this.carry.hp[i],this.carry.maxHp?.[i]);
        });
        this.fight.teams[0].energy=this.carry.energy;
      }
      this.chegada14=V.Cartum?.abrir(this);
      this.resetView(this.chegada14?V.Cartum.duracao:this.practice?0:P.intros?V.dialogueLength:75);
    }
    resetView(intro){
      V.EstSom?.clear();
      this.sound.sons34?.clear();
      // Conservar a nitidez escolhida e descartar a pressão da partida
      // anterior antes de avaliar a nova dupla.
      V.Eclipse?.speed?.reset?.();
      this.hud=new V.Hud(atlas);this.arena=new V.Arena(this.stage,V.Paisagens.bg(this.stage));
      const fundo=this.fundoPronto;this.fundoPronto=null;
      if(fundo?.stage===this.stage){
        this.arena.stageLayer=fundo.layer;
        if(fundo.plate&&this.arena.ambiente){
          this.arena.ambiente.plate=fundo.plate;
          this.arena.ambiente.plateKey=fundo.plateKey;
        }
      }
      this.intro=intro;this.outro=0;this.delay=0;
      if(this.mode==='challenge'){
        this.fight.active(0).x=943;this.fight.active(1).x=1057;
      }
      this.show('play');
      this.cinema.reset();
      const duelo=real(this.fight.active(0))+'-'+real(this.fight.active(1));
      this.cast.opening(this,V.rivais[duelo]);
    }
    inspecionar(mode){
      if(this.mode!=='training'||!this.fight)return;
      this.redraw=true;
      const f=this.fight;
      const aberto=!!f.inspector;
      if(mode){
        const recent=f.stop && f.lastImpact?.until>=f.frame;
        const lab=f.inspector??=recent?f.lastImpact:new V.Inspector(f);
        if(mode===2&&!lab.hold)lab.time=this.tempoVisual??0;
        lab.hold=mode===2;lab.drawn=false;
        if(!lab.hold)lab.steps=0;
      }else{
        if(f.inspector){f.inspector.hold=false;f.inspector.steps=0}
        f.inspector=null;
      }
      if(aberto!==!!f.inspector)V.Seis.painel(this);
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
            maxHp:alive.map(m=>m.maxHp),
            energy:t.energy
          }:null;
          P[this.mode]={
            round:this.round+1,size:this.size,stage:(this.stage+1)%V.stages.length,time:this.time,
            picks:[carry?alive.map(real):this.picks[0],this.rivals()],carry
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
        if(!this.chegada14)this.cast.intro(this);
        this.intro--;
        if(!this.intro)this.input.read();
        return;
      }
      const freeze=f.superFreeze;
      // Os especiais de Kairo e Orun consomem somente o relógio da sequência e os eventos
      // de áudio. No contato, descarte bordas acumuladas durante a parada.
      if(freeze && freeze.age+1<(freeze.release??freeze.frames) && f.winner===null && !f.transition){
        f.step();
        if(f.orbita37)V.Vendaval37?.sound(f.orbita37.t,f.orbita37);
        if(freeze.prominence&&f.superFreeze===freeze)V.R30.syncSound(this.sound,freeze);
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
      if(f.orbita37)V.Vendaval37?.sound(f.orbita37.t,f.orbita37);
      if(freeze?.prominence&&freeze.age===freeze.frames)V.R30.syncSound(this.sound,freeze);
      if(this.mode==='training')V.Seis.registrar(this);
      if(f.superFreeze){
        if(f.superFreeze.prominence&&f.superFreeze.age===0)this.cast.process(this);
        if(!f.superFreeze.orbita)for(const e of f.events)this.sound.event(e);
        return;
      }
      // A tentativa consome energia e tempo conforme o combate original.
      // A apresentação aguarda a confirmação de dano.
      let presentation=f;
      if(f.events.some(attempt)){
        presentation=Object.create(f);
        presentation.events=f.events.filter(e=>!attempt(e));
      }
      this.cinema.consume(presentation,lastAttacks);
      if(f.pulsoContato){
        const visual=Object.create(presentation);
        visual.events=presentation.events.concat(f.pulsoContato);
        this.arena.consume(visual);
        this.sound.event(f.pulsoContato);
      }else this.arena.consume(presentation);
      this.hud.consume(presentation);
      for(const e of f.events){
        if(e.orbita37||e.type==='orbita')continue;
        if(e.type==='hit'||e.type==='punish'||e.type==='counter')e.targetId=real(f.active(1-e.side));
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
          const list=P.challenges[real(f.active(0))]??=[];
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
      const r=this.repeticao;
      if(r&&this.page==='pick'){
        if(!this.input.down.has(r.token))this.repeticao=null;
        else if(now>=r.proxima){
          this.select(mod(this.focus+r.d,elenco(this).length));
          r.proxima=now+120;
        }
      }
      if(this.input.padCount<previous)this.pause();
      if(previous!==this.input.padCount&&['home','controls'].includes(this.page))this.render();
      const elapsed=this.stamp?Math.max(0,now-this.stamp):0;
      const dt=Math.min(100,elapsed);
      this.stamp=now;
      if(this.page==='studio'){
        if(this.cinema.film){
          this.acc+=dt;
          while(this.acc+1e-7>=stepMs&&this.cinema.film){this.acc=Math.max(0,this.acc-stepMs);this.tick()}
        }
        if(!this.cinema.film)this.studio.draw(now);
      }
      if(this.page==='play'){
        const slow=P.cinema&&this.fight.reason==='Nocaute'&&this.outro>0&&this.outro<=23;
        const accent=P.cinema && !this.fight.superFreeze && this.fight.forjaSlow && !this.fight.stop &&
          !this.cinema.impact && !this.cinema.film && this.fight.winner===null;
        const hold=this.fight.inspector?.hold?this.fight.inspector:null;
        let advanced=false;
        if(hold){
          this.acc=0;
          // O canvas conserva o quadro parado. Continue lendo controles,
          // sem redesenhar cenário, partículas e HUD a cada atualização.
          if(hold.steps>0){hold.steps--;hold.time+=stepMs/1000;this.tempoVisual=hold.time;hold.drawn=false;this.tick()}
        }else{
          this.acc+=dt*(slow?this.arena.ritmoFinal():accent?.76:1);
          while(this.acc+1e-7>=stepMs&&this.page==='play'){
            this.acc=Math.max(0,this.acc-stepMs);
            this.tick();advanced=true;
            if(this.acc+1e-7>=stepMs&&V.Esteira36?.apresentar(this.fight))break;
          }
        }
        // A entrada é consultada em toda atualização, inclusive a 120/144 Hz.
        // Manter o tempo contínuo das luzes e da animação ambiente entre desenhos.
        const playing=this.page==='play'&&!this.cinema.film;
        const freeze=this.fight?.superFreeze;
        if(playing&&!hold&&!freeze)this.tempoVisual=(this.tempoVisual??0)+dt/1000;
        const need=advanced||hold||this.redraw||elapsed===0||elapsed>=13||
          document.fonts?.status==='loading'||!V.recursos?.otimizar;
        if(playing&&need&&!hold?.drawn){
          this.redraw=false;
          // Reutiliza as camadas já desenhadas. Até as poses que usam o
          // relógio de apresentação ficam imóveis, sem copiar o WebGL.
          if(!freeze||freeze.orbita||freeze.solar||freeze.prominence||!freeze.drawn||freeze.titan&&freeze.age>=freeze.seal){
            // O tempo visual fica parado na pausa, inclusive se a aba perder foco.
            const view=this.cinema.view(this),time=hold?hold.time:(this.tempoVisual??0);
            const clock=freeze?(freeze.time??=time):time;
            if(!hold&&!freeze){
              if(V.R30?.partida(this)){
                if(V.Eclipse?.speed?.tier)V.Eclipse.speed.apply(0,world);
              }else V.Eclipse?.speed?.step(elapsed,world);
            }
            const medir=!hold&&!freeze&&!V.R30?.partida(this)&&P.adaptive&&V.Eclipse?.ready;
            const envio=medir?performance.now():0,faltas=medir?V.Eclipse.skin.misses:0;
            try { this.arena.draw(world,view,clock,P) }
            catch(err){
              if(!V.Eclipse?.active)throw err;
              V.Eclipse.fail(err);
              world.reset();world.scale(battle.width/1600,battle.height/900);
              this.arena.draw(world,view,clock,P);
            }
            if(medir)V.Eclipse.speed.submitted(envio,faltas);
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
