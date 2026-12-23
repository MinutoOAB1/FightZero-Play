// Desenhos de passagem e tinta direcional. Só lê a pose da simulação.
// Uma pausa de impacto ou uma segunda apresentação do mesmo passo preserva o desenho.
(()=>{
'use strict';
const V=globalThis.V,normal=V.drawFighter,boxes=V.fichasFluxo;
const sheets=boxes.map((_,id)=>V.prancha('impulso_fluxo'+id,id));
const {abs,min,max,sin,cos,PI,hypot,atan2}=Math;
const cap=x=>max(0,min(x,1));
const ink=[
 ['#8b182a','#ff522f','#ffebb0'],['#52369f','#74cdff','#e9fdff'],
 ['#713124','#ffad37','#fff6c2'],['#167976','#8bee83','#ffffc9'],
 ['#5d2d8e','#cb89ff','#ffe7ff'],['#972258','#ff6fae','#ffe9fa']
];
const scale=[1,1.08,.94,1.13,1.04,1.09];
function allowed(f,o){
 return V.game?.page==='play'&&V.prefs.effects!==0&&(o.style??V.prefs.style)===0&&
        V.prefs.cel!==false&&!Number.isInteger(f.study);
}
function sprite(c,id,b,mirror,dx=0){
 const im=sheets[id];
 if(!b||!im?.naturalWidth)return false;
 c.save();
 if(mirror)c.filter='hue-rotate(144deg) saturate(1.2)';
 c.drawImage(V.Prisma.fonte(im),b[0],b[1],b[2],b[3],b[4]+dx,b[5],b[6],b[7]);
 c.restore();
 return true;
}
// A arte está na mesma âncora da pose que substitui. A inclinação e a
// rotação já foram aplicadas por Agarrão, inclusive durante a troca de lado.
function gesto(f,key){
 const q=f.grip;
 if(!q){
  if(f.move?.id==='grab'&&!f.landed&&key==='passagem7'&&
     (f.t===4||f.t===5||f.phase==='recovery'&&f.remaining===19))return 'alcance';
  return;
 }
 const t=q.age,u=t-q.release+14;
 if(q.s===f.side){
  if(key==='chisel4'&&(t<6||t>=26&&t<29))return 'fechar';
  if(key==='gancho2'){
   if(u>=16&&u<=17)return 'recolher';
   if(t===4||t===5||u===1||u===2)return 'erguer';
  }
  if(key==='gancho3'){
   if(u===3||u===4)return 'arco';
   if(u===10||u===11||u===14)return 'soltar';
  }
  if(u===8||u===9)return 'giro';
 }else{
  if(key==='resposta0'&&(q.orun?t>=10&&t<=12:t===4||t===5))return 'subir';
  if(key==='resposta4'&&(u>=6&&u<=9||u>=14&&u<=16))return 'rotacao';
  if(key==='resposta3'){
   if(u>=1&&u<=4)return 'voo';
   if(q.land-t<=10&&q.land-t>=6)return 'queda';
  }
 }
}
function agarrar(c,f,key,o){
 if(!allowed(f,o))return false;
 const at=gesto(f,key);
 return !!at&&sprite(c,f.id,boxes[f.id][at],o.mirrorSkin);
}
// O arranque já tem a ilustração de Impulso/Seis. Na saída, usar o
// instante de maior retração de cada membro, sem invadir a janela ativa.
V.drawFighter=function(c,f,time,o={}){
 const m=f.move;
 if(f.state==='attack'&&m?.labStrike&&f.phase==='recovery'&&(!m.air||f.y>0)&&allowed(f,o)){
  const tag=m.air?'A'+m.labStrike:m.labStrike,b=boxes[f.id][tag];
  if(b&&f.t-m.startup-m.active===b[8]){
   const row=V.seisArte.tracks[f.id]?.[tag],sep=o.separation??170;
   const dx=row?V.seisArte.displacement(f,sep,row)-V.seisArte.displacement(f,170,row):
       (V.Corpo.pose(f,sep)?.dx??b[9])-b[9];
   if(sprite(c,f.id,b,o.mirrorSkin,dx))return;
  }
 }
 return normal(c,f,time,o);
};
// Pincel em cunha. A borda interna clara termina antes da ponta.
function brush(c,p,x,y,dx,dy,bend,width){
 const d=hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
 for(let i=0;i<3;i++){
  const end=i===0?1:i===1?.91:.75;
  const mid=i===0?.44:i===1?.43:.4,w=width*(i===0?1:i===1?.62:.17);
  const ax=x+dx*mid,ay=y+dy*mid;
  c.fillStyle=p[i];c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(ax+nx*(bend+w),ay+ny*(bend+w),x+dx*end,y+dy*end);
  c.quadraticCurveTo(ax+nx*(bend-w),ay+ny*(bend-w),x,y);c.fill();
 }
}
// A fita acompanha o arco do lançamento, encurta e some durante a saída.
function arco(c,q,a,fx){
 const u=q.age-q.release+14;
 if(u<1||u>19||!fx)return;
 const p=ink[a.id],v=min(1,u/14),head=PI*(.05+.89*v),tail=max(0,head-min(.98,u*.17));
 const rx=q.orun?121:149,ry=q.orun?146:161;
 const base=q.orun?-172:-134;
 c.save();c.globalAlpha*=fx*.87*cap(u/4)*cap((20-u)/6);
 for(let j=0;j<3;j++){
  const start=tail+j*.092,end=head-j*.04;
  if(end<=start)break;
  const h=rx+j*10,k=ry+j*9;
  c.fillStyle=p[j];c.beginPath();
  for(let i=0;i<=12;i++){
   const z=i/12,angle=start+(end-start)*z;
   c.lineTo(h*cos(angle)-21*z,base-k*sin(angle)-32*z);
  }
  for(let i=11;i>=0;i--){
   const z=i/12,angle=start+(end-start)*z,r=sin(PI*z)*(8-2.8*j);
   c.lineTo((h-r)*cos(angle)-21*z,base-(k-r)*sin(angle)-32*z);
  }
  c.closePath();c.fill();
 }
 c.restore();
}
// Perfil reutilizado por vaga. O primeiro passo de impacto é sempre limpo.
// O agarrão desloca a dupla por uma curva, com vx e vy zerados. Medimos
// os dois pivôs, inclusive onde a parede corta o deslocamento horizontal.
function preparar(layer,f,fx){
 if(V.Esteira36)return false;
 const r=layer.fluxo||={power:0,dx:0,dy:0,x:0,y:0,actor:null,frame:-1};
 const t=f.t,s=f.state,m=f.move,q=f.grip,frame=V.game?.fight?.frame;
 const same=r.actor===f.id&&r.state===s&&r.grip===q;
 if(!same||r.frame!==frame||r.t!==t){
  r.dx=same?f.x-r.x:0;r.dy=same?r.y-f.y:0;
  r.x=f.x;r.y=f.y;r.actor=f.id;r.state=s;r.t=t;r.grip=q;r.frame=frame;
 }
 r.power=0;r.offset=0;
 r.compact=V.prefs.adaptive&&V.Eclipse?.speed?.tier>=2;
 if(!fx||f.estopim||m?.id==='titan'||m?.id==='sol'||Number.isInteger(f.study))return false;
 let vx=f.vx,vy=-f.vy,p=0;
 if(q){
  vx=r.dx;vy=r.dy;
  const v=hypot(vx,vy);
  if(q.s!==f.side){
   if(q.age<=q.release-14)p=cap((v-4)/11)*.53;
   else p=cap((v-4)/15)*(.72+.18*cos((q.age-q.release)*.36));
  }else p=cap((v-5)/11)*.62;
 }else if(s==='enter'||s==='exit'){
  const enter=s==='enter',k=cap(t/11);
  r.offset=f.dir*(enter?-40*(1-k):-39*k);vx=(enter?1:-1)*f.dir;vy=0;
  p=.57*sin(PI*k);
 }else if(s==='dash'){
  if(f.rupturaStep)p=cap(abs(vx)/11);
  else if(f.rupturaDodge)p=.97*cap((abs(vx)-2)/11);
  else p=cap((abs(vx)-2)/9)*(.35+.65*cap(1-abs(t-2)/5));
 }else if(f.rupturaRun||f.rupturaBrake){
  const beat=f.rupturaRun?cap(cos((t-2)*PI/3)):.72;
  p=cap((abs(vx)-2)/6)*beat*.63;
 }else if(s==='jump'||s==='fall'||s==='attack'&&f.y>0){
  const tech=f.defesa?.acao==='airTech';
  p=tech?cap(hypot(vx,vy)/8)*.85:max(cap((abs(vy)-10)/10)*.84,cap((abs(vx)-7)/10));
 }else if(s==='hit'||s==='stagger'||s==='ko'||s==='knockdown'||s==='block'){
  if(t>0)p=cap((hypot(vx,vy)-6)/13)*.89;
 }else if(s==='attack'&&!f.landed){
  p=cap((abs(vx)-3)/11);
  if(m?.id==='rush'&&abs(vx)>3)p=max(p,.47);
 }else if(s==='parry'&&t>0)p=cap(hypot(vx,vy)/9)*cap((14-t)/10);
 if(p<=.03||!Number.isFinite(p)||!vx&&!vy){
  // Solicitar a superfície só nos dois instantes que usam o recorte local.
  if(r.compact||!m||q||m.labStrike||m.id==='grab'||(s!=='attack'&&s!=='throw'))return false;
  const age=t-m.startup;
  return age===-1||age===m.active+1;
 }
 r.power=min(1,p*scale[f.id]);r.angle=atan2(vy,vx);
 return true;
}
// O contorno recorta a metade que fica para trás no deslocamento.
const tipMask=new Path2D('M12 -92 Q-43 -76 -159 -69 L-43 -60 Q-99 -43 -218 -42 L-64 -19 L-176 -12 Q-101 -6 -47 6 L-211 29 Q-116 32 -67 44 L-169 66 Q-74 61 8 90 Z');
// Cada pincel é montado uma vez. Na faixa adaptativa, um único desenho
// substitui a cópia da silhueta e a máscara na direção do movimento.
const flechas=ink.map(p=>{
 const img=document.createElement('canvas');img.width=216;img.height=176;
 const c=img.getContext('2d');
 c.save();c.translate(212,88);
 c.globalAlpha=.42;
 brush(c,p,-6,-43,-159,-20,22,22);
 brush(c,p,-3,-13,-205,8,6,32);
 brush(c,p,-9,23,-158,29,-8,26);
 c.globalAlpha=.96;
 brush(c,p,-32,-55,-150,-10,9,4.8);
 brush(c,p,-56,23,-146,4,4,4);
 brush(c,p,-29,38,-126,17,-5,2.1);
 c.restore();
 return img;
});
function desenha(c,layer,f,fx){
 if(V.Esteira36)return;
 const r=layer.fluxo;
 if(!r?.power||!layer.active||!fx)return;
 const k=r.power,p=ink[f.id],length=19+58*k;
 c.save();c.translate(f.x+r.offset,-f.y-114);c.rotate(r.angle);
 if(r.compact){
  c.globalAlpha*=fx*k*.92;
  const w=100+104*k;
  c.drawImage(flechas[f.id],-w,-87,w,174);
  c.restore();return;
 }
 // Um recorte apenas da superfície já pronta. Não há leitura de pixels na luta.
 c.save();c.clip(tipMask);c.globalAlpha*=fx*(.19+.42*k);
 c.translate(-length*.57,0);c.scale(1+.68*k,1);c.rotate(-r.angle);
 c.scale(f.dir,1);c.drawImage(layer.body.canvas,-300,-241,600,435);c.restore();
 const wobble=sin((f.grip?.age??f.t)*.84+f.id);
 c.globalAlpha*=fx*k*.85;
 brush(c,p,-34,-55,-54-length,-13*wobble,8,4.8*k);
 brush(c,p,-48,25,-74-length,7*wobble,4,3.6*k);
 if(k>.62)brush(c,p,-53,43,-length-39,11*wobble,-5,1.9*k);
 c.restore();
}
// Acentos locais para o braço, a perna e a projeção curta. Evitam desenhar
// um segundo corpo, inclusive nas investidas de pouco deslocamento.
const faixa=new Path2D('M-105 -25 Q-43 -21 16 -31 L-12 -12 L12 -6 L-36 3 L19 9 L-22 16 L5 24 Q-58 13 -104 32 Z');
function membro(c,f,fx,layer){
 if(V.Esteira36)return;
 if(V.Cartum?.somenteMembro?.(f))return;
 const m=f.move;
 if(!fx||!m||f.grip||(f.state!=='attack'&&f.state!=='throw')||f.estopim||m.id==='sol'||m.id==='titan'||m.id==='grab')return;
 const lead=f.t-m.startup,tail=lead-m.active;
 const compact=layer?.fluxo?.compact;
 const standard=m.labStrike&&V.Prisma.ligada();
 // Com poucos quadros por segundo, um passo lógico pode não chegar à
 // tela. Antecipar a tinta por um passo, conservando o desenho e o contato.
 if(standard){
  if(!compact)return;
  const key=m.air?'A'+m.labStrike:m.labStrike;
  if(lead!==-2&&tail!==boxes[f.id][key]?.[8]-1)return;
 }else if(lead!==-1&&tail!==1)return;
 if(m.air&&f.y<=0&&tail>=0)return;
 if(lead===-1&&V.Prisma.ligada()&&(V.Impulso?.plan[m.id]||
    m.id==='rush'&&V.fichasArrasto?.[f.id]?.rush))return;
 const p=ink[f.id],back=tail>=0,low=m.level==='low',up=m.anti||m.id==='launcher',support=m.id==='assist'||m.id==='alt';
 const high=low?48:up?192:max(65,min(175,m.contact??m.height??136));
 const reach=min(161,max(88,(m.reach||m.range||164)*.72));
 const dy=up?-66:low?29:m.air?23:-16,dx=min(106,reach*.7);
 c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);
 if(support){c.translate(0,-9);c.scale(.92,.92)}
 c.globalAlpha*=fx*(standard?.55:back?.67:.92);
 c.translate(reach,-high);
 // Investidas, projeções e técnicas sem prancha própria. Recortar só a
 // faixa do golpe, sem esticar o rosto ou a perna de apoio.
 if(compact){
  const angle=atan2(dy,dx);
  c.rotate(angle);
  if(back){c.translate(-hypot(dx,dy),0);c.scale(-1,1)}
  c.drawImage(flechas[f.id],-dx,-20,dx+9,40);
  c.restore();return;
 }
 if(layer?.active&&!support){
  const angle=atan2(dy,dx);
  c.save();c.rotate(angle);c.clip(faixa);c.globalAlpha*=.58;
  c.translate(back?24:-16,0);c.scale(back?1.24:1.42,1);c.rotate(-angle);
  c.translate(-reach,high);c.scale(f.dir,1);
  c.drawImage(layer.body.canvas,-300,-355,600,435);c.restore();
 }
 if(back)c.translate(-dx,-dy);
 const dir=back?1:-1;
 brush(c,p,0,6,dx*dir,dy*dir,up?-23:low?-16:12,back?5:8);
 brush(c,p,6,-6,dx*.82*dir,dy*.8*dir,up?-16:low?-10:10,2.8);
 c.restore();
}
// Os recortes são enviados na transição para a partida. Reservas só
// entram na primeira utilização e o espelho não duplica a prancha.
function aquecer(ids){
 const gpu=V.Eclipse?.skin;
 if(!V.Eclipse?.ready||!V.prefs.eclipse||!V.prefs.effects||!gpu?.tile)return;
 const limit=Math.min(gpu.bytes+28*1024*1024,gpu.maxBytes*.73);
 const ativos=[...new Set(ids)];
 for(const key of ['P1','K1','P2','K2','P3','K3','AP1','AK1','AP2','AK2','AP3','AK3',
    'alcance','erguer','subir','arco','rotacao','voo','giro','soltar','recolher','queda','fechar']){
  for(const id of ativos){
   const b=boxes[id][key],im=V.Prisma.atual(sheets[id])?.lamina;
   if(!im||!b)continue;
   const [sx,sy,sw,sh]=b;
   if(gpu.bytes+(sw+4)*(sh+4)*4>limit)return;
   const tile=gpu.tile({im,sx,sy,sw,sh,filter:'none',key:sx+'_'+sy+'_'+sw+'_'+sh+'_none'});
   gpu.renderer.texture.bind(tile.source,0);
  }
 }
}
V.Fluxo={agarrar,arco,preparar,desenha,membro,sheets,aquecer};
})();
