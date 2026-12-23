/* A luta usa um plano 2D. A projeção em profundidade só afeta
   o cenário e os efeitos decorativos, sem alterar as caixas de colisão. */
(() => {
  'use strict';
  const V = globalThis.V ||= {};
  const {sin, cos, min, max, sqrt, abs, floor, PI} = Math;
  const WIDTH = 1600, HEIGHT = 900, TAU = PI * 2;
  const clamp = (n, lo = 0, hi = 1) => max(lo, min(hi, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const mod = (n, d) => (n % d + d) % d;
  const sample = n => mod(sin(n * 154.32 + 0.117) * 48566.12, 1);
  // As partículas do cenário usam as mesmas sementes a cada quadro.
  const seeds = Float64Array.from({length:1152},(_,i)=>sample(i));
  const noise = n => Number.isInteger(n) && n>=0 && n<seeds.length ? seeds[n] : sample(n);
  const palette = ['#ff5034','#52e6ff','#ffb83c','#5affb0','#bd8bff','#ff5898'];
  const tint = id => V.roster?.[id]?.color || palette[id] || '#ffba48';
  const accent = ['#ffcf4a','#c1ffff','#ffe7a4','#b9fff0','#ffe1ff','#ffcdff'];
  const outline = '#090c22';
  const stages = [
    { rim:'#ffc78c', line:'#ff8751', lamp:'#fff1bf', dark:'#161933', panel:'#2a3051',
      top:'#836172', mid:'#444766', edge:'#161e3c', shine:'#ffa768', ink:'#12182e' },
    { rim:'#7de9ff', line:'#ff519f', lamp:'#ffcffb', dark:'#0f0f2e', panel:'#222653',
      top:'#605696', mid:'#323965', edge:'#101237', shine:'#fc60ca', ink:'#0e1130' }
  ];
  function poly(c, color, ...pts) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i=2; i<pts.length; i+=2) c.lineTo(pts[i],pts[i+1]);
    c.closePath(); c.fillStyle = color; c.fill();
  }
  function line(c, color, width, ...pts) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i=2; i<pts.length; i+=2) c.lineTo(pts[i],pts[i+1]);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function rect(c,color,x,y,w,h) {
    c.fillStyle = color; c.fillRect(x,y,w,h);
  }
  function oval(c, color, x, y, a, b, stroke = 0) {
    c.beginPath(); c.ellipse(x,y,a,b,0,0,TAU);
    if (stroke) { c.lineWidth = stroke; c.strokeStyle = color; c.stroke(); }
    else { c.fillStyle = color; c.fill(); }
  }
  function fade(c,y0,y1,...colors) {
    const g = c.createLinearGradient(0,y0,0,y1);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  const glows=new WeakMap();
  function glow(c, color, x, y, w, h = w) {
    c.save(); c.translate(x,y); c.scale(w,h);
    let cache=glows.get(c);
    if(!cache)glows.set(c,cache=new Map());
    let g=cache.get(color);
    if(!g){
      g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
      if(cache.size>=64)cache.clear();
      cache.set(color,g);
    }
    rect(c,g,-1,-1,2,2); c.restore();
  }
  // Projeção perspectiva com a mesma linha de horizonte do piso. A origem
  // de profundidade é o plano de combate, +Z aponta para a câmera.
  function projection(cam) {
    const k=sqrt(cam.z), d=1170/k, h=270/k;
    return (x,y,z,out=[])=>{
      const s=d/(d-z);
      out[0]=cam.x+(x-cam.x)*s;out[1]=(h-y)*s-h;out[2]=s;
      return out;
    };
  }
  const facets=[
    [0,2,3],[0,3,4],[0,4,5],[0,5,2],
    [1,3,2],[1,4,3],[1,5,4],[1,2,5]
  ];
  // Cristais e detritos usam a mesma malha. Só os seis vértices do
  // desenho em curso precisam ser mantidos em memória.
  const points=Array.from({length:6},()=>({x:0,y:0,z:0,px:0,py:0}));
  const projected=[0,0,0],ringA=[0,0,0],ringB=[0,0,0];
  function crystal(c,project,x,y,z,r,h,yaw,pitch,roll,colors,edge=0) {
    // Octaedro irregular. Rotação local em três eixos precede a projeção.
    const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch),cc=cos(roll),sc=sin(roll);
    for(let i=0;i<6;i++){
      const u=i===2?r:i===4?-r:0, v=i===0?h:i===1?-h:0, w=i===3?r:i===5?-r:0;
      const xa=u*ca+w*sa, za=-u*sa+w*ca;
      const yb=v*cb-za*sb, zb=v*sb+za*cb;
      const xc=xa*cc-yb*sc, yc=xa*sc+yb*cc;
      project(x+xc,y+yc,z+zb,projected);
      const p=points[i];
      p.x=xc;p.y=yc;p.z=zb;p.px=projected[0];p.py=projected[1];
    }
    for(const [i,j,k] of facets) {
      const a=points[i], b=points[j], d=points[k];
      if((b.px-a.px)*(d.py-a.py)-(b.py-a.py)*(d.px-a.px)>=0)continue;
      const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z;
      const vx=d.x-a.x,vy=d.y-a.y,vz=d.z-a.z;
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const light=(-0.56*nx+0.72*ny+0.4*nz)/Math.hypot(nx,ny,nz);
      const color=colors[light>0.67?3:light>0.2?2:light>-0.18?1:0];
      poly(c,color,a.px,a.py,b.px,b.py,d.px,d.py);
      c.strokeStyle=edge?outline:color; c.lineWidth=edge||0.55; c.stroke();
    }
  }
  const orbit=new Float64Array(36*5);
  function temples(c,cam,stage,time,fx) {
    const project=projection(cam), night=stage===1;
    const hue=night?'#7ff8ff':'#ffa752', tone=night?'#ff62d7':'#ff6943';
    const metal=night?['#1a183e','#463568','#83569b','#ffe5ff']:
      ['#241835','#613244','#ce6544','#ffcd72'];
    const gem=night?['#732782','#dc36a6','#ff84dd','#fff2ff']:
      ['#b8291c','#ff6123','#ffc45f','#fffbd1'];
    c.save(); c.translate(800,cam.y); c.scale(cam.z,cam.z); c.translate(-cam.x,0);
    for (const side of [-1,1]) {
      const x=1000+side*704, z=-603, y=94+sin(time*1.25+side*1.2)*9*fx;
      const [cx,cy,size]=project(x,y,z);
      if(abs(cx-cam.x)*cam.z>935) continue;
      const phase=time*0.64*fx*side;
      c.save(); c.globalAlpha*=0.94;
      glow(c,tone+'50',cx,cy,112*size,142*size);
      line(c,hue+'aa',2,cx,cy,cx,project(x,-10,z)[1]);
      const point=(t,out)=>{
        const ct=cos(t),st=sin(t);
        project(x+ct*59,y+st*9+side*ct*16,z+st*59,out);
      };
      const ring=(front)=>{
        // Arestas do mesmo material compartilham um único traçado.
        let count=0;
        c.beginPath();
        for(let i=0;i<36;i++) {
          const a=TAU*i/36+phase*.6;
          if((sin(a)>0)!==front||i%9===8)continue;
          point(a,ringA);point(a+.165,ringB);
          c.moveTo(ringA[0],ringA[1]);c.lineTo(ringB[0],ringB[1]);
          orbit[count++]=ringA[0];orbit[count++]=ringA[1];
          orbit[count++]=ringB[0];orbit[count++]=ringB[1];orbit[count++]=i%9<3?1:0;
        }
        c.strokeStyle=outline;c.lineWidth=3.3;c.stroke();
        c.lineWidth=1.7;
        for(let band=0;band<2;band++){
          c.beginPath();
          for(let k=0;k<count;k+=5)if(orbit[k+4]===band){
            c.moveTo(orbit[k],orbit[k+1]);c.lineTo(orbit[k+2],orbit[k+3]);
          }
          c.strokeStyle=band?tone:hue;c.stroke();
        }
      };
      ring(false);
      crystal(c,project,x,y,z,26,68,phase,0,0,metal,1.1);
      for(const sign of [-1,1]) {
        crystal(c,project,x,y+sign*81,z,8,15,-phase,0,0,gem);
      }
      for(let i=0;i<4;i++) {
        const angle=phase+TAU*(i+0.5)/4;
        if(sin(angle)<-0.05) continue;
        crystal(c,project,x+cos(angle)*23,y,z+sin(angle)*23,6,36,phase,0,0,gem);
      }
      ring(true);
      glow(c,hue+'7a',cx,cy,53*size,9*size);
      c.restore();
    }
    c.restore();
  }
  const P=V.Poderes;
  const impacts=new Set(['hit','counter','punish']);
  const blocks=new Set(['perfect','block','parry']);
  const finishers=new Set(['super','link','team']);
  const dramatic=e=>finishers.has(e.type)||e.type==='ko';
  const explosive=e=>e.type==='ko'||finishers.has(e.move)||e.type==='counter'||e.type==='punish'||e.damage>100;
  function debris(pool,event,seed,ground=false) {
    const n=ground?9:explosive(event)?12:5;
    const col=tint(event.id), hi=accent[event.id];
    const colors=ground?['#100f25','#232647','#545370',col]:
      ['#281b3e',col,hi,'#fffde7'];
    for(let i=0;i<n;i++) {
      const j=seed*37+i;
      const radius=ground?3+noise(j+37)*6:1.7+noise(j+37)*3.4;
      const angle=TAU*i/n+noise(j+92)*0.36;
      const speed=(ground?4:7)+noise(j+65)*6;
      pool.push({
        x:event.x+(noise(j)*2-1)*16,y:ground?radius:event.y,z:(noise(j+10)*2-1)*18,
        vx:speed*cos(angle)+(ground?0:event.dir*3),vy:ground?4+noise(j+45)*11:-4+noise(j+50)*16,
        vz:speed*sin(angle),r:radius,h:radius*(ground?1.1:2.6),spin:noise(j+109)*0.38+0.1,
        pitch:angle,yaw:i*0.69,roll:i*0.85,seed:j,colors,age:0,life:ground?48:26,ground
      });
    }
    if(pool.length>44)pool.splice(0,pool.length-44);
  }
  function integrate(p) {
    // Integração balística no mesmo passo da luta. Fracione o instante do
    // choque com o chão para evitar que detritos atravessem a plataforma.
    const g=V.rules.gravity, y=p.y+p.vy-g*0.5;
    if(y<p.r) {
      const t=clamp((p.vy+sqrt(p.vy*p.vy+2*g*max(0,p.y-p.r)))/g);
      const left=1-t;
      const rebound=max(0,(g*t-p.vy)*0.38);
      p.y=max(p.r,p.r+rebound*left-0.5*g*left*left);
      p.vy=p.y>p.r?rebound-g*left:0;
      p.x+=p.vx*(t+left*0.63);p.z+=p.vz*(t+left*0.63);
      p.vx*=0.63;p.vz*=0.63;p.spin*=0.58;
    } else {
      p.x+=p.vx;p.z+=p.vz;p.y=y;p.vy-=g;
    }
    p.pitch+=p.spin*0.42;p.yaw+=p.spin*0.72;p.roll+=p.spin;
    return ++p.age<p.life;
  }
  function fragments(c,project,pool,fx,front) {
    for (const p of pool) {
      if((p.z>0)!==front || !fx) continue;
      const [x,y,s]=project(p.x,p.y,p.z,projected);
      const a=clamp((p.life-p.age)/11)*fx;
      c.save(); c.globalAlpha*=a;
      if(p.ground) {
        const [bx,by]=project(p.x,0,p.z,projected);
        oval(c,'#07071a81',bx,by,p.r*s*1.25,p.r*s*0.37);
      } else {
        const [bx,by]=project(p.x-p.vx*1.8,p.y-p.vy*1.8,p.z-p.vz*1.8,projected);
        poly(c,p.colors[1]+'aa',x-s*2.5,y-1,bx,by,x+s*2.5,y+1);
      }
      crystal(c,project,p.x,p.y,p.z,p.r,p.h,p.yaw,p.pitch,p.roll,p.colors,p.ground?0.8:0);
      c.restore();
    }
  }
  function fracture(c,project,e,fx) {
    const spread=clamp((e.age+1)/7), col=tint(e.id);
    const intensity=1-clamp(e.age/e.life);
    const [cx,cy]=project(e.x,0,0);
    c.save(); c.globalAlpha*=fx*clamp(intensity*2);
    glow(c,col+'63',cx,cy,167*spread,24);
    for(let i=0;i<11;i++) {
      const n=e.seed+i, a=i*TAU/11+noise(n)*0.26;
      const r=(70+noise(n+31)*99)*spread;
      const pt=(q,w)=>project(e.x+cos(a)*r*q+sin(a)*w,0,sin(a)*r*q-cos(a)*w);
      let prev=pt(0,0);
      for(let j=1;j<=5;j++) {
        const p=pt(j/5,(noise(n*8+j)-0.5)*24);
        line(c,'#101026',6.4-j,...prev.slice(0,2),...p.slice(0,2));
        line(c,j<4?col:'#a6b1cdad',max(0.6,3-j*0.57),prev[0],prev[1]+1,p[0],p[1]+1);
        if(j===2||j===3) {
          const tip=pt(j/5+0.18,j===2?-26:31);
          line(c,'#12152ea5',1.5,p[0],p[1],tip[0],tip[1]);
        }
        prev=p;
      }
    }
    c.restore();
  }
  function scenery(c, stage, img, cam, highContrast) {
    const night = stage === 1;
    const dx = (1000 - cam.x) * (night ? 0.105 : 0.072);
    const dy = (cam.y - 720) * 0.34;
    const z = 1 + (cam.z - 0.65) * 0.066;
    const top = cam.y - 76 * sqrt(cam.z);
    if (img?.complete && img.naturalWidth) {
      const scale = (night ? 1820 : 1736) / img.naturalWidth * z;
      const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
      if (night) c.drawImage(img, 800 - w/2 + dx, 310 - h*0.50 + dy, w, h);
      else {
        // A faixa do eclipse conserva a proporção circular, com o horizonte
        // recuado para que o mar continue visível nas aproximações.
        const sx = 800 - w/2 + dx, sy = -22 + Math.round(dy);
        const cut = floor(img.naturalHeight*0.29);
        const horizon = 532 + dy - sy;
        const join = Math.round(cut*scale);
        const lower = (horizon-join)/(0.657*img.naturalHeight-cut);
        c.drawImage(img,0,0,img.naturalWidth,cut,sx,sy,w,join);
        c.drawImage(img,0,cut,img.naturalWidth,img.naturalHeight-cut,
          sx,sy+join,w,(img.naturalHeight-cut)*lower);
      }
    } else {
      rect(c,night ? fade(c,0,top,'#0b163b','#534982','#ef7391','#1a2b54')
                   : fade(c,0,top,'#282d65','#e87a61','#ffdf98','#45517a'),0,0,WIDTH,HEIGHT);
    }
    rect(c,fade(c,0,top,'#07092364','#100e2700','#12133100','#12133122','#05082470'),0,0,WIDTH,top);
    if (highContrast) rect(c,'#09082562',0,0,WIDTH,top);
  }
  const rails=[];
  function railing(stage,p,span){
    if(rails[stage])return rails[stage];
    const c=surface((span+48)*2,176);
    c.scale(2,2);c.translate(24,76);
    c.beginPath();c.moveTo(0,-40);
    c.quadraticCurveTo(span/2,13,span,-40);
    c.lineWidth=2.8;c.strokeStyle=p.dark;c.stroke();
    c.beginPath();c.moveTo(0,-30);
    c.quadraticCurveTo(span/2,39,span,-30);
    c.lineWidth=1.7;c.stroke();
    poly(c,p.dark,-20,5,-10,-23,-10,-57,2,-62,12,-57,12,-13,22,4);
    rect(c,p.panel,-7,-54,13,29);rect(c,p.line,-7,-54,13,6);rect(c,p.lamp,-6,-53,11,2);
    line(c,p.rim,1,-10,-57,2,-62,12,-57);
    glow(c,p.line+'80',0,-51,22,13);
    return rails[stage]=c.canvas;
  }
  function backdrop(c,stage,cam,time,fx) {
    const p=stages[stage], night=stage===1;
    const top=cam.y-76*sqrt(cam.z),dx=(1000-cam.x)*(night?0.105:0.072);
    if (fx > 0) {
      // Feixes de névoa, cinzas ou chuva em uma camada intermediária.
      c.save(); c.globalAlpha *= fx;
      if (night) {
        // Cada gota conserva inclinação e largura individuais.
        c.fillStyle='#afdbff5c';c.beginPath();
        const gotas=V.Eclipse?.speed?.tier>=3?82:125;
        for(let i=0;i<gotas;i++) {
          const z=.3+noise(20+i)*.7;
          const x=mod(noise(i)*1750+dx*1.5-time*120*z,1750)-50;
          const y=mod(noise(1024+i)*800+time*800*z,800)-100;
          if(x< -8||x>WIDTH+8||y< -32)continue;
          const dx2=.59352*z,dy2=.08793*z,x2=x-4*z,y2=y+27*z;
          c.moveTo(x-dx2,y-dy2);c.lineTo(x+dx2,y+dy2);
          c.lineTo(x2+dx2,y2+dy2);c.lineTo(x2-dx2,y2-dy2);c.closePath();
        }
        c.fill();
      } else {
        const sun = 800 + dx;
        for(let i=0;i<4;i++) {
          const x = sun - 700 + 390*i + sin(time*0.29+i)*16;
          poly(c,'#ffd5a60d',x,0,x+110,0,x+480,top,x+220,top);
        }
      }
      c.restore();
    }
    temples(c,cam,stage,time,fx);
    // Fundo da plataforma e cabos em paralaxe.
    const k = sqrt(cam.z);
    c.save(); c.translate(800,top); c.scale(k,k);
    const span = night ? 460 : 380;
    const start = mod((1000-cam.x) * 0.47 * k,span);
    for (let j=-5;j<=4;j++) {
      const x = j*span + start;
      if((x+span)*k < -820 || (x-30)*k > 820)continue;
      c.drawImage(railing(stage,p,span),x-24,-76,span+48,88);
    }
    rect(c,p.dark,-1200,-7,2400,10); rect(c,p.rim,-1200,-7,2400,2);
    c.restore();
  }
  function marker(c, x, y, z, dir, p) {
    c.save(); c.translate(x,y); c.scale(z * dir,z);
    poly(c,p.ink,-64,8,-52,-60,-46,-63,-46,-127,-33,-151,-17,-151,0,-139,0,-34,14,-28,23,7);
    poly(c,p.panel,-46,-62,-46,-126,-32,-148,-20,-148,-4,-137,-4,-51,-15,-35,-33,-35);
    poly(c,p.top,-45,-124,-31,-146,-21,-146,-10,-139,-26,-139);
    poly(c,p.ink,-35,-114,-27,-130,-15,-130,-15,-58,-30,-44,-35,-44);
    poly(c,p.line,-31,-111,-24,-124,-20,-124,-20,-62,-31,-52);
    rect(c,p.lamp,-24,-118,2,56);
    line(c,p.rim,2,0,-136,0,-34,14,-28);
    for(let i=0;i<4;i++) poly(c,p.mid,-48+i*11,-24,-40+i*11,-24,-50+i*11,-2,-58+i*11,-2);
    glow(c,p.line+'66',-24,-94,24,95);
    c.restore();
  }
  // Uma placa de 300 unidades repetida na perspectiva do chão. A escala e
  // a cisalha abaixo reproduzem X(x,y) inclusive nos extremos da câmera.
  const piso=new Map();
  function painel(p){
    if(piso.has(p))return piso.get(p);
    const c=surface(1600,960);
    c.scale(2,2);c.translate(400,80);
    const bloco=(color,x1,x2,a,b)=>{
      const s=1+a/270,t=1+b/270,u=x1-150,v=x2-150;
      poly(c,color,u*s,a,v*s,a,v*t,b,u*t,b);
    };
    bloco('#d8f2ff22',-1,2,-76,396);
    bloco('#080e26ba',-4,-1,-76,396);
    bloco('#080d2725',8,11,-76,396);
    bloco('#121b394d',15,41,-76,-44);
    bloco('#f0dff521',23,28,-76,-44);
    bloco(p.ink,60,246,-64,-59);
    bloco(p.line,66,241,-63,-61);
    bloco(p.lamp,75,232,-62,-61);
    for(let j=0;j<6;j++)bloco('#0a102877',30+j*8,34+j*8,60,76);
    bloco('#f6effb33',218,260,63,64.5);
    bloco(p.panel,4,296,107,396);
    bloco(p.ink,40,260,117,396);
    bloco(p.line,20,130,94,96.5);
    bloco(p.lamp,23,120,94,95);
    bloco(p.ink,154,284,88,104);
    for(let j=0;j<9;j++){
      const x=11+j*13,a=1+90/270,b=1+102/270;
      poly(c,p.mid,x*a,90,(x+6)*a,90,x*b,102,(x-6)*b,102);
    }
    // O encaixe de 87 a 106 cobre as juntas da placa superior.
    c.clearRect(-400,87,800,1);
    piso.set(p,c.canvas);
    return c.canvas;
  }
  function ladrilho(c,tex,z,offset,y,h){
    c.save();c.transform(z,0,offset/270,1,offset,0);
    // O vértice mais distante está a 154 unidades do eixo antes da
    // projeção. Descartar só as margens transparentes, com folga para AA.
    const r=min(400,Math.ceil(154*(1+(y+h)/270))+4);
    c.drawImage(tex,(400-r)*2,(y+80)*2,4*r,h*2,-r,y,2*r,h);
    c.restore();
  }
  function deck(c, stage, cam) {
    const p = stages[stage], night = stage===1;
    const k = sqrt(cam.z);
    const top = -76, end = (HEIGHT - cam.y + 15)/k;
    c.save(); c.translate(800,cam.y); c.scale(1,k);
    // Faixas de piso com um único ponto de fuga, fixas no espaço da arena.
    const X = (x,y) => (x-cam.x)*cam.z*(1+y/270);
    // O limite mais próximo do ponto de fuga contém a projeção mais
    // estreita. Mantemos folga além das duas bordas do enquadramento.
    const outside=(x1,x2,y)=>X(x1,y)>820 || X(x2,y)< -820;
    const quad = (fill, x1,x2,a,b) => {
      if(outside(min(x1,x2),max(x1,x2),min(a,b)))return;
      poly(c,fill,X(x1,a),a,X(x2,a),a,X(x2,b),b,X(x1,b),b);
    };
    rect(c,fade(c,top,end,p.top,p.mid,p.edge,p.ink),-810,top,1620,end-top);
    const dx = (1000-cam.x)*0.2;
    if (night) {
      glow(c,'#fa58c455',dx-400,-50,403,154);
      glow(c,'#35e7ff55',dx+395,-46,278,155);
      glow(c,'#9768ef56',dx+33,-70,330,150);
    } else glow(c,'#ff975465',dx,-42,524,138);
    const step = 300;
    const first = floor((cam.x - 1260/cam.z - 1000)/step);
    const last = first + Math.ceil(2520/cam.z/step) + 1;
    const tex=painel(p),below=min(end,396);
    for(let i=first;i<=last;i++){
      const x=i*step+1000;
      if(outside(x-4,x+step,top))continue;
      if(i%2)quad('#181c381d',x,x+step,top,end);
      ladrilho(c,tex,cam.z,X(x+150,0),top,87-top);
      for (const h of [-29,42]) {
        oval(c,'#09122bb0',X(x+14,h),h,3*cam.z,1.2);
        oval(c,'#e8f2ff33',X(x+14,h),h+1.5,3*cam.z,0.7);
      }
    }
    for(const y of [-69,-44,-42,52,82,150]) {
      rect(c,'#0c11328c',-810,y,1620,y<0?1.4:3);
      rect(c,'#e5e5ff32',-810,y-1.2,1620,1.2);
    }
    // Peitoris e marcação dos limites jogáveis.
    for (const [edge,dir] of [[0,1],[2000,-1]]) {
      const x = edge-dir*82;
      quad(p.line+'ae',x,x+dir*6,top,end);
      quad('#fff3dd62',x+dir*9,x+dir*11,top,end);
      for(let i=0;i<20;i++) {
        const y = -74+i*15;
        if(outside(x-27,x+27,y))continue;
        poly(c,p.line+'74',X(x-dir*4,y),y, X(x-dir*27,y+5),y+5,
          X(x-dir*27,y+11),y+11,X(x-dir*4,y+6),y+6);
      }
    }
    rect(c,p.ink,-810,87,1620,19);
    rect(c,p.mid,-810,88,1620,4);
    rect(c,p.edge,-810,99,1620,5);
    if(below>87)for(let i=first;i<=last;i++){
      const x=i*step+1000;
      if(!outside(x-4,x+step,87))ladrilho(c,tex,cam.z,X(x+150,0),87,below-87);
    }
    rect(c,fade(c,80,end,'#03071c00','#02051add'),-810,80,1620,end-80);
    c.restore();
    for (const [edge,dir] of [[0,1],[2000,-1]]) {
      const x = 800 + X(edge-dir*112,-64);
      if(x>-120 && x<1720) marker(c,x,cam.y-70*k,k,dir,p);
    }
  }
  const faixasReflexo=[[0,-70],[390,-420,0]].map((centros,noite)=>
    centros.map((centro,faixa)=>{
      const linhas=[];
      for(let i=faixa;i<86;i+=centros.length){
        const w=4+noise(90+i)*80;
        linhas.push({i,w,x:centro+(noise(11+i)-.5)*(noite?350:510)-w*.5,
          y:-68+noise(200+i)**1.7*125,h:.6+noise(600+i)*1.5});
      }
      return linhas;
    }));
  function ripples(c,stage,cam,time,fx) {
    if(!fx)return;
    const night=stage===1,dx=(1000-cam.x)*0.2;
    const leve=V.Eclipse?.speed?.tier>=3;
    const flareColor=night?['#6cfbff2d','#f18cff3d','#a4b5ff38']:['#ffdfa62d','#ffac8c2a'];
    c.save();c.translate(800,cam.y);c.scale(1,sqrt(cam.z));c.globalAlpha*=fx;
    for(const [bank,linhas] of faixasReflexo[+night].entries()){
      c.fillStyle=flareColor[bank];
      for(const l of linhas){
        if(leve&&l.i>=55)break;
        c.fillRect(dx+l.x,l.y+sin(l.i+time*2)*1.8,l.w,l.h);
      }
    }
    if(night)for(let i=0;i<(leve?11:19);i++) {
      const cycle=mod(time*1.5+noise(i),1);
      c.save();c.globalAlpha*=(1-cycle)*0.4;
      oval(c,'#abe0ff',noise(i+21)*1600-800,-60+noise(98+i)*208,cycle*27,cycle*5,1.4);
      c.restore();
    }
    c.restore();
  }
  // Reutiliza só a parte imóvel do cenário em enquadramentos estáveis.
  // Quando a câmera se move, volta a desenhar diretamente na tela.
  class WorldLayer {
    present(c,arena,cam,fx,time,contrast,fight,sol){
      // Em carga alta o fundo pode ficar por mais um passo quando o
      // enquadramento está parado. O piso deve continuar preso aos pés.
      const seal=fight.superFreeze?.prominence?fight.superFreeze:arena.fundo30;
      // A foto não contém lutadores, faíscas ou HUD. Uma nova projeção
      // ou mudança de contraste invalida a foto no mesmo passo.
      if(seal&&seal.age>=12&&!sol&&!fight.inspector){
        const w=c.canvas.width,h=c.canvas.height,s=this.snapshot;
        if(!s||s.seal!==seal||s.w!==w||s.h!==h||s.contrast!==contrast||s.fx!==fx||s.x!==cam.x||s.y!==cam.y||s.z!==cam.z){
          const b=s&&s.w===w&&s.h===h?s.b:surface(w,h);
          b.setTransform(w/1600,0,0,h/900,0,0);b.clearRect(0,0,1600,900);
          this.draw(b,arena,cam,fx,time,contrast);
          this.snapshot={seal,b,w,h,x:cam.x,y:cam.y,z:cam.z,contrast,fx};
        }
        c.drawImage(this.snapshot.b.canvas,0,0,1600,900);return;
      }
      // A superfície pertence ao palco. Liberar o selo evita reter
      // o lutador e impede que uma nova pausa herde o quadro anterior.
      if(this.snapshot)this.snapshot.seal=null;
      const last=this.prevView;
      this.prevView={x:cam.x,y:cam.y,z:cam.z};
      const delta=time-this.previousTime;
      this.previousTime=time;
      const stable=q=>q&&Math.abs(q.x-cam.x)*cam.z<.45&&Math.abs(q.y-cam.y)<.45&&Math.abs(q.z-cam.z)<.00055;
      if(!V.recursos?.otimizar||V.Eclipse?.speed.tier<3||delta>1.9/60||!stable(last)||sol||!fx||
        fight.inspector||fight.superFreeze||fight.grip||fight.stop||arena.ambiente?.reduzido()){
        this.valid=false;
        return this.draw(c,arena,cam,fx,time,contrast);
      }
      const w=c.canvas.width,h=c.canvas.height;
      if(this.low?.canvas.width!==w||this.low.canvas.height!==h){
        this.low=surface(w,h);this.low.setTransform(w/1600,0,0,h/900,0,0);this.valid=false;
      }
      if(!this.valid||!stable(this.painted)||this.fx!==fx||this.contrast!==contrast||
          time<this.lastTime||time-this.lastTime>1.9/60){
        this.low.clearRect(0,0,1600,900);
        this.draw(this.low,arena,cam,fx,time,contrast);
        this.lastTime=time;this.valid=true;this.painted=this.prevView;this.fx=fx;this.contrast=contrast;
      }
      c.drawImage(this.low.canvas,0,0,1600,900);
    }
    draw(c,arena,cam,fx,time,contrast) {
      const {stage,bg}=arena;
      if(arena.ambiente?.draw(c,cam,fx,time,contrast))return;
      const key=[Math.round(cam.x*4),Math.round(cam.y*4),Math.round(cam.z*2000),
        contrast,bg?.naturalWidth].join(',');
      // Não reconstruir céu e piso durante desacelerações curtas de câmera.
      this.still=key===this.previous?(this.still||0)+1:1;
      const cached=(arena.prepararPalco||key===this.ready||this.still>=(stage===1?4:2))&&c!==this.low;
      if(cached) {
        if(key!==this.ready) {
          this.sky||=surface(1600,720);
          this.floor||=surface(1600,540);
          scenery(this.sky,stage,bg,cam,contrast);
          this.floor.clearRect(0,0,1600,540);
          this.floor.save();this.floor.translate(0,-360);
          deck(this.floor,stage,cam);
          this.floor.restore();
          this.ready=key;
        }
        c.drawImage(this.sky.canvas,0,0);
      } else scenery(c,stage,bg,cam,contrast);
      // O recorte móvel pertence ao horizonte, entre a pintura e as grades.
      if(bg?.naturalWidth&&fx)V.AmbienteVivo?.horizonte(c,arena.ambiente,cam,fx,contrast);
      backdrop(c,stage,cam,time,fx);
      if(cached)c.drawImage(this.floor.canvas,0,360);
      else deck(c,stage,cam);
      this.previous=key;
      ripples(c,stage,cam,time,fx);
      if(stage===1&&fx)V.AmbienteVivo?.reflexo(c,arena.ambiente,cam,fx,contrast);
      arena.ambiente?.props(c,cam,fx,time,contrast);
    }
  }
  // Pétalas e brasas conservam a rotação e a oscilação a cada passo.
  // Somente o desenho interno é compartilhado pelas partículas.
  const flecks=[];
  function fleck(id){
    if(flecks[id])return flecks[id];
    const c=surface(64,48);
    c.translate(32,24);c.scale(4,4);
    if(id){
      c.beginPath();c.moveTo(-6,1);
      c.bezierCurveTo(-4,-4,4,-6,8,-2);
      c.bezierCurveTo(6,0,1,5,-6,1);
      c.fillStyle=id===1?'#ff88bf':'#ffc2e9';c.fill();
      line(c,'#ffe4f5',1.2,-5,0,0,-1,6,-2);
    }else{
      poly(c,'#ff9e41',-6,0,0,-1,4,-1,2,2,-2,1);
      poly(c,'#fff3a5',-1,0,3,-.6,2,1.5,0,1);
    }
    return flecks[id]=c.canvas;
  }
  function drift(c,stage,cam,time,fx,front) {
    if (!fx) return;
    const night=stage===1;
    const count = floor((front ? 13 : 45)*fx);
    c.save();
    for(let i=0;i<count;i++) {
      const n = front ? i+60 : i;
      const z = (front ? 1.3 : 0.48) + noise(n+195)*0.56;
      const t = time*(0.5+noise(n)*0.8);
      const x = mod(noise(n+89)*1840 + 58*t*z + sin(t+n)*47 - cam.x*(front ? 1.2 : 0.28),1840)-120;
      const y = front ? 785 + sin(n*43+t*0.8)*145 : mod(n*517+ (night ? 78 : -47)*t*z +27*cos(n+t),760)-38;
      if(x< -28||x>WIDTH+28||y< -28||y>HEIGHT+28)continue;
      c.save(); c.translate(x,y); c.scale(z,z); c.rotate(n+t*(night ? 1.7 : -0.5));
      c.globalAlpha *= front ? 0.59 : 0.72;
      if(night)c.scale(1,.26+abs(sin(t+n))*.74);
      c.drawImage(fleck(night?(i%3?1:2):0),-8,-6,16,12);
      c.restore();
    }
    c.restore();
  }
  // Oclusão de contato. A mancha de apoio permanece no piso durante o salto.
  let contactMap;
  function shadow(c,f,light,fx,flash) {
    if(!contactMap){
      const b=surface(384,64);
      const ink=b.createRadialGradient(192,32,0,192,32,191);
      ink.addColorStop(0,'#09091bf5');ink.addColorStop(.42,'#0d0b21b5');
      ink.addColorStop(.79,'#100c241e');ink.addColorStop(1,'#100c2400');
      b.save();b.translate(0,26.65);b.scale(1,1/6);b.fillStyle=ink;b.fillRect(0,-160,384,384);b.restore();
      contactMap=b.canvas;
    }
    const air=clamp(f.y/310),ground=clamp(1-f.y/42);
    const size=(f.id===2?156:126)*(1-.23*air);
    const w=clamp((light?.power||0)*fx*flash);
    const offset=light?clamp((f.x-light.x)/180,-1,1)*w:0;
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*(.76-.49*air);
    c.drawImage(contactMap,f.x-size+offset*20,-15,size*2,34+air*9);
    if(ground){
      c.globalAlpha=alpha*ground*.86;
      const foot=f.id===2?63:49;
      c.drawImage(contactMap,f.x-foot-52,-5,104,13);
      c.drawImage(contactMap,f.x+foot-52,-5,104,13);
    }
    c.globalAlpha=alpha;
  }
  // Chamas, cristal, basalto, correntes de ar, ecos e circuitos.
  function shard(c,id,x,y,a,r,col,light) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(r,r);
    switch(id) {
      case 0:
        poly(c,col,-2,0,-0.6,-0.2,-1.2,-0.5,0.6,-0.3,1,0,0.5,0.44,-1,0.65,-0.5,0.24);
        poly(c,light,-0.8,0,0.4,-0.14,1,0,0.45,0.32);
        break;
      case 1:
        poly(c,col,-1.6,0,0,-0.52,2.1,0,0,0.51);
        poly(c,light,-1.5,0,0,-0.36,2,0);
        poly(c,'#ffffff',0,-0.36,0.44,0,1.7,0);
        break;
      case 2:
        poly(c,outline,-0.94,-0.22,-0.63,-0.8,0.22,-0.84,0.83,-0.34,0.66,0.63,-0.54,0.74);
        poly(c,'#8c4733',-0.65,-0.09,0,-0.54,0.62,-0.27,0.4,0.45,-0.42,0.56);
        poly(c,col,-0.95,-0.21,-0.63,-0.8,0.22,-0.84,0.83,-0.36,-0.2,-0.41);
        break;
      case 3:
        c.beginPath(); c.moveTo(-2,0); c.quadraticCurveTo(0,-0.25,1.4,-0.75);
        c.quadraticCurveTo(0,0.95,-2,0); c.fillStyle=light; c.fill();
        break;
      case 4:
        poly(c,col,-1.8,0,-0.27,-0.24,0,-1.4,0.26,-0.24,1.8,0,0.26,0.24,0,1.4,-0.27,0.24);
        oval(c,light,0,0,0.36,0.36);
        break;
      default:
        rect(c,col,-0.6,-0.6,1.2,1.2);
        rect(c,light,-0.27,-0.27,0.54,0.54);
    }
    c.restore();
  }
  function hex(c,r,color,width,angle=0) {
    c.beginPath();
    for(let i=0;i<6;i++) {
      const a = angle + TAU*i/6;
      c.lineTo(cos(a)*r,sin(a)*r);
    }
    c.closePath();
    if(width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(); }
    else { c.fillStyle=color; c.fill(); }
  }
  function projectile(c,p,time,fx) {
    const col = p.color||tint(p.id), hi = accent[p.id]||'#ffffff';
    const r = p.r || 31;
    c.save(); c.translate(p.x,-p.y); c.scale(p.dir||1,1);
    if(p.kind==='trap') {
      const armed = !(p.delay>0||p.arming);
      const rot = time*(armed ? 2.8 : 1.2);
      glow(c,col+(armed?'96':'51'),0,0,1.55*r);
      oval(c,col,0,p.y-2,r+9,9,3);
      oval(c,hi,0,p.y-2,r,6,1.5);
      hex(c,r,col+'27');
      hex(c,r,armed ? hi : col,3,rot);
      hex(c,r*0.74,col,2,-rot);
      hex(c,r*0.4,outline,0);
      hex(c,r*0.34,col,3);
      for(let i=0;i<6;i++) {
        const a = i*TAU/6+rot;
        rect(c,'#fffbd7',cos(a)*r-2,sin(a)*r-2,4,4);
      }
      rect(c,armed?'#ffffff':col,-2,-9,4,12);
      rect(c,hi,-2,6,4,4);
    } else if (p.kind==='pulse') {
      const rock = p.id===2;
      const angle=time*26;
      glow(c,col+'99',-r,0,2.3*r,1.5*r);
      oval(c,col+'cb',-r,p.y-3,2*r,7);
      for(let i=3;i>=0;i--) {
        const x = -r*i*0.49;
        const size = r*(1.2-i*0.21+0.1*sin(angle+i));
        const dx = rock ? 0.13*size : 0.42*size;
        poly(c,rock?'#773331':col,x-size*0.69,p.y, x-size*0.31,-size*0.43, x+dx,-size, x+size*0.57,p.y);
        poly(c,hi,x+size*0.42,p.y,x+dx,-size,x+size*0.82,p.y);
        poly(c,col,x-size*0.63,p.y,x+dx,-size,x-size*0.11,-size*0.16);
      }
      for(let i=0;i<7*fx;i++) {
        const t=mod(time*2 + noise(12+i),1);
        shard(c,p.id,-r*t*3.3,-(1-t)*r*(1+noise(i)),i+angle*0.3,(1-t)*9+2,col,hi);
      }
    } else {
      const t=time*6;
      glow(c,col+'a5',-r*0.5,0,3*r,1.8*r);
      for (let i=0;i<6;i++) {
        const y = (i-2.5)*r*0.33;
        const length = r*(2.3+sin(t+i)*0.88);
        poly(c,i%2?col+'af':hi+'92',-length,y+2,0,y-5,0,y+4);
      }
      if(p.id===1) {
        for(let i=0;i<4;i++) {
          const y = sin(t+i*PI/2)*r*0.65;
          shard(c,1,-r*0.7,y,0,r*0.49,col,hi);
        }
        shard(c,1,-r*0.52,0,0,r*0.81,col,'#fff');
      } else {
        hex(c,r,col+'aa',0,t); hex(c,r,col,4,t);
        hex(c,r*0.8,hi,2,-t); hex(c,r*0.55,'#fff',0,t);
        for(let i=0;i<3;i++) {
          const a=t+i*TAU/3;
          shard(c,5,cos(a)*r,sin(a)*r,a,6,col,hi);
        }
      }
      oval(c,'#ffffffdb',-r*0.12,0,r*1.13,3);
    }
    c.restore();
  }
  // Silhueta curva com pontas finas. Os limites são obtidos dos dados do golpe.
  function sweep(c,col,x,y,reach,up,down,thickness) {
    c.beginPath();
    c.moveTo(x,y+up);
    c.bezierCurveTo(x+reach*1.28,y+up*0.76, x+reach*1.36,y+down*0.44, x+reach*0.26,y+down);
    c.bezierCurveTo(x+reach*1.36-thickness,y+down*0.19, x+reach*1.28-thickness,y+up*0.61,x,y+up);
    c.fillStyle=col; c.fill();
  }
  // Pincel curvo de duas pontas. A mesma forma desenha a coroa de fogo
  // e linhas de corrente com inclinação e profundidade diferentes.
  function crescent(c,r,w,ang,color) {
    c.save();c.rotate(ang);c.beginPath();
    c.moveTo(-.75*r,-.66*r);
    c.bezierCurveTo(.04*r,-1.53*r,1.45*r,-.63*r,.85*r,.55*r);
    c.bezierCurveTo(1.45*r-w*1.5,-.63*r,.04*r,-1.53*r+w*1.35,-.75*r,-.66*r);
    c.fillStyle=color;c.fill();c.restore();
  }
  const featured=id=>id===0||id===3;
  const unconfirmed=f=>featured(f.id)&&f.move?.id==='super'&&!f.landed;
  // Altura do punho de Kairo e da ponta do pé de Lume nos desenhos HD.
  const contactHeight=id=>id===3?193:174;
  // A abertura se contrai nas mãos. A onda de choque expandida fica
  // sempre atrás dos dois corpos, inclusive durante a pausa do impacto.
  function outbreak(c,f,time,fx,flash,t,y,range) {
    const sun=f.id===0,load=clamp(f.t/f.move.startup);
    const age=clamp((t+1)/(f.move.active+5)),burst=1-(1-age)**3;
    const launch=clamp((t+2)/4), spin=time*(sun?2.1:-4.6);
    const r=48+load*65+burst*(sun?97:79);
    const x=V.Cartum?.emissao?.local(f)?.x??mix(6,min(154,range*.66),launch);
    c.save();c.translate(x,y);
    c.globalAlpha*=fx*(.34+load*.66)*(.57+.31*flash);
    if(sun) {
      const a=spin+burst*.85;
      glow(c,'#ff4412cf',0,0,r*1.5);
      glow(c,'#ffb31abe',0,0,r*.85);
      for(let i=0;i<18;i++) {
        const q=noise(i+1),ang=i*TAU/18+a*.4;
        const d=(.63+.16*sin(i+time*9))*r, h=r*(.12+q*.46)*(.62+launch*.62);
        c.save();c.rotate(ang);
        ribbon(c,d*.55,0,d+h*.15,-18,d+h,8,10+q*24,'#ff4217b8');
        ribbon(c,d*.69,0,d+h*.26,-15,d+h*.87,5,4+q*12,'#ffb229e6');
        if(i%3===0)poly(c,'#fff3a1',d*.6,-4,d+1.3*h,0,d*.76,4);
        c.restore();
      }
      for(let i=0;i<3;i++) {
        const ang=a+TAU*i/3;
        crescent(c,r*.88,r*.17,ang,'#ff5916fc');
        crescent(c,r*.83,r*.09,ang-.12,'#ffb127');
        crescent(c,r*.82,r*.035,ang-.19,'#fff6ab');
        crescent(c,r*1.04,2.5,ang-.54,'#ffce68d4');
      }
      if(launch) {
        c.globalAlpha*=launch;
        const size=44+burst*91;
        glow(c,'#ffed76f2',0,0,size);
        oval(c,'#fff6b6',0,0,size*.49,size*.49);
        poly(c,'#fff9d4',-size*2,0,0,-5,size*2.1,0,0,7);
      }
    } else {
      glow(c,'#45ffb894',0,0,r*1.3,r*1.06);
      c.rotate(-.34);c.scale(1.25,.86);
      for(let i=0;i<3;i++) {
        const a=spin+TAU*i/3-burst*.9;
        crescent(c,r,27,a,'#0abcd08e');
        crescent(c,r*.98,14,a-.23,'#40ffb6');
        crescent(c,r*.97,5,a-.28,'#e2ffda');
        crescent(c,r*1.08,2,a+.14,'#bfffc7');
      }
      for(let i=0;i<12*fx;i++) {
        const a=i*2.4+spin,d=r*(.76+noise(i+28)*.51);
        shard(c,3,cos(a)*d,sin(a)*d,a-PI/2,4+noise(i)*11,'',i%3?'#9bff84':'#ebfffa');
      }
    }
    c.restore();
  }
  function finisher(c,f,y,reach,time,fx,ratio) {
    const id=f.id, col=tint(id), hi=accent[id];
    c.save(); c.translate(0,y);
    glow(c,col+'85',35+reach/2,0,reach*0.67,119);
    if(id===0) {
      // A combustão começa no punho, deixando a cabeça e o tronco à vista.
      const start=V.Cartum?.emissao?.local(f)?.x??110,tip=reach+27,span=tip-start;
      const wave=sin(time*29)*7;
      glow(c,'#ff5818cc',start+span*.6,0,span*.84,77);
      for(const dir of [-1,1]) {
        c.save(); c.scale(1,dir);
        const h=(49+wave*dir)*(1+.4*sin(ratio*PI));
        c.translate(start,0);
        c.beginPath();c.moveTo(-7,1);
        c.quadraticCurveTo(37,h*.55,-19,h);
        c.lineTo(52,h*.54);c.lineTo(25,h*1.13);
        c.bezierCurveTo(span*.78,h*.29,span*.87,h*.83,span+6,-2);
        c.lineTo(4,-4);c.closePath();
        c.fillStyle='#f4311ad8';c.fill();
        ribbon(c,9,29,span*.64,h*.59,span,0,31,'#ff9524');
        poly(c,'#ffb21b',7,0,23,39,69,22,57,35,span+2,-2);
        ribbon(c,25,6,span*.64,h*.35,span+7,-2,18,'#fff19c');
        ribbon(c,-17,h*.55,span*.49,h*1.54,span+17,8,4,'#ffbc36');
        ribbon(c,12,0,span*.52,h*.23,span+11,0,8,'#fffaf1');
        c.restore();
      }
    } else if(id===1) {
      for(let i=-2;i<=2;i++) {
        const r=reach*(1-0.16*abs(i));
        const yy=i*37;
        poly(c,col+'bb',54,0,r*0.4,yy-16,r+30,yy*0.74,r*0.56,yy+17);
        poly(c,hi,58,0,r*0.42,yy-10,r+25,yy*0.74,r*0.41,yy+6);
        poly(c,'#ffffff',r*0.42,yy-10,r+20,yy*0.74,r*0.42,yy-4);
      }
    } else if(id===2) {
      const base=-y;
      for(let i=0;i<5;i++) {
        const x=67+(reach-76)*i/4, h=(128+i*22)*clamp(ratio*2+0.6-i*0.16);
        poly(c,'#692633d2',x-35,base,x-16,base-h+45,x+46,base-h,x+28,base-28,x+32,base);
        poly(c,'#ce6925df',x-35,base,x-16,base-h+45,x+46,base-h,x+4,base-h*0.48);
        poly(c,col,x-35,base,x+46,base-h,x+25,base-h*0.41);
        poly(c,hi,x-15,base,x+46,base-h,x+2,base);
      }
      oval(c,hi,reach*0.57,base-4,reach*0.59,9,3);
    } else if(id===3) {
      // Dois filetes helicoidais se cruzam adiante dos braços de Lume.
      const head=reach+16;
      for(const d of [-1,1]) {
        const h=d*(102+19*cos(time*17+d)),b=sin(time*14)*16;
        ribbon(c,43,-h*.63,head*.8,h*1.28,head,b,20,'#08caaa9c');
        ribbon(c,48,-h*.67,head*.8,h*1.3,head,b,11,'#55ffad');
        ribbon(c,55,-h*.69,head*.8,h*1.36,head,b,4,'#f6ffdf');
        ribbon(c,82,-h*.92,head*.8,h*1.48,head+19,b-h*.37,2.4,'#a3ffd5');
      }
      c.save();c.translate(head-40,0);c.rotate(.28);c.scale(.52,1);
      crescent(c,104,16,1.18,'#65ffb0');
      crescent(c,108,5,1.05,'#ecffcb');
      c.restore();
    } else if(id===4) {
      for(let i=0;i<5;i++) {
        const q=mod(i/5+time*0.73,1);
        const x=66+q*(reach-60), r=47+55*q;
        c.save(); c.translate(x,0); c.rotate(0.23);
        oval(c,col+'56',0,0,r*0.3,r);
        oval(c,col,0,0,r*0.3,r,8);
        oval(c,hi,0,0,r*0.3,r,2);
        shard(c,4,2,r,0,14,col,hi);
        c.restore();
      }
    } else {
      const seed=floor(time*17);
      for(let i=0;i<3;i++) {
        const points=[49,0];
        for(let j=1;j<10;j++)
          points.push(49+j*(reach-44)/10,(noise(seed+i*15+j)-0.5)*84+(i-1)*32);
        points.push(reach,0);
        line(c,col,11,...points);
        line(c,hi,4,...points);
      }
      c.save(); c.translate(reach,0); c.scale(0.47,1);
      hex(c,97,col,8,time); hex(c,85,hi,3,-time);
      c.restore();
    }
    if (id!==2)
      poly(c,'#ffffffcc',55,-5,reach+38,-2,reach*0.71,4,75,8);
    for(let i=0;i<10*fx;i++) {
      const q=mod(time*3+noise(i),1);
      shard(c,f.id,58+q*(reach-58),(noise(i+75)-0.5)*172,0,6+13*q,col,hi);
    }
    c.restore();
  }
  function skillAura(c,f,time,fx,front,flash=0,tick=0) {
    if(f.endeavor)return;
    if(V.Cartum?.somenteMembro?.(f))return;
    if(f.grip||f.move?.id==='grab'||f.estopim||f.lancamento)return;
    if(f.move?.id==='titan'){
      if(front)V.Tita.effect(c,f,fx);
      return;
    }
    if(f.move?.id==='sol')return;
    if(V.prefs.style===0&&V.Corpo?.pose(f))return;
    if(f.move?.id==='team'&&f.state==='attack')return V.Convergencia.aura(c,f,tick,fx,front,flash);
    if(V.Fornalha.final(c,f,fx,front,flash)||V.Afinidades?.final(c,f,fx,front,flash))return;
    if(V.luzElenco?.aura(c,f,fx,front,flash))return;
    if(fx&&P.aplica(f)){P.draw(c,f,tick,fx,front,flash);return;}
    const m=f.move;
    if (!m || unconfirmed(f) || !['attack','throw','parry'].includes(f.state)) return;
    const col=tint(f.id), hi = accent[f.id];
    const big=['super','team','link'].includes(m.id);
    const basic=['light','medium','heavy','low','throw'].includes(m.id);
    const t=f.t-m.startup;
    const guided=m.id==='super'&&featured(f.id)&&V.prefs.style===0&&!m.air;
    const mao=big&&f.id===0?V.Cartum?.emissao?.local(f):null;
    const y = mao?mao.y:guided?-contactHeight(f.id):m.level==='low' ? -43 : m.air ? -96 : -126;
    const active = t >= -1 && t <= m.active+5;
    const a = clamp(1-(t-m.active)/6);
    const range=max(60,m.range-40);
    c.save(); c.translate(f.x,-f.y); c.scale(f.dir,1);
    c.globalAlpha *= a*(0.52+0.48*fx);
    if(!front) {
      if(fx && m.id==='super' && featured(f.id) && a>0) {
        outbreak(c,f,time,fx,flash,t,y,range);
      }
    } else if(m.type==='counter' || m.type==='shield') {
      if(active) {
        oval(c,col+'51',65,-116,34,108);
        oval(c,col,65,-116,34,108,3);
        oval(c,hi,65,-116,26,93,2);
        for(let i=0;i<5;i++) {
          const angle=time*4+i*TAU/5;
          shard(c,4,65+cos(angle)*34,-116+sin(angle)*108,0,7,col,hi);
        }
      }
    } else if(active && m.type==='strike') {
      const rise=m.anti || m.id==='launcher';
      const reach = range-30;
      const h = big ? 111 : m.id==='light' ? 20 : m.level==='low' ? 31 : 63;
      const ratio=clamp((t+2)/max(4,m.active));
      const dir=(f.id===3 || m.id==='launcher' || m.anti) ? -1 : 1;
      c.globalAlpha *= basic ? 0.73 : big ? 0.86 : 0.98;
      if(big) {
        finisher(c,f,y,range*(0.94+ratio*0.06),time,fx,ratio);
      } else if(rise) {
        c.translate(range*0.56,-50); c.rotate(-PI/2);
        const r = m.maxY-53;
        sweep(c,col+'cc',0,-8,r,-65,92,41);
        sweep(c,hi,0,-5,r,-64,78,18);
        sweep(c,'#fff',0,-5,r,-65,44,8);
      } else {
        c.translate(31,y+dir*(ratio-0.5)*h*0.45); c.scale(1,dir);
        sweep(c,col+'d1',-11,0,reach+11,-h,h*1.28,24);
        sweep(c,hi,-3,0,reach+4,-h*0.9,h,10);
        if(!basic || m.id==='heavy') {
          sweep(c,'#fff',23,0,reach-18,-h*0.83,h*0.86,5);
          for(let i=0;i<5*fx;i++) {
            const u = mod(noise(11+i)+time*2,1);
            shard(c,f.id,reach*u,(noise(i)-0.5)*h*1.66,0,2+u*10,col,hi);
          }
        }
      }
    }
    c.restore();
  }
  function guardMark(c,id,p,fx) {
    const sun=id===0;
    c.save();c.scale(.54,1);c.globalAlpha*=fx;
    const r=94+p*22;
    for(let i=0;i<3;i++) {
      const angle=i*TAU/3+p*(sun?1.15:-2.5);
      crescent(c,r,13,angle,sun?'#ff7823':'#15dcaa');
      crescent(c,r+1,4,angle-.1,sun?'#fffab7':'#ddffc1');
      if(sun) {
        const x=cos(angle),y=sin(angle);
        ribbon(c,x*r*.7,y*r*.7,x*r+y*17,y*r-x*17,x*r*1.35,y*r*1.35,12,'#ffbf48');
      }
    }
    c.restore();
  }
  function sparks(c,e,p,fx) {
    const col = tint(e.id), hi=accent[e.id] || '#fff9bb';
    const guard = ['block','perfect','parry'].includes(e.type);
    const punish = ['counter','punish'].includes(e.type);
    const heavy = e.damage>=100 || ['heavy','throw','launcher','anti','super','team','link'].includes(e.move);
    const air = e.type==='evade';
    const r = (heavy ? 72 : 51)*(0.76+fx*0.24);
    const force = sqrt(p);
    c.save(); c.scale(e.dir,1);
    c.globalAlpha *= 1-p*p;
    if(guard || air) {
      const perfect = e.type!=='block';
      const a = perfect ? '#5bffb6' : '#59cfff';
      const s = perfect ? 0.56+0.46*force : 0.52+0.42*force;
      c.scale(s,s);
      glow(c,a+'ac',0,0,87,126);
      oval(c,a+'4a',0,0,28,86);
      oval(c,'#edffff',0,0,28,86,3+3*(1-p));
      oval(c,a,0,0,37,100,2);
      if(fx&&guard&&featured(e.guardId))guardMark(c,e.guardId,p,fx);
      if(perfect) {
        hex(c,70+42*force,'#baffec',3,p*0.8);
        hex(c,77+43*force,a,2,p*0.8);
        poly(c,'#ffffff',-140,0,-7,-5,0,-140,6,-6,144,1,6,5,0,137,-5,4);
      }
      for (let i=0;i<12*fx;i++) {
        const angle = i*2.4;
        const q = force*(40+noise(i+56)*88);
        shard(c,5,-abs(cos(angle))*q,sin(angle)*q,angle+p,3+6*(1-p),a,'#fff');
      }
    } else {
      const wind=e.id===3;
      const hot = punish ? '#ff427c' : wind?'#18d6ae':'#ff7035';
      const center = punish ? '#ffe4ed' : wind?'#dcffc2':'#fff698';
      const spike = (angle,from,to,w,color) => {
        const x=cos(angle),y=sin(angle);
        poly(c,color,from*x,from*y, (from+8)*x-w*y,(from+8)*y+w*x,
          to*x,to*y,(from+16)*x+w*y*0.8,(from+16)*y-w*x*0.8);
      };
      glow(c,col+'bd',0,0,r*1.3);
      if(fx && featured(e.id)) {
        c.save();c.globalAlpha*=fx*(1-p);
        const size=r*(.53+force*(heavy?1.5:1.03));
        c.rotate(-.36);c.scale(1,wind?.64:.86);
        for(let i=0;i<3;i++) {
          const a=i*TAU/3+(wind?-2:1)*force;
          crescent(c,size,wind?11:6,a,wind?'#6fffae':'#ffaa24');
          crescent(c,size+3,2,a-.16,wind?'#f1ffec':'#fff4b4');
        }
        c.restore();
      }
      if(punish) {
        c.save(); c.scale(1,0.6); c.rotate(PI/9);
        oval(c,hot,0,0,42+114*force,42+114*force,4);
        c.restore();
      }
      const radius = r*(0.4 + 0.68*sin(PI*(0.46+force*0.52)));
      for(let i=0;i<11;i++) {
        const a = TAU*i/11 - 0.27 + noise(i)*.13-(wind?.65*force:0);
        const extent = radius*(0.44+noise(i+9)*1.1);
        spike(a,0,extent+4,r*.15,outline+'a9');
        spike(a,2,extent,r*.126,hot);
        spike(a,0,extent*0.82,r*.067,center);
      }
      const trail = 20+force*70;
      for(let i=0;i<18*fx;i++) {
        const a = i*2.4+0.2;
        const reach = r*(0.5+noise(70+i)*1.6);
        const d = force*reach;
        if(i%3) spike(a,d*0.74,d+(1-p)*trail,2+noise(93+i)*3,i%2 ? center : col);
        else shard(c,e.id,cos(a)*d,sin(a)*d+p*p*28,a+p*2,5+noise(51+i)*8,col,hi);
      }
      oval(c,wind?'#e2fffa':'#fff8ce',0,0,r*0.23*(1-p),r*0.23*(1-p));
      poly(c,'white',-radius*1.4,9,-7,-5,-3,-radius*0.75,4,-9,radius*1.48,-10,8,5,4,radius*0.91,-6,5);
    }
    c.restore();
  }


  const perfil=e=>V.Tempera?.sintonia[e.id];
  const contatoLivre=e=>contatoForja(e)&&!P.evento(e)&&!V.luzElenco?.evento(e)&&
    (!e.id||!e.projectile&&!['special','rush','skill'].includes(e.move));
  function pontoSintonia(event,f,d){
    const i=['light','medium','heavy'].indexOf(event.move);
    if(i<0 || event.projectile || (d.x-f.x)*event.dir<=0 || V.prefs.style!==0)return;
    if(!event.air && (f.y||d.y||d.low||event.y<=105))return;
    const gap=abs(d.x-f.x),p=V.Tempera.extensao(event.id,i,event.air,gap,f.y);
    const dx=clamp(gap-p.x,0,44);
    const x=clamp(p.x+dx*.32,gap-51,gap+12);
    event.x=f.x+event.dir*x;
    event.y=clamp(f.y+p.y,d.y+31,d.y+(d.low?119:212));
    event.elo=[(p.x-x),event.y-f.y-p.y];
    event.extensao=true;
  }

  const marcaForja=e=>e.forja===true&&(e.id===0||!!perfil(e))&&
    !['super','team','link','assist','alt'].includes(e.move);
  const quiqueForja=e=>e.type==='wallBounce'||e.type==='groundBounce';
  const contatoForja=e=>marcaForja(e)&&e.damage>0&&
    (e.type==='hit'||e.type==='counter'||e.type==='punish');
  const pesoForja=e=>e.ender?2:(e.id||['chisel','knee','axe'].includes(e.move))&&e.tier?({light:0,medium:1,heavy:2}[e.tier]??1):e.move==='light'?0:
    ['heavy','throw','anti','launcher','rush','skill'].includes(e.move)?2:1;

  // O abalo é calculado no espaço da tela e convertido em câmera só
  // para este desenho. O acompanhamento e as posições da luta continuam
  // independentes da direção do golpe e da frequência do monitor.

  function energiaQuique(e){
    const piso=e.type==='groundBounce';
    const vel=Math.abs(e.speed??(piso?20:14));
    return .66+.34*clamp(vel/(piso?21:15),0,1);
  }
  const pausaQuique=e=>clamp(e.stop||(e.type==='groundBounce'?3:6),1,12);
  const primeiroQuique=(fight,f)=>fight.events?.some(e=>
    e.type==='groundBounce'&&marcaForja(e)&&fight.active(1-e.side)===f);

  // Deslocamento de tela em um só eixo. O primeiro pulso comprime o
  // enquadramento e a resposta começa na saída da pausa do impacto.
  function abaloQuique(base,e,motion){
    const piso=e.type==='groundBounce',pausa=pausaQuique(e),t=e.age;
    const art=perfil(e),u=clamp(t/pausa),v=clamp((t-pausa)/((piso?7:9)*(art?.pace??1)));
    const onda=(1-u)**2-.49*sin(v*PI*1.54)*(1-v)**1.6;
    const px=(piso?9.2:11.1)*motion*energiaQuique(e)*onda*(art?.weight??1);
    if(!px)return base;
    const dir=e.dir||(e.x<1000?-1:1);
    return {...base,x:base.x-(piso?0:dir*px/base.z),y:base.y+(piso?px:0)};
  }


  // Ruptura • tinta e velocidade. As referências estão no plano da arena,
  // atrás dos corpos. A projeção do evento já compensa a abertura da guarda.
  const impactoKairo=e=>e?.id===0 && !e.projectile && contatoForja(e);
  const contornoKairo=(f,k)=>f.id===0 && f.state==='attack' && f.move?.type==='strike' &&
    !finishers.has(k) && k!=='assist' && k!=='alt';
  function eixoKairo(e){
    if(e.move==='axe')return .91;
    if(e.move==='knee')return -.58;
    if(e.move==='chisel')return -.28;
    if(e.move==='launcher'||e.move==='anti'||e.move==='skill')return -1.15;
    if(e.move==='ruin')return .184;
    if(e.move==='fallFinish')return .82;
    if(e.air&&e.move==='heavy')return .93;
    if(e.air)return .34;
    if(e.move==='low')return -.06;
    if(e.move==='rush')return .07;
    if(e.move==='heavy')return -.38;
    return e.move==='medium'?-.21:-.12;
  }
  // No nocaute a luta já definiu 'win' e descartou o movimento. Devolvemos
  // só ao desenhista a pose de contato e sua recuperação por alguns quadros.
  function poseFinalKairo(actors,e){
    const f=actors[e.side];
    if(f?.state!=='win'||f.id!==0)return;
    const m=V.moves[0][e.move],stop=e.stop||m?.stop||4;
    if(!m||e.age>stop+4||e.air&&!f.y)return;
    const move={...m,air:!!e.air},pose=max(0,e.age-Math.ceil(stop*.68));
    const t=move.startup+pose;
    actors[e.side]={...f,state:'attack',move,t,spent:true,landed:true,
      remaining:move.startup+move.active+move.recovery-t,low:move.id==='low',
      phase:pose<move.active?'active':'recovery',rupturaEnd:e.ender?e.move:null};
  }
  function trancoKairo(base,e,fight,motion,cinema){
    // Atrito visual curto em direção ao alvo e contragolpe na soltura.
    // A câmera de acompanhamento não recebe o deslocamento de volta.
    const age=e.age,hit=pesoForja(e),hold=clamp(e.stop||4,2,14);
    const beat=e.last||e.type!=='hit'||e.rupturaEnd;
    const art=perfil(e),pace=art?.pace??1;
    const amp=[2.8,5.5,9.6][hit]*(beat?1.26:1)*motion*(art?.weight??1)*(e.projectile?.79:1);
    const a=clamp(age/((hold*.55+1)*pace)),b=clamp((age-hold+2)/(5*pace));
    const push=amp*((1-a)**2*cos(a*PI*1.6)-.2*sin(b*TAU)*(1-b));
    const axis=eixoIntegral(e);
    const dx=push*cos(axis)*(e.dir||1),dy=push*sin(axis);
    const emphasis=cinema && (beat||hit===2);
    const duration=e.rupturaKO?22:e.life-1;
    const t=clamp((age+1)/(e.rupturaKO?5:3)),u=clamp((age-2)/max(duration-2,1));
    const intensity=t*(2-t)*(1-u*u*(3-2*u))*motion;
    const l=fight.active(0),r=fight.active(1);
    const air=max(0,l.y,r.y);
    const top=fight.practice?233:176;
    const strength=emphasis?intensity*(e.rupturaKO?.208:beat?.103:.044)*(perfisRuptura[e.id]?.zoom??1):0;
    // Manter a cabeça do lutador mais alto fora do placar e as botas no quadro.
    const rise=clamp(e.y,45,145),lift=min(47,strength*rise);
    const limit=(base.y+lift+min(0,dy)-top-14)/(air+273);
    const room=e.id?max(0,1190/max(1,abs(l.x-r.x))-base.z):Infinity;
    const z=base.z+min(strength,room,max(0,limit-base.z));
    const x=base.x+(clamp(e.x-base.x,-178,178)*(z-base.z)-dx)/z;
    return {x,y:base.y+dy+lift,z};
  }
  function quadroKairo(c,e,amount){
    // Três tintas em uma única exposição decrescente. O preto se concentra
    // no golpe, sem alternância de branco ou inversões na tela inteira.
    const finish=e.rupturaKO || e.rupturaEnd;
    const strong=e.last||e.type!=='hit'||finish;
    if(!strong&&pesoForja(e)!==2)return;
    const life=e.rupturaKO?7:strong?6:4;
    if(e.age>=life)return;
    const p=e.age/life, ease=1-(1-p)**3,seed=e.seed;
    const alpha=amount*(1-p*p)*(strong?1:.77)*(P.evento(e)?.71:1);
    if(alpha<.012)return;
    c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
    c.globalAlpha*=alpha;
    // Um disco radial liga a forma do punho à corona de fogo do personagem.
    const scale=(finish?1.25:strong?1.08:.81)*(.91+.24*ease);
    c.rotate(eixoKairo(e));c.scale(scale,scale);
    const g=c.createRadialGradient(0,0,20,0,0,515);
    g.addColorStop(0,'#10091df4');g.addColorStop(.51,'#12091ad0');g.addColorStop(1,'#07051500');
    rect(c,g,-515,-515,1030,1030);
    const ink='#15091ff1',wine='#820e2d',red='#f72c26',gold='#ffad35',cream='#fff0ac';
    // Um corte quebrado de lado a lado atravessa a direção do movimento.
    for(const side of [-1,1]){
      c.save();c.scale(side,side);
      const z=side>0?1:.74;
      c.scale(z,z);
      poly(c,ink,-15,-106,116,-102,61,-87,428,-117,304,-90,696,-76,318,-46,625,-52,
        458,-19,842,-33,404,29,511,23,277,66,479,61,102,101,152,109,-16,99);
      poly(c,wine,13,-86,180,-79,141,-68,492,-90,263,-51,541,-42,256,-30,634,21,228,13,
        371,45,183,38,264,57,0,68);
      poly(c,red,-22,-16,229,-47,135,-28,463,-27,237,-11,581,15,178,5,270,27,-8,17);
      poly(c,gold,-7,-22,213,-25,139,-13,461,7,119,-1,207,21,-8,27);
      poly(c,cream,-20,-7,113,-15,324,3,147,-1,55,17,69,10,0,18);
      for(let i=0;i<15;i++){
        const n=seed+i*13,off=56+noise(n)*92,level=(i%2?1:-1)*off;
        const len=106+noise(n+1)*371,tip=50+noise(n+2)*212;
        const w=.7+noise(n+3)*(i%4===0?8:3);
        const bias=level*(.04+.11*noise(n+4));
        poly(c,i%5===0?gold:i%4===0?red:ink,tip,level,tip+len*.17,level+w,tip+len,level+bias,tip+len*.32,level-w);
      }
      c.restore();
    }
    // Pincel seco. Os riscos são desenhados uma vez por pulso, sem ruído temporal.
    for(let i=0;i<24;i++){
      const n=seed+i*7,angle=i*TAU/24+.087*(noise(n)-.5);
      const len=98+noise(n+1)*182+(i%4===0?97:0);
      const w=4+noise(n+3)*20,tip=35+noise(n+4)*46+ease*30;
      c.save();c.rotate(angle);
      poly(c,ink,tip,-w,tip+(len-tip)*.49,-w*.39,len+23,w*.29,len*.63,1,tip,w*.99);
      poly(c,i%3?red:gold,tip,-w*.72,len*.67,-w*.21,len,w*.33,len*.61,w*.14,tip,w*.71);
      if(i%2===0)poly(c,cream,tip,-w*.28,len*.9,w*.21,tip,w*.32);
      if(noise(n+2)>.55){
        const x=len+22+noise(n+6)*28;
        poly(c,i%3?ink:gold,x,1,x+11,-4,x+49,-7,x+17,0);
      }
      c.restore();
    }
    c.restore();
  }

  // Um perfil por gesto. Origem do arco, ponta nominal, espessura e curvatura.
  // O arco segue o cotovelo, o pé ou a luva sem deformar a pose anterior.
  const curvasKairo={
    light:[32,151,141,184,13,-5],
    medium:[17,147,160,180,23,20],
    heavy:[0,54,181,196,34,84],
    low:[-74,27,151,33,23,-34],
    anti:[22,47,107,201,24,58],
    launcher:[9,66,108,199,33,44],
    ruin:[-58,239,179,146,41,-78]
  };
  const curvasAereas={
    light:[-5,202,149,173,14,-6],
    medium:[-43,188,160,134,22,-22],
    heavy:[-50,215,164,110,33,-69],
    fallFinish:[-79,263,162,70,43,-52]
  };
  function pincelKairo(f,other){
    if(V.prefs.style===0&&V.Corpo?.pose(f))return V.AscensaoK.trace(f,abs(f.x-other.x));
    const k=f.move?.id;
    if(!contornoKairo(f,k)||V.prefs.style!==0)return;
    const m=f.move,t=f.t-m.startup;
    if(t < (k==='light'?-1:-2)||t>m.active+5)return;
    const curve=k==='ruin'?curvasKairo.ruin:k==='fallFinish'?curvasAereas.fallFinish:
      (m.air?curvasAereas:curvasKairo)[k];
    if(!curve)return;
    const [x0,h0,x1,h1,w,bend]=curve;
    if(k==='heavy' && t<0 && !m.air)return {x0,y0:-h0,x1:127,y1:-213,w,bend,t,leg:true};
    if((k==='anti'||k==='launcher')&&V.Ruptura?.upper){
      const {x,y}=V.Ruptura.upper(k,abs(other.x-f.x));
      return {x0,y0:-h0,x1:x,y1:-y,w,bend,t};
    }
    const reach=clamp((other.x-f.x)*f.dir-x1-23,-16,16);
    return {x0,y0:-h0,x1:x1+.35*reach,y1:-h1,w,bend,t};
  }
  function rastroKairo(c,f,p,hit,fx,flash,front){
    if(p?.asc)return V.AscensaoK.trail(c,f,p,hit,fx,flash,front);
    if(!fx||!p||f.landed&&!hit)return;
    const {x0,y0,w,bend,t}=p;
    const progress=t<-1?.45:t<0?.73:1,fall=hit?hit.age:t;
    const alpha=(t<0?progress:1)*clamp(1-max(0,fall-1)/(hit?5:4))*fx;
    if(!alpha)return;
    const tip=hit?(hit.x-f.x)*f.dir:p.x1;
    const phase=p.leg?1:progress;
    const x=mix(x0,tip,phase),y=mix(y0,hit?f.y-hit.y:p.y1,phase);
    const dx=x-x0,dy=y-y0,d=Math.hypot(dx,dy);
    if(d<15)return;
    c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);
    c.translate(x0,y0);c.rotate(Math.atan2(dy,dx));
    c.globalAlpha*=alpha;
    const curve=bend*progress;
    // Uma parábola afilada atravessa a máscara traseira. Só os fios das
    // bordas retornam sobre a tela, deixando a leitura da luva livre.
    function stroke(col,begin,end,bias,width){
      const y=r=>4*r*(1-r)*(curve*.55+bias);
      const h=y(begin),last=y(end),mid=(begin+end)*.5;
      const a=(2*y(mid)-(h+last)*.5);
      c.beginPath();c.moveTo(d*begin,h);
      c.quadraticCurveTo(d*mid,a-width*.67,d*end,last);
      c.quadraticCurveTo(d*mid,a+width*1.33,d*begin,h);
      c.closePath();c.fillStyle=col;c.fill();
    }
    if(!front) {
      stroke('#30102cc4',-.28,1.06,0,w*1.22);
      stroke('#dd202a',-.18,1.03,0,w);
      stroke('#ff7620',-.1,1.01,-w*.03,w*.75);
      stroke('#ffda54',.03,1,-w*.05,w*.39);
      stroke('#ffed8c',-.22,.84,-w*.61,w*.09);
    } else {
      c.globalAlpha*=.54+.45*flash;
      const first=clamp(.24+max(0,fall)*.115);
      const sign=bend<0?-1:1;
      if(f.rupturaEnd || hit?.rupturaEnd){
        const dir=sign*(hit?.move==='fallFinish'||f.move.id==='fallFinish'?1:-1);
        stroke('#70122a',.12,1.08,dir*w*1.02,w*.22);
        stroke('#ff4320',.18,1.07,dir*w*1.015,w*.18);
        stroke('#ffbc48',.3,1.04,dir*w*1.02,w*.08);
        stroke('#ffe088',.45,1.03,-dir*w*.91,w*.056);
      }
      stroke('#8a122c',first,.998,sign*w*.65,w*.21);
      stroke('#ffb22c',first+.02,.997,sign*w*.65,w*.13);
      stroke('#fff5cd',first+.15,.99,sign*w*.65,w*.055);
      stroke('#ff6a17',.46,.95,-sign*w*.5,w*.12);
    }
    c.restore();
  }

  // Ruptura. As tintas das reações e os pontos da pose ativa vêm da Têmpera.
  // As coordenadas são locais ao apoio do lutador, com x positivo para o rival.
  const contatoIntegral=e=>impactoKairo(e)||!!e?.id&&contatoForja(e);
  const perfisRuptura=[null,
    // Eixos na tela de leve, médio, forte, final terrestre e final no ar.
    // As três faixas seguintes guardam origem, altura, peso e curvatura do risco.
    {axis:[-.08,-.04,-.23,-.32,.62],floor:[[24,152,12,-6],[28,143,21,12],[-26,106,27,30]],air:[13,6,-17],
      tail:[-37,119,39,33],drop:[-46,236,32,28],zoom:1,ko:.32},
    {axis:[.05,.12,.47,.29,1.06],floor:[[25,157,19,6],[-2,147,31,10],[1,249,42,-43]],air:[-9,-17,-34],
      tail:[-37,225,55,-28],drop:[-29,260,56,-24],zoom:1.15,ko:.27},
    {axis:[-.17,-.28,-.57,-.48,.99],floor:[[11,139,11,-20],[-36,85,19,79],[-39,39,29,111]],air:[-11,-70,-98],
      tail:[-78,35,34,124],drop:[-112,238,36,-114],zoom:.91,ko:.37},
    {axis:[-.08,-.11,-.25,-.01,.76],floor:[[35,149,13,-4],[15,180,22,25],[-48,88,36,54]],air:[15,-22,-52],
      tail:[-52,198,38,-19],drop:[-55,242,40,-52],zoom:1.05,ko:.30},
    {axis:[.03,.12,.17,.08,.86],floor:[[21,145,14,6],[24,157,22,12],[-37,91,32,81]],air:[-14,-18,-70],
      tail:[-68,234,33,-76],drop:[-91,238,37,-59],zoom:.97,ko:.34}
  ];
  const rankRuptura={light:0,medium:1,heavy:2,ruin:3,fallFinish:4};
  const powersRuptura=new Set(['special','rush','skill']);
  function eixoIntegral(e){
    if(!e.id)return eixoKairo(e);
    if(e.move==='launcher'||e.move==='anti')return -1.14;
    if(e.move==='low')return -.045;
    if(powersRuptura.has(e.move)){
      const i=e.move==='skill'?2:e.move==='rush'?1:0;
      return [[0,0,0],[-.02,-.08,-.64],[.54,.12,-.81],[-.16,.21,-1.1],[-.03,-.21,-.11],[-.02,-.94,-.08]][e.id][i];
    }
    if(e.air&&e.move!=='fallFinish')return (e.move==='heavy'?.95:.37)+perfil(e).tilt*.33;
    return perfisRuptura[e.id].axis[rankRuptura[e.move]??1];
  }
  // O fim do ataque no ar usa o relógio da respectiva versão aérea, mais curta.
  // Um projétil solto não força o autor a repetir sua pose de lançamento.
  function poseFinalIntegral(actors,e){
    if(!e.id){poseFinalKairo(actors,e);return}
    const f=actors[e.side],m=V.moves[e.id][e.move];
    if(!m||e.projectile||f.id!==e.id||f.state!=='win'||e.air&&!f.y)return;
    const stop=e.stop||m.stop||4;
    if(e.age>stop+4)return;
    const air=!!e.air,pose=max(0,e.age-Math.ceil(stop*.68));
    const move={...m,air};
    if(air && m.id==='heavy')move.startup=[9,10,11,8,9,10][f.id];
    if(air && m.id==='medium')move.startup=[6,7,8,5,6,7][f.id];
    actors[e.side]={...f,state:'attack',move,t:move.startup+pose,
      remaining:move.active+move.recovery-pose,spent:true,landed:true,low:m.level==='low',
      phase:pose<move.active?'active':'recovery',rupturaEnd:e.ender?e.move:null};
  }
  // Desenho traseiro da exposição de impacto. Cada lado é uma silhueta contínua,
  // com uma segunda tinta clara no eixo. As suas partes seguem a semente do contato.
  function feixeRuptura(c,id,b,seed,p){
    const ink=outline,edge=b.edge,bright=b.light;
    if(id===1){ // Arestas de vidro compridas, com reflexo e sombra separáveis.
      for(let i=0;i<6;i++){
        const s=seed+i*13,x=4+noise(s)*92,y=(i-2.5)*27;
        const end=368+210*noise(s+6)-abs(y)*1.5,dy=y*(1.25+noise(s+4)*.71);
        const w=39-abs(y)*.29,mid=x+81;
        poly(c,ink,x,y,mid-27,y-w*1.2,end+64,dy,mid+72,y+w*1.05);
        poly(c,b.dark,x,y,mid,y-w,end+22,dy,mid+53,y+w*.72);
        poly(c,edge,mid,y-w,end,dy,mid+66,y+5);
        poly(c,bright,mid,y-w,mid+33,y-w*.43,end-10,dy,mid+72,y-w*.22);
      }
      poly(c,b.white,-42,0,123,-22,669,-10,160,5);
    }else if(id===2){ // Placas partidas e juntas de rocha iluminadas de dentro.
      for(let i=0;i<6;i++){
        const y=(i-2.5)*36,w=20+noise(seed+i)*18,end=381-abs(y)*2+128*noise(seed+i*5);
        const x=107+noise(seed+i+3)*87;
        poly(c,ink,-12,y-w,x+192,y-w*1.2,end+50,y-w*.6,end+126,y+w*.49,x+22,y+w,51,y+w*1.3);
        poly(c,b.dark,-20,y,x,y-w*.74,end,y-w*.48,end+42,y,240,y+w*.53);
        poly(c,edge,0,y-5,x,y-w*.69,end-21,y-w*.35,x+23,y);
        poly(c,bright,0,y,x+31,y-w*.7,end-122,y-w*.49,x+45,y-w*.41);
        const seam=145+noise(seed+32*i)*102;
        poly(c,ink,seam,y-w*1.08,seam-16,y-w*.28,seam+4,y-1,seam-21,y+w,seam-10,y,seam-31,y-w*.33);
        poly(c,bright,seam+3,y-w*1.02,seam-12,y-w*.31,seam+18,y+11,seam-15,y-w*.25);
        if(i%2)shard(c,id,end+79,y+noise(seed+i*3)*64-25,p*2.5,8+12*noise(seed-10*i),edge,bright);
      }
      poly(c,b.white,-8,27,97,-22,82,-6,525,5,130,15,151,21);
    }else if(id===3){ // Uma rajada que muda de curvatura ao longo do pé.
      const h=131+p*109;
      for(let i=0;i<5;i++){
        const y=(i-2)*34,len=581-abs(y)*2+107*noise(seed+i),w=77-abs(y)*.52;
        const rise=y*.74-h+(noise(seed+i*7)-.5)*129;
        ribbon(c,-61,y,len*.64,-rise*.47,len+86,rise,w*1.38,ink);
        ribbon(c,-46,y,len*.64,-rise*.47,len+56,rise,w*1.05,b.dark);
        ribbon(c,-24,y+6,len*.64,-rise*.47,len,rise,w*.61,edge);
        ribbon(c,-8,y+9,len*.64,-rise*.47,len,rise,w*.26,bright);
        ribbon(c,-22,y-11,len*.67,-rise*.28,len+112,rise-77,w*.068,b.white);
      }
    }else if(id===4){ // Dobras concêntricas convergem no centro do reflexo.
      for(let i=0;i<4;i++){
        const n=102*i+84+p*58,w=160-i*17;
        c.save();c.translate(n,0);c.scale(.34,1);
        oval(c,ink,0,0,w*.84,w,27-i*4);
        oval(c,i%2?edge:b.dark,0,0,w*.84,w,13-i*2);
        oval(c,bright,0,0,w*.84,w,3);
        c.restore();
      }
      for(let i=-2;i<=2;i++){
        const y=i*26,len=i?348-abs(i)*55+noise(seed+i)*170:670;
        ribbon(c,-36,y,len*.36,y*2.3,len,y*.58,44,ink);
        ribbon(c,-32,y,len*.36,y*2.3,len,y*.58,31,b.dark);
        ribbon(c,-22,y,len*.36,y*2.3,len,y*.58,20,edge);
        ribbon(c,-12,y,len*.36,y*2.3,len,y*.58,8,b.white);
        if(i)shard(c,id,len*.8,y*2.53,.18*p,5+noise(seed+i+1)*9,edge,b.white);
      }
    }else{ // O raio central se bifurca. A espessura se reduz até as extremidades.
      const bolt=(seed,offset,w,L)=>{
        const k=offset?Math.sign(offset):1;
        const a=L*(.25+noise(seed)*.16),h=offset*(.42+.23*noise(seed+43)),h1=h+k*41;
        const x=L*(.59+.14*noise(seed+8)),y=offset*.93+k*noise(seed+21)*13;
        function zig(col,thick){
          const t=thick*k;
          poly(c,col,-17,t*1.12,a-t*.2,h+t,a-32-t*.5,h1+t*.39,x-t*.37,y+t*.54,
            x-43-t*.28,y-26*k+t*.43,L,offset*1.26,x-47+t*.7,y-26*k-t*.52,
            x-9+t*.43,y-t*.77,a-22+t*.71,h1-t*.64,a+t*.42,h-t,-28,-t);
        }
        zig(ink,w*1.56);zig(b.dark,w*1.14);zig(edge,w*.76);zig(bright,w*.36);zig(b.white,w*.116);
        const bx=a+109,by=h1+63*k;
        poly(c,edge,a-27,h1,a+18,h1+k*32,a+22,h1+k*22,bx,by,a+23,h1+k*17,a+18,h1+k*25);
        poly(c,bright,a-27,h1,a+17,h1+k*28,a+21,h1+k*20,bx,by,a+25,h1+k*19,a+18,h1+k*26);
      };
      bolt(seed+61,89,10,390+noise(seed)*169);
      bolt(seed+31,-107,8,334+noise(seed+19)*188);
      bolt(seed+92,-35,16,602);
      bolt(seed+15,28,27,531+noise(seed+18)*135);
    }
  }
  function quadroIntegral(c,e,amount){
    if(!e.id){quadroKairo(c,e,amount);return}
    const b=perfil(e),end=e.rupturaEnd||e.rupturaKO,strong=e.last||end||e.type!=='hit';
    if(!strong&&pesoForja(e)!==2)return;
    const duration=(e.rupturaKO?7:strong?6:4)*sqrt(b.pace);
    if(e.age>=duration)return;
    const p=clamp(e.age/duration),q=1-(1-p)**3;
    // O contato de uma técnica já traz o sinal individual do poder.
    const alpha=amount*(1-p*p)*(strong?1:.73)*(powersRuptura.has(e.move)?.63:1);
    if(alpha<.012)return;
    const size=(end?1.2:strong?1.04:.8)*(.88+.28*q)*sqrt(b.weight);
    c.save();c.translate(e.x,-e.y);c.scale((e.dir||1)*size,size);c.rotate(eixoIntegral(e));
    c.globalAlpha*=alpha;
    const g=c.createRadialGradient(0,0,22,0,0,509);
    g.addColorStop(0,outline+'f5');g.addColorStop(.44,b.ink+'de');g.addColorStop(1,outline+'00');
    rect(c,g,-510,-510,1020,1020);
    for(const s of [1,-1]){
      c.save();const k=s>0?1:-.72;c.scale(k,k);
      feixeRuptura(c,e.id,b,e.seed+s*10,q);
      for(let i=0;i<16;i++){
        const j=e.seed+i*29,y=(50+120*noise(j))*(i%2?-1:1),len=152+352*noise(j+3);
        const w=.91+noise(j+1)*(i%3?3.5:8),x=21+202*noise(j+5);
        poly(c,i%3===0?b.light:i%3===1?b.edge:outline,x,y,x+len*.28,y-w,x+len,y*1.14,x+len*.22,y+w*.74);
      }
      c.restore();
    }
    // Lasca, fragmento, folha, estrela e pulso. Posição estável durante a pausa.
    for(let i=0;i<19;i++){
      const j=e.seed+19*i,a=i*TAU/19+(noise(j)-.5)*.11;
      const len=73+noise(j+6)*142,tip=42+33*noise(j+9)+31*q,w=4+15*noise(j+3);
      c.save();c.rotate(a);
      if(i%3===0||e.id!==5)frisoSintonia(c,e.id,b,tip,len,w,i);
      else{
        poly(c,b.dark,tip-31,0,tip+42,-w*.76,tip+len+21,0,tip+28,w*.68);
        poly(c,b.edge,tip-32,0,tip+39,-w*.61,tip+len+18,0,tip+30,w*.39);
        poly(c,b.white,tip-29,0,tip+33,-w*.23,tip+len*.9,0,tip+19,w*.16);
      }
      if(i%3===1)shard(c,e.id,tip+len+41,-w*1.3,.05+q*.18,w*.45,b.edge,b.white);
      c.restore();
    }
    c.restore();
  }
  // Os novos finais se registram pela ponta da ilustração. O pequeno elo
  // cobre a diferença até a região atingida, inclusive durante o salto.
  function pontaIntegral(f,sep,m){
    const hand=V.Integral?.tip?.(f,sep);
    if(hand && Number.isFinite(hand.x+hand.y))return hand;
    if(m.ender)return {x:clamp(sep-32,90,m.range-30),y:m.contact||(m.air?78:153)};
  }
  function pontoIntegral(event,f,d){
    if(V.prefs.style!==0 || !event.ender && event.move!=='launcher' && event.move!=='anti')return;
    const m=V.moves[event.id][event.move];
    if(!m)return;
    const actor=f.move?.id===m.id?f:{...f,id:event.id,move:m,state:'attack',t:m.startup,phase:'active',landed:true,rupturaEnd:m.id};
    const gap=abs(d.x-f.x),p=pontaIntegral(actor,gap,m);
    if(!p)return;
    const x=clamp(p.x,gap-47,gap+8);
    event.x=f.x+event.dir*x;
    event.y=clamp(f.y+p.y,d.y+26,d.y+(d.low?119:212));
    event.elo=[p.x-x,event.y-f.y-p.y];
    event.extensao=true;
  }
  function pincelIntegral(f,d){
    if(f.endeavor)return;
    if(V.Cartum?.somenteMembro?.(f))return;
    if(f.move?.id==='titan'||f.estopim||f.lancamento)return;
    if(f.id&&V.prefs.style===0&&V.Corpo?.pose(f))return V.AscensaoK.trace(f,abs(f.x-d.x));
    if(!f.id)return pincelKairo(f,d);
    if(f.state!=='attack'||f.move?.type!=='strike'||V.prefs.style!==0)return;
    const m=f.move,t=f.t-m.startup,k=m.id;
    if(t < (k==='light'?-1:-2)||t>m.active+5)return;
    const spec=perfisRuptura[f.id],idx=rankRuptura[k];
    let curve,tip;
    const gap=abs(d.x-f.x);
    if(idx<3){
      const [x0,h0,w,bend]=spec.floor[idx];
      const p=V.Tempera.extensao(f.id,idx,!!m.air,gap,f.y);
      curve=m.air?[-42,203,w,spec.air[idx]]:[x0,h0,w,bend];
      tip=[p.x,p.y];
    }else if(m.ender){
      const p=pontaIntegral(f,gap,m);
      curve=m.air?spec.drop:spec.tail;
      tip=[p.x,p.y];
    }else if(k==='low'){
      curve=[-59,34,22,-30];tip=[clamp(gap-35,83,m.range-30),39];
    }else if(k==='launcher'||k==='anti'){
      curve=[7,64,k==='launcher'?32:24,49];
      const hand=pontaIntegral(f,gap,m);
      tip=hand?[hand.x,hand.y]:[clamp(gap-67,80,min(158,m.range-47)),k==='launcher'?209:222];
    }else return;
    const [x0,h0,w,bend]=curve;
    return {x0,y0:-h0,x1:tip[0],y1:-tip[1],w,bend,t};
  }
  function rastroIntegral(c,f,p,hit,fx,flash,front){
    if(f.id&&p?.asc)return V.Auge.trail(c,f,p,hit,fx,flash,front);
    if(!f.id){rastroKairo(c,f,p,hit,fx,flash,front);return}
    if(!fx||!p||f.landed&&!hit)return;
    const b=perfil(f),{x0,y0,w,bend,t}=p;
    const progress=t<-1?.36:t<0?.68:1,fall=hit?hit.age:t;
    const alpha=fx*progress*clamp(1-max(0,fall-1)/((hit?5:4)*b.pace));
    if(!alpha)return;
    const x=mix(x0,hit?(hit.x-f.x)*f.dir:p.x1,progress);
    const y=mix(y0,hit?f.y-hit.y:p.y1,progress);
    const dx=x-x0,dy=y-y0,d=Math.hypot(dx,dy);
    if(d<14)return;
    c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);
    c.translate(x0,y0);c.rotate(Math.atan2(dy,dx));
    c.globalAlpha*=alpha*(front?.61+flash*.39:1);
    const curve=bend*progress;
    // Fita de espessura variável. As duas pontas ficam na trajetória quadrática.
    const at=u=>2*u*(1-u)*curve;
    function stroke(tint,start,end,bias,weight){
      const ya=at(start),yb=at(end),h=2*at((start+end)*.5)-(ya+yb)*.5+bias;
      ribbon(c,d*start,ya,d*(start+end)*.5,h,d*end,yb,weight,tint);
    }
    const sign=curve<0?-1:1;
    if(!front){
      stroke(b.ink+'ca',-.24,1.05,0,w*1.19);
      stroke(b.dark,-.19,1.04,0,w);
      stroke(b.edge,-.09,1.02,0,w*.72);
      stroke(b.light,.05,1,.02*w,w*.35);
      stroke(b.white,.24,1,0,w*.11);
      if(f.id===1){
        // Três agulhas de gelo, com duas faces visíveis em cada uma.
        for(let i=0;i<3;i++){
          const a=i*.2-.21,k=(i-1)*.64*w,x=d*(a+.3),y=at(a+.3)+k;
          poly(c,b.ink+'c2',d*a,at(a)+k,x,y-.32*w,d*.97,-k*.25,x,y+.26*w);
          poly(c,b.edge,d*a,at(a)+k,x,y-.25*w,d*.98,-k*.25,x,y+.22*w);
          poly(c,b.white,d*a,at(a)+k,x,y-.25*w,d*.98,-k*.25,x,y);
        }
      }else if(f.id===2){
        for(let i=0;i<6;i++){
          const u=i/7-.16;
          shard(c,f.id,d*u,at(u)+(i%2?1:-1)*w*.65,i+fall*.13,w*(.17+.19*noise(i)),b.edge,b.light);
        }
      }else if(f.id===3){
        stroke(b.dark,-.42,.98,-w*2.04,w*.38);
        stroke(b.light,-.32,.99,-w*2.08,w*.19);
        stroke(b.white,-.4,.88,w*1.84,w*.064);
      }else if(f.id===4){
        for(const s of [-1,1]){
          stroke(b.dark,-.2,.95,s*w*2.05,w*.26);
          stroke(b.light,-.13,1,s*w*2.02,w*.112);
        }
      }else{
        const pts=[-23,-w,d*.24,at(.24)+w*.38,d*.38,at(.38)-w*.72,d*.54,at(.54)+w*.38,d*.63,at(.63)-w*.49,d,0];
        c.lineJoin='bevel';
        line(c,b.dark,w*.41,...pts);line(c,b.edge,w*.29,...pts);line(c,b.white,w*.1,...pts);
      }
    }else{
      const first=clamp(.2+max(0,fall)*.086);
      if(f.move.ender){
        stroke(b.ink,.13,1.06,-sign*w*2.21,w*.32);
        stroke(b.edge,.16,1.055,-sign*w*2.24,w*.21);
        stroke(b.white,.21,1.04,-sign*w*2.26,w*.08);
        stroke(b.light,.43,1.02,sign*w*1.91,w*.079);
      }
      stroke(b.dark,first,.998,sign*w*1.24,w*.27);
      stroke(b.edge,first+.025,.999,sign*w*1.2,w*.18);
      stroke(b.white,first+.13,.988,sign*w*1.19,w*.07);
      stroke(b.light,.46,.97,-sign*w*1.15,w*.083);
    }
    c.restore();
  }
  function cameraForja(base,e,fight,motion,cinema){
    if(!motion||!e)return base;
    if(marcaForja(e)&&quiqueForja(e))return abaloQuique(base,e,motion);
    if(contatoIntegral(e)&&!finishers.has(fight.active(1-e.side).move?.id))return trancoKairo(base,e,fight,motion,cinema);
    const grau=pesoForja(e),t=e.age,art=perfil(e),pace=art?.pace??1;
    const pausa=clamp(e.stop||4,2,11),duracao=(4+pausa*.54)*pace;
    const onda=cos(t*PI/duracao*1.8)*clamp(1-t/duracao)**2;
    const decisivo=e.last||e.type==='counter'||e.type==='punish';
    const forca=motion*onda*[2.8,5.4,8.6][grau]*(decisivo?1.28:1)*(art?.weight??1)*(e.projectile?.82:1);
    const sobe=e.move==='launcher'||e.move==='anti';
    const dx=(e.dir||1)*forca*(sobe?.41:1);
    const dy=forca*(sobe?-.93:e.air?.52:art&&e.zone==='low'?.12:-.22+(art?.tilt??0));
    let zoom=0;
    if(decisivo&&cinema){
      // Um ataque fatal já aciona o zoom de nocaute da arena.
      const pico=e.last?.041:e.type==='punish'?.093:.072;
      const a=clamp((t+1)/(3*pace)),b=clamp((t-2)/(e.life-3));
      const teto=fight.practice?233:176;
      const altura=max(0,fight.active(0).y,fight.active(1).y);
      const disponivel=(base.y-teto-16)/(altura+268)-base.z;
      zoom=min(max(0,disponivel),pico*motion*(art?Math.sqrt(art.weight):1)*a*(2-a)*(1-b*b*(3-2*b)));
    }
    if(!zoom&&!forca)return base;
    const z=base.z+zoom;
    const foco=clamp(e.x-base.x,-260,260);
    return {x:base.x+(foco*zoom-dx)/z,y:base.y+dy+zoom*min(e.y,138),z};
  }

  // Três perfis de contato. O estalo é curto, o cotovelo deixa uma
  // lâmina curva e o martelo abre uma segunda frente de faíscas.

  // Duas profundidades. O motivo cresce atrás da silhueta atingida.
  // As lascas escapam para a frente com um intervalo livre sobre o rosto.
  function marcaSintonia(c,id,b,r,p,w){
    c.save();
    const q=1-(1-p)**3;
    const rr=r*(.47+q*.97);
    c.scale(.69,1);
    if(id===1){
      // Gelo: corte sextavado interrompido por pequenos prismas.
      for(let i=0;i<6;i++){
        const a=PI*i/3+.19;
        c.save();c.rotate(a);
        const d=rr*(i%2?.76:1);
        poly(c,b.dark+'be',d*.67,0,d,-w*.74,d*1.34,0,d,w*.74);
        poly(c,b.light,d*.77,0,d,-w*.58,d*1.29,0,d*.96,-w*.18);
        c.restore();
      }
      hex(c,rr*.83,b.edge+'d3',1.65,.19);
    }else if(id===2){
      // Basalto: duas ondas de compressão quebradas em placas.
      for(let i=0;i<8;i++){
        c.save();c.rotate(i*PI/4+.22);
        const d=rr*(.81+.2*noise(i+53));
        poly(c,b.ink+'da',d-w*1.22,-d*.14,d,-d*.36,d*1.05,d*.26,d-w*.82,d*.35);
        poly(c,b.edge,d-w*.83,-d*.14,d,-d*.31,d*1.04,d*.26,d-w*.58,d*.31);
        poly(c,b.light,d,-d*.31,d*1.04,d*.26,d-w*.32,d*.30);
        c.restore();
      }
      oval(c,b.light,0,0,rr*.65,rr*.64,1+w*.18);
    }else if(id===3){
      // Vento: folhas com a borda iluminada em espiral.
      for(let i=0;i<3;i++){
        const a=i*TAU/3-q*2.7;
        crescent(c,rr,w,a,b.edge);
        crescent(c,rr+2,w*.32,a-.1,b.light);
        crescent(c,rr*.73,w*.19,a-.25,b.white);
      }
    }else if(id===4){
      // Eco: o retorno repete a passagem do primeiro arco.
      for(let i=0;i<3;i++){
        const d=r*clamp((q-.14*i)*1.3);
        if(d<3)continue;
        oval(c,i===1?b.light:b.edge,(i-1)*rr*.32,0,d*.79,d,1+w*(i===0?.35:.16));
      }
    }else{
      // Plasma: anel de arcos elétricos com canais interrompidos.
      for(let i=0;i<6;i++){
        c.save();c.rotate(i*PI/3-q*.71);
        const pts=[rr*.66,-rr*.56,rr,-rr*.22,rr*.85,-rr*.11,rr*1.02,rr*.26];
        line(c,b.dark,w*.71,...pts);
        line(c,b.light,w*.32,...pts);
        c.restore();
      }
    }
    c.restore();
  }

  function frisoSintonia(c,id,b,d,len,w,k){
    const tail=d+len;
    if(id===1){
      const tip=d+len*.29;
      poly(c,b.ink+'cf',d,0,tip,-w*1.21,tail+1,0,tip,w*.99);
      poly(c,b.edge,d,0,tip,-w,tail,0,tip,w*.74);
      poly(c,b.white,d,0,tip,-w*.66,tail,0,tip,.5);
    }else if(id===2){
      const mid=d+len*.47;
      poly(c,b.ink,d,0,mid,-w*1.36,tail,-w*.55,tail-w*.24,w*.86,mid,w*1.12);
      poly(c,b.edge,d,0,mid,-w,tail,-w*.44,mid,w*.79);
      poly(c,b.white,d,0,mid,-w*.81,tail,-w*.49,mid,-w*.14);
    }else if(id===3){
      const mid=d+len*.74,arc=len*.47;
      ribbon(c,d,0,mid,-arc,tail,2,w*1.71,b.dark);
      ribbon(c,d,0,mid,-arc,tail,2,w*1.32,b.edge);
      ribbon(c,d,0,mid,-arc-2,tail,2,w*.55,b.white);
    }else if(id===4){
      const a=d+len*.24,h=w*1.24;
      poly(c,b.dark,d,0,a,-h,a+w,0,a,h);
      poly(c,b.edge,a-h*.71,0,a,-h*.94,tail,0,a,h*.94);
      poly(c,b.white,a-h*.34,0,a,-h*.61,tail,0,a,h*.32);
      ribbon(c,d,-h*1.4,a,-h*1.5,tail,-.8,1.4,b.light);
    }else{
      const notch=(k%2?1:-1)*w;
      const pts=[d,0,d+.36*len,-notch,d+.5*len,notch*.66,tail,0];
      line(c,b.ink+'ce',w*1.35,...pts);
      line(c,b.edge,w*1.04,...pts);
      line(c,b.white,w*.36,...pts);
    }
  }
  function impactoSintonia(c,e,fx,flash,front){
    const id=e.id,b=perfil(e),rank=pesoForja(e),decisive=e.type!=='hit'||e.last;
    const limit=min(e.life,(decisive?16:[7,10,12][rank])*b.pace);
    const p=clamp((e.age+.35)/limit);
    if(p>=1)return;
    const q=1-(1-p)**3,fade=1-p;
    const r=[35,53,68][rank]*(decisive?1.11:1)*sqrt(b.weight);
    const angle=e.move==='launcher'||e.move==='anti'?-.97:e.move==='low'?-.04:
      e.air?.43:e.move==='throw'?.7:[-.16,-.32,-.47][rank]+b.tilt;
    c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
    if(e.y<157){c.beginPath();c.rect(-350,-318,700,325+e.y);c.clip()}
    c.globalAlpha*=fx*(1-p*p);
    // Lâmina que sai do punho, incluindo os contatos na ponta do alcance.
    if(front&&e.elo&&p<.61){
      const [x,y]=e.elo,len=Math.hypot(x,y);
      if(len>9){
        c.save();c.globalAlpha*=clamp(1-p/.61);c.rotate(Math.atan2(-y,-x));
        frisoSintonia(c,id,b,-len-3,len+14,4+rank*2,rank);c.restore();
      }
    }
    c.rotate(angle);
    if(!front){
      c.globalAlpha*=.45+.55*flash;
      glow(c,b.edge+'bd',0,0,r*1.71,r*1.37);
      if(rank||decisive)marcaSintonia(c,id,b,r,p,(8+rank*3)*fade);
    }else{
      const count=[5,7,9][rank]+(decisive?2:0);
      for(let i=0;i<count;i++){
        const j=e.seed+i*55;
        const a=i*TAU/count+(noise(j+9)-.5)*.42-(id===3?q*.92:0);
        const d=r*(.02+q*(.26+noise(j+13)*.21));
        const len=r*(.53+.76*noise(j+11))*(.86+.14*q)*sqrt(fade);
        const w=r*(.048+.064*noise(j+3))*fade;
        c.save();c.rotate(a);frisoSintonia(c,id,b,d,len,w,i);c.restore();
      }
      c.save();c.globalAlpha*=fade*fade*(.42+.58*flash);
      const l=r*(1.12+.54*q);
      ribbon(c,-l*.73,0,.18*l,-5,l,0,9+rank*4,b.edge);
      ribbon(c,-l*.77,0,.11*l,-6,l*.95,0,5+rank*2,b.white);
      poly(c,'#fff',-r*.46,0,-5,-4,0,-r*.57,4,-4,r*.67,0,5,4,0,r*.58,-4,4);
      if(decisive){
        const h=e.type==='punish'?-1.07:1.04;
        c.rotate(h);
        ribbon(c,-l*.62,0,0,0,l*.81,0,6,e.type==='punish'?'#ff83ab':'#ffdf8a');
        ribbon(c,-l*.79,0,0,0,l*.97,0,2,'#fff');
      }
      c.restore();
      for(let i=0;i<(5+rank*4)*fx;i++){
        const j=e.seed+18+i*73,a=(noise(j)-.5)*3.2;
        const d=r*(.29+q*(.89+noise(j+6)*1.26));
        const x=cos(a)*d,y=sin(a)*d+p*p*(id===2?49:18);
        const len=fade*(7+noise(j+3)*23);
        ribbon(c,x,y,x-cos(a)*len*.48,y-sin(a)*len*.5,x-cos(a)*len,y-sin(a)*len,2.12,i%2?b.edge:b.light);
        if(!(i%2))shard(c,id,x,y,a+(id===2?2*p:0),max(.04,len*.22),b.edge,b.light);
      }
    }
    c.restore();
  }

  function impactoForja(c,e,fx,flash,front){
    if(e.pincel)return V.AscensaoK.impact(c,e,fx,flash,front);
    const grau=pesoForja(e),forte=grau===2;
    const especial=e.type!=='hit'||e.last;
    const seco=e.type==='punish',contra=e.type==='counter';
    const fim=min(e.life,especial?16:[7,10,12][grau]);
    const p=clamp((e.age+.35)/fim);
    if(p>=1)return;
    const abre=1-(1-p)**3,brilho=1-p*p;
    const raio=[37,52,70][grau]*(especial?1.12:1);
    const ang=e.move==='launcher'||e.move==='anti'?-.98:e.move==='low'?-.07:
      e.air?.47:e.move==='throw'?.74:[-.15,-.32,-.64][grau];
    const rubra=seco?'#e92862':contra?'#f94717':'#e63718';
    const ouro=seco?'#ff9676':contra?'#ffe366':'#ffb13c';
    const luz=seco?'#fff4ec':'#fff4ad';
    c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
    if(e.y<68){c.beginPath();c.rect(-316,-315,632,322+e.y);c.clip()}
    c.rotate(ang);c.globalAlpha*=brilho*fx;
    if(!front){
      c.globalAlpha*=.35+.65*flash;
      glow(c,rubra+'a0',0,0,raio*1.66,raio*1.21);
      if(grau||especial){
        c.save();c.scale(.65,1);
        const r=raio*(.51+abre*.95);
        for(let i=0;i<2;i++){
          const a=i*PI+abre*.89-.33;
          crescent(c,r,forte?13:7,a,rubra);
          crescent(c,r+2,3.1,a-.12,ouro);
        }
        c.restore();
      }
    }else{
      // Reaproveita a animação de calor da luva como filamentos curtos.
      // A intensidade cai antes das faíscas e não cobre o rosto do rival.
      const calor=P.atlas?.[2]?.[(e.age+e.seed)&15];
      if(calor?.naturalWidth&&grau){
        c.save();c.scale(-1,1);
        c.globalAlpha*=(1-p)*(.49+.19*flash);
        c.drawImage(calor,-raio*1.76,-raio*.57,raio*2.04,raio*1.14);
        c.restore();
      }
      // A linha branca é local e curta. As pontas mais escuras continuam
      // visíveis sobre cenários claros, inclusive com flashes desligados.
      const n=[6,8,11][grau]+(especial?3:0);
      for(let i=0;i<n;i++){
        const seed=e.seed+i,a=i*TAU/n+.29*noise(seed);
        const x=cos(a),y=sin(a),f=raio*(.52+noise(seed+21)*.68);
        const r=f*(.8+abre*.48),d=f*(.03+abre*.49);
        const w=(1-p)*raio*(.06+.064*noise(seed+29));
        const ax=x*d,ay=y*d,bx=x*r,by=y*r;
        const ponta=(col,z,l)=>poly(c,col,ax,ay,x*(d+8)-y*z,y*(d+8)+x*z,bx*l,by*l,
          x*(d+13)+y*z*.58,y*(d+13)-x*z*.58);
        ponta('#4e132bc4',w*1.25,1.05);
        ponta(i%2?rubra:ouro,w,1);
        ponta(luz,w*.54,.81);
      }
      const comprimento=raio*(1.05+abre*.6),core=(1-p)**2;
      c.save();c.globalAlpha*=core*(.48+.52*flash);
      ribbon(c,-comprimento*.61,3,3,-4,comprimento,1,11+grau*6,rubra);
      ribbon(c,-comprimento*.65,3,2,-4,comprimento*.91,1,7+grau*3,luz);
      poly(c,'#fff',-raio*.41,0,-4,-4,1,-raio*.52,5,-4,raio*.69,0,6,4,-1,raio*.6,-4,4);
      c.restore();
      for(let i=0;i<(4+grau*4)*fx;i++){
        const s=e.seed+40+i,a=(noise(s)-.5)*2.92;
        const d=raio*(.32+abre*(.93+noise(s+5)*1.48));
        const x=cos(a)*d,y=sin(a)*d+p*p*26;
        const l=(1-p)*(7+noise(s+3)*24);
        ribbon(c,x,y,x-cos(a)*l*.46,y-sin(a)*l*.51,x-cos(a)*l,y-sin(a)*l,2.35,i%2?ouro:luz);
      }
    }
    c.restore();
  }


  // Lascas no mesmo sistema de profundidade, gravidade e sombras do palco.
  // O limite evita desalojar partículas já lançadas por outro personagem.
  function lascasQuique(pool,e){
    const piso=e.type==='groundBounce',k=energiaQuique(e),dir=e.dir||(e.x<1000?-1:1);
    const n=min(44-pool.length,Math.round((piso?13:10)*k*(perfil(e)?.weight??1)));
    const b=perfil(e),colors=b?[b.ink,b.dark,b.edge,b.light]:['#201935','#523346','#a26042','#ffd894'];
    for(let i=0;i<n;i++){
      const s=e.seed+71*i,lado=i%2?1:-1;
      const r=1.35+noise(s+2)*3.7,spread=noise(s+3);
      const x=e.x+(piso?lado*(8+spread*48):dir*(52+9*spread));
      const y=piso?r+noise(s+8)*8:max(r,e.y+lado*spread*48);
      const vx=(piso?lado*(2+6*spread):-dir*(1.9+6.2*spread))*k;
      const vy=(piso?3+noise(s+12)*8:noise(s+10)*13-6)*k;
      pool.push({x,y,z:noise(s+4)*23-11,vx,vy,vz:noise(s+7)*4-2,
        r,h:r*(.64+.58*noise(s+9)),yaw:i*2.4,roll:i*1.7,pitch:i*.57,
        spin:lado*(.17+noise(s+5)*.44),colors,ground:true,seed:s,age:0,life:26+floor(noise(s+17)*12)});
    }
  }
  // Nuvens desenhadas em camadas. A crista iluminada enrola para fora
  // da zona de contato e abre espaço para a silhueta durante a subida.
  function poeiraQuique(c,e,lado,front,u,k,piso){
    const b=perfil(e);
    const pos=1-(1-u)**2.4;
    const seed=e.seed+(lado<0?13:48)+(front?11:0);
    const escala=(front?.72:1)*(piso?1:.77)*k;
    const crescimento=.62+.58*pos;
    const x=(front?19:31)+(front?106:126)*pos;
    c.save();c.scale(lado*escala,escala);c.translate(x,-2-7*u);
    c.scale(crescimento,crescimento*(.82+.34*noise(seed)));
    c.globalAlpha*=(front?.71:.87)*(1-u*u);
    const altura=24+noise(seed+19)*21;
    const folga=altura*(.7+.31*pos);
    const g=c.createLinearGradient(0,-altura*1.45,0,1);
    g.addColorStop(0,(b?b.white:'#fff1c3'));g.addColorStop(.31,(b?b.light:'#ffc997'));
    g.addColorStop(.64,(b?b.dark:'#9b6256'));g.addColorStop(1,(b?b.ink+'80':'#52324980'));
    c.fillStyle=g;c.beginPath();c.moveTo(-73,0);
    c.bezierCurveTo(-39,-7,-37,-folga,-13,-folga*.76);
    c.bezierCurveTo(-14,-altura*1.43,27,-altura*1.54,30,-altura*.77);
    c.bezierCurveTo(57,-altura*.91,48,-7,74,-4);
    c.quadraticCurveTo(48,5,-73,0);c.fill();
    ribbon(c,-18,-folga*.62,0,-altura*1.64,29,-altura*.74,3.6,(b?b.light:'#ffe1a7'));
    ribbon(c,-51,-3,-4,-folga*.85,42,-3,7.6,(b?b.dark+'91':'#86495291'));
    ribbon(c,-69,0,20,-6,77,-1,2.2,(b?b.edge+'ab':'#f9bb76ab'));
    c.restore();
  }
  // O leque escapa pelas laterais do corpo. Na parede as lâminas altas
  // passam por trás da cabeça, mantendo a reação do rosto visível.
  function estaloQuique(c,e,pulso,fx,flash,front){
    const b=perfil(e);
    const piso=e.type==='groundBounce',n=front?9:13;
    c.save();c.globalAlpha*=pulso*(front?.84:1);
    for(let i=0;i<n*fx;i++){
      const j=e.seed+117*i+(front?49:0),d=i%2?1:-1;
      const dx=(piso||!front?55:29)*(.61+noise(j+2));
      const h=(piso?14:10)+(front?16:39)*noise(j+4);
      const x0=d*(6+noise(j+13)*24),x1=x0+d*dx*(1.86-.86*pulso);
      const y0=-1-4*noise(j+18),y1=-h*(1.55-.55*pulso);
      const w=pulso*(2+noise(j+11)*4);
      poly(c,(b?b.ink+'b8':'#632238b8'),x0,y0,x1,y1-2,x0+d*9,y0-w*1.75);
      poly(c,i%3?(b?b.edge:'#ff9029'):(b?b.light:'#ffd04d'),x0,y0,x1,y1,x0+d*12,y0-w*1.32);
      if(flash>.03){
        c.save();c.globalAlpha*=flash;
        poly(c,(b?b.white:'#fff5b5'),x0,y0,mix(x0,x1,.85),mix(y0,y1,.85),x0+d*8,y0-w*.63);c.restore();
      }
    }
    c.restore();
  }
  function ricocheteForja(c,e,fx,flash,front){
    const b=perfil(e);
    const piso=e.type==='groundBounce',k=energiaQuique(e),pausa=pausaQuique(e);
    const u=clamp((e.age+.35)/e.life),s=1-(1-u)**3;
    const pulso=clamp(1-e.age/(pausa+5*(b?.pace??1)));
    const dir=e.dir||(e.x<1000?-1:1);
    const raio=(piso?135:102)*(.46+.67*s)*k*(b?Math.sqrt(b.weight):1);
    c.save();c.translate(e.x,-e.y);
    // A mesma linha de contato é horizontal no chão e vertical na parede.
    // O espaço negativo da normal aponta de volta para o interior do palco.
    if(!piso){c.scale(dir,1);c.translate(69,0);c.rotate(-PI/2)}
    c.globalAlpha*=fx*k*(1-u*u);
    if(!front){
      oval(c,(b?b.ink+'72':'#34183372'),0,1,raio,7+3*pulso);
      if(flash&&pulso){
        c.save();c.globalAlpha*=flash*pulso;
        glow(c,(b?b.edge+'d8':'#ff5721d8'),0,-7,raio*1.93,66);
        glow(c,(b?b.light+'eb':'#ffc450eb'),0,-6,raio*1.3,28);c.restore();
      }
      for(const lado of [-1,1]){
        const x=lado*raio;
        ribbon(c,0,0,x*.61,-23-82*s,x*1.54,0,12*(1-u),(b?b.dark+'9c':'#85342a9c'));
        ribbon(c,0,-1,x*.63,-24-84*s,x*1.49,-1,5*(1-u),(b?b.light:'#ffbf55'));
      }
    }
    for(const lado of [-1,1]){
      if(!front||piso||lado<0)poeiraQuique(c,e,lado,front,u,k,piso);
      const x=lado*raio;
      if(front&&piso){
        ribbon(c,-lado*5,1,x*.6,-10-19*s,x*1.22,1,4.9*(1-u),(b?b.edge:'#ffaa40'));
        ribbon(c,0,0,x*.71,-7-21*s,x*1.32,-2,1.9*(1-u),(b?b.light:'#ffe6ae'));
      }
    }
    if(pulso)estaloQuique(c,e,pulso,fx,flash,front);
    if(!!front===piso&&pulso){
      c.save();c.globalAlpha*=pulso;
      ribbon(c,-raio*1.26,0,0,-4,raio*1.26,0,11,(b?b.edge:'#fb6418'));
      if(flash){
        c.globalAlpha*=flash;
        ribbon(c,-raio*1.34,0,0,-4,raio*1.34,0,4.7,(b?b.white:'#fff5b8'));
        ribbon(c,-28,1,0,-24,35,1,5.4,(b?b.white:'#fffadc'));
      }
      c.restore();
    }
    if(front){
      for(let i=0;i<(piso?17:13)*fx;i++){
        const j=e.seed+i*19,a=PI*(.06+.88*noise(j+3));
        const d=(.18+s)*(32+90*noise(j+15)),x=cos(a)*d,y=-sin(a)*d*(piso?.79:.64);
        if(b && i%3===0)shard(c,e.id,x,y,-a+u*(e.id===2?4:1),(.8+4.4*noise(j+51))*(1-u),b.edge,b.light);
        const cauda=(.08+.67*pulso)*(.58+.34*noise(j+5));
        const w=(.88+2.3*noise(j+8))*(1-u);
        ribbon(c,x,y,x*(1-.43*cauda),y*(1-.54*cauda),x*(1-cauda),y*(1-cauda),w,i%3?(b?b.edge:'#f88738'):(b?b.light:'#ffe490'));
      }
    }
    c.restore();
  }

  function acento19(c,e,fx,flash){
    if(!fx||!flash||!e.move||e.id!==0&&e.id!==3||V.movimentoReduzido())return;
    const guarda=blocks.has(e.type);
    if(!guarda&&(!impacts.has(e.type)||!e.damage))return;
    const q=e.age|0, stop=e.stop||5, peso=guarda?0:stop>=9?3:stop>=5?2:1;
    const fim=Math.min(stop+1,5+2*peso);
    if(q>=fim)return;
    const cor=guarda?'#93eaff':e.id===3?'#dfff64':'#ff9c2f';
    const tinta=guarda?'#23385b':e.id===3?'#203237':'#61182a';
    const n=5+peso*2, r=11+6*peso, avanco=q/(fim-1);
    c.save();c.translate(e.x,-e.y);c.scale(e.dir||1,1);
    c.globalAlpha*=Math.min(1,fx*flash*1.45)*(1-avanco*avanco);
    c.rotate((e.seed%12||0)*.052);
    // Contraste de dois quadros, fragmentos quebrados e saída curta.
    // O contorno continua atrás do brilho, sem véu sobre o resto da arena.
    for(let i=0;i<n;i++){
      c.save();c.rotate(i*6.283185/n+.21*Math.sin(i*5.4));
      const a=.57+.58*(.5+.5*Math.cos(3.78*i+.19*e.seed)),d=q<2?0:r*(.45+1.68*avanco)*a;
      const b=d+r*a*(q<2?1.65:1.08-avanco*.84),w=(1-avanco*.84)*(3+peso);
      c.beginPath();c.moveTo(d,-w*.38);c.lineTo(d+(b-d)*.33,-w);
      c.lineTo(b,0);c.lineTo(d,w*.6);c.closePath();
      c.lineWidth=q<2?2.3:1.3;c.strokeStyle=tinta;c.stroke();
      c.fillStyle=i%3===0||q===0?'#fff9da':cor;c.fill();c.restore();
    }
    if(q<2){
      c.fillStyle='#fffde5';c.beginPath();c.moveTo(-r*.65,0);c.lineTo(0,-r*.35);
      c.lineTo(r*.57,0);c.lineTo(0,r*.36);c.fill();
    }
    c.restore();
  }
  function transient(c,e,fx,flash,front) {
    if(V.Chama29?.impactOf(e)&&!blocks.has(e.type))return V.Chama29.burst(c,e,fx,flash,front);
    if(['reversal','burst','airTech','guardBreak'].includes(e.type))return V.Auge.defenseFx(c,e,fx,flash,front);
    if(e.type==='team')return;
    if(e.move==='team'&&e.damage>0&&impacts.has(e.type))return V.Convergencia.impact(c,e,fx,front,flash);
    if(e.type==='step'){(e.id?V.Afinidades:V.Fornalha)?.step(c,e,fx,front,flash);return}
    if(marcaForja(e)&&quiqueForja(e)){
      if(fx)ricocheteForja(c,e,fx,flash,front);
      return;
    }
    if(fx&&contatoLivre(e)){
      if(e.id&&e.pincel)V.Auge.impact(c,e,fx,flash,front);
      else if(e.id)impactoSintonia(c,e,fx,flash,front);
      else impactoForja(c,e,fx,flash,front);
      return;
    }
    if(V.luzElenco?.impacto(c,e,fx,front,flash))return;
    if(fx&&P.evento(e)){
      if(e.type==='special')return;
      if(impacts.has(e.type)&&e.damage>0){P.impact(c,e,fx,front,flash);return;}
    }
    const p=clamp(e.age/e.life), col=tint(e.id), hi=accent[e.id]||'#ffffff';
    const s = 1 - (1-p)**2;
    c.save(); c.translate(e.x,-e.y);
    if(['hit','counter','punish','block','perfect','parry','evade'].includes(e.type)) {
      if (front) sparks(c,e,p,fx);
    } else if(['super','special'].includes(e.type)) {
      if(!front) {
        const big=e.type!=='special';
        const r=(big?196:114)*(0.3+s*0.75);
        c.globalAlpha *= (1-p)*(0.48+0.52*fx);
        oval(c,col,0,0,r,r,5*(1-p)+1);
        oval(c,hi,0,0,r*1.1,r*1.1,1.7);
        if(big) {
          if(e.type==='super'&&featured(e.id)) {
            c.globalAlpha*=fx;
            for(let j=0;j<3;j++)
              crescent(c,r*1.05,12,(e.id===3?-s:s)+TAU*j/3,hi);
            c.restore();
            return;
          }
          c.rotate(-0.32);
          for(let i=0;i<3;i++) {
            c.rotate(PI/3);
            poly(c,i===0?hi:col,-480,0,-26,-12,525,0,16,13);
          }
          glow(c,col+'9f',0,0,r*1.73);
        }
      }
    } else if(e.type==='tag' || e.type==='assist') {
      if(!front) {
        c.globalAlpha*=1-p;
        c.scale(e.dir,1);
        for(let i=0;i<7;i++) {
          const x = (noise(i)-.5)*164;
          const h = (110+noise(20+i)*150)*s;
          poly(c,i%2?col+'91':hi+'a3',x,124,x-60,-h,x+12,124);
        }
        oval(c,col,0,122,50+s*75,8+s*12,3);
      }
    } else if(e.type==='ko' && front) {
      c.globalAlpha *= (1-p)*(0.23+0.77*flash);
      c.rotate(-0.17);
      poly(c,'#ff364e',-1200,2,-37,-9,1240,0,32,11);
      poly(c,'#fff',-1400,0,20,-4,1320,0,-30,5);
      oval(c,'#fff6d9',0,0,60+145*s,60+145*s,3);
    } else if(e.type==='dust' && !front) {
      c.scale(e.dir,1); c.globalAlpha*=(1-p)*fx;
      if(featured(e.id)) {
        const sun=e.id===0;
        for(let i=0;i<9*fx;i++) {
          const d=27+noise(18+i)*146;
          const h=(14+noise(30+i)*75)*sin(PI*p)-i;
          const x=-s*d;
          if(sun) {
            shard(c,0,x,-abs(h),-1.65-s,3+noise(i)*4,'#ff5b18','#ffde70');
          } else {
            ribbon(c,x-63,-h*.3,x-21,-h,x+34,-h*.43,2+i*.38,i%2?'#80ff96':'#d4fff5');
          }
        }
      }
      for(let i=0;i<6;i++) {
        const x=-(15+noise(i)*124)*s;
        const h = (4+noise(2+i)*21)*sin(p*PI);
        poly(c,i%2?'#fffadaab':'#ffd9a086',x-45,-h,x+24,0,x+2,-h*.26,x+9,-h*1.6);
      }
    }
    c.restore();
  }
  function lights(fight,events,actors) {
    const list=[];
    for(const e of events) {
      if(!impacts.has(e.type)&&!blocks.has(e.type)&&!dramatic(e)&&e.type!=='special')continue;
      const intensity=dramatic(e)?1.24:explosive(e)?1:e.type==='special'?0.72:0.52;
      const col=blocks.has(e.type)?(e.type==='block'?'#5bdeff':'#7bffcd'):e.endeavor?'#ff6816':tint(e.id);
      list.push({x:e.x,y:e.y,col,owner:e.id,asc:contatoForja(e),power:intensity*(1-e.age/e.life)**1.6});
    }
    for(const f of actors) {
      if(f.state!=='attack'||!f.move||unconfirmed(f))continue;
      {const tip=V.AscensaoK?.emitter(f,actors[1-f.side]);if(tip)list.push(tip)}
      const m=f.move, big=finishers.has(m.id);
      if(!big && !['rush','skill','special'].includes(m.id))continue;
      const phase=f.t-m.startup, strength=1-clamp((phase-m.active)/10);
      if(strength<=0)continue;
      if(f.endeavor){list.push({x:f.x+f.dir*110,y:f.y+151,col:'#ff6b17',power:strength*(big?1.1:.72),asc:true,owner:0});continue}
      if(P.aplica(f)){list.push({...P.light(f,strength),asc:true,owner:f.id});continue;}
      const custom=featured(f.id)&&m.id==='super';
      const w=custom?mix(12,145,clamp((phase+2)/4)):phase<0?39:min(m.range*0.52,282);
      const col=custom?(f.id===0?'#ff912d':'#74ffbc'):tint(f.id);
      list.push({x:f.x+f.dir*w,y:f.y+118,col,power:strength*(big?1.12:0.61),asc:!big,owner:f.id});
    }
    for(const p of fight.projectiles)if(p.move?.id!=='sol')list.push({x:p.x,y:p.y,col:tint(p.id),power:0.60,asc:true,owner:p.id});
    return list.sort((a,b)=>b.power-a.power).slice(0,4);
  }
  function nearestLight(list,f) {
    let out=null;
    for(const l of list) {
      const distance=Math.hypot(l.x-f.x,l.y-f.y-114);
      const power=l.power*clamp(1-distance/544,0,1);
      if(power>(out?.power||0))out={...l,power};
    }
    return out;
  }
  function speedLines(c,e,x,y,p,amount) {
    c.save();c.translate(x,y);
    c.globalAlpha*=amount*(1-p);
    const col=tint(e.id);
    for(let i=0;i<76;i++) {
      const a=TAU*i/76+noise(i+e.seed)*0.12;
      const dx=cos(a),dy=sin(a);
      const reach=max(48,min(((dx>0?WIDTH:0)-x)/dx,((dy>0?HEIGHT:0)-y)/dy));
      if(reach<290)continue;
      const tip=reach*mix(0.38,0.94,noise(121+i))+70*p;
      const width=mix(0.7,10,noise(i+19))*sqrt(reach/810);
      const tail=reach+65;
      const hue=i%7===0?col+'c9':i%4===0?'#fff7cfde':'#05072095';
      poly(c,hue,dx*tip,dy*tip,dx*tail+dy*width,dy*tail-dx*width,
        dx*tail-dy*width,dy*tail+dx*width);
      if(i%4===0)line(c,hue,1.4,dx*tip-4*dy,dy*tip+4*dx,dx*tail-12*dy,dy*tail+12*dx);
    }
    c.restore();
  }
  function pressure(c,cam,event,fx,flash) {
    if(!event||!fx)return;
    const p=clamp((event.age+1)/min(event.life,18));
    const big=explosive(event)||dramatic(event);
    const r=(big?305:159)*sqrt(cam.z)*(1-(1-p)**2.1);
    const x=800+(event.x-cam.x)*cam.z,y=cam.y-event.y*cam.z;
    const col=blocks.has(event.type)?'#87ffde':tint(event.id);
    const strength=fx*(1-p)*(big?1:0.55);
    if(strength<0.05)return;
    c.save();
    if(P.evento(event)&&impacts.has(event.type)){c.restore();return;}
    if(big) speedLines(c,event,x,y,p,fx*(0.48+0.52*flash));
    c.translate(x,y);c.rotate(event.dir*p*0.68);c.scale(1,0.89);
    c.globalAlpha*=strength;
    oval(c,col+'62',0,0,r,r,4.2);
    for (let i=0;i<11;i++) {
      const angle=i*TAU/11, start=angle-0.21,end=angle+0.18;
      const a=r*(1+noise(i)*0.04);
      ribbon(c,cos(start)*a,sin(start)*a,cos(angle)*a*1.04,sin(angle)*a*1.04,
        cos(end)*a,sin(end)*a,3.3+noise(i+20)*6,i%2?col:'#fff6d5');
    }
    c.restore();
  }
  function comet(c,e,fx,front) {
    if(contatoForja(e))return;
    if(P.evento(e)||V.luzElenco?.evento(e))return;
    if(!fx||!impacts.has(e.type))return;
    const p=clamp((e.age+0.4)/e.life);
    const col=tint(e.id), hi=accent[e.id];
    const radius=(explosive(e)?190:117)*(0.54+0.86*sqrt(p));
    c.save();c.translate(e.x,-e.y);c.scale(e.dir,1);
    c.globalAlpha*=fx*(1-p*p)*(front?0.76:0.98);
    c.rotate(['launcher','anti'].includes(e.move)?-0.94:-0.31);
    if(!front) {
      for(const s of [-1,1]) {
        ribbon(c,-radius*0.66,s*59,0,-s*65,radius*1.35,s*0.21*radius,26,col+'9a');
        ribbon(c,-radius*0.77,s*43,0,-s*42,radius*1.4,s*0.21*radius,8,hi);
      }
    } else {
      for(let i=0;i<4;i++) {
        const a=i*TAU/4+0.66*p+noise(i)*0.69;
        const start=a-0.51, end=a+0.51;
        const r=radius*(0.54+noise(i*37)*0.31);
        ribbon(c,cos(start)*r,sin(start)*r,cos(a)*r*1.28,sin(a)*r*1.28,
          cos(end)*r,sin(end)*r,6*(1-p)+1,i%2?hi:col);
      }
    }
    c.restore();
  }
  function vignette(c,event,fx,flash) {
    const p=event.age/event.life;
    const col=tint(event.id);
    const a = (1-clamp((p-0.35)/0.65)) * (0.28+fx*0.46+flash*0.26);
    c.save(); c.globalAlpha *= a;
    rect(c,'#050524ad',0,0,WIDTH,HEIGHT);
    c.translate(800,474); c.scale(event.dir,1); c.rotate(-0.11);
    for(let i=0;i<46*fx;i++) {
      const y=(noise(i+22)-0.5)*970;
      const w=(noise(3+i)*8+1)*(i%7===0?2:1);
      const x=(i%2?1:-1)*(800+noise(170+i)*200);
      const len=(80+noise(100+i)*550)*(0.3+0.84*(1-p));
      poly(c,i%4===0?'#ffffffae':col+'bc',x*1.2,y-w,x*1.2,y+w,x-Math.sign(x)*len,y);
    }
    c.restore();
  }
  function surface(w,h) {
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    return el.getContext('2d');
  }
  // Uma superfície por vaga. A mesma pose alimenta a luz e o smear do movimento.
  const spriteBox=[-300,-355,600,435];
  class FighterLayer {
    prepare(f,other,time,tick,fx,light,flash,opening,medir=false) {
      if(this.fluxo)this.fluxo.power=0;
      this.options ||= {};
      this.options.mirrorSkin=f.side===1&&f.id===other.id&&!!f.endeavor===!!other.endeavor;
      this.options.separation=abs(f.x-other.x);
      // Na carga, o recorte azul está pronto no atlas. O desenho direto
      // evita reamostrar a pose na camada de 1,8× antes do close da câmera.
      const plasma=f.move?.id==='sol'&&f.t<f.move.startup-2&&(!light||light.sol);
      if(opening||unconfirmed(f)||plasma) {
        this.active=false;
        return;
      }
      const energy=fx*flash*(V.Tempera?.flash(f)||0);
      // Comprimir só o pico da luz sobre a vítima. A mesma intensidade
      // alimenta a mistura do Pixi e a alternativa Canvas, sem clarear o fundo.
      const pulse=energy<=.22?energy:.22+(energy-.22)*.42;
      const flow=V.Fluxo?.preparar(this,f,fx);
      this.active=true;
      const compact=V.Eclipse?.bodies&&V.prefs.adaptive;
      const b=this.body=compact?(this.small||=surface(600,435)):(this.full||=surface(1080,783));
      const k=b.canvas.width/600;
      // Sem reflexos duplicados, a maioria das poses usa só o atlas no Pixi.
      // As técnicas compostas ainda podem pedir a superfície completa.
      const direct=!medir&&V.Eclipse?.bodies&&!f.epicentre&&!other.epicentre&&
        !opening&&!unconfirmed(other)&&other.move?.id!=='sol'&&!f.estopim&&!other.estopim&&
        (!flow||this.fluxo.compact);
      if(!direct)b.clearRect(0,0,b.canvas.width,b.canvas.height);
      b.save();b.setTransform(k,0,0,k,300*k,355*k);
      if(V.Eclipse?.bodies){
        if(V.Eclipse.skin.capture(b,f,time,this.options,pulse,direct)){b.restore();return}
      }else V.drawFighter(b,f,time,this.options);
      const row=V.Eclipse?.bodies&&V.Eclipse.skin.rows[f.side];
      if(!(row?.simple&&row.count===1&&light?.asc)){
        if(light?.asc)V.AscensaoK?.relight(b,f,light,fx,flash);
        else if(light&&!(light.sol&&f.move?.id==='sol'&&!f.spent))V.Prisma.luz(b,f,light,fx,flash);
      }
      if(pulse>0){
        // Realce restrito à silhueta, com transparência e sem alterar o fundo.
        b.globalCompositeOperation="source-atop";
        b.globalAlpha=Math.min(.77,pulse);
        b.fillStyle=V.Tempera.member(f.recoil)?.white||"#fffdf7";
        b.fillRect(-300,-355,600,435);
      }
      b.restore();
    }
    draw(c,f,light,fx,flash) {
      const b=this.body.canvas;
      const gpu=V.Eclipse?.actor(c,f,b,light);
      if(!gpu)c.drawImage(b,...spriteBox);
      if(f.id===0)V.luzKairo?.(c,f,b,fx,flash,light,gpu);
      else V.luzElenco?.(c,f,b,fx,flash,light,gpu);
      if(gpu)return;
      if(!fx || !light||light.sol&&f.move?.id==='sol'&&!f.spent)return;
      const a=light.power*fx*flash;
      if(a<0.025)return;
      const offset=light.x-f.x;
      const facing=(offset===0?1:Math.sign(offset))*f.dir;
      const d=(1.5+4.5*a);
      const m=this.light||=surface(600,435);
      m.save();m.clearRect(0,0,600,435);
      m.drawImage(b,0,0,600,435);
      m.globalCompositeOperation='source-in';
      const hue=m.createLinearGradient(300+facing*100,70,300-facing*82,324);
      hue.addColorStop(0,'#fffdf5');hue.addColorStop(0.52,light.col);hue.addColorStop(1,light.col+'44');
      rect(m,hue,0,0,600,435);
      m.globalCompositeOperation='destination-out';m.globalAlpha=0.86;
      m.drawImage(b,-d*facing,(light.y-f.y-120)*0.014+d*0.4,600,435);
      m.restore();
      c.save();c.globalCompositeOperation='lighter';
      c.globalAlpha*=clamp(a*1.38);
      c.drawImage(m.canvas,...spriteBox);
      c.restore();
    }
  }
  function ribbon(c,x,y,ax,ay,bx,by,thick,color) {
    const dx=bx-x,dy=by-y,d=Math.hypot(dx,dy)||1;
    const nx=-dy/d*thick,ny=dx/d*thick;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(ax+nx,ay+ny,bx,by);
    c.quadraticCurveTo(ax-nx,ay-ny,x,y);
    c.fillStyle=color;c.fill();
  }
  function character(c,f,time,other,fx,assist=false,layer=null,light=null,flash=0) {
    c.save(); c.translate(f.x,-f.y); c.scale(f.dir,1);
    if(f.state==='enter' || f.state==='exit') {
      const t=clamp(f.t/11);
      c.globalAlpha*= f.state==='enter' ? 0.25+t*0.75 : 1-0.81*t;
      c.translate(f.state==='enter' ? -40*(1-t) : -39*t,0);
    }
    if (assist) {
      c.globalAlpha *= 0.82;
      c.translate(0,-9); c.scale(0.92,0.92);
    }
    if(f.shield>0) {
      oval(c,'#c29aff3d',3,-111,95,129);
      oval(c,'#ead4ff',3,-111,95,129,2.8);
    }
    if(layer?.active) layer.draw(c,f,light,fx,flash);
    else V.drawFighter(c,f,time,{mirrorSkin:f.side===1 && f.id===other.id&&!!f.endeavor===!!other.endeavor,separation:abs(f.x-other.x)});
    if (assist) {
      const col=f.side===0?'#ff9175':'#87e4ff';
      poly(c,outline,-19,-270,19,-270,0,-251);
      poly(c,col,-13,-267,13,-267,0,-255);
    }
    c.restore();
  }
  const lives={burst:21,guardBreak:23,airTech:14,reversal:16,step:18,wallBounce:19,groundBounce:21,hit:12,block:13,perfect:19,counter:16,punish:16,parry:18,evade:13,
    super:26,team:32,special:14,assist:15,tag:19,ko:25,dust:13};
  function positions(fight) {
    if(fight.orbitaDraw)return fight.orbitaDraw.cast;
    const chegada=V.Cartum?.entrar(fight);if(chegada)return chegada;
    const a=fight.active(0), b=fight.active(1);
    // Abertura das pernas e ponto de contato seguem a mesma correção
    // visual. As distâncias de jogo permanecem no sistema de colisões.
    if(fight.grip||a.move?.id==='grab'||b.move?.id==='grab')return [a,b];
    const stanceGap=(a.id===2||b.id===2)?220:204;
    const spread=max(0,stanceGap-abs(a.x-b.x))*.43*clamp(1-abs(a.y-b.y)/165);
    if(!spread)return [a,b];
    // A base não pode sair do palco ao receber um golpe no canto. O lado
    // livre absorve a abertura restante. Preserva o espaço entre desenhos.
    const offset=a.x<b.x?-spread:spread;
    const left=min(a.x+offset,b.x-offset),right=max(a.x+offset,b.x-offset);
    const move=max(0,V.rules.margin-left)-max(0,right-(V.rules.width-V.rules.margin));
    return [{...a,x:a.x+offset+move},{...b,x:b.x-offset+move}];
  }
  // Mantém a ordem dos efeitos vivos sem alocar três listas por passo.
  const advanceAge=e=>++e.age<e.life;
  const depthOrder=(a,b)=>a.z-b.z;
  function advanceEffects(list,advance){
    let kept=0;
    for(let i=0;i<list.length;i++){
      const effect=list[i];
      if(advance(effect))list[kept++]=effect;
    }
    list.length=kept;
  }
  class Arena {
    constructor(stageIndex,background) {
      this.stage=Number.isInteger(stageIndex)&&stageIndex>=0&&stageIndex<(V.stages?.length||2)?stageIndex:0;
      this.bg=background;
      this.camera=null;
      this.events=[];
      this.shake=0;
      this.tick=0;
      this.motion=clamp(V.prefs?.shake??0.6);
      this.pieces=[];
      this.scars=[];
      this.lastY=[0,0];
      this.layers=null;
      this.lens=null;
      this.stageLayer=new WorldLayer();
      this.ambiente=V.Paisagens?.create(this.stage);
      this.esteira=V.Esteira36?new V.Esteira36():null;
    }
    // Apenas o desfecho da última barra de vida do combate.
    ritmoFinal(){
      const k=this.rupturaKO;
      if(!k)return .47;
      const u=clamp((this.tick-k.born-3)/19);
      if(!k.id)return .31+.62*u*u*(3-2*u);
      const v=perfisRuptura[k.id].ko;return v+(.93-v)*u*u*(3-2*u);
    }
    groundStrike(e) {
      const seed=this.tick*103+e.id;
      this.scars.push({x:e.x,id:e.id,age:0,life:92,seed});
      if(this.scars.length>4)this.scars.shift();
      debris(this.pieces,e,seed,true);
    }
    consume(fight) {
      this.tick++;
      V.Eclipse?.contact(this,fight);
      this.ambiente?.advance();
      V.Tecidos?.step(this,fight);
      this.esteira?.atualizar(fight);
      this.shake *= 0.74;
      advanceEffects(this.events,advanceAge);
      advanceEffects(this.pieces,integrate);
      if(this.pieces.length>1)this.pieces.sort(depthOrder);
      advanceEffects(this.scars,advanceAge);
      const actors=positions(fight);
      for (const e of fight.events) {
        if(!e.toque)V.LuzR2?.capture(this,e);
        if(e.type==='freioR2'||e.type==='escolaR2'){
          this.avisosR2??=[null,null];
          this.avisosR2[e.side]={text:e.text+(e.custo?'  −1':''),ate:this.tick+33};
        }
        if(e.type==='crush')this.shake=max(this.shake,9);
        if(e.move==='estopim'&&impacts.has(e.type)){this.ambiente?.impact(e);continue}
        if(e.type==='clash'&&e.move==='sol')this.ambiente?.impact(e);
        // A descarga e a defesa do Sol já têm pulsos próprios, mas ainda
        // podem atingir o cenário e confirmar um nocaute normalmente.
        if(e.move==='sol'&&(impacts.has(e.type)||blocks.has(e.type)||e.type==='special')){
          if(e.type!=='special')this.ambiente?.impact(e);
          continue;
        }
        if (!lives[e.type] || (quiqueForja(e)&&!marcaForja(e))) continue;
        const side=e.side===1 ? 1 : 0, f=actors[side];
        const struck=impacts.has(e.type)||e.type==='block'||e.type==='perfect';
        const target=struck?1-side:side;
        const shift=e.type==='assist'||e.move==='link'?0:actors[target].x-fight.active(target).x;
        const event={...e,dir:e.dir||f.dir,x:e.x===undefined?f.x:e.x+shift,
          y:e.y??f.y+125,id:e.id??f.id,life:lives[e.type],age:0,seed:this.tick*31+side*57};
        if(marcaForja(e)&&quiqueForja(e)){
          event.x=e.x;
          lascasQuique(this.pieces,event);
        }
        // Posição desenhada das luvas e da bota nas três extensões da
        // Brasa. Nenhuma alteração na colisão, contato aéreo ou rasteiro.
        if(e.id && contatoLivre(e))pontoSintonia(event,f,actors[target]);
        if(e.id===0&&contatoForja(e)&&!e.air&&!f.y&&!actors[target].y&&!actors[target].low&&
            e.y>105&&V.prefs.style===0&&(actors[target].x-f.x)*event.dir>0){
          const ponta=e.move==='light'?[141,184]:e.move==='medium'?[160,180]:
            e.move==='heavy'?[181,196]:null;
          if(ponta){
            const dx=clamp((event.x-f.x)*event.dir-ponta[0],-18,18);
            event.x=f.x+event.dir*(ponta[0]+dx*.35);event.y=ponta[1];
            event.extensao=true;
          }
        }
        if(e.id===0&&contatoForja(e)&&e.air&&V.prefs.style===0&&['light','medium','heavy'].includes(e.move)){
          const hand=e.move==='light',boot=e.move==='heavy';
          event.x=actors[target].x-event.dir*(hand?13:24);
          event.y=clamp(f.y+(hand?173:boot?110:134),actors[target].y+34,actors[target].y+201);
        }
        if(contatoIntegral(event)){
          if(e.id)pontoIntegral(event,f,actors[target]);
          else if((e.move==='launcher'||e.move==='anti') && V.Ruptura?.upper && V.prefs.style===0){
            const tip=V.Ruptura.upper(e.move,abs(actors[target].x-f.x));
            event.x=f.x+event.dir*tip.x;event.y=f.y+tip.y;event.extensao=true;
          }
          event.rupturaEnd=e.ender?e.move:f.rupturaEnd||false;
          if(event.last && fight.winner===side && !fight.practice && !fight.transition){
            event.rupturaKO=true;
            this.rupturaKO={...event,born:this.tick};
          }
        }
        if(blocks.has(e.type))event.guardId=actors[target].id;
        if(e.altura&&blocks.has(e.type)&&e.defensor!=null){const d=actors[target];event.y=d.y+(e.altura==='low'?62:e.altura==='high'?189:138);event.x=d.x+d.dir*(e.type==='perfect'?76:53)}
        if(V.prefs.style===0&&e.move==='super'&&featured(e.id)&&impacts.has(e.type)&&
          !f.y&&!actors[target].y&&!actors[target].low){
          // Só o efeito acompanha o desenho. O ponto de colisão original permanece em e.
          event.x=actors[target].x;
          event.y=contactHeight(e.id);
        }
        const ajustado=f.endeavor&&struck?V.Cartum?.Convidado28?.alinhar(event,f,actors[target]):e.toque&&V.ContatoVisual?.alinhar(event,f,actors[target]);
        if(!ajustado&&contatoForja(e))V.AscensaoK?.align(event,f,actors[target]);
        if(e.toque)V.LuzR2?.capture(this,event);
        this.events.push(event);
        this.ambiente?.impact(event);
        if(impacts.has(e.type)) {
          if(!P.evento(event))debris(this.pieces,event,event.seed);
          if(!P.evento(event)&&explosive(event) && !actors[target].y && actors[target].hp>0) this.groundStrike(event);
        }
        if(e.type==='ko'&&!f.y)this.groundStrike(event);
        const power = e.type==='team' || e.type==='ko' ? 10 :
          ['counter','punish','super'].includes(e.type) ? 7 :
          e.type==='hit' ? clamp((e.damage||65)/15,3,9) :
          e.type==='block' ? 2 : 0;
        this.shake=max(this.shake,power);
      }
      for (let i=0;i<2;i++) {
        const f=actors[i];
        const landing=this.lastY[i]>0&&!f.y;
        this.lastY[i]=f.y;
        if(landing && (f.state==='knockdown'||f.state==='ko')) {
          this.groundStrike(f);
          this.shake=max(this.shake,4);
        }
        if ((landing&&!primeiroQuique(fight,fight.active(i))) || !fight.stop && f.t===1 && ['dash','jump'].includes(f.state)) {
          this.events.push({x:f.x,y:0,dir:f.vx?Math.sign(f.vx):f.dir,
            pouso:landing,passo:f.state==='dash',peso:landing?Math.min(1,Math.abs(this.ultimoVY?.[i]||0)/20):0,
            id:f.id,age:0,life:lives.dust,type:'dust'});
        }
        (this.ultimoVY??=[0,0])[i]=f.vy;
      }
      if (this.events.length>32) this.events.splice(0,this.events.length-32);
      this.follow(fight);
      V.CameraR2?.update(this,fight);
    }
    follow(fight) {
      const a=fight.active(0), b=fight.active(1);
      // Abra o campo antes da entrada das reservas, incluindo o centro
      // da arena no enquadramento sem tirar o nocaute da tela.
      const join=fight.transition?clamp((43-fight.transition)/38):0;
      const l=min(a.x,b.x), r=max(a.x,b.x);
      const left=min(l,mix(l,800,join)), right=max(r,mix(r,1200,join));
      const gap=right-left;
      const air=max(0,a.y,b.y);
      const cine=this.events.find(e=>e.type==='ko') || this.events.find(dramatic) ||
        this.events.find(e=>impacts.has(e.type)&&explosive(e));
      const reduzido=this.ambiente?.reduzido();
      const intensity=cine&&this.cinema!==false&&!reduzido?this.motion*clamp((1-cine.age/cine.life)*1.33):0;
      const punch=intensity*(cine?.type==='ko'?0.48:cine&&dramatic(cine)?0.35:0.17);
      // Uma pequena antecipação baseada na velocidade atual evita trancos
      // quando a cabeça de quem salta se aproxima do placar.
      const projected=max(air,a.y+max(0,a.vy||0)*2.4,b.y+max(0,b.vy||0)*2.4);
      const top = fight.practice ? 233 : 176;
      // Antecipação curta na direção da dupla. Em uma arrancada a câmera
      // abre espaço antes do cruzamento e respeita os limites de visibilidade.
      const livre=this.cinema&&!reduzido&&!fight.stop&&!fight.transition;
      const ritmo=livre?this.motion:0;
      const grip=fight.grip;
      const launch=air>36&&(a.recoil||b.recoil);
      const fator=launch?2.05:grip?.55:1.38;
      const lead=clamp((a.vx+b.vx)*fator,-28,28)*ritmo;
      let abertura=0;
      if(livre&&fight.projectiles?.length>1){
        for(const p of fight.projectiles)if(p.kind==='shot'&&p.x>left&&p.x<right){
          for(const q of fight.projectiles)if(q.kind==='shot'&&p.side!==q.side&&q.dir===-p.dir&&
            (q.x-p.x)*p.dir>0&&abs(q.y-p.y)<p.r+q.r){
            abertura=max(abertura,.092*clamp(1-abs(q.x-p.x)/520));
          }
        }
      }
      const drive=clamp((abs(a.vx-b.vx)-7)/18)*ritmo;
      const pulso=this.ambiente?.heat??0;
      const targetY=722 + clamp(projected/240)*39+9*intensity;
      const targetScale = min(1.61+punch-drive*.074+pulso*.045*ritmo - clamp((gap-195)/730)*0.37
        +ritmo*((grip?.034:0)-(launch?.036:0)-abertura),
        1200/max(1,gap),(targetY-top-18)/(projected+268));
      const previous = this.camera;
      const z = previous ? min(
        mix(previous.z,targetScale,previous.z>targetScale ? 0.23 : 0.11+intensity*0.119),
        (targetY-top)/(air+269),1300/max(1,gap)) : targetScale;
      const y = previous ? max(mix(previous.y,targetY,0.15),top+(air+269)*z) : targetY;
      const margin=min(1000,800/z-184);
      const focus=(left+right)/2+lead;
      const center=clamp(focus+(cine?clamp(cine.x-focus,-178,178)*0.27*intensity:0),margin,2000-margin);
      const x = clamp(previous ? previous.x+clamp((center-previous.x)*0.16,-29,29) : center,
        right-650/z,left+650/z);
      this.camera={x,y,z};
      V.Sol?.follow(this,fight);
    }
    draw(c,fight,time,opts={}) {
      if(fight.orbita37&&V.Vendaval37)fight=V.Vendaval37.actors(fight);
      this.motion=clamp(opts.shake??1);
      this.cinema=opts.cinema!==false;
      if(!this.camera) this.follow(fight);
      if(V.game?.intro>75 && V.game.fight===fight && V.Entradas?.draw(c,V.game,this,time,opts)){V.Eclipse?.hide();return}
      const fx=clamp(opts.effects??1), flash=clamp(opts.flash??1);
      if(fight.superFreeze?.solar&&V.Estopim?.repaint(c,this,fight,fx,flash))return;
      V.Eclipse?.begin(c,this,fight,fx,flash);

      let acento=null;
      for(let i=this.events.length-1;i>=0;i--){
        const e=this.events[i];
        if(finishers.has(e.move)||finishers.has(e.type)||impacts.has(e.type)&&!contatoForja(e))break;
        if(contatoForja(e)||marcaForja(e)&&quiqueForja(e)){acento=e;break}
      }

      const supers=finishers.has(fight.active(0).move?.id)||finishers.has(fight.active(1).move?.id);
      const ultimo=this.rupturaKO;
      if(!acento && ultimo && this.tick-ultimo.born<23 && fight.winner===ultimo.side && !supers && this.cinema)
        acento={...ultimo,age:this.tick-ultimo.born};
      const rubro=!supers && contatoIntegral(acento);
      const kick=this.shake*this.motion*(rubro||this.ambiente?.reduzido()?0:acento?.32:1);
  
      const base=cameraForja(this.camera,acento,fight,this.motion,this.cinema);
      const actors=positions(fight);
      const sol=this.solView&&V.Sol.plan(this,fight,base,actors,fx,flash);
      const view=V.Epicentro.camera(fight,V.EclipseArena?.camera(this,sol?sol.cam:base)??(sol?sol.cam:base),this.motion,this.cinema);
      const pres=V.Estopim?.camera(fight,view,this.motion,this.cinema)??view;
      let scene=V.CameraR2?.frame(this,fight,pres)??pres;
      if(fight.orbitaDraw)scene=V.Vendaval37.lens(fight,scene);
      const cam=V.Chama29?.camera(scene,this,fight)??scene,project=projection(cam);
      this.r2View=cam;
      if(rubro&&this.cinema&&acento.rupturaKO)poseFinalIntegral(actors,acento);
      const [a,b]=actors;
      const cine=this.events.find(e=>e.type==='ko') || this.events.find(dramatic);
      const shock=this.events.find(e=>e.type==='ko'||e.type==='perfect') ||
        this.events.find(e=>impacts.has(e.type)&&e.age<12) || cine;
      const emitters=fx?lights(fight,this.events,actors):[];
      if(fx)V.LuzR2?.light(this,fight,actors,emitters);
      if(sol&&fx)V.Sol.lights(sol,fight,emitters);
      const rim=actors.map(f=>nearestLight(emitters,f));
      const layers=fx?(this.layers||=[new FighterLayer(),new FighterLayer()]):null;
      if(layers) {
        const opening=this.cinema&&fight.stop>10&&actors.some(f=>featured(f.id)&&f.move?.id==='super'&&f.landed);
        const lab=fight.inspector?.hold?fight.inspector:null;
        layers[0].prepare(a,b,time,this.tick,fx,rim[0],flash,opening,!!lab?.diretos?.[0]);
        layers[1].prepare(b,a,time,this.tick,fx,rim[1],flash,opening,!!lab?.diretos?.[1]);
      }
      if(fight.inspector?.hold)fight.inspector.medir?.(actors,layers,time,this.events);
      V.Eclipse?.prepared(actors,layers);
      c.save();
      if(sol){c.save();V.Sol.tilt(c,cam,true)}
      // Uma única fase visual por passo, inclusive no inspetor e na retomada.
      const tempoAmbiente=this.ambiente?(this.ambiente.reduzido()?0:this.ambiente.clock/60):time;
      // Aquecer os lutadores sem amostrar a pintura e os galhos antes
      // de estabelecer a resolução da partida.
      const preparando=V.Eclipse?.preparando;
      if(!preparando||this.prepararPalco)this.stageLayer.present(c,this,cam,fx,tempoAmbiente,opts.contrast,fight,sol);
      if(this.stage<2)drift(c,this.stage,cam,tempoAmbiente,fx,false);
      if(sol){
        c.restore();
        if(sol.dark>.001)rect(c,'rgba(8,9,34,'+sol.dark+')',0,0,1600,900);
        V.Sol.tilt(c,cam,false);
      }
      if(cine&&this.cinema) vignette(c,cine,fx,flash);
      V.EclipseArena?.planes(c,this,cam,emitters,fx,flash,tempoAmbiente,opts.contrast);
      V.AmbienteVivo?.reagir(c,this.ambiente,cam,emitters,fx,flash,opts.contrast);
      V.R30?.shade(c,fight,this);
      pressure(c,cam,shock,shock&&contatoLivre(shock)?fx*[.16,.32,.69][pesoForja(shock)]:fx,flash);
      c.save();
      V.Epicentro.sky(c,fight,fx,flash);
      c.translate(800+sin(2.46*this.tick)*kick,cam.y+cos(2.24*this.tick)*kick*0.55);
      c.scale(cam.z,cam.z); c.translate(-cam.x,0);

      V.Epicentro.back(c,fight,actors,fx,flash);
      if(rubro&&this.cinema&&flash&&fx)quadroIntegral(c,acento,fx*flash*(fight.practice?.72:1));
      const pinceladas=fx && !supers ? actors.map((f,i)=>pincelIntegral(f,actors[1-i])) : null;
      this.r2Pincel=pinceladas;
  
      if(layers) {
        if(!V.Eclipse?.bodies)V.EclipseArena?.reflect(c,this,actors,layers,fx,rim,flash);
        for(const e of this.scars)fracture(c,project,e,fx);
      }
      shadow(c,a,rim[0],fx,flash);shadow(c,b,rim[1],fx,flash);
      V.LuzR2?.field(c,fight,fx,this.tick);
      if(fx)V.ContatoVisual?.fundo(c,this,fight,actors,fx,flash);
      if(fx&&fight.orbitaDraw)V.Vendaval37.paint(c,fight,false);
      if(fx)this.esteira?.desenhar(c,fight,actors,fx);
      if(fx)V.LuzR2?.paint(c,this,fight,actors,fx,flash,false);
      V.Eclipse?.world(c,actors,rim);
      for(const f of actors)V.Chama29?.draw(c,f,fight,fx,flash,false);
      for(const f of fight.assists)V.Chama29?.draw(c,f,fight,fx,flash,false);
      V.Estopim?.paint(c,fight,actors,fx,flash,false);
      if(sol)V.Sol.paint(c,fight,sol,false);
      for (const e of this.events) {
        transient(c,e,fx,flash,false);
        comet(c,e,fx,false);
      }
      fragments(c,project,this.pieces,fx,false);
      if(layers) {
        for(let i=0;i<2;i++){
          V.Fluxo?.desenha(c,layers[i],actors[i],fx);
        }
      }

      if(pinceladas)for(const f of actors){
        const golpe=rubro&&acento.side===f.side&&f.landed&&acento.move===f.move?.id?acento:null;
        rastroIntegral(c,f,pinceladas[f.side],golpe,fx,flash,false);
      }
  
      for (const f of fight.assists) {
        skillAura(c,f,time,fx,false,flash,this.tick);
        V.Fluxo?.membro(c,f,fx);
        character(c,f,time,f.side===0?b:a,fx,true);
        skillAura(c,f,time,fx,true,flash,this.tick);
      }
      for(const f of actors) {
        V.Fluxo?.membro(c,f,fx,layers?.[f.side]);
        skillAura(c,f,time,fx,false,flash,this.tick);
      }
      const over=fight.grip?actors[1-fight.grip.s]:a.move && !b.move ? a : b;
      const under=over===a ? b : a;
      character(c,under,time,over,fx,false,layers?.[under.side],rim[under.side],flash);
      character(c,over,time,under,fx,false,layers?.[over.side],rim[over.side],flash);
      c=V.Eclipse?.foreground(c)??c;
      for(const f of actors)V.Chama29?.draw(c,f,fight,fx,flash,true);
      for(const f of fight.assists)V.Chama29?.draw(c,f,fight,fx,flash,true);
      V.Estopim?.paint(c,fight,actors,fx,flash,true);
      if(fight.grip)V.Agarrao.front(c,fight,actors,fx,flash);
      for(const ator of [under,over]){

        if(pinceladas?.[ator.side]){
          if(ator.move?.ender)(ator.id?V.Afinidades:V.Fornalha)?.final(c,ator,fx,true,flash);
          const golpe=rubro&&acento.side===ator.side&&ator.landed&&acento.move===ator.move?.id?acento:null;
          rastroIntegral(c,ator,pinceladas[ator.side],golpe,fx,flash,true);
          continue;
        }
        // A faísca da extensão substitui a meia-lua genérica na cintura.
        if(fx&&ator.landed&&this.events.some(e=>e.extensao&&e.id===ator.id&&
           e.side===ator.side&&e.move===ator.move?.id))continue;
        skillAura(c,ator,time,fx,true,flash,this.tick);
      }
      for (const p of fight.projectiles) if(p.move?.id!=='sol'&&!V.luzElenco?.projetil(c,p,fx,flash))projectile(c,p,time,fx);
      if(sol)V.Sol.paint(c,fight,sol,true);
      for (const e of this.events) {
        transient(c,e,fx,flash,true);
        comet(c,e,fx,true);
      }
      fragments(c,project,this.pieces,fx,true);
      if(fx)V.ContatoVisual?.frente(c,this,fight,actors,fx,flash);
      if(fx&&fight.orbitaDraw)V.Vendaval37.paint(c,fight,true);
      if(fx)V.LuzR2?.paint(c,this,fight,actors,fx,flash,true);
      V.Epicentro.front(c,fight,actors,layers,fx,flash);
      if(fx)for(const e of this.events)acento19(c,e,fx,flash);
      if(fight.inspector)fight.inspector.world(c,fight,cam,actors);
      c.restore();
      if(this.stage<2)drift(c,this.stage,cam,tempoAmbiente,fx,true);
      else this.ambiente?.front(c,cam,fx,tempoAmbiente);
      if(!preparando||this.prepararPalco)V.AmbienteVivo?.frente(c,this.ambiente,cam,fx,opts.contrast);
      c.restore();
      if(sol?.blink)rect(c,'rgba(198,238,255,'+sol.blink+')',0,0,1600,900);
      if(fight.inspector)fight.inspector.panel(c,fight);
      if(fight.orbitaDraw)V.Vendaval37.title(c,{fight});
      V.Eclipse?.finish();
    }
  }
  Arena.positions=positions;
  V.Arena=Arena;
})();
