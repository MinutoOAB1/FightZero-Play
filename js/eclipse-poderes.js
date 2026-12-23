// Véspera • Eclipse. Ornamentos de primeiro plano ancorados às pranchas da
// Integral. A luta decide se e onde existem os golpes, inclusive em espelho.
// Nenhuma atualização autônoma ou sorteio de partículas entre desenhos.
(()=>{
 'use strict';
 const V=globalThis.V,{sin,cos,PI,sqrt,floor,min,max,abs}=Math;
 const clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),frac=x=>x-floor(x);
 const tones=[
   [0xff4319,0xffae38,0xffed9a], [0x2699ff,0x80ffff,0xf5fdff],
   [0xf26612,0xffb334,0xffdd8a], [0x44e4c5,0xc0ff70,0xeaffdc],
   [0x955aff,0xdf83ff,0xf1daff], [0xf52686,0x5aeaff,0xffeffb]
 ];
 const seed=Float32Array.from({length:512},(_,i)=>frac(sin(i*69.787+20.41)*5432.917));
 const tags=new Set(['special','rush','skill','team','super','link','ruin','fallFinish','assist','alt']);
 const budget=16,capacity=320;
 // Uma malha retangular segue a direção do traço. O parâmetro uPerfil.x é
 // constante em todos os fragmentos do traço, compartilhando um programa.
 const vertex=`
 precision highp float;
 attribute vec2 aPosition;
 uniform vec4 uReta;
 uniform vec4 uNormal;
 varying vec2 v;
 void main(){
   v=vec2(aPosition.x,2.*aPosition.y-1.);
   // Cada faixa detalhada possui 12 seções. As duas pontas permanecem
   // presas às coordenadas da pose. A deformação só afeta a luz do golpe.
   float arch=4.*v.x*(1.-v.x);
   float span=1.+uNormal.w*(.19*arch-.38*abs(v.x-.5));
   vec2 p=uReta.xy+uReta.zw*v.x+uNormal.xy*(span*v.y+uNormal.z*arch);
   gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);
 }
 `;
 const fragment=`
 precision highp float;
 varying vec2 v;
 uniform vec4 uPerfil;
 uniform vec4 uNormal;
 float peak(float p,float r){return 1.-smoothstep(r*.61,r,abs(p));}
 float zig(float p){return abs(fract(p)-.5)*2.;}
 float key(float i){i=fract(i*.1739);return fract(i*(i+7.1)*13.33)-.5;}
 float grain(float x,float t){
   float n=floor(x)+t;
   return mix(key(n),key(n+1.),fract(x));
 }
 // Línguas de fogo recortadas com borda dupla.
 vec3 brasa(float x,float y,float t){
   float w=x*(1.-x);
   float a=sin(13.*x-t*.48)*.17+sin(37.*x+t*.54)*.058;
   float r=y+a+.07*sin(y*9.+x*16.-t*.81);
   float h=.045+(1.+.42*sin(23.*x-t*.82))*w*.88;
   float z=peak(r,h);
   float edge=peak(abs(r)-h,.045);
   float filament=peak(y-a*1.3-.28,.04)*peak(x-.64,.34);
   return vec3(.94,.13,.01)*(peak(r,h+.163)*.57+filament)
        +vec3(1.,.44,.025)*(z+edge*.91)+vec3(.99,.97,.43)*peak(r+.01,h*.49);
 }
 // Facetas com uma aresta branca sobre o plano de sombra azul.
 vec3 gelo(float x,float y,float t){
   float a=abs(y+.12),w=.043+.338*zig(x*4.3);
   float cut=1.-smoothstep(w,w+.024,a);
   float ix=zig(x*4.3+y*.74);
   float f=peak(ix-.48,.075)*cut+peak(a-w,.026);
   float spec=peak(x-.06*y-.011-fract(t*.027),.092);
   float bars=peak(y-.51,.018)*peak(x-.52,.43);
   return mix(vec3(.06,.26,.93),vec3(.35,.93,1.),step(.55,ix))*(cut*.63)
      +vec3(.61,1.,1.)*(f*.89+bars+spec*peak(y,.68))+vec3(.89,1.,1.)*peak(a,.037);
 }
 // Fraturas imóveis com fendas incandescentes.
 vec3 falha(float x,float y,float t){
   float split=grain(x*10.,18.)*.48+grain(x*23.,5.)*.18;
   float k=y+split,w=.5+.5*zig(x*9.-.23);
   float z=peak(k,.072*w),u=peak(k+.26-.64*fract(x*4.),.032)*peak(y,.51);
   return vec3(1.,.21,.02)*(.67*peak(k,.31*w)+u)+vec3(1.,.71,.14)*(z+u*.44)
      +vec3(1.,.96,.71)*(peak(k,.023)*(.71+.27*sin(t*.25-9.*x)));
 }
 // Três lâminas em fases distintas com recortes na ponta.
 vec3 vento(float x,float y,float t){
   float l=6.28*x-t*.22;
   float b=.24*sin(l),w=.06+.085*(1.+cos(l+.75));
   float m=y-b;
   float tip=peak(y+.32+.17*cos(l),.023)*smoothstep(.25,.49,zig(2.*x-.029*t));
   float tail=peak(y-.21-.18*sin(l-1.),.04);
   return vec3(.03,.93,.78)*peak(m,w+.22)*.44+vec3(.65,1.,.63)*peak(m,w)*.78
      +vec3(.94,1.,.84)*(peak(m+.79*w,.021)+tail*.9+tip);
 }
 // Losangos espelhados que repetem o ritmo do golpe.
 vec3 eco(float x,float y,float t){
   float p=zig(4.*x-t*.017),m=abs(y);
   float edge=m-.53*(1.-p);
   float h=peak(edge,.045);
   float z=peak(edge+.18,.025)*peak(p,.58);
   return vec3(.51,.13,1.)*(.59*peak(edge,.18)+.77*peak(y,.13))
      +vec3(.94,.54,1.)*(h+.47*peak(y-.23*sin(9.*x+t*.31),.038))
      +vec3(.87,.98,1.)*(z+peak(y,.028));
 }
 // Dois polos elétricos com ramificações a cada dois passos de luta.
 vec3 raio(float x,float y,float t){
   float q=37.*floor(.5*t),w=peak(x-.49,.5);
   float bolt=y+w*(grain(7.*x,q)*.6+grain(20.*x,q+9.)*.31);
   float branch=bolt-w*(.35+.51*grain(x*13.,q+17.));
   float fork=bolt+w*(.49+.33*grain(x*19.,q+3.));
   return vec3(1.,.05,.38)*(.82*peak(bolt,.21)+.75*peak(branch,.095))
      +vec3(.99,.62,.87)*peak(bolt,.052)+vec3(.17,.94,1.)*peak(branch,.031)
      +vec3(.9,.99,1.)*peak(bolt,.023)
      +vec3(.19,.82,1.)*peak(fork,.022)*smoothstep(.32,.66,x)*w;
 }
 void main(){
   float x=v.x,t=uPerfil.y,id=uPerfil.x;
   float shape=4.*x*(1.-x);
   float y=v.y-uPerfil.w*shape;
   vec3 e;
   if(id<.5)e=brasa(x,y,t);
   else if(id<1.5)e=gelo(x,y,t);
   else if(id<2.5)e=falha(x,y,t);
   else if(id<3.5)e=vento(x,y,t);
   else if(id<4.5)e=eco(x,y,t);
   else e=raio(x,y,t);
   float fade=smoothstep(0.,.39,shape)*(1.-smoothstep(.82,1.,abs(v.y)))*uPerfil.z;
   vec3 c=min(e,vec3(1.))*fade;
   gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));
 }
 `;
 function pointTexture(P){
   const image=document.createElement('canvas');image.width=96;image.height=20;
   const c=image.getContext('2d'),g=c.createLinearGradient(0,0,96,0);
   g.addColorStop(0,'#ffffff00');g.addColorStop(.48,'#ffffff96');g.addColorStop(.74,'#ffffff');g.addColorStop(1,'#ffffffcc');
   c.fillStyle=g;c.beginPath();c.moveTo(1,10);c.lineTo(65,2);c.lineTo(95,10);c.lineTo(59,18);c.fill();
   return P.Texture.from(image,true);
 }
 class EclipsePoderes{
   constructor(world,renderer){
     const P=window.PIXI;
     this.P=P;this.world=world;this.group=new P.Container();world.addChild(this.group);
     this.program=P.GlProgram.from({name:'Eclipse • afinidades',vertex,fragment});
     this.geometry=new P.MeshGeometry();this.bank=[];
     const positions=[],indices=[];
     for(let i=0;i<=12;i++){
       positions.push(i/12,0,i/12,1);
       const j=2*i;
       if(i)indices.push(j-2,j-1,j,j,j-1,j+1);
     }
     this.ribbon=new P.MeshGeometry({positions:new Float32Array(positions),
       uvs:new Float32Array(positions),indices:new Uint32Array(indices)});
     const texture=pointTexture(P);
     this.sparks=new P.ParticleContainer({texture,blendMode:'add',dynamicProperties:{position:true,vertex:true,rotation:true,color:true,uvs:false}});
     this.dots=Array.from({length:capacity},()=>new P.Particle({texture,anchorX:.5,anchorY:.5,alpha:0}));
     this.group.addChild(this.sparks);
     // Reserva flexível. Um único lado pode usar tudo. Se ambos disputarem
     // a última vaga, substitui-se a cauda de menor prioridade do lado majoritário.
     this.slots=[new Uint16Array(capacity),new Uint16Array(capacity)];
     this.traces=[new Uint16Array(budget),new Uint16Array(budget)];
     this.occupied=new Uint16Array(4);
     this.side=0;
     this.stats={discarded:[0,0],peakDots:0,peakTraces:0};
     this.count=this.used=0;this.clear();
   }
   allocate(dot){
     const side=this.side,me=side+(dot?0:2),other=me^1;
     const ids=dot?this.slots:this.traces,size=dot?capacity:budget;
     const taken=this.occupied;
     let index=dot?this.count:this.used;
     if(index<size){
       if(dot)this.count++;else this.used++;
     }else{
       if(taken[me]>=size/2){this.stats.discarded[side]++;return -1}
       this.stats.discarded[side^1]++;
       index=ids[side^1][--taken[other]];
     }
     ids[side][taken[me]++]=index;
     return index;
   }
   clear(){
     this.group.visible=false;
     this.occupied.fill(0);
     this.used=this.count=0;
   }
   slot(){
     const P=this.P,buffer=new P.UniformGroup({
       uReta:{type:'vec4<f32>',value:new Float32Array(4)},
       uNormal:{type:'vec4<f32>',value:new Float32Array(4)},
       uPerfil:{type:'vec4<f32>',value:new Float32Array(4)}
     });
     const shader=new P.Shader({glProgram:this.program,resources:{params:buffer}});
     const mesh=new P.Mesh({geometry:this.ribbon,shader});mesh.blendMode='add';
     this.group.addChildAt(mesh,this.bank.length);
     this.bank.push({mesh,buffer});
     return this.bank[this.bank.length-1];
   }
   // x,y são coordenadas de luta, com o piso em zero e altura negativa.
   trace(id,x,y,X,Y,width,k,bend=0,phase=0){
     if(k<.01)return;
     const dx=X-x,dy=Y-y,l=sqrt(dx*dx+dy*dy);
     if(l<3)return;
     const nx=-dy/l*width,ny=dx/l*width;
     const index=this.allocate(false);
     if(index<0)return;
     const slot=this.bank[index]||this.slot(),m=this.m;
     slot.mesh.visible=true;
     const u=slot.buffer.uniforms,A=u.uReta,B=u.uNormal,C=u.uPerfil;
     A[0]=m.a*x+m.c*y+m.e;A[1]=m.b*x+m.d*y+m.f;
     A[2]=m.a*dx+m.c*dy;A[3]=m.b*dx+m.d*dy;
     B[0]=m.a*nx+m.c*ny;B[1]=m.b*nx+m.d*ny;
     B[2]=this.detail?bend*.64:0;B[3]=this.detail?1:0;
     C[0]=id;C[1]=this.t+phase;C[2]=clamp(k*this.fx)*(.69+.31*this.flash);C[3]=bend-B[2];
     slot.buffer.update();
   }
   dot(x,y,w,h,a,color,k){
     if(k<.022)return;
     const index=this.allocate(true);
     if(index<0)return;
     const p=this.dots[index];
     p.x=x;p.y=y;p.rotation=a;p.scaleX=w/96;p.scaleY=h/20;p.tint=color;p.alpha=clamp(k*this.fx);
   }
   // No fogo o vento puxa as cinzas para cima. O basalto perde altura e cai.
   stream(id,x,y,dx,dy,h,k,n=21){
     const col=tones[id],t=this.t,A=Math.atan2(dy,dx),ice=id===1,rock=id===2;
     const amount=floor(n*this.fx);
     for(let i=0;i<amount;i++){
       const u=frac(seed[5*i]+t*(.016+.036*seed[2*i+1])),a=sin(u*PI);
       const size=2+seed[3*i+3]*4,q=(seed[i+9]-.5)*2;
       let X=x+dx*u-h*.29*q*u,Y=y+dy*u+q*h*(.16+u*.84),angle=A;
       if(id===0){Y-=u*u*64;angle-=cos(A)*u*.93}
       else if(ice){Y+=u*u*24;angle+=u*1.33}
       else if(rock){Y=min(-4,Y-.64*h*a+72*u*u);angle=u*4.9+q}
       else if(id===3){
         const phi=u*PI*2+q*PI+t*.075;
         X+=cos(phi)*h*.29*a;Y+=sin(phi)*h*.49*a;
         angle=Math.atan2(dy+cos(phi)*h*2.7,dx-sin(phi)*h*1.7);
       }
       else if(id===4){
         const echo=floor(u*4)/4;
         X=x+dx*echo+(X-x-dx*echo)*.45;
         Y+=sin(echo*PI*3+q)*h*.3;angle=PI*.25+echo*.6;
       }
       else {angle+=q*.38;Y+=sin(t*.57+i)*h*.13}
       const w=rock?size*2.6:ice?size*3.7:size*(id===4?2:4.6);
       this.dot(X,Y,w,rock||id===4?size*1.64:size*.87,angle,col[i%3],k*a);
       if((ice||id===4)&&i%4===0)this.dot(X,Y,w*.76,1.65,angle+PI*.5,0xf6fcff,a*k);
     }
   }
   // Arcos de estilhaços. O contorno frontal é quebrado para não cobrir a pose.
   orbit(id,x,y,rx,ry,d,k,n=23){
     const amount=floor(n*this.fx),col=tones[id];
     for(let i=0;i<amount;i++){
       const j=i%2?1:-1,a=seed[3*i]*PI*2+this.t*(.071+.036*seed[i])*j;
       const s=.81+.28*seed[5*i+1],depth=(1+sin(a))*.5,len=(id===3?39:19)*s;
       this.dot(x+rx*d*cos(a)*s,y+ry*sin(a)*s,len,1.5+3*depth,Math.atan2(ry*cos(a),-rx*d*sin(a)),col[i%3],k*(.28+.67*depth));
     }
   }

   // A marca da Convergência usa os mesmos alvos e limites de alcance da colisão.
   convergence(f,t,k,prep){
     const cv=f.convergence;if(!cv)return;
     const d=cv.dir,id=f.id,x=f.x,y=-f.y;
     const tip=V.Posturas?.tip(f),mao=V.Cartum?.emissao?.arena(f),tx=mao?.x??(x+d*(tip?.x??95)),ty=mao?.y??(y-(tip?.y??145));
     const q=ease((t+5)/6),a=k*prep,h=cv.aim;
     this.orbit(id,tx,ty,19+34*prep,32+17*prep,d,a,18);
     // Durante a pausa de ativação o gesto fica parado. O traço converge
     // para a mão, sem antecipar a coluna, a onda ou o alvo do ataque.
     if(q<1){
       const w=13+38*prep;
       this.trace(id,tx-d*w,ty+w*.61,tx+d*w,ty-w*.61,12+22*prep,
         (.13+.64*prep)*(1-q),.32*d);
     }
     if(id===0){
       this.trace(0,x-186*d,y-76,tx+d*44,ty+24,48,k*q,.16);
       this.trace(0,x-206*d,y-6,x+42*d,y-36,29,a*.76,-.17*d);
       this.stream(0,tx,ty,-d*275,67,100,a,37);
     }else if(id===1){
       const r=ease((t+6)/7);
       for(let i=-1;i<=1;i++){
         const X=h+i*70;
         this.trace(1,X+i*29,-383,X,-355+341*r,34,k*(i?.58:.89),0,i*4);
       }
       this.orbit(1,h,-8,105,13,d,a,25);
       this.stream(1,h,-358+311*r,30,78,83,a,26);
     }else if(id===2){
       const tail=cv.to-d*min(247,abs(cv.to-cv.origin));
       this.trace(2,tail,-20,cv.to,-9,29,k*q);
       this.trace(2,cv.to-d*69,-3,cv.to-d*13,-127,35,k*q,-d*.14);
       this.stream(2,cv.to-d*23,-56,-d*114,2,86,k*q,34);
       if(t<1)this.stream(2,tx,ty,-d*55,-30,41,a*.7);
     }else if(id===3){
       for(let i=0;i<3;i++){
         const v=frac(this.t*.035+i/3),Y=y-8-285*v,w=87+v*69;
         this.trace(3,x+d*(33-w),Y+28,x+d*(33+w),Y-34,53,k*sin(v*PI),d*.38,i*3);
       }
       this.orbit(3,x+d*34,y-158,147,118,d,k,34);
     }else if(id===4){
       const X=t<0?cv.origin:cv.to-d*146;
       this.trace(4,x+d*69,y-145,X+d*132,y-151,46,k*.81);
       this.trace(4,X-d*92,y-3,X+d*42,y-248,46,k*.64,d*.08);
       this.orbit(4,X,y-115,86,131,d,k,22);
     }else{
       const boost=cv.boost?1:.77;
       if(cv.boost&&t<2)this.trace(5,cv.node,-13,h,-122,57,k*.7);
       this.trace(5,tx,ty,h,-114,cv.top*.29,k*q*boost,.11*d);
       this.trace(5,h,-36,h,-cv.top,42,k*q*boost,-.17);
       this.orbit(5,h,-112,98*boost,96*boost,d,a,27);
       this.stream(5,h,-110,(tx-h)*.83,ty+110,60,k*q,35);
     }
   }
   fighter(f,recipient){
     if(f.endeavor)return V.Chama29?.particles(this,f);
     const m=f.move;
     if(!m||!tags.has(m.id)||f.state!=='attack')return;
     const id=f.id,tag=m.id,t=f.t-m.startup,d=f.dir,x=f.x,y=-f.y;
     const cv=tag==='team';
     const freeze=cv?V.rules.teamFreeze:tag==='super'||tag==='link'?V.rules.bigFreeze:0;
     const clock=f.t===0?-min(this.stop,freeze):f.t;
     const prep=freeze ? .12+.88*ease((clock+freeze)/(freeze+.84*m.startup)) : ease((f.t+1)/max(2,m.startup*.84));
     const q=ease((t+5)/5);
     const k=prep*(1-ease((t-m.active)/(cv?11:9)));
     if(k<.008)return;
     if(cv){this.convergence(f,t,k,prep);return}
     const mao=id===0?V.Cartum?.emissao?.arena(f):null;
     if(tag==='super'||tag==='link'||m.ender){
       if((id===0||id===3)&&tag==='super'&&!f.landed)return;
       const down=tag==='fallFinish',h=down?74:m.contact??146;
       const reach=min(m.range-16,m.ender?195:245);
       const X=mao?.x??(x+d*(58+(reach-58)*q)),Y=mao?.y??(y-(down?167-131*q:h));
       this.trace(id,x+d*25,y-(down?196:h-16),X,Y,down?49:66,k*.8,-.14*d);
       this.stream(id,X,Y,-d*(down?59:177),down?-120:37,53,k,26);
       if(!m.ender)this.orbit(id,X,Y,69,97,d,k);
       return;
     }
     if(m.type==='trap'||m.type==='pulse'||m.type==='shot'){
       const hand=k*(1-ease((t+1)/4)),X=x+d*(51+29*q),Y=y-151+(151-m.height)*q;
       if(hand>.008){
         this.orbit(id,X,Y,35,39,d,hand,15);
         this.trace(id,X-d*29,Y+24,X+d*24,Y-21,22,hand*.86);
       }
       return;
     }
     if(m.type==='shield'){
       // O Véu sai de Sael e se fecha sobre o titular que recebe a proteção.
       const X=x+d*38+q*((recipient?.x??x)-x),Y=y-121-q*((recipient?.y??f.y)-f.y);
       this.trace(4,X+d*29,Y-96,X+d*29,Y+96,27,k*.73,-d*.4);
       this.orbit(4,X,Y,62,114,d,k,28);return;
     }
     const second=tag==='rush'||tag==='assist'&&id!==4&&id!==2;
     const third=tag==='skill'||tag==='alt';
     const scale=m.air?.84:1;
     if(id===0){
       if(third){
         // A coluna enrola o lado externo do antebraço.
         const X=mao?.x??(x+d*112),H=mao?y-mao.y:88+232*q;
         this.trace(0,X,y-7,X+d*14,y-H,48,k,.27*d);
         this.trace(0,x+d*95,y-119,x+d*45,y-H-25,24,k*q*.77,.38*d,7);
         this.stream(0,X,y-34,-d*22,-H*.86,52,k,33);
       }else if(second){
         this.trace(0,x+23*d,y-110,mao?.x??(x+d*119),mao?.y??(y-131),34,k*q,.21*d);
         this.stream(0,mao?.x??(x+d*99),mao?.y??(y-126),-d*82,47,48,k,32);
       }else{
         const X=mao?.x??(x+d*(30+84*q)),Y=mao?.y??(y-(m.air?108:146-41*q));
         this.orbit(0,X,Y,49,53,d,k);
         this.trace(0,X-d*87,Y+33,X+d*56,Y-37,27,k,.38*d);
         this.stream(0,X,Y,-d*61,-9,31,k*.81,17);
       }
     }else if(id===1){
       const X=x+d*(68+q*277),Y=y-(m.air?115:175);
       this.trace(1,x+d*91,Y+9,X,Y-12,34,k);
       this.stream(1,X,Y,-d*183,19,41,k*q,27);
     }else if(id===2){
       if(tag==='rush'||tag==='assist'){
         const X=x+d*(43+45*q);
         this.trace(2,X+d*14,y-22,X+d*25,y-183,37,k*q,.24*d);
         this.stream(2,X,y-31,-d*196,2,54,k,26);
       }else{
         const X=x+d*(76+112*q),Y=y-(m.air?106:186);
         this.trace(2,X-56*d,Y+54,X+57*d,Y-39,33,k);
         this.stream(2,X,Y,-d*89,72,58,k,24);
       }
     }else if(id===3){
       if(third){
         const Y=y-137-69*ease(t/m.active);
         this.trace(3,x-d*72,Y+98,x+d*134,Y-92,88,k,.58*d);
         this.trace(3,x-d*61,Y-33,x+d*159,Y+34,93,k,-.56*d,4);
         this.orbit(3,x+d*48,Y,125,111,d,k,28);
       }else if(second){
         this.trace(3,x-d*184,y-18,x+d*79,y-79,35,k,.29*d);
         this.stream(3,x+d*98,y-46,-d*255,14,23,k,28);
       }else{
         const X=x+d*(69+27*q),Y=y-133*scale;
         this.trace(3,X-d*60,Y+78,X+d*69,Y-88,81,k,.47*d);
         this.orbit(3,X,Y,88,74,d,k,19);
       }
     }else if(id===4){
       const X=x+d*(73+62*q),Y=y-136;
       if(third){
         this.trace(4,x+d*68,y-215,x+d*118,y-37,51,k,.23*d);
         this.orbit(4,x+d*93,Y,43,106,d,k,21);
       }else if(second){
         this.trace(4,x-d*103,y-228,x-d*42,y-14,51,k*.87);
         this.trace(4,X,y-221,X+d*28,y-32,44,k,-.42*d);
         this.stream(4,X,Y,-d*229,19,57,k,23);
       }else{
         this.trace(4,X-63*d,Y+77,X+d*59,Y-82,54,k,-.27*d);
         this.orbit(4,X,Y,63,82,d,k);
       }
     }else if(id===5){
       const X=x+d*(62+q*83);
       this.trace(5,x+d*65,y-31,X+d*41,y-189,50,k,.24*d);
       this.trace(5,X,y-79,x+d*49,y-201,36,k*.82,-.31*d,5);
       this.stream(5,X,y-131,d*66,7,79,k,24);
     }
   }
   projectile(p){
     if(!p.move||!tags.has(p.move.id))return;
     const id=p.id,r=p.r,x=p.x,d=p.dir;
     const age=(p.move.life||Math.ceil(p.move.range/p.move.speed))-p.life;
     const k=min(1,p.life/5);
     if(p.kind==='trap'){
       const live=p.delay<=0&&!p.arming;
       this.orbit(5,x,-13,live?67:43,11,d,k*(live?1:.45),16);
       // A bobina não é ofensiva durante o aviso de colocação.
       if(live)this.trace(5,x-d*27,-5,x+d*24,-77,24,k*.77);
     }else if(p.kind==='pulse'){
       this.trace(id,x-3.15*r*d,-11,x+d*8,-16,r*.57,k*.83);
       this.stream(id,x,-26,-d*(85+min(age*8,76)),-19,37,k,20);
     }else if(p.kind==='shot'){
       const length=38+min(age*17,104);
       this.trace(id,x-length*d,-p.y,x+d*r*.42,-p.y,r*.83,k*.89);
       this.stream(id,x,-p.y,-d*length,0,23,k*.77,18);
     }
   }
   // Ecos do elemento seguem o defensor durante a reação e o voo.
   residue(arena,f){
     const h=V.EclipseCorpo?.mark(arena,f);
     if(!h)return;
     const {id,dir:d,t}=h,k=h.strength*(.76+.24*this.flash);
     const x=f.x+h.x*.36,y=-f.y-max(51,min(170,h.y*.57+47));
     if(id===0||id===6){
       const wind=d*(h.move==='rush'?53:17),up=h.rise;
       if(id===0){
         for(let i=-1;i<=1;i++){
           const u=x+i*38,v=y+29+sin(t*.29+i)*17;
           const len=(64+37*sin(i*2.413+t*.41))*up*k;
           this.trace(0,u,v,u+wind+sin(t*.6+i)*9,v-41-len,18+9*k,k*.97,.18*d,i*9);
         }
       }
       // As brasas se soltam do ombro, sobem e afinam. O plasma é azul.
       for(let j=0;j<32;j++){
         const a=frac(seed[5*j]+t*(.036+seed[j+4]*.024));
         const px=x+wind*a+134*(seed[j+9]-.5)+6*sin(t*.24+j),py=y+43-a*(110+seed[2*j+3]*130)*up;
         this.dot(px,py,3+(1-a)*14,1.6+seed[j+4]*3,-1.52+d*.29,
          id===6?(j%3?0x51dfff:0xe9ffff):j%3?0xff9b28:0xffeb8e,k*sin(a*PI));
       }
     }else if(id===5){
       const cycle=floor(t/2),s=sin(cycle*3.19);
       const amp=34+25*seed[cycle],v=h.move==='rush'?48:0;
       for(let j of [-1,1]){
         const a=x+j*(60+17*s);
         this.trace(5,x-j*18,y-61+v,a,y+16,amp,k*.95,-.31*j,j*2);
         this.trace(5,a,y+16,x+j*29,y+91+v,amp*.8,k*.97,.14*j,j*3);
       }
       this.orbit(5,x,y,78,96,d,k*.76,16);
     }else if(id===1){
       this.stream(1,x,y,-d*58,98,64,k,19);
     }else if(id===2){
       this.stream(2,x,y,d*88,64,51,k,24);
     }else if(id===3){
       this.trace(3,x-89*d,y+15,x+92*d,y-55,33,k*.88,.44*sin(t*.34));
       this.orbit(3,x,y,104,51,d,k,16);
     }else if(id===4){
       this.trace(4,x-63*d,y+81,x+d*59,y-116,26,k*.71);
       this.stream(4,x,y,d*46,-81,68,k,17);
     }
   }
   done(){
     this.stats.peakDots=max(this.stats.peakDots,this.count);
     this.stats.peakTraces=max(this.stats.peakTraces,this.used);
     for(let i=this.used;i<this.bank.length;i++)this.bank[i].mesh.visible=false;
     // O banco conserva 320 partículas, mas só as vivas enviam vértices.
     // A ordem é estável e o UV estático precisa de atualização só ao crescer.
     const live=this.sparks.particleChildren;
     if(live.length!==this.count){
       for(let i=live.length;i<this.count;i++)live.push(this.dots[i]);
       live.length=this.count;this.sparks.update();
     }
     this.sparks.visible=this.count>0;
     return this.group.visible=this.used+this.count>0;
   }
   warm(){
     this.t=0;this.fx=this.flash=1;this.used=this.count=0;
     this.m={a:1,b:0,c:0,d:1,e:0,f:0};
     this.trace(0,0,0,14,10,8,.2);
     this.dot(4,3,5,3,0,0xffe2c7,.2);this.done();
   }
   draw(arena,fight,actors,fx,flash,m){
     if(!fx||V.Poderes?.ativo===false){this.clear();return false}
     this.t=arena.tick??fight.frame;this.stop=fight.stop||0;this.fx=clamp(fx);this.flash=clamp(flash??1);
     this.m=m||this.world.localTransform;
     this.detail=V.recursos?.poderes&&!arena.ambiente?.reduzido();
     this.used=this.count=0;
     this.occupied.fill(0);
     for(const f of actors){this.side=f.side;this.fighter(f)}
     V.Chama29?.impactDots(this,arena.events||[]);
     if(this.detail)V.LuzR2?.ribbons(this,arena,fight,actors);
     if(fight.projectiles)for(const p of fight.projectiles){this.side=p.side;this.projectile(p)}
     if(fight.assists)for(const a of fight.assists){this.side=a.side;this.fighter(a,fight.active?.(a.side))}
     if(arena.marks)for(const f of actors){this.side=f.side;this.residue(arena,f)}
     return this.done();
   }
 }
 V.EclipsePoderes=EclipsePoderes;
})();
