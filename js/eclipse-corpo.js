// Prisma Eclipse • uma única silhueta para roupa, tinta e reação ao contato.
(()=>{
'use strict';
const V=globalThis.V,P=globalThis.PIXI,cap=v=>Math.max(0,Math.min(1,v));
const hues=[0xff5816,0x58d8ff,0xf2ad50,0x5effb3,0xa777ff,0xff52de,0x2eaeff];
const keys=[0xffd69c,0xe5caff,0xffca87,0xb2ebff,0xffd8c2,0xb5b6ff];
const channel=(n,i)=>((n>>i)&255)/255;
const color=(u,n,a)=>set(u,channel(n,16),channel(n,8),channel(n,0),a);
function set(u,a,b,c,d){u[0]=a;u[1]=b;u[2]=c;u[3]=d}
const vertex=`
 precision highp float;
 attribute vec2 aPosition;
 uniform vec4 uOrigin,uAxes,uPart,uBasis,uMargins;
 varying vec2 baseUV,local;
 void main(){
  // Alargar o recorte transparente só quando a chama ultrapassa o contorno.
  vec2 uv=aPosition+(aPosition*2.-1.)*uMargins.xy;
  baseUV=uv;
  local=uPart.xy+uBasis.xy*uv.x+uBasis.zw*uv.y;
  vec2 p=uOrigin.xy+uAxes.xy*uv.x+uAxes.zw*uv.y;
  gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);
 }`;
const fragment=`
 precision highp float;
 uniform sampler2D uBody;
 uniform vec4 uLight,uKey,uSource,uMark,uContact,uTint,uOrigin;
 varying vec2 baseUV,local;
 uniform vec4 uFold,uCloth;
 uniform vec4 uPart,uInverse,uPulse,uGel,uWarm,uHot,uRim,uAura,uHue;
 float tone(vec3 c){return dot(c,vec3(.23,.64,.13));}
 float edge(float d,float w){return 1.-smoothstep(w*.32,w,d);}
 float h(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float cloud(vec2 p){
  vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
  return mix(mix(h(a),h(a+vec2(1.,0.)),b.x),mix(h(a+vec2(0.,1.)),h(a+vec2(1.)),b.x),b.y);
 }
 void main(){
  vec2 uv=baseUV;
  // Mesmas duas dobras da simulação. A raiz fica fixa, a ponta acompanha o impulso.
  if(uFold.x!=0.){
   bool vertical=uFold.x<0.;
   vec2 st=(uv-uCloth.zw)/(1.-2.*uCloth.zw);
   vec2 q=vertical?st.yx:st;
   float h=q.x/abs(uFold.x);
   if(h>=0.&&h<1.){
    float shift=h<.5?mix(uCloth.x,uCloth.y,2.*h):uCloth.y*(2.-2.*h);
    float pos=q.y-shift;
    if(pos>=uFold.y&&pos<=uFold.z)q.y=pos;
    else if(q.y>=uFold.y&&q.y<=uFold.z)q.y=-1.;
    uv=(vertical?q.yx:q)*(1.-2.*uCloth.zw)+uCloth.zw;
   }
  }
  vec4 src=texture2D(uBody,uv);
  vec2 p=local;
  float a=src.a,t=uMark.z,kind=uMark.x,life=uMark.y;
  vec2 dp=uPart.zw*uSource.w;
  vec2 light=uSource.xy-p;
  float dist=length(light);
  vec2 dir=light/max(1.,dist);
  float power=uLight.a*(1.-smoothstep(37.,325.,dist));
  vec3 fire=vec3(0.);
  float flame=0.;
  if(life>.001&&(kind<.5||kind>5.5)){
   // A língua de fogo nasce no contorno da pose atingida e sobe mesmo no recuo.
   float drift=uMark.w*(t*.18+5.)*uContact.z;
   vec2 f=p+vec2(-drift,t*(2.6+uContact.w*1.55));
   float noise=cloud(f*vec2(.077,.038))+.42*cloud(f*vec2(.132,.062)+t*.04);
   float reach=max(0.,noise-.43)*53.*life*uContact.w;
   vec2 travel=vec2(-drift+sin(t*.33+p.y*.16)*5.,reach);
   vec2 b=uv+vec2(dot(travel,uInverse.xy),dot(travel,uInverse.zw));
   float fuel=texture2D(uBody,b).a;
   float heat=clamp(fuel*(1.-a)*smoothstep(.475,.82,noise)+a*smoothstep(.64,1.15,noise)*.82,0.,1.);
   fire=mix(uTint.rgb*vec3(1.,.54,.9),kind<.5?vec3(1.,.83,.19):vec3(.73,1.,1.),smoothstep(.38,.93,heat));
   flame=heat*life;
  }
  if(a<.005&&flame<.01){
   float ink=texture2D(uBody,uv+dp*vec2(-1.,.72)).a;
   if(ink<.06)discard;
   gl_FragColor=vec4(.029,.016,.076,1.)*(ink*.84*uSource.z);return;
  }
  vec3 c=src.rgb/max(.001,a);
  // A tintura do impacto varia a cada passo, enquanto a prancha é imutável.
  if(uGel.w>.001){
   float g=clamp((length(p-uGel.xy)-3.)/(uGel.z-3.),0.,1.);
   vec3 tint=mix(vec3(1.,.976,.886),uWarm.rgb,min(1.,g/.24));
   tint=mix(tint,uHot.rgb,clamp((g-.24)/.37,0.,1.));
   float opacity=1.-.56*clamp((g-.24)/.37,0.,1.)-.44*clamp((g-.61)/.39,0.,1.);
   c=mix(c,tint,opacity*uGel.w);
  }
  c=mix(c,uPulse.rgb,uPulse.w);
  float y=tone(c);
  vec4 west=texture2D(uBody,uv-vec2(dp.x,0.)),east=texture2D(uBody,uv+vec2(dp.x,0.));
  vec4 top=texture2D(uBody,uv-vec2(0.,dp.y)),bot=texture2D(uBody,uv+vec2(0.,dp.y));
  vec2 grad=vec2(west.a-east.a,top.a-bot.a);
  float line=clamp(abs(grad.x)+abs(grad.y),0.,1.);
  float facing=clamp(dot(grad,dir),0.,1.);
  float band=.12+.23*smoothstep(.205,.23,y)+.24*smoothstep(.406,.436,y)+.22*smoothstep(.634,.67,y)+.15*smoothstep(.818,.85,y);
  float relief=dot(dir,vec2(tone(west.rgb-east.rgb),tone(top.rgb-bot.rgb)));
  float lit=smoothstep(.044,.17,relief);
  // Repinta somente uma fração da luminância para preservar os olhos e as dobras.
  c+=(band-y)*.18*smoothstep(.08,.24,y);
  c*=mix(vec3(.90,.91,.99),vec3(1.045,1.02,.99),smoothstep(.11,.49,y));
  c=mix(c,vec3(.036,.017,.073),line*.64);
  // Luz de cena vinda do alto e preenchimento frio junto ao chão.
  float topLight=smoothstep(35.,250.,-p.y);
  float rim=clamp(dot(grad,vec2(uOrigin.z,-.78)),0.,1.);
  c*=mix(vec3(.914,.932,.978),vec3(1.035,1.022,1.005),topLight);
  c+=uKey.rgb*(rim*.34+lit*.054+topLight*.032)*uKey.a;
  c+=uLight.rgb*power*(.075+.15*lit+facing*.60+.14*(1.-smoothstep(.1,.32,y)));
  if(life>.001){
   vec2 loc=p-uContact.xy;
   float focus=1.-smoothstep(8.,80.+t*4.,length(loc));
   if(kind<.5||kind>5.5){
    c=mix(c,c*vec3(.86,.62,.62)+uTint.rgb*.54,life*(.28+focus*.72));
    c=mix(c,fire,flame*.96);
    a=max(a,flame);
   }else if(kind<1.5){
    vec2 cell=p*.044+vec2(t*.008,0.);
    vec2 u=fract(cell+vec2(.27*floor(cell.y),.33*floor(cell.x)));
    float crack=edge(abs(u.x-u.y*.76),.072);
    c=mix(c,vec3(.18,.62,.92)*(y+.33)+vec3(.64,.94,1.)*(crack+facing)*.65,life*(.28+.58*focus));
   }else if(kind<2.5){
    float speck=h(floor(p/vec2(9.,7.)));
    c=mix(c,c*.55+vec3(.91,.45,.09)*step(.64,speck),life*(.18+.44*focus));
   }else if(kind<3.5){
    float stream=edge(abs(fract(p.y*.031+p.x*.006+t*.057)-.5),.056);
    c+=uTint.rgb*life*(.22*stream+.66*facing+.24*focus);
   }else if(kind<4.5){
    float phase=.5+.5*sin(.17*p.y-.51*t);
    c=mix(c,c.brg+uTint.rgb*.29,life*(.22+.42*phase));
    c+=uTint.rgb*line*life;
   }else{
    float phase=floor(t*.5);
    // Em fase inteira o peso vertical do ruído é zero.
    float iy=floor(p.y*.067),w=fract(p.y*.067);
    w=w*w*(3.-2.*w);
    float spark=0.;
    for(int j=0;j<3;j++){
     float k=float(j);
     vec2 a=vec2(iy,phase+k*7.);
     float bolt=(mix(h(a),h(a+vec2(1.,0.)),w)-.5)*65.+16.*sin(.063*p.y+2.*k+phase);
     float gap=abs(p.x-bolt-47.*(k-1.)-uContact.x*.36);
     spark=max(spark,.56*edge(gap,8.)+edge(gap,1.85));
    }
    float pulse=.63+.37*sin(t*1.46);
    c=mix(c,vec3(y*.49,.13+.24*y,.25+.70*y),life*.61);
    c+=life*pulse*(uTint.rgb*(.22+line*.92)+vec3(.83,.79,1.)*spark+focus*.22);
   }
  }
  if(uRim.w>.001){
   float contour=texture2D(uBody,uv+uRim.xy).a;
   float k=clamp(((p.x-100.*uRim.z)*(-182.*uRim.z)+(p.y+285.)*254.)/97640.,0.,1.);
   vec3 rim=mix(vec3(1.,.992,.961),uLight.rgb,min(1.,k/.52));
   c+=rim*(1.-.86*contour)*(1.-.73*max(0.,(k-.52)/.48))*uRim.w;
  }
  if(uAura.w>.001){
   float k=length(p-uAura.xy)/uAura.z;
   c+=mix(vec3(1.,.945,.86),uHue.rgb,smoothstep(.0,.38,k))*
      (1.-smoothstep(.0,1.,k))*uAura.w*(.14+.28*lit+.53*line);
  }
  gl_FragColor=vec4(clamp(c,0.,1.),1.)*(a*uSource.z);
 }`;
const specials=new Set(['special','rush','skill','sol','team','super','assist','alt','link','ruin','fallFinish']);
const duration={special:30,rush:24,skill:37,sol:40,team:49,super:46,assist:21,alt:23,link:44,ruin:25,fallFinish:29};
function contact(arena,fight){
 for(const e of fight.events){
  if(!(e.damage>0)||!['hit','counter','punish'].includes(e.type)||!specials.has(e.move))continue;
  const side=1-e.side,d=fight.active(side),id=e.move==='sol'?6:e.id;
  if(!d||!hues[id])continue;
  const store=arena.marks||=[null,null],dir=e.dir||fight.active(e.side).dir;
  const heft=Math.min(1.27,.52+e.damage/270+(e.move==='skill'?.14:0));
  const mark={id,move:e.move,owner:d.id,dir,born:arena.tick,life:duration[e.move],
    x:Math.max(-75,Math.min(75,e.x-d.x)),y:Math.max(29,Math.min(210,e.y-d.y)),heft,
    drift:e.move==='rush'?1.65:e.move==='skill'?.38:1,rise:e.move==='skill'?1.4:1};
  store[side]=mark;
 }
}
function mark(arena,f){
 const hit=arena?.marks?.[f.side];if(!hit)return;
 const t=arena.tick-hit.born;
 if(t>=hit.life||f.id!==hit.owner||f.state==='exit'){arena.marks[f.side]=null;return}
 hit.t=t;hit.strength=cap(hit.heft*(1-t/hit.life)**.64);return hit;
}
// Mantém uma cor residual na silhueta se o WebGL 2 estiver desligado.
function fallback(b,m,fx,flash){
 const h=m.strength*fx*(.58+.42*flash);
 b.save();b.scale(b.canvas.width/1080,b.canvas.height/783);b.globalCompositeOperation='source-atop';b.globalAlpha=h*.38;
 b.fillStyle='#'+hues[m.id].toString(16).padStart(6,'0');b.fillRect(0,0,1080,783);
 b.globalAlpha=h*.7;b.lineWidth=4;b.strokeStyle=m.id===0?'#ffcf47':'#eaffff';
 b.beginPath();
 for(let j=-1;j<=1;j++){
  const x=540+j*78+m.x*.6;b.moveTo(x,570);
  for(let i=1;i<=13;i++)b.lineTo(x+Math.sin(i*2.73+m.t*.45+j)*(m.id===5?28:12),570-i*26);
 }
 b.stroke();b.restore();
}
// A sombra usa a própria textura da pose. As duas projeções ficam sob
// os dois lutadores e não precisam ler nem copiar a tela a cada passo.
const groundVertex=`
 precision highp float;
 attribute vec2 aPosition;
 uniform vec4 uBase,uSpan,uFloor;
 varying vec2 at;
 varying float altitude;
 void main(){
   at=aPosition;
   altitude=uFloor.x+dot(uFloor.yz,at);
   vec2 p=uBase.xy+uSpan.xy*at.x+uSpan.zw*at.y;
   gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);
 }`;
const groundFragment=`
 precision highp float;
 varying vec2 at;
 varying float altitude;
 uniform sampler2D uBody;
 uniform vec4 uBase,uFloor,uShade;
 void main(){
   if(altitude<0.)discard;
   float lift=smoothstep(0.,390.,altitude);
   vec2 stepUV=uBase.zw*(.62+3.7*lift);
   float coverage=.36*texture2D(uBody,at).a;
   coverage+=.16*(texture2D(uBody,at+stepUV).a+texture2D(uBody,at-stepUV).a
     +texture2D(uBody,at+vec2(stepUV.x,-stepUV.y)).a+texture2D(uBody,at+vec2(-stepUV.x,stepUV.y)).a);
   gl_FragColor=vec4(uShade.rgb,1.)*(coverage*uShade.w*(1.-.69*lift));
 }`;
const inks=[0x1a1020,0x0c1125,0x241325,0x151d36];
function floorMesh(row,geometry,program){
 const params=new P.UniformGroup(Object.fromEntries(['uBase','uSpan','uFloor','uShade'].map(k=>[k,{type:'vec4<f32>',value:new Float32Array(4)}])));
 const shader=new P.Shader({glProgram:program,resources:{uBody:P.Texture.WHITE.source,params}});
 row.cast=new P.Mesh({geometry,shader});row.cast.visible=false;
 row.floor=params;
 return row.cast;
}
function project(row,f,arena,m,source,x,y,ax,ay,bx,by,light,fx,flash){
 const mesh=row.cast,u=row.floor.uniforms;
 mesh.visible=f.state!=='exit'&&f.y<365&&fx>0;
 if(!mesh.visible)return;
 if(mesh.shader.resources.uBody!==source)mesh.shader.resources.uBody=source;
 const strength=light?cap(light.power*flash*fx):0;
 const key=(arena.stage%2?-.43:.43);
 const drift=light?Math.max(-.89,Math.min(.89,(f.x-light.x)/160)):key;
 const slope=(key+(drift-key)*strength)*f.dir;
 const depth=.16+Math.abs(slope)*.083;
 // A matriz já contém a orientação do corpo. A base permanece no piso.
 const hx=x+(f.y-y)*slope,hy=f.y+2+(f.y-y)*depth;
 const sx=-slope*m.a-depth*m.c,sy=-slope*m.b-depth*m.d;
 set(u.uBase,m.e+m.a*hx+m.c*hy,m.f+m.b*hx+m.d*hy,1/source.width,1/source.height);
 set(u.uSpan,m.a*ax+sx*ay,m.b*ax+sy*ay,m.a*bx+sx*by,m.b*bx+sy*by);
 set(u.uFloor,-y,-ay,-by,0);
 color(u.uShade,inks[arena.stage]||inks[0],fx*(.37+.15*strength)*(1-.79*cap(f.y/365)));
 row.floor.update();
}
class Body{
 constructor(stage,renderer){
  this.stage=stage;this.renderer=renderer;
  this.geo=new P.MeshGeometry();this.rows=[];
  const ground=P.GlProgram.from({name:'Eclipse • sombra de piso',vertex:groundVertex,fragment:groundFragment});
  this.gl=P.GlProgram.from({name:'Eclipse • tinta e luz',vertex,fragment});
  this.used=0;this.bytes=0;this.cache=new Map();this.stamp=0;this.hitCount=0;this.copies=0;
  // Espaço para a dupla ativa e os retornos sem expulsar a animação
  // da primeira sequência durante a segunda. Limite menor em PCs modestos.
  const ram=globalThis.navigator?.deviceMemory;
  this.maxBytes=(ram>=8?144:ram<=4?32:68)*1024*1024;
  this.misses=0;
  for(let index=0;index<2;index++){
   const params=new P.UniformGroup(Object.fromEntries(['uOrigin','uAxes','uLight','uKey','uSource','uMark','uContact','uTint','uPart','uBasis','uMargins','uInverse','uPulse','uGel','uWarm','uHot','uRim','uAura','uHue','uFold','uCloth'].map(k=>[k,{type:'vec4<f32>',value:new Float32Array(4)}])));
   const shader=new P.Shader({glProgram:this.gl,resources:{uBody:P.Texture.WHITE.source,params}});
   const mesh=new P.Mesh({geometry:this.geo,shader});stage.addChild(mesh);
   const row={params,shader,mesh};this.rows.push(row);mesh.visible=false;
   stage.addChildAt(floorMesh(row,this.geo,ground),index);
   row.frameOf=function(im,sx,sy,sw,sh,x,y,w,h){
    if(++row.count===1&&arguments.length===9&&(this.filter==='none'||this.filter.startsWith('hue-rotate('))&&this.globalAlpha===1&&
        (im instanceof ImageBitmap||im instanceof HTMLImageElement)&&w>0&&h>0){
     const m=this.getTransform(),r=row.frame||={};
     r.im=im;r.filter=this.filter;r.key=sx+'_'+sy+'_'+sw+'_'+sh+'_'+r.filter;r.sx=sx;r.sy=sy;r.sw=sw;r.sh=sh;
     const k=600/this.canvas.width;
     r.x=(m.a*x+m.c*y+m.e)*k-300;r.y=(m.b*x+m.d*y+m.f)*k-355;
     r.ax=m.a*w*k;r.ay=m.b*w*k;r.bx=m.c*h*k;r.by=m.d*h*k;
     row.simple=true;
    }
   };
   row.record=function(){
    if(!row.pieces)row.frameOf.apply(this,arguments);
    else if(--row.pieces===0)row.folded=true;
    if(!row.direct)return row.original.apply(this,arguments);
   };
   row.record.eclipseFold=(c,img,b,vertical,L,low,high,tip,mid)=>{
    row.frameOf.call(c,img,b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
    row.pieces=3+Number(low>0)+Number(high<1);
    const shift=L*(vertical?b[7]/b[6]:b[6]/b[7]);
    set(params.uniforms.uFold,vertical?-L:L,low,high,0);
    set(params.uniforms.uCloth,tip*shift,mid*.5*shift,0,0);
   };
  }
 }
 warm(){
  const row=this.rows[0];row.mesh.visible=row.cast.visible=true;
  this.renderer.render({container:this.stage,clear:true});row.mesh.visible=row.cast.visible=false;
 }
 // Uma pose de uma prancha pode seguir a matriz do lutador sem reenviar
 // 1080 × 783 pixels a cada passo. Poses compostas mantêm o caminho original.
 capture(b,f,time,opts,pulse,direct=false){
  const row=this.rows[f.side];row.count=0;row.simple=false;
  row.pulse=pulse;row.direct=direct;
  row.pieces=0;row.folded=false;
  row.original=b.drawImage;b.drawImage=row.record;
  try{V.drawFighter(b,f,time,opts)}finally{b.drawImage=row.original}
  if(!direct)return false;
  if(row.simple&&row.count===1)return true;
  // Máscaras e montagens de várias peças preservam a ordem e os recortes.
  b.save();b.resetTransform();b.clearRect(0,0,b.canvas.width,b.canvas.height);b.restore();
  V.drawFighter(b,f,time,opts);
  return false;
 }
 tile(r){
  let slots=this.cache.get(r.im);
  if(!slots){slots=new Map();this.cache.set(r.im,slots)}
  let tile=slots.get(r.key);
  if(tile){tile.time=this.stamp;this.hitCount++;return tile.tex}
  this.misses++;
  const img=document.createElement('canvas');img.width=Math.ceil(r.sw)+4;img.height=Math.ceil(r.sh)+4;
  const ctx=img.getContext('2d');ctx.filter=r.filter;
  ctx.drawImage(r.im,r.sx,r.sy,r.sw,r.sh,2,2,img.width-4,img.height-4);
  const tex=P.Texture.from(img,true);
  tile={time:this.stamp,tex,bytes:img.width*img.height*4};slots.set(r.key,tile);this.bytes+=tile.bytes;
  return tex;
 }
 begin(){
  this.used=0;this.stamp++;
  if(this.bytes>this.maxBytes){
   let age=270;
   while(this.bytes>this.maxBytes&&age>=0){
    for(const [source,slots] of this.cache){
     for(const [key,tile] of slots)if(this.stamp-tile.time>age){
       tile.tex.destroy(true);slots.delete(key);this.bytes-=tile.bytes;
       if(this.bytes<=this.maxBytes*.94)break;
     }
     if(!slots.size)this.cache.delete(source);
     if(this.bytes<=this.maxBytes*.94)break;
    }
    age=Math.floor(age/2)-(age===0?1:0);
   }
  }
  for(const r of this.rows)r.mesh.visible=r.cast.visible=false;
 }
 aura(side,x,y,r,power,hue){
  const row=this.rows[side],u=row.params.uniforms;
  set(u.uAura,x,y,r,power);color(u.uHue,parseInt(hue.slice(1),16),1);
  row.params.update();
 }
 draw(c,f,b,l,arena,fx,flash){
  const row=this.rows[f.side],u=row.params.uniforms,m=V.Eclipse.speed.matrix(c);
  if(this.used++===0&&this.stage.children[2]!==row.mesh)this.stage.swapChildren(this.rows[0].mesh,this.rows[1].mesh);
  let x=-300,y=-355,ax=600,ay=0,bx=0,by=435,source;
  if(row.count===1&&row.simple){
   const r=row.frame;source=this.tile(r).source;
   const padX=2/(source.width-4),padY=2/(source.height-4);
   x=r.x-r.ax*padX-r.bx*padY;y=r.y-r.ay*padX-r.by*padY;
   ax=r.ax*(1+2*padX);ay=r.ay*(1+2*padX);bx=r.bx*(1+2*padY);by=r.by*(1+2*padY);
  }else{
   if(row.canvas!==b){
    if(row.texture)row.texture.destroy(true);
    row.canvas=b;row.texture=P.Texture.from(b,true);
   }
   source=row.texture.source;source.update();this.copies++;
  }
  if(row.shader.resources.uBody!==source)row.shader.resources.uBody=source;
  project(row,f,arena,m,source,x,y,ax,ay,bx,by,l,fx,flash);
  row.mesh.visible=true;
  set(u.uOrigin,m.e+x*m.a+y*m.c,m.f+x*m.b+y*m.d,(arena.stage%2?.62:-.62)*f.dir,0);
  set(u.uAxes,m.a*ax+m.c*ay,m.b*ax+m.d*ay,m.a*bx+m.c*by,m.b*bx+m.d*by);
  set(u.uPart,x,y,.556/Math.max(1,Math.hypot(ax,ay)),.556/Math.max(1,Math.hypot(bx,by)));
  set(u.uBasis,ax,ay,bx,by);
  const lamp=l&&l.power>.02,side=(arena.stage%2?1:-1)*f.dir;
  const key=keys[arena.stage%keys.length];
  color(u.uKey,key,.67);
  color(u.uLight,lamp?parseInt(l.col.slice(1),16):key,lamp?cap(l.power*flash*fx):.18);
  set(u.uSource,lamp?(l.x-f.x)*f.dir:side*161,lamp?f.y-l.y:-292,c.globalAlpha,1.65+Math.min(.65,Math.abs(f.vx||0)*.044));
  const hit=mark(arena,f);
  const simple=row.count===1&&row.simple;
  if(!simple||!row.folded)u.uFold.fill(0);
  else {u.uCloth[2]=2/source.width;u.uCloth[3]=2/source.height}
  const det=ax*by-ay*bx,inv=Math.abs(det)>1e-7?1/det:0;
  set(u.uInverse,by*inv,-bx*inv,-ay*inv,ax*inv);
  if(simple&&hit&&(hit.id===0||hit.id===6)){
   set(u.uMargins,Math.min(.45,56*Math.hypot(by,bx)*Math.abs(inv)),Math.min(.5,68*Math.hypot(ax,ay)*Math.abs(inv)),0,0);
  }else u.uMargins.fill(0);
  if(u.uFold[0]!==0){
   const index=u.uFold[0]<0?0:1;
   u.uMargins[index]=Math.max(u.uMargins[index],Math.abs(u.uCloth[0]),Math.abs(u.uCloth[1]));
  }
  if(simple&&row.pulse>0)color(u.uPulse,parseInt((V.Tempera.member(f.recoil)?.white||'#fffdf7').slice(1),16),Math.min(.77,row.pulse));
  else u.uPulse.fill(0);
  if(simple&&l?.asc){
   const id=l.owner||0;
   set(u.uGel,Math.min(260,Math.max(-260,(l.x-f.x)*f.dir)),Math.min(0,Math.max(-325,f.y-l.y)),167+l.power*98,cap(l.power*fx*flash*.69));
   color(u.uWarm,parseInt((id?V.Auge.rim[id]:'#ffab4d').slice(1),16),1);
   color(u.uHot,parseInt(V.Auge.main[id].slice(1),16),1);
  }else u.uGel.fill(0);
  u.uAura.fill(0);
  const a=l?l.power*fx*flash:0;
  if(a>=.025&&!(l.sol&&f.move?.id==='sol'&&!f.spent)){
   const face=(Math.sign(l.x-f.x)||1)*f.dir,d=1.5+4.5*a;
   const dx=d*face,dy=-(l.y-f.y-120)*.014-d*.4;
   set(u.uRim,(by*dx-bx*dy)*inv,(ax*dy-ay*dx)*inv,face,cap(a*1.38));
  }else u.uRim.fill(0);
  if(hit){
   const amp=hit.strength*fx*(.55+.45*flash);
   set(u.uMark,hit.id,amp,hit.t,hit.dir*f.dir);
   set(u.uContact,hit.x*f.dir,-hit.y,hit.drift,hit.rise);
   color(u.uTint,hues[hit.id],1);
  }else u.uMark.fill(0);
  row.params.update();
 }
}
V.EclipseCorpo={Body,contact,mark,fallback,hues};
})();
