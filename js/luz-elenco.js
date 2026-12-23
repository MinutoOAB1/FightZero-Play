/* Constelação · luz de contato e técnicas elementais.
   A arena entrega uma cópia da pose no espaço local. Tanto as partículas
   como os reflexos param junto com o quadro de impacto da simulação. */
(()=>{
  'use strict';
  const V=globalThis.V,{sin,cos,abs,min,max,PI}=Math,TAU=2*PI;
  const clamp=x=>min(1,max(0,x)),mix=(a,b,x)=>a+(b-a)*x;
  const fract=x=>x-Math.floor(x);
  const seed=i=>fract(sin(i*27.53+16.8)*8431.335);
  function ramp(t,a,b){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
  const pal=[null,
    ['#223c9b','#1489dd','#37e6ff','#b2fcff','#f5ffff'],
    ['#311d32','#80382a','#fd8122','#ffd054','#ffface'],
    ['#083653','#028790','#13ebbd','#a9ffac','#f4ffdb'],
    ['#2c155f','#6d32bb','#ad6eff','#e0baff','#fff4ff'],
    ['#610d58','#cc176e','#ff348e','#ffabc9','#fff5fb']
  ];
  const ids=new Set(['special','rush','skill']),custom=id=>!!pal[id]&&id!==3;
  const ataque=f=>f.state==='attack'&&ids.has(f.move?.id);
  const ativa=f=>!!pal[f.id]&&(f.state==='taunt'?f.t>4&&f.t<78:ataque(f)&&V.Poderes?.ativo!==false);
  const poder=f=>custom(f.id)&&ataque(f)&&V.Poderes?.ativo!==false;
  const evento=e=>custom(e.id)&&ids.has(e.move)&&V.Poderes?.ativo!==false;
  const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
  const fog=[],motes=[];
  let mask;
  // Arestas iluminadas a partir das diferenças entre linhas próximas.
  // O recorte final remove a cópia deslocada e deixa intacto o cenário.
  function reflexo(c,body,p,x,y,r,dx,dy,alpha){
    const m=mask||=surface(396,297);
    m.save();m.setTransform(.9,0,0,.9,180,279);
    m.globalCompositeOperation='copy';m.drawImage(body,-300,-355,600,435);
    m.globalCompositeOperation='difference';m.globalAlpha=.56;
    m.drawImage(body,-300+dx,-355+dy,600,435);
    m.globalCompositeOperation='source-over';m.globalAlpha=.15;
    m.fillStyle=p[3];m.fillRect(-200,-310,440,330);
    m.globalCompositeOperation='multiply';m.globalAlpha=1;
    const g=m.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,p[4]);g.addColorStop(.23,p[2]);g.addColorStop(.61,p[1]);g.addColorStop(1,'#000');
    m.fillStyle=g;m.fillRect(-200,-310,440,330);
    m.globalCompositeOperation='destination-out';m.globalAlpha=.64;
    m.drawImage(body,-300+dx*2,-355+dy*2,600,435);
    m.globalCompositeOperation='destination-in';m.globalAlpha=1;
    m.drawImage(body,-300,-355,600,435);m.restore();
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
    c.drawImage(m.canvas,-200,-310,440,330);c.restore();
  }
  function poly(c,col,...xy){
    c.fillStyle=col;c.beginPath();
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    c.closePath();c.fill();
  }
  function halo(c,id,x,y,w,h,alpha){
    if(alpha<.006||w<1||h<1)return;
    if(!fog[id]){
      const b=surface(128,128),g=b.createRadialGradient(64,64,0,64,64,64),p=pal[id];
      g.addColorStop(0,p[3]);g.addColorStop(.38,p[2]+'a2');
      g.addColorStop(.7,p[1]+'41');g.addColorStop(1,p[1]+'00');
      b.fillStyle=g;b.fillRect(0,0,128,128);fog[id]=b.canvas;
    }
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha);
    c.drawImage(fog[id],x-w,y-h,2*w,2*h);c.restore();
  }
  function motinha(id){
    const b=surface(64,64),p=pal[id];
    halo(b,id,32,32,31,31,.78);b.translate(32,32);
    if(id===1){
      poly(b,p[1],-8,0,1,-25,9,0,-2,24);
      poly(b,p[3],-7,0,1,-23,2,2,-2,20);poly(b,p[4],1,-23,8,0,2,3);
    }else if(id===2){
      poly(b,p[0],-16,-6,-7,-20,12,-14,16,5,2,18,-13,12);
      poly(b,p[1],-14,-5,1,-9,11,-12,14,4,0,16,-11,11);
      poly(b,p[3],-16,-6,-7,-20,12,-14,0,-4);poly(b,p[2],1,-4,12,-14,14,4,1,15);
    }else if(id===3){
      b.fillStyle=p[2];b.beginPath();b.moveTo(-5,24);b.quadraticCurveTo(-15,-4,7,-24);
      b.quadraticCurveTo(17,-3,-5,24);b.fill();poly(b,p[4],-5,24,0,-2,7,-24,4,4);
    }else if(id===4){
      poly(b,p[2],0,-30,5,-5,22,0,4,4,0,29,-5,5,-23,0,-4,-5);
      poly(b,p[4],0,-24,6,0,0,22,-6,0);
    }else{
      poly(b,p[1],-20,-7,6,-19,18,-1,-5,20);
      poly(b,p[3],-17,-6,6,-16,14,-1,-6,15);poly(b,p[4],-8,-4,4,-9,8,-1,-3,9);
    }
    return b.canvas;
  }
  function mote(c,id,x,y,a,size,alpha){
    if(alpha<=.01||size<.5)return;
    c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=clamp(alpha);
    c.drawImage(motes[id]||=motinha(id),-size,-size,2*size,2*size);c.restore();
  }
  function mao(f){return V.Constelacao?.mao?.(f)||[73,-168]}
  // A luz recebe também a cor da esteira, da onda no chão ou do vendaval.
  // O deslocamento da máscara é invertido quando a fonte está nas costas.
  function foco(f){
    const m=f.move,k=ramp(f.t-m.startup,-4,0),rush=m.id==='rush',skill=m.id==='skill';
    if(m.type==='pulse')return [mix(38,99,k),mix(-128,-27,k),235,-2,-4];
    if(f.id===3)return skill?[94,-151,233,-3,2]:rush?[100,-39,221,-3,-3]:[113,m.air?-111:-181,222,-3,2];
    if(f.id===2)return rush?[-57,-96,251,4,-1]:[mix(69,186,k),-174,235,-3,2];
    if(f.id===4)return rush?[-66,-132,232,3,0]:skill?[80,-122,198,-3,.5]:[mix(51,131,k),-170,203,-3,1];
    if(f.id===5)return [mix(48,106,k),rush?-101:skill?-151:-138,221,-3,1];
    return [mix(45,114,k),rush?-174:-135,220,-3,1];
  }
  function luzElenco(c,f,b,fx,flash,light,gpu=false){
    if(!fx||!flash||!ativa(f))return;
    const {id,t}=f,taunt=f.state==='taunt',m=f.move;
    const q=taunt?ramp(t,4,18)*(1-ramp(t,61,78)):
      ramp(t,0,m.startup)*(1-ramp(t-m.startup,m.active,m.active+10));
    if(q<=0)return;
    const [x,y,r,dx,dy]=taunt?[...mao(f),184,-2.5,1.5]:foco(f);
    const strength=q*fx*flash*(.93+.07*sin(t*.38));
    if(gpu)V.Eclipse.skin.aura(f.side,x,y,r,strength*(1-.28*clamp(light?.power||0)),pal[id][2]);
    else reflexo(c,b,pal[id],x,y,r,dx,dy,strength*(1-.28*clamp(light?.power||0)));
  }

  // Pequenas lâminas e arcos afilados complementam as quatro pinturas
  // de cada lutador. Os dois planos preservam a leitura das mãos.
  function tinta(c,id,j,x,y,w,h,a=0,q=1){
    if(q<.01||w<=1||h<=1)return false;
    const atlas=V.AstroFX;
    return !!atlas?.draw&&atlas.draw(c,id,j,x,y,w,h,a,clamp(q))!==false;
  }
  function fio(c,col,x,y,mx,my,ex,ey,w){
    const d=Math.hypot(ex-x,ey-y)||1,nx=(ey-y)*w/d,ny=(x-ex)*w/d;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx+nx,my+ny,ex,ey);
    c.quadraticCurveTo(mx-nx,my-ny,x,y);c.fillStyle=col;c.fill();
  }
  function arco(c,col,x,y,w,h,a,span,width){
    c.beginPath();
    for(let i=0;i<=24;i++){
      const q=i/24,u=a+span*q,k=width*sin(PI*q);
      c.lineTo(x+cos(u)*(w+k),y+sin(u)*(h+k));
    }
    for(let i=24;i>=0;i--){
      const u=a+span*i/24;c.lineTo(x+cos(u)*w,y+sin(u)*h);
    }
    c.closePath();c.fillStyle=col;c.fill();
  }
  // Relâmpagos persistem três quadros para que a descarga tenha direção
  // e a frequência de atualização do monitor não altere o desenho.
  function raio(c,t,x,y,ex,ey,z=1){
    const d=Math.hypot(ex-x,ey-y)||1,nx=(ey-y)/d,ny=(x-ex)/d;
    c.beginPath();c.moveTo(x,y);
    for(let i=1;i<9;i++){
      const u=i/9,n=(seed(i+Math.floor(t/3)*11)-.5)*min(29,d*.4);
      c.lineTo(mix(x,ex,u)+nx*n,mix(y,ey,u)+ny*n);
    }
    c.lineTo(ex,ey);c.lineJoin='round';
    c.lineWidth=5*z;c.strokeStyle='#ed087c9c';c.stroke();
    c.lineWidth=1.65*z;c.strokeStyle='#fff1ff';c.stroke();
  }
  function rajada(c,id,t,x,y,dx,dy,n,fx){
    const p=pal[id];
    for(let i=0;i<n*fx;i++){
      const u=fract(seed(i*5)+t*(.026+.017*seed(22+i))),w=sin(PI*u);
      const ax=x+dx*u,ay=y+dy*(seed(i+15)-.5)*(.36+u);
      const l=(6+seed(i+8)*33)*Math.sign(dx)*w;
      fio(c,i%2?p[2]+'cb':p[3],ax,ay,ax-l*.48,ay+2,ax-l,ay+2.4,1+w*1.9);
      if(i%2===0)mote(c,id,ax,ay,i+t*.13,(4+9*seed(i))*w,w);
    }
  }
  function solo(c,id,x,w,t,flash){
    const p=pal[id];
    halo(c,id,x,-6,w*1.45,29,.68*flash);
    arco(c,p[1]+'ad',x,-4,w,12,0,TAU,3);
    arco(c,p[3],x,-4,w*.87,10,t*.11,4.91,2.5);
    arco(c,p[4],x,-3,w*.64,7,PI-t*.13,4.2,1.6);
  }
  function prisma(c,x,y,w,h){
    poly(c,'#203d9e',x-w*.61,y,x-w*.24,y-h*.55,x+w*.52,y,x-w*.22,y+h*.55);
    poly(c,'#31c7ff',x-w*.56,y,x-w*.24,y-h*.5,x+w*.48,y,x-w*.26,y+.43*h);
    poly(c,'#83faff',x-w*.24,y-h*.5,x+w*.48,y,x-w*.18,y-h*.12);
    poly(c,'#fff',x-w*.43,y,x-w*.23,y-h*.14,x+w*.46,y,x-w*.1,y+h*.04);
  }
  function nyra(c,f,front,fx,flash,k,launch,age){
    const {t,move:m}=f,rush=m.id==='rush',wave=m.id==='skill',p=pal[1];
    const x=46+launch*(wave?40:70),y=-149+(wave?116:-27)*launch;
    if(!front){
      halo(c,1,x,y,117,90,.66*flash);
      if(!m.air)solo(c,1,wave?68:5,wave?127:98,t,flash);
      for(let i=0;i<7*fx;i++){
        const u=fract(i*.46+t*.027),a=TAU*i/7+.07*t;
        mote(c,1,x+cos(a)*(44+56*u),y+sin(a)*55-25*u,a,6+14*u,sin(PI*u));
      }
      return;
    }
    if(rush&&age>=-3){
      const length=52+178*ramp(age,-3,1),tail=length*.53;
      const w=length*(1+.022*cos(t*.81));
      if(!tinta(c,1,1,x+tail,y-4,w*1.26,23+w*.32,-.033))prisma(c,x+tail,y,w,34);
      fio(c,p[4],x,y+2,x+tail,y-2,x+length,y-5,2.5);
      rajada(c,1,t,x+4,y,length,68,14,fx);
    }else if(wave){
      const h=24+44*ramp(age,-9,-1);
      tinta(c,1,2,78,-h*.5,h*1.64,h,0,1-ramp(age,-1,3));
      for(let i=0;i<4;i++){
        const u=fract(t*.037+i*.25);
        mote(c,1,46+u*33+sin(PI*u)*11,-138+u*93,.5-u,7+4*u,sin(u*PI));
      }
    }else if(age<2){
      const q=1-ramp(age,-1,2),size=15+43*k;
      if(!tinta(c,1,0,x,y,size*1.41,size*1.19,-.11,q))prisma(c,x,y,size,size*.6);
    }
    if(!wave){
      arco(c,p[1],x,y,13+6*k,31+9*k,t*.26,4.6,3);
      arco(c,p[4],x,y,15+6*k,33+9*k,t*.26+.3,4,1.65);
    }
  }
  function orun(c,f,front,fx,flash,k,launch,age){
    const {t,move:m}=f,rush=m.id==='rush',wave=m.id==='skill',p=pal[2];
    const x=77+101*launch,y=-155-32*launch;
    const cx=107+20*launch,h=143+54*k+46*launch;
    if(!front){
      solo(c,2,wave?49:-8,132+34*k,t,flash);
      halo(c,2,wave?85:x,wave?-12:y,137,87,.78*flash);
      if(rush){
        // A massa de rocha passa atrás do ombro, sem cobrir o rosto.
        tinta(c,2,1,cx,-117,102+79*k,h,-.1,.43+.57*launch);
        rajada(c,2,t,59,-117,-231,173,21,fx);
        for(let i=0;i<3;i++)fio(c,i?p[2]:p[3],75,-76-43*i,-98,-49-33*i,-203,-48-41*i,6-i);
      }
      for(let i=0;i<13*fx;i++){
        const u=fract(seed(i)+t*.032),w=sin(PI*u);
        const px=(wave?42:0)+(seed(26+i)-.5)*286-(rush?u*87:0);
        mote(c,2,px,-8-w*(12+58*seed(i+71)),i+u*4,4+14*w*seed(i),w);
      }
      return;
    }
    if(wave){
      if(age<4)tinta(c,2,2,76,-34,153,78,0,.85*(1-ramp(age,0,4)));
      return;
    }
    if(rush){
      arco(c,p[2],cx,-119,80,h*.45,-1.11,2.41,5);
      arco(c,p[3],cx,-119,83,h*.45,-1.31,2.6,3);
      arco(c,p[4],cx,-119,87,h*.45,-1.21,2.39,2.3);
      for(let i=0;i<5*fx;i++){
        const a=fract(seed(i)+t*.037)*2.3-1.15;
        mote(c,2,cx+72*cos(a),-119+h*.41*sin(a),a+t*.17,6+6*seed(i+9),.78);
      }
    }else{
      const size=55+91*launch;
      if(!tinta(c,2,0,x+13*launch,y,size,size*.82,-.08,.74+.26*launch)){
        for(let i=0;i<7;i++){
          const u=TAU*i/7+.04*t;
          mote(c,2,x+13+cos(u)*size*.23,y+sin(u)*size*.19,u,16+size*.073,1);
        }
      }
      arco(c,p[2],x-15,y,21+21*launch,34+27*launch,t*.27,4.85,4.1);
      arco(c,p[4],x-15,y,24+21*launch,38+27*launch,t*.27+.06,4.03,1.9);
      if(launch>.25)rajada(c,2,t,x+42,y,-125,103,11,fx);
    }
  }
  function sael(c,f,front,fx,flash,k,launch,age){
    const {t,move:m}=f,rush=m.id==='rush',mirror=m.id==='skill',p=pal[4];
    if(!front){
      if(!m.air)solo(c,4,rush?-41:0,99+29*k,t,flash);
      halo(c,4,rush?-68:74,-123,145,131,.47*flash);
      if(rush){
        tinta(c,4,1,-68,-136,185+241*k,168,-.07);
        rajada(c,4,t,63,-125,-237,156,17,fx);
      }
      for(let i=0;i<3;i++){
        const a=t*.09+i*TAU/3;
        arco(c,p[i+1],0,-109,106,103,a,1.93,2.7);
        mote(c,4,cos(a)*106,-109+sin(a)*103,.3*sin(t*.07),11,1);
      }
      return;
    }
    if(mirror){
      const x=94,y=-127,w=35+11*k,h=87+24*k;
      if(!tinta(c,4,2,x,y,w*2.8,h*2.23,0,.85)){
        c.fillStyle='#5533a85d';c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
        arco(c,p[1],x,y,w,h,.1,TAU,10);arco(c,p[3],x,y,w,h,.1,TAU,6);
      }
      for(let i=0;i<4;i++){
        const a=i*PI/2+.061*t;
        arco(c,p[4],x,y,w+6,h+6,a,1.41,2.45);
        mote(c,4,x+cos(a)*(w+6),y+sin(a)*(h+6),.03,13,.95);
      }
      fio(c,p[3],x-w*.68,y+69,x+3,y+4,x+w*.67,y-77,2.1);
    }else if(rush){
      if(age>=-4)tinta(c,4,1,81,-166,169,82,-.16,.82*launch);
      for(let i=0;i<3;i++){
        const v=sin(t*.25+i*3.1)*28-116-i*12;
        fio(c,i?p[3]:p[1],-165,v+26,-21,v+47,54+84*launch,v-6,6-i*1.7);
      }
    }else{
      const x=64+56*launch,y=-146-35*launch;
      // O último eco só alcança a ponta do golpe na janela ativa.
      for(let i=2;i>=0;i--){
        const u=ramp(age-i*1.35,-4,1),d=17+u*91-i*14;
        if(d<11)continue;
        const h=51+u*119-i*15;
        const cx=x+d*.62-i*5;
        if(!tinta(c,4,0,cx,y+13,d*.92,h,0,1-.31*i)){
          arco(c,p[1],cx-d*.23,y+13,d*.43,h*.52,-1.35,2.71,12-i*3);
        }
        arco(c,p[3+i%2],cx-d*.23,y+13,d*.49,h*.51,-1.22,2.4,3.4-i*.61);
      }
      mote(c,4,x,y,.23,16+9*k,1);
    }
  }
  function ion(c,f,front,fx,flash,k,launch,age){
    const {t,move:m}=f,trap=m.id==='rush',dome=m.id==='skill',p=pal[5];
    const x=49+56*launch,y=-146-(dome?18:-39)*launch;
    if(!front){
      if(!m.air)solo(c,5,dome?53:0,dome?168:94,t,flash);
      halo(c,5,x,y,103,92,.48*flash);
      if(dome){
        const r=46+105*launch;
        tinta(c,5,2,65,-135,2.21*r,1.84*r,t*.018,.78);
        arco(c,p[1],65,-135,r,r*.85,.5,TAU,5);
        arco(c,p[2],65,-135,r,r*.85,3.3,TAU,3);
      }
      return;
    }
    if(dome){
      const r=41+119*launch;
      for(let i=0;i<3;i++){
        const a=-1.3+.91*i+.07*cos(t*.22+i),u=a+.82;
        const X=65+r*cos(a),Y=-135+.82*r*sin(a);
        arco(c,p[3],65,-135,r,r*.82,a,.85,4.3);
        raio(c,t+i*31,X,Y,65+r*cos(u),-135+.82*r*sin(u),.89);
        mote(c,5,X,Y,a,11,1);
      }
      if(launch>.2)raio(c,t,x,y,65+r,-134,1);
      return;
    }
    if(age<3){
      const w=24+38*k;
      tinta(c,5,trap?1:0,x,y,w,w,-.07,.9*(1-ramp(age,-1,3)));
      for(let i=0;i<3;i++){
        const a=t*.18+TAU*i/3;
        arco(c,p[4],x,y,w*.57,w*.57,a,1.4,2);
        raio(c,t+13*i,x,y,x+w*.54*cos(a),y+w*.54*sin(a),.77);
      }
    }
    if(trap&&age>=-3&&age<6){
      const u=ramp(age,-3,2);
      fio(c,p[2],x,y,x+72*u,y-73*u,m.range*u+x*(1-u),y*(1-u)-25*u,3);
      for(let i=0;i<7*fx;i++){
        const v=i/7*u;
        mote(c,5,x+(m.range-x)*v,y+v*(abs(y)-31)-43*sin(v*PI),v*PI,4+i*.9,.93);
      }
    }
  }
  const estilos=[null,nyra,orun,null,sael,ion];
  function aura(c,f,fx,front,flash){
    if(!fx||!poder(f))return false;
    const {t,move:m}=f,age=t-m.startup;
    const k=ramp(t,-1,m.startup),launch=ramp(age,-3,0);
    const power=ramp(t,-2,m.startup*.73)*(1-ramp(age,m.active-1,m.active+9));
    if(power>.001){
      c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);
      c.globalAlpha*=fx*power;
      estilos[f.id](c,f,front,fx,flash,k,launch,age);
      c.restore();
    }
    return true;
  }

  // A altura e o centro dos projéteis vêm do objeto da luta. O rastro
  // fica para trás, sem adiantar o alcance aparente do golpe.
  function projetil(c,p,fx,flash){
    if(!fx||!custom(p.id)||!ids.has(p.move?.id)||V.Poderes?.ativo===false)return false;
    const {id,r,kind,move:m}=p,col=pal[id];
    const t=(m.life||Math.ceil(m.range/m.speed))-p.life;
    c.save();c.translate(p.x,-p.y);c.scale(p.dir,1);
    if(kind==='pulse'){
      const rise=1+.09*sin(.6*t),w=3.85*r,h=2.25*r*rise;
      c.translate(0,p.y);
      c.save();c.globalAlpha*=fx;
      solo(c,id,-r*.78,w*.83,t,flash);
      halo(c,id,-r,-22,w,h,.63*flash);
      for(let i=0;i<12*fx;i++){
        const u=fract(seed(i)+t*.046),q=sin(PI*u);
        mote(c,id,-r*(.22+3.64*u),-12-(1-u)*r*(.94+1.5*seed(i+9)),i+u*4,4+q*14,q);
      }
      c.restore();
      const drawn=tinta(c,id,2,-r*.78,-h*.48,w,h);
      if(!drawn){
        for(let i=3;i>=0;i--){
          const x=-i*r*.55,s=h*(1-i*.15+.06*cos(i+t));
          poly(c,col[0],x-r*.83,0,x+r*.12,-s,x+r*.51,0);
          poly(c,col[1],x-r*.82,0,x+r*.12,-s,x,-s*.24);
          poly(c,col[2],x-r*.17,0,x+r*.12,-s,x+r*.37,0);
          poly(c,col[3],x+r*.07,-s*.93,x+r*.12,-s,x+r*.24,-s*.45);
        }
      }
      fio(c,col[3],-w,-3,-r*.62,-8,r*.78,-4,3.8);
    }else if(kind==='trap'){
      const armed=p.delay<=0&&!p.arming,q=1-clamp(p.delay/max(1,m.delay)),a=t*.11;
      c.save();c.globalAlpha*=fx;
      halo(c,5,0,3,r*2,r*1.68,flash*(armed?.73:.29));
      c.translate(0,p.y);solo(c,5,0,r*1.33,t,flash);c.restore();
      if(!tinta(c,5,1,0,-2,r*2.05,r*1.82,0,armed?1:.61)){
        poly(c,col[0],-27,-13,0,-32,27,-13,27,14,0,32,-27,14);
        arco(c,col[2],0,0,23,23,0,TAU,9);arco(c,col[3],0,0,22,22,PI,TAU,6);
      }
      if(armed){
        for(let i=0;i<3*fx;i++){
          const u=a+TAU*i/3;
          raio(c,t+22*i,r*.63*cos(u),r*.56*sin(u),r*cos(u+.72),r*.8*sin(u+.72),.85*fx);
        }
      }else arco(c,col[4],0,-1,r,r,-PI/2,TAU*q,3.6);
      // Mantém o sinal de perigo legível durante o atraso de ativação.
      poly(c,'#351336',-10,-11,0,-18,11,-11,11,10,0,16,-10,10);
      c.fillStyle=armed?'#fff':col[2];c.fillRect(-2.3,-10,4.6,12);c.fillRect(-2,5,4,4);
    }else if(kind==='shot'){
      c.save();c.globalAlpha*=fx;
      halo(c,id,-r*.63,0,3.12*r,1.81*r,.62*flash);
      rajada(c,id,t,-10,0,-4.3*r,49,13,fx);
      for(let i=0;i<2;i++){
        const y=sin(t*.35+i*PI)*r;
        fio(c,col[2],-4.06*r,y*.33,-2*r,y*1.52,0,-y*.49,7);
        fio(c,col[4],-3.79*r,y*.36,-2*r,y*1.55,0,-y*.48,2);
      }
      c.restore();
      if(id===1){
        if(!tinta(c,1,0,-r*.68,0,r*3.46,r*2.45))prisma(c,-r*.37,0,r*2.88,r*1.62);
        for(let i=0;i<3*fx;i++){
          const a=t*.26+i*TAU/3;
          mote(c,1,-r*(.9+.42*cos(a)),r*1.13*sin(a),1.24,10,.92);
        }
      }else{
        if(!tinta(c,5,0,0,0,r*2.51,r*2.51,.04*t))halo(c,5,0,0,r,r,.8);
        for(let i=0;i<3;i++){
          const u=t*.22+i*TAU/3;
          arco(c,col[i+2],0,0,r,r,u,1.83,3.1);
          if(fx>.33)raio(c,t+i*12,-r*2.62,r*sin(u)*.72,r*cos(u),r*sin(u),.63*fx);
        }
      }
    }else {c.restore();return false}
    c.restore();return true;
  }
  // A ruptura ocorre exclusivamente no contato confirmado com dano.
  function impacto(c,e,fx,front,flash){
    if(!fx||!evento(e))return false;
    if(e.type==='special')return true;
    if(!['hit','counter','punish'].includes(e.type)||!(e.damage>0))return false;
    const {id,age}=e,p=pal[id],u=clamp(age/e.life),burst=1-(1-u)**3;
    const r=37+(id===2?109:88)*burst;
    c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
    if(e.y<66){
      c.beginPath();c.rect(-305,-380,610,387+e.y);c.clip();
      c.scale(1,.76);
    }
    c.globalAlpha*=fx*(1-ramp(u,.1,1));
    if(!front){
      halo(c,id,0,0,r*1.82,r*1.31,.76*flash);
      tinta(c,id,3,0,id===4?-r*.43:0,2.51*r,2.33*r,-.19+.32*burst,.99);
    }else{
      const offset=(e.move==='rush'?1.03:e.move==='skill'?-1.27:0)+id*.41;
      for(let i=0;i<13*fx;i++){
        const a=TAU*seed(i)+offset,d=(.53+seed(36+i))*r,x=cos(a)*d,y=sin(a)*d;
        if(i%3===0&&id===5)raio(c,age+i*7,0,0,x,y,1.08);
        else if(id===4&&i%2===0)arco(c,p[3],0,0,d*.81,d*.91,a,.86,3*(1-u));
        else fio(c,p[2+i%3],x*.13,y*.13,x*.56,y*.46,x,y,(2+4*seed(i+69))*(1-u));
        mote(c,id,x,y+(id===2?48*u*u:0),a+u*4,4+9*seed(i+3),.94);
      }
      c.globalAlpha*=flash*(1-u);
      fio(c,p[4],-r,8,6,0,r,-10,8);fio(c,p[4],-4,-r*.6,0,0,5,r*.59,4);
    }
    c.restore();return true;
  }
  V.luzElenco=Object.assign(luzElenco,{ativa,poder,evento,aura,projetil,impacto});
})();
