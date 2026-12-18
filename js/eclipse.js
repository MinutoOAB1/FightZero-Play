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
 tier:0,total:0,late:0,stable:0,cool:0,up:240,trial:0,
 step(dt,world){
  if(!V.prefs.adaptive){
   if(this.tier)this.apply(0,world);
   return;
  }
  if(dt<=0||dt>250){this.total=this.late=this.stable=0;return}
  if(this.cool>0){this.cool--;return}
  this.total++;
  if(dt>24.8){this.late++;this.stable=0}
  else if(dt<19.2)this.stable++;
  if(this.late>=3&&this.tier<layers.length-1){
   if(this.trial>0)this.up=Math.min(this.up*2,1440);
   this.apply(this.tier+1,world);
  }else if(this.stable>=this.up&&this.tier){
   this.apply(this.tier-1,world);this.trial=90;
  }else if(this.total>=24){this.total=this.late=0}
  if(this.trial>0)this.trial--;
 },
 apply(i,world){
  const [w,screen]=layers[i];
  if(fx.ready&&!fx.failed&&view.width!==screen){
   try{fx.renderer.resize(1920,1080,screen/1920)}catch(e){fx.fail(e)}
  }
  battle.width=front.width=w;battle.height=front.height=w*9/16;
  world.setTransform(w/1600,0,0,w/1600,0,0);
  top.setTransform(w/1600,0,0,w/1600,0,0);
  this.tier=i;this.cool=8;this.stable=this.late=this.total=this.trial=0;
 },
 matrix(c){
  const m=c.getTransform(),r=1920/c.canvas.width;
  if(r!==1){m.a*=r;m.b*=r;m.c*=r;m.d*=r;m.e*=r;m.f*=r}
  return m;
 }
};
const show=(el,v)=>{if(el.hidden===v)el.hidden=!v};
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
   if(ids.includes(0)&&!this.sun&&!this.failed){
    await V.Sol.prepare();
    if(this.sun||this.failed){if(this.sun)V.Estopim?.warm(this,ids);return}
    const sun=new V.EclipseSol();
    sun.start(this.renderer);this.sun=sun;this.stage.addChild(sun.world);
    this.verify();
   }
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
view.addEventListener('webglcontextlost',e=>{e.preventDefault();fx.fail(Error('Contexto perdido'))});
})();
