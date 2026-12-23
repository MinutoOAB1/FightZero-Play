/* Maestria · entradas. O tempo é o do diálogo original. Nenhuma pose de
   apresentação escreve no lutador, na câmera da partida ou nos comandos. */
(()=>{
  'use strict';
  const V=globalThis.V,P=V.prefs,{PI,sin,cos,abs}=Math,TAU=2*PI;
  const sistema=matchMedia('(prefers-reduced-motion: reduce)');
  const reduzido=()=>!P.cinema||P.apresentacao==='off'||(P.apresentacao==='auto'&&sistema.matches);
  const cap=v=>Math.min(1,Math.max(0,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,t)=>{const x=cap((t-a)/(b-a));return x*x*(3-2*x)};
  const out=(a,b,t)=>1-(1-cap((t-a)/(b-a)))**3;
  const cor=['#ff6940','#78edff','#ffb346','#69ffca','#c497ff','#ff5caa'];
  const luz=['#ffc047','#d7ffff','#ffe39c','#d4ff77','#f1e4ff','#fff380'];
  const marfim='#fff9e9',ouro='#f6d789',tinta='#080d19';
  const seq=new Float32Array(128);
  for(let i=0;i<seq.length;i++){const x=sin(i*91.127+17.34)*49173;seq[i]=x-Math.floor(x)}
  function poly(c,color,...a){
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
    c.closePath();if(color){c.fillStyle=color;c.fill()}
  }
  function box(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function stroke(c,color,width,...a){
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function grad(c,x,y,a,b,...colors){
    const g=c.createLinearGradient(x,y,a,b);
    colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));return g;
  }
  const lights=new Map();
  function glow(c,x,y,w,h,color,alpha){
    if(alpha<.002||w<=0||h<=0)return;
    let im=lights.get(color);
    if(!im){
      im=document.createElement('canvas');im.width=im.height=192;
      const ctx=im.getContext('2d'),g=ctx.createRadialGradient(96,96,0,96,96,96);
      g.addColorStop(0,color);g.addColorStop(.3,color+'97');
      g.addColorStop(.63,color+'2f');g.addColorStop(1,color+'00');
      box(ctx,g,0,0,192,192);lights.set(color,im);
    }
    c.save();c.globalAlpha*=cap(alpha);
    c.drawImage(im,x-w,y-h,w*2,h*2);c.restore();
  }
  function clock(g){
    const side=+(g.intro<=V.replyLength),still=reduzido();
    const end=side?75:V.replyLength,ticks=(side?V.replyLength:V.dialogueLength)-end;
    const t=still?54:(1-cap((g.intro-end)/ticks))*114;
    const release=side&&!still?ease(80,110,t):0;
    return {side,still,t,release};
  }
  // Cada entrada tem antecipação, gesto, respiração e retorno à base.
  // Os números 0..7 são poses de corpo inteiro e os negativos, mãos e
  // guardas do elenco. O eixo local é o pé do personagem virado à direita.
  const movimentos=[
    [[0,2],[5,1],[10,0],[15,3],[21,-1],[28,-2],[38,-3],[47,-4],[63,-3],[69,-2],[74,-1],[80,-5]],
    [[0,0],[5,1],[12,2],[18,3],[25,-3],[34,-2],[49,-4],[60,-2],[68,-1],[76,-5]],
    [[0,2],[8,3],[17,4],[20,5],[27,6],[32,7],[38,0],[43,-1],[50,-2],[59,-3],[71,-4],[78,-5]],
    [[0,1],[4,2],[8,3],[12,4],[16,5],[20,6],[25,7],[32,0],[37,-1],[43,-2],[55,-3],[64,-4],[70,-1],[78,-5]],
    [[0,2],[8,1],[13,0],[18,3],[25,6],[30,7],[37,-1],[44,-2],[56,-3],[66,-4],[75,-1],[80,-5]],
    [[0,0],[5,1],[12,2],[19,3],[24,4],[29,5],[36,6],[42,7],[48,-1],[53,-2],[65,-4],[71,-3],[77,-5]]
  ];
  const centro=[0,7,17,28,36];
  function amostra(id,t){
    const keys=movimentos[id];
    for(let j=keys.length-1;j>0;j--)if(t>=keys[j][0])return keys[j][1];
    return keys[0][1];
  }
  function corpo(c,f,pose,opts,time){if(V.Cartum?.filme?.entrada(c,f.id,pose,opts,f))return;
    if(pose>=0&&P.style===0&&V.Posturas.draw(c,f.id,pose,opts))return;
    let actor=f;
    if(pose!==-5){
      const t=pose<0?centro[-pose]:4+pose*5;
      actor={...f,state:'taunt',t,remaining:84-t,move:null};
    }
    V.drawFighter(c,actor,time,opts);
  }
  const palmas=[[49,-201],[106,-204],[89,-205],[79,-205]];
  function mao(id,pose){
    if(pose>=0){
      const tip=V.Posturas.tip({id},pose);
      return tip?[tip.x,-tip.y]:[61,-165];
    }
    if(pose===-5)return [62,-167];
    return id?V.Constelacao.mao({id,t:centro[-pose],state:'taunt'}):palmas[-pose-1];
  }
  function particulas(c,id,t,fx){
    // Partículas com trajetórias determinísticas. A pausa mantém o desenho.
    for(let j=0;j<24*fx;j++){
      const a=seq[j]*TAU,r=58+89*seq[30+j],u=(seq[j+60]+t*(.007+.008*seq[j+90]))%1;
      const x=cos(a+.92*u)*r,y=-250*u+7*sin(a*2+t*.12),k=sin(u*PI)*(1+seq[j+60]*1.65);
      const color=j%3?cor[id]:luz[id];
      poly(c,color,x-k,y,x+k*.7,y-k*(id===0?4:1.7),x+k,y,x-k*.8,y+2*k);
    }
  }
  function vfx(c,id,t,x,y,r,alpha,angle=0){
    if(alpha>.002)V.Convergencia?.sprite?.(c,id,t,x,y,r,alpha,angle);
  }
  function anel(c,x,y,w,h,a,b,r,col,thick){
    c.beginPath();c.ellipse(x,y,w,h,r,a,b);
    c.strokeStyle=col;c.lineWidth=thick;c.stroke();
  }
  function impacto(c,id,t){
    const u=out(18,44,t),fade=1-ease(23,47,t);
    if(t<18||!fade)return;
    const x=50,y=-4;
    c.save();c.globalAlpha*=fade;
    glow(c,x,y,216*u,24,luz[id],.72);
    anel(c,x,y,206*u+.5,24*u+.5,0,TAU,0,cor[id],2.5*fade);
    for(let j=0;j<20;j++){
      const a=PI*seq[j],dx=x+cos(a)*u*(99+seq[j+20]*99);
      const h=(t-18)/26,dy=y-(1.5+seq[j+42])*sin(a)*h*(1-h)*210;
      const s=seq[j+71]*6+1;
      poly(c,'#302537',dx-s,dy,dx+s*.4,dy-s,dx+s,dy,dx,dy+s*.64);
      poly(c,luz[id],dx-s,dy,dx+s*.4,dy-s,dx+s*.8,dy-s*.36);
    }
    c.restore();
  }
  function vento(c,t,front){
    const power=1-ease(42,78,t),u=cap(t/74);
    c.save();c.globalAlpha*=power;
    for(let n=0;n<4;n++){
      const y=-42-n*42+sin(t*.14+n*6)*9;
      const a=(front?0:PI)+.12+.09*n;
      anel(c,0,y,116+n*10+sin(t*.18)*12,20+n*3,a,a+2.77,-.29,cor[3]+'94',1.3);
      const lead=(t*.21+n*.61)%PI;
      anel(c,0,y,116+n*10+sin(t*.18)*12,20+n*3,a+lead*.8,a+lead*.8+.60,-.29,luz[3],2.15-n*.28);
    }
    for(let j=0;j<11;j++){
      const a=j*2.4-t*.095;
      if((sin(a)>0)!==front)continue;
      const x=(116+31*seq[j])*cos(a),y=15-260*((seq[j]+u)%1)+28*sin(a);
      c.save();c.translate(x,y);c.rotate(a+.34);
      poly(c,j%2?'#d0ff84':'#6dffb4',-6,0,-2,-1.6,8,-.6,1,1.6);
      c.restore();
    }
    c.restore();
  }
  function cristal(c,x,y,size,a,id){
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
    poly(c,cor[id],0,-1,.42,-.08,0,1,-.42,-.08);
    poly(c,'#edffff',0,-1,-.42,-.08,0,.08);
    poly(c,id===1?'#2067a8':'#733bb8',0,1,.42,-.08,0,.08);
    c.restore();
  }
  function efeito(c,f,t,pose,front,fx,flash,opts,time){
    const id=f.id,team=cor[id],power=1-ease(66,84,t);
    if(!power||fx<=0)return;
    c.save();c.globalAlpha*=fx*power;
    if(!front){
      glow(c,0,-116,191,182,team,.38*flash);
      glow(c,0,0,190,15,team,.68*flash);
      particulas(c,id,t,fx);
    }
    const [x,y]=V.Cartum?.filme?.palma(id,pose)??mao(id,pose);
    switch(id){
      case 0:{
        if(!front){
          const q=out(0,22,t);
          vfx(c,id,1+q*3,-9,-105,340+15*sin(t*.09),.57*(1-ease(25,59,t)),t*.022);
        }else if(t>=24){
          const q=out(24,42,t);
          glow(c,x,y-8,58,54,'#ff5820',q*.8*flash);
          vfx(c,id,q*3+(t%12)/12,x,y-13,57+34*q,.9*q,t*.042);
          for(let i=0;i<8;i++){
            const u=(seq[i]+t*.024)%1,xx=x+(seq[i+8]-.5)*60-u*18,yy=y-51*u;
            poly(c,luz[id],xx,yy,xx+2*q,yy-5,xx+1,yy+3);
          }
        }
        break;
      }
      case 1:{
        if(!front){
          for(let j=0;j<8;j++){
            const a=j*2.36+t*.025;
            cristal(c,cos(a)*136,-126+112*sin(a),10+13*seq[j],a*.5,id);
          }
        }else if(t>=20){
          const q=out(20,36,t),cy=y-19+2*sin(t*.15);
          glow(c,x,cy,59,62,team,.57*q*flash);
          cristal(c,x,cy,22*q,.23*sin(t*.09),id);
          for(let i=0;i<5;i++){
            const a=i*TAU/5+t*.06;
            cristal(c,x+q*32*cos(a),cy+q*34*sin(a),6*q,a,id);
          }
        }
        break;
      }
      case 2:{
        if(!front)vfx(c,id,cap((t-17)/23)*7,28,-23,346,1-ease(27,51,t));
        else{
          impacto(c,id,t);
          if(t>=59){
            const q=out(59,72,t);
            vfx(c,id,1+q*5,44,-173,109,1-q*.7);
          }
        }
        break;
      }
      case 3:{
        vento(c,t,front);
        if(!front)vfx(c,id,1+cap(t/57)*5,-6,-123,332,.78,-t*.046);
        break;
      }
      case 4:{
        if(!front){
          const d=(1-ease(8,47,t))*90;
          if(d>1)for(const k of [-1,1]){
            c.save();c.translate(k*d,0);c.globalAlpha*=.32*d/90;
            corpo(c,f,amostra(id,t-k*5),opts,time);c.restore();
          }
          vfx(c,id,1+cap(t/68)*6,0,-120,345,.63,t*.015);
        }else if(t>=41){
          const p=ease(41,52,t);
          for(let i=0;i<5;i++){
            const a=i*TAU/5-t*.048;
            cristal(c,x+28*cos(a)*p,y+34*sin(a)*p,6*p,a,id);
          }
        }
        break;
      }
      case 5:{
        for(let i=0;i<3;i++){
          const a=t*.091+i*TAU/3,x=125*cos(a),y=-148+49*sin(a*2)-18*cos(a);
          if((sin(a)>0)!==front)continue;
          const r=11+3*sin(a);
          glow(c,x,y,39,39,team,flash*.86);
          anel(c,x,y,r,r,0,TAU,0,team,2);
          anel(c,x,y,r*.67,r*.67,0,TAU,0,'#ffe8f3',1.5);
          poly(c,luz[id],x-4,y-4,x+1,y-6,x,y-1,x+5,y-1,x-2,y+7,x,y+1,x-5,y+1);
          const k=sin(a)*15;
          stroke(c,team,1,x,y,x-k,y-14,x-13,y-12,x+4,y-24);
        }
        break;
      }
    }
    c.restore();
  }
  // O painel de texto está em outro canvas. Com movimento reduzido o
  // palco permanece imóvel durante a fala, inclusive se o monitor repete
  // o quadro. Um contexto restaurado precisa receber o desenho novamente.
  const fixos=new WeakMap(),telas=new WeakSet();
  function quadroFixo(arena,c,side,opts){
    const tela=c.canvas,anterior=fixos.get(arena);
    if(!telas.has(tela)){
      telas.add(tela);
      tela.addEventListener?.('contextrestored',()=>fixos.delete(V.game?.arena));
    }
    if(anterior?.lado===side&&anterior.ctx===c&&anterior.w===tela.width&&anterior.h===tela.height&&
       anterior.contrast===opts.contrast&&anterior.style===P.style&&anterior.bg===arena.bg?.naturalWidth)return true;
    fixos.set(arena,{ctx:c,lado:side,w:tela.width,h:tela.height,contrast:opts.contrast,
      style:P.style,bg:arena.bg?.naturalWidth});
    return false;
  }
  // A aproximação parte da posição real do lutador e termina na câmera da partida.
  function draw(c,g,arena,time,opts){
    const {t,side,still,release}=clock(g),fight=g.fight,normal=arena.camera;
    if(still){
      if(quadroFixo(arena,c,side,opts))return true;
    }else fixos.delete(arena);
    if(release===1)return false;
    const f=fight.active(side),rival=fight.active(1-side),id=f.id,dir=f.dir;
    const fx=still?0:(opts.effects??1),flash=opts.flash??.6;
    const height=[247,253,273,235,250,248][id];
    const open=[2.28,2.21,2.00,2.04,2.33,2.39][id];
    const zoom=mix(open,634/height,ease(id===3?16:8,64,t));
    const target=462+36*out(0,32,t)-(id===2?52*(1-ease(32,61,t)):0);
    const cam={x:mix(f.x+dir*(800-target)/zoom,normal.x,release),
      y:mix(756,normal.y,release),z:mix(zoom,normal.z,release)};
    c.save();
    arena.stageLayer.draw(c,arena,cam,fx,still?0:time,opts.contrast);
    const shade=1-release;
    c.save();c.globalAlpha*=shade;
    box(c,grad(c,0,0,0,810,'#020619ac','#07132b39','#09102125','#07091352'),0,0,1600,900);
    c.restore();
    c.translate(800,cam.y);c.scale(cam.z,cam.z);c.translate(-cam.x,0);
    const twin=V.idLutador(f)===V.idLutador(rival);
    if(release>0){
      c.save();c.globalAlpha*=ease(.06,.69,release);
      c.translate(rival.x,0);c.scale(rival.dir,1);
      glow(c,0,1,132,21,'#050514',.9);
      corpo(c,rival,-5,{mirrorSkin:false},time);c.restore();
    }
    const airborne=id===3&&t<25?71*Math.max(0,sin(PI*(t-1)/24)):
                   id===2?36*(1-ease(0,15,t)):0;
    const dx=-(1-out(0,id===3?27:18,t))*[94,44,0,167,0,63][id];
    c.translate(f.x,0);c.scale(dir,1);c.translate(dx,0);
    glow(c,0,0,id===2?147:130,21,'#020516',1-airborne*.005);
    glow(c,0,0,id===2?119:95,10,'#040719',1-airborne*.009);
    c.translate(0,-airborne);
    // A primeira fala dispõe do plano inteiro. Na resposta, os últimos
    // 30 passos ficam reservados para reunir os dois na arena.
    const age=side||still||t<40?t:40+(t-40)*.72;
    const pose=f.endeavor?(age<15?-1:age<38?-2:age<65?-3:-5):amostra(id,age),visual={mirrorSkin:twin&&side===1};
    if(!f.endeavor)efeito(c,f,age,pose,false,fx,flash,visual,time);
    corpo(c,f,pose,visual,time);
    if(!f.endeavor)efeito(c,f,age,pose,true,fx,flash,visual,time);
    c.restore();
    return true;
  }
  function label(c,text,x,y,size,color,maxW,align='left',bold=false){
    c.save();c.translate(x,y);
    if(bold)c.transform(1,0,-.135,1,0,0);
    c.textAlign=align;c.textBaseline='middle';
    c.font=bold?size+'px Impact, "Arial Black", sans-serif':'bold '+size+'px Bahnschrift, "Segoe UI", sans-serif';
    c.fillStyle=color;c.fillText(text,0,0,maxW);c.restore();
  }
  function face(c,image,id,x,y,size){
    const sx=id%3*512,sy=Math.floor(id/3)*512;
    if(!V.Cartum?.filme?.icone(c,id,x,y,size))c.drawImage(image,sx+68,sy+30,378,378,x,y,size,size);
  }
  function placa(c,g,atlas,clock){
    const {side,t,still}=clock,front=side===0,dir=front?1:-1;
    const f=g.fight.active(side),id=V.idLutador(f),team=V.roster[id];
    const v=still?1:out(0,14,t)*(1-ease(80,104,t)*side);
    if(!v)return;
    const accent=cor[id]||team.color,im=V.Posturas.portraits[id]||V.Posturas.portraits[2];
    c.save();c.globalAlpha*=v;
    if(!front){c.translate(1600,0);c.scale(-1,1)}
    c.translate(394*(1-v),0);
    const k=6*sin(t*.028);
    poly(c,accent,1002+k,54,1610,54,1610,808,789+k,808);
    poly(c,tinta,1012+k,54,1610,54,1610,808,799+k,808);
    c.save();poly(c,null,1022+k,54,1610,54,1610,808,809+k,808);c.clip();
    box(c,grad(c,810,666,1421,29,tinta,accent+'46',accent+'ad'),799,54,820,760);
    if(V.Cartum?.filme?.ativo(id)||im.naturalWidth){
      const w=1376+t*.58,h=w*im.naturalHeight/im.naturalWidth;
      const px=1262-[.482,.512,.464,.55,.539,.473][id]*w;
      c.save();
      if(side&&V.idLutador(g.fight.active(0))===id)c.filter='hue-rotate(144deg) saturate(1.2)';
      if(!V.Cartum?.filme?.retrato(c,id,1192,305-t*.19,930+t*.66,true))c.drawImage(im,px,[29,34,-65,49,43,-20][id]-t*.27,w,h);c.restore();
    }
    box(c,grad(c,0,272,0,785,'#080c1800','#080c184e','#080c18e0','#080c18fb','#080c18ff'),790,270,820,540);
    c.restore();
    poly(c,ouro,984+k,143,990+k,143,926+k,342);
    poly(c,accent,834+k,677,793+k,783,802+k,783);
    c.restore();
    const edge=front?'right':'left',x=(front?1517:83)+dir*190*(1-v);
    const reserves=g.fight.teams[side].members.filter(m=>V.idLutador(m)!==id&&m.hp>0);
    const y=reserves.length?587:616;
    c.save();c.globalAlpha*=v;
    const style=team.role.toUpperCase();
    const badge=g.sideLabel(side),bw=badge==='CPU'?79:54;
    box(c,accent,front?x-bw:x,y-128,bw,32);
    label(c,badge,x-dir*bw*.5,y-111,22,tinta,bw-6,'center');
    label(c,style,x-dir*(bw+17),y-109,26,marfim,345,edge);
    label(c,team.name.toUpperCase(),x+dir*3,y,164,accent+'68',560,edge,true);
    label(c,team.name.toUpperCase(),x,y-4,164,marfim,560,edge,true);
    box(c,grad(c,x,y,x-dir*490,y,accent,accent+'70',accent+'00'),x,y+84,-dir*491,3);
    if(reserves.length&&atlas?.naturalWidth){
      const start=front?x-reserves.length*176:x;
      for(let i=0;i<reserves.length;i++){
        const m=reserves[i],u=start+i*176;
        box(c,V.roster[V.idLutador(m)].color,u,y+106,48,48);
        face(c,atlas,V.idLutador(m),u+2,y+108,44);
        label(c,V.roster[V.idLutador(m)].name.toUpperCase(),u+61,y+132,23,marfim,112);
      }
    }
    c.restore();
  }
  function overlay(c,g,atlas){
    const q=clock(g),side=q.side,vis=cap((g.intro-75)/10);
    c.save();c.globalAlpha=vis;
    placa(c,g,atlas,q);
    box(c,tinta,0,0,1600,72);box(c,tinta,0,796,1600,104);
    box(c,ouro,64,26,4,22);
    label(c,V.stages[g.stage].toUpperCase(),84,39,23,marfim,900);
    label(c,g.device==='pad'?'A    PULAR':'ENTER    PULAR',1536,38,20,'#e6e1d5',280,'right');
    if(P.subtitles){
      const key=side===0?g.cast.lead:g.cast.reply;
      label(c,'“'+V.lines[key][0]+'”',800,850,P.large?41:35,marfim,1390,'center');
    }
    c.restore();return true;
  }
  V.Entradas={draw,overlay};
})();
