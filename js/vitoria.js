/* Desfechos • cada corte é um desenho do lutador, ancorado no plano dos pés.
   O relógio, os desenhos e as partículas são exclusivos da tela de resultado. */
(() => {
  'use strict';
  const V=globalThis.V, tau=Math.PI*2;
  const {sin,cos,min,max,pow}=Math;
  const unit=x=>max(0,min(1,x)), ease=x=>1-pow(1-unit(x),3);
  const tones=[
    ['#ff7941','#ffdb65','#861e0b'],['#65e8ff','#e7ffff','#156290'],
    ['#ffbe42','#fff6a4','#773915'],['#63f6be','#edff7c','#0b796c'],
    ['#c69afe','#ffeeff','#6429a8'],['#ff75af','#ffedff','#ab1762'],
    ['#ff6837','#ffcd63','#87260e']
  ];
  // Tempo em segundos, índice do atlas, recuo horizontal, altura dos pés e altura da pose.
  // As curvas de voo são aplicadas depois, sem deformar o desenho.
  const tracks=[
    [[0,102,-82,0,465],[.16,103,-32,0,463],[.31,104,-14,0,472],[.49,105,-5,0,475],[.68,106,0,0,504]],
    [[0,16,-50,0,444],[.18,2,-28,0,465],[.32,8,-15,0,448],[.45,24,-5,0,452],[.6,14,0,0,464],[.84,15,0,0,494]],
    [[0,6,-22,0,410],[.22,23,-2,0,374],[.41,4,0,0,346],[.58,1,0,0,411],[.71,0,0,0,455],[.88,15,0,0,506]],
    [[0,102,-109,0,452],[.14,103,-73,0,442],[.25,104,-47,0,420],[.36,105,-23,0,453],[.47,106,-7,0,465],[.65,104,-2,0,438],[.76,103,0,0,430],[.89,102,0,0,460],[1.02,15,0,0,497]],
    [[0,18,-57,0,438],[.2,20,-35,0,453],[.44,5,-20,0,471],[.64,2,-8,0,458],[.85,15,0,0,484]],
    [[0,23,85,0,344],[.2,4,54,0,368],[.35,8,26,0,428],[.47,24,11,0,437],[.57,14,4,0,448],[.77,15,0,0,489]]
  ];
  const endTimes=tracks.map(rows=>rows.at(-1)[0]);
  function pose(id,t){
    const rows=tracks[id];
    let k=rows.length-1;
    while(k>0&&rows[k][0]>t)k--;
    const [time,ix,x,y,h]=rows[k],next=rows[k+1];
    const u=next?unit((t-time)/(next[0]-time)):0;
    let lift=y;
    if(id===2)lift+=110*(1-unit(t/.22)**2);
    if(id===3){const a=unit((t-.2)/.52);lift+=4*a*(1-a)*91}
    if(id===4)lift+=sin(Math.PI*unit(t/.9))*15;
    const [sx,sy,sw,sh]=V.poses[id][ix];
    const sheet=V.sheets[id][ix>=32?2+Math.floor((ix-32)/25):ix>>4];
    const hold=Math.max(0,t-endTimes[id]);
    const breath=ease(hold/.65)*Math.sin(hold*(1.72+.12*id));
    const h2=h*(.96+.04*ease(t/.76)+.006*breath),width=h2*sw/sh;
    const anchor=ix===14?.45:ix===24?.43:.5;
    const x0=820+x+(next?u*(next[2]-x):0);
    return {sheet,src:[sx,sy,sw,sh],dst:[x0-width*anchor,738-lift-h2,width,h2]};
  }
  function sprite(c,p,id,t){if(V.Cartum?.filme?.vitoria(c,id,t,p.dst))return;
    if(p.sheet?.naturalWidth)c.drawImage(V.Prisma.fonte(p.sheet),...p.src,...p.dst);
  }
  function stroke(c,color,line,pts,fill=false){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(fill){c.fillStyle=color;c.closePath();c.fill()}
    else{c.strokeStyle=color;c.lineWidth=line;c.stroke()}
  }
  function glow(c,x,y,w,h,color,strength){
    c.save();c.globalAlpha*=unit(strength);
    c.translate(x,y);c.scale(w,h);
    const gradient=c.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,color);gradient.addColorStop(1,color+'00');
    c.fillStyle=gradient;c.fillRect(-1,-1,2,2);c.restore();
  }
  function orbit(c,x,y,w,h,a,span,thick,tilt,color){
    c.save();
    c.translate(x,y);c.rotate(tilt);
    c.fillStyle=color;
    c.beginPath();
    for(let i=0;i<=32;i++){
      const u=i/32,p=a+span*u;
      c.lineTo(w*cos(p),h*sin(p));
    }
    for(let i=32;i>=0;i--){
      const u=i/32,p=a+span*u,k=sin(u*Math.PI)*thick;
      c.lineTo((w-k)*cos(p),(h-k)*sin(p));
    }
    c.closePath();c.fill();c.restore();
  }
  function ice(c,x,y,scale,rotation){
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
    stroke(c,'#beffff',0,[0,-36,11,1,0,34,-9,-1],true);
    stroke(c,'#3597ef',0,[0,-29,1,-4,-7,0],true);
    stroke(c,'#58edff',0,[0,-34,11,1,1,-4],true);
    stroke(c,'#2887c9',0,[11,1,1,-4,0,33],true);
    c.restore();
  }
  function flare(c,t,x,y,width,height,alpha){
    const reel=V.Poderes?.atlas[0];
    if(!reel?.length||height<1)return;
    const sub=t*15;
    for(let i=0;i<2;i++){
      const img=reel[(Math.floor(sub)+i)%reel.length];
      if(!img?.naturalWidth)continue;
      const k=sub%1;
      c.save();
      c.globalAlpha*=alpha*(i?k:1-k);
      c.drawImage(V.Prisma.fonte(img),x-width/2,y-height,width,height);
      c.restore();
    }
  }
  function bolt(c,x,y,tx,ty,seed){
    const p=[x,y];
    for(let k=1;k<10;k++){
      const f=k/10,r=sin(k*2.5+seed*7)*10+sin(k*7.2+seed*8)*5;
      p.push(x+(tx-x)*f-r*(ty-y)/90,y+(ty-y)*f+r*(tx-x)/90);
    }
    p.push(tx,ty);
    stroke(c,'#ff1e8744',13,p);stroke(c,'#ff54bd',5,p);stroke(c,'#fff1fd',2,p);
  }
  function band(c,id,t,a,b,front){
    const k=t-endTimes[id],power=ease((k+.12)/.42),z=1-power;
    if(id===0){
      if(!front){
        for(let j=0;j<4;j++)flare(c,t+j*.41,684+j*94,739,202,(89+33*sin(t*2+j*5))*(1+z*.93),.77);
      }else if(k>0){
        glow(c,781,236,108,121,a,power*.72);
        c.save();c.globalCompositeOperation='source-over';
        flare(c,t,779,252,147*power,(174+sin(t*3)*22)*power,1);
        c.restore();
      }
    }else if(id===1){
      if(!front){
        for(let j=0;j<9;j++){
          const angle=j*.7-1.14+t*.07;
          ice(c,820+260*cos(angle),510+226*sin(angle),.97+.44*sin(j*1.4+t),angle+1.45);
        }
      }else if(k>0){
        glow(c,960,193,110,115,a,power*.61);
        c.save();c.globalCompositeOperation='source-over';
        ice(c,960,187+7*cos(t*2.5),1.57*power,.21*sin(t*2.2));c.restore();
        orbit(c,960,188,67,20,1.3+t*2,4.7,4,-.28,b);
      }
    }else if(id===2){
      if(!front){
        for(let j=0;j<17;j++){
          const p=.084+j*.49,r=(j%3)*39+190;
          const x=809+r*cos(p),y=698-(100+((j*131)%391))*power-19*sin(t+j*9);
          c.save();c.translate(x,y);c.rotate(j*.77+t*.13);const q=.58+.43*cos(j*18);
          c.scale(q,q);
          stroke(c,'#5e391e',0,[-21,9,-9,-22,21,-13,18,18,-2,22],true);
          stroke(c,'#f3ab29',0,[-21,9,-9,-22,21,-13,-3,-6],true);
          stroke(c,'#ffdd78',1.7,[-21,9,-9,-22,21,-13]);c.restore();
        }
      }else{
        for(let j=0;j<3;j++){
          const u=(Math.max(0,t-.19)*.69+j/3)%1;
          c.save();c.globalAlpha*=sin(u*Math.PI)*.67;
          orbit(c,814,739,35+295*u,10+39*u,1.5,5.85,5,0,a);c.restore();
        }
      }
    }else if(id===3){
      for(let j=0;j<4;j++){
        const u=(t*.36+j*.25)%1,phase=t*2.3+u;
        c.save();c.globalAlpha*=sin(u*Math.PI)*.89;
        orbit(c,814,760-u*482,257+sin(phase)*19,58,phase+(front?0:Math.PI),front?2.22:4.04,
          front?6:14,-.25,front?(j%2?b:'#f0fff6'):a);
        c.restore();
      }
    }else if(id===4){
      if(!front){
        for(let j=0;j<4;j++){
          const u=(t*.31+j*.25)%1;
          c.save();c.globalAlpha*=sin(Math.PI*u)*.68;
          for(let k=0;k<4;k++)
            orbit(c,828,440,95+234*u,120+245*u,j+t*.62+k*1.57,1.43,k%2?2:5,0,k===1?b:a);
          c.restore();
        }
      }
    }else if(id===5){
      if(front&&k>0){
        const x=875,y=263;
        glow(c,x,y,112,112,a,.59*power);
        for(let j=0;j<3;j++){
          const r=t*1.8+2.094*j;
          bolt(c,x,y,x+power*129*cos(r),y-power*(67+54*sin(r)),t+j);
        }
      }else if(!front){
        for(let j=0;j<5;j++){
          const x=j%2?672:968,dx=(j%2?1:-1)*45,y=209+j*96;
          const off=sin(j+t*.8)*31;
          stroke(c,a+'b0',2,[x-dx*2,y+off,x-dx*.7,y+off,x+dx*.3,y-51+off,x+dx*3,y-51+off]);
          c.fillStyle='#ffeafd';c.fillRect(x-dx*.7-3,y+off-3,6,6);
        }
      }
    }
  }
  function finish(c,id,t,amount){
    if(id===6){
      // A pose desenhada do convidado não usa as partículas do perfil físico.
      const atlas=V.Cartum?.books?.[6],cel=atlas?.e74??atlas?.e0;
      c.clearRect(490,0,1120,830);
      if(!cel)return;
      const h=min(518,591*cel.h/cel.w),w=h*cel.w/cel.h;
      c.save();c.globalAlpha=ease(t/.26);
      glow(c,819,736,299,57,'#02050d',1);
      glow(c,819,744,205,15,'#02030e',1);
      const dst=[820-w/2,738-h,w,h];
      if(!atlas.e74||!V.Cartum.Convidado28||!V.Cartum.filme.vitoria(c,id,t,dst))
        c.drawImage(cel.im,...dst);
      c.restore();
      return;
    }
    const [a,b]=tones[id],p=pose(id,t);
    c.clearRect(490,0,1120,830);
    c.save();c.globalAlpha=ease(t/.26);
    glow(c,819,736,299,57,'#02050d',1);
    glow(c,819,744,205,15,'#02030e',1);
    const power=unit(1-Math.abs(t-endTimes[id])/.54);
    if(amount){
      c.save();c.globalAlpha*=amount;
      glow(c,818,547,337,358,a,.47+power*.41);
      glow(c,822,731,290,28,a,.74);
      band(c,id,t,a,b,false);
      if(id===4){
        for(const side of [-1,1]){
          c.save();c.translate(side*(108+13*sin(t*1.48)),0);c.globalAlpha*=.24+power*.15;sprite(c,p,id,t);c.restore();
        }
      }
      c.restore();
    }
    sprite(c,p,id,t);
    if(amount){
      c.save();c.globalAlpha*=amount;
      c.globalCompositeOperation='lighter';
      band(c,id,t,a,b,true);
      for(let n=0;n<44;n++){
        const phase=(t*(.14+(n%5)*.02)+n*.277)%1;
        const side=sin(n*70.23),x=839+side*(171+74*phase)+sin(n*21+t)*54;
        const y=758-690*phase;
        c.save();c.globalAlpha*=sin(phase*Math.PI)*(.48+power*.46);
        c.translate(x,y);c.rotate(t*.6+n);
        const w=2+n%4;
        c.fillStyle=n%3?a:b;
        if(id===3){
          c.beginPath();c.moveTo(-2*w,0);c.quadraticCurveTo(w,-1.79*w,2*w,0);
          c.quadraticCurveTo(0,w,-2*w,0);c.fill();
        }else if(id===1||id===4){
          c.fillRect(-w,-1,2*w,2);c.fillRect(-1,-1.6*w,2,w*3.2);
        }else c.fillRect(0,0,id===0?2:w,id===0?2*w:w);
        c.restore();
      }
      c.restore();
    }
    c.restore();
  }
  function element(tag,cls){
    const e=document.createElement(tag);e.className=cls;return e;
  }
  V.vitoria=function(g,screen){
    const root=screen.querySelector('.result'),f=g.fight;
    if(!root||!f)return;
    const w=f.winner;
    const animated=screen.classList.contains('p-motion');
    root.classList.add('palmares');
    if(animated)root.classList.add('v-motion');
    if(g.mode==='survival'){
      const total=g.round-(w===0?0:1),summary=root.querySelector('section>small');
      summary.textContent=summary.textContent.replace('vitória(s)',total===1?'vitória':'vitórias');
    }
    const set=element('div','v-set');
    set.style.setProperty('--venue','url("'+V.asset(V.stageKeys[g.stage])+'")');
    root.prepend(set);
    if(w<0){
      root.classList.add('v-tie');
      root.style.setProperty('--edge','#425f82');
      const pair=element('div','v-draw');
      for(const side of [0,1]){
        const id=V.idLutador(f.active(side)),portrait=element('div','face');
        if(id===6){
          portrait.classList.add('face6');
          portrait.style.backgroundImage='url("'+V.asset('rosto6')+'")';
        }else portrait.style.backgroundPosition=(id%3*50)+'% '+(id<3?'0%':'100%');
        pair.append(portrait);
        if(id!==6)V.Cartum?.filme?.placa(portrait,id);
      }
      root.append(pair);return;
    }
    const id=V.idLutador(f.active(w)),r=V.roster[id],section=root.querySelector('section');
    const portrait=root.querySelector('.winner'),title=element('div','v-title');
    root.style.setProperty('--color',tones[id][0]);
    root.style.setProperty('--edge',tones[id][2]);
    if(g.mode==='versus')root.classList.add('v-versus');
    if(g.mode==='arcade'&&g.round===3&&w===0){
      root.classList.add('v-arcade');
      section.querySelector('h1').innerHTML='<span>Arcade </span>concluído';
    }
    if(V.prefs.subtitles)section.querySelector('p').textContent='“'+r.quote+'”';
    const inset=element('div','v-outset'),line=element('div','v-rail');
    inset.append(portrait);
    if(id===6)root.classList.add('v-convidado');
    else V.Cartum?.filme?.placa(portrait,id);
    const label=element('i',''),name=element('b','');
    label.textContent=g.sideLabel(w)+'  ·  '+r.role;name.textContent=r.name;
    title.append(label,name);
    const canvas=element('canvas','v-actors');canvas.width=1320;canvas.height=991;
    canvas.setAttribute('aria-hidden','true');
    section.before(line,inset,canvas,title);
    const c=canvas.getContext('2d');
    c.scale(1.2,1.2);c.translate(-500,0);
    c.imageSmoothingQuality='high';
    const start=performance.now();
    let frame=0,last=-100,closed=false;
    const draw=now=>{
      if(closed||g.page!=='result'||!root.isConnected)return;
      const running=animated&&(id!==6||now-start<540);
      const t=running?Math.max(.025,(now-start)/1000):2.3;
      if(!running||now-last>=1000/(t<1.4?60:30)-1){
        finish(c,id,t,unit(V.prefs.effects));last=now;
      }
      if(running)frame=requestAnimationFrame(draw);
    };
    const done=()=>{closed=true;cancelAnimationFrame(frame)};
    draw(start);
    // Reexibe o quadro fixo se o sistema preferir movimento reduzido e
    // o atlas chegar depois da montagem local.
    if(id===6){
      V.Cartum?.ready?.then(()=>{if(!closed){cancelAnimationFrame(frame);draw(performance.now())}});
      return done;
    }
    const sheet=pose(id,2.3).sheet;
    if(!sheet.complete)sheet.decode().then(()=>{if(!closed){cancelAnimationFrame(frame);draw(performance.now())}}).catch(()=>{});
    return done;
  };
})();
