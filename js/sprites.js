
(() => {
  'use strict';
  const V=globalThis.V;
  V.looks=['Anime','3D cel shading','Clássico'];
  const height=[249,252,271,237,255,243];
  // O pivô horizontal corresponde ao apoio no chão, não ao centro
  // do recorte. Assim, um punho projetado não desloca o pé de trás.
  const pivots=[
    [.55,.54,.60,.47,.58,.54,.54,.62,.51,.456,.352,.47,.244,.283,.441,.53],
    [.56,.56,.57,.42,.57,.55,.54,.68,.57,.482,.379,.53,.323,.303,.462,.55],
    [.50,.51,.54,.42,.46,.52,.51,.55,.49,.386,.329,.42,.257,.260,.375,.50],
    [.50,.51,.53,.45,.5,.54,.52,.59,.50,.404,.333,.44,.254,.261,.391,.48],
    [.54,.54,.57,.45,.49,.54,.52,.61,.50,.44,.389,.46,.271,.286,.412,.48],
    [.51,.51,.51,.46,.51,.55,.52,.61,.52,.425,.34,.44,.256,.277,.397,.46]
  ];
  const secondary=[.53,.53,.50,.50,.52,.48,.38,.52,.36,.47,.52,.54,.52,.418,.358,.53];
  const tags=[0,1,2,3,5,8,12,4,14,11,7,7,8,14,10,15];
  const nominal=[1,.956,1.015,.89,.685,1.025,.844,.938,.935,.969,.896,1.127,1,.702,.943,1.13,
      1,.966,.984,.925,1.008,.949,.82,.67,.914,1.068,.75,.38,1.015,.956,.91,1.068];
  const charged=new Set(['team','link','super']);
  const sheets=V.sheets=V.poses.map((poses,id)=>(V.novaFrames[id]?'abcdef':'ab').split('').map(s=>{
    return V.prancha('cel'+id+s,id);
  }));
  function action(f){
    const {move:m,t,id}=f;
    const k=m.id,age=t-m.startup,lead=t/m.startup;
    const recover=(age-m.active)/m.recovery;
    const powered=charged.has(k);
    const impact={
      light:9,medium:[10,14,10,12,9,10][id],heavy:[12,12,10,12,12,10][id],low:13,
      launcher:11,anti:11,throw:25,
      special:[10,14,10,12,14,14][id],rush:[10,14,10,13,10,14][id],
      skill:[11,14,13,11,20,14][id],assist:[10,14,10,13,14,14][id],
      alt:[11,14,13,11,20,14][id],
      super:id%2||id===4?29:30,team:29,link:30
    }[k]??9;
    const air=m.air&&!powered;
    const anticipation=air?6:powered?28:k==='throw'?24:k==='launcher'||k==='low'||m.anti?4:k==='skill'&&id===4?5:impact===12?21:8;
    if(age<0)return powered&&lead>.77?31:anticipation;
    if(age<m.active || recover<.16)return air?(k==='light'?9:22):impact;
    if(powered)return recover<.61?31:recover<.85?28:1;
    if(air)return 6;
    if(recover<.56)return impact===12?21:impact===13?4:impact===10?9:impact===11?8:impact===25?24:1;
    return recover<.83?1:0;
  }
  function pose(f,sec){
    if(V.novaFrames[f.id])return V.novaPose(f,sec);
    const {state:s,t,id}=f;
    if(f.move&&(s==='attack'||s==='throw'))return action(f);
    switch(s){
      case 'hit':return (f.y>35||f.vy>5)&&t>3?26:7;
      case 'knockdown':case 'ko':
        if(f.y>0)return 26;
        if(s==='knockdown')return f.remaining<6?23:27;
        return t<4?7:t<12?26:27;
      case 'win':return t<12?1:t<28?0:15;
      case 'crouch':case 'guardLow':return 4;
      case 'guard':return !f.vx?5:[20,17,2,5][Math.floor(t/6)%4];
      case 'block':case 'parry':return f.low?4:t<6?20:5;
      case 'jump':return t<3?23:6;
      case 'fall':return f.y<48?23:6;
      case 'dash':return Math.floor(t/4)%2?19:3;
      case 'walk':return [18,2,17,16,2,18][Math.floor(t/5)%6];
      case 'exit':return t<3?1:3;
      case 'enter':return t<4?19:t<9?23:1;
      default:{
        const phase=(sec*[.85,.67,.55,1.14,.62,.83][id]+id*.23)%1;
        return phase<.42?0:phase<.59?16:phase<.89?1:16;
      }
    }
  }
  const glow=['#ff6940','#7af6ff','#ffba41','#adff72','#e7c8ff','#ff7dbc'];
  function drawCel(c,f,time,opts){
    const id=f.id,table=V.poses[id];
    let ix=pose(f,time);
    if(ix>=132){
      if(V.drawInk(c,f,ix-132,opts))return;
      ix=0;
    }
    if(ix>=32){
      const n=ix-32,im=sheets[id][2+Math.floor(n/25)];
      if(im?.naturalWidth)return V.novaDraw(c,f,n,im,opts);
      ix=0;
    }
    if(ix>=16&&(!table[ix]||!sheets[id][1]?.naturalWidth))ix=tags[ix-16];
    const sheet=sheets[id][ix>>4],box=table[ix];
    if(!sheet?.naturalWidth||!box)return V.drawClassic(c,f,time,opts);
    const [sx,sy,sw,sh]=box;
    const stature=height[id];
    const anchor=ix<16?pivots[id][ix]:secondary[ix-16];
    const ratio=ix===27?stature*1.21/sw:
      Math.max(.63,Math.min(1.22,stature*nominal[ix]/sh));
    const w=sw*ratio,h=sh*ratio;
    let x=-w*anchor,y=-h+2;
    if(ix===26)y-=f.y>0?26:7;
    if(ix===27)x-=12;
    if(f.state==='hit'&&f.t<3)x-=6;
    if(f.state==='attack'||f.state==='throw'){
      if(f.phase==='startup'&&ix===8)x-=6;
      if([9,10,12,13,14,24,29,30].includes(ix))x+=ix===9?11:17;
      if(f.move.air&&ix!==6)y-=14;
    }
    c.save();
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
    if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    if(ix>=28){
      c.shadowColor=glow[id];c.shadowBlur=9*V.prefs.effects;
    }
    c.drawImage(V.Prisma.fonte(sheet),sx,sy,sw,sh,x,y,w,h);
    c.restore();
  }
  V.celFrame=pose;
  // Pé da frente levantado, extensão, transferência e recolhimento.
  // As pranchas dedicadas mantêm as mãos em guarda nas quatro poses.
  const passoAstro=['p3','p0','p1','p2'],passoLume=[9,8,10,11];
  V.drawIgnicao=function(c,f,time=0,opts={}){
    if(f.state==='walk'&&f.rupturaRun){
      const corrida={id:f.id,state:'dash',t:f.t%V.rules.dash,dir:f.dir,vx:f.vx};
      return drawCel(c,corrida,time,opts);
    }
    if(f.id!==0&&(f.state==='walk'||f.state==='guard')){
      const i=V.Passos.fase(f);
      if(f.id===3?V.drawInk(c,f,passoLume[i],opts):quadro(c,f,opts,passoAstro[i],time))return;
    }
    return drawCel(c,f,time,opts);
  };

  const normalSintonia=['light','medium','heavy'];
  const curva=v=>{const u=Math.min(Math.max(v,0),1);return u*u*(3-2*u)};
  // Arranque, extensão e recolhimento de cada ataque no ar. As cifras
  // indicam quadros de Ignição e as letras as pranchas da Constelação.
  const noAr=[null,
    [['m2','a2','s0','a2'],['m2','a1','s1','a1'],['m2','a3','kick','a3']],
    [['m2','a2','s0','a2'],['m2','a1','s1','a1'],['m2','a3','s2','m2']],
    [[66,67,17,66],[66,67,68,69],[66,37,68,67]],
    [['m2','a2','s0','a2'],['m2','a1','s1','a0'],['m2','a3','kick','a3']],
    [['m2','a2','s0','a2'],['m2','a3','s1','a2'],['m2','a0','kick','m2']]
  ];
  const serie={a:'attack',m:'move',s:'strike',r:'counter',p:'step',g:'guard'};
  function quadro(c,f,opts,key,time){
    if(typeof key==='number'){
      drawPose(c,{...f,study:32+key},time,opts);return true;
    }
    if(key==='kick'){
      drawCel(c,f,time,opts);return true;
    }
    const name='astro'+f.id+serie[key[0]],sheet=V.Constelacao?.sheets[name];
    const rect=V.mapaAstros?.[name]?.[+key[1]];
    if(!rect||!sheet?.naturalWidth)return false;
    if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(V.Prisma.fonte(sheet),...rect);return true;
  }
  function sintoniaPose(c,f,time,opts){
    const art=V.Tempera?.sintonia[f.id];
    if(!art || V.game?.page!=='play')return false;
    const {id,state,t,move:m}=f;
    if(state==='dash' && id!==3){
      const p=t/Math.max(1,t+f.remaining),back=f.backstep??f.vx*f.dir<0;
      const key=back?(p<.28?'r3':p<.59?'p3':p<.84?'p2':'g3'):
        (p<.15*art.pace?'g3':p<.72?'m0':p<.88?'p0':'g3');
      c.save();
      const ok=quadro(c,f,opts,key,time);
      c.restore();return ok;
    }
    if(f.pursuit && (state==='jump'||state==='fall')){
      const lean=curva((f.vy+2)/16);
      c.save();c.translate(0,-110);c.rotate((.19/art.pace)*lean);c.translate(0,110);
      drawPose(c,f,time,opts);c.restore();return true;
    }
    if(state!=='attack'||!m)return false;
    const i=normalSintonia.indexOf(m.id);
    if(i<0||m.air&&f.y<=0)return false;
    const age=t-m.startup,back=age-m.active;
    const lead=curva(t/Math.max(m.startup,1));
    const reach=V.Tempera.extensao(id,i,!!m.air,opts.separation??m.range,f.y);
    if(!m.air){
      if(!reach.dx)return false;
      const lift=lead*(1-curva(back/Math.max(1,m.recovery*.6)));
      c.save();c.translate(lift*reach.dx,0);drawPose(c,f,time,opts);c.restore();
      return true;
    }
    const clip=noAr[id][i],coil=curva((t/m.startup-.33)*1.5);
    const exit=curva(back/(art.pace*(4+i)));
    const key=age<0?(lead<.61?clip[0]:clip[1]):back<0?clip[2]:
      exit<.55?clip[3]:id===3?(f.vy<0?69:66):'m2';
    const pull=coil*(1-exit);
    const angle=reach.a*pull-(1-lead)*lead*.38;
    c.save();
    c.translate(reach.dx*pull,-111-Math.max(0,Math.sin(angle)*100-f.y));
    c.rotate(angle);c.translate(0,111);
    const ok=quadro(c,f,opts,key,time);
    c.restore();return ok;
  }

  function forja(c,f,time,opts) {
    const style=opts.style??V.prefs.style;
    const m=f.move, r=f.recoil;
    if(style!==0 || Number.isInteger(f.study)) return false;
    if(f.id && sintoniaPose(c,f,time,opts))return true;
    if (f.id===0 && f.state==='attack' && m?.air && f.y>0 &&
        ['light','medium','heavy'].includes(m.id)) {
      const windup=f.t/m.startup, age=f.t-m.startup;
      const seq=m.id==='heavy'?[66,67,37,68]:m.id==='light'?[66,67]:[66,67,67];
      const out=m.id==='heavy'?69:m.id==='medium'?68:16;
      const pose=age<0 ? seq[Math.floor(seq.length*windup)] :
        age<m.active?out:age<m.active+3?(out===69?68:67):f.vy<0?18:66;
      const power=Math.min(1,windup)*Math.max(0,1-Math.max(0,age-m.active)/5);
      const stretch=Math.max(-18,Math.min(out===16?51:39,(opts.separation??180)-(out===69?211:out===68?165:135)));
      const angle=out===69 ? .2 : out===16 ? .13 : -.07;
      c.save();
      c.translate(stretch*power,-105+(out===16?13*power:0));
      c.rotate(angle*power);
      c.translate(0,105);
      drawPose(c,{...f,study:32+pose},time,opts);
      c.restore();
      return true;
    }
    if (r && V.Tempera?.draw(c,f,opts)) return true;
    if(r && f.state==='hit') {
      const age=f.t-r.age;
      const ground=f.y<=0 && r.kind!=='bounce';
      const release=Math.max(0,1-age/12);
      const pressure=Math.min(1,r.weight/10);
      const follow=(.04+.075*pressure)*pressure*release*release;
      const turn=r.kind==='slam'?Math.min(1,age/6)*.38:
        r.kind==='bounce'?.26-.015*age:r.kind==='rebound'?-.29*release:0;
      const a=(ground?follow:follow+turn)*r.dir*f.dir;
      c.save();
      const pivot=ground?0:99;
      c.translate(0,-pivot);
      c.rotate(a);c.translate(0,pivot);
      let body=f;
      if (!ground && age<3 && r.kind==='hit' && ['light','medium'].includes(f.reactionMove)) {
        body={...f,y:0};
      }
      if (r.kind==='bounce' || r.kind==='slam') {
        // A pose da queda não volta a ficar em pé no quadro exato do quique.
        const pose=(f.id===0||f.id===3)?32+(r.kind==='slam'&&age<2?55:56):26;
        body={...f,study:pose,y:Math.max(1,f.y),t:Math.max(7,f.t)};
      }
      drawPose(c,body,time,opts);c.restore();
      return true;
    }
    return false;
  }
  V.drawFighter=function(c,f,time,opts={}){
    if(!forja(c,f,time,opts))drawPose(c,f,time,opts);
  };
  function drawPose(c,f,time,opts){
    const style=opts.style??V.prefs.style;
    if(style===0&&f.id!==0&&f.id!==3&&V.Constelacao?.draw(c,f,time,opts))return;
    if(V.hd?.boxes[f.id]&&!Number.isInteger(f.study)){
      if(style===0&&V.hd.draw(c,f,time,opts))return;
      // Nos demais estilos ou enquanto a prancha HD carrega, a tentativa
      // também é um golpe simples. Mantém intactos o lutador e a técnica.
      if(f.move?.id==='super'&&V.game?.page!=='studio'){
        f={...f,move:{...f.move,id:f.id===3?'heavy':'medium',cost:0}};
      }
    }
    if(style===0)return drawCel(c,f,time,opts);
    const draw=style===1?V.drawModel:V.drawClassic;
    if(charged.has(f.move?.id)){
      c.save();
      c.filter='brightness(1.24) saturate(1.5) hue-rotate(26deg)';
      draw(c,f,time,opts);
      c.restore();
    }else draw(c,f,time,opts);
  };
})();

