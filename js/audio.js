/* Véspera · Pulso. Gravações locais em 44,1 kHz e trilhas em estéreo.
 * Os relógios do jogo e da música são independentes.
 */
(() => {
  'use strict';
  const V=globalThis.V ||= {};
  const effectsHD={...V.impactos,...V.elementos,...V.poderesSFX,...V.movimentosHD,...V.sintoniaFX,...V.SomY,...V.pulsoSFX};
  const poderSom=(id,move)=>{const key="poder"+id+"_"+move;return V.poderesSFX?.[key]?.length?key:null;};
  function audioBytes(encoded){
    if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(encoded);
    const str=atob(encoded),data=new Uint8Array(str.length);
    for(let i=0;i<str.length;i++)data[i]=str.charCodeAt(i);
    return data;
  }
  // PCM 16 bits little-endian. Vozes e efeitos são mono, Convergência é L/R.
  const littleEndian=new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
  function pcm(ctx,encoded,channels,rate){
    const bytes=audioBytes(encoded);
    if(!littleEndian)for(let i=0;i<bytes.length;i+=2){
      const low=bytes[i];bytes[i]=bytes[i+1];bytes[i+1]=low;
    }
    const samples=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
    const buffer=ctx.createBuffer(channels,samples.length/channels,rate);
    for(let c=0;c<channels;c++){
      const row=buffer.getChannelData(c);
      for(let j=0,i=c;j<row.length;j++,i+=channels)row[j]=samples[i]/32768;
    }
    return buffer;
  }
  V.decodeHD=(ctx,encoded)=>pcm(ctx,encoded,1,44100);
  const decodeY=(ctx,encoded)=>pcm(ctx,encoded,2,48000);
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const semis=n=>2**(n/12);
  function random(seed) {
    return () => {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/2147483648-1;
    };
  }
  // As notas dos filmes e dos resultados transpõem instrumentos gravados.
  const notes={keys:['piano',74],bow:['bow',52],bass:['bass',36],mute:['mute',52],amp:['amp',54],synth:['synth',64]};
  class Library {
    constructor(ctx){
      this.ctx=ctx;
      this.bank=new Map();
      this.queue=[];
      this.pending=false;
      this.team='';
    }
    effect(name,index=0){
      const versions=effectsHD[name],take=index%versions.length,key=name+':'+take;
      if(!this.bank.has(key))this.bank.set(key,(V.SomY?.[name]?decodeY:V.decodeHD)(this.ctx,versions[take]));
      return this.bank.get(key);
    }
    // A fila só antecipa o trabalho. Um som pedido antes da vez fica
    // disponível na própria chamada a effect(), sem aguardar o próximo lote.
    prepare(names){
      for(const name of names){
        for(let i=0;i<effectsHD[name].length;i++)this.queue.push([name,i]);
      }
      if(this.pending||!this.queue.length)return;
      const step=()=>{
        this.pending=false;
        if(this.ctx.state==='closed'){this.queue.length=0;return}
        const end=performance.now()+2;
        while(this.queue.length){
          const [name,index]=this.queue.shift();
          this.effect(name,index);
          if(performance.now()>=end)break;
        }
        if(this.queue.length){this.pending=true;setTimeout(step,0)}
      };
      this.pending=true;
      setTimeout(step,0);
    }
    // O cache conserva as equipes atuais ou a prévia escolhida. Uma fonte
    // já agendada mantém o próprio buffer até o fim do som.
    selection(ids){
      const team=ids.join(',');
      if(team&&this.team===team)return;
      this.team=team;
      this.queue=this.queue.filter(([name])=>!V.SomY?.[name]);
      const selected=[];
      for(const [name,takes] of Object.entries(V.SomY||{})){
        if(ids.some(id=>name.startsWith('y'+id+'_')))selected.push(name);
        else for(let i=0;i<takes.length;i++)this.bank.delete(name+':'+i);
      }
      this.prepare(selected);
    }
    sample(kind,n){
      const [name,base]=notes[kind];
      return [this.effect(name),semis(n-base)];
    }
  }
  function room(ctx,duration,seed) {
    const samples=Math.floor(ctx.sampleRate*duration), ir=ctx.createBuffer(2,samples,ctx.sampleRate);
    const r=random(seed);
    for(let ch=0;ch<2;ch++){
      const x=ir.getChannelData(ch);
      let low=0;
      for(let i=0;i<samples;i++) {
        const t=i/ctx.sampleRate;
        low+=.39*(r()-low);
        x[i]=t<.016?0:low*Math.exp(-6.3*t/duration)*Math.min(1,(t-.016)*93);
      }
      for(const delay of [.017,.024,.031,.039,.051,.057]) x[Math.floor((delay+r()*.0013)*ctx.sampleRate)]+=1.3;
    }
    const convolver=ctx.createConvolver();
    convolver.buffer=ir;
    return convolver;
  }

  const colors=['fire','frost','stone','wind','mirror','arc'];
  const characterPitch=[1.02,1.14,.81,1.22,.91,1.095];
  const costume=id=>['leather','coatIce','coatRock','silk','coatMist','coatIon'][id];
  const signatures=['forge','edgeIce','edgeRock','plume','edgeMist','edgeIon'];
  const tails=['cinder','frost','stone','gust','mirror','arc'];
  const blasts=['corona','burstIce','burstRock','cyclone','burstMist','burstIon'];
  const charged=new Set(['super','link','team','titan']);
  const strong=new Set(['ruin','fallFinish','heavy','launcher','throw','anti','super','link','team']);
  const techniques=new Set(['special','rush','skill','assist','alt','super','link','team']);
  // O mesmo gesto define o deslocamento de ar e a família de contato.
  // No ar, algumas poses mudam a extremidade que efetivamente acerta.
  const pernas=[
    new Set(['low','knee','axe','heavy']),
    new Set(['low','axe']),
    new Set(),
    new Set(['low','medium','heavy','anti','special','rush','skill','super','chisel','knee','axe','fallFinish']),
    new Set(['axe']),
    new Set(['low','axe'])
  ];
  function usaPerna(id,m,noAr){
    if(noAr){
      if(m==='medium')return id!==2;
      if(m==='heavy')return id===1||id===3;
    }
    return pernas[id]?.has(m)??false;
  }
  const pulsoGrau=m=>m==='light'||m==='chisel'?0:strong.has(m)||m==='axe'||m==='rush'||m==='skill'?2:1;
  const pulsoTom=[1,1.08,.87,1.115,.957,1.03];
  const picoAr=[.031,.055,.092];
  const nivelAr=[.251,.334,.404];
  const nivelContato=[.502,.632,.776];
  const stereoPan=(x,center,width)=>clamp((x-center)/width,-.72,.72);


  const marcaForja=e=>e.forja===true&&!!signatures[e.id]&&
    !['super','team','link','assist','alt'].includes(e.move);
  const quiqueForja=e=>e.type==='wallBounce'||e.type==='groundBounce';
  const contatoForja=e=>marcaForja(e)&&e.damage>0&&
    (e.type==='hit'||e.type==='counter'||e.type==='punish');
  const pesoForja=e=>e.tier?({light:0,medium:1,heavy:2}[e.tier]??1):e.move==='light'?0:
    ['heavy','throw','anti','launcher','rush','skill'].includes(e.move)?2:1;


  function energiaQuique(e){
    const piso=e.type==='groundBounce';
    const vel=Math.abs(e.speed??(piso?20:14));
    return .66+.34*clamp(vel/(piso?21:15),0,1);
  }
  const pausaQuique=e=>clamp(e.stop||(e.type==='groundBounce'?3:6),1,12);
  const primeiroQuique=(fight,f)=>fight.events?.some(e=>
    e.type==='groundBounce'&&marcaForja(e)&&fight.active(1-e.side)===f);

  class Sound {
    constructor(){
      this.scene='menu';
      this.urgent=false;
      this.center=1000;
      this.width=810;
      this.roundRobin={};
      this.random=random(12963);
      this.history=new WeakMap();
      this.traps=new WeakSet();
      this.duckEnd=0;
      this.lastBurst=-1;
      this.lastError=-1;
    }
    get preparing(){return !!this.lib?.pending}
    unlock(){
      const Audio=globalThis.AudioContext || globalThis.webkitAudioContext;
      if(!Audio)return;
      if(!this.ctx){
        this.connect(new Audio({latencyHint:'interactive'}));
        this.lib.prepare(Object.keys(effectsHD).filter(name=>!V.SomY?.[name]));
        this.timer=setInterval(()=>this.score(),33);
      }
      if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')this.ctx.resume().catch(()=>{});
    }
    connect(ctx){
      this.ctx=ctx;
      this.lib=new Library(ctx);
      this.lastPage=null;
      const send=(dest,level=1)=>{
        const g=ctx.createGain();
        g.gain.value=level;
        g.connect(dest);
        return g;
      };
      const hp=ctx.createBiquadFilter();
      hp.type='highpass'; hp.frequency.value=27; hp.Q.value=.46;
      const master=ctx.createDynamicsCompressor();
      master.threshold.value=-9; master.knee.value=5; master.ratio.value=5.1;
      master.attack.value=.002; master.release.value=.145;
      const ceiling=ctx.createWaveShaper();
      ceiling.curve=Float32Array.from({length:4097},(_,i)=>{
        const x=i/2048-1, a=Math.abs(x);
        return a<.68?x:Math.sign(x)*(.68+.278*Math.tanh((a-.68)/.278));
      });
      hp.connect(master); master.connect(ceiling); ceiling.connect(ctx.destination);
      this.voice=send(hp);
      this.speechGate=send(hp);
      this.sfx=send(this.speechGate);
      this.music=send(hp);
      const chamber=room(ctx,.87,98531);
      chamber.connect(hp);
      this.speechGate.connect(send(chamber,.16));
      this.voice.connect(send(chamber,.04));
      this.music.connect(send(chamber,.19));
      this.backing=send(this.music);
      this.underscore=send(this.backing);
      this.update(true);
    }
    update(immediate=false) {
      if(!this.ctx)return;
      const p=V.prefs, now=this.ctx.currentTime;
      if(this.themeSource&&(p.mute||document.hidden||!p.music))this.releaseBand(now,true);
      for(const key of ['music','sfx','voice']) {
        const target=p.mute||document.hidden?0:clamp((p[key]??65)/100,0,1);
        if(immediate)this[key].gain.value=target;
        else this[key].gain.setTargetAtTime(target,now,.015);
      }
    }
    dialogue(seconds=0,amount=1) {
      if(!this.speechGate)return;
      const now=this.ctx.currentTime,level=this.speechGate.gain;
      if(level.cancelAndHoldAtTime)level.cancelAndHoldAtTime(now);
      else {const at=level.value;level.cancelScheduledValues(now);level.setValueAtTime(at,now);}
      level.setTargetAtTime(amount,now,.012);
      if(seconds>0)level.setTargetAtTime(1,now+seconds,.098);
    }
    duck(seconds=.6,amount=.35) {
      if(!this.ctx)return;
      const now=this.ctx.currentTime;
      if(this.duckEnd<=now)this.duckAmount=1;
      this.duckEnd=Math.max(this.duckEnd,now+seconds);
      this.duckAmount=Math.min(this.duckAmount,amount);
      const g=this.underscore.gain;
      if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);
      else { const previous=g.value; g.cancelScheduledValues(now); g.setValueAtTime(previous,now); }
      g.setTargetAtTime(this.duckAmount,now,.016);
      g.setTargetAtTime(1,this.duckEnd,.114);
    }
    // Uma fonte por disparo, com rampa de soltura inclusive nas notas cortadas.
    play(buffer,bus,at,volume,rate=1,pan=0,duration=Infinity,release=.018,endPan=pan,offset=0){
      const a=this.ctx;
      const src=a.createBufferSource(), g=a.createGain();
      const length=Math.min((buffer.duration-offset)/rate,duration);
      if(!isFinite(length)||length<=0||volume<=0)return;
      src.buffer=buffer;
      src.playbackRate.value=rate;
      g.gain.value=volume;
      const end=at+length;
      g.gain.setValueAtTime(volume,end-Math.min(length*.49,release));
      g.gain.linearRampToValueAtTime(0,end);
      src.connect(g);
      if((pan||endPan)&&a.createStereoPanner) {
        const p=a.createStereoPanner();
        p.pan.setValueAtTime(clamp(pan,-1,1),at);
        if(pan!==endPan)p.pan.linearRampToValueAtTime(clamp(endPan,-1,1),at+length*.68);
        g.connect(p); p.connect(bus);
      } else g.connect(bus);
      if(offset>0){
        g.gain.setValueAtTime(0,at);
        g.gain.linearRampToValueAtTime(volume,at+Math.min(.012,length*.30));
        src.start(at,offset);
      }else src.start(at);
      src.stop(end+.003);
      return src;
    }
    variation(name){
      const count=effectsHD[name]?.length??1;
      if(count<2)return 0;
      const n=this.roundRobin[name]||0;
      this.roundRobin[name]=(n+1)%count;
      return n;
    }
    // Decodificar uma vez por contexto. Uma leitura tardia só preenche
    // o cache e nunca põe uma música antiga para tocar sobre outra cena.
    async loadTheme(name,cache){
      try{
        const encoded=V.trilhasHD?.[name];
        if(!encoded){cache[name]=false;return}
        const data=audioBytes(encoded);
        const clip=await this.ctx.decodeAudioData(data.buffer);
        cache[name]=clip.duration>0?clip:false;
      }catch{cache[name]=false}
    }
    theme(a,now){
      if(!V.trilhasHD)return false;
      if(!this.themes){
        const cache=this.themes={};
        this.loadTheme('menu',cache);
        this.loadTheme('select',cache);
        this.loadTheme('battle',cache);
      }
      const clip=this.themes[this.scene];
      if(clip===false)return false; // Compatibilidade com navegador sem decodificador.
      if(!clip||this.themeSource)return true;
      const src=a.createBufferSource(),band=this.band;
      const offset=this.themeResume?.scene===this.scene?this.themeResume.offset:0;
      this.themeResume=null;
      src.buffer=clip;src.loop=true;
      src.loopStart=0;
      src.loopEnd=clip.duration;
      src.connect(band);
      src.onended=()=>{src.disconnect();band.disconnect()};
      band.gain.setValueAtTime(0,now);
      band.gain.linearRampToValueAtTime(this.scene==='battle'?.56:.68,now+.19);
      this.transport={offset,time:now,rate:1,end:1,ramp:0};
      this.themeSource=src;
      src.start(now,offset);
      return true;
    }
    position(now){
      // Integra o aumento de andamento para retomar no mesmo tempo do compasso.
      const p=this.transport;
      if(!p)return 0;
      const dt=Math.max(0,now-p.time),span=Math.min(dt,p.ramp);
      const slope=p.ramp?(p.end-p.rate)/p.ramp:0;
      return p.offset+p.rate*span+slope*span*span/2+(dt-span)*p.end;
    }
    releaseBand(now,pause=false){
      const gain=this.band.gain,src=this.themeSource;
      const fade=pause?.03:this.scene==='battle'?.135:.22;
      // Fixar o ponto de partida evita que a rampa retroaja à última
      // mudança de volume, às vezes vários compassos antes da transição.
      const level=gain.value;
      if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
      else gain.cancelScheduledValues(now);
      gain.setValueAtTime(level,now);
      gain.linearRampToValueAtTime(0,now+fade);
      if(src){
        if(pause)this.themeResume={scene:this.track,offset:this.position(now)%src.buffer.duration};
        src.stop(now+fade+.005);
        this.themeSource=null;
      }
      else this.band.disconnect();
      this.band=null;this.track=null;
    }
    score() {
      const a=this.ctx;
      if(!a||a.state==='closed')return;
      const game=V.game,preview=game?.page==='studio'?game.studio?.id:null;
      if(game&&game.sound===this&&(this.lastPage!==game.page||this.lastPreview!==preview)){
        this.lastPage=game.page;
        this.lastPreview=preview;
        if(game.page==='home')this.lib.selection([]);
        else if(preview!=null)this.lib.selection([preview]);
        else if(game.picks&&(game.page==='ready'||this.scene==='battle'))this.lib.selection(game.picks.flat());
      }
      const now=a.currentTime;
      if(this.track&&this.track!==this.scene)this.releaseBand(now);
      if(this.themeResume&&this.themeResume.scene!==this.scene)this.themeResume=null;
      if(a.state!=='running'||document.hidden||V.prefs.mute||!V.prefs.music)return;
      const battle=this.scene==='battle';
      if(this.track!==this.scene){
        this.band=a.createGain();
        this.band.gain.value=0;
        this.band.connect(this.underscore);
        this.track=this.scene;
        this.mood=null;
      }
      const paused=battle&&['pause','options','moves','controls'].includes(V.game?.page);
      this.theme(a,now);
      const src=this.themeSource;
      if(!src||!battle)return;
      if(paused!==this.mood){
        if(this.mood!==null||paused){
          const g=this.band.gain;
          g.cancelScheduledValues(now);
          g.setTargetAtTime(paused?.206:.56,now,.075);
        }
        this.mood=paused;
      }
      const target=this.urgent?154/146:1;
      if(this.transport.end!==target){
        const offset=this.position(now),rate=src.playbackRate.value;
        this.transport={offset,rate,end:target,time:now,ramp:.36};
        src.playbackRate.cancelScheduledValues(now);
        src.playbackRate.setValueAtTime(rate,now);
        src.playbackRate.linearRampToValueAtTime(target,now+.36);
      }
    }
    fx(name,vol,rate=1,pan=0,delay=0,to=pan,spread=.027) {
      if(!this.ctx||V.prefs.mute||!V.prefs.sfx||document.hidden)return;
      const now=this.ctx.currentTime;
      // Limita a soma dos sons disparados no mesmo bloco, inclusive depois de uma pausa do navegador.
      if(now-this.lastBurst>.006){this.lastBurst=now;this.burst=0;}
      if(++this.burst>64)return;
      const clip=this.lib.effect(name,this.variation(name));
      this.play(clip,this.sfx,now+delay,vol,rate*(1+this.random()*spread),pan,Infinity,.01,to);
    }
    // A trilha da cena usa o volume musical e o mesmo espaço acústico
    // da arena. A faixa de combate segue em andamento, atenuada à parte.
    stopFilm(){
      if(!this.film)return;
      const now=this.ctx.currentTime;
      for(const bus of Object.values(this.film))bus.gain.setTargetAtTime(0,now,.008);
      this.backing.gain.setTargetAtTime(1,now,.092);
      this.film=null;
    }
    ui(type){
      if(!this.ctx||V.prefs.mute||!V.prefs.sfx||document.hidden)return;
      const ring=(n,level,delay=0,pan=0)=>this.fx('bell',level,semis(n-81),pan,delay,pan,0);
      switch(type) {
        case 'move': this.fx('tap',.206,1.31); break;
        case 'ok':
          this.fx('tap',.31,.91);
          ring(76,.166,0,-.18);ring(81,.155,.057,.14);break;
        case 'back':
          this.fx('tap',.25,.765);
          ring(74,.16); ring(69,.132,.053,-.17);break;
        case 'error':
          if(this.ctx.currentTime-this.lastError<.15)break;
          this.lastError=this.ctx.currentTime;
          this.fx('fault',.331);this.fx('tap',.209,.74);break;
        case 'ready':
          this.fx('rise',.35,1,-.43,0,.47);
          this.fx('gate',.331,1,0,.219);
          this.fx('drum',.46,.91,0,.251);
          this.duck(.53,.665);
          break;
        case 'win':case 'lose': {
          const won=type==='win', melody=won?[62,69,74,77,81,86]:[69,65,62,57];
          this.fx('drum',.49,won?1:.79);
          this.fx(won?'chime':'gate',won?.21:.31,won?.73:.65,.18,.081);
          melody.forEach((n,i)=>{
            const [buf,rate]=this.lib.sample('keys',n);
            this.play(buf,this.sfx,this.ctx.currentTime+.039+i*(won?.087:.159),.268,rate,(i-2)*.093,1.16,.23);
          });
          this.duck(.81,.45);
          break;
        }
        default:this.fx('tap',.235);
      }
    }
    event(e) {
      if(e.move==='estopim' && V.EstSom?.event(this,e))return;
      if(!this.ctx||V.prefs.mute||!V.prefs.sfx||document.hidden)return;
      const id=e.id??0, k=characterPitch[id]||1;
      const pan=stereoPan(e.x??this.center,this.center,this.width);
      const fight=V.game?.page==='studio'?null:V.game?.fight;
      const actor=fight?.assists?.find(a=>a.side===e.side&&a.id===id)??(e.side===0||e.side===1?fight?.active?.(e.side):null);
      const dir=e.dir??actor?.dir??(e.side?-1:1);
      const weight=[1,1.09,.85,1.115,.956,1.05][id]||1;

      // Conserva os timbres de cada golpe. A altura, o ataque e a cauda
      // respondem à massa do movimento confirmado e ao tempo de contato.
      const contato=contatoForja(e),grau=contato?pesoForja(e):0;
      const altura=contato?[1.128,.984,.899][grau]*(e.last?.94:e.air?1.05:1):1;
      const ganho=contato?[1.05,1,.927][grau]:1;
      const f=(name,vol,rate=1,delay=0,span=0)=>this.fx(name,vol*ganho,rate*altura,pan,delay,pan+dir*span);

      if(e.move==='grab'){
        switch(e.type){
          case 'catch':f('guard',.29,.82);f('snap',.31,.91,.018);return;
          case 'lift':f('rise',.28,.71);f('throwBody',.22,.78,.08);return;
          case 'crush':
            // Três estalos irregulares sob o esforço da manopla.
            this.duck(.87,.24);f('sub',.38,.83);f('snap',.51,.7);
            f('snap',.44,1.32,.043);f('breakFx',.24,.84,.056);
            f('snap',.35,.93,.104);f('throwBody',.37,.68,.021);return;
          case 'toss':f('air',.34,.72,0,.52);f('gale',.19,1.27,.032,.54);return;
          case 'hit':case 'counter':case 'punish':
            f('floorHit',.44,.91);f('fallBody',.41,id===2?.69:.88,.008);
            f('stone',.19,.86,.04,.21);f('sub',.29,1.04);return;
        }
      }
      if(e.move==='titan')V.Epicentro.sound(this,e,f,pan);
      if(marcaForja(e)&&quiqueForja(e)){
        // Um ataque curto no contato e uma cauda que acompanha o retorno.
        // O som de aterrissagem normal volta a valer na queda definitiva.
        const k=energiaQuique(e),saida=pausaQuique(e)/60;
        if(e.type==='groundBounce'){
          f('floorHit',.38*k,.94);
          f('fallBody',.295*k,.87);
          f('sub',.246*k,1.28,.006);
          f('stone',.175*k,1.33,.014,.078);
          f('slide',.142*k,.94,saida,.14);
        }else{
          f('wallHit',.39*k,1.018);
          f(signatures[id],.177*k,1.01,.009,-.21);
          f('slam',.244*k,1.025);
          f('stone',.254*k,1.08,.007,-.09);
          f('clang',.136*k,.74,.014,-.14);
          f('air',.151*k,1.22,saida,-.29);
        }
        return;
      }
      if(e.type==='step'&&id!==0){
        f(tails[id],.189,k,0,.32);
        f(signatures[id],.106,k*1.14,.012,.27);
        f('air',.108,k*1.18,.021,.48);
        return;
      }
      if(e.type==='step'&&id===0){
        f('cinder',.188,1.23,0,.32);
        f('air',.123,1.27,.018,.46);
        return;
      }
      const m=e.move, big=charged.has(m), heavy=strong.has(m)||m==='axe';
      const gesto=actor?.move?.id===m?actor.move:V.moves[id]?.[m];
      const noAr=e.air??gesto?.air??false;
      const perna=gesto?.labStrike?gesto.labStrike[0]==='K':usaPerna(id,m,noAr);
      const nivel=pulsoGrau(m),familia=(perna?'K':'P')+nivel;
      const tom=pulsoTom[id]||1;
      const tone=colors[id]||'fire';
      const cloth=costume(id),fire=id===0;
      const accent=tails[id],signature=signatures[id];
      const release=()=>{
        f('sub',.397,fire?.932:1.21);
        f(signature,.324,1,0,-.25);
        f(fire?'furnace':id===3?'vortex':tone,.383,1.92,.008,.69);
        f(accent,.193,fire?.86:1.25,.082,-.47);
        this.duck(.528,.423);
      };
      switch(e.type) {
        case 'activation':
          f('gate',.36,.84);f('bell',.17,.68,.022);f('sub',.33,.86);
          this.duck(.32,.5);break;
        case 'swing':{
          // Mesmo no vazio há roupa e deslocamento de ar. A passagem atinge
          // o pico pouco antes da janela ativa, inclusive nos ataques aéreos.
          const lift=m==='launcher'||m==='anti';
          const speed=tom*(lift?1.17:noAr?1.09:m==='low'?.93:1);
          const delay=clamp(((gesto?.startup||6)-1.5)/60-picoAr[nivel]/speed,0,.115);
          f(cloth||'fabric',nivel?.131:.089,speed,0,-.15);
          if(m==='throw'){
            f('hook',.234,1.24*speed,.004,.19);
            f('slide',.152,k);break;
          }
          f('plW'+familia,nivelAr[nivel],speed,delay,perna?.41:nivel?.31:.18);
          f(!nivel?'whip':heavy?'gale':'air',nivel?.13:.10,speed,delay*.72,.22);
          if(noAr)f('plAir',.215,speed,0,.48);
          else if(heavy)f(accent,.096,lift?1.16:.93,delay+.027,.42);
          break;
        }
        case 'hit': case 'counter': case 'punish': {
          // A Convergência mantém os dois sons no instante de contato na arena.
          if(m==='team'){
            if(!(e.damage>0))break;
            const boosted=id===5&&e.convergence?.boost,mirror=id===4&&e.convergence?.evaded;
            // No jogo sem cortes, toda a resolução sonora cabe no contato.
            this.fx('y'+id+'_toque',.69,1,pan*.72,0,pan*.56+dir*.08,0);
            this.fx('y'+id+'_apice',boosted?1.12:1.04,1,pan*.46,.016,pan*.40+dir*.095,0);
            if(mirror)f('counterFx',.19,.97,.023,-.45);
            if(boosted)f('coil',.17,.85,.027,-.3);
            this.duck(.69,.36);
            break;
          }
          // O ataque sozinho nunca dispara impacto, explosão ou queda.
          if(!(e.damage>0))break;
          const poder=techniques.has(m),queda=m==='throw',sobe=m==='launcher'||m==='anti';
          const forca=clamp(Math.sqrt(e.damage/(gesto?.damage||94)),.793,1.12);
          const saida=clamp((e.stop||gesto?.stop||5)/60,.045,.167);
          if(big){
            // As três camadas narrativas (ativação, corpo e rastro) não
            // competem com a primeira sílaba da fala. A carga é independente.
            if(m==='super'&&V.game?.page!=='studio')f('cast'+id,.354,1,0,.29);
            f('plSuper'+id,.829,1,0,.16);
            f(perna?'kick':'punchHeavy',.362,tom,0,.079);
            f('snap',.154,.83,.002,.138);
            f(blasts[id],.343,.94,saida*.53,.51);
            f(signature,.185,.88,saida,-.32);
          }else if(queda){
            f('grip',.49,tom,0,.09);
            f('throwBody',.433,tom,.011,.12);
            f('fallBody',.231,tom,.022,.14);
            f('slide',.182,.786,saida,.31);
          }else{
            // O impacto físico é uma única amostra pré-misturada. A tomada
            // de apoio varia por zona sem mudar o instante do golpe.
            // O calcanhar pesado também recebe a pancada grave de corpo.
            const apoio=m==='heavy'?'slam':perna?'boot':!nivel?'fist':nivel===2?'slam':'rib';
            const zona=e.zone==='high'?1.13:e.zone==='low'?.87:1;
            const cheio=poder?(e.projectile?.291:.508):1;
            f('pl'+familia,nivelContato[nivel]*forca*cheio,tom,0,.055);
            f(apoio,(poder?.115:.256)*forca,zona*tom,.002,.102);
            if(poder){
              if(m==='assist'||m==='alt'){
                f('plHit'+id,.443*forca,1,.001,.31);
                f(tone,.205,1,saida*.52,-.19);
              }else{
                // Cada impacto tem duas tomadas próprias. Seus acentos já
                // estão na gravação, sem novos disparos ou timers no jogo.
                const span=m==='rush'?.445:m==='skill'?.19:.272;
                f('plPower'+id+'_'+m,(e.projectile?.866:.815)*forca,1/altura,0,span);
              }
            }else{
              if(nivel||m==='chisel')f(signature,nivel===2?.168:.104,tom*1.07,.006,.125);
              if(noAr||sobe)f('plAir',sobe?.227:.141,tom*1.19,saida*.37,.33);
              if(sobe)f('riseHit',.244,tom,.006,.125);
              if(m==='low')f('slide',.135,.96,saida*.36,.26);
              if(m==='ruin'||m==='fallFinish')f('plHit'+id,.318,1.17,.013,.25);
            }
          }
          if(e.type==='counter'||e.type==='punish'){
            f('counterFx',e.type==='punish'?.26:.222,weight,.009,.235);
            if(e.type==='punish')f('clang',.284,.73,.008,-.112);
            f('pierce',e.type==='punish'?.235:.314,e.type==='punish'?.72:1,.024,-.21);
          }
          this.duck(big?.449:nivel===2?.204:.093,big?.388:poder?.578:nivel===2?.646:.818);
          break;
        }
        case 'guardBreak':
          f('breakFx',.52,.88,.012,.12);f('clang',.253,.63,.035,-.22);
          f('sub',.295,.91,.042,.055);this.duck(.54,.31);break;
        case 'reversal':
          f('sweep',.29,1.25);f(signatures[id],.26,1.21,.024,.29);break;
        case 'airTech':
          f('dodge',.26,1.17,0,-.27);f('plAir',.292,1.29,.04,.37);break;
        case 'pursuit':
          f('plAir',.325,tom,0,.47);f(signature,.123,1.24,.064,.22);break;
        case 'burst':
          f('breakFx',.31,1.22);f(blasts[id],.38,1.15,.02,.23);f('sub',.34,.99,.018);break;
        case 'perfect':case 'parry':
          f('plPerfect',.528,e.type==='parry'?.914:1,0,-.129);
          f('perfectFx',.262,e.type==='parry'?1.1:.937,0,.17);
          f('chime',.257,e.type==='parry'?.891:1,.023,.289);
          f('gate',.178,1.278,.047,-.27);
          this.duck(.256,.56);
          break;
        case 'block':{
          const altura=gesto?.level==='low'?.883:gesto?.level==='high'?1.112:1;
          f('plG'+nivel,.49+.071*nivel,altura,0,.061);
          f('guardFx',heavy?.239:.177,weight*(heavy?.91:1.1),.004,-.063);
          f('guard',heavy?.279:.217,heavy?.858:1.052,0,.079);
          f('slide',.135,1.03,.024,-.13);
          if(techniques.has(m)&&m!=='team')f(accent,.122,1.22,.033,-.172);
          break;
        }
        case 'special':{
          if(m==='titan'){
            f('stone',.34,.86);f('rise',.26,1.21,.016);f('edgeRock',.24,.93,.135,.34);
            break;
          }
          const chave=poderSom(e.id,m);
          if(chave){
            // O efeito acompanha a ação mesmo sem contato. A percussão depende do evento de acerto original.
            const alcance=m==='rush'?.64:m==='skill'?.13:.29;
            f(cloth||'fabric',.108,m==='rush'?1.14:.98,0,-.11);
            f(tone,.072,m==='skill'?.91:1.08,.012,alcance*.64);
            const pulso=m==='rush'?1.28:m==='skill'?.882:1.07;
            f('plCast'+id,m==='rush'?.122:.092,pulso,0,alcance*.42);
            this.fx(chave,m==='skill'?.604:m==='rush'?.587:.561,1,pan,0,pan+dir*alcance,.012);
            this.duck(.16,.745);
            break;
          }
          const lift=m==='rush'?1.231:m==='skill'?.849:1;
          if(cloth){
            f(cloth,.155,lift,0,-.17);
            f(accent,.217,lift,.032,m==='rush'?.61:.27);
          }
          f(tone,.357,lift,.004,m==='rush'?.52:.18);
          f(m==='skill'?'gale':'air',.199,lift*k,.014,.22);
          break;
        }
        case 'assist':{
          const ref=m==='alt'?(id===5?'rush':'skill'):(id===1||id===5?'special':'rush');
          const key=poderSom(id,ref);
          const speed=clamp((V.moves[id][ref].startup/13)**.52,.86,1.23);
          const delay=Math.max(0,(13-V.moves[id][ref].startup/speed)/60);
          f('bell',.122,1.13);
          if(key)f(key,.405,speed,delay,m==='alt'?.2:.45);
          f(tone,.124,m==='alt'?.816:1.132,.022,.34);
          break;
        }
        case 'tag':
          f('call',.348,weight,0,.59);
          f('whip',.19,k,0,-.283);
          f('gate',.215,1.36,.036,.288); f('bell',.12,1.34,.098);
          break;
        case 'team': {
          // A energia pode ser ouvida mesmo se o adversário escapar.
          this.fx('y'+id+'_carga',.99,1,pan,0,pan*.4+dir*.16,0);
          if(id===5&&e.convergence?.boost)f('coil',.17,1.3,.036,.45);
          this.duck(.58,.39);break;
        }
        case 'super': {
          if(m==='link'||V.game?.page==='studio')f('cast'+id,.359,1,0,.34);
          if(cloth&&m==='super'){
            if(V.game?.page==='studio')release();
            else {
              f(cloth,.115,.92,0,.18);
              f('plCast'+id,.378,.86,0,-.153);
              f(fire?'air':'gale',.233,k,.01,.25);
              this.duck(.213,.67);
            }
            break;
          }
          f('sub',.434,1);
          f('gate',.362,1.059,0,-.24);
          f('rise',.386,1.268,.025,.48);
          f(tone,.386,1,.084,.327);
          this.duck(.528,.423);
          break;
        }
        case 'evade':
          f('dodge',.284,weight,0,-.38);f('whip',.171,1.147,0,-.274);f('bell',.15,.765,.027);break;
        case 'ko':
          f('breakFx',.388,.932,.019,.26);f('thunder',.414,.829,.044,.236);
          f('sub',.376,.923,.081);
          f('gate',.285,.637,.148,-.31);
          this.duck(1.02,.328);
          break;
        case 'error': this.ui('error');break;
      }
    }
    motion(fight) {
      if(!this.ctx||!fight)return;
      const a=fight.active(0),b=fight.active(1);
      this.center=(a.x+b.x)/2;
      this.width=Math.max(594,Math.abs(a.x-b.x)*.83);
      for(const f of [a,b,...fight.assists]) {
        const last=this.history.get(f), p=stereoPan(f.x,this.center,this.width);
        const rate=characterPitch[f.id]||1, m=f.move?.id;
        const changed=!last||last.state!==f.state||last.t>f.t;
        const cloth=costume(f.id),fire=f.id===0;
        const body=cloth||'fabric',backwards=f.vx*f.dir<0;
        if(changed){
          if(['dash','jump','enter','guard','guardLow','exit'].includes(f.state)){
            this.fx(body,.117,rate,p,.005,p-f.dir*.21);
            if(cloth&&(f.state==='dash'||f.state==='enter'))
              this.fx(tails[f.id],.117,rate,p,.026,p+f.dir*.44);
          }
          if(f.state==='dash'){
            const d=Math.sign(f.vx)||f.dir;
            this.fx('dashFx',.31,rate*(backwards?.948:1.033),p,0,p+d*.45);
            if(backwards)this.fx('stepBack',.164,rate,p,.029);
            this.fx('slide',.127,rate,p);this.fx('air',.148,rate,p,.009,p+d*.39);
          }
          if(f.state==='jump'){
            this.fx('leap',last?.y?.145:.263,rate,p,0,p+Math.sign(f.vx)*.21);
            if(!last?.y)this.fx('sole',.131,rate,p);
            this.fx(last?.y?'whip':'air',.142,rate,p,0,p+Math.sign(f.vx)*.231);
          }
          if(f.state==='enter'||f.state==='exit'){
            const inwards=f.state==='enter';
            this.fx('dashFx',inwards?.212:.144,rate*1.165,p,.003,p+(inwards?1:-1)*f.dir*.4);
            this.fx('gale',.138,rate*1.172,p,0,p+f.dir*.317);
          }
          if(f.state==='crouch'||f.state==='guardLow')this.fx('duck',.156,rate,p);
          if(f.state==='fall'&&last?.state==='jump')this.fx('fabric',.079,rate*.914,p,.008);
          if(f.state==='knockdown')this.fx('drop',.21,rate*1.11,p,0,p-f.dir*.19);
          if(last?.state==='knockdown'&&f.state==='idle')this.fx('duck',.149,rate*1.17,p);
        }
        if(f.rupturaBrake===6 && !last?.braking)this.fx('slide',.243,.87,p,.005,p+f.dir*.23);
        const halfStride=(f.id===2||f.id===5)?80:112;
        if(f.rupturaRun && (!last?.running||Math.floor((last?.stride||0)/halfStride)!==Math.floor(f.stride/halfStride))){
          this.fx('step',f.id===2?.21:.179,(fire?1:rate)*(f.stride%(2*halfStride)<halfStride?.95:1.06),p);
          this.fx('sole',.085,.92,p,.006);
        }
        if(((last?.y>0&&f.y===0)||(changed&&f.state==='knockdown'))&&!f.lancamento&&!primeiroQuique(fight,f)){
          const hard=f.state==='knockdown'||f.state==='ko'||last?.state==='hit';
          this.fx(body,hard?.144:.096,rate*.82,p,.033,p+f.dir*.16);
          this.fx(hard?'fallBody':'land',hard?.476:.292,rate*(hard?.93:1),p);
          this.fx('sole',hard?.243:.128,rate*(hard?.784:1),p);
          this.fx(hard?'throwBody':'slide',hard?.267:.099,rate*.89,p,.009,p+f.dir*.124);
        }
        const step=f.passada;
        if(step?.foot && step!==last?.step && step.state===f.state && step.move){
          const back=step.back,first=step.foot===1;
          this.fx(back?'stepBack':'step',back?.123:.127,rate*(first?.944:1.063),p);
          this.fx('sole',.048,rate,p);
          this.fx(body,.054,first?.903:1.1,p,.018);
        }
        // A janela ativa também ocorre quando o adversário se esquiva.
        if(m!=='team'&&!poderSom(f.id,m)&&!(cloth&&m==='super')&&f.phase==='active'&&last?.phase!=='active'&&techniques.has(m)){
          const big=charged.has(m);
          this.fx(colors[f.id]||'fire',big?.341:.186,m==='skill'||m==='alt'?1.143:.916,p,.001,p+f.dir*.35);
          if(big)this.fx('gale',.332,.811,p,0,p+f.dir*.49);
          if(cloth&&big){
            this.fx(signatures[f.id],.263,fire?1.5:1.336,p,0,p+f.dir*.52);
            this.fx(tails[f.id],.213,fire?1.12:.96,p,.045,p-f.dir*.36);
          }
        }
        this.history.set(f,{state:f.state,t:f.t,y:f.y,phase:f.phase,braking:f.rupturaBrake,running:f.rupturaRun,stride:f.stride,step:f.passada});
      }
      for(const p of fight.projectiles){
        if(p.kind==='trap'&&p.delay===0&&!this.traps.has(p)){
          this.traps.add(p);
          const pos=stereoPan(p.x,this.center,this.width);
          this.fx('coil',.298,1,pos);this.fx('arc',.122,1.37,pos);
        }
      }
    }
  }
  V.Sound=Sound;
})();

