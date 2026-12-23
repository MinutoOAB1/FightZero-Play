/* Véspera · Ascensão. Desenho e luz têm o relógio da luta, sem alterar caixas,
   distância, recuperação ou dano. O corte usa o mesmo relógio fixo do jogo. */
(() => {
'use strict';
const V=globalThis.V,frames={"terra":[[0,0,620,629],[637,0,617,629],[0,641,598,613],[598,641,656,613]],"ceu":[[0,0,605,600],[620,0,634,600],[0,609,594,645],[615,609,639,645]],"alto":[[0,0,600,611],[608,0,646,611],[0,618,596,636],[615,618,639,636]],"meio":[[0,0,598,623],[649,0,605,623],[0,637,595,617],[637,637,617,617]],"baixo":[[0,0,630,628],[637,0,617,628],[0,642,630,612],[637,642,617,612]],"faisca":[[2,2,229,156],[462,2,294,250],[922,2,450,350],[2,432,358,379],[462,432,454,423],[922,432,442,418],[2,862,417,371],[462,862,418,371],[922,862,404,371]],"arco":[[2,2,418,418],[462,2,418,418],[922,2,418,418],[2,432,418,418],[462,432,418,418],[922,432,418,418],[2,862,418,418],[462,862,418,418],[922,862,418,418]],"soco":[[2,2,418,418],[462,2,418,418],[922,2,418,418],[2,432,418,418],[462,432,418,418],[922,432,418,418],[2,862,418,418],[462,862,418,418],[922,862,418,418]],"sol":[[0,0,1672,941]],"maos":[[0,0,1672,941]],"mergulho":[[0,0,1671,941]]},sheets={};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
function ease(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
for(const key of Object.keys(frames)){
  sheets[key]=V.prancha('apice_'+key,0);
}
function stamp(c,key,i,x,y,w,h){
  const box=frames[key]?.[i],im=sheets[key];
  if(!box||!im?.naturalWidth)return false;
  c.drawImage(V.Prisma.fonte(im),...box,x,y,w,h);return true;
}
function glow(c,x,y,r,color,a=1){
  if(a<=.001)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(a);
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.32,color+'71');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
// Golpes de mão e chutes usam comprimentos, inclinações, largura de pincel e
// direção de leitura próprios. A extremidade segue o desenho, inclusive no ar.
const strokes={
 light:    ['soco', -.04,123,40,0],  chisel:  ['soco', -.29,140,50,0],
 medium:   ['soco', -.17,157,80,1],  knee:    ['arco', -.39,112,145,1],
 heavy:    ['arco', -.43,195,218,2], low:     ['soco',  .02,187,54,1],
 anti:     ['arco', -.68,124,197,2], launcher:['arco', -.59,157,232,2],
 airLight: ['soco',  .22,128,41,0],  airMedium:['soco',.38,167,79,1],
 airHeavy: ['soco',  .89,192,99,2],  axe:     ['arco',  .53,171,192,2]
};
function trace(f,dist){
  if(V.prefs.style!==0||f.state!=='attack')return;
  const p=V.Corpo.tip(f,dist);if(!p||!strokes[p.key])return;
  const t=f.t-f.move.startup;
  if(t<-3||t>f.move.active+4||p.index<2||p.index>6)return;
  return {...p,asc:true,t};
}
function align(e,f,other){
  if(!e.forja||e.projectile||!(e.damage>0)||V.prefs.style!==0)return;
  // Só alinhar quando o lutador ainda apresenta o golpe que causou o
  // evento. Uma troca simultânea pode já ter iniciado a reação dele.
  const m=f.move;
  if(!m||f.state!=='attack'||f.id!==e.id||m.id!==e.move||m.cost||m.ender||
     e.ender||f.dir!==e.dir||!!m.air!==!!e.air||f.t<m.startup||f.t>=m.startup+m.active)return;
  const p=trace(f,Math.abs(other.x-f.x));
  if(!p)return;
  const half=V.Caixas.half,base=e.targetBottom??other.y,h=e.targetHeight??V.Caixas.heightOf(other);
  e.extensao=true;e.pincel=p.key;
  e.x=clamp(f.x+p.x*e.dir,other.x-half,other.x+half);
  e.y=clamp(f.y+p.y,base,base+h);
}
function trail(c,f,p,hit,fx,flash,front){
  const [art,angle,w,h,rank]=strokes[p.key],arc=art==='arco';
  const elapsed=hit?hit.age:p.t;
  const a=(1-ease(1,rank+6,elapsed))*fx;
  if(a<=0||f.landed&&!hit&&p.t>2)return;
  const z=clamp(Math.round(elapsed<0?elapsed+3:3+elapsed*(rank===2?.78:1.05)),0,8);
  const x=hit?(hit.x-f.x)*f.dir:p.x,y=hit?f.y-hit.y:-p.y;
  c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);c.translate(x,y);c.rotate(angle);
  if(p.key==='axe')c.scale(1,-1);
  const scale=elapsed<0?.56+.145*z:1+Math.min(5,elapsed)*.033;
  c.scale(scale,scale);c.globalAlpha*=a;
  if(front){
    // Preservar o contorno da mão sobre a tinta e limitar a luz à borda.
    glow(c,-7,0,39+rank*18,'#ff822a',flash*.62);
    c.beginPath();c.rect(-w*.41,-h*.8,w*.55,h*1.6);c.clip();
    c.globalAlpha*=arc?.42:.29;
  }else c.globalAlpha*=.95;
  if(arc){
    const pivot=[[.58,.79],[.75,.62],[.82,.47],[.84,.45],[.83,.42],[.84,.42],[.82,.42],[.81,.42],[.81,.42]][z];
    stamp(c,art,z,-pivot[0]*w,-pivot[1]*h,w,h);
  }else{
    const right=[.78,.86,.94,.95,.97,.98,.98,.98,.97][z];
    stamp(c,art,z,-right*w,-h*(z<3?.54:.5),w,h);
  }
  c.restore();
}
const cores=[[.41,.56],[.39,.51],[.33,.53],[.39,.55],[.385,.55],[.38,.55],[.38,.55],[.38,.55],[.38,.55]];
function spark(c,i,x,y,w,a,angle=0){
  if(a<=0)return;
  c.save();c.translate(x,y);c.rotate(angle);
  const [u,v]=cores[i],box=frames.faisca[i],h=w*box[3]/box[2];
  c.globalAlpha*=clamp(a);
  stamp(c,'faisca',i,-w*u,-h*v,w,h);c.restore();
}
function impact(c,e,fx,flash,front){
  const [,angle,,,rank]=strokes[e.pincel],t=e.age,end=[8,10,13][rank];
  const u=clamp(t/end),a=(1-ease(.58,1,u))*fx;
  if(!a)return;
  const i=Math.min(8,Math.floor(9*Math.pow(u,.82)));
  const w=[113,166,212][rank]*(e.last||e.type!=='hit'?1.24:1);
  c.save();c.translate(e.x,-e.y);c.scale(e.dir,1);
  if(front){
    spark(c,i,0,0,w*(.59+.53*ease(0,.48,u)),a,angle+.26);
    glow(c,0,0,w*.33,'#ffae42',flash*a*(1-u)*.93);
  }else{
    c.save();c.rotate(angle);
    c.globalAlpha*=a*.78;
    stamp(c,'soco',Math.min(8,i+2),-w*.2,-w*.24,w*(.7+u*.7),w*.46);
    c.restore();
    glow(c,0,0,w*.77,'#ff4312',a*flash*(1-u));
  }
  c.restore();
}
// Uma fonte em movimento, com direção invertida para o oponente. A mesma
// coordenada acompanha a borda da roupa, o chão e a superfície das luvas.
function emitter(f,d){
  const p=trace(f,Math.abs(d.x-f.x));
  if(!p)return;
  const rank=strokes[p.key][4],q=ease(-4,0,p.t)*(1-ease(0,6,p.t));
  if(!q)return;
  return {x:f.x+p.x*f.dir,y:f.y+p.y,power:(.41+rank*.14)*q,col:V.Auge.main[f.id],asc:true,owner:f.id};
}
function relight(b,f,light,fx,flash){
  if(!light?.asc||!fx||!flash)return;
  const x=clamp((light.x-f.x)*f.dir,-260,260),y=clamp(f.y-light.y,-325,0);
  const r=167+light.power*98;
  const g=b.createRadialGradient(x,y,3,x,y,r);
  const id=light.owner||0,tint=V.Auge.main[id];
  g.addColorStop(0,'#fff9e2');g.addColorStop(.24,id?V.Auge.rim[id]:'#ffab4d');g.addColorStop(.61,tint+'70');g.addColorStop(1,tint+'00');
  b.save();b.globalCompositeOperation='source-atop';
  b.globalAlpha*=clamp(light.power*fx*flash*.69);
  b.fillStyle=g;b.fillRect(x-r,y-r,2*r,2*r);b.restore();
}
// Origem sob o quadril e sola de apoio de cada quadro na prancha.
const supports={
 alto:[[308,593],[316,593],[301,616],[313,616]],
 meio:[[307,613],[274,613],[300,601],[304,601]],
 baixo:[[322,595],[230,598],[285,570],[283,580]]
};
function recoilPose(f){
  const r=f.recoil;
  if(f.id!==0||f.state!=='hit'||!r?.tier||f.y||f.vy||!['hit','wall'].includes(r.kind)||r.move==='throw')return;
  const key={high:'alto',mid:'meio',low:'baixo'}[r.zone];if(!key)return;
  const dt=Math.max(0,(V.game?.fight?.frame??r.born)-r.born);
  const deep=r.tier!=='light',fraction=1-clamp(f.remaining/Math.max(1,r.duration));
  const index=f.remaining<4||fraction>.79?3:fraction>(deep?.5:.4)?2:deep&&dt>=(r.tier==='heavy'?2:4)?1:0;
  return {key,index};
}
const previous=V.drawFighter;
V.drawFighter=function(c,f,time,opts={}){
  if(f.id===0&&(opts.style??V.prefs.style)===0&&V.game?.page==='play'&&!Number.isInteger(f.study)){
    const pose=recoilPose(f);
    if(pose&&sheets[pose.key]?.naturalWidth){
      const {key,index}=pose,[px,py]=supports[key][index],box=frames[key][index];
      const scale=key==='baixo'?.407:key==='meio'?.405:.401;
      c.save();c.scale(-f.recoil.dir*f.dir*scale,scale);
      if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
      stamp(c,key,index,-px,1-py,box[2],box[3]);c.restore();return;
    }
  }
  return previous(c,f,time,opts);
};

// Palma e Queda são cortes curtos, próprios dos finalizadores de combo.
// O super e a Convergência mantêm os seus reprodutores e seus bancos de som.
const ticks=air=>air?64:59,peak=air=>air?36:31;
function cue(sound,m){
  if(m.id)return V.Auge.cue(sound,m);
  const a=sound?.ctx,p=V.prefs;
  if(!a)return;
  if(!m.age)sound.stopFilm();
  if(p.mute||!p.sfx||document.hidden){sound.stopFilm();return}
  const now=a.currentTime;
  if(!sound.film){
    sound.film={music:a.createGain(),sfx:a.createGain()};
    sound.film.music.connect(sound.music);sound.film.sfx.connect(sound.sfx);
    sound.backing.gain.setTargetAtTime(.33,now,.027);
  }
  const pan=m.dir*.53;
  const fx=(k,v,q=1,x=0,y=x,dt=0)=>sound.play(sound.lib.effect(k,sound.variation(k)),sound.film.sfx,now+dt,v,q,x*pan,Infinity,.019,y*pan);
  const t=m.age,b=t-peak(m.air);
  if(!t){fx('inhale',.235,1.42,.74,-.5);fx('forge',.205,1.36,-.68,0)}
  if(t===13){fx(m.air?'gale':'fire',.31,m.air?1.06:1.23,-.67,.63);fx('fabric',.16,1.22,-.35)}
  if(b===-6)fx('fabric',.093,.92,-.95,.42);
  if(!b){
    fx('plHit0',.76,1.06);fx('plP2',.64,m.air?1.04:.942,-.05,.115,.004);
    sound.play(sound.lib.effect('fzPoder',sound.variation('fzPoder')),sound.film.sfx,now+.011,.625,m.air?.889:.969,0,.269,.096);
    fx('sub',.23,m.air?.84:1.02);
    fx('corona',.415,m.air?1.16:.91,-.14,.91,.009);
    fx('forge',.267,1.27,-.4,.47,.022);
  }
  if(b===11)fx(m.air?'stone':'cinder',.244,1.31,0,.88);
}
function ink(c,x,y,w,h,angle,color){
  c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;
  c.beginPath();c.moveTo(-w,0);c.lineTo(0,h);c.lineTo(w*.35,0);c.lineTo(-w*.17,-h);c.fill();c.restore();
}
const rand=i=>{const a=Math.sin(i*1382.456)*43758.543;return a-Math.floor(a)};
function flares(c,m,p,hot){
  const t=m.age;
  for(let j=0;j<49*p.effects;j++){
    const speed=rand(j+24)*13+4,angle=m.air?.89:-.097;
    const x=(rand(j+726)*2490+t*speed*(m.air?.86:2))%2490-240;
    const y=(rand(j+821)*1370+t*speed*(m.air?1.36:-.22)+1370)%1370-140;
    ink(c,x,y,(.6+hot*1.5)*speed*(j%3?1:7),speed*.17,angle+rand(j+52)*.09,j%3?'#ffd26b':'#ff561b');
  }
}
function portrait(c,m,p){
  const t=m.age,k=ease(-2,8,t),u=ease(11,17,t),air=m.air;
  c.save();
  const angle=air?.45:-.09;
  const X=air?996:1185,Y=air?513:361;
  c.translate(X,Y);c.scale(1.04+k*.067+u*.17,1.04+k*.067+u*.17);c.translate(-X,-Y);
  const dx=air?-318+134*k+u*231:(1-k)*-186+u*242;
  const dy=air?-11-26*k+u*104:-dx*.09;
  c.translate(dx,dy);
  if(air){
    // A câmera acompanha a diagonal do punho sem cortar os nós dos dedos.
    c.translate(X,Y);c.rotate(-.102+.034*k+u*.09);c.translate(-X,-Y);
  }
  if(m.side===1&&m.targetId===0)c.filter='hue-rotate(144deg) saturate(1.2)';
  if(!V.Cartum?.filme?.abertura(c,m,0,0))stamp(c,air?'mergulho':'maos',0,0,0,1920,1080);
  c.restore();
  for(let i=0;i<14*p.effects;i++){
    const x=(t*103+rand(911+i)*2451)%2451-137;
    const y=(i%2?1000:50)+rand(88+i)*140-63;
    ink(c,x,y,210+rand(74+i)*640,rand(i+122)*9+1,angle, i%3?'#270e1b':'#ffd088');
  }
  glow(c,air?1452+177*k:1715,air?892+23*k:483,air?303:417,'#ff9022',p.flash*(.55+k*.5));
  if(t>=12&&p.effects){
    c.save();c.globalAlpha*=p.effects*ease(11,15,t);
    c.translate(1233+(t-15)*400,524);c.rotate(air?.52:-.12);
    stamp(c,'soco',5,-2600,-1080,3300,2160);c.restore();
  }
}
// A posição do cotovelo e da palma na arte de contato fixa a origem do clarão.
const groundPos=[[606,927,1.27],[616,927,1.28],[676,927,1.38],[726,927,1.37]];
const airPos=[[610,443,1.03],[662,416,1.04],[737,399,1.12],[799,416,1.16]];
function scene(c,m,p,b,hit){
  const air=m.air,age=m.age;
  const frame=b>=0?3:b>=-5?2:b>=-11?1:0;
  const [cx,cy,size]=(air?airPos:groundPos)[frame];
  const wind=ease(15,peak(air),age),out=ease(5,32,b);
  const slide=air?wind*73-60:wind*69-59;
  const x=cx+slide+(air?54:44)*out;
  const y=cy+(air?wind*83-47+out*84:0);
  const destX=air?1191:1144,destY=air?751:452;
  const xo=(air?1220:1214)+out*(air?571:887)+65*(1-wind);
  const yo=(air?711:590)+out*(air?491:-172)-Math.sin(out*Math.PI)*91;
  c.save();
  const z=1+.16*(1-ease(15,28,age))+.17*ease(-5,0,b)*(1-ease(4,23,b));
  c.translate(960,540);c.scale(z,z);c.translate(-960,-540);
  if(!air){
    for(const x0 of [x,xo]){
      if(x0===xo&&out>.16)continue;
      c.fillStyle='#140819b3';c.beginPath();c.ellipse(x0,925,x0===xo?217:435,34,0,0,Math.PI*2);c.fill();
    }
  }
  const k=m.targetId;
  c.save();c.translate(xo,yo);c.rotate((air?-.19:.016)+hit*.16+out*(air?1.54:1.17));c.scale(-2.81,2.81);c.translate(0,116);
  const target={id:k,side:1-m.side,hp:500,state:b<0?'idle':'hit',x:0,y:b>6?103:0,t:b<0?0:Math.min(b+1,19),dir:-1,vx:0,vy:b<12?11:-6,remaining:28,phase:'active',move:null};
  if(!V.Cartum?.filme?.rival(c,m,b))V.drawFighter(c,target,(b+90)/60,{style:0,separation:270,mirrorSkin:m.side===0&&k===0});c.restore();
  if(p.effects&&b>=-6&&b<19){
    c.save();c.translate(destX,destY);c.rotate(air?.92:-.09);
    c.globalAlpha*=p.effects*ease(-6,1,b)*(1-ease(3,19,b));
    stamp(c,'soco',clamp(4+Math.floor(b/3),1,8),-1297,-553,1557,1106);
    c.restore();
  }
  if(!V.Cartum?.filme?.ataque(c,m,b,x,y,destX,destY,frame)){const key=air?'ceu':'terra',rect=frames[key][frame];
  c.save();c.translate(x,y);c.scale(size,size);
  if(m.side===1&&k===0)c.filter='hue-rotate(144deg) saturate(1.2)';
  stamp(c,key,frame,-rect[2]*.5,air?-rect[3]*.5:-(frame<2?610:576),rect[2],rect[3]);c.restore();}
  if(b>=0){
    glow(c,destX,destY,495,'#ff7423',hit*p.flash);
    if(p.effects){
      const i=clamp(Math.floor(b*.43),0,8);
      spark(c,i,destX+out*105,destY,(611+383*ease(0,9,b)),p.effects*(1-ease(12,21,b)),air?1.23:.25);
      for(let j=0;j<27;j++){
        const a=rand(j)*5.9-3.1,r=(71+rand(j+351)*58)*Math.pow(b+.04,.8);
        ink(c,destX+r*Math.cos(a),destY+r*Math.sin(a),38+rand(38+j)*77,rand(20+j)*5+1,a,j%2?'#ffb94a':'#fff6c6');
      }
    }
  }
  c.restore();
}
function draw(c,m,p=V.prefs){
  if(m.id)return V.Auge.draw(c,m,p);
  const t=m.age,b=t-peak(m.air),hit=b<0?0:1-ease(1,16,b);
  c.save();c.setTransform(1,0,0,1,0,0);
  c.fillStyle='#160813';c.fillRect(0,0,1920,1080);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  if(m.dir<0){c.translate(1920,0);c.scale(-1,1)}
  c.translate(hit*p.shake*18*Math.sin(t*2),hit*p.shake*13*Math.cos(t*1.6));
  const z=.08+.24*(1-ease(0,54,t))+.097*hit;
  stamp(c,'sol',0,-960*z,-540*z-(m.air?28:0),1920*(1+z),1080*(1+z));
  if(t<16)portrait(c,m,p);
  else scene(c,m,p,b,hit);
  flares(c,m,p,hit);
  const edge=c.createRadialGradient(956,535,390,956,535,1118);
  edge.addColorStop(0,'#16071400');edge.addColorStop(1,'#100414c9');
  c.fillStyle=edge;c.fillRect(-30,-32,1980,1144);
  if(p.flash&&b>=0&&b<3){
    c.save();c.globalAlpha*=p.flash*(.32-b*.11);c.fillStyle='#ffda86';c.fillRect(-24,-24,1970,1130);c.restore();
  }
  c.restore();
}
V.AscensaoK={sheets,frames,trace,align,trail,impact,emitter,relight,recoilPose,ticks,draw,cue};
})();
