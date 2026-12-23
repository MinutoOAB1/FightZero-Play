// R38 • Uppercut da Lume. Espaço da Órbita, antes de espelhar a câmera.
// Tudo é amostrado pelo quadro de luta. Pausar, repetir ou pular um quadro
// conserva o mesmo desenho e não consome o gerador aleatório da partida.
(()=>{
 'use strict';
 const V=globalThis.V,{sin,cos,PI,min,max}=Math;
 const jade='#2fffc0',mint='#b1ffdc',paper='#f6ffde',gold='#ffe868',ink='#092638';
 const unit=x=>min(1,max(0,x));
 const fade=(a,b,t)=>{const k=unit((t-a)/(b-a));return k*k*(3-2*k)};
 const hash=i=>{const s=sin(i*71.733+12.81)*43651.761;return s-Math.floor(s)};

 // Formas vetoriais compartilhadas entre as duas passagens do desenho.
 // O vazio entre a lâmina e o filete deixa a silhueta visível.
 const path=d=>typeof Path2D==='function'?new Path2D(d):null;
 const shell=path('M-112 -2 Q-99 -43 -59 -72 L-67 -83 L-44 -79 L-21 -113 L-25 -83 Q-2 -91 21 -85 L54 -93 L44 -81 Q79 -72 95 -44 L119 -47 L103 -31 L133 -6 L102 -19 Q109 -10 112 4 Q89 -45 57 -54 L61 -45 L31 -62 Q-44 -85 -112 -2Z');
 const pearl=path('M-111 -2 Q-84 -54 -50 -68 L-54 -74 L-42 -72 L-27 -98 L-30 -76 Q2 -85 26 -79 L47 -87 L39 -77 Q82 -67 96 -38 L109 -42 L99 -34 L120 -15 L96 -27 L101 -14 Q72 -57 47 -59 L51 -52 L32 -64 Q-50 -85 -111 -2Z');
 const streak=path('M-98 -6 Q-66 -63 -11 -63 Q-57 -58 -98 -6Z M23 -94 Q63 -93 87 -70 Q57 -89 23 -94Z M40 -60 Q84 -52 96 -10 Q76 -48 40 -60Z M-90 -42 L-129 -29 L-94 -49Z');
 const volt=path('M-5 8 Q8 -26 60 -55 L49 -69 L103 -84 L100 -96 Q157 -112 135 -166 L147 -155 L146 -192 L174 -171 Q163 -229 119 -259 L140 -262 Q172 -258 209 -317 L194 -313 L219 -353 L204 -310 L226 -324 Q190 -263 151 -255 L142 -255 Q173 -220 185 -153 L156 -176 L156 -139 L150 -146 Q152 -104 109 -93 L122 -82 L62 -65 L73 -52 Q29 -31 -5 8Z');
 const vein=path('M31 -30 L66 -53 L56 -66 L114 -83 L105 -94 Q147 -110 143 -152 Q152 -107 108 -93 L117 -83 L59 -65 L70 -53Z M151 -183 L180 -162 Q167 -229 132 -257 L146 -259 Q190 -267 215 -319 Q193 -263 137 -255 Q177 -215 181 -158Z M171 -201 L213 -222 L207 -206 L239 -211 L201 -201 L207 -217Z');
 // O lado em sombra se enrola para dentro e recebe a luz da coluna de ar.
 const cloud=path('M-9 -1 Q15 -15 13 -23 Q14 -38 28 -38 C24 -58 58 -64 67 -42 Q83 -49 88 -32 C109 -33 112 -8 94 -7 Q93 2 73 0 L48 -2 L57 2Z');
 const half=path('M1 -5 Q22 -17 16 -27 Q17 -35 31 -35 Q31 -54 48 -55 Q63 -54 66 -39 Q83 -43 84 -28 Q100 -30 103 -19 Q92 -28 86 -17 C79 -8 66 -22 72 -26 Q59 -17 71 -10 Q45 -19 40 -11 Q38 -24 57 -30 Q27 -28 29 -11Z');
 const edge=path('M3 -7 Q21 -18 16 -28 Q21 -37 31 -35 C31 -57 60 -62 66 -40 Q48 -59 39 -39 Q45 -40 49 -37 Q35 -39 26 -24 Q27 -31 30 -31 Q22 -31 21 -22Z M68 -39 Q82 -43 84 -28 Q76 -39 68 -35Z M88 -28 Q101 -35 104 -19 Q98 -29 87 -24Z');
 const ember=path('M0 -15 Q1 -1 11 0 Q1 1 0 13 Q-1 1 -11 0 Q-1 -1 0 -15Z');
 const sweep=path('M0 -1 Q33 -11 88 -4 L73 -9 Q126 -7 166 -20 L154 -13 L210 -22 Q179 -11 148 -8 L162 -8 Q91 1 0 -1Z M147 -2 L229 -11 Q182 -2 147 -2Z');
 const rock=path('M-9 -3 L-4 -8 L5 -6 L10 0 L5 7 L-5 5Z');
 const facet=path('M-9 -3 L-4 -8 L5 -6 L-1 -1Z M-1 -1 L8 0 L5 6Z');
 const shards=Array.from({length:15},(_,i)=>({
   sign:i%2?1:-1,delay:i%3===0?0:i%3===1?9:18,
   v:2+hash(i+13)*6.1,h:27+hash(i+32)*154,r:3.3+hash(i+8)*9.7,
   spin:hash(i+75)*.42-.21,life:21+hash(i+213)*23
 }));
 const dust=Array.from({length:78},(_,i)=>{
   const a=hash(i)*PI*2,rad=92+hash(i+314)*270;
   return {dx:cos(a)*rad,dy:sin(a)*rad*.72,w:1+hash(i+107)*2.7,
      drift:hash(i+30)*6-2,delay:8+hash(22+i)*24,life:21+hash(i+56)*36};
 });
 function fill(c,p,color){c.fillStyle=color;c.fill(p)}

 function ring(c,t,amount,flash){
   c.save();c.translate(1160,-248);c.rotate(-.64+t*.16);
   const s=.66+1.91*(1-(1-t)**3);
   c.scale(s,s*(.84+.09*t));
   c.globalAlpha=amount;
   for(let k=0;k<2;k++){
     fill(c,shell,ink);fill(c,pearl,k?jade:mint);
     fill(c,streak,flash>.4?paper:mint);
     c.rotate(PI+.08);c.scale(.89,.85);
   }
   c.restore();
 }
 function bolt(c,side,x,y,z,p,t){
   c.save();c.globalAlpha=p;c.translate(x,y);c.scale(z*side,z);
   c.transform(1,side*.04,.115*sin(t*.31+side*1.7)+side*.05,1,0,0);
   fill(c,volt,side===1?jade:gold);fill(c,vein,paper);
   c.restore();
 }
 function gust(c,side,t,amount){
   if(t<0||t>21)return;
   const u=1-(1-t/21)**2;
   c.save();c.translate(1083+side*(27+140*u),1);
   c.scale(side*(.44+1.05*u),1.18-u*.51);
   c.globalAlpha=amount*fade(21,7,t);fill(c,sweep,side===1?mint:gold);c.restore();
 }
 function plume(c,sign,t,delay,scale,amount){
   const u=(t-delay)/45;if(u<=0||u>=1)return;
   const q=1-(1-u)**2,s=scale*(.5+q*.73);
   c.save();c.translate(1079+sign*(72+(sign>0?132:168)*q),-3-(sign>0?78:45)*u*u);
   c.scale(sign*s,s*(.68+.91*u));c.rotate(-(sign>0?.21:.04)*q);
   c.globalAlpha=amount*fade(0,.13,u)*fade(1,.49,u);
   fill(c,cloud,'#183c50');fill(c,half,'#508b92');fill(c,edge,mint);
   // Um pequeno rolo se solta do volume principal.
   c.translate(62+23*q,-39-u*16);c.scale(.36,.50);
   fill(c,cloud,'#305b6a');fill(c,edge,'#8fc9ba');c.restore();
 }
 function gravel(c,t,amount){
   for(const s of shards){
     const a=t-s.delay,u=a/s.life;if(u<0||u>=1)continue;
     const x=1079+s.sign*(66+s.v*a),y=-3-4*s.h*u*(1-u);
     const z=s.r*(1-u*.41)*.11;
     c.save();c.translate(x,y);c.rotate(s.spin*a+s.h);c.scale(z,z*.85);
     c.globalAlpha=amount*fade(1,.76,u);
     fill(c,rock,'#142837');fill(c,facet,'#71a596');c.restore();
   }
 }
 // Salpicos em três planos de cor, uma só chamada de preenchimento por grupo.
 function sparks(c,t,front,amount){
   for(let k=0;k<3;k++){
     c.beginPath();
     for(let j=k;j<dust.length;j+=3){
       const p=dust[j],u=(t-p.delay)/p.life;if(u<=0||u>=1)continue;
       const s=1-(1-u)**3;
       const x=1160+p.dx*(.28+s*.72)+p.drift*u*21,y=-248+p.dy*s+u*(247*u-119);
       const near=j%4===0&&(x<932||x>1255||y< -306);
       if(y>4||near!==front)continue;
       const r=p.w*(1-u*u);
       c.moveTo(x+r,y);c.arc(x,y,r,0,2*PI);
     }
     c.globalAlpha=amount;
     c.fillStyle=k===0?gold:k===1?mint:jade;c.fill();
   }
 }
 // Reflexos alongados nos pontos de luz que ainda sobem depois da segunda onda.
 function glints(c,t,amount){
   for(let i=0;i<12;i++){
     const p=dust[17+i],u=(t-14-i*2.85)/31;
     if(u<=0||u>=1)continue;
     const pulse=sin(PI*u),z=.34+p.w*.27;
     c.save();c.translate(1103+(i%2?1:-1)*(86+55*p.w+u*36),-33-p.dy*.17-289*u);
     c.rotate(.18*(i%2?1:-1));c.scale(z*pulse,z*(1.58-u));
     c.globalAlpha=amount*pulse;fill(c,ember,i%3?mint:gold);c.restore();
   }
 }
 // Quatro brasas atrasadas acompanham a saída do rival. Ficam atrás do corpo.
 function wake(c,b,t,amount){
   if(!b||t<0||t>38)return;
   // Filetes na direção da saída. Seguem a posição real até quando o canto limita o voo.
   if(t<18){
     const u=fade(0,18,t),w=fade(0,5,t)*fade(18,6,t);
     c.save();c.translate(b.x,-b.y-103);
     c.rotate(Math.atan2(-b.y-40,max(38,b.x-1090)));
     for(let i=-1;i<=1;i++){
       const y=i*86,r=(i===0?13:8)*w;
       const length=min(90+u*390,Math.hypot(b.y+41,b.x-1100))*(i===-1?.8:1);
       c.beginPath();c.moveTo(-length,y*0.42);c.quadraticCurveTo(-length*.56,y+r,-38,y+r);
       c.lineTo(64,y);c.quadraticCurveTo(-length*.6,y-r,-length,y*.42);
       c.globalAlpha=amount*w*.83;c.fillStyle=i===1?gold:mint;c.fill();
     }
     c.restore();
   }
   const h=fade(0,4,t)*fade(38,15,t);
   for(let i=0;i<4;i++){
     const z=(.66+.39*sin(t*.15+i))*h;
     c.save();c.globalAlpha=amount*h;
     c.translate(b.x-24-i*43,-b.y-87+sin(i*7.4+t*.08)*60);
     c.scale(z,z);fill(c,ember,i%2?gold:mint);c.restore();
   }
 }
 function draw(c,m,front=false){
   const t=m.raw-216,p=V.prefs;
   if(!(t>=0&&t<89)||m.blocked||p?.effects===0||p?.effects===false||!shell)return;
   const alpha=c.globalAlpha,flash=unit(p?.flash??1),power=alpha*(.76+.24*flash);
   if(V.movimentoReduzido?.()){
     if(!front&&t<27)ring(c,.24,power*.37*fade(0,9,t)*fade(27,14,t),0);
     return;
   }
   c.save();
   if(!front){
     // A primeira explosão da R37 é a dominante. A segunda impressão
     // se abre quando a estrela central sai e o punho reaparece.
     if(t<15)ring(c,t/15,power*.43*fade(15,2,t)*flash,flash);
     if(t>=10&&t<37)ring(c,(t-10)/27,power*fade(37,15,t)*(flash+(1-flash)*fade(10,17,t)),flash);
     if(t>=6&&t<42){
       const v=fade(6,13,t)*fade(42,23,t);
       bolt(c,1,1070+1.8*t,-2-(t-6)*2.4,.86+.012*t,v*power,t);
       bolt(c,-1,1082-1.6*t,3-(t-6)*1.8,.74+.011*t,v*power*.82,t);
     }
     for(let side=-1;side<=1;side+=2){
       gust(c,side,t-(side===1?10:12),power*.84);
       plume(c,side,t,side===1?4:0,1.02,power*.82);
       plume(c,side,t,side===1?23:21,.68,power*.58);
     }
     if(t<66)gravel(c,t,power);
     if(t>=14)glints(c,t,power);
     wake(c,m.b,t-24,power);
   }
   if(t>=8)sparks(c,t,!!front,power*fade(89,59,t));
   c.restore();
 }
 V.Estouro38={draw};
})();
