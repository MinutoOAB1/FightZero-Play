// Um contexto gráfico para a luta. O HUD e a navegação conservam seus próprios planos.
(()=>{
'use strict';
const V=globalThis.V,P=globalThis.PIXI;
if(typeof document==='undefined')return;
const battle=document.getElementById('battle'),view=document.getElementById('eclipse'),front=document.getElementById('foreground');
if(!view||!front)return;
const top=front.getContext('2d');
top.scale(1.2,1.2);
// A arena pode produzir menos pixels quando falta tempo de quadro.
// O plano WebGL trabalha sempre no mesmo espaço de 1920x1080 e o HUD
// tem o próprio canvas. Nada aqui altera a duração ou o passo dos golpes.
const layers=[[1920,1920],[1600,1920],[1280,1600],[1120,1440],[960,1280]];
const speed={
 tier:0,total:0,late:0,stable:0,cool:0,up:600,trial:0,
 // Uma leitura muito longa pode vir da troca de aba ou decodificação.
 // Só reduzir resolução se houver vários atrasos na mesma janela.
 debt:new Float32Array(24),index:0,deficit:0,
 reset(){
  this.debt.fill(0);this.deficit=this.index=this.total=this.late=this.stable=0;
  this.cold=false;this.pendencia=0;this.folga=0;this.rajada=0;
 },
 submitted(start,misses){
  const cpu=performance.now()-start;
  const pico=cpu>22&&(fx.skin?.misses>misses||fx.hasSkill);
  this.rajada=pico?this.rajada+1:0;
  this.cold=pico&&this.rajada<=24;
  const gl=fx.gl;
  // Sondar só nos quadros próximos de uma possível mudança. A consulta
  // no próximo rAF usa timeout zero e não bloqueia o desenho atual.
  if(!this.fence&&fx.active&&gl?.fenceSync&&!this.cool&&
    ((this.late>=3&&this.tier<layers.length-1)||(this.tier&&this.stable>=this.up-1&&!this.trial)))
    this.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 },
 liberar(){
  if(!this.fence)return true;
  const gl=fx.gl,marca=this.fence;this.fence=null;
  if(!gl||gl.isContextLost())return false;
  const estado=gl.clientWaitSync(marca,0,0);
  const pronto=estado===gl.ALREADY_SIGNALED||estado===gl.CONDITION_SATISFIED;
  gl.deleteSync(marca);
  return pronto;
 },
 step(dt,world){
  const pronta=this.liberar();
  if(!V.prefs.adaptive){
   if(this.tier)this.apply(0,world);
   return;
  }
  if(dt<=0||dt>250){this.reset();return}
  if(this.cool>0){this.cool--;return}
  const prev=this.debt[this.index];
  // Descompressão pontual não mede o custo permanente da resolução.
  // Uma sequência de atrasos sem novos recortes continua contando.
  const excess=dt<18.4||this.cold?0:Math.min(16.67,dt-1000/60);
  this.debt[this.index]=excess;
  this.index=(this.index+1)%this.debt.length;
  this.deficit+=excess-prev;
  this.late+=Number(excess>0)-Number(prev>0);
  this.total=Math.min(this.total+1,this.debt.length);
  // Um atraso isolado não invalida vários segundos de fluidez. Debitar
  // meio segundo e exigir uma janela limpa antes de recuperar resolução.
  this.stable=dt<19.2?this.stable+1:Math.max(0,this.stable-30);
  const f=fx.fight;
  // Não mudar as superfícies no mesmo instante em que o efeito aparece,
  // nem recuperar um nível com base em um intervalo curto entre golpes.
  const ocupado=fx.hasSkill||!!(f&&(f.stop||f.superFreeze||f.grip||f.projectiles?.length||
    f.active(0).move||f.active(1).move));
  this.folga=ocupado||!pronta||this.cold?0:this.folga+1;
  if(this.late>=6&&this.deficit>86&&this.tier<layers.length-1){
   this.pendencia++;
   // Uma sobrecarga prolongada ainda precisa de alívio, inclusive quando
   // a GPU nunca termina o quadro anterior. Reduzir só um nível por vez.
   const critica=this.pendencia>=36&&this.late>=12;
   // A realocação do Canvas e do framebuffer WebGL pode custar vários
   // passos. Atrasos consecutivos continuam registrados durante o golpe,
   // mas a troca só acontece numa folga, mesmo em sobrecarga prolongada.
   if(!ocupado&&(critica||(this.folga>=3&&dt<20&&this.pendencia>=8))){
    if(this.trial>0)this.up=Math.min(this.up*2,1800);
    this.apply(this.tier+1,world);return;
   }
  }else this.pendencia=0;
  if(this.folga>=24&&this.stable>=this.up&&this.tier&&this.late===0&&this.trial===0){
   this.up=Math.max(600,Math.floor(this.up*.8));
   this.apply(this.tier-1,world);this.trial=900;return;
  }
  if(this.trial>0)this.trial--;
 },
 apply(i,world){
  const [w,screen]=layers[i];
  if(fx.ready&&!fx.failed&&view.width!==screen){
   try{fx.renderer.resize(1920,1080,screen/1920)}catch(e){fx.fail(e)}
  }
  if(battle.width!==w||front.width!==w){
   battle.width=front.width=w;battle.height=front.height=w*9/16;
  }
  world.setTransform(w/1600,0,0,w/1600,0,0);
  top.setTransform(w/1600,0,0,w/1600,0,0);
  this.tier=i;this.cool=90;this.trial=0;this.reset();
 },
 matrix(c){
  const m=c.getTransform(),r=1920/c.canvas.width;
  if(r!==1){m.a*=r;m.b*=r;m.c*=r;m.d*=r;m.e*=r;m.f*=r}
  return m;
 }
};
const show=(el,v)=>{if(fx.preparando)v=false;if(el.hidden===v)el.hidden=!v};
const skin=V.EclipseCorpo;
const fx=V.Eclipse={
 speed,
 ready:false,active:false,failed:false,bodies:false,contact:skin.contact,
 settings(filter,g){
  view.style.filter=front.style.filter=filter;
  if(!V.prefs.eclipse)this.hide();
  else if(g.fight&&g.picks)this.load(g.picks.flat());
 },
 hide(){
  this.active=this.bodies=false;show(view,false);show(front,false);
 },
 fail(err){
  if(this.failed)return;
  this.failed=true;this.ready=false;this.hide();
  console.warn('Eclipse • modo de compatibilidade',err?.message||err);
  V.game?.notice?.('WebGL 2 indisponível. Canvas 2D ativo.');
 },
 async load(ids){
  if(ids.includes(0))await V.Estopim?.prepare(ids);
  if(!V.prefs.eclipse||this.failed)return;
  try{
   await (this.init||=this.setup());
   V.Estopim?.warm(this,ids);
  }catch(e){this.fail(e)}
 },
 verify(){
  if(this.gl.isContextLost()||this.gl.getError()!==this.gl.NO_ERROR)throw Error('O dispositivo interrompeu a renderização WebGL 2');
 },
 async setup(){
  const gl=view.getContext('webgl2',{alpha:true,premultipliedAlpha:true,powerPreference:'high-performance',antialias:false});
  if(!gl||!(gl instanceof WebGL2RenderingContext)||!P)throw Error('WebGL 2');
  this.gl=gl;
  this.renderer=new P.WebGLRenderer();
  await this.renderer.init({canvas:view,context:gl,preferWebGLVersion:2,width:1920,height:1080,resolution:1,antialias:false,backgroundAlpha:0,autoDensity:false,clearBeforeRender:true});
  this.stage=new P.Container();
  this.people=new P.Container();this.plane=new P.Container();this.transform=new P.Matrix();
  this.skin=new skin.Body(this.people,this.renderer);
  this.skin.warm();
  this.stage.addChild(this.people,this.plane);
  this.skills=new V.EclipsePoderes(this.plane,this.renderer);
  this.skills.warm();this.render();this.skills.clear();this.render();this.verify();
  this.ready=true;
 },
 render(){this.renderer.render({container:this.stage,clear:true})},
 begin(c,arena,fight,amount,flash){
  this.arena=arena;this.fight=fight;this.fx=amount;this.flash=flash;
  V.Estopim?.clear();
  if(!this.ready||!V.prefs.eclipse||!amount||c.canvas!==battle){this.hide();return}
  this.active=true;this.bodies=V.Prisma.ligada();
  this.skin.begin();this.sun?.begin();
  this.hasSkill=false;
 },
 mark(f){return this.fx&&skin.mark(this.arena,f)},
 prepared(actors,layers){
  if(!layers)return;
  // Nas apresentações e nos closes da carga preserva-se o recorte original de alta resolução.
  if(!layers[0].active||!layers[1].active)this.bodies=false;
  if(!this.bodies){
   for(const f of actors){
    const m=this.mark(f),layer=layers[f.side];
    if(m&&layer.active)skin.fallback(layer.body,m,this.fx,this.flash);
   }
  }
  if(!this.active)return;
  show(front,this.bodies);
  if(this.bodies)top.clearRect(0,0,1600,900);
 },
 world(c,actors,rim){
  if(!this.active)return;
  const m=speed.matrix(c);
  this.transform.set(m.a,m.b,m.c,m.d,m.e,m.f);
  this.plane.setFromMatrix(this.transform);
  this.hasSkill=this.skills.draw(this.arena,this.fight,actors,this.fx,this.flash,m);
 },
 actor(c,f,b,light){
  if(!this.bodies)return false;
  this.skin.draw(c,f,b,light,this.arena,this.fx,this.flash);
  return true;
 },
 foreground(c){
  if(!this.bodies)return c;
  const camera=c.getTransform();c.restore();
  const ambient=c.getTransform();c.restore();
  top.save();top.setTransform(ambient);top.save();top.setTransform(camera);
  return top;
 },
 solar(c,g,scene){
  if(!this.active||!this.sun)return false;
  this.sun.paint(c,g,scene);return true;
 },
 finish(){
  if(!this.active)return;
  this.sun?.end();
  const draw=this.bodies||this.hasSkill||this.sun?.dirty===true;
  show(view,draw);
  if(draw)this.render();
 }
};
view.addEventListener('webglcontextlost',e=>{
 e.preventDefault();
 speed.fence=null;speed.reset();
 if(V.game)V.game.redraw=true;
 fx.recoverable=fx.ready&&!fx.failed;
 fx.fail(Error('Contexto perdido'));
});
view.addEventListener('webglcontextrestored',()=>{
 if(!fx.recoverable)return;
 // O Pixi restaura seus programas e texturas no mesmo evento. Só retomar
 // no próximo quadro, sem recriar a luta nem disparar outro loop.
 fx.recoverable=false;
 requestAnimationFrame(()=>{
  if(fx.gl.isContextLost())return;
  try{
   fx.verify();
   fx.failed=false;fx.ready=true;
   if(V.game)V.game.redraw=true;
   if(V.prefs.eclipse&&V.game?.fight)fx.load(V.game.picks.flat());
  }catch{ /* Canvas permanece ativo se o dispositivo ainda não estiver pronto. */ }
 });
});
})();
