/* Brasa • desenho de combate do Kairo. Todas as chaves são ilustrações
   inteiras. O relógio da luta escolhe o desenho, inclusive no reflexo. */
(()=>{
 'use strict';
 const V=globalThis.V,{min,max,floor,sin,cos}=Math;
 const sheets={},cells={};
 // Cada linha contém o pivô horizontal, o piso e a escala uniforme de cada pose.
 // Os dois tornozelos servem de referência, inclusive quando o tecido muda.
 function atlas(key,id,regs){
   const image=sheets[key]=V.prancha('brasa_'+key,0);
   regs.forEach(([cx,base,s],i)=>{
     const x=i%2*627,y=i>1?627:0;
     cells[id+i]=[image,x,y,627,627,(x-cx)*s,(y-base)*s+1,627*s,627*s];
   });
 }
 atlas('guard','g',[[339,591,.437],[941,591,.438],[329,1217,.418],[955,1217,.418]]);
 atlas('taunt','t',[[326,603,.417],[946,603,.417],[327,1233,.417],[946,1233,.417]]);
 atlas('attack','a',[[312,609,.403],[934,609,.397],[312,1236,.402],[889,1240,.398]]);
 atlas('counter','r',[[323,608,.410],[945,609,.396],[330,1238,.415],[941,1237,.396]]);
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
 const loop=['g0',2,1,0,'g3','g1','g2','g1','g3',0,1,2];
 const low=['g1','g2','g2','r3','g1','g3','g1','g2'];
 const table={
   light:  [[8,9,'a2'],[10,11,'g1','g3',0]],
   medium: [[12,'a0',13,'a1'],['a1',15,'g1','g3',0]],
   heavy:  [['g1','a3',16,16,17],[18,19,19,'a3','a3','g1','g3',0]]
 };
 V.guardaBrasa19=(f,sec)=>pose(f,0,sec)?.[0];
 function pose(f,idx,sec){
   const t=f.t;
   if(f.state==='taunt'){
     if(t<4||t>=79)return ['g0',0];
     if(t<11||t>=70)return ['t0',0];
     if(t<25||t>=39&&t<49)return ['t1',0];
     if(t<31||t>=49&&t<53)return ['t2',0];
     return ['t3',0];
   }
   if(f.state==='idle'&&idx>=0&&idx<4){
     const hurt=f.hp<=.28*f.maxHp,keys=hurt?low:loop;
     return [keys[floor(sec*(hurt?9.8:7.6))%keys.length],0];
   }
   if(f.state==='hit'&&!(f.y>0)){
     const pain=f.lastDamage,id=f.reactionMove;
     const body=['low','medium','rush','special','throw'].includes(id);
     const strong=pain>=95||['heavy','launcher','skill','super','anti'].includes(id);
     const weight=strong?10:body?6:3;
     const finish=ease((6-f.remaining)/6);
     let key=f.remaining<=4?'r3':strong?(t<8?'r2':46):
       body?(t<4?47:'r1'):(t<5?'r0':44);
     if(f.remaining<=2)key='g1';
     return [key,-weight*(1-ease(t/11))*(1-finish)];
   }
   if(f.state==='block'&&!f.low&&t>=4&&f.remaining>2)return ['r3',-2];
   if(f.state!=='attack'||f.y>0||!f.move||f.move.air)return;
   const m=f.move,which=m.id,row=table[which];
   if(!row)return;
   const age=t-m.startup,back=age-m.active;
   // O quadro de extensão e a distância de contato continuam sendo os
   // originais. A transferência de peso acontece antes e depois do contato.
   if(age>=0&&back<0)return;
   const snap=which==='medium'?41:which==='light'?9:-1;
   const pressure=which==='medium'?6:which==='light'?2:5;
   const list=age<0?row[0]:row[1];
   const q=age<0?t/m.startup:back/m.recovery;
   const key=list[min(list.length-1,floor(q*list.length))];
   const shift=age<0?snap*ease(q)-pressure*sin(Math.PI*q):snap*(1-ease(q/.69));
   return [key,shift];
 }
 // Fios livres atrás do lenço. As curvas têm atrasos diferentes na ponta
 // e na raiz. A pose principal nunca é deformada.
 function silk(c,s,tension){
   const phase=s*5.6, k=sin(phase),crest=sin(phase-1.3),tip=sin(phase-2.4);
   c.save();
   c.translate(-6,-186);
   const x=-121-5*crest-tension*9,y=43+tip*13-tension*24;
   c.beginPath();c.moveTo(8,-16);
   c.bezierCurveTo(-42,-6+k*10,-53,37+crest*15,-86,26+crest*10);
   c.quadraticCurveTo(-112,19+crest*11,x,y);
   c.quadraticCurveTo(-107,25+crest*12,-86,33+crest*10);
   c.bezierCurveTo(-58,44+crest*15,-26,5+k*10,7,3);
   c.closePath();
   const grad=c.createLinearGradient(-125,0,0,0);
   grad.addColorStop(0,'#fd5941');grad.addColorStop(.25,'#ac1524');
   grad.addColorStop(.55,'#660f22');grad.addColorStop(1,'#451327');
   c.fillStyle=grad;c.strokeStyle='#38121f';c.lineWidth=.8;c.stroke();c.fill();
   c.beginPath();c.moveTo(x+1,y-1);c.quadraticCurveTo(-112,19+crest*11,-86,26+crest*10);
   c.strokeStyle='#ff9370';c.lineWidth=.65;c.stroke();c.restore();
 }
 function draw(c,f,time,opts,idx){
   if(f.id!==0||V.game?.page!=='play'||Number.isInteger(f.study))return false;
   const fight=V.game.fight;
   const sec=(fight?.frame??time*60)/60+f.side*.31;
   const p=pose(f,idx,sec);if(!p)return false;
   const [key,shift]=p;
   let [im,sx,sy,sw,sh,x,y,w,h]=cells[key]||V.hd.boxes[0][key];
   if(typeof im==='string')im=V.hd.sheets[im];
   if(!im?.naturalWidth)return false;
   c.save();c.translate(shift,0);
   if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   if(f.state==='idle'||f.state==='taunt')silk(c,sec,f.state==='taunt'?ease((f.t-7)/10)*(1-ease((f.t-52)/22)):0);
   c.drawImage(V.Prisma.fonte(im),sx,sy,sw,sh,x,y+(typeof key==='number'?1:0),w,h);
   c.restore();
   return true;
 }
 V.Brasa={draw,pose,sheets};
})();
