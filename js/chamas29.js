// Rivals — Endeavor. O relógio dos golpes vem sempre da simulação.
// As três texturas com volume são renders ortográficos de malhas do Blender.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,{sin,cos,PI,abs,floor,max,min}=Math;
 const clip=(x,a=0,b=1)=>max(a,min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=x=>(x=clip(x),x*x*(3-2*x));
 const frames=[],fire=[];
 const poses=C.tecnicas29,volumes=C.fogo29;
 async function sheet(url){const s=new Image();s.src=url;await s.decode();return s}
 C.ready=Promise.all([C.ready,Promise.all(volumes.map(async(url,i)=>fire[i]=await sheet(url)))]).then(async()=>{
   for(const {offset,rects,url} of poses){
     const s=await C.folha30(url);
     await Promise.all(rects.map(async(r,j)=>{
       const i=offset+j,im=await createImageBitmap(s,...r),key='p'+i;
       C.registrar(im);frames[i]=C.books[6][key]={key,i,w:im.width,h:im.height,im};
     }));s.close?.();
   }
   // O Jet Burn compartilha o recorte da primeira pose ativa com o seu smear.
   const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   C.Velocidade.desenhar(ctx,frames[18],[.57,.25,.968,.25,.084,-.31,.095,.026],true);
   const im=await createImageBitmap(ctx.canvas);
   C.registrar(im);
   C.Velocidade.comuns[6].p18={...frames[18],im};
   ctx.canvas.width=ctx.canvas.height=1;
   delete C.tecnicas29;delete C.fogo29;
 });
 // Alturas referidas ao solo e fração da largura até o eixo do quadril.
 const H=[
   277,277,275,269,269,269,269,268,270,272,275,277,
   275,267,248,222,231,221,218,230,249,260,271,277,
   277,267,247,213,224,246,281,303,306,296,282,276,
   277,271,263,253,257,267,272,276,275,264,248,271,
   207,255,269,294,226,222,224,242,242,258,232,201
 ];
 const U=[
    .5,.5,.48,.47,.44,.40,.38,.40,.39,.43,.46,.49,
    .5,.48,.49,.51,.5,.49,.406,.395,.39,.44,.48,.5,
    .5,.48,.47,.47,.43,.43,.46,.46,.48,.49,.49,.5,
    .5,.5,.5,.5,.5,.49,.49,.5,.51,.51,.49,.5,
    .5,.5,.48,.45,.49,.5,.5,.48,.48,.5,.5,.5
 ];
 const techniques={special:0,rush:12,skill:24,super:36,team:48};
 const isPower=f=>!!(f?.endeavor&&f.state==='attack'&&f.move?.tecnica in techniques);
 const at=(arr,t,n)=>arr[clip(floor(t*arr.length/max(1,n)),0,arr.length-1)];
 function cell(f){
    const m=f.move,k=m.tecnica,d=f.t-m.startup;
    if(k==='super'&&f.ignicao!=null){
      if(d<0)return f.ignicao<9?36:f.ignicao<22?37:f.ignicao<72?38:39;
      if(d<m.active)return d===0?40:d<5?41:d<14?42:43;
    }
    if(k==='team'){
      const hit=f.convergence?.hitAt;
      if(d<0)return at([48,49,50],f.t,m.startup);
      if(hit==null||hit<0)return d<3?51:d<7?49:d<12?48:0;
      const age=f.t-hit;
      return age<17?at([49,50,51,52,53,54,55,56,57],age,17):f.y>0?age<22?57:58:age<35?59:0;
    }
    const begin=techniques[k];
    if(d<0)return begin+at(k==='super'?[0,1,2,3]:k==='skill'?[0,1,2,3]:[0,1,2,3,4,5],f.t,m.startup);
    if(d<m.active){
       if(k==='special')return d<5?6:7;
       if(k==='rush')return d<4?18:19;
       if(k==='skill')return at([28,29,30,31,31],d,m.active);
       return 36+(d===0?4:d<3?5:d<13?6:7);
    }
    return begin+at([8,9,10,11],d-m.active,m.recovery);
 }
 function bounds(i){
    const r=frames[i],h=H[i],w=h*r.w/r.h;
    return {key:r.key,im:r.im,x:-U[i]*w,y:1-h,w,h,sw:r.w,sh:r.h};
 }
 const choose=C.select,project=C.enquadrar;
 C.select=(f,o)=>isPower(f)&&!f.grip?['p'+cell(f)]:choose(f,o);
 C.enquadrar=(f,o,k)=>isPower(f)&&/^p\d+$/.test(k[0])?bounds(+k[0].slice(1)):project(f,o,k);
 // Registros relativos à célula. A origem acompanha a mão até o último
 // desenho de preparo, inclusive quando o personagem muda de lado.
 const hand=[
  [.853,.26],[.856,.26],[.91,.25],[.86,.39],[.95,.31],[.95,.26],[.955,.28],[.96,.285],[.94,.30],[.91,.32],[.89,.31],[.87,.28],
  [.32,.47],[.29,.5],[.27,.5],[.22,.45],[.38,.54],[.67,.39],[.95,.32],[.96,.33],[.958,.32],[.88,.37],[.82,.3],[.82,.29],
  [.79,.34],[.75,.47],[.75,.6],[.68,.83],[.89,.66],[.95,.45],[.86,.18],[.73,.07],[.76,.06],[.84,.15],[.84,.26],[.81,.29]
 ];
 function info(f){
    const m=f.move,k=m.tecnica,i=cell(f),b=bounds(i),d=f.t-m.startup;
    const loc=hand[i]||[.59,.378],x=b.x+b.w*loc[0],y=b.y+b.h*loc[1];
    const amp=d<0?.1+.9*ease(f.t/m.startup):1-ease((d-m.active)/9);
    const a=f.convergence?.hitAt,age=a==null||a<0?-1:f.t-a;
    return {k,d,x,y,i,amp,age,m};
 }
 const rand=i=>{const t=sin(i*937.53+41.2)*234.417;return t-floor(t)};
 function glow(c,x,y,r,h,a){
   if(a<=0||r<=0||h<=0)return;
   c.save();c.translate(x,y);c.scale(r,h);
   c.globalCompositeOperation='lighter';c.globalAlpha*=clip(a);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'#ffe68b');g.addColorStop(.25,'#ff841ebb');g.addColorStop(.58,'#f331084d');g.addColorStop(1,'#c2240400');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function volume(c,j,t,x,y,w,h,angle=0,alpha=1){
    if(alpha<=.001||w<=1||h<=1)return;
    const n=(floor(t)%12+12)%12;
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=clip(alpha);
    c.drawImage(fire[j],n%4*512,floor(n/4)*512,512,512,-w/2,-h/2,w,h);c.restore();
 }
 const coresRastro=[['#ae1909',1.15],['#ff6105',.92],['#ffde36',.56],['#fffddc',.25]];
 function streak(c,x,y,X,Y,w,curve,t,paths){
   const ax=X-x,ay=Y-y,s=Math.hypot(ax,ay)||1,nx=-ay/s,ny=ax/s;
   const bend=(u,k)=>curve*sin(u*PI)+k*w*(.18+.72*sin(u*PI))+.93*cos(u*16-t)*sin(PI*u);
   for(const [color,width] of coresRastro){
     const pen=paths?new Path2D():c;
     if(!paths){c.fillStyle=color;c.beginPath()}
     for(const sign of [1,-1])for(let j=0;j<=12;j++){
       const u=sign===1?j/12:1-j/12,q=bend(u,width*sign);
       pen.lineTo(x+ax*u+nx*q,y+ay*u+ny*q);
     }
     pen.closePath();
     if(paths)paths.push(pen);else c.fill();
   }
 }
 function jets(c,x,y,endX,endY,width,t){
   const a=Math.atan2(endY-y,endX-x),len=Math.hypot(endY-y,endX-x);
   volume(c,1,t,(x+endX)/2,(y+endY)/2,len*1.1,width,a);
 }

 const powers=new Set(['special','rush','skill','super','team','assist','alt','link']);
 function impactOf(e){return !!(e.endeavor&&powers.has(e.move))}
 function origin(f,s){
   if(s.k==='super'||s.k==='team')return [32,-156];
   return [s.x,s.y];
 }
 function back(c,f,s,rival,t,flash){
   const {d,k,age,m}=s,[x,y]=origin(f,s),ally=m.id==='assist'||m.id==='alt'||m.id==='link';
   const range=m.range||200;
   if(k==='team'){
     const cv=f.convergence;
     if(cv?.partner!=null&&d>-12&&(age<0?d<8:age<9)){
       const dash=age<0?d:age;
       const end=clip((rival.x-f.x)*f.dir-97,80,386);
       c.save();c.globalAlpha*=ease((d+12)/8)*(1-ease((dash-1)/7));
       c.translate(mix(-102,end,ease((d+10)/10)),-(age>0?age*7:0));
       c.scale(.91,.91);
       V.Cartum.filme.eco(c,cv.partner,dash< -6?0:dash< -2?1:dash<1?2:3,false);
       c.restore();
     }
     if(age<0&&d>=0){
       const l=clip((rival.x-f.x)*f.dir,100,range);
       jets(c,54,-32,l,-128,93,t);
       glow(c,l,-66,156,104,.53);
     }else if(age>=0){
       const X=(rival.x-f.x)*f.dir,Y=f.y-rival.y-128;
       if(age<14){
         const g=1-ease((age-9)/5);
         jets(c,15,f.y-10,X-40,Y,225*g,t);
         volume(c,0,t+3,40,-138,315,357,-.4,g);
       }
       if(age>=10){
         const u=ease((age-10)/6),q=1-ease((age-15)/13);
         glow(c,X,Y,387,353,u*q*(.52+flash*.42));
         volume(c,2,t,X,Y,(152+u*453)*q,(122+u*401)*q,.05);
         volume(c,0,t+5,X,Y,(240+u*396)*q,(185+u*400)*q,PI*.36,q);
       }
     }
   }
   if(k==='rush'&&d>=-8&&d<9){
     const g=ease((d+9)/6)*(1-ease((d-1)/8));
     jets(c,-34,-125,-54-211*g,-91,271*g,t);
     jets(c,-14,-38,-125*g-16,-16,101*g,t+3);
     glow(c,-67,-125,167,118,.57*g);
   }
   if(k==='skill'&&d>=0){
     const h=ally?min(237,94+d*39):min(392,92+d*60);
     const q=1-ease((d-m.active)/8);
     const w=ally?144:162;
     for(let j=0;j<5;j++){
       const X=34+j*w*.213,L=h*(.60+.41*sin((j+1)*PI/6))*q;
       jets(c,X,1,X+14*cos(j+t*.48),-L,108+sin(t+j)*17,t+2*j);
     }
     glow(c,w*.6,-61,w,131,.64*q);
   }
   if(k==='super'){
      const power=d<0?ease(f.t/m.startup):1-ease((d-m.active)/9);
      volume(c,0,t,5,-138,320*power,362*power,t*.12,.92);
      glow(c,x,y,211,202,power*.66);
      if(d>=0)glow(c,range*.5,-149,range*.7,202,power*.52);
   }
   if(d<0||k==='team'&&age>=0&&age<13){
      const r=(k==='super'||k==='team'?93:58)*(.24+.76*s.amp);
      glow(c,x,y,r*2,r*1.78,.95);
   }
 }
 function front(c,f,s,rival,t,flash){
   const {d,k,age,m}=s,[x,y]=origin(f,s),range=m.range||200;
   const tail=1-ease((d-m.active+1)/8);
   if(d<0){
      const radius=(k==='super'||k==='team'?131:78)*(.22+.8*s.amp);
      volume(c,0,t,x,y,radius,radius,-t*.26,.88);
      glow(c,x,y,radius*.73,radius*.79,.53);
      return;
   }
   if(k==='special'){
     // Os cinco feixes permanecem contidos no leque lógico.
     const end=min(438,225+d*71),dy=min(124,46+d*26);
     const u=ease((d-m.active+1)/8);
     for(let j=-2;j<=2;j++){
       const Y=-151+j*.5*dy;
       const X=mix(x,end,u),y0=mix(y+j*5,Y,u);
       const wave=sin(t*.5+j)*7-j*3;
       streak(c,X,y0,end,Y,(j?4.3:6.1)*tail,wave*tail,t+j);
       glow(c,end,Y,17,13,.61*tail);
     }
     glow(c,x,y,66,54,.49*tail);
   }else if(k==='rush'){
     const q=1-ease((d-2)/7);
     if(q<=0)return;
     const X=x-8,Y=y+3;
     streak(c,-91,Y+9,X-11,Y,10*q,-16,t);
     jets(c,X+11,Y,X-147*q,Y+7,102*q,t);
     volume(c,0,t,X,Y,97*q,112*q,.3*t);
     glow(c,X,Y,61,52,.5*q);
   }else if(k==='skill'){
     const h=m.id==='alt'?min(237,94+d*39):min(392,92+d*60);
     for(let j=0;j<3;j++){
       const x0=57+38*j;
       streak(c,x0,-6,x0+34,-h*tail*(.71+j*.09),7*tail,11*sin(t*.39+j),t);
     }
     volume(c,0,t,110,-21,228*tail,43*tail,.03);
   }else if(k==='super'){
     const end=range,amp=clip(tail),z=(1-amp)*end,thick=(173+sin(t*1.28)*13)*amp;
     const a=38+z*.82,b=max(a+2,end),sy=-149;
     glow(c,a,sy,126*amp,133*amp,.71);
     jets(c,a,sy,b,sy,thick*2.05,t);
     jets(c,a-22*amp,sy,b,sy,thick*1.32,t+5);
     streak(c,a,sy,b,sy-7,32*amp,sin(t)*11,t);
     streak(c,a,sy,b-12,sy+16,8*amp,20,t);
     volume(c,0,t,a+27,sy,thick*.86,thick*1.48,-.12,.91);
     for(let i=1;i<=2;i++){
       const u=((i*.5+t*.071)%1);
       volume(c,0,t+2*i,mix(a+16,b,u),sy,thick*.45,thick*1.4,-.14,sin(PI*u)*.74);
     }
     glow(c,(a+b)/2,sy,(b-a)*.72,thick*.58,amp*(.36+.19*flash));
   }else if(k==='team'&&age>=0){
     const X=(rival.x-f.x)*f.dir,Y=f.y-rival.y-125;
     if(age>=8&&age<21){
       const u=ease((age-8)/7),fade=1-ease((age-15)/6);
       jets(c,12,-143,X,Y,(89+145*u)*fade,t);
       volume(c,2,t,X,Y,(36+267*u)*fade,(36+254*u)*fade,-.36);
       glow(c,X,Y,213,203,fade*(.55+.33*flash));
     }
   }
 }
 // Preservar os jatos traseiros e liberar a mão antes do impacto.
 const smearJet=s=>s.k==='rush'&&s.d>=-2&&s.d<0&&!V.movimentoReduzido();
 function draw(c,f,fight,fx,flash,frontLayer){
   if(!isPower(f)||!frames.length)return;
   const s=info(f);if((frontLayer&&smearJet(s))||(s.amp<=0&&s.k!=='team'))return;
   const other=fight.active(1-f.side),t=f.t;
   c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);
   if(f.move.id==='assist'||f.move.id==='alt'||f.move.id==='link'){c.translate(0,-9);c.scale(.92,.92)}
   c.globalAlpha*=clip(s.amp)*(fx?.93: .66);
   if(s.k==='team'&&s.age>=0)c.globalAlpha=fx?.94:.66;
   if(s.k==='super'&&f.ignicao!=null)V.R30.paint(c,f,s,frontLayer,flash,fx,{volume,glow,streak,jets});
   else (frontLayer?front:back)(c,f,s,other,t,flash);
   c.restore();
 }
 // As formas dependem só da idade e da força. Guardar os contornos
 // na ordem original mantém a sobreposição das quatro cores de cada raio.
 const raios=[[],[]];
 function desenharRaios(c,d,end,r,q){
   if(!d)return;
   const banco=raios[+end];
   let paths=banco[d];
   if(!paths){
     paths=[];
     for(let j=0;j<(end?26:12);j++){
       const a=rand(j+2)*PI*2,D=r*(.61+rand(j)*.58)*(1-q**3);
       const X=cos(a)*D,Y=sin(a)*D;
       streak(c,X*.61,Y*.61,X,Y,(2+rand(j+9)*4)*q,0,j,paths);
     }
     banco[d]=paths;
   }
   for(let i=0;i<paths.length;i++){
     c.fillStyle=coresRastro[i%4][0];
     c.fill(paths[i]);
   }
 }
 function burst(c,e,fx,flash,frontLayer){
   if(!fx||!impactOf(e)||!['hit','punish','counter'].includes(e.type))return;
   const big=e.move==='team'&&e.hitIndex===2,end=big||e.move==='super'&&e.hitIndex===4;
   const d=e.age,u=clip(d/(end?20:11)),q=1-u;
   if(!q)return;
   c.save();c.translate(e.x,-e.y);c.scale(e.dir??1,1);
   if(!frontLayer){
     glow(c,0,0,(end?275:123)*q,(end?260:100)*q,q*flash);
     if(end)volume(c,2,d,0,0,345*q,320*q,.41,q);
   }else{
     const r=(end?199:98)*(1+.31*u);
     volume(c,0,d,0,0,r*1.3,r,.33,q*q);
     desenharRaios(c,d,end,r,q);
     glow(c,0,0,r*.66,r*.59,q*q*(.41+.31*flash));
   }
   c.restore();
 }

 // Partículas nativas do Pixi. O orçamento é compartilhado entre os dois
 // lados. Não se cria nenhuma textura nem objeto gráfico por partícula.
 function particles(g,f){
    if(!isPower(f)||!frames.length||V.movimentoReduzido())return;
    const s=info(f),{d,k,age,m}=s,dir=f.dir,t=f.t,big=k==='team'||k==='super';
    if(smearJet(s)||(s.amp<=0&&!(k==='team'&&age>=0&&age<32)))return;
    const [ox,oy]=origin(f,s),other=V.Eclipse.fight.active(1-f.side);
    if(k==='super'&&f.ignicao!=null)return V.R30.dots(g,f,s);
    const n=Math.floor((big?136:k==='special'?74:86)*g.fx);
    for(let j=0;j<n;j++){
      const seed=rand(j+24),u=(rand(j)+t*(.019+.06*seed))%1;
      const a=rand(j+53)*PI*2,h=sin(u*PI),color=seed<.29?0xff3510:seed<.6?0xff970e:0xffe065;
      let x=ox,y=oy,angle=0,len=3+seed*12;
      if(d<0){
        const radius=19+u*94*s.amp;
        angle=a+t*.094;
        x+=cos(angle)*radius;y+=sin(angle)*radius;
      }else if(k==='special'){
        const v=(j%5-2)*.5;
        x=mix(ox,min(438,225+d*71),u);y=mix(oy,-151+v*min(124,46+d*26),u)+17*cos(a)*h;
        angle=v*.42;
      }else if(k==='rush'){
        x-=u*308;y+=sin(a)*94*u-40*u*u;angle=.09+sin(a)*.17;len*=2;
      }else if(k==='skill'){
        y=-3-u*min(395,102+d*61);x=112+sin(a)*(88+u*34)+u*5;
        angle=-PI/2+sin(a)*.33;
      }else if(k==='super'){
        x+=u*(m.range-20);y=-149+sin(a+t*.073)*(33+rand(j+9)*101);
        angle=.11*cos(a);len*=2.2;
      }else{
        const X=(other.x-f.x)*dir,Y=f.y-other.y-125;
        if(age>10){
          const r=24+u*(120+min(204,(age-10)*26));
          x=X+cos(a)*r;y=Y+sin(a)*r+u*u*39;angle=a;len*=1.9;
        }else{x=X+cos(a)*94;y=mix(f.y,Y,u);angle=-PI/2}
      }
      g.dot(f.x+dir*x,-f.y+y,len,2+seed*3,dir>0?angle:PI-angle,color,h*.98*s.amp);
    }
 }
 function impactDots(g,events){
   if(V.movimentoReduzido())return;
   for(const e of events){
     if(!impactOf(e)||!e.damage||e.age>13)continue;
     const strong=e.hitIndex&&e.hitIndex===e.hitTotal;
     g.side=e.side;
     for(let i=0;i<(strong?139:45);i++){
       const u=clip((e.age+1)/(7+7*rand(i+7))),a=rand(i+11)*PI*2,
       r=(1-(1-u)**2)*(37+rand(i+59)*(strong?232:113));
       g.dot(e.x+cos(a)*r,-e.y+sin(a)*r+43*u*u,23*(1-u)+5,3,a,i%2?0xff8017:0xffef63,1-u);
     }
   }
 }
 function camera(view,arena,fight){
   const zoom=V.R30.camera(view,arena,fight);if(zoom)return zoom;
   if(!arena.cinema||!arena.motion||fight.inspector||V.movimentoReduzido())return view;
   for(const side of [0,1]){
     const f=fight.active(side),p=fight.active(1-side);
     if(!isPower(f)||f.move.id!=='super'||!f.landed)continue;
     const d=f.t-f.move.startup;
     if(d<0)continue;
     const k=ease((d+1)/5)*(1-ease((d-15)/15))*clip(arena.motion);
     const z=max(view.z,min(view.z*(1+.105*k),1355/(abs(p.x-f.x)+216),(view.y-112)/(max(f.y,p.y)+281)));
     return {...view,x:mix(view.x,(p.x+f.x)*.5,k*.35),z};
   }
   return view;
 }
 function sound(s,e,play){
    if(!impactOf(e))return false;
    const k=e.move;
    if(k==='super'&&V.R30.sound(s,e,play))return true;
    if(e.damage&&['hit','counter','punish'].includes(e.type)){
      // Contatos únicos também encerram a técnica, inclusive perto da parede.
      const end=e.hitTotal?e.hitIndex===e.hitTotal:['special','rush','skill'].includes(k);
      play('fire',end?.48:.29,end?.68:1.26,0,.14);
      play('fzForte',end?.69:.5,end?.78:1.05,.002,.12);
      play('sub',end?.5:.24,end?.79:1.02,.013,.16);
      if(end)play('furnace',.54,.82,.035,.45);
      s.duck(end?.36:.16,end?.44:.64);return true;
    }
    if(!['special','super','team','assist'].includes(e.type))return false;
    const big=k==='super'||k==='team',rush=k==='rush'||k==='assist';
    play('fire',.24,big?.73:1.14);
    play('fabric',.13,rush?1.2:.89,.012);
    if(big){
       play('rise',.38,.77,.03);play('sub',.39,.82);
       play('furnace',.61,k==='team'?.78:.93,.29,.38);
       play('fire',.36,1.2,.47,.6);s.duck(.61,.47);
    }else{
       play('furnace',rush?.42:.33,rush?1.59:k==='special'?1.91:1.13,rush?.14:.09,.46);
       if(k==='special')play('snap',.22,1.42,.21,.31);
    }
    return true;
 }
 V.Chama29={pinceis:{volume,glow,streak,jets},cell,bounds,info,isPower,impactOf,draw,burst,particles,impactDots,camera,sound};
})();
