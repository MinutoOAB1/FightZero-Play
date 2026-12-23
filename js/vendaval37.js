// Vento da Lume • desenho no espaço de mundo e amostragem pelo passo de simulação.
(()=>{
'use strict';
const V=globalThis.V, {sin,cos,PI,max,min,abs,floor,pow}=Math, tau=PI*2;
const ease=n=>(n=min(1,max(0,n)),n*n*(3-2*n)),ramp=(a,b,t)=>ease((t-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
const rand=i=>{const x=sin(i*134.23+4.84)*45849.183;return x-floor(x)};
const escuro='#041126',folha='#70ffc2',lima='#e1ff8a',claro='#f1fff3',turq='#23efcc',jade='#00ac91';
let hist=[],strikes=[];const shadeCache=new WeakMap();
function tint(frame){
 const im=frame.im;
 if(shadeCache.has(im))return shadeCache.get(im);
 const pic=new OffscreenCanvas(im.width,im.height),c=pic.getContext('2d');
 c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';
 const band=c.createLinearGradient(0,0,0,im.height);band.addColorStop(0,'#c9ffeebb');band.addColorStop(.36,'#21f3cda8');band.addColorStop(1,'#07aca8c7');
 c.fillStyle=band;c.fillRect(0,0,im.width,im.height);
 const b=pic.transferToImageBitmap();shadeCache.set(im,b);return b;
}
function blade(c,x,y,X,Y,w,bend,col){
 const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
 const u=x+dx*.48,v=y+dy*.48;c.fillStyle=col;
 c.beginPath();c.moveTo(x,y);
 c.quadraticCurveTo(u+nx*(bend+w),v+ny*(bend+w),X,Y);
 c.quadraticCurveTo(u+nx*(bend-w),v+ny*(bend-w),x,y);c.fill();
}
function fleck(c,x,y,dx,dy,w,col){
 const l=Math.hypot(dx,dy)||1,nx=-dy*w/l,ny=dx*w/l;
 c.fillStyle=col;c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x+nx,y+ny);c.lineTo(x+dx*.52,y+dy*.52);c.lineTo(x-nx,y-ny);c.fill();
}
const glowCache=new Map();
function glow(c,x,y,rx,ry,col,alpha){
 if(!(alpha>.001&&rx>0&&ry>0))return;
 if(!glowCache.has(col)){
   const pic=new OffscreenCanvas(384,384),b=pic.getContext('2d'),gr=b.createRadialGradient(192,192,0,192,192,192);
   gr.addColorStop(0,col);gr.addColorStop(.14,col+'c4');gr.addColorStop(.38,col+'6a');gr.addColorStop(.71,col+'17');gr.addColorStop(1,col+'00');
   b.fillStyle=gr;b.fillRect(0,0,384,384);glowCache.set(col,pic.transferToImageBitmap());
 }
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
 c.drawImage(glowCache.get(col),x-rx,y-ry,rx*2,ry*2);c.restore();
}
function arc(c,x,y,r,sy,tilt,t0,sw,width,col){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(1,sy);c.beginPath();
 c.arc(0,0,r,t0,t0+sw,sw<0);
 const n=32;
 for(let k=n;k>=0;k--){
  const z=k/n,theta=t0+sw*z,d=r-width*pow(sin(z*PI),.83)*(.62+z*.55);
  c.lineTo(cos(theta)*d,sin(theta)*d);
 }
 c.fillStyle=col;c.fill();c.restore();
}
const camKeys=[
 [-15,898,757,1.44],[8,898,757,1.44],[14,835,798,1.75],[30,813,806,1.84],
 [37,820,798,1.78],[43,936,760,1.45],[49,975,763,1.55],[52,975,763,1.55],
 [59,1074,745,1.32],[66,1074,745,1.32],[75,1142,760,1.56],[79,1142,760,1.56],
 [87,976,736,1.33],[94,966,736,1.34],[104,965,773,1.76],[114,965,774,1.79],
 [138,1001,782,1.9],[158,1032,802,2.04],[168,1064,770,1.8],[172,1090,812,1.99],[179,1090,812,1.99],
 [187,1148,758,1.51],[197,1210,737,1.35],[209,1252,737,1.42],[220,1264,751,1.51],[268,1265,751,1.55]
];
function camera(t,block,orig){
 const T=block?min(t,49):t;
 let i=1;while(camKeys[i+1]&&T>camKeys[i][0])i++;
 const a=camKeys[i-1],b=camKeys[i],u=ramp(a[0],b[0],T);
 let [,x,y,z]=a.map((v,k)=>mix(v,b[k],u));
 if(block){x+=13*ramp(49,70,t);z-=.09*ramp(50,74,t)}
 return {...orig,x,y,z};
}
function freeze(c,t){
 const u=ramp(8,15,t)*ramp(43,35,t);if(u===0)return;
 const v=ramp(10,34,t),x=648,y=-139;
 c.save();c.translate(x,y);c.globalAlpha=u;
 const rg=c.createRadialGradient(0,0,45,0,0,369);
 rg.addColorStop(0,'#22f1ae91');rg.addColorStop(.68,'#0a476051');rg.addColorStop(1,'#06263900');c.fillStyle=rg;c.fillRect(-370,-370,740,740);
 // Três lâminas de pressão formam a órbita durante a suspensão do palco.
 const R=141+32*v;
 for(let j=0;j<3;j++){
   const a=j*tau/3-t*.056;
   arc(c,0,0,R,.92,-.13,a,1.83,10,folha);
   arc(c,0,0,R+7,.92,-.13,a-.05,1.28,2,claro);
   arc(c,0,0,R-7,.92,-.13,a+.36,1.13,3,'#22cbab');
   arc(c,0,0,R+26,.92,-.13,a+.28,.75,1.2,'#bafedd');
   const X=R*cos(a+1.83),Y=R*sin(a+1.83);
   glow(c,X,Y,43,42,folha,.55);
 }
 arc(c,0,0,R*1.41,.43,-.54,t*.09,4.7,11,'#95ffe28e');
 arc(c,0,0,R*1.50,.43,-.54,t*.09+.2,3.7,2,claro);
 for(let i=0;i<104;i++){
  const ang=rand(i)*tau,L=rand(i+1)*42+12,p=(rand(i+5)+t*.036)%1;
  const r=430-316*p,X=cos(ang),Y=sin(ang);
  c.globalAlpha=u*sin(PI*p)*(.2+.65*rand(i+2));
  blade(c,X*(r+L),Y*(r+L),X*r,Y*r,.7+rand(i+9)*2,-2,i%4?folha:claro);
 }
 c.restore();
}
function wake(c,t,a,q){
 if(!hist.length)return;
 // Linhas de pressão nascem apenas no avanço. O desenho da luva fica livre.
 const ongoing=hist.filter(r=>t-r.t<9&&r.t<=t);
 if(!ongoing.length)return;
 c.save();
 for(const r of ongoing){
  const dt=t-r.t;
  if(!dt||dt>8||r.dir!==a.dir)continue;
  const p=1-dt/9,rect=r.rect;
  c.save();c.translate(r.x,-r.y);c.scale(r.dir,1);
  c.globalAlpha=p*p*(q?.smear?.22:.52);
  c.drawImage(tint(rect),rect.x,rect.y,rect.w,rect.h);c.restore();
 }
 const first=ongoing[0],last=ongoing.at(-1),d=last.dir,k=ramp(9,0,t-last.t);
 const tail=first.x-127*d,head=last.x-57*d,span=head-tail;
 if(abs(span)>49&&d*span>0){
  glow(c,(tail+head)/2,-100,abs(span)*.76,110,'#16f699',k*.4);
  for(let j=0;j<28;j++){
   const v=rand(j+13),p=(rand(j+10)+.036*t)%1;
   const X=tail+span*p,Y=-11-177*v;
   c.globalAlpha=k*(.33+.64*rand(j+22));
   blade(c,X-span*(.24+.67*rand(j+24)),Y+15*(v-.5),X,Y,1.1+3.4*rand(j+27),8*(v-.5),j%4===0?claro:folha);
  }
  for(let j=0;j<3;j++){
   const sign=j===1?1:-1,dy=sign*(59+j*14);c.globalAlpha=k*(j===1?.79:.58);
   blade(c,tail-47*d,-95+dy,head,-95+dy*.6,6.8+j,sign*43,j===2?claro:folha);
  }
 }
 c.restore();
}
function dart(c,t,x,d){
 if(t<0||t>=17)return;
 c.save();c.translate(x,0);c.scale(d,1);
 for(let i=0;i<36;i++){
  const p=t/(10+7*rand(i));if(p>1)continue;
  const s=-35-p*(55+147*rand(i+32)),Y=-p*(1-p)*(28+152*rand(i+19));
  c.globalAlpha=(1-p)*.91;
  fleck(c,s,Y,-(4+18*rand(i+42)),2,1.6+rand(i+22)*2,i%3?'#aee9d9':claro);
 }
 c.restore();
}
// Centro do contato e fragmentos são calculados uma vez por golpe; nenhum ruído por desenho.
function flare(c,e,t,front){
 const dt=t-e.t;if(dt<0)return;
 const big=e.end,prime=e.index<2,scale=big?1.68:prime?1.09:.77;
 const dur=big?27:prime?17:10;if(dt>dur)return;
 const n=dt/dur,st=rand(e.index*9+6)*tau;
 c.save();c.translate(e.x,-e.y);c.scale(e.dir*scale,scale);if(big)c.rotate(-.90);
 if(!front){
  glow(c,0,0,247,197,'#12e8ba',.69*(1-n)**2);
  const expansion=1-(1-n)**3;
  const D=40+expansion*(big?224:201);
  c.globalAlpha=(1-n)**2;
  for(let j=0;j<3;j++){
    arc(c,0,0,D*(1+j*.115),1.04,-.08,st+j*2+n*3,1.98,8*(1-n),j===0?claro:folha);
    arc(c,0,0,D*(1+j*.123)+6,1.05,-.09,st+j*2+n*3+.12,1.63,2.1*(1-n),'#c6fff5');
  }
  if(prime||big)for(let j=0;j<2;j++)arc(c,0,0,D*1.25,.32,j?.28:-.21,st-n*5+j*PI,3.56,12*(1-n),j?turq:'#bfffcc');
  c.restore();return;
 }
 const hold=big?3:prime?2:1;
 const pulse=(1-min(1,max(0,dt-hold)/(big?8:prime?5:3)))**2;
 if(pulse>0){
  c.save();c.globalAlpha=pulse;
  glow(c,2,1,145,98,folha,.8);glow(c,0,0,170,19,'#9ffffd',.9);
  // Estrela de três camadas com recorte escuro e faíscas em contraluz.
  for(let k=0;k<3;k++){
   c.beginPath();
   for(let j=0;j<28;j++){
    const angle=tau*j/28+st*.17+.06*dt;
    const r=(j%2?14+11*rand(41+j):(j%6?34:67)+43*rand(j+e.index*6))*(k===0?1.08:k===1?1:.76);
    const x=cos(angle)*r*(1.08+.3*cos(angle)),y=sin(angle)*r;
    j?c.lineTo(x,y):c.moveTo(x,y);
   }
   c.closePath();c.fillStyle=['#002f43','#35f5b9','#f8ffed'][k];c.fill();
  }
  blade(c,-91,1,152,-5,8,-1,claro);
  glow(c,0,0,57,57,'#ffffff',.8);
  c.restore();
 }
 const count=big?126:prime?72:38;
 for(let j=0;j<count;j++){
    const seed=e.index*671+j,life=.4+.63*rand(seed+11),u=n/life;
    if(u>=1)continue;
    const a=(j%4? (rand(seed+12)-.5)*2.6:rand(seed+32)*tau),x=cos(a),y=sin(a);
    const r=17+(1-(1-u)**2.23)*(54+203*rand(seed+17)),len=(1-u)**2*(3+56*rand(seed+40)),width=.71+rand(seed+15)*2.68;
    const X=x*r,Y=y*r+u*u*(big?64:41);
    c.globalAlpha=(1-u)*(.6+.4*rand(seed+9));
    const color=j%6===0?lima:j%3?'#caffea':'#47ffc4';
    fleck(c,X,Y,x*len,y*len+u*4,width,color);
    if(j%6===0)glow(c,X,Y,11,9,folha,.6);
 }
 c.restore();
}
function pressure(c,t,x,y){
 const p=ramp(36,43,t)*ramp(193,182,t);
 if(!p)return;
 c.save();c.translate(x,y);
 const fin=ramp(166,172,t)*ramp(188,179,t);
 for(let j=0;j<61;j++){
   const A=rand(j+51)*tau,X=cos(A),Y=sin(A),v=rand(3*j);
   const r=364+rand(j+1)*278-((t*10+j*32)%75)-fin*100;
   const L=74+v*234;
   c.globalAlpha=(.13+.32*v)*p;
   blade(c,X*(r+L),Y*(r+L)*.68,X*r,Y*r*.68,.7+rand(j+44)*5.8,0,j%3?'#b8ffde':'#479aaf');
 }
 c.restore();
}
function fundo(c,m){
 const {a,b,t}=m;
 if(t<0)return;
 const active=ramp(6,14,t)*ramp(m.blocked?73:208,m.blocked?49:178,t);
 const hold=ramp(10,15,t)*ramp(43,36,t),finish=ramp(160,169,t)*ramp(190,180,t);
 c.save();
 const darkness=active*.36+.50*hold+finish*.36;
 if(darkness){
  c.fillStyle='rgba(3,11,28,'+min(.92,darkness)+')';c.fillRect(-1300,-1800,4500,3500);
  glow(c,965,-70,890,300,'#005c57',.57*active);
  if(!m.blocked)pressure(c,t,b.x,-154);
 }
 freeze(c,t);
 if(!m.blocked){
   const q=a.pose37;
   wake(c,t,a,q);
   dart(c,t-39,659,1);dart(c,t-66,1370,-1);dart(c,t-94,661,1);
   // A trajetória dos dois cruzamentos permanece atrás do corpo.
   if(t>=51&&t<103){
     const back=t>=80,d=back?-1:1,u=(t-(back?80:51))/23;
     const x=back?943:1015;
     c.save();c.translate(x,-112);c.scale(d,1);
     c.globalAlpha=.65*ramp(0,.22,u)*ramp(1,.23,u);
     arc(c,0,0,352,.29,-.04,2.34+u*3.1,3.43,18,folha);
     arc(c,0,0,378,.265,-.04,2.11+u*3.1,3.43,7,claro);
     arc(c,0,0,356,.29,-.04,2.34+u*3.1+PI,2.46,9,'#92fbd7');
     c.restore();
   }
   if(t>=101&&t<=179){
    let k=ramp(101,107,t)*ramp(179,166,t);
    c.save();c.globalAlpha=.45*k;
    for(let j=0;j<3;j++)arc(c,a.x+85,-128,181+9*j,.44,(j-1)*.65,(t*.172+j*2.05),2.72,7,j===1?claro:turq);
    c.restore();
   }
   if(finish){
     glow(c,1085,-160,161,331,'#49f6c2',finish*.6);
     c.save();c.globalAlpha=finish;
     for(let i=0;i<4;i++){
       const w=i*22,st=t*.14+i*1.57;
       arc(c,1090,-177,212+w,.46,-.96,st,2.3,10,i%2===0?claro:turq);
     }c.restore();
   }
   for(const e of strikes)flare(c,e,m.raw,false);
 }
 c.restore();
}
function frente(c,m){
 const {a,b,t}=m;
 if(t<0)return;
 c.save();
 if(t>=10&&t<40){
   let p=ramp(10,15,t)*ramp(40,33,t);
   c.globalAlpha=p*.77;
   const z=155+18*ramp(14,33,t);
   arc(c,649,-135,z*1.52,.42,-.46,1.20+t*.072,2.45,6,folha);
   for(let j=0;j<38;j++){
    const q=(rand(j+13)+t*.028)%1,w=rand(j+12)*286-143;
    c.globalAlpha=p*sin(q*PI)*.95;
    fleck(c,640+w+q*31,-340*q,2,-4-9*rand(j+36),.7+rand(j+18)*1.7,j%2?claro:lima);
   }
   c.globalAlpha=p;
   glow(c,654,-151,384,5,'#75ffdb',.8);
 }
 if(!m.blocked){
   if(!V.movimentoReduzido?.()&&(t===13||t===39||t===172)){
     c.globalAlpha=(t===172?.27:.12)*(V.prefs.flash??1);c.fillStyle='#c7ffda';c.fillRect(-900,-1200,3600,2000);c.globalAlpha=1;
   }
   for(const e of strikes)flare(c,e,m.raw,true);
   if(t>=171&&t<198){
     let u=(t-171)/27;
     c.globalAlpha=(1-u)*.81;
     for(let i=0;i<3;i++){
      const x=1001+i*19;
      arc(c,x,-171,136+i*22+(1-(1-u)**2)*141,.76,-1.08,.18-u*2.12,1.99,12-i*3,i%2?claro:folha);
     }
   }
 }else if(t>=49&&t<66){
   const p=(t-49)/17;
   c.globalAlpha=(1-p)**2;
   for(let i=0;i<3;i++)arc(c,b.x-34,-159,115+p*56+i*7,.52,1.53,.07,3.1,7-i*2,i?'#8beeff':claro);
 }
 c.restore();
}
// Fragmentos lascados de jade e uma coluna de ar que se enrola no punho.
// Semente fixa por lasca: direção, vida e rotação continuam entre os quadros.
const chips=Array.from({length:68},(_,i)=>{
 const a=rand(i+885)*tau-.3;
 return {dx:cos(a),dy:sin(a),spin:(rand(200+i)-.5)*.69,offset:rand(i+276),
   radius:144+rand(576+i)*380,size:4+12*rand(i+512)**2,
   color:[folha,'#8ce4f9',turq,lima,claro][i%5]};
});
function chip(c,x,y,z,angle,color){
 const u=cos(angle)*z,v=sin(angle)*z;
 c.beginPath();c.moveTo(x+u*2,y+v*2);c.lineTo(x-v*.66,y+u*.66);
 c.lineTo(x-u*1.23,y-v*1.23);c.lineTo(x+v*.65,y-u*.65);c.closePath();
 c.fillStyle=color;c.fill();c.beginPath();c.moveTo(x+u*2,y+v*2);
 c.lineTo(x+v*.65,y-u*.65);c.lineTo(x-u*1.23,y-v*1.23);
 c.fillStyle='#f6fff1bc';c.fill();
}
function tempest(c,m,front){
 const t=m.raw;
 if(t<158||t>=249||m.blocked)return;
 const reduced=V.movimentoReduzido?.(),aim=ramp(158,211,t),fade=ramp(249,221,t);
 const loading=t<216;
 c.save();
 if(loading){
   const opacity=ramp(158,166,t)*ramp(216,211,t);
   const x=m.a.x,y=-144;
   if(!front){
     c.fillStyle='rgba(1,9,27,'+(opacity*.47)+')';c.fillRect(-2100,-2000,6000,3500);
     glow(c,x,y,230+130*aim,338,'#1cdbac',.39*opacity);
     if(!reduced){
       c.save();c.globalAlpha=opacity;
       for(let k=0;k<5;k++){
          const angle=k*1.27+t*(.025+.013*k),r=226+48*k-aim*110;
          arc(c,x,y,r,.86,.37*k,angle,2.45,4+k,k%2?turq:claro);
       }
       for(let j=0;j<48;j++){
         const p=chips[j],u=(p.offset+(t-158)*.037)%1;
         const r=(1-u)*p.radius+53,phi=p.spin*2+u*1.87+j*5.56;
         c.globalAlpha=opacity*sin(PI*u)*.92;
         chip(c,x+r*cos(phi),y+r*.69*sin(phi),p.size*.48,phi+j*4,p.color);
       }c.restore();
     }
   }else{
     const r=30+aim*68,hand=[m.point.x,-m.point.y];
     const X=hand[0],Y=hand[1];
     c.globalAlpha=opacity*(.25+.68*aim);
     glow(c,X,Y,r,r,folha,.84);glow(c,X,Y,r*1.9,7,claro,.93);
     for(let k=0;k<3;k++)arc(c,X,Y,r*(.55+.18*k),.56,k*.97,t*.17+k*2.1,2.65,3+k, k?folha:claro);
     if(!reduced&&t>181)for(let i=0;i<9;i++){
       const u=((t-181)*.077+chips[i].offset)%1,theta=i*3.71+t*.16;
       c.globalAlpha=opacity*sin(u*PI);
       fleck(c,X+cos(theta)*r*(1-u),Y+sin(theta)*r*(1-u),cos(theta)*10,sin(theta)*10,2.4,lima);
     }
   }
 }else{
    const dt=t-216,u=dt/33;
    if(!front){
      c.globalAlpha=fade;glow(c,1112,-256,121+143*u,545,'#59ffd2',.82);
      // Leque ascendente, saindo do chão; recorte atrás dos lutadores.
      for(let i=0;i<10;i++){
        const p=chips[i],h=354+p.radius*(.65+.73*u);
        c.globalAlpha=fade*(.24+.45*p.offset);
        blade(c,1019+p.dx*106,4,1100+(p.offset-.32)*428,-h,8+p.size*1.6,102*p.dy,i%3?turq:claro);
      }
      c.globalAlpha=fade;
      for(let i=0;i<4;i++)arc(c,1060,-(dt*14+i*48),108+u*137,.21,.03*i,dt*.17+2*i,4.67,12+i*2,i%2?folha:claro);
    }
    if(!reduced)for(let j=front?0:1;j<chips.length;j+=2){
      const p=chips[j],age=dt-p.offset*4;if(age<0)continue;
      const ageN=age/(18+15*p.offset);if(ageN>=1)continue;
      const r=(1-(1-ageN)**2)*p.radius;
      const x=1147+r*p.dx+age*2,y=-221+p.dy*r*.66-age*6+.143*age*age;
      const z=p.size*(1-ageN**2);
      c.globalAlpha=fade*min(1,ageN*7)*(1-ageN*.55);
      if(j%4===1)glow(c,x,y,z*3,z*2,folha,.5);
      chip(c,x,y,z,p.spin*age+p.offset*tau,p.color);
    }
 }
 c.restore();
}
const shots=new WeakMap();
function actors(fight){
 const q=fight.orbita37;
 if(!q)return fight;
 const cast=[fight.active(0),fight.active(1)],s=q.side,d=q.dir;
 if(q.actor!==cast[s]||q.foe!==cast[1-s])return fight;
 const t=q.t,phase=q.phase;
 const live=q.actor,target=q.foe;
 let track=shots.get(q);
 if(!track){track={hist:[],strikes:[],stamp:-1};shots.set(q,track)}
 hist=track.hist;strikes=track.strikes;
 const combo=phase==='combo',after=phase==='exit'&&!q.blocked;
 const actor={...live},rival={...target};
 const point=V.Lume37.pose(t,actor,rival);
 if(!point)return fight;
 const origin=combo?q.anchor:after?q.base:q.start+410*d;
 const world=x=>origin+(x-1070)*d,local=x=>1070+(x-origin)*d;
 const a={...actor},b={...rival};
 if(combo||after){
   a.x=local(live.x);if(combo)a.y=live.y;
   b.x=local(target.x);b.y=target.y;
 }else{
   b.x=local(target.x);b.y=target.y;
   const aim=min(930,max(604,b.x-190));
   if(phase==='approach'){
     const p=ramp(40,49,t);
     a.x=mix(a.x,aim,p);
     // Uma tentativa sem alcance conserva os pés no avanço físico.
     if(b.x-local(live.x)>300||live.t>11)a.x=local(live.x);
     if(t===49){a.pose37={key:'ataque3'};actor.pose37=a.pose37}
   }
   if(q.blocked){
     a.x=local(live.x);
     actor.pose37={key:t<59?'ataque3':t<64?'ataque4':t<68?'ligar3':t<73?'ligar0':'folego0'};
     actor.state='idle';actor.move=null;actor.t=0;
   }
 }
 Object.assign(actor,{x:world(a.x),dir:d*a.dir,vx:a.vx*d,y:a.y});
 cast[s]=actor;
 if(combo){
   Object.assign(rival,{x:target.x,dir:d*b.dir,y:target.y+(rival.pose37?.dy||0),vx:target.vx});
   cast[1-s]=rival;
 }else if(after&&t<V.Lume37.launch+12&&target.state==='hit'){
   // O pivô do atlas muda do pé para as costas. Conservar a altura da cabeça
   // no corte e devolver o desenho à trajetória física antes do ápice.
   const lift=82*ramp(V.Lume37.launch+12,V.Lume37.launch,t);
   b.y=rival.y=target.y+lift;
   cast[1-s]=rival;
 }
 if(track.stamp!==t){
    // Um passo de apresentação pode cobrir vários ticks de combate.
    // Recuperar o ponto da luva dos contatos entre os dois desenhos.
    if(combo&&q.count){
      for(let i=q.count-1;i>=0;i--){
        const when=V.Lume37.hits[i];
        if(when<=track.stamp||t-when>36)break;
        const p=when===t?point:V.Lume37.pose(when,{...live},{...target});
        if(p?.hit)strikes.push({...p,t:when,end:i===15});
      }
    }
    while(strikes.length&&t-strikes[0].t>36)strikes.shift();
    if(!V.movimentoReduzido?.()&&!q.blocked&&t>=39&&t<104&&abs(a.vx)>8&&!point.smear&&!point.hit){
      const rect=V.Lume37.frame(a);if(rect)hist.push({x:a.x,y:a.y,t,dir:a.dir,rect});
    }
    while(hist.length&&t-hist[0].t>10)hist.shift();
    track.stamp=t;
 }
 const v=Object.create(fight);
 v.active=side=>cast[side];
 // As curvas da câmera usam o tempo local da carga, sem mudar o passo do combate.
 v.orbitaDraw={q,a,b,t:t<158?t:t<214?158+(t-158)*12/56:t<216?t-44:t<240?172+(t-216)*7/24:t-60,
   raw:t,origin,world,blocked:q.blocked,cast,point,track};
 return v;
}
function lens(fight,view){
 const m=fight.orbitaDraw;
 if(!m||!V.prefs.cinema||V.movimentoReduzido?.()||V.recursos?.camera===false)return view;
 const {t,q,raw}=m;
 const cam=camera(t,m.blocked,view);
 const charge=ramp(158,193,raw)*ramp(216,209,raw);
 const k=ramp(0,12,raw)*(m.blocked?ramp(77,53,raw):ramp(305,288,raw));
 let x=m.world(cam.x-54*charge),y=cam.y+13*charge,z=cam.z+.31*charge;
 if(raw<49&&q.phase!=='combo'){
    // Centro da investida calculado pela distância real, inclusive quando erra.
    const gap=(q.foe.x-q.start)*q.dir;
    x+=q.dir*max(-115,min(238,(gap-410)*.51))*ramp(36,47,t);
 }
 if(raw>=226){
   // A distância real do lançamento muda junto à parede. Abrir o plano antes da subida.
   const open=ramp(226,251,raw),mid=m.world((m.a.x+m.b.x)/2);
   x=mix(x,mid,ramp(229,253,raw));
   y=mix(y,789,open);
   const fit=min(1.39,631/(m.b.y+270));
   z=mix(z,fit,open);
   const beat=[1,-.62,.35,-.19,.09,-.045][raw-(raw<240?226:240)]||0;
   const shake=beat*(raw<240?8:5)*max(0,min(1,V.prefs.shake??1));
   x-=q.dir*shake*.52;y+=shake;
 }
 const e=m.track.strikes.at(-1);
 if(e){
   const n=raw-e.t,amp=(e.end?11:e.index<2?5:2.5)*max(0,min(1,V.prefs.shake??1));
   const r=[1,-.51,.34,-.24,.12,-.07,.02][n]||0;
   x-=q.dir*r*amp*e.dir;y+=r*amp*(e.end?1.27:-.43);
 }
 x=max(345,min(1655,x));
 return {...view,x:mix(view.x,x,k),y:mix(view.y,y,k),z:mix(view.z,z,k)};
}
function paint(c,fight,front){
 const m=fight.orbitaDraw;
 if(!m)return;
 hist=m.track.hist;strikes=m.track.strikes;
 c.save();c.translate(m.origin,0);c.scale(m.q.dir,1);c.translate(-1070,0);
 if(front){frente(c,m);tempest(c,m,true)}
 else{fundo(c,m);tempest(c,m,false)}
 V.Estouro38.draw(c,m,front);
 c.restore();
}
function body(s,pitch,level,dur){
 const c=s.ctx,at=c.currentTime,o=c.createOscillator(),e=c.createGain();
 o.frequency.setValueAtTime(215*pitch,at);o.frequency.exponentialRampToValueAtTime(79*pitch,at+.02);
 o.frequency.exponentialRampToValueAtTime(44*pitch,at+dur);
 e.gain.setValueAtTime(.00001,at);e.gain.linearRampToValueAtTime(level,at+.002);
 e.gain.exponentialRampToValueAtTime(.00008,at+dur);
 o.connect(e).connect(s.sfx);o.start(at);o.stop(at+dur+.002);
}
function sound(t,m){
 const s=V.game.sound;
 if(m.audioTick===t||!s?.ctx||V.prefs.mute||document.hidden)return;
 m.audioTick=t;
 const fx=(key,v,r,pan=0,delay=0,to=pan,...args)=>s.fx(key,v,r,pan*m.dir,delay,to*m.dir,...args);
 const blast=(vol,rate,pan,seconds,offset=0)=>s.play(s.lib.effect('r34_3_super'),s.sfx,s.ctx.currentTime,vol,rate,pan,seconds,.045,0,offset,{attack:.001});
 if(t===0){fx('vortex',.39,1.24,-.24,0,.18,.068,.66);blast(.31,.8,-.18,.55)}
 if(t===5)V.game.cast.play('super3',3,m.side,'phrase',1);
 if(t===13){body(s,.8,.66,.485);fx('snap',.42,.74,-.2);fx('mirror',.32,1.23,-.1,0,.22,.045,.57)}
 if(m.blocked)return;
 if([32,53,66,81,94].includes(t)){
   const dir=t===66||t===81?-1:1;
   fx(t===32||t===66?'gale':'air',.47,1.09+(t%4)*.11,-dir*.59,0,.62*dir,.028,.285);
   fx('whip',.34,1.14+(t%3)*.1,-dir*.34,.026,.34*dir,.015,.183);
 }
 if(t===99)fx('cyclone',.32,1.21,-.23,0,.21,.056,1.1);
 if(t===158){body(s,.68,.65,.37);fx('mirror',.46,.84,-.21,0,.25,.05,.67);fx('vortex',.38,.75,-.35,0,.24,.035,.78)}
 if(t===166)V.game.cast.play('grito37',3,m.side,'phrase',1);
 if(t===204){fx('gale',.45,.91,-.43,0,.14,.033,.32);blast(.48,.91,-.19,.217)}
 if(t===240)fx('air',.46,.74,.05,0,.62,.035,.47);
 if(t!==m.lastHit)return;
 const i=m.count-1;
 if(i===15){
   V.Explosao38.play(s,m.dir);
 }else if(i<2){
   const pan=i?-.09:.11;
   body(s,i?.97:1.09,.78,.27);
   fx(i?'rib':'fist',.81,i?.89:.99,pan);fx('snap',.33,1.14,pan,.01);
   blast(.5,i?1.23:1.12,pan,.305,.173);
 }else{
   const p=i%2?.135:-.115,k=1+rand(i+7)*.33,accent=i%3===2;
   body(s,k,accent?.59:.43,.146);
   fx(['rib','fist','boot','fist'][i%4],accent?.64:.48,k,p,0,p*.6,.016,.132);
   fx('snap',.26,1.33+rand(i)*.26,p*.75,.009,p,.012,.089);
 }
}
function title(c,game){
 const q=game.fight?.orbita37,t=q?.t;
 if(!q||!V.prefs.cinema||t<13||t>=39||V.movimentoReduzido?.())return;
 const k=ramp(13,19,t)*ramp(39,33,t);
 const right=q.dir>0;
 c.save();c.setTransform(c.canvas.width/1600,0,0,c.canvas.width/1600,0,0);
 c.globalAlpha=k;
 c.translate(right?0:1600,0);c.scale(right?1:-1,1);
 const dark=c.createLinearGradient(787,0,1560,0);
 dark.addColorStop(0,'#04122c00');dark.addColorStop(.5,'#00192ad9');dark.addColorStop(1,'#030e18d6');
 c.fillStyle=dark;c.beginPath();c.moveTo(856,291);c.lineTo(1600,255);c.lineTo(1600,570);c.lineTo(700,606);c.fill();
 c.translate((right?942:1450)+90*(1-k),398);c.scale(right?1:-1,1);
 c.transform(1,0,-.18,1,0,0);
 c.textAlign='left';c.fillStyle=folha;c.fillRect(6,-74,132,6);
 c.fillStyle=claro;c.font='87px Impact, sans-serif';c.fillText('ÓRBITA DO',0,15,500);
 c.fillStyle=folha;c.font='120px Impact, sans-serif';c.fillText('VENDAVAL',-4,128,549);
 c.restore();
}
async function warm(world,arena,f,continua){
 const s=f.active(0).id===3?0:f.active(1).id===3?1:-1;
 if(s<0||!V.Lume37||!V.Cartum?.on)return;
 if(V.game?.sound?.ctx&&V.prefs.sfx)V.Explosao38.buffer(V.game.sound.ctx);
 const a=f.active(s),b=f.active(1-s);
 const q={side:s,dir:s?-1:1,actor:a,foe:b,start:s?1340:660,base:s?930:1070,phase:'opening',lastHit:-1,count:0};
 q.anchor=q.base;f.orbita37=q;
 // A luta usada para preparar os materiais é descartável e não recebe comandos.
 const guard=()=>continua()&&world.canvas.hidden&&!V.Eclipse.failed;
 try{
   for(const t of [0,13,20,39,42,47,49,52,53,54,55,56,63,74,76,104,141,143,144,145,172,204,214,216,220,226,236,240,255,290]){
     if(!guard())return;
     q.t=t;q.phase=t<38?'opening':t<49?'approach':'combo';
     const r=V.Lume37.route(t),n=V.Lume37.hits.indexOf(t);
     if(n>=0){q.lastHit=t;q.count=n+1}
     a.x=q.base+(r.x-1070)*q.dir;a.y=r.y;
     b.x=q.base+(r.bx-1070)*q.dir;b.y=r.by;
     arena.draw(world,f,0,V.prefs);
     if(t===20||t===49||t===56||t===76||t===145||t===216||t===236)await new Promise(ok=>requestAnimationFrame(ok));
   }
 }finally{f.orbita37=null}
}
V.Vendaval37={actors,lens,paint,title,sound,warm};
})();