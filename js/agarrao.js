// Dupla sincronizada pela simulação. Pivôs em coordenadas da arena.
// Os recortes de cada lutador vêm do mesmo atlas Prisma usado nos golpes.
(()=>{
'use strict';
const V=globalThis.V,normal=V.drawFighter,{min,max,sin,cos,PI}=Math;
const ease=x=>(x=max(0,min(x,1)),x*x*(3-2*x));
const gripHand=new Path2D('M-27 -180 Q-15 -204 28 -195 Q47 -191 54 -164 L85 -158 L100 -160 Q158 -167 163 -134 L160 -95 L110 -95 L88 -104 L45 -111 L12 -128 Q-31 -139 -27 -180Z');
const elbow=new Path2D('M-8 -172 Q3 -203 36 -199 L62 -197 L95 -212 L130 -220 L136 -171 L82 -162 L31 -144 L-4 -151Z');
const lift=t=>ease((t-5)/16),squeeze=t=>ease((t-21)/8)*(1-ease((t-33)/6));
const toss=['launcher5','launcher5','fortes1','launcher5','launcher5','launcher5'];
function art(c,id,key,mirror){
 const rec=V.Pulso.records[id][key];
 if(!rec?.b||!rec.im.naturalWidth)return false;
 const b=rec.b;
 if(mirror)c.filter='hue-rotate(144deg) saturate(1.2)';
 c.drawImage(V.Prisma.fonte(rec.im),b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
 return true;
}
function hand(c,t){
 const rise=lift(t),force=squeeze(t);
 c.translate(-11,-170);c.rotate(-.09-.31*rise-.1*force);c.scale(1-.13*force,1);c.translate(11,170);
}
function attacker(c,f,q){
 const t=q.age,turn=q.release-14,u=(t-turn)/14;
 if(t<4)return 'passagem7';
 if(q.orun&&t<turn){
   const up=lift(t),k=squeeze(t);
   c.translate(0,7-7*up+3*k);c.transform(1,0,.095*up-.06*k,1+.082*up,0,0);
   return 'chisel4';
 }
 if(t<turn)return 'gancho2';
 if(u<.4){
   c.translate(0,4*sin(PI*u));c.transform(1,0,.105*u,1+.055*u,0,0);
   return u<.18?'gancho2':'gancho3';
 }
 if(t<q.release-4){
   c.transform(1,0,.24*(u-.4),1,0,0);
   return toss[f.id];
 }
 if(t<q.release+2)return 'gancho3';
 if(t<q.release+6)return 'gancho2';
 if(t<q.release+11)return 'passagem7';
 if(t<q.release+16)return 'passagem4';
 if(t<q.release+20)return 'light7';
 return 'light8';
}
function victim(c,q){
 const t=q.age,turn=q.release-14;
 if(t<turn){
   const k=q.orun?squeeze(t):0;
   c.translate(0,-111);c.rotate(-.08-.12*lift(t)+.19*k);c.scale(1-.09*k,1+.04*k);c.translate(0,111);
   if(q.orun&&t>=21&&t<36)return 'resposta4';
   if(q.orun&&t>=13)return 'resposta3';
   return 'resposta0';
 }
 const u=ease((t-turn)/15),v=max(0,(t-q.release)/(q.land-q.release));
 const angle=PI*(1.07*u+.93*v);
 c.translate(0,-105);c.rotate(angle);c.translate(0,105);
 if(v>.78)return v>.91?'retomada1':'retomada0';
 if(u>.29&&v<.52)return 'resposta4';
 return 'resposta3';
}
V.drawFighter=function(c,f,time,opt={}){
 const q=f.grip,fall=f.state==='knockdown'&&f.reactionMove==='grab';
 if(!q&&!fall&&f.move?.id!=='grab')return normal(c,f,time,opt);
 c.save();
 let key;
 if(q)key=q.s===f.side?attacker(c,f,q):victim(c,q);
 else if(fall)key=f.t<4?'retomada0':f.t<7?'retomada1':f.t<15?'retomada3':f.t<19?'retomada4':f.t<23?'retomada5':'retomada7';
 else if(f.landed)key=f.remaining>7?'light7':'light8';
 else if(f.phase==='recovery')key=f.remaining>18?'passagem7':f.remaining>11?'passagem4':'light8';
 else key=f.t<=1?'light0':f.t<4?'passagem4':'passagem7';
 const ok=V.Fluxo?.agarrar(c,f,key,opt)||art(c,f.id,key,opt.mirrorSkin);
 c.restore();
 if(!ok)return normal(c,f,time,opt);
};
const handOptions={mirrorSkin:false};
function front(c,g,pair,fx,flash){
 const q=g.grip;if(!q)return;
 const a=pair[q.s],d=pair[1-q.s],t=q.age,turn=q.release-14;
 const mirror=a.side===1&&a.id===d.id;
 handOptions.mirrorSkin=mirror;
 c.save();c.translate(a.x,0);c.scale(q.dir,1);
 if(q.orun&&t>=4&&t<turn){
   // O torso fica atrás do rival e a manopla fecha por cima dele.
   c.save();attacker(c,a,q);hand(c,t);c.clip(gripHand);
   if(!V.Fluxo?.agarrar(c,a,'chisel4',handOptions))art(c,2,'chisel4',mirror);c.restore();
 }else if(q.orun&&t>=turn&&t<turn+3){
   c.save();c.clip(elbow);
   if(!V.Fluxo?.agarrar(c,a,'gancho2',handOptions))art(c,2,'gancho2',mirror);c.restore();
 }
 if(fx&&q.orun&&t>=25&&t<38){
   const k=max(0,1-Math.abs(29-t)/9),r=1-ease((t-29)/9);
   c.save();c.translate((d.x-a.x)*q.dir,-d.y-119);c.globalAlpha=fx*k;
   for(let i=0;i<14;i++){
     c.rotate(PI/7);
     const inner=50+6*sin(i*47),outer=inner+21+31*r*(.5+.5*sin(i*13));
     c.fillStyle=i%3?'#ffb129':'#fff6cc';
     c.beginPath();c.moveTo(inner,0);c.lineTo(outer,4);c.lineTo(outer+16,1);c.lineTo(outer,-3);c.fill();
   }
   if(t>=29){c.globalAlpha*=flash*.95*r;c.fillStyle='#fff8cf';c.fillRect(-85,-2,170,4)}
   c.restore();
 }
 if(V.Fluxo)V.Fluxo.arco(c,q,a,fx);
 else if(fx&&t>=turn+4&&t<q.release+9){
   const u=(t-turn-4)/19;
   c.globalAlpha*=fx*sin(u*PI)*.78;
   for(let i=0;i<3;i++){
     c.strokeStyle=['#ff9e37','#ffe79a','#fffdf3'][i];c.lineWidth=4-i;
     c.beginPath();c.ellipse(0,-137,145+i*8,152+i*5,0,-2.95*u-.65,-2.95*u+.55);c.stroke();
   }
 }
 c.restore();
}
V.Agarrao={front};
})();
