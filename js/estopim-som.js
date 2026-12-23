// Os eventos continuam vindo da simulação. Não há trilha corrida ou timer paralelo.
(()=>{
 'use strict';
 const V=globalThis.V,streams=[new Set(),new Set()];
 let context;const decoded=new Map();
 function decode(ctx,key){
  if(context!==ctx){context=ctx;decoded.clear()}
  if(decoded.has(key))return decoded.get(key);
  const b64=V.EstBanco[key];
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),s=>s.charCodeAt(0));
  const pcm=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2);
  const b=ctx.createBuffer(2,pcm.length/2,48000);
  for(let i=0;i<2;i++){
   const out=b.getChannelData(i);
   for(let j=0;j<out.length;j++)out[j]=pcm[2*j+i]/32768;
  }
  decoded.set(key,b);
  return b;
 }
 function prepare(sound,ids){
  if(!sound?.ctx||!ids.includes(0))return;
  const keys=sound.sons34?['cry','orun','crash','skid']:Object.keys(V.EstBanco);
  for(const key of keys)decode(sound.ctx,key);
 }
 function clear(side){
  for(let i=0;i<2;i++)if(side===undefined||side===i){
   for(let s of streams[i])s.stop();
   streams[i].clear();
  }
 }
 function sync(g){
  for(let i=0;i<2;i++)if(streams[i].size&&!g.active(i).estopim){
   for(let src of streams[i])if(src.preparo){src.stop();streams[i].delete(src)}
  }
 }
 function event(sound,e,pan=0){
  const hit=e.type==='hit'||e.type==='counter'||e.type==='punish';
  const key=hit?'hit':e.type;
  if(!Object.hasOwn(V.EstBanco,key))return false;
  const a=sound.ctx,s=e.side;
  if(!a||V.prefs.mute||document.hidden)return true;
  const play=(k,voice=false)=>{
   const bus=voice?sound.voice:sound.sfx;
   if(!bus||!(voice?V.prefs.voice:V.prefs.sfx))return;
   const clip=decode(a,k);
   const src=sound.play(clip,bus,a.currentTime,voice?1.13:hit?.72:.92,1,e.dir<0?-.15:0);
   if(!src)return;
   src.preparo=['windup','activation','charge','cry','ignition'].includes(k);
   streams[s].add(src);src.onended=()=>streams[s].delete(src);
  };
  if(sound.sons34 && (hit||['windup','activation','charge','ignition'].includes(key))){
   if(V.prefs.sfx)sound.sons34.event(e,pan);
   if(hit&&e.targetId===2)play('orun',true);
   return true;
  }
  if(key==='activation'||hit)sound.duck(hit?.94:.83,.26);
  if(hit&&e.damage>0){
   const pan=e.dir<0?-.15:0;
   sound.fx('plHit0',.78,1.04,pan,0,pan,.02,.125);
   sound.fx('fzPoder',.66,.89,pan,.009,pan,.018,.252);
  }
  play(key,key==='cry');
  if(hit&&e.targetId===2)play('orun',true);
  return true;
 }
 V.EstSom={clear,sync,prepare,event};
})();
