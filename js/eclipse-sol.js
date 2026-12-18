// Véspera Lab — apenas o plano frontal da habilidade do Kairo.
// Um relógio (a luta), uma cena Pixi e uma reserva comum aos dois disparos.
(()=>{
'use strict';
const V=globalThis.V,P=globalThis.PIXI,{min,max,abs,floor,PI,sin,cos,pow}=Math,T=PI*2;
const fract=v=>v-floor(v),sat=v=>min(1,max(0,v)),ease=v=>(v=sat(v),v*v*(3-2*v)),out=v=>1-(1-sat(v))**3;
const seed=Float32Array.from({length:2048},(_,k)=>fract(sin(k*91.30+8)*43758.5453));
const rand=i=>seed[i&2047];

const metrics={particles:0,animated:0,meshes:0,draws:0};
const resources=new Set();
function texture(im){
 const t=P.Texture.from(im,true);
 t.source.scaleMode='linear';resources.add(t.source);return t;
}
function cells(im,nx,ny){
 const source=texture(im).source,w=im.width/nx,h=im.height/ny;
 return Array.from({length:nx*ny},(_,i)=>new P.Texture({source,frame:new P.Rectangle(i%nx*w,floor(i/nx)*h,w,h)}));
}
// Os materiais auxiliares são desenhados uma vez. A luta não recria bitmaps.
function art(w,h,fn){
 const im=document.createElement('canvas');im.width=w;im.height=h;
 const c=im.getContext('2d');c.translate(w/2,h/2);fn(c);return texture(im);
}
function materials(){
 const shard=art(128,24,c=>{
   const g=c.createLinearGradient(-62,0,62,0);
   [[0,0],[.5,.48],[.78,1],[1,.99]].forEach(([s,a])=>g.addColorStop(s,'rgba(255,255,255,'+a+')'));
   c.fillStyle=g;c.beginPath();c.moveTo(-63,0);c.lineTo(35,-10);c.lineTo(63,0);c.lineTo(31,10);c.closePath();c.fill();
 });
 const arc=art(768,768,c=>{
   for(let i=0;i<9;i++){
    const start=i*2.399,k=312+(i%4)*14,len=i<2?1.91:i%2?.86:.43,w=i<2?9:i%3===0?5:2.7;
    c.beginPath();
    for(let side of [1,-1])for(let j=0;j<=72;j++){
     const q=side>0?j/72:1-j/72,a=start+q*len,r=k+side*w*(.12+.88*sin(PI*q)**.72)*(1.4-q)+q*15;
     c.lineTo(cos(a)*r,sin(a)*r);
    }
    c.closePath();c.fillStyle=i===5?'#ffd786':i%2?'#5cdfff':'#ddffff';c.fill();
   }
 });
 return {arc,shard};
}
// Coordenadas do plano de combate já projetadas pela câmera da Integral.
const vertex=`
 precision highp float;
 attribute vec2 aPosition;
 uniform vec4 uFrame;
 uniform vec4 uAxis;
 varying vec2 v;
 void main(){
  v=aPosition*2.-1.;
  vec2 px=uFrame.xy+uAxis.xy*v.x+uAxis.zw*v.y;
  gl_Position=vec4(px.x/960.-1.,1.-px.y/540.,0.,1.);
 }`;
const fragment=`
 precision highp float;
 uniform sampler2D uTexture;
 uniform vec4 uFrame;
 uniform vec4 uClip;
 uniform vec4 uColor;
 varying vec2 v;
 void main(){
  float r=length(v);
  if(r>1.)discard;
  float t=uFrame.z;
  vec2 n=v/max(.00001,r);
  vec2 tangent=vec2(-n.y,n.x);
  vec2 z=vec2(n.x*n.x-n.y*n.y,2.*n.x*n.y);
  vec2 q=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y);
  float wake=sin(q.x*4.5+z.y*3.-t*.8)+sin(n.x*8.+n.y*6.+t*.47)*.55;
  if(uColor.w<.5){
   // Refração limitada à textura da esfera, sem copiar o fundo da arena.
   float phase=t*.54+8.*r+q.y*2.;
   vec2 uv=.5+v*.455+tangent*(wake*.022)+n*.033*sin(phase);
   vec4 ice=texture2D(uTexture,uClip.xy+clamp(uv,.002,.998)*uClip.zw);
   float d=abs(r-.641-wake*.035);
   float rim=(1.-smoothstep(.008,.030,d))*(.55+.45*sin(phase+q.x));
   float line=1.-smoothstep(.00,.024,abs(r-.76+.065*sin(phase)));
   float fog=1.-smoothstep(.32,.96,r);
   vec3 color=ice.rgb*vec3(.25,.57,.99)*fog+vec3(.20,.91,1.)*rim+vec3(.17,.41,1.)*line*.66;
   gl_FragColor=vec4(color,min(1.,ice.a*fog*.59+rim+line*.5))*uFrame.w;
  }else{
   // Onda de choque com bordas quebradas. O centro continua transparente.
   float edge=r-.83-.016*wake;
   float falloff=1.-smoothstep(.0,.14,abs(edge));
   float arc=1.-smoothstep(.0,.012+.018*(1.+z.x),abs(edge));
   float split=1.-smoothstep(.001,.009,abs(edge+.090+.05*q.x));
   float hue=smoothstep(.18,.63,q.y+.29*wake);
   vec3 a=vec3(.043,.23,.98)*falloff*falloff;
   vec3 b=mix(uColor.rgb,vec3(.89,1.,1.),hue)*arc;
   float k=.74+.26*sin(q.y*3.+z.x*2.-t*.6);
   gl_FragColor=vec4((a+b+split*vec3(.24,.72,1.))*k,min(1.,falloff*.48+arc+split*.7)*k)*uFrame.w;
  }
 }`;
function put(v,x,y,z,w){v[0]=x;v[1]=y;v[2]=z;v[3]=w}
class Solar{
 start(renderer){
  const {engine,images}=V.Sol.elements;this.engine=engine;this.renderer=renderer;this.metrics=metrics;this.world=new P.Container();this.matrix=new P.Matrix();
  // A cópia temporária em ImageBitmap é liberada ao trocar de equipe.
  const pack=(id,n)=>Array.from({length:n},(_,i)=>cells(V.Prisma.atual(images[id+i]),4,3)).flat();
  this.book={nucleus:pack('plasma',3),tail:pack('cauda',2),bolt:cells(engine.Flux.raios,4,6)};
  this.mat={...materials(),light:texture(engine.Flux.frost),white:texture(engine.Flux.white)};
  for(const source of resources)this.renderer.texture.initSource(source);
  this.geo=new P.MeshGeometry();this.program=P.GlProgram.from({name:'Sol Azul — corona e onda',vertex,fragment});
  this.layers={};this.pool={};this.used={};
  for(const name of ['light','tail','arc','bolt','nucleus','wave','flare']){
   this.layers[name]=new P.Container();this.world.addChild(this.layers[name]);this.pool[name]=[];
  }
  const sparks=this.sparks=new P.ParticleContainer({texture:this.mat.shard,blendMode:'add',dynamicProperties:{position:true,color:true,rotation:true,vertex:true,uvs:false}});
  this.world.addChild(sparks);
  this.points=Array.from({length:400},()=>new P.Particle({texture:this.mat.shard,anchorX:.5,anchorY:.5,alpha:0}));
  sparks.addParticle(...this.points);this.last=0;
  // Cria os programas e os lotes antes de exibir a sala.
  this.begin();this.place({a:1,b:0,c:0,d:1,e:0,f:0});
  this.charge({x:430,y:420,d:1,t:54,fade:1,q:.78,r:67});
  this.charge({x:1480,y:420,d:-1,t:62,fade:1,q:.94,r:70});
  this.shot({x:960,y:490,d:1,age:6,r:107},83);
  this.burst(960,520,9,1,'clash',19);this.end();
  this.begin();this.end();
 }
 begin(){
  for(const key in this.pool)this.used[key]=0;
  metrics.particles=metrics.animated=metrics.meshes=metrics.draws=0;
 }
 place(m){
  this.m=m;this.matrix.set(m.a,m.b,m.c,m.d,m.e,m.f);this.world.setFromMatrix(this.matrix);
 }
 node(layer){
  const i=this.used[layer]++,pool=this.pool[layer];let s=pool[i];
  if(!s){
   if(layer==='wave'){
    const params=new P.UniformGroup(Object.fromEntries(['uFrame','uAxis','uColor','uClip'].map(k=>[k,{type:'vec4<f32>',value:new Float32Array(4)}])));
    const shader=new P.Shader({glProgram:this.program,resources:{uTexture:P.Texture.WHITE.source,params}});
    s=new P.Mesh({geometry:this.geo,shader});s.params=params;
   }else{
    s=this.book[layer]?new P.AnimatedSprite({textures:this.book[layer],autoUpdate:false}):new P.Sprite(this.mat.arc);
    s.anchor.set(layer==='bolt'?20/512:.5,.5);
   }
   s.blendMode=layer==='nucleus'?'normal':'add';this.layers[layer].addChild(s);pool.push(s);
  }
  s.visible=true;return s;
 }
 sprite(layer,tex,x,y,w,h,a,alpha){
  if(alpha<.003||abs(w)<.02||abs(h)<.02)return;
  const s=this.node(layer);
  if(this.book[layer]){
   s.gotoAndStop(floor(tex)%this.book[layer].length);
   metrics.animated++;
  }else if(s.texture!==tex)s.texture=tex;
  s.position.set(x,y);s.rotation=a;s.alpha=sat(alpha);s.scale.set(w/s.texture.width,h/s.texture.height);
 }
 material(x,y,w,h,t,alpha,tile=null){
  if(alpha<.003)return;
  const s=this.node('wave'),u=s.params.uniforms,m=this.m,tex=tile||P.Texture.WHITE;
  if(s.shader.resources.uTexture!==tex.source)s.shader.resources.uTexture=tex.source;
  put(u.uFrame,m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,t,alpha);
  put(u.uAxis,m.a*w,m.b*w,m.c*h,m.d*h);
  put(u.uColor,.13,.64,1,tile?0:1);
  const f=tex.frame;put(u.uClip,f.x/tex.source.width,f.y/tex.source.height,f.width/tex.source.width,f.height/tex.source.height);
  s.params.update();metrics.meshes++;
 }
 spark(x,y,w,h,a,opacity,color){
  if(opacity<.016||metrics.particles>=this.points.length)return;
  const p=this.points[metrics.particles++];p.x=x;p.y=y;p.rotation=a;p.scaleX=w/128;p.scaleY=h/24;
  p.tint=color;p.alpha=sat(opacity);
 }
 glow(x,y,rx,ry,alpha,white=false,angle=0){
  this.sprite(white?'flare':'light',white?this.mat.white:this.mat.light,x,y,2*rx,2*ry,angle,alpha);
 }
 bolt(x,y,a,len,t,i,alpha){
  const k=(i*7+floor(t/2))%24;
  this.sprite('bolt',k,x,y,len*1.30,(k%2?1:-1)*104*Math.sqrt(len/196),a,alpha);
 }
 sun(x,y,r,h,t,alpha,spin){
  const pulse=1+.046*sin(t*.43),frame=floor(t*.76)%36;
  this.glow(x,y,r*3.27,h*3.27,alpha*.84);
  this.sprite('nucleus',frame,x,y,3.17*r*pulse,3.17*h*pulse,spin,alpha);
  this.material(x,y,r*1.61,h*1.61,t,alpha*.8,this.book.nucleus[(frame+8)%36]);
  this.sprite('arc',this.mat.arc,x,y,r*2.86,h*2.77,-t*.16,alpha*.9);
  this.glow(x,y,r*3.5,h*.084,alpha*.84,true,-.025);
 }
 charge(h){
  const {x,y,r,t,q,d,fade}=h;
  const reach=(146+q*214)*(.7+.3*fade);
  for(let i=0;i<3;i++){
   const a=t*.041+i*2.094;
   this.sprite('arc',this.mat.arc,x,y,reach*(2.20-i*.28),reach*(.32+.56*abs(sin(a*.6))),d*(.5*sin(a)+i*.33-.4),fade*(.63-i*.09));
  }
  for(let i=0;i<88;i++){
   const u=fract(rand(i*3)-t*(.012+.012*rand(i*7+11))),theta=i*2.4+1.6*u+.04*t;
   const R=r*.70+u**1.6*(115+rand(i+2)*285),a=d>0?theta:PI-theta;
   this.spark(x+R*cos(a),y+R*.87*sin(a),4+pow(rand(44+i),3)*37,1+rand(51+i)*3.8,a+PI+.32*d,
    fade*sat(sin(PI*u)*1.3),i%11===0?0xffc568:i%4===0?0x388fff:0x9bf8ff);
  }
  for(let i=0;i<(q>.46?5:3);i++){
   const s=floor(t/4)+i*53,a=i*2.38+sin(s)*.96;
   if(rand(s+3)<.16||cos(a)*d>.27&&sin(a)<-.31)continue;
   this.bolt(x+cos(a)*r*.64,y+sin(a)*r*.64,a,r*(.61+rand(s)*1.51)+30,t,i,fade*.95);
  }
  this.sun(x,y,r,r,t,fade,t*.025);
  if(q>.85)this.glow(x,y,r*4.7,r*.075,fade*.63,true);
 }
 shot(p,t){
  const {x,y,d,age}=p,r=p.r*1.21,L=min(637,r*1.31+age*39);
  for(let i=0;i<2;i++){
   const len=L*(i?.84:1.23),w=r*(i?-1.54:2.53);
   this.sprite('tail',t+8*i,x+(r*.39-len*.5)*d,y,len*d,w,.046*sin(t*.77+i),.88);
  }
  for(let i=0;i<4;i++){
   const s=rand(i+floor(t/3)*4);
   this.bolt(x,y+(rand(i+5)-.5)*r,(d===1?PI:0)+(s-.5)*.69,L*(.49+s*.52),t,i,.93);
  }
  for(let i=0;i<105;i++){
   const a=fract(rand(i)+t*(.018+rand(i*7)*.038)),z=rand(257+i)*2-1;
   this.spark(x+d*(r*.25-a*L),y+z*r*(.74+a),7+72*rand(15*i)*(.99-a*.62),1.7+rand(i+7)*4,(d>0?0:PI)-d*z*.18,sin(a*PI),i%8===0?0xffd992:i%3===0?0x51baff:0xb9faff);
  }
  this.sun(x,y,r*1.04,r,t,1,.18*t*d);
  this.sprite('arc',this.mat.arc,x,y,2.87*r,3.57*r,PI*.5+.05*sin(t),.83);
  this.glow(x+r*.53*d,y,r*.3,r*2.61,.89,true);
 }
 burst(x,y,dt,d,type,born){
  const clash=type==='clash',launch=type==='launch',block=type==='block'||type==='perfect';
  const t=dt-(clash?6:0),life=launch?13:clash?36:38;
  if(dt<0||t>=life)return;
  if(clash&&t<10){
   const a=ease(dt/6),v=1-ease(t/3);
   if(v>.003)for(const s of [-1,1]){
    this.sun(x+(98-55*a)*s,y,105-52*a,104+27*a,dt+s*7+14,v,dt*.22+s*.54);
   }
   this.glow(x,y,55+29*a,230+260*a,(1-ease(t/10))*.86);
   this.glow(x,y,17,141+239*a,(1-ease(t/10))*.84,true);
  }
  if(t<0)return;
  const k=launch?.62:block?.73:clash?1.19:1,spread=out((t+1)/(launch?10:17)),alpha=1-ease(t/(life*.77)),r=k*(57+spread*261);
  this.glow(x,y,r*1.64,r*1.36,.92*(1-ease(t/(life*.57))));
  this.glow(x,y,r*2.63,18*alpha,.92*alpha,true);
  this.glow(x,y,18*k,(launch?173:385)*k,.74*(1-ease(t/14)),true,.28*d);
  // O choque abre para os dois lados. No acerto o leque acompanha o projétil.
  const hit=!launch&&!clash&&!block;
  const focus=x+(hit?d*spread*83:0);
  this.material(focus,y,r*(launch?.67:hit?.64:1.15),r*1.19,t,alpha*(hit?.63:.92));
  this.sprite('arc',this.mat.arc,focus,y,r*(hit?1.15:2.34),r*2,(hit?.28*d:.037*t),alpha*.95);
  if(hit&&t<12){
   const hot=1-ease((t-2)/10);
   this.glow(x,y,187,136,hot*.92,true);
   this.sprite('tail',t+5,x+d*r*.23,y,r*2.59*d,r*.96,.04*d,hot*.83);
   this.sprite('tail',t+12,x+d*r*.41,y,r*1.92*d,-r*.87,-.20*d,hot*.58);
  }
  if(!launch){
   this.sprite('arc',this.mat.arc,x,y,r*1.81,r*1.97,-.081*t,alpha*(hit?.43:.85));
   if(t<9)for(let j=0;j<6;j++)this.bolt(x,y,j*1.047+.7*rand(j+born),r*1.1,t,j,1-ease(t/9));
   const dtFloor=t-(891-y)/60,z=ease(dtFloor/3)*(1-ease((dtFloor-3)/16));
   if(z>.005){
    const W=170+out(dtFloor/20)*550;
    this.glow(x,891,W,78,z*.81);
    this.sprite('arc',this.mat.arc,x,891,W*1.75,85,0,.9*z);
   }
  }
  const n=launch?48:clash?200:125,fade=1-t/life;
  for(let i=0;i<n;i++){
   const s=born+17*i,a=launch?PI*(.54+rand(s)*.92):block?PI*(.5+rand(s)):hit&&i%3!==1?(rand(s)-.5)*2.73:i*2.399+.24*rand(s);
   const blade=i%6===0&&t<11;
   const length=k*(92+rand(s+8)*417)*(clash?.79+sin(a)**2*.39:1);
   const L=length*out((t+.75)/(11+rand(s+11)*24))*(blade?.52:1);
   const X=x+d*L*cos(a),Y=min(890,y+L*sin(a)+(i%4?0:t*t*.30));
   const w=blade?L*1.91:(i%4?23+rand(s+9)*71:9)*k*fade;
   const bright=blade?1-ease(t/11):fade**1.3;
   this.spark(X,Y,w,blade?21*k*bright:(1.4+rand(i)*6)*fade,d<0?PI-a:a,
     bright,blade?(hit&&i%18===0?0xffca71:0x56baff):i%6===1?0xffb85c:i%3===0?0x3a86ff:0xbcffff);
  }
 }
 paint(c,g,scene){
  this.place(V.Eclipse.speed.matrix(c));
  for(const h of scene.hands)if(h&&h.fade>.001)this.charge(h);
  for(const shot of scene.shots)this.shot(shot,g.turn);
  for(const pulse of g.pulses){
   if(scene.clash&&pulse.type==='launch')continue;
   this.burst(this.engine.world(pulse.x),this.engine.Y(pulse.y),g.frame-pulse.born,pulse.dir||1,pulse.type,pulse.born);
  }
 }
 end(){
  for(const key in this.pool){
   const used=this.used[key],list=this.pool[key];
   for(let j=used;j<list.length;j++)list[j].visible=false;
   metrics.draws+=used;
  }
  for(let j=metrics.particles;j<this.last;j++)this.points[j].alpha=0;
  this.last=metrics.particles;this.sparks.visible=this.last>0;
  if(this.last)metrics.draws++;
  const active=metrics.draws>0;
  this.world.visible=active;
  if(!this.warmed&&active){this.renderer.render({container:this.world,clear:true});this.warmed=true;}
  this.dirty=active;
 }
}
V.EclipseSol=Solar;
})();
