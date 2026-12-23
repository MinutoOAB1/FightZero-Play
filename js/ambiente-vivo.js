// Cenários • recortes registrados no espaço da pintura.
// Toda a animação deriva do relógio da arena. Desenhar duas vezes não avança a cena.
(()=>{
'use strict';
const V=globalThis.V,{sin,cos,PI,min,max,abs,floor,sqrt}=Math;
const hash=i=>{const r=sin(i*47.13+9.1)*5009.12;return r-floor(r)};
const sat=x=>min(1,max(0,x));
const bank={};
function pintura(nome,w,h,fn){
  if(bank[nome])return;
  const sheet=document.createElement('canvas');
  sheet.width=w*2;sheet.height=h*2;
  const c=sheet.getContext('2d',{willReadFrequently:true});
  c.scale(2,2);fn(c);
  bank[nome]=sheet;
}
function cor(c,p,x,y,w,h){c.fillStyle=p;c.fillRect(x,y,w,h)}
function forma(c,p,path){c.fillStyle=p;c.fill(new Path2D(path))}
function linha(c,p,w,path){c.strokeStyle=p;c.lineWidth=w;c.stroke(new Path2D(path))}
function luz(c,x,y,w,h,a){
  const alpha=c.globalAlpha;c.globalAlpha=alpha*a;
  c.drawImage(bank.halo,x-w,y-h,w*2,h*2);
  c.globalAlpha=alpha;
}
function nuvem(c,x,y,w,h,a){
  const alpha=c.globalAlpha;c.globalAlpha=alpha*a;
  c.drawImage(bank.nevoa,x-w*.5,y-h*.5,w,h);
  c.globalAlpha=alpha;
}
function preparar(id){
  if(ligado())prepararR2(id);
  pintura('halo',48,48,c=>{
    const g=c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'#fff9da');g.addColorStop(.28,'#ffde8790');g.addColorStop(1,'#ff964100');
    cor(c,g,0,0,48,48);
  });
  pintura('nevoa',280,55,c=>{
    for(let i=0;i<45;i++){
      const r=11+hash(i)*34,x=40+hash(2*i)*200,y=27+11*sin(i);
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#edfbff66');g.addColorStop(1,'#bddeff00');
      c.save();c.translate(0,y*.58);c.scale(1,.42);cor(c,g,x-r,y-r,2*r,2*r);c.restore();
    }
  });
  if(id!==2)pintura('queda',6*42,5*84,c=>{
    // Um ciclo de 30 poses, 84 × 168 por célula. Velocidade crescente
    // com a altura de queda. A névoa absorve os fios no último terço.
    for(let k=0;k<30;k++){
      c.save();c.translate(k%6*42,floor(k/6)*84);
      c.beginPath();c.rect(0,0,42,84);c.clip();
      for(let i=0;i<58;i++){
        const x=hash(i)*36+3,u=(hash(i+500)+k/30*(i%7?1:2))%1;
        const y=82*u*(.42+.58*u),l=(.45+u)*(hash(i+8)*19+7);
        const d=.4+hash(i+87)*2.2,h=x+sin(5*u+i)*1.6;
        c.globalAlpha=sat(7*u)*sat(4*(1-u))*.83;
        c.fillStyle=i%5?'#f2ffff':'#3778cc';
        c.beginPath();c.moveTo(x,y-l);
        c.quadraticCurveTo(h+d,y-l*.24,h,y);c.lineTo(h-.4,y-l*.6);c.fill();
      }
      c.restore();
    }
  });
  if(id===1)for(const tipo of ['frente','vagao','cauda'])pintura(tipo,52,18,c=>{
    if(tipo==='cauda'){c.translate(52,0);c.scale(-1,1)}
    const ponta=tipo!=='vagao';
    forma(c,'#364781',ponta?'M0 2H34 Q40 2 51 13L52 15H0Z':'M0 2H51V15H0Z');
    forma(c,'#dafbff',ponta?'M0 1H33 Q40 1 47 9L51 13H0Z':'M0 1H51V13H0Z');
    cor(c,'#43509e',0,4,ponta?36:51,6);
    for(let j=0;j<6;j++){
      if(ponta&&j>=4)break;
      cor(c,j===1||j===4?'#fdbf94':'#fff4ba',1+j*8,5,6,4);
      cor(c,'#fffce8',1+j*8,5,6,1);
    }
    if(ponta)forma(c,'#4867ad','M34 4H39L47 10H37Z');
    cor(c,'#ed6ba8',0,11,ponta?45:51,1.3);
    cor(c,'#7bdbff',0,15,50,1);
    if(ponta)cor(c,tipo==='cauda'?'#ff6783':'#ffffcd',46,11,5,2);
  });
  if(id===0)pintura('barco',144,92,c=>{
    linha(c,'#552e48',1,'M12 61L91 12 127 69 M43 70V20 M72 75V4 M97 70V17 M4 56L139 68');
    for(let j=0;j<3;j++){
      c.save();c.translate([43,72,97][j],[20,4,17][j]);c.scale(1,j===1?1:.79);
      forma(c,'#6a3047','M-27 0 Q-7 12 10 22L23 57 Q7 51 -10 53 Q-10 23 -27 0');
      forma(c,'#ffb15b','M-24 3L7 23Q20 36 21 54 Q4 48 -8 51 Q-9 24 -24 3');
      forma(c,'#d35b47','M-24 3 Q4 26 3 49 L-8 51 Q-7 34 -24 3');
      linha(c,'#ffeab1',1.4,'M-24 3L8 23 M-8 51Q7 48 21 54');
      c.restore();
    }
    forma(c,'#542740','M6 56Q49 73 140 66L120 72L96 81H39Z');
    forma(c,'#b2504a','M20 63L95 77L120 72L97 80H44Z');
    linha(c,'#ffbf66',2,'M7 57Q54 74 140 66');
    for(let i=0;i<8;i++)cor(c,'#fff2b7',40+i*8,69+2.1*sin(i*.33),3,2.1);
    forma(c,'#703451','M40 80L25 89L94 81L56 85L51 91');
  });
  if(id===3)pintura('lanterna',56,62,c=>{
    luz(c,28,30,28,30,.8);
    forma(c,'#ff9a45','M21 20L36 19L34 37L24 37Z');
    forma(c,'#fff4ad','M22 20H32L31 36H24Z');
    cor(c,'#ae4338',23,36,12,2);cor(c,'#fffef5',26,32,5,4);
  });
}
function queda(c,t,x,y,w,h,inclinacao,forca){
  const k=floor((t*30+.0001)%30);
  c.save();c.translate(x,y);c.transform(w,0,inclinacao,h,0,0);
  c.globalAlpha*=forca;
  c.drawImage(bank.queda,k%6*84,floor(k/6)*168,84,168,0,0,1,1);
  c.restore();
}
const pontes=new Path2D('M603 328H940L930 423L904 435L784 402L649 389L607 396Z M1377 337H1638L1627 398L1377 393Z');
function trilho(x){
  if(x>1100)return 383+8*sin((x-1350)*.0072)-2*cos((x-1360)*.015);
  const u=(x-681)/240;
  return 382+39*u*u+4*u;
}
function trem(c,t){
  const x=562+t%18*132;
  if(x>1910||x<603||(x>1210&&x<1377))return;
  c.save();c.clip(pontes);
  const a=c.globalAlpha;
  for(let j=4;j>=0;j--){
    const p=x-51*j;
    if(p<603||p>1690||p>993&&p<1377)continue;
    const y=trilho(p),dy=y-trilho(p-51);
    c.save();c.translate(p-51,y-dy);c.transform(1,dy/51,0,1,0,0);
    c.globalAlpha=a*.78;
    c.drawImage(j?j===4?bank.cauda:bank.vagao:bank.frente,0,-15,52,18);
    if(!j)luz(c,51,-4,25,10,.93);
    c.restore();
  }
  c.restore();
}
function reflexo(c,env,cam,fx,contraste){
  if(!V.AmbienteVivo.ativo||!env||env.reduzido()||contraste)return;
  const t=env.clock/60,x=562+t%18*132;
  if(x<603||x>1900)return;
  const z=1+(cam.z-.65)*.066,dx=(1000-cam.x)*.105;
  c.save();c.globalAlpha*=fx*.19;
  c.fillStyle='#ffdeae';
  for(let j=0;j<12;j++){
    const p=x-j*20;
    if(p<605||p>1630||p>925&&p<1377)continue;
    const xx=800+dx+(p-836)*1820/1672*z;
    c.fillRect(xx+sin(t*3+j)*6,cam.y+9+41*hash(j+5),18+27*hash(j),1.7);
  }
  c.restore();
}
function jardim(c,t,vento,leve){
  trem(c,t);
  queda(c,t,285,471,57,127,47,.82);
  queda(c,t+.52,338,560,47,133,23,.73);
  queda(c,t+.13,1484,536,49,138,-33,.79);
  queda(c,t+.72,1209,457,20,114,3,.48);
  if(!leve){
    queda(c,t+.1,753,156,6,90,0,.48);
    queda(c,t+.3,1485,242,11,78,0,.46);
    queda(c,t+.63,1088,461,14,92,-5,.48);
  }
  const dx=sin(t*.54)*21+vento*36;
  nuvem(c,380+dx,668+sin(t*1.9)*7,220,96,.45);
  nuvem(c,1452+dx,646+cos(t*1.5)*6,182,72,.45);
  nuvem(c,900+dx*2,543,720,112,.35);
  if(!leve)nuvem(c,1170-dx,582,437,109,.42);
}
function cais(c,env,t,leve,s,lower,join){
  const vento=env.vento;
  // Coroa do eclipse, na faixa superior da textura que conserva a proporção.
  c.save();c.translate(0,272-join/lower);c.scale(1,s/lower);c.translate(835,143);
  c.lineCap='round';c.strokeStyle='#ffd76e';
  const a=c.globalAlpha;
  for(let j=0;j<(leve?4:7);j++){
    const angle=t*.095+j*2.39,scale=8+sin(2.7*t+j)*5+env.heat*10;
    c.save();c.rotate(angle);c.globalAlpha=a*(.47+.14*sin(t*1.4+j));
    c.lineWidth=1.6;c.beginPath();c.moveTo(96,-15);
    c.bezierCurveTo(102+scale,-3,96+scale,5,95,19);
    c.bezierCurveTo(105+scale,5,97+scale,0,96,-15);c.stroke();
    c.restore();
  }
  c.restore();
  // Costa abaixo da emenda. Navio no vão livre entre as cidades suspensas.
  queda(c,t,359,451,22,86,5,.41);
  queda(c,t+.39,1241,357,32,119,0,.44);
  const v=(t+1.85)%23;
  if(v<15){
    const x=321+64*v,y=457-8*v+16*sin(t*.78)+6*vento;
    c.save();c.globalAlpha*=.9*sat(v)*sat(15-v);
    c.translate(x,y);c.rotate(sin(t*1.24)*.044-.05+vento*.058);
    const k=.72+.13*sin(v*.22);
    c.scale(k,k);
    c.drawImage(bank.barco,-72,-44,144,92);
    for(let i=0;i<4;i++){
      const h=4*sin(i+t*3.7)+12*vento;
      c.beginPath();c.moveTo(-38,26+i*2);
      c.quadraticCurveTo(-93,24+h,-112-9*i,37+h);
      c.strokeStyle=i%2?'#ffc67e8c':'#ffdacc72';c.lineWidth=1.2;c.stroke();
    }
    luz(c,-36,28,20,10,.67+.17*sin(t*5));c.restore();
  }
  nuvem(c,651+49*sin(t*.37)+43*vento,525,348,52,.29);
  c.save();c.globalAlpha*=.5;c.fillStyle='#fff2ae';
  c.beginPath();
  for(let i=0;i<(leve?14:30);i++){
    const v=hash(i)*76;
    c.rect(804+(hash(i+86)-.5)*(220+v*2)+sin(t*1.4+i)*19,622+v+sin(i+t*2)*1.3,4+23*(1+cos(i+t*2.2)),1.4);
  }
  c.fill();c.restore();
}
function horizonte(c,env,cam,fx,contraste){
  if(!V.AmbienteVivo.ativo||!env||env.reduzido())return;
  const t=env.clock/60,night=env.id===1;
  const dx=(1000-cam.x)*(night?.105:.072),dy=(cam.y-720)*.34;
  const s=(night?1820:1736)*(1+(cam.z-.65)*.066)/1672;
  const leve=V.Eclipse?.speed?.tier>=3;
  if(!bank.nevoa||!(night?bank.frente:bank.barco))preparar(env.id);
  c.save();c.globalAlpha*=fx*(contraste?.33:1);
  if(night){
    c.translate(800-836*s+dx,310-470.5*s+dy);c.scale(s,s);
    jardim(c,t,env.vento,leve);
    if(ligado()){
      prepararR2(env.id);
      if(!contraste)relampago(c,t);
      janelas(c,1,t);vapor(c,env,t);
    }
  }else{
    const sy=-22+Math.round(dy),cut=272,join=Math.round(cut*s);
    const lower=(532+dy-sy-join)/(.657*941-cut);
    c.translate(800-836*s+dx,sy+join-lower*cut);c.scale(s,lower);
    cais(c,env,t,leve,s,lower,join);
    if(ligado()){
      prepararR2(env.id);
      janelas(c,0,t);vapor(c,env,t);gaivotas(c,env,t);
    }
  }
  c.restore();
}
function bandeira(c,x,y,w,h,t,vento){
  c.save();c.translate(x,y);
  const d=3.3*sin(t*2+x)+22*vento;
  c.transform(1,0,d/h,1,0,0);
  const p=2*sin(t*3.7+x);
  c.fillStyle='#9a2c41';c.beginPath();c.moveTo(-w,0);c.lineTo(w,0);
  c.quadraticCurveTo(w+p,.52*h,w,h+3);c.lineTo(0,h-5);
  c.lineTo(-w,h);c.quadraticCurveTo(-w+p,.51*h,-w,0);c.fill();
  c.strokeStyle='#ffd06f';c.lineWidth=1.4;c.beginPath();
  c.arc(p*.2,h*.43,w*.48,.22,PI-.22);
  c.moveTo(-w+1,2);c.lineTo(w-1,2);c.stroke();
  c.fillStyle='#ffb6604d';c.fillRect(-w,1,3,h-1);c.restore();
}
function roma(c,env,t,leve){
  const vento=env.vento;
  bandeira(c,1491,348,7,45,t,vento);
  bandeira(c,1578,330,8,52,t,vento);
  bandeira(c,1831,288,11,61,t,vento);
  // Procissão ao longo do perfil inclinado do aqueduto.
  const fase=t%29,frente=1100+fase*22;
  if(fase<21){
    c.save();c.globalAlpha*=.74;
    for(let i=0;i<15;i++){
      const x=frente-8*i;
      if(x<1119||x>1402)continue;
      const y=482-(x-1100)*.187,d=sin(9.3*t+i)*1.7;
      c.fillStyle='#734457';
      c.beginPath();c.arc(x,y-9+d*.3,1.85,0,2*PI);
      c.rect(x-1.7,y-8,3.5,5);c.fill();
      c.beginPath();c.moveTo(x-d,y);c.lineTo(x,y-5);c.lineTo(x+d,y);
      c.strokeStyle='#613f51';c.lineWidth=1;c.stroke();
      if(i%6===0){
        cor(c,'#713f4e',x+2,y-29,1.5,29);
        bandeira(c,x+2,y-29,4,15,t,vento*.32-.21);
      }
    }
    c.restore();
  }
  if(!leve)nuvem(c,940+60*sin(t*.27)+56*vento,446,606,75,.24);
  // Sombras de andorinhas atravessam o recorte livre acima do Coliseu.
  c.save();c.fillStyle='#693e4d';c.globalAlpha*=.71;c.beginPath();
  for(let i=0;i<7;i++){
    const x=1750-(t*82+i*32+399)%1870,y=266+41*sin(t*.43+i*2.3)+i*6-37*abs(vento);
    const r=6+hash(i)*7,flap=sin(9*t+i)*r*.74;
    c.moveTo(x-r,y+flap);c.quadraticCurveTo(x-r*.4,y-4,x,y-2);
    c.quadraticCurveTo(x+r*.55,y-5,x+r,y+flap);
    c.quadraticCurveTo(x,y+1,x,y+3);c.lineTo(x-r,y+flap);
  }
  c.fill();c.restore();
}
function santuario(c,env,t,leve){
  const vento=env.vento;
  queda(c,t,218,493,58,150,20,.67);
  nuvem(c,1010+35*sin(t*.47)+vento*32,512,620,100,.36);
  nuvem(c,663+47*sin(t*.36)+vento*43,462,370,74,.28);
  // Pequenas luzes de papel sobem do terraço à esquerda da torre.
  for(let i=0;i<(leve?5:8);i++){
    const p=(t*.058+hash(i))%1;
    const x=1358-i*13-p*(195+hash(i+5)*246)+16*sin(t*.9+4*i)+vento*29;
    const y=391-410*p+6*sin(t*1.2+i);
    const s=.41+.29*hash(i+19);
    c.save();c.globalAlpha*=sat(12*p)*sat((1-p)*6);
    c.translate(x,y);c.rotate(.12*sin(i+t*1.8)+vento*.26);
    c.drawImage(bank.lanterna,-28*s,-30*s,56*s,62*s);c.restore();
  }
  const u=(t%19-3.8)*1.2;
  if(u>0&&u<1){
    const x=1289-403*u,y=56+176*u;
    c.save();c.globalAlpha*=sat((1-u)*3)*sat(u*5);
    const r=c.createLinearGradient(x,y,x+163,y-71);
    r.addColorStop(0,'#f3fff8');r.addColorStop(1,'#8cf9ff00');
    c.fillStyle=r;c.beginPath();c.moveTo(x-2,y+2);c.lineTo(x+163,y-71);
    c.lineTo(x,y-1);c.fill();luz(c,x,y,12,9,.86);c.restore();
  }
}
function montanha(c,env,sx,sy,w,h,top,z,fx,contraste){
  if(!V.AmbienteVivo.ativo)return;
  if(!bank.nevoa||env.snow&&!bank.lanterna)preparar(env.id);
  c.save();
  // A balaustrada já faz parte da placa estática. Respeitar o topo dos postes.
  c.beginPath();c.rect(0,0,1600,top-(env.snow?119:92)*(.6+.28*z));c.clip();
  c.translate(sx,sy);c.scale(w/(env.snow?1922:1923),h/818);
  c.globalAlpha*=fx*(contraste?.32:1);
  (env.snow?santuario:roma)(c,env,env.clock/60,V.Eclipse?.speed?.tier>=3);
  if(ligado()){
    prepararR2(env.id);
    const t=env.clock/60;
    janelas(c,env.id,t);
    if(env.snow){aurora(c,env,t);vapor(c,env,t)}
    else bandeiras(c,env,t);
  }
  c.restore();
}
// Frente 7. A arte modular fica na memória e só a matriz muda na luta.
const ligado=()=>!!V.recursos?.cenario;
const ativo=(env,fx)=>fx&&env&&V.AmbienteVivo.ativo&&ligado()&&!env.reduzido();
const leve=()=>V.Eclipse?.speed?.tier>=3;
function prepararR2(id){
  if(bank['ativa'+id])return;
  bank['ativa'+id]=true;
  if(id===1){
    pintura('relampago',294,234,c=>{
      const luz=c.createRadialGradient(132,96,1,132,96,144);
      luz.addColorStop(0,'#b9d8ffba');luz.addColorStop(1,'#5382ea00');
      cor(c,luz,0,0,294,234);
      const r='M83 6L114 40L108 42 149 72 123 78 158 120 147 120 191 181 186 162 208 184';
      linha(c,'#acbaff66',6,r);linha(c,'#f2ffff',2.2,r);
      linha(c,'#c7dfffcc',1.4,'M149 72L199 88 202 98 256 116 M123 78L106 97 78 109 64 128 17 151 M158 120L192 127 209 142');
    });
    pintura('sakura',279,144,c=>{
      forma(c,'#272041','M0 20 Q60 24 122 61 L198 59 L112 68 Q53 37 0 46Z');
      linha(c,'#4e2548',5,'M42 35Q93 39 132 19 M94 54Q161 121 257 106 M148 65L200 37');
      linha(c,'#d0699b',1.3,'M7 25Q68 26 123 62 L174 61 M157 95L206 103');
      for(let i=0;i<78;i++){
        const j=i%6,x=[38,82,119,159,192,234][j]+(hash(i)-.5)*60;
        const y=[56,48,27,81,48,104][j]+(hash(53+i)-.5)*39;
        c.save();c.translate(x,y);c.rotate(i);
        const s=.38+hash(i+21)*.81;c.scale(s,s);
        c.fillStyle=['#9d477d','#d9669c','#ff95b9','#f8bcd2','#d778ae'][i%5];
        c.beginPath();
        for(let a=0;a<5;a++){
          c.rotate(1.25664);c.moveTo(0,0);c.bezierCurveTo(4,-5,6,-11,0,-10);c.bezierCurveTo(-5,-12,-5,-4,0,0);
        }
        c.fill();cor(c,'#ffe3be',-1,-1,2,2);c.restore();
      }
    });
  }
  if(id===3){
    pintura('aurora',448,120,c=>{
      const g=c.createLinearGradient(0,0,0,119);
      g.addColorStop(0,'#5ecdf600');g.addColorStop(.62,'#24efd894');g.addColorStop(1,'#8dffe300');
      for(let j=0;j<149;j++){
        c.globalAlpha=(.36+.64*hash(j))*sin(j*PI/149);
        const v=12*sin(j*.077)+7*cos(j*.141);
        cor(c,g,j*3,0,3,76+v+hash(j)*6);
      }
    });
    pintura('pinho',207,121,c=>{
      linha(c,'#161c43',8,'M0 6Q81 51 197 62 M66 39L127 88');
      for(let i=0;i<57;i++){
        const x=5+hash(i)*177,y=12+.24*x+sin(i)*15+(i%3?0:30);
        c.save();c.translate(x,y);c.rotate(.19+.22*sin(i));
        forma(c,'#203667','M-24 0Q-12 -15 10 -8L23 5 9 1 15 8 -11 2 -17 6Z');
        forma(c,'#a2c7ed','M-23 -1Q-8 -16 10 -10L19 -1 12 -3 5 -1 -4 -3Z');
        linha(c,'#e4f6ff',1.5,'M-16 -6Q-2 -14 11 -9');c.restore();
      }
    });
  }
  if(id===2)pintura('cipreste',32,114,c=>{
    forma(c,'#364346','M16 0Q38 77 22 109H8Q-4 83 16 0');
    for(let i=0;i<52;i++){
      const y=7+hash(i)*96,w=2+sin(y*.023)*10,x=15+(hash(i+15)-.5)*w;
      c.fillStyle=['#375444','#60613d','#946d34','#4e5237'][i%4];
      c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.63,y+7);c.lineTo(x-w*.9,y+4);c.fill();
    }
  });
  if(id===0)pintura('gaivota',33,13,c=>{
    forma(c,'#642b49','M0 0Q10 1 16 8Q25 0 33 1 Q19 8 16 13Q10 6 0 0');
    linha(c,'#ffe3ba',1.4,'M1 0Q11 1 16 8Q25 1 32 1');
  });
}
const acesas=[
  [[377,431],[454,403],[1078,398],[1181,349],[1258,338],[1321,338]],
  [[420,312],[444,353],[479,321],[1045,222],[1077,229],[1177,308],[1305,372],[1284,379],[1071,408]],
  [[213,300],[262,288],[329,291],[277,381],[335,379],[400,379],[514,401],[798,498],[1560,432]],
  [[1343,375],[1431,368],[1491,358],[1472,306],[1490,260],[1488,202],[1115,446],[679,504]]
];
function janelas(c,id,t){
  const lamps=acesas[id];
  c.save();const a=c.globalAlpha;
  for(let j=0;j<lamps.length;j++){
    const [x,y]=lamps[j],f=sat(.48+sin(t*(.53+.04*j)+j*17)*.56);
    if(f<.07)continue;
    c.globalAlpha=a*f;
    luz(c,x,y,26,22,.85);
    c.fillStyle=id===1?'#fff0c3':'#ffe8a0';
    c.beginPath();
    for(let n=-1;n<=1;n++)c.rect(x+n*6-1.5,y-4,3,7);
    c.fill();
  }
  c.restore();
}
function relampago(c,t){
  if(V.prefs.contrast||!(V.prefs.flash>0))return;
  const v=(t%17-1.82)/1.42;
  if(v<=0||v>=1)return;
  // Uma descarga distante, sem alternância nem clarão de tela.
  c.save();c.globalAlpha*=.77*V.prefs.flash*sin(PI*v)**2;
  c.drawImage(bank.relampago,637,138,290,222);
  c.restore();
}
function chuva(c,cam,t,proxima,vento){
  const n=proxima?(leve()?12:25):(leve()?20:48);
  const z=proxima?1.5:.25;
  const dx=(1000-cam.x)*(proxima?1.12:.19)+vento*(proxima?32:9);
  c.beginPath();
  for(let j=0;j<n;j++){
    const x=(hash(j+10)*1800+dx+1820*2-t*151*z%1820)%1820-110;
    if(x<-10||x>1650)continue;
    const y=(hash(j+42)*1070+t*(637+hash(j+37)*200)*z)%1070-104;
    if(proxima&&x>235&&x<1365&&y>260&&y<753)continue;
    c.moveTo(x,y);c.lineTo(x-(4-vento*10)*z,y+29*z);
  }
  c.lineWidth=proxima?1.65:.85;c.strokeStyle=proxima?'#b1e0ff65':'#d9e7ff72';c.stroke();
}
function impactoLocal(env,x){
  let q=0;
  for(const b of env.blasts){
    const d=abs(x-b.x),u=(b.age-d/96)/17;
    if(u<=0||u>=1)continue;
    q=max(q,b.force*sat(1-d/1300)*sin(u*PI));
  }
  return q;
}
const quedasR2=[
  [[365,450,18,94,4],[1244,355,25,119,0]],
  [[293,471,41,123,47],[1459,540,64,125,-31],[1211,456,15,111,4]],
  [],[[218,492,57,143,12]]
];
function vapor(c,env,t){
  const h=env.id===3?1922:1672;
  for(const [x,y,w,alt,desvio] of quedasR2[env.id]){
    const lado=x<h*.5?1:-1;
    const q=impactoLocal(env,2000*x/h);
    if(q<.015)continue;
    const des=desvio+q*lado*32;
    queda(c,t*1.6+.15,x,y,w,alt,des,q);
    const fim=x+w/2+des;
    nuvem(c,fim,y+alt-10-q*36,97+q*190,70+q*78,.83*q);
    c.save();c.globalAlpha*=q*.85;c.fillStyle='#e5fcff';
    c.beginPath();
    for(let j=0;j<12;j++){
      const u=(t*1.8+hash(j))%1;
      c.rect(fim+(hash(j+3)-.5)*u*165,y+alt-55*sin(PI*u)*q-14,2.4,3.3);
    }
    c.fill();c.restore();
  }
}
function gaivotas(c,env,t){
  const dx=(t*66+110)%1530;
  c.save();c.globalAlpha*=sat(dx/100)*sat((1530-dx)/100);
  for(let j=0;j<(leve()?4:7);j++){
    const x=150+dx-j*26,y=555+hash(j)*43+sin(t*1.7+j)*17-72*abs(env.vento);
    const w=15+hash(j+8)*13,h=w*.46*sin(t*7+j);
    c.save();c.translate(x,y);c.scale(1,h<0?-1:1);c.drawImage(bank.gaivota,0,0,w,abs(h)+.8);c.restore();
  }
  c.restore();
}
function bandeiras(c,env,t){
  for(const x of [222,280,339,453,517,569,613]){
    const y=x<400?238-(x-220)*.077:285+(x-453)*.22,d=6*sin(2.9*t+x)+25*env.vento;
    const scale=x<400?1:.95-(x-453)*.0017;
    c.save();c.translate(x,y);c.transform(scale,0,d/85,scale,0,0);
    forma(c,'#96243f','M-12 0H12V54L0 67 -12 54Z');
    linha(c,'#fbd087',1.9,'M-10 2V54L0 65 10 54V2M-15 1H15');
    forma(c,'#ffd387','M0 18L6 32 0 46 -6 32Z');
    cor(c,'#7a193d77',-8,3,4,46);c.restore();
  }
  for(let j=0;j<6;j++){
    const x=1446+j*33;
    c.save();c.translate(x,475-j*11);c.rotate(.044*sin(t*2+j)+.17*env.vento);
    c.drawImage(bank.cipreste,-12,-95,24,95);c.restore();
  }
}
function aurora(c,env,t){
  c.save();
  c.translate(822+sin(.46*t)*72,193+cos(t*.73)*24);c.rotate(-.23);
  c.globalAlpha*=.82;
  c.drawImage(bank.aurora,0,-118,585,153);
  c.globalAlpha*=.64;c.drawImage(bank.aurora,210+63*cos(t*.34),-95,410,145);
  c.restore();
}
function frente(c,env,cam,fx,contraste){
  if(!ativo(env,fx)||env.id===2||env.id===4)return;
  prepararR2(env.id);
  const id=env.id,t=env.clock/60;
  c.save();c.globalAlpha*=fx*(contraste?.33:.94);
  if(id===1)chuva(c,cam,t,true,env.vento);
  if(id===3||id===1)ramos(c,env,cam,t);
  c.restore();
}
function ramos(c,env,cam,t){
  const neve=env.id===3,k=sqrt(cam.z),img=neve?bank.pinho:bank.sakura;
  const w=(neve?198:246)*(.84+.15*k);
  for(let j=0;j<2;j++){
    const s=j?-1:1;
    const q=impactoLocal(env,j?1680:320);
    const dx=max(-36,min(36,(1000-cam.x)*.37));
    c.save();c.translate(j*1600-s*45+dx,167+39*j+30*(1-k)+(cam.y-722)*.22);
    c.scale(s,1);c.rotate(.11+.046*sin(t*1.6+j)+.025*sin(t*3.5)+s*.18*env.vento-q*.16);
    c.drawImage(img,0,-29,w,w*.55);c.restore();
  }
}
function reagir(c,env,cam,fontes,fx,flash,contraste){
  if(!ativo(env,fx))return;
  const t=env.clock/60;
  c.save();c.globalAlpha*=fx*(contraste?.28:1);
  if(env.id===1)chuva(c,cam,t,false,env.vento);
  if(env.id===0||env.id===1)ondas(c,env,cam,flash);
  if(fontes.length)residuos(c,env,cam,fontes,t,flash);
  c.restore();
}
function ondas(c,env,cam,flash){
  const a=c.globalAlpha;
  for(const b of env.blasts){
    if(b.force<.39)continue;
    const x=800+(b.x-cam.x)*cam.z;
    const u=b.age/24;
    c.strokeStyle=b.color;c.lineWidth=1.7;c.beginPath();
    for(let j=0;j<3;j++){
      const r=(15+217*u)*(1-.28*j)*b.force;
      c.moveTo(x+r,cam.y+18);c.ellipse(x,cam.y+18,r,r*.19,0,0,2*PI);
    }
    c.globalAlpha=a*(1-u)*.62*flash;c.stroke();
  }
  c.globalAlpha=a;
}
function residuos(c,env,cam,fontes,t,flash){
  const a=c.globalAlpha;
  for(let j=0;j<min(2,fontes.length);j++){
    const l=fontes[j];
    if(!l.col||l.power<.19)continue;
    const x=800+(l.x-cam.x)*cam.z;
    if(x<-200||x>1800)continue;
    c.globalAlpha=a*sat(l.power)*(.21+.57*flash);
    c.fillStyle=l.col;c.beginPath();
    const neve=env.snow,poeira=env.id===2;
    for(let i=0;i<16;i++){
      const u=(hash(i)+t*(1.12+hash(i+13)))%1;
      const px=x+(hash(i+111)-.5)*u*295;
      const y=cam.y-4-u*(neve?119:poeira?76:34)+hash(i+39)*17;
      const r=(1-u)*2+.71;
      if(neve||poeira)c.rect(px,y,r,r);
      else c.rect(px,y,r*.76,r*2.6);
    }
    c.fill();
    if(neve||poeira)nuvem(c,x,cam.y-21,202,63,.39);
  }
  c.globalAlpha=a;
}
V.AmbienteVivo={ativo:true,preparar,horizonte,montanha,reflexo,reagir,frente};
})();
