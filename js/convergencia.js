/* Véspera • Convergência. Desenhos e trajetórias em tempo de simulação.
   A mesma partitura dirige a câmera, a ação e o som. Nenhuma função aqui
   executa colisão, desconta energia ou avança o estado dos lutadores. */
(()=>{
 'use strict';
 const V=globalThis.V,frames={"sol":[[0,0,423,409],[423,0,418,409],[841,0,413,409],[0,409,423,422],[423,409,418,422],[841,409,413,422],[0,831,423,423],[423,831,418,423],[841,831,413,423]],"gelo":[[0,0,432,455],[432,0,446,455],[878,0,441,455],[1319,0,455,455],[0,455,432,432],[432,455,446,432],[878,455,441,432],[1319,455,455,432]],"falha":[[0,0,432,453],[432,0,446,453],[878,0,441,453],[1319,0,455,453],[0,453,432,434],[432,453,446,434],[878,453,441,434],[1319,453,455,434]],"coroa":[[0,0,417,415],[417,0,424,415],[841,0,413,415],[0,415,417,422],[417,415,424,422],[841,415,413,422],[0,837,417,417],[417,837,424,417],[841,837,413,417]],"eco":[[0,0,421,407],[421,0,406,407],[827,0,427,407],[0,407,421,426],[421,407,406,426],[827,407,427,426],[0,833,421,421],[421,833,406,421],[827,833,427,421]],"orbita":[[0,0,417,415],[417,0,418,415],[835,0,419,415],[0,415,417,420],[417,415,418,420],[835,415,419,420],[0,835,417,419],[417,835,418,419],[835,835,419,419]]},themes=Object.keys(frames),sheets={},realms={};
 const colors=['#ff4616','#1ebcff','#ffab23','#38f6ae','#ac63ff','#ff1996'];
 const lights=['#ffdb70','#bcffff','#ffe992','#cdff5b','#edccff','#68f9ff'];
 const ends=[168,178,182,170,176,174],peaks=[110,117,118,111,116,113];
 const TAU=Math.PI*2,{sin,cos,PI,floor,abs}=Math;
 const cap=(v,min=0,max=1)=>Math.max(min,Math.min(max,v)),lerp=(a,b,t)=>a+(b-a)*t;
 // Os mesmos fragmentos são usados quadro a quadro. Preserve a semente
 // e a precisão original sem recalcular centenas de senos a cada desenho.
 const sample=i=>{const t=sin(i*114.3+43.87)*4837.732;return t-floor(t)};
 const noise=Float64Array.from({length:256},(_,i)=>sample(i));
 const rnd=i=>noise[i]??sample(i);
 const norm=(a,b,u)=>cap((u-a)/(b-a));
 function ease(a,b,u){const t=norm(a,b,u);return t*t*(3-2*t)}
 function out(a,b,u){return 1-(1-norm(a,b,u))**3}
 function texture(name){const img=new Image();img.decoding='async';img.src=V.asset(name);return img}
 for(const [id,k] of themes.entries()){
   const key='cva_'+k;
   sheets[k]=V.prancha?V.prancha(key,id):texture(key);
 }
 // A seleção prepara apenas a arte da equipe. Chamadas simultâneas de
 // preparação e de início da cena compartilham a mesma decodificação.
 const loading=new WeakMap();
 function decode(im){
   if(!loading.has(im)){
     const work=im.decode().catch(()=>{}).finally(()=>loading.delete(im));
     loading.set(im,work);
   }
   return loading.get(im);
 }
 function preload(id){
   // O convidado não possui cena nem pranchas de Convergência.
   if(id===6)return Promise.resolve();
   const key='rito'+id,p=V.Posturas;
   return Promise.all([sheets[themes[id]],p.portraits[id],p.sheets[key+'preparo'],
     p.sheets[key+'ataque'],p.sheets[key+'climax']].filter(Boolean).map(decode));
 }
 function prepare(id){
   if(id===6)return Promise.resolve();
   const img=realms[id]??=texture('cvbg_'+themes[id]);
   return Promise.all([decode(img),preload(id)]);
 }
 function sprite(c,id,index,x,y,size,alpha=1,angle=0){
   const key=themes[id],img=sheets[key],set=frames[key];
   if(!img.naturalWidth){if(!img.src)decode(img);return}
   if(size<=0||alpha<=.003)return;
   const [sx,sy,w,h]=set[cap(floor(index),0,set.length-1)];
   c.save();c.globalAlpha*=cap(alpha);c.translate(x,y);c.rotate(angle);
   c.drawImage(img,sx,sy,w,h,-size*.5,-size*.5,size,size);
   c.restore();
 }
 function bloom(c,color,x,y,w,h,alpha=1){
   if(alpha<.005||w<1||h<1)return;
   c.save();c.globalAlpha*=cap(alpha);c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,color);g.addColorStop(.34,color+'95');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function blade(c,color,x,y,a,len,w,k=1){
   const v=cos(a),u=sin(a);
   c.save();c.globalAlpha*=cap(k);c.fillStyle=color;
   c.beginPath();c.moveTo(x+len*v,y+len*u);c.lineTo(x-w*u,y+w*v);
   c.lineTo(x-len*v*.32,y-len*u*.32);c.lineTo(x+w*u,y-w*v);c.closePath();c.fill();c.restore();
 }
 function orbit(c,id,x,y,r,t,opacity,tilt=1,parts=6){
   if(r<=2||opacity<.01)return;
   c.save();c.translate(x,y);c.scale(1,tilt);c.rotate(t);c.globalAlpha*=cap(opacity);
   for(let j=0;j<parts;j++){
     c.rotate(TAU/parts);c.beginPath();c.arc(0,0,r,.08,TAU/parts-.08);
     c.lineWidth=r*.025;c.strokeStyle=lights[id];c.stroke();
     blade(c,'#ffffff',r,0,0,r*.17,r*.035);
   }
   c.beginPath();c.arc(0,0,r*.87,0,TAU);c.lineWidth=r*.012;c.strokeStyle=colors[id];c.stroke();c.restore();
 }
 // Pedaços emergem com velocidade própria e gravidade. Fixos durante o hit stop.
 function spray(c,id,x,y,r,p,count,angle=0,spread=PI,force=.6,alpha=1){
   if(p<0||p>=1||alpha<.01)return;
   const reach=out(0,1,p),dy=force*r*p*p;
   c.save();c.globalAlpha*=cap(alpha)*(1-p*p);
   for(let j=0;j<count;j++){
     const a=angle+(rnd(j+44)-.5)*2*spread, s=rnd(82+j),d=(.15+.93*s)*r*reach;
     const X=x+d*cos(a),Y=y+d*sin(a)+dy;
     const w=(.003+rnd(j*3)*.009)*r;
     const col=j%3===0?'#ffffff':j%3===1?colors[id]:lights[id];
     blade(c,col,X,Y,a+(id===0?0:p*(2+s*6)),(id===2?1.9:id===3?3:6)*w,w,.88);
     if((id===1||id===4)&&j%4===1)blade(c,'#ffffff',X,Y,a+PI/2,w*2,w*.33);
   }
   c.restore();
 }
 function arc(c,x,y,dx,dy,t,h,k=1,dual=false){
   if(k<.01)return;
   c.save();c.globalAlpha*=cap(k);c.lineJoin='bevel';
   const n=21,seed=floor(t*.48)*219;
   for(let j=0;j<3;j++){
     c.beginPath();c.moveTo(x,y);
     for(let i=1;i<=n;i++){
       const p=i/n,b=sin(p*PI)*h,dev=(rnd(seed+i+j*39)-.5)*.78;
       c.lineTo(x+dx*p+b*dev*.21,y+dy*p+b*(dev+sin(t*.16+j*2+p*3)*.58));
     }
     c.strokeStyle=j===2||dual&&j===1?'#44edff':'#fa087c';c.lineWidth=h*(j?.057:.20);c.stroke();
     c.strokeStyle='#fff5ff';c.lineWidth=h*(j?.017:.055);c.stroke();
   }
   c.restore();
 }
 function spiral(c,x,y,r,t,k,front){
   c.save();c.translate(x,y);c.globalAlpha*=cap(k);
   for(let i=0;i<4;i++){
     const s=(t*.027+.25*i)%1,b=r*(.56+.47*s),h=r*(.65-1.52*s);
     c.save();c.translate(0,h);c.rotate(-.22);c.scale(1,.23);
     const start=front?0:PI;
     c.beginPath();c.arc(0,0,b,start,start+PI);c.arc(0,0,b*.9,start+PI,start,true);
     c.fillStyle=i%2?'#d3ff8277':'#4effccb0';c.fill();
     c.beginPath();c.arc(0,0,b*1.04,start,start+PI*.82);
     c.strokeStyle='#edffe6';c.lineWidth=r*.018;c.stroke();c.restore();
   }c.restore();
 }
 function actor(c,id,index,x,y,s,alpha=1,flip=false,mirrorSkin=false,angle=0){
   if(alpha<.005)return;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-s:s,s);c.globalAlpha*=cap(alpha);
   if(!V.Cartum?.filme?.eco(c,id,index,mirrorSkin))V.Posturas.draw(c,id,index,{mirrorSkin});c.restore();
 }
 // Coordenadas das marcas no chão independem da altitude de quem disparou.
 function aura(c,f,tick,fx,front,flash){
   const cv=f.convergence,m=f.move,id=f.id;
   if(!cv)return;
   const t=f.t-m.startup,z=f.t===0?-Math.min(14,V.game?.fight?.stop||0):f.t;
   const prep=norm(-14,m.startup,z),release=out(-3,6,t),tail=1-ease(m.active,m.active+11,t);
   if(tail<=0)return;
   const contact=V.Posturas.tip(f),mao=V.Cartum?.emissao?.local(f),x=mao?.x??contact.x,y=mao?.y??-contact.y;
   const loc=v=>(v-f.x)*cv.dir,aim=loc(cv.aim),head=loc(cv.to),base=loc(cv.origin),g=f.y;
   const h=colors[id],light=lights[id],vfx=.38+.62*fx;
   c.save();c.translate(f.x,-g);c.scale(cv.dir,1);c.globalAlpha*=tail;
   if(!front){
     bloom(c,h,x,y,63+prep*116,55+prep*99,(.38+.35*flash)*vfx);
     if(fx)bloom(c,h,0,0,100+prep*104,19,.57*prep);
   }
   if(front&&t<2){
     blade(c,'#ffffff',x,y,-.14,16+prep*45,1+prep*3,.8*prep);
     blade(c,light,x,y,1.43,6+prep*35,2,.98*prep);
   }
   if(id===0){
     if(!front){
       sprite(c,0,prep*4,0,-129,115+240*prep,.78,z*.083);
       for(let j=1;j<=4&&t<7&&z>=6&&fx;j++){
         const dx=Math.min(-base,j*50);
         if(dx>16)actor(c,0,contact.index,-dx,2*j,1,.32-j*.065);
       }
       for(let j=0;j<12&&fx;j++)
         blade(c,j%2?h:light,x-62-rnd(j+9)*140,y-38+rnd(j)*96,PI,prep*(104+rnd(j)*198),2+4*rnd(j+55),ease(2,10,z)*.76);
     }else sprite(c,0,t<0?prep*3.1:3+norm(0,14,t)*6,x+release*20,y,63+prep*95+release*91,.97,z*.097);
   }else if(id===1){
     if(!front){
       bloom(c,h,aim,g-10,155,44,.74);
       orbit(c,1,aim,g-5,106,z*.026,.88,.18);
       orbit(c,1,aim,g-304,88+prep*27,-z*.043,prep,.43);
     }
     for(let i=-1;i<=1;i++)if(front===(i===1)){
       const a=t-abs(i)*3,fall=ease(-6,2,a),sz=i===0?316:206;
       sprite(c,1,cap((a+18)/4,0,4)+norm(0,10,a)*3.95,aim+i*71,g-435+(431-sz*.41)*fall,sz,(i?.78:1)*ease(-27,-9,a),i*.105);
     }
     if(front&&fx)spray(c,1,aim,g-3,190,norm(0,19,t),30,-PI/2,1.5,.44);
   }else if(id===2){
     if(!front){
       for(let i=0;i<4;i++){
         const speed=(m.range-m.front)/(m.active-1),n=Math.floor((head-base)/80)-i;
         if(n<1)continue;
         // Cada saliência tem uma base fixa. A borda de contato avança entre elas.
         const d=base+n*80,age=t-(n*80-(cv.front??m.front))/speed;
         sprite(c,2,cap(age*.88,0,7),d-17,g-76,175,t<0?.19*prep:1-ease(5,11,age));
       }
       bloom(c,light,head-76,g,153,22,.75*prep);
     }else if(t>=0){
       sprite(c,2,1+norm(0,4,t)*2+norm(14,23,t)*4,head-49,g-59,139,.95);
       if(fx)spray(c,2,head-55,g,168,norm(-1,22,t),20,-2.1,1,.84);
     }else sprite(c,2,prep*2,x,y,83+prep*52,.96);
   }else if(id===3){
     const r=82+prep*57+release*50,mid=32+release*38;
     if(!front)sprite(c,3,prep*3+norm(0,17,t)*6,mid,-r*.87,2.23*r,.93);
     if(fx)spiral(c,mid,-116,r,z+20,vfx*(.39+.48*prep),front);
     if(front)sprite(c,3,5+norm(-2,15,t)*3.98,x,y,100+release*112,.87,.35);
   }else if(id===4){
     const d=t<0?-base:Math.max(0,head-146);
     if(!front){
       sprite(c,4,prep*3+norm(0,19,t)*5,d,-115,338,.86);
       if(fx)actor(c,4,contact.index,d-57,0,1,.26);
       actor(c,4,t<0?2:4,d,0,1,cv.evaded?.87:.58);
     }else{
       sprite(c,4,prep*2+norm(-3,12,t)*6.8,d+x,y,137+release*69,.98);
       if(cv.evaded&&fx)spray(c,4,44,-113,175,norm(-10,12,t),22,0,PI,.26);
     }
   }else{
     const top=cv.top,boost=cv.boost,r=boost?216:159;
     const index=t<0?prep*3:3+norm(1,19,t)*5;
     if(!front){
       if(boost&&t<2)arc(c,loc(cv.node),g,aim-loc(cv.node),-126,z,88,.85,true);
       sprite(c,5,index,aim,g-117,r,.95,-z*.07);
       if(t>=-1)arc(c,base+44,g-65,aim-base-44,-top*.33,z,top*.38,.86,boost);
       bloom(c,h,aim,g-115,114,138,.55);
     }else{
       sprite(c,5,index,x,y,r,.93,z*.083);
       if(t>=0)arc(c,x,y,aim-x,g-y-115,z,top*.37,.93,boost);
     }
   }
   c.restore();
 }
 function impact(c,e,fx,front,flash){
   const id=e.id,p=cap(e.age/e.life),r=[332,241,266,317,289,325][id],s=.66+.34*fx;
   c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
   if(!front){
     bloom(c,colors[id],0,0,r*.92,r*.87,(1-p)*s*(.54+.38*flash));
     sprite(c,id,3+p*5.8,0,id===2?-49:0,r*(.91+.48*p),1-p*p,(id===0||id===5)?p*1.7:0);
   }else{
     if(fx)spray(c,id,0,0,r*.88,(p+.11)/1.11,36,id===2?-PI/2:id===1?PI/2:-.47,id===3?PI:1.93,.26);
     if(p<.7){
       blade(c,lights[id],0,0,id===1?1.57:-.17,r*.47,10,(1-p/.7)*s);
       bloom(c,'#ffffff',0,0,80,74,(1-p/.7)*(.46+.54*flash));
     }
   }
   c.restore();
 }
 // Os tempos relativos ao ápice também são usados para os sons de cada golpe.
 const notes=[[38,45,50,53],[57,64,69,76],[32,39,44,51],[55,62,67,71],[45,52,55,65],[43,50,53,62]];
 // Laços de reprodução vinculados ao relógio visual, inclusive após pausa.
 const sweeps=[35,37,33,36,39,34];
 function cue(s,film){
   const a=s.ctx,p=V.prefs,{age:t,id,dir:d}=film;
   if(!a)return;
   if(t===0)s.stopFilm();
   if(p.mute||document.hidden||t>=ends[id]-2){s.stopFilm();return}
   const at=a.currentTime,u=t-peaks[id];
   const resumed=!s.film;
   if(resumed){
     s.film={music:a.createGain(),sfx:a.createGain()};
     s.film.sfx.connect(s.sfx);s.film.music.connect(s.music);
     s.backing.gain.setTargetAtTime(.22,at,.040);
   }
   // Cada camada começa no quadro do seu desenho. Na retomada só toca o
   // trecho que ainda pertence à cena, sem refazer um impacto passado.
   function play(key,frame,gain,pan,end,fade){
     const elapsed=t-frame;
     if(!p.sfx||elapsed<0||(elapsed>0&&!resumed))return;
     const buf=s.lib.effect('y'+id+'_'+key),offset=elapsed/60;
     const span=Math.min(buf.duration-offset,(ends[id]-t)/60);
     if(span<.005)return;
     const position=pan+(end-pan)*Math.min(1,offset/(buf.duration*.68));
     s.play(buf,s.film.sfx,at,gain,1,position*d,span,fade,end*d,offset);
   }
   play('reino',0,[.74,.81,.71,.78,.69,.71][id],0,0,.14);
   play('gesto',peaks[id]-sweeps[id],film.evaded?.87:.80,-.34,.24,.038);
   if(t===peaks[id]&&p.sfx){
     s.play(s.lib.effect('plHit'+id,s.variation('plHit'+id)),s.film.sfx,at,.73,1,d*.045,.16,.064);
   }
   play('apice',peaks[id],film.boost?1.31:film.evaded?1.25:1.19,.045,.145,.18);
   // A música permanece no controle de música, separada da ambientação.
   function note(i,v){
     if(!p.music)return;
     const [buf,rate]=s.lib.sample(i===0?'bow':id%2?'synth':'mute',notes[id][i]);
     s.play(buf,s.film.music,at,v,rate,d*(i%2?.33:-.27),i===0?1.10:.43,.081);
   }
   if(!t)note(0,.17);
   if(t===10)note(1,.117);
   if(t===28)note(2,.098);
   if(t===49)note(3,.122);
   if(t===60)note(0,.116);
   if((u===-25||u===-15)&&(id===4||id===1||id===5))note(u===-25?2:3,.088);
   if(!u){note(0,.137);note(3,.081)}
 }
 function intro(c,film,k){
   const {id,age:t}=film,im=V.Posturas.portraits[id],color=colors[id];
   const side=film.dir<0,opacity=1-ease(48,60,t),stretch=1.04+.06*out(0,16,t)+.034*t/60;
   if(!opacity)return;
   c.save();c.globalAlpha=opacity;
   if(side){c.translate(1920,0);c.scale(-1,1)}
   const slide=-320*(1-out(0,11,t))+132*ease(43,61,t);
   const grad=c.createLinearGradient(0,1100,600,0);
   grad.addColorStop(0,'#060825e6');grad.addColorStop(.8,'#0b0a1d66');grad.addColorStop(1,'#08061922');
   c.fillStyle=grad;c.fillRect(0,0,1920,1080);
   for(let i=0;i<53*k;i++){
     const x=(rnd(i)*2500+t*(15+rnd(i)*39))%2500-310,y=rnd(i+83)*1080;
     blade(c,i%3?color:'#fff6dc',x,y,-.13,180+360*rnd(67+i),2+3*rnd(i+9),.22);
   }
   sprite(c,id,2+norm(2,57,t)*3,1290,476,1080,.63,t*.014);
   if(V.Cartum?.filme?.ativo(id)||im.naturalWidth){
     c.save();c.translate(slide-155,8-21*out(0,41,t));c.scale(stretch,stretch);
     if(!V.Cartum?.filme?.retrato(c,id,765,385,1510))c.drawImage(im,0,0,1664,936);c.restore();
   }
   const dx=170*(1-out(2,18,t))-64*t/60,offset=side?-1:1;
   c.translate(1390+dx,772);c.rotate(-.057);c.scale(offset,1);
   c.globalAlpha*=ease(0,10,t);
   const wash=c.createLinearGradient(-600,0,550,0);
   wash.addColorStop(0,'#06061b00');wash.addColorStop(.21,'#090921d9');wash.addColorStop(.72,'#060619f8');wash.addColorStop(1,'#08082300');
   c.fillStyle=wash;c.fillRect(-600,-107,1170,233);
   blade(c,color,-119,-91,0,635,5);blade(c,lights[id],155,106,PI,618,3);
   c.textAlign='center';c.lineJoin='round';c.textBaseline='middle';
   c.font='900 34px Arial';c.fillStyle=lights[id];
   c.fillText('C O N V E R G Ê N C I A     /     '+V.roster[id].name.toUpperCase(),0,-48,810);
   const name=V.moves[id].team.name.toUpperCase();
   c.font='italic 106px Impact, "Arial Black", sans-serif';c.strokeStyle='#100a1f';c.lineWidth=12;
   c.strokeText(name,0,39,852);
   const ink=c.createLinearGradient(0,-16,0,93);ink.addColorStop(0,'#fff');ink.addColorStop(.48,'#fffdf2');ink.addColorStop(1,lights[id]);
   c.fillStyle=ink;c.fillText(name,0,39,852);c.restore();
 }
 function opponent(c,film,X,Y,r,t){
   const id=film.targetId,stage=t<0?1:t<10?2:3,vy=t<25?10:-4;
   c.save();c.translate(X,Y-242);c.rotate(r);c.scale(-2.08,2.08);c.translate(0,116);
   if(!V.Cartum?.filme?.rival(c,film,t,true))V.drawFighter(c,{id,state:t<-29?'guard':'hit',dir:-1,x:0,y:stage===3?82:0,vx:0,vy,t:stage===3?15:stage,remaining:32,phase:'active',hp:500,move:null,side:1-film.side},
     (t+120)/60,{mirrorSkin:film.side===0&&id===film.id,style:0,separation:300});
   c.restore();
 }
 function tableau(c,film,p){
   const {id,age:t}=film,b=t-peaks[id],h=colors[id],hi=lights[id],k=p.effects;
   const hang=out(-40,-14,b),dive=ease(-16,0,b),fall=ease(11,40,b),fly=1-(1-norm(7,54,b))**1.52,recede=ease(32,58,b);
   const q=norm(0,53,b),prep=ease(-58,-21,b);
   const floorY=868,side=film.dir<0,skin=film.side===1&&film.id===film.targetId;
   const stagger=out(-30,-22,b)*.09-out(-20,-9,b)*.09;
   // Pivôs em pés. A posição de contato deriva do desenho do décimo primeiro quadro.
   let x=465,y=floorY,S=2.14,index=b<-48?1:b<-39?8:b<-9?9:b<18?10:b<43?11:7;
   let vx=1255,vy=floorY,tx=vx,ty=576;
   const lift=4*hang*(1-hang);
   switch(id){
     case 0:
       x=380+hang*156+490*dive-95*fall;
       y-=139*hang-37*dive-102*fall+56*lift;
       vx=1359;ty=435;break;
     case 1:
       x=472+76*hang-44*fall;
       y-=174*hang-174*fall+31*lift;
       vx=1360;ty=654;break;
     case 2:
       x=430+hang*202+280*dive-106*fall;
       y-=202*hang-184*dive-18*fall;
       vx=1274;ty=782;
       if(b>=6&&b<49)index=11;
       break;
     case 3:
       x=463+352*hang+124*dive+96*fall;
       y-=254*hang+36*dive-290*fall+61*lift;
       vy-=166*hang;vx=1230;ty=276;break;
     case 4:
       x=439+149*hang+362*dive-96*fall;
       y-=151*hang-151*dive;
       vx=1240;ty=516;break;
     case 5:
       x=476+94*hang+40*dive-100*fall;
       y-=158*hang-158*fall;
       vy-=126*hang;vx=1343;ty=490;break;
   }
   // Extensão no corte, impulso residual e novo apoio do pé.
   const push=out(5,21,b),settle=ease(17,39,b);
   x+=(push-settle)*[54,9,16,42,36,14][id];
   y-=(push-settle)*[21,22,0,32,0,17][id];
   tx=vx;
   const pause=1-ease(4,26,b),shock=ease(-3,0,b)*pause;
   const dist=[569,276,393,475,527,356][id],arcY=[217,124,308,184,162,216][id];
   const hitX=vx+fly*dist,hitY=vy-arcY*4*fly*(1-fly)+fly*fly*(floorY-vy+113);
   const heading=.049+stagger+fly*(id===2?2.5:1.25);
   const detail=V.Cartum?.filme?.ponta(id,index)??V.Posturas.tip({id},index),mx=x+detail.x*S,my=y-detail.y*S;
   c.save();
   if(side){c.translate(1920,0);c.scale(-1,1)}
   const scale=1+.16*(1-ease(54,81,t))+.092*shock;
   const aimY=id===3?369:565;
   c.translate(960,aimY);c.scale(scale,scale);c.translate(-960, -aimY);
   if(id===1||id===4)orbit(c,id,vx,vy,214,t*.03,.91,.23,8);
   for(const [ax,ay] of [[x,y],[hitX,hitY]]){
     bloom(c,'#090316',ax,floorY+2,356,48,.92-.38*cap((floorY-ay)/400));
     bloom(c,h,ax,floorY+4,248,22,.38);
   }
   const mask=1-ease(26,52,b);
   if(id===0){
     sprite(c,0,2+prep*2+q*5,1098,445,870+prep*366,.68*mask,t*.037);
     for(let j=1;j<=4&&k;j++)actor(c,id,index,x-j*(76+53*dive),y+j*22,S,(.39-.08*j)*prep*mask,false,skin);
   }else if(id===1){
     for(const i of [-1,1]){
       const a=b+(i===1?25:15);
       sprite(c,id,cap((a+39)/10,0,4)+norm(0,26,a)*4,vx+i*234,134+472*ease(-14,1,a),561,1-ease(12,37,a),i*.18);
     }
     orbit(c,1,vx,223,328,-t*.028,mask,.43);
   }else if(id===2){
     for(let j=0;j<5;j++){
       const a=b-j*4+4;
       sprite(c,2,cap(a/3+1,0,7),754+219*j,floorY-250,568,ease(-6,3,a)*(1-ease(17,46,a)));
     }
   }else if(id===3){
     sprite(c,id,prep*4+q*5,1099,515,1080,mask*.90);
     spiral(c,1093,590,556,t,mask*.66,false);
   }else if(id===4){
     for(const i of [-1,1]){
       const X=vx+i*(582-296*prep+178*fly),a=b+(i===1?25:15);
       sprite(c,4,2+prep+q*5,X,572,688,mask*.91,i*t*.009);
       actor(c,4,a<0?9:10,X+i*158*(1-out(-12,0,a)),801,S,(film.evaded?.79:.54)*mask,i>0,skin);
       if(k)spray(c,4,vx,ty,525,a/38,31,i>0?PI:0,1.73,.3);
     }
   }else{
     const r=535+(film.boost?168:0);
     for(const d of [-1,1]){
       const X=vx+d*(427-355*dive),Y=492+d*(177-177*dive);
       sprite(c,id,1+prep*2+q*6,X,Y,r,mask,d*t*.032);
       arc(c,mx,my,X-mx,Y-my,t+d,130,mask,film.boost);
     }
   }
   opponent(c,film,hitX,hitY,heading,b);
   if(k&&id===4&&b<-2)bloom(c,h,vx,ty,255,308,.24);
   actor(c,id,index,x,y,S,1,false,skin);
   if(b<20&&id!==2&&id!==3){
     bloom(c,hi,mx,my,135,145,.91*prep*mask);
     sprite(c,id,1+prep*1.8+q*6,mx,my,id===1?138:221,prep*mask,id===1?0:t*.053);
   }
   if(id===1){
     const fallY=lerp(-165,490,ease(-16,1,b));
     sprite(c,1,1+prep*3+norm(0,31,b)*4,tx,fallY,844,mask);
   }else if(id===3){
     spiral(c,1058,533,535,t,.52*mask,true);
     sprite(c,3,6+q*2,mx,my,442,prep*mask);
   }else if(id===2){
     sprite(c,2,norm(-4,34,b)*8,tx,578,692,mask);
   }else if(id===5){
     sprite(c,id,3+norm(-8,33,b)*6,tx,ty,1036,ease(-10,0,b)*mask,-t*.019);
   }else{
     sprite(c,id,3+norm(-3,34,b)*6,tx,ty,723+q*340,ease(-7,0,b)*mask,t*.023);
   }
   if(b>=0){
     const energy=cap(1-q*1.43);
     bloom(c,hi,tx,ty,458,442,.68*energy);
     bloom(c,'#ffffff',tx,ty,262,225,shock*.84);
     if(k){
       spray(c,id,tx,ty,999,out(-2,70,b)*.91,74, id===2?-1.57:-.39,id===2?1.8:PI,.56,mask);
       for(let j=0;j<25;j++){
         const a=TAU*rnd(j+9),r=204+out(0,54,b)*804;
         blade(c,j%2?hi:'#fffee6',tx+cos(a)*r,ty+sin(a)*r,a,135+rnd(j+44)*394,1+7*rnd(j),shock*.78);
       }
     }
     if(b<15)blade(c,'#fffff9',tx,ty,id===1?PI/2:-.21,938,13,shock*.81);
   }
   if(k&&fall>.67)spray(c,id,x,floorY,319,norm(32,63,b),32,-1.56,1.51,.63,1-recede);
   c.restore();
 }
 function draw(c,film,p=V.prefs){
   const {id,age:t}=film,img=realms[id],end=ends[id],b=t-peaks[id];
   const k=p.effects,flash=p.flash,shake=p.shake,hit=ease(-1,0,b)*(1-ease(0,16,b));
   c.save();c.setTransform(1,0,0,1,0,0);
   c.fillStyle='#090716';c.fillRect(0,0,1920,1080);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
   c.translate(shake*hit*16*sin(t*1.78),shake*hit*13*cos(t*1.4));
   const z=.23*(1-ease(10,61,t))+.04+.057*norm(60,end,t)+hit*.04;
   if(img?.naturalWidth)c.drawImage(img,-960*z+sin(t*.019)*27,-516*z,1920*(1+z),1080*(1+z));
   else bloom(c,colors[id],1060,500,1500,1150,.82);
   const shade=c.createRadialGradient(965,508,122,965,508,1078);
   shade.addColorStop(0,'#12062022');shade.addColorStop(.64,'#10092245');shade.addColorStop(1,'#070517da');
   c.fillStyle=shade;c.fillRect(-18,-21,1956,1121);
   if(t>48){
     c.save();c.globalAlpha=ease(48,57,t);tableau(c,film,p);c.restore();
   }
   if(t<60)intro(c,film,k);
   for(let j=0;j<68*k;j++){
     const rate=1+6*rnd(j+24),x=(rnd(3*j+9)*2048+t*rate*.61)%2048,y=(rnd(j+17)*1080+2160+(id===1?1:-1)*t*rate)%1080;
     blade(c,j%4?lights[id]:'#ffffff',x,y,j+t*.018,rate*1.9,rate*.47,.61);
   }
   if(hit&&flash){
     c.fillStyle='#fff9e3';c.globalAlpha=hit*flash*.35;c.fillRect(-18,-21,1956,1121);c.globalAlpha=1;
   }
   c.restore();
   c.save();
   const bar=55+34*(1-ease(44,61,t));
   c.fillStyle='#040415';c.fillRect(0,0,1920,bar);c.fillRect(0,1080-bar,1920,bar);
   c.fillStyle='#090617';c.globalAlpha=ease(end-10,end,t)*.86;c.fillRect(0,0,1920,1080);
   c.restore();
 }
 V.Convergencia={sprite,preload,prepare,sheets,realms,draw,aura,impact,cue,ticks:id=>ends[id],peaks};
})();
