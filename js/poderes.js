/* Ignição · desenho de efeitos na escala da arena.
   As duas camadas compartilham o tempo da simulação. Só o contato confirmado
   desenha a ruptura. Não há aleatoriedade por renderização nem leitura de comandos. */
(()=>{
'use strict';
const V=globalThis.V,PI=Math.PI,TAU=PI*2,{sin,cos,pow,abs,min,max,sqrt}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u,fract=v=>v-Math.floor(v);
const seed=n=>fract(sin(n*27.731+9.35)*7753.186);
function ramp(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function fill(c,col,cmd){c.fillStyle=col;c.beginPath();cmd();c.closePath();c.fill()}
function bloom(c,x,y,rx,ry,col,opacity,angle=0){
 if(rx<=.5||ry<=.5||opacity<.006)return;
 c.save();c.globalAlpha*=min(1,opacity);c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
 c.globalCompositeOperation='lighter';
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,col);g.addColorStop(.32,col+'96');g.addColorStop(.71,col+'28');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function sliver(c,x,y,dx,dy,w,col){
 const l=Math.hypot(dx,dy)||1,nx=dy*w/l,ny=-dx*w/l;
 fill(c,col,()=>{c.moveTo(x,y);c.lineTo(x+.22*dx+nx,y+.22*dy+ny);c.lineTo(x+dx,y+dy);c.lineTo(x+.41*dx-nx*.73,y+.41*dy-ny*.73)});
}
function flick(c,x,y,d,a,r,col){
 c.save();c.translate(x,y);c.rotate(a);c.scale(d,r);
 fill(c,col,()=>{c.moveTo(0,0);c.bezierCurveTo(.34,-1.31,.46,-.23,1,0);c.quadraticCurveTo(.63,.19,.4,.78);c.quadraticCurveTo(.17,1.07,0,0)});c.restore();
}
// Plano do piso. Os reflexos recebem a cor do poder, sem tingir a tela toda.
function ground(c,x,w,t,k,fire,flash){
 if(k<=.01)return;
 c.save();const opacity=c.globalAlpha*k;c.globalAlpha=opacity;c.translate(x,0);
 const col=fire?'#ff5e0e':'#12fbd5',hot=fire?'#fff08e':'#d8fff2';
 bloom(c,0,3,w*1.47,23,col,.49*flash);bloom(c,0,-17,w*.84,62,col,.35*flash);
 for(let i=0;i<18;i++){
   const p=fract(seed(i+27)+t*.011),x0=(seed(i+8)-.5)*w*1.75,size=(1-p)*w*(.09+.4*seed(i*7));
   c.globalAlpha=opacity*(1-p)*(.41+.26*flash);
   sliver(c,x0,p*26-2,size,.4,.6+2*seed(i),i%3?col:hot)
 }
 c.restore()
}
function smoke(c,x,y,w,t,q){
 c.save();c.globalAlpha*=q;c.translate(x,y);c.scale(w,w);
 for(let i=0;i<6;i++){
   const b=sin(t*.16+i*1.92),u=i/5;
   c.fillStyle=i%2?'#401933':'#361932';c.beginPath();
   c.arc(u*19-9,-4-i*2,6+3*b,0,TAU);c.fill()
 }
 c.restore();
}
function embers(c,t,s,k,fx,front,flash){
 const n=front?48:61;
 for(let i=0;i<Math.ceil(n*fx);i++){
  const a=i+(front?200:11),u=fract(seed(a+2)+t*(.017+.021*seed(a+17)));
  const h=u*(185+234*seed(a+3))*s;
  const d=50+seed(a+61)*113;
  const ax=i%2?1:-1;
  const x=50+ax*d*(.41+u*.81)+26*sin(u*6+a)+u*20;
  const y=-10-h,mag=sin(PI*u)*(front?1:.74);
  if(front&&x>-48&&x<37&&y<-136&&y>-255)continue;
  const q=2+17*seed(a+9)*mag;
  c.save();c.globalAlpha*=mag*k;
  if(i%5===0)bloom(c,x,y,12,17,'#ff4709',.71*flash);
  if(i%7===0)flick(c,x,y,q*1.52,-1.24+sin(a+u*6)*.6,q*.34,'#ff6421');
  else sliver(c,x,y,q*(.5*cos(u*6+a)+ax*.14),-q,1.8*mag+.3,i%3?'#ffe271':'#ff5421');
  c.restore()
 }
}
// Fita em curva com bordas pintadas e uma segunda lâmina de luz interna.
function blade(c,curve,thick,palette,phase=0,torn=0,n=34){
 const xs=[],ys=[],dx=[],dy=[];
 for(let i=0;i<=n;i++){const v=curve(i/n);xs.push(v[0]);ys.push(v[1])}
 for(let i=0;i<=n;i++){
  const u=i/n,da=xs[min(i+1,n)]-xs[max(i-1,0)],db=ys[min(i+1,n)]-ys[max(i-1,0)];
  const r=pow(max(0,sin(PI*u)),.77)*(.48+.64*u)*thick/(Math.hypot(da,db)||1);
  dx.push(-db*r);dy.push(da*r)
 }
 function strip(hi,lo,col,begin=0,end=n,cut=0){
  c.fillStyle=col;c.beginPath();
  for(let i=begin;i<=end;i++){
   const q=sin((i-begin)/(end-begin)*PI);
   const z=lo+(hi-lo)*min(1,q*5);
   c.lineTo(xs[i]+dx[i]*z,ys[i]+dy[i]*z)
  }
  for(let i=end;i>=begin;i--){
   const r=lo+(cut?cut*max(0,sin(phase+i*.92))**12:0);
   c.lineTo(xs[i]+dx[i]*r,ys[i]+dy[i]*r)
  }
  c.closePath();c.fill()
 }
 strip(.89,-1,palette[0],0,n,torn);
 if(palette[1])strip(.77,-.57,palette[1],1,n,torn*.7);
 if(palette[2])strip(.57,.005,palette[2],3,n);
 if(palette[3])strip(.49,.31,palette[3],Math.floor(n*.36),n-1);
}
const hot=['#d52318','#ff6607','#ffce27','#fff8bb'];
const pale=['#ff9212','#ffdc44','#ffffd4'];
const cool=['#006689b3','#19e6ccdf','#a6ffdf','#fcfff5'];
const breeze=['#008fae95','#3dffdcc9','#e3fff2'];
const leafColors=['#bffe53','#36dc99','#edfdb4','#62f497'];
function spiral(c,x,y,w,h,start,span,rise,thick,paintSet,angle=0,rough=0){
 c.save();c.translate(x,y);c.rotate(angle);
 blade(c,u=>[cos(start+span*u)*w,(.5-u)*rise+sin(start+span*u)*h],thick,paintSet,start,rough,43);
 c.restore();
}
const atlas=['brasa','tufao'].map(name=>Array.from({length:20},(_,i)=>{
 return V.prancha(name+i,name==='brasa'?0:3);
}));
function ink(c,fire,t,x,y,w,h,op,skew=0,mode='source-over'){
  if(op<.015||w<=0||h<=0)return;
  const cell=atlas[fire?0:1][Math.floor(t+2400)%20];
  if(!cell?.naturalWidth)return;
  c.save();c.translate(x,y);c.transform(1,0,skew,1,0,0);c.globalAlpha*=min(1,op);
  c.globalCompositeOperation=mode;
  c.drawImage(V.prefs.adaptive?V.Prisma.fonte(cell):cell,-w*.5,-h,w,h);c.restore()
}
function kairo(c,f,t,fx,front,flash){
 const p=f.t-f.move.startup,up=ramp(p,-5,2),peak=ramp(p,-2,3),decay=1-ramp(p,6,19),heat=1-ramp(p,4,14);
 const strength=decay*(.26+.74*ramp(p,-8,0)),v=t*.43;
 const top=(p<0?mix(54,283,ramp(p,-6,0)):300+53*ramp(p,0,6))+7*sin(v);
 const mao=V.Cartum?.emissao?.local(f),armX=mao?mao.x:p<-6?1:p<-2?65:47;
 const armY=mao?mao.y:p<-6?-76:p<-3?-102:p<-2?-129:p<0?-221:-255;
 if(!front){
  ground(c,40,101+66*up,t,strength,true,flash);
  bloom(c,47,-top*.48,130*strength+30,top*.88,'#ff3609',strength*.53*flash);
  for(let i=0;i<6;i++){
   const u=fract(seed(i+19)+t*.023);
   smoke(c,51+(i%2?1:-1)*(50+94*u),-6-48*u,1.24+u*1.8,t+i,.59*up*decay*(1-u))
  }
  c.save();c.globalAlpha*=strength;
  // Coluna de convecção com bordas vivas, seguida pelas línguas laterais.
  const spread=.57+.43*up;
  ink(c,true,t+8,18,-1,166*spread,top*.91,.87,.19);
  ink(c,true,t+3,110,-1,149*spread,top*.93,.86,-.13);
  ink(c,true,t,58,-1,268*spread,top*1.16,.99,-.012);
  for(let i=0;i<6;i++){
    const s=fract(seed(i*4)+t*.028),sign=i%2?1:-1;
    const x=51+sign*(28+(seed(3+i)*97+19*s)*up);
    ink(c,true,t+i,x,-top*.76*s,15+25*seed(i),26+70*sin(PI*s),.9*sin(PI*s),sin(i+v)*.32)
  }
  c.restore();
  embers(c,t,up*.81+.25,strength,fx,false,flash);
  if(heat>.08&&p<6){
    bloom(c,armX,armY,91,82,'#ff7409',.5*flash*strength);
    ink(c,true,t-3,armX+3,armY+11,61*heat,51+49*up,.94,.09);
  }
 }else{
   const a=heat*ramp(p,-3,0);
   bloom(c,69,-top*.43,98,top*.61,'#ff6005',a*.34*flash);
   if(a>.009){
    c.save();c.globalAlpha*=a;
    // A chama segue o punho pelo lado de fora e deixa a expressão visível.
    for(let i=0;i<3;i++){
      const off=i===1?19:i===2?-11:0;
      const q=v*.77+i*2.2;
      blade(c,u=>[mix(12,46,u)+off+sin(PI*u)*91+sin(1.4+u*8+v*.35)*(11+5*i),-3-u*top*(.93+.045*i)+9*sin(u*PI*3+q)],i===0?15:3.2,i===0?hot:pale,q,1.27);
    }
    for(let i=0;i<8;i++){
      const u=fract(seed(25+i)+t*.034);
      const x=42+sin(u*PI)*90+16*sin(u*7+v*.35);
      const y=-top*u*.9;
      ink(c,true,t+i,x+13*sin(i*2.1),y,22+40*sin(PI*u),40+100*sin(PI*u),.93*sin(PI*u),u>.65?.45:-.3)
    }
    spiral(c,42,-41,147,24,2.92,-2.87,73,7,hot,-.08,.8);
    spiral(c,42,-v%5-42,175,26,2.65,-2.45,73,2.7,pale,-.09);
    if(p<6){
      const size=p<0?14+3*ramp(p,-6,0):22;
      bloom(c,armX,armY,39,51,'#ff890d',.48*flash);
      ink(c,true,t,armX-17,armY+6,15,68,.64,-.11);
      ink(c,true,t+8,armX+17,armY+11,18,65,.67,.04);
      spiral(c,armX,armY,size*1.22,size,1.55+v*.25,2.91,7,3,pale,-1.04,.35);
    }
    if(peak>.1){
     for(let i=0;i<7;i++){
      const sn=i%2===0?-1:1;
      const q=fract(seed(305+i)+t*.06);
      sliver(c,69+sn*(80+q*83),-11,35*sn,-17-56*seed(42+i),4*(1-q),i%3?'#ffab15':'#ffed85');
     }
    }
    c.restore()
   }
   embers(c,t,.27+.73*up,(1-ramp(p,11,26))*ramp(p,-8,-2),fx,true,flash)
 }
}
function leaves(c,t,w,h,strength,front,fx,flash){
 for(let i=0;i<47*fx;i++){
  const u=fract(seed(124+i)+t*(.013+seed(i)*.016));
  const a=t*.21+i*2.84+u*3;
  if((sin(a)>0)!==front)continue;
  const z=.66+.38*sin(a);
  const x=21+w*(.51+.71*seed(90+i)+.35*u)*cos(a);
  const y=-u*h+sin(a)*23;
  if(y>2||front&&x>-44&&x<73&&y<-131&&y>-245)continue;
  const d=(5+11*seed(i))*z;
  c.save();c.translate(x,y);c.rotate(a*.8+t*.16+i*.8);c.scale(d,max(1,d*(.26+.19*sin(i+u*11))));
  c.globalAlpha*=sin(u*PI)*strength;
  fill(c,leafColors[i%4],()=>{c.moveTo(-.71,0);c.quadraticCurveTo(-.24,-1.47,.73,-.1);c.quadraticCurveTo(.18,1.09,-.71,0)});
  fill(c,'#00896ebf',()=>{c.moveTo(-.71,0);c.lineTo(.73,-.1);c.quadraticCurveTo(.13,1.04,-.71,0)});c.restore();
 }
}
function lume(c,f,t,fx,front,flash){
 const p=f.t-f.move.startup,v=t*.22;
 const up=ramp(p,-4,3),rise=ramp(p,-6,7),heat=1-ramp(p,7,17),tail=1-ramp(p,10,24);
 const w=79+75*up+12*sin(v),h=63+245*rise+51*up;
 const energy=(.08+.92*ramp(p,-7,0))*tail;
 const bright=.86+.14*sin(v*1.6);
 if(!front){
   ground(c,18,w,t,energy,false,flash);
   bloom(c,30,-.56*h,w*1.27,h*.73,'#07e6c5',.39*flash*heat);
   ink(c,false,t,19,2,w*2.9,h*1.12,energy*.84,-.032);
   ink(c,false,t+3,12,1,w*2.32,h*.94,energy*.51,.04,'lighter');
   // Profundidade do funil ao fundo. Cada volta tem abertura, inclinação e velocidade próprias.
   c.save();c.globalAlpha*=energy;
   for(let j=0;j<3;j++){
    const A=.13+.313*j,dy=-h*A+13*cos(v+j);
    const r=w*(.55+A*.68);
    const tilt=-.28+.16*sin(v*.42+j);
    spiral(c,22,dy,r,39,PI+.14*cos(v+j),3.19,52+j*7,6+j*2,breeze,tilt,.77);
    spiral(c,22,dy-11,r+11,41,PI+.17,3.13,55+j*5,2.1,['#c9fff0'],tilt);
    spiral(c,22,dy+9,r+5,44,PI-.22,2.66,48+j*3,1.7,['#4ef584'],tilt)
   }
   c.restore();
 }else{
   c.save();c.globalAlpha*=energy*bright;
   ink(c,false,t+1,36,0,w*2.42,h*.49,.43,.14,'lighter');
   const sweep=ramp(p,-3,5);
   // Lâmina de vento que sobe na tangente do chute.
   const cut=clamp(.36+sweep*.68),rr=w*.87+15;
   const trace=(u,d)=>{const a=2.11-u*3.31*cut;
     return [29+cos(a)*(rr+d)+u*19, -111+sin(a)*(92+d)-u*h*.31]};
   bloom(c,41+rr,-135,49,111,'#22ffdf',.57*flash,-.19);
   blade(c,u=>trace(u,2),11+5*up,['#097b9974','#22ffcd98','#acffef','#ffffff'],v,1.37,56);
   blade(c,u=>trace(u,-7),3.5,['#46ffd0','#fefff0'],v,1.3,50);
   blade(c,u=>trace(u,24),2.6,['#13d7bf','#baffcf','#fcffeb'],v,0,47);
   blade(c,u=>trace(u,46),1.76,['#a3ff6e'],v,0,47);
   if(p>=0&&p<=10){
    const a=2.11-2.1*cut;
    bloom(c,38+rr*cos(a),-111+92*sin(a)-.2*h,49,59,'#45ffce',.53*flash);
   }
   // A volta frontal passa abaixo do rosto e abre espaço entre os cortes.
   const angle=-.29+.051*sin(v);
   spiral(c,8,-h*.22,w*1.08,19,3.4,-3.31,51,7.4,breeze,angle,.83);
   spiral(c,1,-h*.22-8,w*1.2,23,3.29,-3.16,58,2.3,['#c9fff0'],angle);
   spiral(c,13,-16,w*.84,12,3.09,-2.89,11,6,breeze,-.04,.82);
   if(rise>.39){
     c.save();c.globalAlpha*=ramp(rise,.39,.99);
     spiral(c,32,-h*.925,w*1.25,29,3.24,-2.85,47,5.6,breeze,-.16,.68);
     spiral(c,32,-h*.925-7,w*1.31,35,3.56,-2.73,61,2.2,['#c7ff87'],-.16);
     c.restore();
   }
   c.restore()
 }
 if(energy>.008){
  c.save();c.globalAlpha*=energy*.88;
  for(let i=0;i<13*fx;i++){
   const u=fract(seed(i*3)+t*.025);
   const a=seed(i+2)*TAU+v*.89;
   if((sin(a)>.03)!==front)continue;
   const r=w*(.83+.56*u);
   const y=-u*h;
   if(front&&y<-130&&y>-245&&cos(a)<.4&&cos(a)>-.45)continue;
   spiral(c,22,y,r,22,a,-.81-1.37*seed(4+i),20+u*38,1.1+seed(i)*1.6,[i%3?'#dcffed':'#a0ff68'],-.23)
  }
  c.restore()
 }
 leaves(c,t,w*1.13,h+62,energy,front,fx,flash)
}
function impact(c,e,fx,front,flash){
 const fire=e.id===0,k=e.age/e.life,u=1-(1-k)**2;
 const r=26+u*88,force=1-ramp(k,.14,1),pow=force*fx;
 c.save();c.translate(e.x,-e.y);c.scale(e.dir,1);
 if(!front){
   bloom(c,0,0,r*2.23,r*2.23,fire?'#ff4813':'#05ecbd',flash*pow*.75);
   if(k<.58){
    c.globalAlpha*=pow*(1-k);
    spiral(c,0,0,r,r,1.14,2.87,0,4,fire?hot:cool,-.4);
    spiral(c,0,0,r*.91,r,4.81,1.78,9,8,fire?hot:cool,-.4)
   }
 }else{
  c.globalAlpha*=pow;
  if(e.age<7){
   c.save();c.rotate(-.89);c.globalAlpha*=(1-e.age/7)*(.63+.37*flash);
   const f=1+u*.52;
   c.scale(f,f);
   for(let i=0;i<10;i++){
     const a=(i+seed(411+i)*.6)*TAU/10,r=(i%5===0?97:20+seed(22+i)*42);
     sliver(c,-cos(a)*8,-sin(a)*8,cos(a)*r,sin(a)*r,11,fire?'#ff6831':'#11deb2');
     sliver(c,-cos(a)*10,-sin(a)*10,cos(a)*r*.77,sin(a)*r*.77,5,fire?'#ffef8d':'#e3ff9d')
   }
   sliver(c,-48,0,140,0,7,'#fffeee');
   sliver(c,0,-35,0,75,5,'#fffeee');
   bloom(c,0,0,55,43,fire?'#ffb822':'#9cffd1',flash);
   c.restore()
  }
  for(let i=0;i<27*fx;i++){
   const a=-1.06+(seed(i+11)-.5)*4.37,d=(.16+u)*(.24+seed(i+9))*139;
   const x=cos(a)*d,y=sin(a)*d+k*k*34;
   const len=(8+seed(i+111)*42)*(1-k);
   sliver(c,x,y,cos(a)*len,sin(a)*len,1.12+2*seed(i),fire?(i%2?'#ff8e28':'#fffdb0'):(i%3?'#dbfff7':'#b4ff86'))
  }
 }
 c.restore()
}
// Ignição • energia de avanço. Toda a geometria é local ao pé de apoio.
// O desenho do lutador separa o volume de fundo dos fios que cruzam a frente.
const trails=['jato','arco'].map(name=>Array.from({length:16},(_,i)=>{
 return V.prancha(name+i,name==='jato'?0:3);
}));
function stamp(c,fire,t,x,y,w,h,rot,gain,add=false){
 if(gain<.01||w<1||h<1)return;
 const tex=trails[fire?0:1][Math.floor(t)&15];
 if(!tex?.naturalWidth)return;
 c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha*=clamp(gain);
 if(add)c.globalCompositeOperation='lighter';
 c.drawImage(V.prefs.adaptive?V.Prisma.fonte(tex):tex,(fire?-.854:-.5)*w,-.5*h,w,h);c.restore();
}
// Linhas de fluxo que se separam da coroa, com a velocidade indicada pela cauda.
function driftStreaks(c,t,x,y,len,span,energy,fx,front,fire,tilt){
 const count=front?18:29;
 const colors=fire?['#ff5322','#ffe591','#ffba2a','#fff4ab']:['#44fac0','#efffd4','#acfc72','#abffff'];
 c.save();c.translate(x,y);c.rotate(tilt);
 for(let i=0;i<count*fx;i++){
   const j=i+(front?100:60),u=fract(t*(.031+.034*seed(j))+seed(j+8));
   const sign=j%2?1:-1;
   const r=sin(u*PI);
   const px=-len*u,py=sign*(.19+.84*seed(j+9))*span*(.4+u*.84)-u*u*span*(fire?.58:.16);
   if(front&&px<-38&&py<-39&&py>-128)continue;
   const width=.7+seed(j+35)*1.74;
   const trail=-(4+(front?28:48)*seed(j+13))*(.24+.76*r);
   c.save();c.globalAlpha*=energy*r*(front?.9:.81);
   if(i%5===0)flick(c,px,py,7+width*5,-u*3.1+sin(j),width*1.21,colors[i%4]);
   else sliver(c,px,py,trail,trail*(fire?.08:.03)+sin(j+4*u)*3,width,colors[i%4]);
   c.restore();
 }
 c.restore()
}
function edge(c,x,y,r,start,span,width,colors,t,squash=1,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(squash,1);
 blade(c,u=>{
   const a=start+span*u,d=r*(1+.027*sin(u*11+t*.43));
   return [cos(a)*d,sin(a)*d]
 },width,colors,t*.55,.89,46);
 c.restore()
}
function motion(f,t){
 const m=f.move,age=f.t-m.startup,launch=ramp(age,-3,0);
 const recover=age-m.active;
 const energy=ramp(f.t,-1,m.startup-1)*(1-ramp(recover,0,min(12,m.recovery-2)));
 const strength=launch*(1-ramp(recover,-1,7));
 const wake=ramp(f.t,-1,m.startup*.68)*(1-ramp(recover,1,min(14,m.recovery)));
 return {age,recover,launch,energy,strength,wake,time:t};
}
// Punho de brasa. Na pose em escorço a luva ocupa um círculo de 40 unidades.
// A labareda central fica atrás dela para preservar os dedos e as linhas da manga.
function fistFire(c,f,t,fx,front,flash){
 const {age,recover,launch,energy,strength,wake}=motion(f,t),air=f.move.air;
 const mao=V.Cartum?.emissao?.local(f),x=mao?mao.x:air?mix(31,126,launch):age<0?mix(29,74,ramp(age,-7,0)):mix(103,87,ramp(recover,0,8));
 const y=mao?mao.y:air?-107:age<0?mix(-143,-115,ramp(age,-8,-2)):mix(-103,-144,ramp(recover,0,6));
 const r=(23+32*launch+2.6*sin(.73*t))*(air?.84:1);
 const sweep=ramp(age,-4,1),v=t*.47;
 if(!front){
   if(!air&&f.y<6)ground(c,73,127,t,wake*.77,true,flash);
   bloom(c,x,y,r*2.77,r*2.32,'#ff420c',energy*.81*flash);
   stamp(c,true,t,x+17,y-3,90+144*launch,r*3.04,.12,energy);
   ink(c,true,t+5,x+5,y+26,102+34*launch,r*2.36,.95*energy,-.14);
   for(let j=0;j<5;j++){
     const a=-2.72+j*1.14+.16*sin(t*.49+j),dr=.76*r;
     const h=38+24*sin(v+j*.79);
     stamp(c,true,t+j*3,x+cos(a)*dr,y+sin(a)*dr,46+46*launch+h,25+24*launch,a+2.68,energy*.86)
   }
   driftStreaks(c,t,x,y,100+96*launch,94,wake,fx,false,true,.08);
 }else{
   c.save();c.globalAlpha*=energy;
   // Um contorno quebrado percorre os nós dos dedos e se abre na recuperação.
   for(let j=0;j<3;j++){
    const a=j*TAU/3-v*.43;
    edge(c,x,y,r+3*j,a,1.74,6+j,hot,t+j,1.05);
    edge(c,x,y,r+5*j+5,a-.16,1.45,1.86,pale,t+j,1.05)
   }
   for(const sign of [-1,1]){
     const len=(sign===-1?72:135)*launch+41;
     blade(c,u=>[x+32-len*u,y+sign*(.48+.44*sin(u*PI))*r+u*(sign*17-5)+sin(u*8+v)*4],5+3*launch,pale,v,1);
     ink(c,true,t+sign*4,x+sign*r*.8,y+23,26+18*launch,r*1.51+12,.84,sign===1?-.08:.14);
   }
   c.restore();
   // Fragmentos em ascensão orientados pela frente da luva.
   for(let i=0;i<14*fx;i++){
     const u=fract(.059*t+seed(i+55)),a=i*2.4+t*.19;
     const b=(.75+.53*seed(i+51))*r;
     const px=x+b*cos(a)+.5*u*r,py=y+b*sin(a)-53*u;
     if(py<-151&&px<68)continue;
     c.save();c.globalAlpha*=sin(u*PI)*strength;
     flick(c,px,py,7+7*seed(i+8),-1.19+.3*sin(a),1.46+1.81*seed(11+i),i%2?'#ff7a0d':'#ffeb79');
     c.restore()
   }
   bloom(c,x+28,y,53,48,'#ff7a04',strength*.39*flash);
   driftStreaks(c,t,x+12,y,127+99*sweep,87,wake,fx,true,true,.14)
 }
}
// Arranque solar. O punho concentra o calor, com dois planos de propulsão
// atrás dos ombros e tornozelos e uma onda longitudinal em primeiro plano.
function solar(c,f,t,fx,front,flash){
 const {age,energy,launch,strength,wake}=motion(f,t),v=t*.41;
 const mao=V.Cartum?.emissao?.local(f),reach=ramp(f.t,0,f.move.startup),x=mao?.x??mix(25,141,launch),y=mao?.y??mix(-116,-162,launch);
 const len=(112+220*reach)*(1+.03*cos(v));
 if(!front){
    ground(c,-36,179,t,wake,true,flash);
    bloom(c,-63,-98,212,103,'#ff5208',.6*flash*wake,-.13);
    for(let j=0;j<3;j++){
      const foot=j===2,ox=foot?-55:27-j*33,oy=[-128,-84,-23][j];
      stamp(c,true,t+j*3,ox,oy,len*(j===1?1.17:.93),[107,72,52][j],foot?-.014:-.11+.068*sin(v+j),wake*(foot?.94:.87));
    }
    for(let i=0;i<4;i++){
      const u=fract(t*.053+.22*i);
      smoke(c,-71-len*u*.68,-2-u*18,.8+u*1.23,t+i,wake*.32*sin(PI*u));
    }
    stamp(c,true,t+4,x+30,y,54+201*launch,83,-.052,energy);
    ink(c,true,t,x+11,y+27,82,85,energy,-.48);
    bloom(c,x+19,y,97,72,'#ff6703',energy*.73*flash);
    driftStreaks(c,t,-38,-79,len,97,wake,fx,false,true,-.099);
 }else{
   c.save();c.globalAlpha*=wake;
   for(const side of [-1,1]){
     const py=side<0?-129:-24;
     const q=side<0?0:1;
     const path=u=>[39-len*u,py+(q?8:21)*u+sin(PI*u)*(q?12:31)+6*sin(6*u+v+q)];
     blade(c,path,side<0?6:10,hot,v,.83);
     blade(c,u=>{const [x,y]=path(u);return [x-21,y-9*side]},2.1,pale,v+1)
   }
   c.restore();
   if(strength>.01){
    c.save();c.globalAlpha*=strength;
    edge(c,x,y,66,-1.76,3.3,14,hot,t,.62,-.09);
    edge(c,x,y,74,-1.21,2.93,4,pale,t+.8,.61,-.08);
    for(const s of [-1,1]){
     blade(c,u=>[x+29-u*(s<0?87:161),y+s*(9+28*sin(PI*u*.8))+u*4+2*sin(u*14+v)],5.7,pale,t,1.2)
    }
    stamp(c,true,t,x+10,y+23,108,28,.08,.83);
    c.restore()
   }
   driftStreaks(c,t,56,-57,len+117,74,wake,fx,true,true,-.095)
 }
}
// Arco de vento. A parte de trás da onda acompanha o joelho recolhido.
// Na abertura, o ponto de maior luminosidade segue a extensão da perna.
function windArc(c,f,t,fx,front,flash){
 const {age,recover,launch,energy,strength,wake}=motion(f,t),air=f.move.air;
 const turn=ramp(age,-1,4),lift=ramp(age,-4,0);
 const cx=mix(40,65,launch),cy=mix(-83,air?-106:-136,lift);
 const radius=(39+84*lift+7*turn)*(air?.84:1);
 const theta=mix(.97,-.47,turn)-.058*max(0,recover);
 const bootX=mix(47,air?131:157,lift),bootY=air?-110:mix(-69,-171,lift)-37*turn;
 if(!front){
  if(!air&&f.y<6)ground(c,29,112,t,wake*.73,false,flash);
  bloom(c,cx+41,cy,radius*1.38,radius*1.24,'#1af6bb',energy*.57*flash);
  stamp(c,false,t,cx,cy,radius*2.27,radius*2.17,theta,energy*.97);
  stamp(c,false,t+6,cx-17,cy,radius*2.48,radius*2.44,theta+.19,energy*.45,true);
  bloom(c,bootX,bootY,84,85,'#44fce6',.74*energy*flash);
  leaves(c,t,168,268,energy*.87,false,fx,flash);
 }else{
   c.save();c.globalAlpha*=energy;
   // A frente do arco deixa o rosto da Lume à vista.
   edge(c,cx,cy,radius,1.86+theta*.32,-2.73-.54*turn,10.3,cool,t,1,.14);
   edge(c,cx,cy,radius+12,2.01+theta*.42,-3.2-.52*turn,3.75,breeze,t+.5,1,.15);
   edge(c,cx,cy,radius+20,1.63+theta*.28,-2.13-.32*turn,1.85,['#c6ff77'],t,1,.12);
   edge(c,cx,cy,radius-13,.99+theta*.6,-1.82,3.5,['#17cdbfcc','#ebffe4'],t+1,1,.09);
   for(let j=0;j<18*fx;j++){
     const u=fract(seed(j+15)-.049*t),a=-1.57+3.52*u+theta*.32,d=radius*(.81+.5*seed(j)),
       x=cx+d*cos(a),y=cy+d*sin(a),length=10+25*seed(j+18);
     sliver(c,x,y,-length*sin(a),length*cos(a),.6+1.4*seed(j+5),j%4?'#d7fff4':'#b5ff59')
   }
   c.restore();
   bloom(c,bootX+6,bootY,47,31,'#61ffdc',.63*strength*flash,-.6);
   leaves(c,t+2,147,255,wake*.68,true,fx,flash)
 }
}
// Passo da brisa deixa um sulco de ar comprimido rente ao chão.
function breezeStep(c,f,t,fx,front,flash){
 const {age,energy,launch,strength,wake}=motion(f,t),v=t*.27;
 const q=ramp(f.t,0,f.move.startup),x=mix(19,143,launch),y=mix(-60,-33,launch);
 const len=118+218*q;
 if(!front){
   ground(c,0,218,t,wake,false,flash);
   bloom(c,-69,-39,240,73,'#00e6cd',wake*.49*flash,-.021);
   stamp(c,false,t,-83,-37,1.84*len,86,.04,wake*.87);
   c.save();c.translate(-31,-53);c.transform(1,0,.47,1,0,0);
   ink(c,false,t,0,48,len*1.46,126,.76*wake,.14);
   c.restore();
   for(let j=0;j<5;j++){
     const a=j*.35+v;
     blade(c,u=>[18-len*u,-24-j*12-37*u*u+sin(a+u*5)*16],(4+j*.81)*wake,breeze,v+.26*j,.94)
   }
   driftStreaks(c,t,-3,-45,len,46,wake,fx,false,false,.08);
   bloom(c,x,y,98,48,'#38ffbb',.81*energy*flash)
 }else{
   c.save();c.globalAlpha*=energy;
   stamp(c,false,t+4,x-75,y,230,80,-.04,.51);
   spiral(c,3,-31,196,21,3.11,-3.35,19,6.3,cool,-.023,.67);
   spiral(c,-23,-28,213,27,3.05,-2.82,11,2.2,['#89ff8a'],-.037,.23);
   const tip=x+29;
   for(let j=0;j<3;j++){
      const path=u=>[tip-(len+79)*u,-31+sin(PI*u)*(17+j*5)-u*(14+19*j)+sin(5*u+v+j)*4];
      blade(c,path,j===0?7:j===1?2.4:1.5,j===0?breeze:j===1?['#f1ffeb']:['#8cff84'],v+j,.79)
   }
   c.restore();
   if(strength>.01){
    c.save();c.globalAlpha*=strength;
    edge(c,x-4,y-3,49,-1.96,2.57,10,cool,t,.77,.07);
    edge(c,x-4,y-3,56,-1.75,2.33,2.2,['#cffc72'],t,.81);
    c.restore()
   }
   driftStreaks(c,t,x,-27,len,35,wake,fx,true,false,.025);
   for(let i=0;i<14*fx;i++){
    const u=fract(seed(i)+.043*t);
    c.save();c.globalAlpha*=wake*sin(u*PI);
    flick(c,138-u*(len+130),-5-u*(41+36*seed(i+3)),14,3.2+sin(v+i)*.63,3.2,leafColors[i%4]);c.restore()
   }
 }
}


const elementals=new Set(['special','rush','skill','assist','alt']);
const technique=id=>id==='assist'?'rush':id==='alt'?'skill':id;
const P=V.Poderes={
 ativo:true,atlas:[...atlas,...trails],
 aplica:f=>P.ativo&&(f.id===0||f.id===3)&&f.state==='attack'&&elementals.has(f.move?.id),
 evento:e=>P.ativo&&(e.id===0||e.id===3)&&elementals.has(e.move),
 light(f,strength){
   const q=ramp(f.t,1,f.move.startup+1),fire=f.id===0,m=technique(f.move.id);
   const [dx,dy]=m==='skill'?(fire?[55,211]:[124,154]):
      m==='rush'?(fire?[136,154]:[134,35]):(fire?[105,107]:[151,f.move.air?110:184]);
   return {x:f.x+f.dir*dx*q,y:f.y+88+(dy-88)*q,col:fire?'#ff782c':'#45ffbe',power:strength*(.33+.67*q)}
 },
 draw(c,f,tick,fx,front,flash=.6){
   if(!fx||f.t-f.move.startup>26)return;
   const m=technique(f.move.id),fire=f.id===0,assist=m!==f.move.id;
   c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);c.globalAlpha*=fx;
   if(assist){
     c.translate(0,-9);c.scale(.92,.92);c.globalAlpha*=.79;
   }
   const t=f.t*.72+.28*tick;
   const render=m==='skill'?(fire?kairo:lume):m==='rush'?(fire?solar:breezeStep):(fire?fistFire:windArc);
   render(c,f,t,fx,front,flash);
   c.restore()
 },
 impact(c,e,fx,front,flash){
   if(!(e.damage>0)||!fx)return;
   const m=technique(e.move);
   if(m==='skill'){impact(c,e,fx,front,flash);return}
   const fire=e.id===0,rush=m==='rush',k=clamp(e.age/e.life),v=1-(1-k)**2,life=1-ramp(k,.06,1);
   const a=fire?-.12:rush?-.21:-.62;
   c.save();c.translate(e.x,-e.y);c.scale(e.dir,1);
   // O chute rasteiro levanta ar e poeira. A onda não atravessa o piso.
   if(!fire&&rush){c.beginPath();c.rect(-330,-440,660,448+e.y);c.clip();c.scale(1,.64)}
   c.rotate(a);c.globalAlpha*=fx*life;
   if(!front){
     const r=42+v*(rush?91:71);
     bloom(c,0,0,2*r,1.6*r,fire?'#ff6014':'#12e5ad',flash*.85);
     // A frente de pressão é liberada exclusivamente após contato com dano.
     if(fire){
       for(let j=0;j<9;j++){
         const angle=-1.42+j*.32+.11*sin(j*4.2);
         const radius=(.58+.56*seed(j+11))*r;
         stamp(c,true,e.age+j*2,cos(angle)*radius,sin(angle)*radius,r*.94,r*.48,angle,.91)
       }
     }else stamp(c,false,e.age,8,0,2*r,2.36*r,-.24,.9);
     edge(c,0,0,r*1.19,-2.1,4.4,8,fire?hot:cool,e.age,rush?.68:.87)
   }else{
     if(k<.54){
       const size=1+v*.56;
       c.save();c.scale(size,size);c.globalAlpha*=(1-ramp(k,.04,.54))*(.62+.38*flash);
       for(let i=0;i<12;i++){
         const az=TAU*(i+seed(i)*.37)/12,w=i%3===0?71:17+seed(i+33)*33;
         sliver(c,-cos(az)*6,-sin(az)*6,cos(az)*w,sin(az)*w,9,fire?'#ff6b13':'#14f5c9');
         sliver(c,0,0,cos(az)*w*.8,sin(az)*w*.8,4,fire?'#fff5a1':'#d4ffb6')
       }
       sliver(c,-36,0,145,0,7,'#fffdf4');
       sliver(c,6,-34,-13,86,5,'#fffcde');
       bloom(c,0,0,63,46,fire?'#ffbc27':'#9affeb',.75*flash);c.restore()
     }
     for(let i=0;i<24*fx;i++){
       const az=(seed(118+i)-.5)*(rush?2.74:3.94),d=(.11+v)*(.29+seed(i+14))*131;
       const x=cos(az)*d,y=sin(az)*d+21*k*k;
       const length=(6+seed(i+27)*37)*(1-k);
       sliver(c,x,y,cos(az)*length,sin(az)*length,.9+seed(i+3)*2.15,fire?i%3?'#ffe48d':'#ff5f1d':i%3?'#dafff3':'#aeff5b')
     }
   }
   c.restore()
 }
};
})();
