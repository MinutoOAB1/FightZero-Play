// Prisma Eclipse • uma única silhueta para roupa, tinta e reação ao contato.
(()=>{
'use strict';
const V=globalThis.V,P=globalThis.PIXI,cap=v=>Math.max(0,Math.min(1,v));
const hues=[0xff5816,0x58d8ff,0xf2ad50,0x5effb3,0xa777ff,0xff52de,0x2eaeff];
const keys=[0xffd69c,0xe5caff,0xffca87,0xb2ebff,0xffd8c2,0xb5b6ff];
const channel=(n,i)=>((n>>i)&255)/255;
const color=(u,n,a)=>set(u,channel(n,16),channel(n,8),channel(n,0),a);
function set(u,a,b,c,d){u[0]=a;u[1]=b;u[2]=c;u[3]=d}
V.LuzOnze={
   on:true,
   mode(f){return this.on?(f.id===0?1:f.id===3?2:0):0},
   toggle(g){this.on=!this.on;g.redraw=true;g.notice(this.on&&(!V.Eclipse.active||!V.Eclipse.bodies)?'Ative Prisma e Eclipse para testar a luz':this.on?'Conceito 1  ·  Luz de fim de tarde':'Original  ·  R10')}
 };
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
const apoioUV=`
 uniform vec4 uPasso;
 vec2 registrar(vec2 pos){
  if(uPasso.x==0.)return pos;
  float d=uPasso.x*smoothstep(uPasso.y,uPasso.z,pos.y);
  float l=uPasso.w,r=1.-l;
  if(l==0.||pos.x<l+d)pos.x-=d;
  else if(pos.x<r)pos.x=l+(pos.x-l-d)*(r-l)/(r-l-d);
  return pos;
 }`;
function apoio(u,q){if(q)set(u,q.dx,q.inicio,q.fim,q.limite);else u.fill(0)}
const fragment=`
 precision highp float;
 uniform sampler2D uBody;
 uniform vec4 uLight,uKey,uSource,uMark,uContact,uTint,uOrigin;
 varying vec2 baseUV,local;
 uniform vec4 uFold,uCloth;
 ${apoioUV}
 uniform vec4 uPart,uInverse,uPulse,uGel,uWarm,uHot,uRim,uAura,uHue;
 float tone(vec3 c){return dot(c,vec3(.23,.64,.13));}
 float edge(float d,float w){return 1.-smoothstep(w*.32,w,d);}
 float h(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float cloud(vec2 p){
  vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
  return mix(mix(h(a),h(a+vec2(1.,0.)),b.x),mix(h(a+vec2(0.,1.)),h(a+vec2(1.)),b.x),b.y);
 }
// Tinta sobre o corpo original. Os recortes, o UV da dobra e a cobertura
// de cada atlas vêm do pipeline de luta, inclusive em poses compostas.
uniform vec4 uBasis;
vec3 rgb(float r,float g,float b){return vec3(r,g,b)/255.;}
vec3 quatro(float y, vec3 cortes, vec3 a,vec3 b,vec3 c,vec3 d){
 vec3 v=smoothstep(cortes-vec3(.026),cortes+vec3(.026),vec3(y));
 return mix(mix(mix(a,b,v.x),c,v.y),d,v.z);
}
vec2 offsetLocal(vec2 delta){
 return vec2(dot(delta,uInverse.xy),dot(delta,uInverse.zw));
}
vec3 tintaSolar(vec3 base,vec2 uv,vec2 p,float line,
                vec4 west,vec4 east,vec4 top,vec4 bot){
 bool lume=abs(uOrigin.w)>1.5;
 vec3 ink=rgb(16.,14.,34.);
 vec2 sun=vec2(uOrigin.z,-.785);
 vec2 delta=offsetLocal(sun);
 vec4 nearSun=texture2D(uBody,uv+delta*3.25);
 vec4 away=texture2D(uBody,uv-delta*2.1);
 float y=tone(base);
 float depth=smoothstep(.076,.17,y);
 float crest=dot(vec2(tone(east.rgb-west.rgb),tone(bot.rgb-top.rgb)),sun);
 float form=tone(nearSun.rgb)-tone(away.rgb);
 float day=clamp(.70+.21*crest+.19*form-.00145*(p.y+215.),.04,1.);
 // O plano de cor é estável no interior. Na borda da dobra, a diferença
 // entre as duas amostras decide se há um corte de sol ou oclusão.
 float value=clamp(y+.012*crest-.038*form,0.,1.);
 float chroma=max(.068,max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)));
 float sunHue=(base.g-base.b)/chroma;
 float skin=smoothstep(.06,.165,base.r-base.g)*smoothstep(.19,.36,sunHue);
 float red=lume?0.:smoothstep(.078,.205,base.r-max(base.g,base.b))*(1.-skin);
 float lime=lume?smoothstep(.072,.23,min(base.g,base.r)-base.b)*(1.-smoothstep(.016,.102,base.r-base.g)):0.;
 float coolWhite=(1.-smoothstep(.0,.065,base.r-base.g))*(1.-smoothstep(.012,.085,base.b-base.g));
 float sea=smoothstep(.012,.10,base.g-base.r);
 float mint=lume?max(sea,smoothstep(167.,205.,-p.y)*smoothstep(.25,.52,y))*coolWhite:0.;
 mint*=(1.-skin)*(1.-smoothstep(.11,.24,min(base.g,base.r)-base.b));
 lime*=1.-mint;
 float bright=smoothstep(.39,.57,y);
 float cotton=lume?1.:bright;
 float upper=smoothstep(122.,255.,-p.y);
 // Leve diferença de temperatura entre a luz direta e a luz rebatida.
 vec3 dark=quatro(value,vec3(.135,.182,.28),rgb(18.,16.,37.),rgb(43.,26.,53.),rgb(92.,54.,83.),rgb(128.,72.,98.));
 dark=mix(dark,rgb(174.,95.,105.),smoothstep(.33,.43,value));
 vec3 linen=quatro(value,vec3(.233,.438,.636),rgb(39.,27.,54.),rgb(109.,78.,101.),rgb(153.,116.,137.),rgb(208.,166.,164.));
 linen=mix(linen,rgb(251.,220.,193.),smoothstep(.735,.799,value));
 linen=mix(linen,rgb(255.,247.,222.),smoothstep(.94,.998,value));
 vec3 fabric=mix(dark,linen,cotton);
 // A seda carmim e a fita cítrica não compartilham a rampa da pele.
 vec3 ruby=quatro(value,vec3(.143,.235,.325),rgb(56.,12.,37.),rgb(123.,17.,43.),rgb(186.,33.,51.),rgb(240.,40.,49.));
 ruby=mix(ruby,rgb(255.,87.,59.),smoothstep(.426,.532,value));
 vec3 citron=quatro(value,vec3(.202,.411,.652),rgb(60.,42.,31.),rgb(158.,126.,20.),rgb(220.,201.,30.),rgb(252.,231.,46.));
 citron=mix(citron,rgb(255.,248.,116.),smoothstep(.836,.957,value));
 vec3 jade=quatro(value,vec3(.277,.49,.691),rgb(24.,52.,56.),rgb(65.,103.,96.),rgb(125.,158.,133.),rgb(166.,207.,168.));
 jade=mix(jade,rgb(226.,239.,190.),smoothstep(.85,.974,value));
 vec3 peach=quatro(value,vec3(.272,.48,.612),rgb(98.,48.,45.),rgb(157.,84.,54.),rgb(218.,116.,51.),rgb(246.,149.,72.));
 peach=mix(peach,rgb(255.,175.,94.),smoothstep(.745,.806,value));
 peach=mix(peach,rgb(255.,228.,169.),smoothstep(.836,.916,value));
 if(lume)peach+=vec3(.0,.014,.055);
 vec3 print=mix(mix(mix(fabric,ruby,red),citron,lime),jade,mint);
 print=mix(print,peach,skin);
 print=mix(print,base,.165);
 if(uOrigin.w<0.)print=mix(base,print,.18);
 print=mix(ink*.86+base*.22,print,smoothstep(.042,.154,y));
 // Retícula diagonal presa à pose, com os pontos concentrados nas
 // meias-tintas. Sem textura de papel sobre pele, cabelo claro e olhos.
 vec2 paper=uPart.xy+uBasis.xy*uv.x+uBasis.zw*uv.y;
 vec2 screen=vec2(.866*paper.x+.5*paper.y,-.5*paper.x+.866*paper.y)/2.21;
 vec2 f=fract(screen)-.5;
 float dotSize=.236+.024*clamp((.4-y)*5.,-1.,1.);
 float dots=1.-smoothstep(dotSize-.131,dotSize+.146,length(f));
 float range=smoothstep(.082,.17,y)*(1.-smoothstep(.526,.747,y));
 float cloth=range*(1.-max(skin,mint))*(1.-upper*.78);
 print=mix(print,ink,dots*cloth*(1.-lime)*(.48-.32*red));
 // Bisel fino no lado exposto ao sol e recorte violeta na contraluz.
 // A luz vem do mesmo lado do palco para as duas orientações do atlas.
 float back=(1.-away.a)*smoothstep(.58,.99,nearSun.a);
 float edgeSun=(1.-nearSun.a)*smoothstep(.48,.98,away.a);
 float sunLip=clamp(edgeSun-.58*line,0.,1.);
 float relief=smoothstep(.29,.62,y-tone(nearSun.rgb))*
              smoothstep(.32,.72,tone(away.rgb))*(1.-line);
 float high=smoothstep(.623,.815,value)*skin*smoothstep(.10,.399,-crest+.16*max(0.,-form));
 float cut=smoothstep(.19,.32,-form)*smoothstep(.255,.6,y)
          *(1.-line)*nearSun.a*away.a;
 vec3 rimLight=mix(rgb(255.,119.,56.),rgb(255.,235.,158.),smoothstep(.22,.7,y));
 print*=mix(vec3(.895,.845,.99),vec3(1.04,1.02,.98),day);
 print+=vec3(.108,.063,.087)*(1.-day)*depth;
 print=mix(print,vec3(.55,.36,.59),back*.43*(1.-line));
 print=mix(print,rimLight,clamp(.965*sunLip+.15*relief+.27*cut,0.,.96));
 print=mix(print,rgb(255.,242.,192.),high*.79);
 print=mix(print,ink,line*.81);
 return clamp(print,0.,1.);
}

 void main(){
  vec2 uv=registrar(baseUV);
  // Mesmas duas dobras da simulação. A raiz fica fixa, a ponta acompanha o impulso.
  if(uFold.x!=0.){
   bool vertical=uFold.x<0.;
   vec2 st=(uv-uCloth.zw)/(1.-2.*uCloth.zw);
   vec2 q=vertical?st.yx:st;
   float h=q.x/abs(uFold.x);
   if(h>=0.&&h<1.){
    float shift=h<.5?mix(uCloth.x,uCloth.y,2.*h):uCloth.y*(2.-2.*h);
    if(uFold.w>.5){
     float endY=uFold.z+mix(.128,.061,smoothstep(.30,.95,h));
     float weight=1.-smoothstep(uFold.z-.045,endY,q.y);
     q.y-=shift*weight;
    }else{
     float pos=q.y-shift;
     if(pos>=uFold.y&&pos<=uFold.z)q.y=pos;
     else if(q.y>=uFold.y&&q.y<=uFold.z)q.y=-1.;
    }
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
  if(abs(uOrigin.w)>2.5){
   // O contorno e o sol já estão nos desenhos novos.
   // As luzes dos golpes e as reações continuam dinâmicas.
   // Recuperar a separação entre tinta e cor somente nas células pequenas.
   // Reusar as quatro amostras do contorno. Excluir bordas alfa e flashes.
   if(abs(uOrigin.w)>6.5 && a>.98 && min(min(west.a,east.a),min(top.a,bot.a))>.98){
     vec3 detail=src.rgb-.25*(west.rgb+east.rgb+top.rgb+bot.rgb);
     c=clamp(c+clamp(.36*detail,vec3(-.048),vec3(.048))*(1.-max(uGel.w,uPulse.w)),0.,1.);
   }
   c=mix(c,vec3(.055,.039,.104),line*.49);
  }else if(abs(uOrigin.w)>.5){
   vec3 paint=tintaSolar(src.rgb/max(.001,a),uv,p,line,west,east,top,bot);
   c=mix(paint,c,clamp(max(uGel.w,uPulse.w*1.8),0.,1.));
  }else{
  // Repinta somente uma fração da luminância para preservar os olhos e as dobras.
  c+=(band-y)*.18*smoothstep(.08,.24,y);
  c*=mix(vec3(.90,.91,.99),vec3(1.045,1.02,.99),smoothstep(.11,.49,y));
  c=mix(c,vec3(.036,.017,.073),line*.64);
  // Luz de cena vinda do alto e preenchimento frio junto ao chão.
  float topLight=smoothstep(35.,250.,-p.y);
  float rim=clamp(dot(grad,vec2(uOrigin.z,-.78)),0.,1.);
  c*=mix(vec3(.914,.932,.978),vec3(1.035,1.022,1.005),topLight);
  c+=uKey.rgb*(rim*.34+lit*.054+topLight*.032)*uKey.a;
  }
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
  const side=1-e.side,d=fight.active(side),id=e.endeavor?0:e.move==='sol'?6:e.id;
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
 uniform vec4 uBase,uSpan,uFloor,uPasso;
 varying vec2 at;
 varying float altitude;
 void main(){
   at=vec2(aPosition.x+(aPosition.x*2.-1.)*abs(uPasso.x),aPosition.y);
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
 ${apoioUV}
 void main(){
   if(altitude<0.)discard;
   float lift=smoothstep(0.,390.,altitude);
   vec2 stepUV=uBase.zw*(.62+3.7*lift);
   vec2 pos=registrar(at);
   float coverage=.36*texture2D(uBody,pos).a;
   coverage+=.16*(texture2D(uBody,pos+stepUV).a+texture2D(uBody,pos-stepUV).a
     +texture2D(uBody,pos+vec2(stepUV.x,-stepUV.y)).a+texture2D(uBody,pos+vec2(-stepUV.x,stepUV.y)).a);
   gl_FragColor=vec4(uShade.rgb,1.)*(coverage*uShade.w*(1.-.69*lift));
 }`;
const inks=[0x1a1020,0x0c1125,0x241325,0x151d36];
function floorMesh(row,geometry,program){
 const params=new P.UniformGroup(Object.fromEntries(['uBase','uSpan','uFloor','uShade','uPasso'].map(k=>[k,{type:'vec4<f32>',value:new Float32Array(4)}])));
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
 const sunset=V.LuzOnze.mode(f);
 const key=(arena.stage%2?-1:1)*(sunset ? .79 : .43);
 const drift=light?Math.max(-.89,Math.min(.89,(f.x-light.x)/160)):key;
 const slope=(key+(drift-key)*strength)*f.dir;
 const depth=sunset ? .145 : .16+Math.abs(slope)*.083;
 // A matriz já contém a orientação do corpo. A base permanece no piso.
 const hx=x+(f.y-y)*slope,hy=f.y+2+(f.y-y)*depth;
 const sx=-slope*m.a-depth*m.c,sy=-slope*m.b-depth*m.d;
 set(u.uBase,m.e+m.a*hx+m.c*hy,m.f+m.b*hx+m.d*hy,1/source.width,1/source.height);
 set(u.uSpan,m.a*ax+sx*ay,m.b*ax+sy*ay,m.a*bx+sx*by,m.b*bx+sy*by);
 set(u.uFloor,-y,-ay,-by,0);
 color(u.uShade,sunset?0x18132f:inks[arena.stage]||inks[0],fx*((sunset ? .57 : .37)+.15*strength)*(1-.79*cap(f.y/365)));
 apoio(u.uPasso,row.passo);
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
  // A dupla inicial pode ocupar cerca de 141 MiB antes da primeira troca.
  // Reservar espaço para esquivas, lançamentos e reações sem expulsar o
  // início do combo durante o próprio combo. O teto não pré-aloca memória.
  this.maxBytes=(ram>=8?192:ram<=4?32:68)*1024*1024;
  this.misses=0;
  // O início da fila é o recorte que passou mais tempo sem aparecer.
  // A remoção não percorre as centenas de células da dupla.
  this.first=null;this.last=null;
  for(let index=0;index<2;index++){
   const params=new P.UniformGroup(Object.fromEntries(['uOrigin','uAxes','uLight','uKey','uSource','uMark','uContact','uTint','uPart','uBasis','uMargins','uInverse','uPulse','uGel','uWarm','uHot','uRim','uAura','uHue','uFold','uCloth','uPasso'].map(k=>[k,{type:'vec4<f32>',value:new Float32Array(4)}])));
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
    // O rastro mantém a amostragem da folha original. Só o Pixi reutiliza
    // o recorte, evitando diferenças de cor nas bordas da silhueta.
    if(!row.direct)return row.original.apply(this,arguments);
   };
   row.record.eclipseFold=(c,img,b,vertical,L,low,high,tip,mid,continuo=false)=>{
    row.frameOf.call(c,img,b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
    row.pieces=3+Number(low>0)+Number(high<1);
    const shift=L*(vertical?b[7]/b[6]:b[6]/b[7]);
    set(params.uniforms.uFold,vertical?-L:L,low,high,0);
    set(params.uniforms.uCloth,tip*shift,mid*.5*shift,0,0);
    if(continuo){row.pieces=0;row.folded=true;return row.direct?null:row.original;}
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
  row.passo=null;
  if(direct&&b.globalAlpha===1&&b.filter==='none'){
   const q=V.Cartum?.Passada28?.gpu(f);
   if(q){
    if(opts?.mirrorSkin){b.save();b.filter='hue-rotate(144deg) saturate(1.2)'}
    row.frameOf.call(b,q.im,0,0,q.im.width,q.im.height,q.x,q.y,q.w,q.h);
    if(opts?.mirrorSkin)b.restore();
    row.passo=q;
    const {key,x,y,w,h}=q;
    (V.Cartum.last??=[])[f.side]={key,x,y,w,h,origem:key,smear:false};
    return true;
   }
  }
  row.original=b.drawImage;b.drawImage=row.record;
  try{V.drawFighter(b,f,time,opts)}finally{b.drawImage=row.original}
  if(!direct)return false;
  if(row.simple&&row.count===1)return true;
  // Máscaras e montagens de várias peças preservam a ordem e os recortes.
  b.save();b.resetTransform();b.clearRect(0,0,b.canvas.width,b.canvas.height);b.restore();
  V.drawFighter(b,f,time,opts);
  return false;
 }
 unlink(tile){
  if(tile.prev)tile.prev.next=tile.next;else this.first=tile.next;
  if(tile.next)tile.next.prev=tile.prev;else this.last=tile.prev;
  tile.next=tile.prev=null;
 }
 recent(tile){
  if(tile===this.last)return;
  if(tile.prev||tile.next)this.unlink(tile);
  tile.prev=this.last;
  if(this.last)this.last.next=tile;else this.first=tile;
  this.last=tile;
 }
 remove(tile){
  const slots=this.cache.get(tile.image);
  slots.delete(tile.key);
  if(!slots.size)this.cache.delete(tile.image);
  this.unlink(tile);this.bytes-=tile.bytes;tile.tex.destroy(true);
 }
 tile(r){
  let slots=this.cache.get(r.im);
  if(!slots){slots=new Map();this.cache.set(r.im,slots)}
  let tile=slots.get(r.key);
  if(tile){tile.time=this.stamp;this.recent(tile);this.hitCount++;return tile.tex}
  this.misses++;
  const img=document.createElement('canvas');img.width=Math.ceil(r.sw)+4;img.height=Math.ceil(r.sh)+4;
  // Cada recorte é escrito uma vez e lido pelo Pixi. Evitar uma segunda
  // superfície acelerada por pose além da textura que já está na GPU.
  const ctx=img.getContext('2d',{willReadFrequently:true});ctx.filter=r.filter;
  ctx.drawImage(r.im,r.sx,r.sy,r.sw,r.sh,2,2,img.width-4,img.height-4);
  const tex=P.Texture.from(img,true);
  tile={image:r.im,key:r.key,time:this.stamp,tex,bytes:img.width*img.height*4,prev:null,next:null};
  slots.set(r.key,tile);this.bytes+=tile.bytes;this.recent(tile);
  return tex;
 }
 // Consultar somente desenhos sem dependência da página ou do estado da
 // partida. O contexto de leitura intercepta drawImage antes da rasterização.
 // Assim, as caixas e as folhas são as mesmas usadas pelo desenho normal.
 async prepararBases(ids,continua){
  if(!V.Eclipse?.ready||!V.prefs.eclipse||!V.Pulso?.records||!continua())return;
  const espelho=ids.length===2&&ids[0]===ids[1];
  const titulares=[...new Set(ids)],fontes=new Map(),fila=[],opcoes=[];
  const custo=this.maxBytes*(this.maxBytes>=128*1048576?.40:.24);
  let saldo=Math.min(custo,this.maxBytes*.65-this.bytes);
  if(saldo<=0)return;
  const skin='hue-rotate(144deg) saturate(1.2)';
  // Grupo zero conserva a ordem dos primeiros passos. Nos outros grupos,
  // pontuar uma célula compartilhada só uma vez por gesto. Um lutador
  // pesado não deve esgotar a fila repetindo uma pose durante o preparo.
  let grupo=0;
  const add=(im,b)=>{
   if(!im||!b)return;
   const [sx,sy,sw,sh]=b;
   if(!(sw>0&&sh>0))return;
   const bytes=(Math.ceil(sw)+4)*(Math.ceil(sh)+4)*4;
   const prefix=sx+'_'+sy+'_'+sw+'_'+sh+'_';
   let vistos=fontes.get(im);
   if(!vistos)fontes.set(im,vistos=new Map());
   const anterior=vistos.get(prefix);
   if(anterior){anterior.grupo=Math.min(grupo,anterior.grupo);anterior.usos++;return}
   const filtros=espelho?['none',skin]:['none'];
   const faltam=filtros.filter(filter=>!this.cache.get(im)?.has(prefix+filter));
   if(!faltam.length)return;
   const item={im,sx,sy,sw,sh,prefix,grupo,usos:1,faltam,bytes:bytes*faltam.length};
   vistos.set(prefix,item);opcoes.push(item);
  };
  const rec=(id,name)=>{
   const r=V.Pulso.records[id]?.[name];
   if(r?.im?.naturalWidth)add(V.Prisma.fonte(r.im),r.b??V.novaFrames?.[id]?.[r.nova]);
  };
  const hd=(id,n)=>{
   const box=V.hd?.boxes[id]?.[n],art=V.hd?.sheets[box?.[0]];
   if(art?.naturalWidth)add(V.Prisma.fonte(art),box.slice(1));
  };
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.drawImage=(im,...b)=>{if(b.length===8)add(im,b)};
  // Alternar os titulares antes de gastar a cota com as posturas extras.
  for(let i=0;i<4;i++)for(const id of titulares)
   V.drawIgnicao?.(c,{id,t:i*5,state:'walk',y:0,vx:1,dir:1},0,{});
  for(let i=0;i<4;i++)for(const id of titulares){
   if(id)rec(id,'guard'+i);
   else if(V.Brasa?.sheets.guard?.naturalWidth){
    const im=V.Prisma.fonte(V.Brasa.sheets.guard);
    const w=(im.naturalWidth||im.width)/2,h=(im.naturalHeight||im.height)/2;
    add(im,[i%2*w,(i>>1)*h,w,h]);
   }
   if(!id&&i<3)hd(id,i);
  }
  // O avanço clássico contém recortes que não aparecem nas tabelas de
  // ataques. A mesma consulta funciona no espelho e nas duas direções.
  for(const vx of [1,-1])for(let t=0;t<V.rules.dash;t++)for(const id of titulares)
   V.drawIgnicao?.(c,{id,state:'dash',t,dir:1,vx,y:0},0,{});
  grupo=2;
  // Início e fim de deslocamento, inclusive a recuperação curta da troca
  // de direção. A corrida e o avanço usam pranchas diferentes da caminhada.
  for(const id of titulares){
   rec(id,'light0');
   rec(id,id?'esquiva3':'passos0');
   for(const name of V.Pulso.score?.[id]?.rush?.[0]?.slice(0,2)||[])rec(id,name);
   const art=V.Arrasto?.art?.[id];
   if(art?.naturalWidth)for(const k of ['dash','back'])add(V.Prisma.fonte(art),V.fichasArrasto[id]?.[k]);
  }
  for(let i=0;i<4;i++)for(const id of titulares){
   if(id===3)hd(id,4+i);
   if(!id)rec(id,'passos'+i);
   else rec(id,'move'+i);
  }
  for(const [zone,tier] of [['mid','heavy'],['mid','light'],['high','light'],['low','light']])for(const id of titulares){
   grupo=tier==='heavy'?1:2;
   const recoil={kind:'hit',duration:18,age:0,hold:5,born:0,dir:1,tier,zone};
   V.Tempera?.draw(c,{id,state:'hit',recoil,t:0,dir:-1,y:0,remaining:18},{});
  }
  // As esquivas não começam na primeira célula da folha. Consultar a
  // própria tabela do movimento, sem alterar o relógio de um lutador.
  for(const id of titulares){
   for(const backstep of [false,true]){
    const indices=new Set();
    for(let t=0;t<16;t++){
     const pose=V.Passos?.pose({id,t,state:'dash',rupturaDodge:'ground',backstep,y:0});
     if(pose?.[0]==='desvio'+id)indices.add(pose[1]);
    }
    grupo=backstep?3:2;
    for(const i of indices)rec(id,'desvio'+i);
   }
   for(let i=0;i<9;i++){
    grupo=2;
    for(const nome of ['curva','salto','retomada'])rec(id,nome+i);
    grupo=3;
    for(const nome of ['passagem','reacao','guarda'])rec(id,nome+i);
   }
  }
  // Ler as três fases dos golpes, inclusive as ligações entre folhas.
  // Seis e Fluxo já reservam as células de tinta e de impacto em seguida.
  const normais={P1:'light',P2:'medium',P3:'heavy',AP1:'airLight',AP2:'airMedium',AP3:'airHeavy',
   K1:'light',K2:'medium',K3:'heavy',AK1:'airLight',AK2:'airMedium',AK3:'airHeavy'};
  for(const id of titulares){
   const book=V.Pulso.routes?.[id],ink=V.ImpulsoElenco;
   const prep=id?ink?.plan[id]:V.Impulso?.plan;
   const volta=id?ink?.retreat[id]:V.Impulso?.retreat;
   const poder=id?ink?.wind[id]:V.Impulso?.wind;
   const selecionar=(fase,names,tecnica=false)=>{
    if(!names)return;
    let i=0;
    for(const name of new Set(names)){
     if(!name||name==='*')continue;
     grupo=fase===1&&tecnica?1:fase===2?3:2;
     if(fase===0&&i++===0&&tecnica)grupo=1;
     const b=V.seisFichas?.[id]?.[name],sheet=V.seisArte?.sheet[id];
     if(b&&sheet?.naturalWidth)add(V.Prisma.fonte(sheet),b);else rec(id,name);
    }
   };
   const vistos=new Set();
   for(const [tecla,key] of Object.entries(normais)){
    const track=V.seisArte?.tracks[id]?.[tecla];
    if(!track&&vistos.has(key))continue;
    if(!track)vistos.add(key);
    const path=book?.[key];
    selecionar(0,track?.[0]||prep?.[key]||path?.pre);
    selecionar(1,track?.[1]||[key+4]);
    selecionar(2,track?.[2]||volta?.[key]||path?.post);
   }
   for(const [key,seq] of Object.entries(V.Pulso.score?.[id]||{})){
    selecionar(0,poder?.[key]||seq[0],true);
    selecionar(1,seq[1],key!=='throw');selecionar(2,seq[2],true);
   }
  }
  // Com a mesma prioridade preferir sequências com mais poses por MiB.
  // As células compartilhadas recebem um desconto só na classificação.
  const peso=a=>a.bytes/Math.sqrt(a.usos);
  // Fora da abertura, priorizar recortes sem bitmap descomprimido.
  // Se a folha já está aberta, a textura pode ser construída sem WebP.
  const prioridade=a=>a.grupo&&a.im instanceof ImageBitmap?a.grupo+3:a.grupo;
  opcoes.sort((a,b)=>prioridade(a)-prioridade(b)||(a.grupo?peso(a)-peso(b):0));
  // O preparo final recebe a mesma lista de titulares. Reservar apenas
  // descritores de bitmaps abertos para o eventual saldo após Seis e Fluxo.
  // Uma partida cancelada não mantém suas imagens presas ao cache.
  const extras=[];
  for(const item of opcoes){
   if(item.bytes>saldo){
    if(item.im instanceof ImageBitmap)extras.push(item);
    continue;
   }
   saldo-=item.bytes;
   const {im,sx,sy,sw,sh,prefix}=item;
   for(const filter of item.faltam)fila.push({im,sx,sy,sw,sh,filter,key:prefix+filter});
  }
  // Consumir todos os recortes de uma mesma imagem em sequência. Isso
  // permite ao navegador soltar cada folha logo após a leitura.
  const porFonte=new Map();
  for(const r of fila){
   if(!porFonte.has(r.im))porFonte.set(r.im,[]);
   porFonte.get(r.im).push(r);
  }
  const pode=()=>continua()&&V.Eclipse.ready&&!V.Eclipse.failed;
  let prazo=performance.now()+5;
  const fontesEmFila=porFonte.entries();
  const preparar=async()=>{
   for(const [im,poses] of fontesEmFila){
    if(!pode())return;
    if(im.decode){
     try{await im.decode()}catch{continue}
     if(!pode())return;
    }
    for(const r of poses){
     this.renderer.texture.bind(this.tile(r).source,0);
     this.cache.get(r.im).get(r.key).preparado=this.stamp;
     if(performance.now()>prazo){
      await new Promise(resolve=>setTimeout(resolve,0));
      if(!pode())return;
      prazo=performance.now()+5;
     }
    }
   }
  };
  // Sobrepor a descompressão da próxima folha à leitura da atual.
  await Promise.all([preparar(),preparar()]);
  if(pode()&&extras.length)(this.saldos??=new WeakMap()).set(ids,extras);
 }
 // Usar somente as lâminas que a dupla já possui. A preparação é opcional,
 // cancelável e não expulsa poses da partida anterior para gerar espaço.
 async antecipar(ids,continua){
  if(!V.Eclipse?.ready||!V.prefs.eclipse||!V.Pulso?.records)return;
  const teto=Math.min(this.bytes+16*1048576,this.maxBytes*.72);
  const extras=this.saldos?.get(ids);
  this.saldos?.delete(ids);
  let prazo=performance.now()+3,restante=Math.min(this.maxBytes*.36,(V.recursos?.otimizar?48:24)*1048576);
  const dupla=[...new Set(ids)];
  const nomes=['passagem0','salto0','salto2','salto4','reacao0','reacao1','guarda0',
   'light0','medium0','light4','medium4','airHeavy0','airHeavy4','preparo0','ataque0','retomada0'];
  const pode=()=>continua()&&V.Eclipse.ready&&!V.Eclipse.failed;
  const ceder=async()=>{await new Promise(resolve=>setTimeout(resolve,0));prazo=performance.now()+3};
  for(const nome of nomes)for(const id of dupla){
   if(!pode())return;
   const r=V.Pulso.records[id]?.[nome];
   if(!r?.im||!r.b)continue;
   const im=V.Prisma.atual(r.im)?.lamina;
   if(!im)continue;
   const [sx,sy,sw,sh]=r.b;
   if(this.bytes+(Math.ceil(sw)+4)*(Math.ceil(sh)+4)*4>teto)continue;
   this.tile({im,sx,sy,sw,sh,filter:'none',key:sx+'_'+sy+'_'+sw+'_'+sh+'_none'});
   if(performance.now()>prazo)await ceder();
  }
  if(extras)for(const {im,sx,sy,sw,sh,bytes,faltam,prefix} of extras){
   if(!pode())return;
   if(!im.width||this.bytes+bytes>teto)continue;
   for(const filter of faltam){
    const key=prefix+filter;
    if(!this.cache.get(im)?.has(key))this.tile({im,sx,sy,sw,sh,filter,key});
   }
   if(performance.now()>prazo)await ceder();
  }
  for(const slots of this.cache.values())for(const tile of slots.values()){
   if(!pode())return;
   if(tile.time!==this.stamp||tile.preparado===this.stamp||tile.bytes>restante)continue;
   this.renderer.texture.bind(tile.tex.source,0);
   restante-=tile.bytes;
   if(performance.now()>prazo)await ceder();
  }
 }
 forget(source){
  const slots=this.cache.get(source);
  if(!slots)return;
  for(const tile of slots.values())this.remove(tile);
 }
 begin(){
  this.used=0;this.stamp++;
  if(V.recursos?.otimizar&&this.bytes>this.maxBytes*.975){
   // Antecipar a limpeza fora do pico. Evitar uma varredura por faixa de idade.
   let count=0;
   while(this.first&&this.first.time<this.stamp-2){
    if(this.bytes<=this.maxBytes*.955||(++count>4&&this.bytes<=this.maxBytes))break;
    this.remove(this.first);
   }
  }else if(this.bytes>this.maxBytes){
   let age=270;
   while(this.bytes>this.maxBytes&&age>=0){
    for(const [source,slots] of this.cache){
     for(const [key,tile] of slots)if(this.stamp-tile.time>age){
       this.remove(tile);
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
  // Classificar a arte pelo tamanho real da célula. Uma margem
  // transparente ou o número do lutador não pode mudar a nitidez.
  const cartum=V.Cartum?.usa(row);
  const imagem=cartum&&(V.Cartum.tecido23?.origem(row.frame.im)??row.frame.im);
  const modo=cartum?(Math.max(imagem.width,imagem.height)>=410?3:7):V.LuzOnze.mode(f);
  set(u.uOrigin,m.e+x*m.a+y*m.c,m.f+x*m.b+y*m.d,(arena.stage%2?.62:-.62)*f.dir,modo*(row.simple&&row.count===1&&row.frame.filter?.startsWith('hue-rotate')?-1:1));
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
  apoio(u.uPasso,row.passo);
  if(row.passo)u.uMargins[0]=Math.max(u.uMargins[0],Math.abs(row.passo.dx));
  if(u.uFold[0]!==0){
   u.uFold[3]=f.id===0&&V.Cartum?.usa(row)&&u.uFold[0]>0&&u.uFold[1]===0?1:0;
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
