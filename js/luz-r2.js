// Recursos de palco da R2. Nada neste módulo escreve em um lutador ou nas caixas.
(()=>{
 'use strict';
 const V=globalThis.V,{sin,cos,min,max,abs,PI}=Math;
 const hit=new Set(['hit','counter','punish','crash','seismicFall','clash','wallBounce','groundBounce','guardBreak']);
 const casts=new Set(['special','skill','rush','team','super','sol','titan','estopim']);
 const shades=['#ff681f','#79ebff','#ffb45e','#4ffab7','#9c70ff','#ff49ac','#159bff'];
 const light=['#ffefac','#e4fdff','#ffe1ac','#d3fff6','#ffe6ff','#b1fffc','#dafaff'];
 const sat=x=>min(1,max(0,x)), enabled=()=>V.recursos?.poderes;
 const cheap=()=>V.Eclipse?.speed?.tier>=3;
 const visible=(arena,x,r=220)=>!arena.camera||abs(arena.camera.x-x)*arena.camera.z<800+r;
 // Os leques de 84 e 42 unidades são rasterizados a 3× para os closes.
 // Uma única folha RGBA de 4,5 MiB para os dois planos e os seis lutadores.
 // A margem transparente separa as células durante a reamostragem.
 const escala=3;
 function montarRajadas(){
   if(typeof document==='undefined')return null;
   const sheet=document.createElement('canvas');
   sheet.width=512*escala;sheet.height=256*escala;
   const c=sheet.getContext('2d',{willReadFrequently:true});
   if(!c)return null;
   c.scale(escala,escala);
   function leque(id,x,y,size,n,face){
     const cor=shades[id];
     c.save();c.translate(id*84+x+size/2,y+size/2);
     for(let j=0;j<n;j++){
       // Setores separados deixam o miolo reservado à centelha e ao elo.
       const u=((j*17+id*13+face*7)%29)/29;
       const volta=j%4===3;
       const setor=volta?j>>2:j-(j>>2);
       const total=volta?n>>2:n-(n>>2);
       const a=(volta?PI:0)+((setor+.24+.52*u)/total-.5)*(volta?2.35:3.18);
       const ponta=(size/2-2)*(.63+.37*u);
       const base=ponta*(n<=2?.81:j%3===0?.35:.61);
       const w=(.48+.68*u)*(id===2?1.32:id===1?.92:1);
       const aba=(ponta-base)*(.18+.36*u);
       c.save();c.rotate(a);
       // Facetas quebradas de Orun, agulhas de Nyra, folhas de Lume,
       // brasas de Kairo, cortes de Sael e descargas de Íon.
       c.beginPath();c.moveTo(base,0);
       if(id===3)c.quadraticCurveTo(base+aba,-3*w,ponta,0);
       else{
         c.lineTo(base+aba,-w);
         if(id===2)c.lineTo(ponta-.6,-w*.84);
         if(id===5){c.lineTo(base+aba*.86,-w*.22);c.lineTo(ponta-1,-w*.57)}
         c.lineTo(ponta,0);
       }
       c.lineTo(base+aba*(id===4?1.52:.93),w*.74);
       if(!id)c.lineTo(base-.66,w*.42);
       c.closePath();c.lineWidth=.63;c.strokeStyle='#191532cc';c.stroke();
       c.fillStyle=cor;c.fill();
       if(face){
         c.fillStyle=light[id];c.beginPath();c.moveTo(base-.42,0);
         c.lineTo(base+aba,-.75*w);c.lineTo(ponta,0);c.fill();
       }
       c.restore();
     }
     c.restore();
   }
   for(let i=0;i<6;i++){
     leque(i,0,0,84,24,0);leque(i,0,84,84,8,1);
     leque(i,0,168,42,4,0);leque(i,42,168,42,4,1);
     leque(i,0,210,42,2,0);leque(i,42,210,42,1,1);
   }
   return sheet;
 }
 const rajadas=montarRajadas();
 const duracao=[0,3,5,9];
 const raio=[44,105,136,149,158,165,171,176,180];
 const opacidade=[.87,1,.94,.76,.62,.47,.37,.23,.12];
 function rajada(c,e,t,front,fx,flash){
   if(front&&(cheap()||!flash||fx<.35||V.prefs.contrast))return;
   // A densidade diminui primeiro. Não acrescentar uma segunda explosão
   // sobre o pulso da defesa ou sobre as sequências de poderes.
   const peso=min(e.grau,fx<.5?1:fx<.8?2:3);
   const pico=(t===1||t===2)&&(peso===3||peso===2&&flash>0&&!V.prefs.contrast);
   const size=pico?84:42;
   const sx=e.id*84+(!pico&&front?42:0);
   const sy=pico?(front||peso===2?84:0):t>=6?210:168;
   const r=raio[t]*(e.grau===1?.54:e.grau===2?.76:1);
   const fim=duracao[e.grau]-1;
   const fade=t===fim?.43:t===fim-1?.8:1;
   // Só o passo do evento governa a expansão. Repetir o desenho com F8
   // não avança a animação, inclusive se a câmera mudar de escala.
   const angle=e.angle+(front?1:-1)*(e.counter?.54:.16);
   c.save();
   c.translate(e.x,-e.y+max(0,t-4)**2*.84);
   c.scale(e.d,min(1,(e.y+12)/r));
   c.rotate(angle);
   c.globalAlpha*=fx*opacidade[t]*fade*(front?flash:V.prefs.contrast?.57:1);
   c.drawImage(rajadas,sx*escala,sy*escala,size*escala,size*escala,-r,-r,2*r,2*r);
   c.restore();
 }
 const gleams=[];
 function halo(id){
   if(gleams[id])return gleams[id];
   const canvas=document.createElement('canvas');canvas.width=canvas.height=144;
   const c=canvas.getContext('2d'),grad=c.createRadialGradient(72,72,1,72,72,71);
   grad.addColorStop(0,light[id]);grad.addColorStop(.2,shades[id]+'ac');
   grad.addColorStop(.60,shades[id]+'39');grad.addColorStop(1,shades[id]+'00');
   c.fillStyle=grad;c.fillRect(0,0,144,144);return gleams[id]=canvas;
 }
 function capture(arena,e){
   if(!enabled()||!hit.has(e.type)||!Number.isFinite(e.x))return;
   const bank=arena.r2Bursts??=[];
   const id=e.endeavor?0:e.move==='sol'?6:e.id??2;
   const strike=e.toque?.move?.labStrike;
   const normal=rajadas&&id>=0&&id<6&&e.damage>0&&!e.projectile&&
     (e.type==='hit'||e.type==='punish'||e.type==='counter')&&strike;
   const grau=normal?(e.type==='counter'?3:Number(strike[1])):0;
   if(bank.length>=6)bank.shift();
   bank.push({n:arena.tick,x:e.x,y:e.y??100,d:e.dir||1,id,
     grau,counter:e.type==='counter',angle:(e.air?.29:strike?.[0]==='K'?-.22:-.08)+((arena.tick+id)%5-2)*.05,
     power:e.type==='clash'?1.3:min(1.35,.36+(e.damage||80)*.004),seed:(e.id||0)*17+arena.tick*3});
 }
 function source(f){
   const m=f.move,t=f.t-m.startup,k=sat((t+8)/8)*sat(1-(t-m.active)/10);
   if(f.endeavor)return [f.x+f.dir*85,f.y+149,k,0];
   if(f.id===0){
     if(m.id==='sol')return [f.x+f.dir*(34+f.t*.46),f.y+145,.28+sat(f.t/m.startup)*.84,6];
     if(m.id==='skill')return [f.x+108*f.dir,f.y+74+193*sat((t+5)/6),k,0];
     if(m.id==='rush')return [f.x+99*f.dir,f.y+122,k,0];
     if(m.id==='special')return [f.x+f.dir*(44+84*sat((t+5)/5)),f.y+107,k,0];
   }
   const tip=V.Posturas?.tip(f);
   if(tip&&Number.isFinite(tip.x+tip.y))return [f.x+f.dir*tip.x,f.y+tip.y,k,f.id];
   return [f.x+f.dir*84,f.y+(m.level==='low'?41:m.contact||138),k,f.id];
 }
 function lightPass(arena,fight,actors,emitters){
   if(!enabled())return;
   const list=arena.r2Lamps??=[];list.length=0;
   for(const f of actors){
     if(!f.move||f.state!=='attack'||!casts.has(f.move.id))continue;
     const [x,y,a,id]=source(f);
     if(!(a>.03)||!visible(arena,x))continue;
     list.push({x,y,id,power:a*(.90+.09*sin(arena.tick*.45+id))*(f.move.id==='team'?.56:1)});
   }
   for(const p of fight.projectiles)if(p.move?.id==='sol'||p.kind==='trap'&&!p.arming&&!p.delay)
     list.push({x:p.x,y:p.y,id:p.move?.id==='sol'?6:5,power:p.kind==='trap'?.44:1});
   for(const e of arena.r2Bursts||[]){
     const t=arena.tick-e.n;
     if(t<9)list.push({x:e.x,y:e.y,id:e.id,power:e.power*(1-t/9)**2});
   }
   // id 6 é a luz azul da técnica de Kairo. A paleta do corpo tem seis entradas.
   for(const l of list)emitters.push({x:l.x,y:l.y,col:shades[l.id],owner:l.id===6?0:l.id,
     power:1.28*l.power,asc:l.id!==6,sol:l.id===6});
   if(emitters.length>4){emitters.sort((a,b)=>b.power-a.power);emitters.length=4}
 }
 function ribbons(gpu,arena,fight,actors){
   for(const f of actors){
     const p=arena.r2Pincel?.[f.side],m=f.move;
     gpu.side=f.side;
     if(m&&f.state==='attack'&&p&&Number.isFinite(p.x0+p.y0+p.x1+p.y1)&&f.t>=m.startup-1&&f.t<=m.startup+m.active){
       const x=f.x+f.dir*p.x1,y=-f.y+p.y1;
       gpu.trace(f.id,f.x+f.dir*p.x0,-f.y+p.y0,x,y,Math.max(8,p.w*.6),
         f.landed?.28:.62,f.dir*Math.max(-1.6,Math.min(1.6,p.bend/25)),f.side*3);
     }
     if(!m||f.state!=='attack'||f.id!==0||!casts.has(m.id))continue;
     const x=f.x,d=f.dir,y=-f.y,[ox,H,k]=source(f),mao=V.Cartum?.emissao?.arena(f),X=mao?.x??ox,Y=mao?.y??-H;
     if(m.id==='skill'){
       gpu.trace(0,X+d*19,y-16,X+d*38,Y-30,26,k*.64,-1.55*d,13);
       gpu.trace(0,X-d*21,y-35,X-d*25,Y-9,17,k*.52,1.19*d,5);
     }else if(m.id==='rush'||m.id==='estopim'){
       gpu.trace(0,x-176*d,y-64,X,Y+37,27,k*.79,-.93*d,11);
       gpu.trace(0,x-118*d,y-160,X,Y-22,21,k*.64,.68*d,8);
     }else if(m.id==='special'){
       gpu.trace(0,x+d*24,y-156,X+14*d,Y-7,30,k*.83,-1.1*d,16);
     }
   }
 }
 // Uma janela de 128 × 160, em vez de copiar o quadro inteiro. Cada faixa
 // recebe duas frequências de turbulência atenuadas na silhueta da coluna.
 function heat(c,arena,p){
   if(cheap()||V.prefs.contrast||p.id!==0||p.power<.33)return;
   const m=c.getTransform(),x=p.x-54,y=-p.y-82;
   if(m.b||m.c||m.a<=0||m.d<=0)return;
   const X=x*m.a+m.e,Y=y*m.d+m.f,W=m.a*108,H=m.d*132;
   if(X<0||Y<0||X+W>c.canvas.width||Y+H>c.canvas.height)return;
   let l=arena.r2Lens;
   if(!l){const el=document.createElement('canvas');el.width=128;el.height=160;l=arena.r2Lens=el.getContext('2d')}
   l.drawImage(c.canvas,X,Y,W,H,0,0,128,160);
   const t=arena.tick;
   c.save();c.globalAlpha*=.63*sat(p.power);
   for(let i=0;i<16;i++){
     const a=sin(PI*(i+.5)/16),dx=(sin(t*.41+i*1.3)*4+sin(i*.55+t*.68)*2.6)*a;
     c.drawImage(l.canvas,64-61*a,i*10,122*a,10,x+54-51*a+dx,y+i*8.25,102*a,8.4);
   }
   c.restore();
 }
 function shards(c,e,t,front,fx){
   const rock=e.id===2,ice=e.id===1,leaf=e.id===3,spark=e.id===5;
   const amount=cheap()?7:13,k=e.power;
   const base=c.globalAlpha;
   for(let j=front?0:1;j<amount;j+=2){
     const q=(e.seed+j*29)%47/47,life=13+12*q;
     if(t>=life)continue;
     const speed=(5+7*q)*k,spin=(j%3-1.2)*.22;
     const a=((j*7+e.seed)%19/19-.5)*2.22+(j%4===1?PI:0);
     const x=e.x+e.d*((6+t*speed)*cos(a)+3*sin(t*.3+j));
     const h=e.y+t*(speed*sin(a)+4)-t*t*(leaf?.12:rock?.55:.35);
     const y=h>=0?-h:-min(16,-h*.21),u=sat(1-t/life);
     const r=(rock?7:ice?5.3:leaf?4:2.7)*k*(.65+q)*(.6+.4*u);
     c.save();c.translate(x,y);c.rotate(a+t*spin);
     c.globalAlpha=base*fx*u*(front?.94:.64);
     c.fillStyle=shades[e.id];c.beginPath();
     if(leaf){c.moveTo(-r*2,0);c.quadraticCurveTo(0,-r*2,2*r,0);c.quadraticCurveTo(0,r*1.3,-2*r,0)}
     else{c.moveTo(-r*(ice?2:1),0);c.lineTo(0,-r);c.lineTo(r*(rock?1:ice?2.5:spark?4:3),r*.19);c.lineTo(-r*.2,r*.66)}
     c.closePath();c.fill();c.fillStyle=light[e.id];
     c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r*.78);c.lineTo(r*(rock?.86:1.91),0);c.closePath();c.fill();c.restore();
   }
 }
 function paint(c,arena,fight,actors,fx,flash,front){
   if(!enabled()||!fx)return;
   const still=arena.ambiente?.reduzido();
   if(!front){
     // Transferência no ensaio oculto da arena, fora do primeiro contato.
     if(rajadas&&V.Eclipse?.preparando&&arena.tick===0)c.drawImage(rajadas,0,0,1,1);
     let lens=false;
     for(const p of arena.r2Lamps||[]){
       if(!visible(arena,p.x))continue;
       if(!still&&!lens&&p.id===0&&p.power>.33){heat(c,arena,p);lens=true}
       const size=min(156,58+p.power*74);
       c.save();c.globalAlpha*=fx*flash*min(1,p.power)*(V.prefs.contrast?.27:.63);
       c.drawImage(halo(p.id),p.x-size,-p.y-size,2*size,2*size);
       c.globalAlpha*=sat(1-p.y/385)*.82;
       c.drawImage(halo(p.id),p.x-size*1.21,-30,2.42*size,60);
       c.restore();
     }
   }
   if(still)return;
   const bank=arena.r2Bursts;
   if(!bank)return;
   // Preservar a composição cronológica das técnicas antigas. Somente os
   // dois contatos diretos visíveis mais recentes recebem os leques.
   let first=0;
   if(bank.length>2){
     let vivos=0;
     for(let i=bank.length-1;i>=0;i--){
       const e=bank[i],t=arena.tick-e.n;
       if(e.grau&&t>=0&&t<duracao[e.grau]&&visible(arena,e.x)&&++vivos===2){first=i;break}
     }
   }
   for(let i=0;i<bank.length;i++){
     const e=bank[i];
     const t=arena.tick-e.n;
     if(t<0||t>25||!visible(arena,e.x))continue;
     if(e.grau){
       if(i>=first&&t<duracao[e.grau])rajada(c,e,t,front,fx,flash);
     }else shards(c,e,t,front,fx*(.71+.29*flash));
   }
 }
 function field(c,fight,fx,t){
   if(!V.recursos?.escola||!V.EscolasR2)return;
   for(let s=0;s<2;s++){
     const f=fight.active(s),info=V.EscolasR2.info(fight,f);
     if(!info)continue;
     c.save();
     if(f.id===1&&info.raio){
       c.translate(info.x,0);
       c.lineWidth=1.9;c.strokeStyle='#bbfaff';c.fillStyle='#5dcfff42';
       c.beginPath();c.ellipse(0,0,info.raio,10,0,0,2*PI);c.fill();c.stroke();
       for(let j=-1;j<=1;j+=2){
         const x=info.raio*j;c.beginPath();c.moveTo(x,2);c.lineTo(x+6,-6);
         c.lineTo(x,-12-12*info.progress);c.lineTo(x-6,-6);c.closePath();c.fill();c.stroke();
       }
     }else if(f.id===0&&fx&&!V.prefs.contrast){
       const r=info.progress*40+15;
       c.globalAlpha*=fx*info.progress*.66;
       c.drawImage(halo(0),f.x+68*f.dir-r,-129-f.y-r,2*r,2*r);
     }else if(f.id===2){
       c.translate(f.x,-2);c.strokeStyle='#ffc65c';c.lineWidth=3;
       for(const d of [-1,1]){
         c.beginPath();c.moveTo(d*48,1);c.lineTo(d*72,1);c.lineTo(d*76,-12);c.stroke();
       }
     }
     c.restore();
   }
 }
 V.LuzR2={capture,paint,light:lightPass,ribbons,field};
})();
