// Estopim Solar | FightZero. Camadas reutilizadas no palco WebGL 2 do Eclipse.
(()=>{
'use strict';
const V=globalThis.V;if(!globalThis.PIXI||!V.EstFichas)return;
const P=window.PIXI,{min,max,sin,cos,PI,sqrt,abs,pow,exp,floor,ceil,atan2,hypot}=Math
const y0=720,hit=125;let px=1134,py=451

const A={},sil={},smoke=[],clips=[],stack=[];let f=0,age=0,used=0,depth=0,pool,stage,canvas=null;
const mat=new P.Matrix(),spriteMat=new P.Matrix()
const c={
 globalAlpha:1,globalCompositeOperation:'normal',
 save(){let s=stack[depth++]||={m:new P.Matrix()};s.m.copyFrom(mat);s.opacity=this.globalAlpha;s.blend=this.globalCompositeOperation},
 restore(){let s=stack[--depth];mat.copyFrom(s.m);this.globalAlpha=s.opacity;this.globalCompositeOperation=s.blend},
 scale(x,y){mat.a*=x;mat.b*=x;mat.c*=y;mat.d*=y},
 translate(x,y){mat.tx+=x*mat.a+y*mat.c;mat.ty+=x*mat.b+y*mat.d},
 rotate(a){if(!a)return;let i=cos(a),j=sin(a),{a:x,b:y,c:u,d:v}=mat;mat.a=x*i+u*j;mat.b=y*i+v*j;mat.c=u*i-x*j;mat.d=v*i-y*j},
 drawImage(tex,x,y,w,h){stamp(tex,x,y,w,h)}
}
function stamp(tex,x,y,w,h,tint=0xffffff,aa=1){
 if(!tex)throw Error('Textura ausente no quadro '+f)
 if(aa*c.globalAlpha<.002||!w||!h)return
 if(canvas){raster(tex,x,y,w,h,tint,aa);return}
 const {a,b,c:k,d,tx,ty}=mat
 const ox=a*x+k*y+tx,oy=b*x+d*y+ty
 if(!b&&!k&&((ox<0&&ox+a*w<0)||(ox>1920&&ox+a*w>1920)||(oy<0&&oy+d*h<0)||(oy>1080&&oy+d*h>1080)))return
 const s=slot(tex,tint,aa)
 const u=w/tex.width,v=h/tex.height
 if(!b&&!k){direct(s,ox,oy,a*u,d*v,0);return}
 spriteMat.set(a*u,b*u,k*v,d*v,ox,oy)
 s.setFromMatrix(spriteMat)
}
function direct(s,x,y,sx,sy,angle){
 if(s.skew.x||s.skew.y)s.skew.set(0,0)
 s.position.set(x,y);s.scale.set(sx,sy);s.rotation=angle
}
function slot(tex,tint,aa){
 let s=pool[used++]
 if(!s){s=new P.Sprite(tex);s.anchor.set(0,0);pool.push(s);stage.addChild(s)}
 if(s.texture!==tex)s.texture=tex
 s.visible=true;s.tint=tint;s.alpha=sat(c.globalAlpha*aa);s.blendMode=c.globalCompositeOperation==='lighter'?'add':'normal'
 return s
}
const inks={}
function ink(col){
 if(inks[col])return inks[col]
 let rgb=col.substring(1)
 if(rgb.length===3)rgb=rgb.split('').map(x=>x+x).join('')
 return inks[col]=[parseInt(rgb.slice(0,6),16),rgb.length>6?parseInt(rgb.substring(6),16)/255:1]
}
function box(x,y,w,h,col){let [t,a]=ink(col);stamp(P.Texture.WHITE,x,y,w,h,t,a)}
function plaque(w,h,fn){
 // Static alpha stamps are created only at load time. All drawing and blending
 // for the attack, character poses, camera and smoke is done in the WebGL stage.
 let b=document.createElement('canvas');b.width=w;b.height=h
 let q=b.getContext('2d');q.fillStyle=q.strokeStyle='white';fn(q,w,h)
 return P.Texture.from(b)
}
function whiteMask(key){
 if(sil[key])return sil[key]
 let tex=A[key],r=tex.frame
 return sil[key]=plaque(tex.width,tex.height,(q,w,h)=>{
  q.drawImage(tex.source.resource,r.x,r.y,r.width,r.height,0,0,w,h)
  q.globalCompositeOperation='source-in';q.fillRect(0,0,w,h)
 })
}
function shapes(){
 A.line=plaque(256,64,b=>{b.beginPath();b.moveTo(0,32);b.lineTo(198,0);b.lineTo(256,32);b.lineTo(198,64);b.fill()})
 A.glow=plaque(512,512,b=>{
  let g=b.createRadialGradient(256,256,0,256,256,256)
  for(let [m,v] of [[0,'ff'],[.14,'bd'],[.34,'6a'],[.62,'25'],[1,'00']])g.addColorStop(m,'#ffffff'+v)
  b.fillStyle=g;b.fillRect(0,0,512,512)
 })
 for(let [k,n] of [['disc',0],['shell',.008],['ring',.028],['round',.069],['tire',.152]]){
   A[k]=plaque(960,960,q=>{q.beginPath();q.arc(480,480,478-n*240,0,PI*2)
   if(n){q.lineWidth=n*480;q.stroke()}else q.fill()})
 }
 // Recorte da onda em (488,380) na célula de 768px. Mantém o pivô
 // e elimina os fragmentos transparentes em cada uma das 32 rotações.
 for(let i=0;i<2;i++)A['wave'+i]=plaque(280,372,q=>{
  q.translate(-104,4);q.beginPath();q.arc(0,0,382,0,1.27);q.arc(0,0,382*(i?.957:.983),1.27,0,true);q.fill()
 })
 A.curl=plaque(512,512,q=>{q.translate(256,256);q.scale(124,124);q.beginPath();q.moveTo(1,0);q.quadraticCurveTo(1.4,-1.69,-2,-.55);q.quadraticCurveTo(1.23,-1.15,.65,-.08);q.fill()})
 for(let [id,n] of [[88,17],[197,16],[0,12],[855,12],[94,12],[693,12],[47,26]])A['star'+id]=plaque(1024,1024,q=>{
  q.translate(512,512);q.beginPath()
  for(let i=0;i<n*2;i++){
   let a=i*PI/n+.32*rand(i+id)*PI/n,k=465*(i%2?.066+rand(i+2)*.05:.22+rand(i+id)*.85)
   q.lineTo(cos(a)*k,sin(a)*k)
  }q.closePath();q.fill()
 })
}

function streak(x,y,dx,dy,s,col){
 if(s<.03)return
 const [t,a]=ink(col)
 if(c.globalAlpha*a<.002)return
 // Faísca simétrica. Em escala uniforme basta orientar o segmento em
 // coordenadas da tela. O caminho geral cobre a escala oblíqua e o Canvas.
 if(!canvas){
   const m=mat,u=m.a*m.a+m.b*m.b
   if(abs(u-m.c*m.c-m.d*m.d)<1e-6&&abs(m.a*m.c+m.b*m.d)<1e-6){
     const X=m.a*x+m.c*y+m.tx,Y=m.b*x+m.d*y+m.ty,U=m.a*dx+m.c*dy,W=m.b*dx+m.d*dy
     const radius=s*sqrt(u)
     if(max(X,X+U)<-radius||min(X,X+U)>1920+radius||max(Y,Y+W)<-radius||min(Y,Y+W)>1080+radius)return
     const len=sqrt(U*U+W*W)
     if(len<.001)return
     const off=radius/len
     direct(slot(A.line,t,a),X+W*off,Y-U*off,len/256,radius/32,atan2(W,U))
     return
   }
 }
 c.save();c.translate(x,y);c.rotate(atan2(dy,dx));stamp(A.line,0,-s,hypot(dx,dy),2*s,t,a);c.restore()
}
function shape(tex,x,y,w,h,angle,col,k=1){
 let [t,a]=ink(col)
 c.save();c.translate(x,y);c.rotate(angle);stamp(tex,-w*.5,-h*.5,w,h,t,a*k);c.restore()
}
function ellipse(x,y,rx,ry,angle,col,l=0){
 if(rx<=0||ry<=0)return
 let r=l/max(1,min(rx,ry))
 shape(A[!l?'disc':r<.017?'shell':r<.04?'ring':r<.097?'round':'tire'],x,y,2*rx,2*ry,angle,col)
}
function halo(x,y,r,k=1,col='#ff590b',rh=r){
 if(k>.003)layer(k,()=>stamp(A.glow,x-r,y-rh,2*r,2*rh,ink(col)[0]),'lighter')
}
function star(x,y,r,col,seed,n,angle=0){shape(A['star'+seed],x,y,r*2.2,r*1.805,angle,col)}
function tile(name,i,x,y,ww,hh,ang=0,alpha=1){
 const b=name==='estouro'
 draw(A[name+i],x,y,ww,hh,ang,alpha,b?[.28,.227,.204,.162,.177,.15][i]:.98,b?.51:[.58,.446,.478,.442][i])
}
function skin(m,color=null,alpha=1,dx=0,dy=0,mode=null){
 const novo=V.Cartum?.filme?.estampa(m.name,!!color,m.velocidade21),tex=novo??(color?whiteMask(m.name):(sil['cor'+m.name]||A[m.name]))
 layer(alpha,()=>{c.translate(m.x+dx,m.y-m.h*.5+dy);c.rotate(m.angle);c.scale(m.dir,1)
 const w=novo?m.h*tex.width/tex.height:m.w;
 const ponto=novo&&m.name==='soco0'&&m.mao;
 const x=ponto?ponto.x-m.x-.944*w:-w*m.anchor;
 const y=ponto?ponto.y-m.y+(.5-.303)*m.h:-m.h*.5;
 stamp(tex,x,y,w,m.h,color?ink(color)[0]:0xffffff)},mode)
}
const waveInk=['#fff4b5','#ff6516','#ffe680','#ff3315']
function pressure(x,y,r,opening,opacity,rot=.08){
 if(r<1||opacity<.005)return
 layer(opacity,()=>{
  c.translate(x,y);c.rotate(rot);c.scale(opening,1)
  for(let j=0;j<8;j++){
   let a=rand(j+338)*PI*2+f*.045+j*.7,k=r*(1+j*.017)
   const scale=k/384,col=ink(waveInk[j%4])
   c.save();c.rotate(a)
   stamp(A['wave'+j%2],104*scale,-4*scale,280*scale,372*scale,col[0])
   c.restore()
  }
  ellipse(0,0,r*1.19,r*1.19,0,'#fff8df72',1.9)
 })
}

const mix=(a,b,s)=>a+(b-a)*s,frac=a=>a-floor(a),rand=i=>frac(61803.917*sin(i*137.271+53.9)),sat=x=>min(1,max(0,x)),herm=x=>sat(x)**2*(3-2*sat(x)),sm=(a,b,v=f)=>herm((v-a)/(b-a)),span=(a,b,v=f)=>sat((v-a)/(b-a)),dec=(s,d)=>f<s?0:exp((s-f)/d),pulse=(a,b)=>exp(-(((f-a)/b)**2))
function layer(a,fn,mode){if(a<=.001)return;c.save();c.globalAlpha*=sat(a);if(mode)c.globalCompositeOperation=mode;fn();c.restore()}

function fade(col,a){layer(a,()=>box(-3400,-2200,8500,6200,col))}

function draw(name,x,y,ww,hh,ang=0,aa=1,ox=.5,oy=.5){
 if(aa<=.003||ww===0||hh===0)return
 let k=typeof name==='string'?A[name]:name
 if(!k)throw Error('Falta '+name)
 layer(aa,()=>{c.translate(x,y);if(ang)c.rotate(ang);c.drawImage(k,-ww*ox,-hh*oy,ww,hh)})
}

// Um lote aditivo por emissão de faíscas, na camada de origem.
// A emissão mais densa usa 92 brilhos. O mesmo buffer atende os dois lados.
const glints=new Float32Array(4*128)
let glintCount=0
function glint(x,y,r,k,col){
 if(canvas){halo(x,y,r,k,col);return}
 const a=k*c.globalAlpha
 if(a<.002)return
 glints[glintCount++]=x;glints[glintCount++]=y
 glints[glintCount++]=r;glints[glintCount++]=a
}
function lightBatch(col){
 if(!glintCount)return
 const tint=ink(col)[0]
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1
 for(let i=0;i<glintCount;i+=4){
  const r=glints[i+2]
  stamp(A.glow,glints[i]-r,glints[i+1]-r,r*2,r*2,tint,glints[i+3])
 }
 c.restore();glintCount=0
}
function embers(n,x,y,rx,ry,velocity,clock,alpha,base=0){
 if(alpha<=0)return
 layer(alpha,()=>{
 for(let i=0;i<n;i+=stride){let j=base+i,a=rand(j+7),q=frac(rand(j+103)+clock*velocity*(.6+a)),k=(2*rand(490+j)-1),s=rand(j+809)
 let tx=x+rx*k+24*sin(q*6.28+i)+q*42,ty=y-q*ry,v=2.65*s*sin(q*PI)
 streak(tx,ty,4*s*cos(i+.1*clock),-4-16*s,v,i%4===0?'#fff8c3':i%3?'#ff8b23':'#ff3a0e')
 if(i%(stride===1?6:13)===0)glint(tx,ty,4+v*7,.64*sin(q*PI),'#ff590b')
 }
 lightBatch('#ff590b')
 })
}
const pose=(name,x,y,h,dir=1,angle=0,anchor=.5)=>{
 let img=A[name],w=img.width*h/img.height;return {name,x,y,h,w,dir,angle,anchor}
}

function knuckle(m,u,v){return m.mao??{x:m.x+(u-m.anchor)*m.w,y:m.y-(1-v)*m.h}}
function kairo(q){
 let z=sin(q*.202),b=sin(q*.139)
 if(q<30||q>=181){
 let s=q<30?q:q-181
 return pose('guarda0',q<30?395:824,y0,373+4*b)
 }
 if(q<34)return pose('preparo0',394,y0,371)
 if(q<37)return pose('soco3',390,y0,364)
 if(q<40)return pose('preparo3',381,y0,352)
 if(q<85)return pose('preparo1',376-4*sm(40,43,q),y0,345-4*sm(40,43,q))
 if(q<98)return pose('preparo1',372-29*sm(85,98,q),y0,341-9*sm(85,98,q))
 if(q<115)return pose('preparo2',333-13*sm(98,110,q)+50*sm(112,116,q),y0,305-5*sm(98,110,q))
 if(q<125){
 let u=span(113,125,q),advance=.16*u+.84*u*u*(2.1-1.1*u)
 let x=319+617*advance
 if(q<117.4)return pose('rastro2',x,y0-5,299+u*18)
 if(q<119.3)return pose('rastro3',x,y0-10,312)
 if(q<121.3)return pose('ar2',x,y0-26,297)
 if(q<123.8)return pose('soco1',x,y0-9,326)
 return {...pose('soco0',x,y0,366),velocidade21:true}
 }
 if(q<151)return pose('soco0',938+8*sm(141,149,q),y0,366)
 if(q<159)return pose('soco1',942-9*sm(151,159,q),y0,350)
 if(q<165)return pose('soco2',923-18*sm(159,165,q),y0,364)
 if(q<170)return pose('soco3',901-30*sm(165,170,q),y0,365)
 if(q<175)return pose('preparo3',865-18*sm(170,175,q),y0,361)
 return pose('preparo0',844-20*sm(175,181,q),y0,368)
}


function inward(x,y,s){
 for(let i=0;i<137;i+=stride){
 let a=rand(500+i)*PI*2,u=frac(rand(i+2200)+f*(.014+.014*rand(i))),d=(1-u)*(163+rand(i+342)*436),p=cos(a),z=sin(a)
 let l=(5+rand(i+37)*65)*s
 layer(sin(PI*u)*s,()=>streak(x+d*p,y+d*z,-l*p,-l*z,rand(i+137)*2.5+.47,i%5?'#ffae26':'#fffae6'))
 }
}
function load(m){
 let q=sm(76,94),heat=sm(84,110)
 if(q<=0||f>=118)return
 let p=m.name==='preparo1'?knuckle(m,.29,.537):m.name==='preparo2'?knuckle(m,.467,.434):knuckle(m,.27,.53)
 let x=p.x,y=p.y,w=129+heat*103
 halo(x,y,w*1.62,.63*q,'#ff3208')
 halo(x,y,w*.67,.73*q,'#ff960c')
 inward(x,y,q)
 draw('chama'+[0,1,2,3,4,5,4,3][floor((f-76)/2.4)%8],x-17,y,w*1.28,w*.94,-.06,q,.57,.49)
 for(let j=0;j<3;j++){
  let a=f*.32+j*PI*.667,r=32+heat*27
  shape(A.curl,x,y,4.13*r,4.13*r,a,j===1?'#fff6a1':'#ff6a07',q*.93)
 }
 halo(x,y,77,.67*heat,'#ff9a23')
 halo(x,y,140,.67*heat,'#ffe88f',8)
 if(f>100)pressure(x,y,97*sm(100,103)*(1-.7*sm(103,113)),.9,sm(100,104)*.93)
}
function trail(start,end,y,am,amount,alpha,seed){
 layer(alpha,()=>{
 for(let i=0;i<amount;i+=stride){
 let k=rand(i+seed),length=(end-start)*(.27+.73*rand(i+70+seed)),dy=am*(2*rand(i+22+seed)-1)
 let x=end-(end-start)*rand(i+800)*.47
 streak(x-length,y+dy+18*sin(i),length,-14+10*cos(i),1.3+pow(k,5)*11,['#f5270c','#ff9417','#ffefa1','#681431','#ffa42b'][i%5])
 }
 })
}
// Hand path is evaluated for every 60 Hz contact pose and all fractional replay samples.
function pathPoint(q){
 let tr=[[111,301,550],[113,307,549],[114.9,349,541],[116.9,439,517],[118.7,609,491],[120,833,462],[121,910,460],[122.4,982,461],[124.99,1134,451]]
 let i=0;while(i<tr.length-2&&q>tr[i+1][0])i++
 let a=tr[i],b=tr[i+1],z=span(a[0],b[0],q)
 return {x:mix(a[1],b[1],z),y:mix(a[2],b[2],z)}
}
function dash(m,fore,run=619){
 if(f<112||f>=145)return
 let q=sm(112,116),u=span(113,125),fade=1-sm(125,144),p=m.mao??pathPoint(f),x=p.x,y=p.y
 let dx=x-266
 if(!fore){
  layer(q*(1-sm(124,132)),()=>{
   // As poses intermediárias voltam como rastros no espaço percorrido.
   // O braço permanece nítido na ponta. A cauda se alonga na direção oposta.
   const stride=12/config.dash,ratio=sat(run/619)
   for(let i=6;i>=1;i--){
    const prior=f-i*stride*.61
    if(prior<111)continue
    const past=kairo(max(112,prior)),weight=1-i/7
    const center=f<115?395:m.x
    const dx=(center-past.x)*(1-ratio)-(9+10*ratio)*i
    skin(past,i%2?'#ff941b':'#d31b29',.46*weight,dx,0)
    skin(past,null,.25*weight,dx-4,0)
   }
   if(f>=115&&f<125){
     const length=110+u*(209+run*.42)
     draw('borrao'+(f<117?1:f<122?2:3),m.x-11,m.y-m.h*.51,length,87+34*u,-.035,.67,.98,.5)
     trail(m.x-length,m.x-24,m.y-m.h*.49,62,34,.84,913)
   }
  })
  trail(20,x-117,509,132,92,q*.85*fade,707)
  halo(x-240,508,541,q*.51*fade,'#ff350e',214)
  tile('rasgo',min(3,floor(u*3.48)),x-47,532,660+dx*.79,335,.016,fade*q)
  if(f<125){
   for(let j=0;j<3;j++)pressure(363+j*169,532,(133+163*span(114+j*2,124))*(1+j*.21),.31,q*.74*sm(114+j*2,116+j*2),-.22)
  }
 }else{
  const fracF=span(113,125),r=sm(112,114.4)*(1-sm(124.6,127))
  if(r<=.001)return
  let angle=-.084-.132*sin(fracF*PI)
  // Convergent elbow-to-glove strokes and an opaque leading fist. No clean frame interrupts the rush.
  let length=142+301*u
  let sword=f<115?0:f<118?1:f<124.7?2:3
  trail(x-length*1.45,x-8,y+11,39,53,r*.8,49+floor(f))
  halo(x-75,y,236,.78*r,'#ff4812',100)
  tile('rasgo',sword,x+21,y,221+u*529,103+74*fracF,angle,r*.89)
  draw('borrao'+(f<117?1:f<122?2:3),x,y,length*.78,51+8*sin(PI*u),angle,r,1,.54)
  halo(x-15,y,158,r*.85,'#ff8d0c',48)
  halo(x-21,y,261,r*.91,'#ffdc47',11)
  draw('chama3',x-26,y,147,112,angle,r*.64,.62,.49)
  for(let i=0;i<18;i++){
   let k=frac(rand(i)+f*.125),j=2*rand(21+i)-1
   streak(x-k*535-58,y+97*j,92+92*k,-12,1.9*(1-k)+.6,i%2?'#ff6b1e':'#fffac0')
  }
 }
}
function burst(x,y,s,count,diam,life,v=0,gravity=213,hot=true){
 const d=(f-s)/life
 if(d<0||d>1)return
 let r=(1-exp(-3.2*d))*diam
 layer((1-d)**.79,()=>{
 for(let i=0;i<count;i+=stride){
  let j=floor(s*7)+i,l=rand(j+4),a=rand(j+710)*6.283
  let vx=cos(a)+v,vy=sin(a),rr=r*(.14+.92*rand(j+482)),ax=x+vx*rr,ay=y+vy*rr+d*d*gravity
  if(ay>724&&gravity>0){ay=724-(ay-724)*.25;vy*=-.26}
  let len=(.12+rand(j+15)*.95)*(1-d)*(.27+.73*exp(-5*d))*diam*.17
  let size=(.6+4*l**4)*(1-d*.84)
  streak(ax-vx*len,ay-vy*len,vx*len,vy*len+gravity*.025*d,size,hot?['#fffad0','#ff4313','#ff760e','#ffb622','#ffd654'][i%5]:'#211525')
  if(hot&&i%8===0)glint(ax,ay,12+27*l,(1-d)*.8,'#ff6b17')
 }
 lightBatch('#ff6b17')
 })
}
function speed(x,y,p,num,start,color,s=1){
 layer(p,()=>{
  for(let i=0;i<num;i++){
   let a=rand(i+603)*PI*2,r=start+rand(i+358)*602,d=454+rand(500+i)*727,b=cos(a),k=sin(a)*.75
   streak(x+r*b,y+r*k,d*b,d*k,(.8+rand(135+i)**4*12)*s,color)
  }
 })
}

function inkBeat(m,o){
 let first=age<1.6,bw=age<3.49
 let pale=first?'#150d21':'#fffde4',background=first?'#fffbea':bw?'#110d1b':'#991b13'
 fade(background,1)
 speed(px,py,.96,118,135,pale,.65)
 star(px,py,815,first?'#f13b17':bw?'#ae101e':'#220617',88,17,.3)
 star(px,py,630,pale,197,16,-.006)
 for(let i=0;i<180;i+=stride){
  let a=rand(i)*PI*2,k=87+rand(i+72)*530
  ellipse(px+k*cos(a),py+k*sin(a),rand(i+17)*14,3.1,a,pale)
 }
 skin(o,first?'#ff3113':'#ea280f',1,16,-12)
 skin(m,first?'#ff3113':'#ea280f',1,-17,14)
 skin(o,pale);skin(m,pale)
 skin(o,null,first?.27:.35);skin(m,null,first?.29:.35)
 skin(m,first?'#ff2b0b':'#9f0d1b',.12)
 star(px,py,231,background,0,12,.32)
 star(px,py,165,first?'#fcbb19':'#ffcf22',855,12,1.6)
 ellipse(px,py,29,24,0,'#fffefa')
 streak(px-541,py+45,982,-81,8,first?'#ff9c13':'#fff9dd')
}
function detonate(fore){
 if(age<0||age>82)return
 let a=age,q=sat(a/14),fade=1-sm(28,54,a),h=1-sm(6,36,a)
 let x=px+max(0,a-21)*4.63,y=py-max(0,a-16)*2.18
 if(!fore){
  if(a<47){
   halo(px,py,808,.74*fade,'#ff300a',547)
   halo(px,y0,866,.61*fade,'#ff7609',147)
   // backwash gives a second, opposing tongue directed into the wake
   layer(fade*.82,()=>{
    c.translate(px,py);c.scale(-1,1)
    tile('estouro',a<11?1:a<19?2:a<29?3:a<36?4:5,0,0,449+183*q,645,-.44)
   })
   for(let i=0;i<3;i++){
    let d=sat((a-3*i)/24),r=90+541*(1-(1-d)**3)
    if(d<1)pressure(px+35*i,py,r,.48+i*.14,(1-d)*.97,-.34+.17*i)
   }
   burst(px,py,126,303,872,45,.19,180)
  }
  return
 }
 if(a<48){
  let i=a<6?1:a<10?2:a<18?3:a<29?4:5
  let size=358+337*sm(4,17,a)+91*sm(15,38,a)
  layer(fade,()=>{
    tile('estouro',i,x,y,size,size*.91,-.1,1-sm(37,48,a))
    if(a>6)tile('estouro',min(5,i+1),x-21,y+50,size*.78,size*.61,.91,.84*h)
    if(a<18)draw('faísca'+(a<8?2:3),px,py,562,550,-.045,.88*h)
  })
  if(a<23){
    star(px,py,240*h,'#ff9a24',94,12,.72)
    star(px,py,188*h,'#fff7ae',693,12,.3)
    halo(px,py,158,.84*h,'#fff7bf')
    halo(px,py,632,.89*h,'#fffba9',19)
  }
  if(a<33)pressure(px+30,py,219+18*a,.25,h,-.14)
 }
 burst(px,py,128,311,764,53,.45,286)
 // Large foreground sparks retain the punch direction past the edge of the smoke.
 for(let i=0;i<92;i+=stride){
  const u=span(1+rand(i)*13,31+rand(i+526)*38,a)
  if(u<=0||u>=1)continue
  const angle=rand(i+30)*6.28,b=cos(angle)+.175,d=sin(angle)*.82,r=(.24+rand(i+773))*(1-(1-u)**2.7)*967
  let ax=px+r*b,ay=py+d*r+232*u*u
  if(ay>721)ay=721-(ay-721)*.33
  const l=(1-u)**2*(17+rand(i+81)*87)
  layer((1-u)**.63,()=>{
   streak(ax-b*l,ay-d*l,l*b,d*l,2+rand(i+57)*6,'#f33608')
   streak(ax-b*l*.73,ay-d*l*.73,.81*l*b,.81*d*l,1+rand(i+57)*2.5,'#fff9b4')
   glint(ax,ay,24,.65,'#ff811a')
  })
 }
 lightBatch('#ff811a')
 burst(px,py,135,168,478,70,.25,438)
 burst(px+60,py,142,117,518,64,.51,418)
}
function dust(x,y,time,r,direction,clock,duration=31){
 let u=span(time,time+duration,clock)
 if(!u||u>=1)return
 for(let i=0;i<7;i++){
  let v=sat((u-.073*i)*1.29)
  if(v<.001)continue
  let w=r*(.53+.55*rand(i))*sin(PI*.87*v)**.51,j=min(4,floor(5*v))
  c.save();c.translate(x+(i%3===1?-1:1)*direction*(1-exp(-v*2.3))*(i+2)*r*.31,y-3-v*31)
  c.scale(i%2?1:-1,1);draw('po'+j,0,0,w,w*.68,.07*sin(i),.82*(1-v)**.67,.5,.94);c.restore()
 }
}
function floorFX(){
 if(f>90&&f<162){
  halo(331,y0,327,.62*sm(91,112)*(1-sm(119,151)),'#ff4f0a',68)
  dust(310,y0,110,148,-1,f,35)
  if(f>=113)tile('rasgo',3,753,704,795,207,-.012,sm(113,122)*(1-sm(122,142)))
  burst(282,698,113,122,337,29,-.67,240)
 }
 if(f>=125){
  if(f<166){
   let u=span(126,166)
   layer((1-u)*.78,()=>{
     ellipse(px,721,65+709*u,19+42*u,.001,'#ffd575',5)
     ellipse(px,719,32+613*u,11+41*u,0,'#ff7933',2)
   })
   dust(1148,y0,131,149,1,f,39)
  }
 }
}

function ignition(m,front){
 if(f<40||f>=94)return
 let a=sm(40,43)*(1-sm(75,93)),t=f-43
 const x=372,y=525
 if(!front){
  // The clock of the fighters is stopped. This solar seal follows the sound of the two steel harmonics.
  fade('#0a041a',.75*a)
  let r=(142+94*sm(40,47)+24*sm(47,76))*(1-.72*sm(73,91))
  halo(x,y,647,a*.83,'#d7120b')
  layer(a,()=>ellipse(x,y,r*.96,r*.96,0,'#240b27'))
  halo(x,y,r*1.49,.52*a,'#fb4d0b')
  layer(a,()=>{
   for(let i=0;i<108;i++){
    let angle=2*PI*i/108+t*.015,dx=cos(angle),dy=sin(angle),p=rand(23+i),l=(r*.07+112*p**6)*(1+.37*sin(i+t*.23))
    streak(x+dx*(r-6),y+dy*(r-6),l*dx,l*dy,2+4*p,i%5?'#ea361b':'#ffdd6c')
   }
   ellipse(x,y,r,r,0,'#ff4c18',11)
   ellipse(x,y,r*.98,r*.98,0,'#fff4bd',5)
   pressure(x,y,r*.924,1,.88,.043*t)
   pressure(x,y,115+405*sm(42,57),1,1-sm(43,58),0)
   inward(x,y,.85)
  })
  halo(x,718,372,.87*a,'#ff4817',79)
 }else{
  let g=dec(43,4.2)
  halo(x,y,544,g,'#ffd88a',21)
  star(x,y,504*g*flash,'#fff2ae',47,26,.08)
  fade('#fff4d4',config.intensity*flash*dec(43,Math.max(.25,config.flash*.21)))
  embers(106,x,722,204,482,.029,t,a,433)
  const p=knuckle(m,.29,.537)
  halo(p.x,p.y,114,.91*a,'#ff510f')
  halo(p.x,p.y,321,.78*a,'#ffb740',9)
  halo(p.x,p.y,19,.88*a,'#fff6c2')
 }
}
function roll(x,y,t,w,h,k,angle=0){
 if(t<0||t>=20||k<=0)return
 const i=Math.floor(t),d=t-i
 draw(smoke[i],x,y,w,h,angle,k*(1-.58*d))
 if(d>.001&&i<19)draw(smoke[i+1],x,y,w,h,angle,k*d)
}
function cloud(){
 const u=span(129,178)
 if(f<129||f>207)return
 roll(px+74+204*u,py+6-72*u,(f-129)*.292,1000+610*u,766+251*u,.98*sm(129,136)*(1-sm(161,184)),.058)
 roll(px+30+534*u,py+53-131*u,(f-136)*.328,666+540*u,480+32*u,.76*sm(137,148)*(1-sm(154,184)),-.24)
 if(f>152)embers(134,1291,725,404,603,.014,f,.95*(1-sm(164,210)),4320)
}
function airWake(o){
 if(f<=140||f>=180)return
 let a=sm(140,145)*(1-sm(157,180)),cy=o.y-o.h*.5
 for(let i=4;i>0;i--){
  let p=trailPose(max(141,f-1.85*i))
  skin(p,i%2?'#f9360d':'#ff9229',a*(.31-.054*i),-i*7,0)
  skin(p,null,.087*a,-i*4,0)
 }
 halo(o.x-46,cy,286,.53*a,'#ff4514')
 let angle=-.48+.022*(f-141)
 tile('rasgo',3,o.x-15,cy+18,431,272,angle,.9*a)
 c.save();c.translate(o.x,cy);c.rotate(angle)
 trail(-600,-51,1,91,51,a*.84,720)
 for(let i=0;i<8;i++)draw('chama'+(2+floor(i+f/3)%4),-107-269*rand(i),rand(240+i)*143-70,132,99,.23,.41*a)
 c.restore()
 embers(71,o.x-138,cy+153,176,335,.016,f,.83*a,6301)
}
function collisionGround(groundX,secondX){
 if(f<land)return
 for(let [on,x,k] of [[land,groundX,1],[again,secondX,.55]]){
  let t=f-on
  if(t<0||t>53)continue
  let p=span(0,24,t)
  halo(x,712,393*k,.83*dec(on,5),'#ff7024',47)
  layer(k*(1-p),()=>{ellipse(x,y0,107+525*p,16+53*p,0,'#ffbe83',6);ellipse(x,y0,82+446*p,8+54*p,0,'#ffead1',3)})
  dust(x,y0,on-.8,212*k,1,f,39)
  burst(x,712,on,94,381*k,37,-.47,378)
  burst(x,705,on,87,271*k,31,.13,246,false)
  if(t<9)star(x,700,177*k*(1-p)**4,'#ffd278',94,12,.1)
 }
 if(f>207&&f<232)dust(secondX-27,721,206,94,-1,f,28)
}

const config=V.rules.estopim,K=config.scale,land=189,again=207;
const books={},pending=new Map(),overlay={};
let flash=1,stride=1,ghost,background,foreground;
const prev=V.drawFighter,signs=[];
function sheet(n){
 if(!pending.has(n))pending.set(n,(async()=>{
  const art=V.prancha('impulso_est_'+n,-2);
  await art.decode();
  // Manter a prancha decodificada evita que o navegador volte a
  // descomprimir o WebP no primeiro contato ou no retorno da pose.
  let pixels=art;
  if(typeof createImageBitmap==='function'){
    try{pixels=await createImageBitmap(art)}catch{}
  }
  const t=P.Texture.from(pixels);
  books[n]=t;
  const row=[];
  for(const [key,[x,y,w,h,tick]] of Object.entries(V.EstFichas[n])){
   const part=A[key]=new P.Texture({source:t.source,frame:new P.Rectangle(x,y,w,h)});
   if(n[0]==='r')row.push([tick,key]);
   if(key.startsWith('cinza-'))smoke[+key.slice(6)]=part;
  }
  if(n[0]==='r')clips[+n.slice(1)]=row.sort((a,b)=>a[0]-b[0]);
 })().catch(err=>{pending.delete(n);throw err}));
 return pending.get(n);
}
function group(layer,index){
 const root=new P.Container();
 layer.addChildAt(root,index);
 root.visible=false;
 return {root,members:[],limit:0};
}
async function prepare(ids){
 if(!ids.includes(0))return;
 if(!A.glow)shapes();
 const tasks=['punho','fx','cinza0','cinza1'];
 for(const id of new Set(ids))if(id!==0||ids.indexOf(0)!==ids.lastIndexOf(0))tasks.push('r'+id);
 await Promise.all(tasks.map(sheet));
 V.EstSom?.prepare(V.game?.sound,ids);
}
function warm(fx,ids){
 if(!ids.includes(0)||!fx.ready||!A.glow)return;
 if(!background){
   background=group(fx.stage,0);foreground=group(fx.stage,fx.stage.children.length);
 }
 const renderer=fx.renderer;V.Cartum?.filme?.aquecer(renderer,ids);
 for(const n in books){
   const base=books[n];
   if(base.solarReady)continue;
   if(n[0]==='r')continue;
   renderer.texture.bind(base.source,0);base.solarReady=true;
 }
 for(const key of ['preparo2','rastro2','rastro3','ar2','soco0','soco1'])whiteMask(key);
 for(const id of ids)if(clips[id]){
   // O rastro só existe até a idade 54. Pré-aqueça estas silhuetas e
   // as respectivas cores, sem subir a prancha de 24 poses no impacto.
   for(const [tick,key] of clips[id]){
     if(tick>=54)break;
     const t=A[key],b=t.frame;
     whiteMask(key);
     sil['cor'+key]||=plaque(t.width,t.height,(q,w,h)=>q.drawImage(t.source.resource,b.x,b.y,w,h,0,0,w,h));
   }
 }
 // Upload the static brush masks outside the fight and let the existing body
 // cache own the individual character tiles and its normal memory budget.
 for(const k in A)if(A[k].source.resource instanceof HTMLCanvasElement&&!A[k].armed){
   renderer.texture.bind(A[k].source,0);A[k].armed=true;
 }
 for(const k in sil)if(!sil[k].armed){renderer.texture.bind(sil[k].source,0);sil[k].armed=true}
 const body=fx.skin;
 const warmFrame=(name,filter='none')=>{
   const texture=A[name],{x:sx,y:sy,width:sw,height:sh}=texture.frame;
   if(body.bytes+4*(sw+4)*(sh+4)>body.maxBytes*.925)return;
   const tile=body.tile({im:texture.source.resource,sx,sy,sw,sh,filter,key:sx+'_'+sy+'_'+sw+'_'+sh+'_'+filter});
   renderer.texture.bind(tile.source,0);
 };
 // Na versão Cartum os recortes de corpo vêm do elenco atual. Manter
 // o aquecimento de máscaras, pincéis e faíscas em todos os estilos.
 const cartum=V.Cartum?.on&&V.Prisma.ligada();
 if(!cartum)for(const key of Object.keys(V.EstFichas.punho))warmFrame(key);
 for(const id of new Set(ids))if(!cartum&&clips[id]){
   if(id===0&&ids.indexOf(0)===ids.lastIndexOf(0))continue;
   for(const [,key] of clips[id])warmFrame(key);
 }
 if(!signs.length){
  // Reserve common streaks once. Reuse the same slots for subsequent activations.
  for(const box of [background,foreground]){
    for(let n=0;n<(box===foreground?1540:850);n++){
     let s=new P.Sprite(P.Texture.WHITE);s.visible=false;box.members.push(s);box.root.addChild(s);
    }
  }
  signs.push(1);
 }
}
const sequence=(a,g)=>{
 if(a.estopim){
   const pause=g.superFreeze;
   if(a.t===12&&pause?.solar&&pause.age>=13&&(pause.mask&(1<<a.side)))return 43+36*(pause.age-13)/pause.seal;
   if(a.t<=12)return 30+a.t;
   // Remapear os doze intervalos de arte nos cinco passos da arrancada.
   // A partir do contato, o hitstop e a recuperação usam a cadência original.
   if(a.t<=config.dashAt)return 66+a.t;
   if(a.t<a.move.startup)return 113+12*(a.t-config.dashAt)/config.dash;
   return hit+a.t-a.move.startup+(a.landed?16-min(16,g.stop&&a.t===a.move.startup?g.stop:0):0);
 }
 return 0;
};
function recoil(b,age){
 const table=clips[b.id];let j=0;
 while(j+1<table.length&&age>=table[j+1][0])j++;
 return table[j][1];
}
function reaction(d,q,x,y){
 const key=recoil(d,q);
 return pose(key,x,y,A[key].height,-1);
}
function artPose(a,g){
 if(a.estopim&&A.preparo0){
   const t=sequence(a,g),m=kairo(t);
   m.dx=t<115?m.x-395:0;
   return m;
 }
 if(a.lancamento&&clips[a.id]){
   const t=a.lancamento.age;
   const q=t?t+16:0;
   const m=reaction(a,q,0,y0);
   m.dx=0;return m;
 }
}
V.drawFighter=function(ctx,a,time,opts){
 const m=(a.estopim||a.lancamento)&&artPose(a,V.game?.fight||{});
 if(!m)return prev(ctx,a,time,opts);
 const tex=A[m.name],r=tex.frame;
 ctx.save();
 if(opts?.mirrorSkin)ctx.filter='hue-rotate(144deg) saturate(1.2)';
 ctx.drawImage(tex.source.resource,r.x,r.y,r.width,r.height,(m.dx-m.w*.5)/K,(m.y-y0-m.h)/K,m.w/K,m.h/K);
 ctx.restore();
};
function camera(g,base,motion,cinema){
 const a=g.active(0),b=g.active(1);
 if(!cinema||!motion||!(a.estopim||b.estopim||a.lancamento||b.lancamento))return base;
 const victim=a.lancamento?a:b.lancamento?b:null;
 const punch=victim?g.active(1-victim.side):a.estopim?a:b;
 const e=victim?.lancamento;
 let q=e?125+elapsed(e,g):sequence(punch,g),gap=abs(a.x-b.x),mid=.5*(a.x+b.x);
 if(!q)return base;
 const end=e?1-sm(203,244,q):1-sm(119,159,q),w=sat(motion)*end*sm(31,42,q);
 let focus=sm(77,106,q)*(1-sm(109,124,q)),prep=sm(32,43,q)*(1-sm(77,95,q));
 let zoom=sm(114,125,q)*(1-sm(138,173,q));
 let z=K*(1+.11*prep+.255*focus+.366*zoom-.154*sm(154,213,q));
 const targetY=726+min(59,max(a.y,b.y)*.34);
 z=min(z,1342/(gap+211),(targetY-(g.practice?182:117))/(max(a.y,b.y)+242));
 const center=mid+clamped((punch.x-mid)*(.35*prep+.32*focus),-88,88);
 const shake=q<43?0:q<79?(q>=57?0:10*exp(-(q-43)*.25)):e?24*exp(-(q-125)*.14)+(q>=132?13*exp((132-q)/6):0)+(q>=189?15*exp((189-q)/4):0)+(q>=207?7*exp((207-q)/3):0):q>=113?9*exp((113-q)*.25):0;
 Object.assign(overlay,base);
 overlay.z=mix(base.z,z,w);
 overlay.x=mix(base.x,clamped(center,Math.max(a.x,b.x)-641/z,Math.min(a.x,b.x)+641/z)+sin(q*2.431)*shake/z,w);
 overlay.y=mix(base.y,targetY+cos(q*1.953)*shake*.56,w);
 return overlay;
}
function clamped(x,l,h){return min(h,max(l,x))}
function elapsed(e,g){return e.age?16+e.age:min(16,g.frame-e.frame)}
function trailPose(t){
 const dt=ghost.q-t;
 return reaction(ghost.d,t-125,ghost.x-ghost.dir*ghost.d.vx*K*dt,ghost.y+ghost.d.vy*K*dt);
}
// Canvas compatibility uses the same contacts, cels and world coordinates.
function raster(tex,x,y,w,h,tint,alpha){
 canvas.save();canvas.transform(mat.a,mat.b,mat.c,mat.d,mat.tx,mat.ty);
 canvas.globalAlpha*=sat(c.globalAlpha*alpha);
 if(c.globalCompositeOperation==='lighter')canvas.globalCompositeOperation='lighter';
 if(tex===P.Texture.WHITE){canvas.fillStyle='#'+tint.toString(16).padStart(6,'0');canvas.fillRect(x,y,w,h)}
 else{
   const b=tex.source.resource,r=tex.frame;
   if(tint!==0xffffff&&b instanceof HTMLCanvasElement){
     const s=tex.solTint||=new Map();
     let tile=s.get(tint);
     if(!tile){
       tile=document.createElement('canvas');tile.width=min(b.width,384);tile.height=min(b.height,384);
       const brush=tile.getContext('2d');brush.drawImage(b,0,0,tile.width,tile.height);
       brush.globalCompositeOperation='source-in';brush.fillStyle='#'+tint.toString(16).padStart(6,'0');brush.fillRect(0,0,tile.width,tile.height);
       s.set(tint,tile);
     }
     canvas.drawImage(tile,x,y,w,h);
   }else canvas.drawImage(b,r.x,r.y,r.width,r.height,x,y,w,h);
 }
 canvas.restore();
}
function start(ctx,box,gpu,amount){
 depth=used=0;c.globalAlpha=amount;c.globalCompositeOperation='normal';mat.identity();
 canvas=gpu?null:ctx;
 if(gpu){
  const t=V.Eclipse.speed.matrix(ctx);
  mat.set(t.a,t.b,t.c,t.d,t.e,t.f);
  stage=box.root;pool=box.members;
 }
}
function flush(box,gpu){
 if(gpu){
   for(let i=used;i<box.limit;i++)pool[i].visible=false;
   box.limit=used;box.root.visible=!!used;
   if(used)V.Eclipse.hasSkill=true;
 }
 canvas=null;
}
// No trecho imóvel do selo os planos de cenário e os atores já estão
// prontos. Reutilizamos ambas as projeções da arena, inclusive a correção
// de distância no canto. O renderer continua apresentando a 60 Hz.
const still={freeze:null,actors:null,back:new P.Matrix(),front:new P.Matrix()}
function stationary(q){
 const t=36*(q.age-13)/q.seal
 return t>=14&&t<=34
}
function repaint(ctx,arena,g,amount,light){
 const q=g.superFreeze,fx=V.Eclipse
 if(!q.drawn||still.freeze!==q||!stationary(q)||!fx.active||!fx.bodies||
    !V.prefs.eclipse||fx.arena!==arena||fx.fx!==amount||fx.flash!==light||
    ctx.canvas!==still.surface||ctx.canvas.width!==still.width||g.inspector?.hold)return false
 redraw(g,amount,light,false)
 redraw(g,amount,light,true)
 fx.render()
 return true
}
function redraw(g,amount,light,fore){
 const box=fore?foreground:background
 flash=light;depth=used=0;c.globalAlpha=amount;c.globalCompositeOperation='normal'
 canvas=null;mat.copyFrom(fore?still.front:still.back)
 stage=box.root;pool=box.members
 scene(g,still.actors,0,fore);scene(g,still.actors,1,fore)
 flush(box,true)
}
function clear(){
 still.freeze=still.actors=null
 if(background){background.root.visible=false;foreground.root.visible=false}
}
function scene(g,actors,i,fore){
 const hero=actors[i],d=actors[1-i],e=d.lancamento;
 if((!hero.estopim&&!e)||!A.preparo0||!A.estouro0)return;
 f=e?125+elapsed(e,g):sequence(hero,g);
 if(f>231)return;
 age=f-hit;
 const dir=e?.dir??hero.dir,m=kairo(f),scale=config.scale;
 const ux=e?e.fist-dir*938/scale:hero.x-dir*(f<115?395:m.x)/scale;
 const ponto=V.Cartum?.emissao?.estopim(hero,m,f,scale);
 px=ponto?.x??1134;py=ponto?.y??451;
 c.save();c.translate(ux,-y0/scale);c.scale(dir/scale,1/scale);
 if(!e){
  if(f<93)ignition(m,fore);
  if(f>77&&f<117&&fore){load(m);embers(79,m.x-25,y0+8,175,398,.026,f,sm(78,96),880)}
  if(f>83&&f<125&&!fore){
    const u=sm(84,113);
    fade('#130f2b',u*.42);
    speed(771,477,u*.67,108,375,'#080822',2);
  }
  if(f<125){
    if(!fore)floorFX();
    dash(m,fore,hero.estopim.travel*scale*(g.superFreeze?.mask===3?.5:1));
    if(f>111&&fore)burst(310,579,113,67,361,17,-.95,115);
  }
 }else if(clips[d.id]){
   const x=(d.x-ux)*scale*dir,y=y0-d.y*scale,o=reaction(d,age,x,y);
   const x0=(e.x-ux)*dir*scale,contact=x0-109;
   const dx=ponto?0:clamped(contact-px,-85,22);
   ghost={x,y,q:f,d,dir};
   if(age<4.5&&flash>.04){
     if(fore)layer(.72+.28*flash,()=>inkBeat(m,o));
   }else{
     if(!fore){
       c.save();c.translate(dx,0);cloud();floorFX();detonate(false);c.restore();
       airWake(o);
     }else{
       if(f>=142&&f<178){
         let a=1-sm(148,178);
         draw('chama'+(floor(f/2)%4+2),o.x-96,o.y-o.h*.47,145,124,.22,.86*a);
         burst(o.x-85,o.y-o.h*.51,144,64,168,35,-.47,101);
       }
       const reach=max(0,(dir>0?V.rules.width-V.rules.margin-e.x:e.x-V.rules.margin)*scale);
       collisionGround(x0+min(config.flight,reach),x0+min(config.flight+config.skip,reach));
       c.save();c.translate(dx,0);detonate(true);c.restore();
       if(f>=132&&f<188)embers(131,1130,736,495,651,.021,f,sm(132,140)*(1-sm(144,188)),1777);
       fade('#fff9cf',.24*flash*dec(130,2.5));
     }
     dash(m,fore,abs(e.fist-e.start)*scale);
   }
 }
 c.restore();
}
function paint(ctx,g,actors,amount,light,fore){
 if(!amount||!A.glow||!A.preparo0||smoke.length<20)return;
 const a=actors[0],b=actors[1];
 if(!(a.estopim||b.estopim||a.lancamento||b.lancamento))return;
 const gpu=V.Eclipse.active&&background&&V.Eclipse.bodies;
 const box=fore?foreground:background;
 flash=light;
 stride=gpu?(V.prefs.adaptive&&V.Eclipse.speed.tier>=2?2:1):3;
 start(ctx,box,gpu,amount);
 if(gpu&&g.superFreeze?.solar&&stationary(g.superFreeze)){
   if(!fore){
     still.surface=ctx.canvas;still.width=ctx.canvas.width;
     still.actors=actors;still.back.copyFrom(mat);
   }else if(still.actors){
     still.front.copyFrom(mat);still.freeze=g.superFreeze;
   }
 }
 scene(g,actors,0,fore);scene(g,actors,1,fore);
 flush(box,gpu);
}
V.Estopim={prepare,warm,camera,paint,repaint,clear,clips,stats:()=>[background?.limit,foreground?.limit]};

})();
