// Sol Azul da sala Prisma. Mesmas amostras, curvas e fontes posicionais.
// Compartilha o relógio, os canais e o limitador da edição Ignição.
(()=>{
'use strict';
const V=globalThis.V;
const pan=x=>Math.max(-.79,Math.min(.79,(x-1000)/785));
const charging=a=>a.move?.id==='sol'&&!a.spent;
const solar=p=>p.move?.id==='sol';
const own=new Set(['charge','swing','special','fireReady','launch','clash',
  'perfect','block','hit','counter','punish']);
function create(sound){
  const ac=sound.ctx,bank={},on=new Map(),charges=[null,null];
  let current=null,frame=0;
  // Decodificação assíncrona ao desbloquear o som, fora dos quadros da luta.
  const ready=Promise.all(Object.entries(V.somSol).map(async([name,data])=>{
    try{
      const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):
        Uint8Array.from(atob(data),s=>s.charCodeAt(0));
      bank[name]=await ac.decodeAudioData(bytes.buffer);
    }catch(error){console.warn('Sol Azul • áudio indisponível',name,error)}
  }));
  function off(key){
    const v=on.get(key);if(!v)return;
    on.delete(key);
    const t=ac.currentTime,g=v.g;
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
    else {const level=g.value;g.cancelScheduledValues(t);g.setValueAtTime(level,t)}
    g.linearRampToValueAtTime(0,t+.024);v.src.stop(t+.026);
  }
  function stop(){
    for(const key of on.keys())off(key);
    charges.fill(null);current=null;
  }
  function channel(key,src,x,volume,voice=false){
    off(key);
    const gain=ac.createGain(),p=ac.createStereoPanner();
    const v={src,x,volume,g:gain.gain,pan:p.pan,t:ac.currentTime};
    src.connect(gain);gain.connect(p);p.connect(voice?sound.voice:sound.sfx);
    v.pan.value=pan(x);on.set(key,v);
    src.onended=()=>{p.disconnect();if(on.get(key)===v)on.delete(key)};
    return v;
  }
  function follow(v,x,volume){
    if(!v)return;
    if(x!==v.x){v.pan.setTargetAtTime(pan(x),ac.currentTime,.026);v.x=x}
    if(volume!==v.volume){v.g.setTargetAtTime(volume,ac.currentTime,.025);v.volume=volume}
  }
  function play(name,key,x,volume,rate=1,loop=false,offset=0){
    if(!bank[name])return;
    if(loop&&on.has(key))return follow(on.get(key),x,volume);
    const src=ac.createBufferSource(),v=channel(key,src,x,volume,name==='chamado');
    src.buffer=bank[name];src.loop=loop;src.playbackRate.value=rate;
    const fade=loop?.03:offset?.012:0;
    v.g.setValueAtTime(fade?0:volume,v.t);
    if(fade)v.g.linearRampToValueAtTime(volume,v.t+fade);
    src.start(v.t,offset);
  }
  function call(e){
    if(!V.prefs.voice||!V.prefs.chatter)return;
    // Duas vozes em uníssono soam uma única vez entre os dois Kairos.
    const other=on.get('voz'+(1-e.side));
    if(other&&ac.currentTime-other.t<.085){
      follow(other,(e.x+other.x)*.5,1.04);return;
    }
    if(other)follow(other,other.x,.74);
    play('chamado','voz'+e.side,e.x,other?.8:1,e.side?1.022:1);
  }
  function clash(x){
    play('bloqueio','estalo',x,.42,1.22);
    play('impacto','choque',x,.87,.83);
    for(const n of [1,2]){
      const osc=ac.createOscillator(),v=channel('pressao'+n,osc,x,0),t=v.t;
      osc.frequency.setValueAtTime(126*n,t);
      osc.frequency.exponentialRampToValueAtTime(58*n,t+.078);
      osc.frequency.exponentialRampToValueAtTime(36*n,t+.62);
      v.g.setValueAtTime(0,t);v.g.linearRampToValueAtTime(n===1?.23:.074,t+.016);
      v.g.exponentialRampToValueAtTime(.0001,t+(n===1?1.08:.69));
      osc.start(t);osc.stop(t+1.1);
    }
  }
  function charge(a,i,level){
    const k='carga'+i,h='sustentacao'+i;
    if(!charging(a)){if(charges[i]){off(k);off(h);charges[i]=null}return}
    const m=a.move,rate=i?1.019:1;
    if(charges[i]?.move!==m){
      off(k);off(h);
      const elapsed=a.t/60;
      charges[i]={move:m,start:ac.currentTime-elapsed};
      if(elapsed<.69)play('carga',k,a.x,level,rate,false,elapsed*rate);
    }
    follow(on.get(k),a.x,level);
    if(ac.currentTime-charges[i].start>=.65||!on.has(k)){
      const release=a.t>=(m.release??69);
      play('sustentacao',h,a.x,level*(release?.46:.85),rate,true,i?.293:0);
    }
  }
  function paused(f){
    const g=V.game;
    return V.prefs.mute||document.hidden||f.inspector?.hold||
      (g?.sound===sound&&(g.page!=='play'||g.fight!==f||g.intro>0||g.cinema.impact||g.cinema.film));
  }
  function check(){
    // O relógio musical continua durante os menus e quando a luta está pausada.
    if(current&&(paused(current)||current.frame<frame))stop();
  }
  function tick(f){
    if(current&&(f!==current||f.frame<frame))stop();
    if(!current&&!charging(f.active(0))&&!charging(f.active(1))&&
       !f.projectiles.some(solar)&&!f.events.some(e=>e.move==='sol'))return;
    if(paused(f)){if(current)stop();return}
    current=f;frame=f.frame;
    const live=f.winner==null&&V.prefs.sfx;
    const duo=charging(f.active(0))&&charging(f.active(1));
    for(let i=0;i<2;i++){
      if(live)charge(f.active(i),i,duo?.74:1);
      else if(charges[i]){off('carga'+i);off('sustentacao'+i);charges[i]=null}
    }
    const shots=live?f.projectiles.filter(solar):[];
    for(const key of on.keys())if(typeof key==='object'&&!shots.includes(key))off(key);
    for(const p of shots)play('voo',p,p.x,shots.length>1?.6:.83,p.side?1.02:1,true,p.side?.37:0);
    const events=f.events.filter(e=>e.move==='sol');
    const collision=events.find(e=>e.type==='clash');
    const both=events.filter(e=>e.type==='launch').length>1;
    for(const e of events){
      if(e.type==='fireReady')call(e);
      if(!V.prefs.sfx)continue;
      const i=e.side,x=e.x,rate=i?1.027:1;
      switch(e.type){
        case 'launch':play('disparo','disparo'+i,x,collision?.36:both?.69:1,rate);break;
        case 'perfect':case 'block':play('bloqueio','bloqueio'+i,x,1,rate);break;
        case 'hit':case 'counter':case 'punish':play('impacto','impacto'+i,x,1,rate);break;
      }
    }
    if(collision&&V.prefs.sfx)clash(collision.x);
    if(!on.size&&!charges[0]&&!charges[1])current=null;
  }
  return {ready,stop,tick,check};
}
V.Sound=class extends V.Sound{
  connect(ctx){
    this.sol?.stop();super.connect(ctx);this.sol=create(this);
  }
  event(e){
    // Sons de defesa, disparo e impacto exclusivos. Preserve KO e quebra de guarda.
    if(e.move!=='sol'||!own.has(e.type))super.event(e);
  }
  motion(f){
    super.motion(f);if(f)this.sol?.tick(f);
  }
  score(){
    this.sol?.check();super.score();
  }
  update(immediate){
    super.update(immediate);this.sol?.check();
  }
};
})();
