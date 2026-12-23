// Reações de contato. As coordenadas são as da arena, com altura negativa.
// Os sinais de ameaça vêm das áreas de combate e continuam disponíveis no Canvas.
(()=>{
 'use strict';
 const V=globalThis.V,{PI,cos,sin,min,max,abs}=Math,T=2*PI;
 const cap=n=>max(0,min(1,n)),peso=[1,.79,1.44,.64,.89,.85];
 const luz=['#ff974b','#89eaff','#ffbd6f','#7fffd6','#d1a1ff','#ff69b7'];
 const material=['#ffeac8','#b6d9ff','#ffdda2','#c9efff','#edd5ac'];
 const hit=new Set(['hit','punish','counter','wallBounce','groundBounce','guardBreak']);
 const guarda=new Set(['parry','perfect','block']);
 const pesoDoGolpe=id=>id==='light'||id==='chisel'?0:id==='medium'||id==='knee'||id==='low'?1:2;
 // Coordenadas de palco, calculadas uma vez por contato confirmado. A faixa
 // vertical vem da colisão antes da reação. A horizontal usa a posição
 // desenhada dos lutadores, que pode incluir a abertura visual das bases.
 function alinhar(e,f,d){
   const q=e.toque;
   if(!q||q.lo>q.hi||V.prefs.style!==0||!V.Corpo?.tip||e.projectile||
      e.id!==f.id||q.dir!==e.dir||q.move.id!==e.move||Number.isInteger(f.study))return;
   const bloqueio=guarda.has(e.type);
   if(!bloqueio&&!(hit.has(e.type)&&e.damage>0))return;
   const dist=(d.x-f.x)*q.dir;
   if(dist<=0)return;
   // Na troca os dois já podem estar em reação. Usar a fase em que os
   // golpes se encontraram, sem reativar a animação ou a caixa de ataque.
   const pose={id:f.id,state:'attack',phase:'active',move:q.move,t:q.t,y:f.y};
   const p=V.Corpo.tip(pose,dist);
   if(!p)return;
   const half=V.Caixas.half;
   const grau=pesoDoGolpe(e.move);
   // Cortar o avanço no lado que recebeu o golpe. A guarda intercepta
   // na superfície. Uma mão que passa do eixo não leva a centelha junto.
   const recuo=bloqueio?half:min(half-4-4*grau,max(24-5*grau,dist-p.x));
   e.x=d.x-q.dir*recuo;
   e.y=min(q.hi,max(q.lo,f.y+p.y));
   if(!bloqueio){e.extensao=true;e.pincel=p.key}
   const dx=dist-recuo-p.x,dy=f.y+p.y-e.y;
   // A extensão conecta a ponta à faísca apenas no vão. Não traçar uma
   // linha de volta através do defensor nos golpes à queima-roupa.
   if(dx>=0&&(dx||dy))e.ligacao={dx,dy,grau};
   // Se a ponta já passou da guarda, a faixa junto à face do alvo
   // completa só a correção de altura. Não puxar o pé de volta.
   else if(dx<0&&dy)e.desvio={dx:half-recuo,dy,grau};
   return true;
 }
 // Perfil do elemento em coordenadas normalizadas entre a extremidade
 // corporal e o contato. A primeira metade de cada perfil cobre a base
 // do gesto. O vértice em 1,0 é sempre a extremidade, sem passar dela.
 const formas=[
   [[-.08,0],[.12,-.93],[.34,-.5],[.27,-1.2],[.68,-.41],[1,0],[.51,.61],[.18,.4]],
   [[-.08,0],[.2,-1],[.68,-.52],[1,0],[.44,.7],[.14,.56]],
   [[-.08,0],[.08,-.78],[.47,-1],[.84,-.44],[1,0],[.8,.58],[.22,.92]],
   [[-.08,0],[.22,-.89],[.49,-.94],[.73,-.67],[1,0],[.61,.14],[.31,.42]],
   [[-.08,0],[.3,-.86],[.54,-.33],[.68,-.52],[1,0],[.68,.52],[.54,.33],[.3,.86]],
   [[-.08,0],[.42,-.95],[.38,-.19],[.75,-.56],[1,0],[.53,.15],[.56,.91]]
 ];
 const reflexos=[
   [[0,0],[.3,-.55],[.5,-.07],[.88,0],[.42,.22]],
   [[0,0],[.21,-.88],[.39,-.2],[1,0],[.44,.09]],
   [[0,0],[.14,-.53],[.51,-.66],[.8,-.2],[1,0],[.31,.13]],
   [[0,0],[.41,-.6],[.69,-.46],[1,0],[.64,-.21],[.39,-.18]],
   [[0,0],[.26,-.21],[.56,.1],[.68,-.17],[1,0],[.56,.3]],
   [[0,0],[.39,-.65],[.32,.1],[.69,-.32],[1,0],[.64,-.07],[.24,.5],[.31,-.27]]
 ];
 function faceta(c,vertices,l,w,cor){
   c.fillStyle=cor;c.beginPath();c.moveTo(vertices[0][0]*l,vertices[0][1]*w);
   for(let i=1;i<vertices.length;i++)c.lineTo(l*vertices[i][0],w*vertices[i][1]);
   c.closePath();c.fill();
 }
 function prolongar(c,id,x,y,dir,dx,dy,grau,fx,flash){
   const l=Math.hypot(dx,dy);
   if(l<.01||fx<=0)return;
   const w=min(4+grau*3+l*.045,l*.41);
   c.save();c.translate(x-dir*dx,-y-dy);c.scale(dir,1);c.rotate(Math.atan2(dy,dx));
   c.globalAlpha*=fx*(.71+.22*flash);
   faceta(c,formas[id],l,w,luz[id]);
   faceta(c,reflexos[id],l,w,'#fffee8');
   c.restore();
 }
 // Sem contato, o último ponto é a superfície de um alvo no limite
 // de alcance. A faixa vertical vem da pose ativa, inclusive no ar.
 // Usar o eixo da simulação para o limite e o desenho para a origem.
 const faixa={};
 function alcanceAtivo(c,fight,f,d,fx,flash){
   if(V.Cartum?.somenteMembro?.(f))return;
   const m=f.move;
   if(f.state!=='attack'||f.phase!=='active'||!m||f.spent||f.convergence||
      m.air&&!f.y||!V.Caixas.forjaStrike(m)||V.prefs.style!==0)return;
   const real=fight.active(f.side),v=V.Caixas.volume(real,m,true,faixa);
   if(!v.pose||v.hi<0)return;
   const p=V.Corpo?.tip(f,abs(f.x-d.x));
   if(!p)return;
   const dx=(v.end-f.x)*v.dir-V.Caixas.half-p.x;
   const y=min(v.hi,max(0,v.lo,f.y+p.y)),dy=f.y+p.y-y;
   if(dx<=0&&!dy)return;
   // Quando já há sobreposição, corrigir só a altura dentro do volume.
   const reach=min(m.range,max(m.range-V.Caixas.half,(f.x-real.x)*v.dir+p.x));
   prolongar(c,f.id,real.x+v.dir*reach,y,v.dir,max(0,dx),dy,pesoDoGolpe(m.id),fx*.87,flash);
 }
 const ring=(c,x,y,w,h,a,b,color,size)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,a,b);c.lineWidth=size;c.strokeStyle=color;c.stroke();
 };
 function shard(c,x,y,w,h,col){
   c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);
   c.lineTo(x+w,y);c.lineTo(x,y+h);c.closePath();c.fill();
 }
 function floor(c,e,stage,fx){
   const u=e.age/e.life,k=peso[e.id]||1,dir=e.dir;
   const r=(10+73*(1-(1-u)**2))*k*(e.pouso?.67+e.peso*.47:1);
   const col=material[stage];
   c.save();c.translate(e.x,0);c.scale(dir,1);
   c.globalAlpha*=fx*(1-u)**2*.74;
   if(e.passo){
     for(let j=0;j<3;j++)shard(c,-r*(.3+.4*j),-j*3,41*(1-u),1.2,col);
   }else{
     ring(c,0,1,r,r*.14,0,T,col,1.5);
     ring(c,0,1,r*.75,r*.091,.2,2.95,col,2);
   }
   // Lascas com impulso proporcional ao pouso. A trajetória não passa sob o piso.
   for(let i=0;i<8;i++){
     const h=(7+(i*47)%26)*k*(e.pouso?e.peso:.76);
     const x=(e.passo?-1:i%2?-1:1)*r*(.6+i*.08);
     const y=-4*u*(1-u)*h;
     shard(c,x,y,2.1*k,1.2,col);
   }
   c.restore();
 }
 function target(c,f,fx){
   const a=f.convergence,m=f.move;
   if(!a||!m||f.spent||f.t>=m.startup+m.active)return;
   const live=f.t>=m.startup;
   if(f.id===1){
     const locked=f.t>=m.lockAt;
     const x=(a.to+a.from)*.5,r=abs(a.to-a.from)*.5;
     if(!(r>1))return;
     c.save();c.globalAlpha*=fx*(locked?.88:.56);
     if(!locked)c.setLineDash([6,5]);
     ring(c,x,0,r,11,0,T,live?'#ffffff':'#69dfff',2);
     for(const sign of [-1,1]){
       const bx=x+sign*r;
       shard(c,bx,-10,5,locked?12:6,'#167bbc');
       shard(c,bx,-10,3,locked?9:4,'#d8feff');
     }
     if(locked){
       const charge=cap((f.t-m.lockAt)/(m.startup-m.lockAt));
       ring(c,x,0,r,7,PI,PI+charge*PI,'#edffff',2);
     }
     c.restore();
   }else if(f.id===2&&live){
     c.save();c.globalAlpha*=fx*.79;
     // A onda só ameaça o segmento entre a cauda e a crista.
     shard(c,(a.from+a.to)*.5,0,abs(a.to-a.from)*.5,4,'#ffba5e');
     for(let j=0;j<5;j++)shard(c,a.to-f.dir*j*5,-6,2,6+j%2*8,'#ffedba');
     c.restore();
   }else if(f.id===5&&a.boost&&Number.isFinite(a.node)&&!live){
     c.save();c.globalAlpha*=fx*.82;
     const p=cap(f.t/m.startup);
     for(let i=0;i<5;i++){
       const u=cap(p-i*.053);
       shard(c,a.node+(a.aim-a.node)*u,-7-105*u-46*sin(u*PI),5,2,i%2?'#fff5fb':'#83e7ff');
     }
     c.restore();
   }
 }
 function trap(c,p,fx){
   const live=p.delay<=0&&!p.arming,ready=live?1:cap(1-p.delay/max(1,p.move.delay));
   const r=p.r,x=p.x;
   c.save();c.globalAlpha*=fx*min(1,p.life/6);
   // Circulo aberto enquanto monta. O losango duplo indica uma bobina do titular.
   ring(c,x,3,r,8,0,T,'#301340',4);
   if(ready)ring(c,x,3,r,8,0,T*ready,live?'#74ffff':'#ff84cc',2);
   for(const d of [-1,1]){
     shard(c,x+r*d,3,3,live?8:4,live?'#eefffd':'#ff77ab');
     if(p.primary&&live)shard(c,x+(r+7)*d,3,1.6,4,'#f83e9c');
   }
   c.restore();
 }
 // Refração da esteira em uma região pequena do fundo, antes dos lutadores.
 // A superfície reutilizada é local à arena. Não lê pixels da CPU nem o HUD.
 function wake(c,arena,p,fx){
   if(!p.speed||p.life<3||p.kind!=='shot'||(p.id!==0&&p.id!==1))return;
   if(V.prefs.contrast||arena.ambiente?.reduzido()||V.Eclipse?.speed.tier>=3)return;
   const ice=p.id===1;
   const m=c.getTransform(),x=p.x-p.dir*(p.r+33),y=-p.y;
   const w=80,h=ice?54:88,sx=m.a*(x-w/2)+m.e,sy=m.d*(y-h/2)+m.f;
   if(m.b||m.c||m.a<=0||m.d<=0||sx<0||sy<0||sx+m.a*w>c.canvas.width||sy+m.d*h>c.canvas.height)return;
   if(!arena.lenteLocal){
     const el=document.createElement('canvas');el.width=120;el.height=132;
     arena.lenteLocal=el.getContext('2d');
   }
   const lens=arena.lenteLocal;
   lens.drawImage(c.canvas,sx,sy,m.a*w,m.d*h,0,0,120,132);
   c.save();c.globalAlpha*=.66*fx;
   for(let j=0;j<11;j++){
     const l=sin(PI*(j+.5)/11),s=(ice?(j%3-1)*4:sin(arena.tick*.32+j*.97)*3)*l;
     c.drawImage(lens.canvas,60-51*l,j*12,102*l,12,x-34*l+s,y-h/2+j*h/11,68*l,h/11);
   }
   c.restore();
 }
 function shield(c,e,fx){
   const u=cap(e.age/11),special=e.type!=='block';
   if(u>=1)return;
   const r=12+Math.sqrt(u)*(special?42:23);
   const hue=e.type==='parry'?'#dfb2ff':special?'#ffe38a':'#88eaff';
   c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
   c.globalAlpha*=fx*(1-u)**1.5;
   ring(c,7,0,r*.54,r,PI*.54,PI*1.46,'#173161',4);
   ring(c,7,0,r*.54,r,PI*.54,PI*1.46,hue,2);
   if(special){
     ring(c,7,0,r*.68,r*1.23,PI*.6,PI*1.4,hue,1.6);
     for(let j=0;j<5;j++){
       const a=(j-2)*.49,r2=r+u*49;
       shard(c,-cos(a)*r2,sin(a)*r2,2,6*(1-u),hue);
     }
   }
   c.restore();
 }
 function pulse(c,e,fx){
   const u=cap(e.age/11);
   if(u>=1||e.type==='hit'&&!(e.damage>=78))return;
   const r=(14+62*(1-(1-u)**2))*min(1.45,.72+(e.damage||100)/320);
   c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
   c.globalAlpha*=fx*.72*(1-u)**1.5;
   const hue=luz[e.id]||'#fff5cf';
   // Lâminas de pressão atravessam o fundo na direção do impacto.
   for(let i=0;i<2;i++){
     const w=r*(1+i*.24);
     ring(c,w*.24,0,w*.66,w,-1.21,1.21,hue,3-i);
     ring(c,w*.25,0,w*.66,w,-.8,.6,'#fff6d8',1.1);
   }
   c.restore();
 }
 V.ContatoVisual={
   ativo:true,alinhar,
   fundo(c,arena,fight,actors,fx,flash){
     if(!this.ativo)return;
     const reduced=arena.ambiente?.reduzido();
     for(const p of fight.projectiles)if(p.kind==='trap')trap(c,p,fx);else wake(c,arena,p,fx);
     for(const f of actors)target(c,f,fx);
     if(reduced)return;
     for(const e of arena.events){
       if(e.type==='dust')floor(c,e,arena.stage,fx);
       else if(hit.has(e.type))pulse(c,e,fx*flash);
     }
   },
   frente(c,arena,fight,actors,fx,flash){
     if(!this.ativo||arena.ambiente?.reduzido())return;
     for(const f of actors)alcanceAtivo(c,fight,f,actors[1-f.side],fx,flash);
     for(const e of arena.events){
       const v=e.ligacao||e.desvio;
       if(v){
         // Preservar as duas extremidades enquanto a luta está parada.
         // Depois, apagar no local do impacto sem perseguir a vítima.
         const pausa=max(1,e.stop||0),a=cap(1-max(0,e.age-pausa)/2);
         if(a)prolongar(c,e.id,e.x,e.y,e.dir,v.dx,v.dy,v.grau,fx*a,flash);
       }
       if(guarda.has(e.type))shield(c,e,fx*(.55+.45*flash));
     }
   }
 };
})();
