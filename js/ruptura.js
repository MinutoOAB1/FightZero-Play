/* Ruptura • poses exclusivas de Kairo durante a luta, no estilo ilustrado.
   O recorte é escolhido pelo estado da simulação. Reflexos, rastros e
   redesenhos consultam a mesma pose, sem consumir os comandos do jogador. */
(()=>{
  'use strict';
  const V=globalThis.V, old=V.drawFighter;
  const cuts={"corrida":[634,571,587],"encaixe":[628,625,624],"martelo":[633,611,607],"ar":[622,580,586],"passos":[621,611,582],"esquiva":[624,589,649],"palma":[618,618,633],"impulso":[635,569,649],"chute":[622,589,627],"ascendente":[619,622,613],"gancho":[623,618,622]},sheets={},cells={};
  const anchor={
    encaixe:[[298,609,.416],[929,609,.416],[298,1237,.41],[957,1237,.41]],
    martelo:[[298,616,.409],[929,615,.409],[293,1237,.412],[923,1239,.397]],
    ar:[[285,617,.4],[918,568,.43],[297,1197,.417],[923,1187,.425]],
    corrida:[[284,603,.385],[927,592,.37],[292,1224,.39],[908,1228,.382]],
    impulso:[[282,608,.39],[921,608,.375],[294,1228,.366],[914,1232,.394]],
    passos:[[292,605,.416],[915,602,.416],[291,1229,.41],[904,1224,.421]],
    esquiva:[[291,600,.418],[907,597,.397],[329,1238,.42],[934,1195,.42]],
    palma:[[292,609,.416],[921,610,.409],[287,1239,.408],[925,1242,.404]],
    chute:[[258,612,.405],[904,612,.402],[238,1240,.406],[880,1240,.4]],
    gancho:[[292,593,.414],[917,594,.421],[276,1232,.419],[911,1232,.417]],
    ascendente:[[298,610,.407],[938,611,.412],[313,1244,.425],[942,1241,.41]]
  };
  for(const [key,regs] of Object.entries(anchor)){
    const [mid,a,b]=cuts[key],im=sheets[key]=V.prancha('ruptura_'+key,0);
    regs.forEach(([cx,base,scale],i)=>{
      const div=i<2?a:b,sx=i%2?div:0,sy=i<2?0:mid;
      const sw=(sx?1254:div)-sx,sh=(sy?1254:mid)-sy;
      cells[key+i]=[im,sx,sy,sw,sh,(sx-cx)*scale,(sy-base)*scale,sw*scale,sh*scale];
    });
  }
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const pick=(seq,r)=>seq[clamp(Math.floor(r*seq.length),0,seq.length-1)];
  const cycle=(d,period,seq)=>{
    const i=(d%period)*seq.length/period,j=Math.floor(i);
    // Desconta a distância percorrida enquanto o mesmo calcanhar tem apoio.
    return [seq[j],(.5-(i-j))*period/seq.length*.72];
  };
  const walk=['passos0','passos1',4,5,'passos2',6,7,'passos2'];
  const run=['corrida2','corrida0','corrida1','corrida3','impulso3','impulso0','impulso1','impulso2'];
  function travel(f){
    const t=f.t;
    if(f.state==='walk' && !f.y) {
      return f.rupturaRun?cycle(f.stride||0,224,run):cycle(f.stride||0,112,walk);
    }
    if(f.state==='idle' && f.rupturaBrake)
      return [f.rupturaBrake>=4?'passos3':f.rupturaBrake>=2?'ascendente3':'passos2',-f.rupturaBrake];
    if(f.state==='idle' && f.rupturaTap)
      return [f.stepSign===f.dir?'passos0':'passos3',f.stepSign*f.dir*2];
    if(f.state==='dash'){
      if(f.rupturaStep)return [f.y?(t<3?'esquiva3':'ar0'):['ascendente0','corrida2','impulso1','impulso3','encaixe1'][t]];
      if(f.rupturaDodge==='air')return [t<2?'ar0':t<7?'esquiva3':'ar0',0,Math.round(6*Math.sin(t*.33))];
      if(f.rupturaDodge)return [t<2?'ascendente3':t<9?(f.backstep?'esquiva2':'esquiva1'):t<12?'esquiva0':'passos2',0,0];
      if(f.backstep)return [t<2?'passos2':t<6?'passos3':'ascendente3'];
      return [['ascendente0','corrida2','impulso0','impulso1','impulso1','impulso2','impulso2','impulso3','corrida2'][t]];
    }
    if(f.state==='jump' && f.y>0 && (f.pursuit||t<7))return ['ar0',0,-clamp(7-t,0,7)];
    if(f.state==='fall' && f.y>0 && f.y<55)return ['passos0',0,-5];
  }
  const transition={
    light:'encaixe0',medium:'encaixe3',heavy:'chute3',low:'martelo3',
    special:'palma1',rush:'encaixe2',launcher:'ascendente2'
  };
  const normals={
    light:[[8,9,'encaixe0','encaixe0'],10,['encaixe0',11,'encaixe1',0]],
    medium:[[12,'encaixe1',13,'encaixe2','encaixe3'],14,['encaixe3','encaixe2',15,'encaixe1',0]],
    heavy:[['ascendente3','chute0','chute0',16,'chute1',17,'chute2'],18,['chute2',19,'chute3','chute0','passos2',0]]
  };
  const start={
    launcher:['ascendente3','gancho0','ascendente0','ascendente0','ascendente1'],
    anti:['gancho0','ascendente0','ascendente1','gancho1'],
    skill:['ascendente3','ascendente0','ascendente0','ascendente1'],
    special:['encaixe1','martelo0','palma0','encaixe0'],
    rush:['martelo0','ascendente0','corrida2','impulso0','impulso1'],
    low:['ascendente3','martelo0','esquiva0']
  };
  // A ponta da luva determina o centro da estrela de contato no desenho.
  // A colisão, o recuo e a zona atingida continuam na simulação.
  function upper(id,sep){
    const high=id==='anti',dx=clamp(sep-148,0,51);
    return {pose:high?'gancho2':'gancho1',dx,x:dx+(high?118:116),y:high?192:156};
  }
  function attack(f,sep){
    const m=f.move,id=m.id,t=f.t,age=t-m.startup,back=age-m.active;
    const q=t/m.startup,r=back/m.recovery,from=transition[f.rupturaFrom];
    if(m.air){
      if(f.y<=0 && back>=0)return;
      if(id==='fallFinish'){
        const x=clamp(sep-145,-14,43);
        if(age<0)return [pick(['ar1','ar0','ar2','ar2'],q),x*.35*q,-10*q];
        if(back<0)return ['ar3',x,5];
        return [pick(['ar3','ar3','esquiva3','ar0'],r),x*(1-ease(r*2)),5+8*Math.sin(r*Math.PI)];
      }
      if(!normals[id]||!f.y)return;
      if(age<0){
        if(id==='heavy')return [pick(['ar0','ar2','esquiva3','esquiva3'],q)];
        if(id==='medium'&&from&&t===0)return ['ar1'];
        if(t<2)return ['ar0'];
      }else if(back<0 && id==='light')return ['ar1',clamp(sep-151,-15,43),4];
      else if(back>=0 && back<4)return [id==='heavy'?'esquiva3':'ar0'];
      // Extensões aéreas média e forte conservam ângulos e alcance originais.
      return;
    }
    if(id==='ruin'){
      const x=clamp(sep-149,-6,53);
      if(age<0)return [pick([from||'encaixe1','palma0','palma0','palma1','palma1'],q),x*.6*ease(q)-6*Math.sin(Math.PI*q)];
      if(back<0)return ['palma2',x];
      return [pick(['palma2','palma2','palma1','palma1','palma3','palma3','passos2',0],r),x*(1-ease(r*2))];
    }
    if(from && age<0 && t<Math.min(2,m.startup*.23))
      return [from,f.rupturaFrom==='medium'?24:0];
    const row=normals[id];
    if(row){
      const body=V.hd.boxes[0][row[1]],gap=clamp(m.range-32-body[5]-body[7],-6,42);
      if(age<0)return [pick(row[0],q),gap*ease(q)-(id==='heavy'?6:3)*Math.sin(Math.PI*q)];
      if(back<0)return [row[1],gap];
      return [pick(row[2],r),gap*(1-ease(r/.69))];
    }
    if(!start[id])return;
    if(age<0)return [pick(start[id],q),-4*Math.sin(q*Math.PI)];
    if(id==='launcher'||id==='anti'){
      if(back<0){
        const hand=upper(id,sep),advance=hand.dx;
        if(age===0)return [hand.pose,advance];
        if(age===1&&id==='launcher')return ['gancho2',advance];
        if(age<=2)return ['gancho3',advance];
        return ['ascendente2',advance];
      }
      if(r<.64){
        const lower=id==='anti'?['ascendente2','martelo1','ascendente1','ascendente3','passos2']:
          ['ascendente2','ascendente1','ascendente3','passos2'];
        return [pick(lower,r/.64),23*(1-ease(r*3))];
      }
    }
    if(back>=0&&r>.22&&r<.87&&id!=='low')
      return [pick(id==='skill'?['ascendente2','ascendente1','ascendente3']:['martelo2','martelo3','ascendente3','encaixe1'],(r-.22)/.65)];
  }
  // Trava comum até o ápice. Só o atacante termina a transferência de
  // peso nos últimos quadros da pausa, sem ganhar tempo de ação.
  function release(f){
    const h=f.rupturaHit;
    if(!h||!f.move||f.move.cost)return 0;
    const elapsed=(V.game?.fight?.frame??h.at)-h.at;
    return (f.move.id==='light'?2:f.move.ender?8:5)*
      ease((elapsed-h.hold+1)/(h.total-h.hold+1))*(1-ease((elapsed-h.total)/5));
  }
  function drawPose(c,pose,opts){
    if(!pose)return false;
    const [key,dx=0,dy=0]=pose;
    const cell=typeof key==='number'?V.hd.boxes[0][key]:cells[key];
    if(!cell)return false;
    const [item,sx,sy,sw,sh,x,y,w,h]=cell;
    const im=typeof item==='string'?V.hd.sheets[item]:item;
    if(!im?.naturalWidth)return false;
    c.save();
    if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(V.Prisma.fonte(im),sx,sy,sw,sh,x+dx,y+1+dy,w,h);
    c.restore();return true;
  }
  V.drawFighter=function(c,f,time,opts={}){
    if(f.id===0 && V.game?.page==='play' && !Number.isInteger(f.study)){
      const strike=f.state==='attack'&&f.move&&!f.move.cost;
      if((opts.style??V.prefs.style)===0){
        const pose=strike?attack(f,opts.separation??165):travel(f);
        const dx=strike?release(f):0;
        if(dx){c.save();c.translate(dx,f.move.id==='fallFinish'?dx*.54:0)}
        const drawn=drawPose(c,pose,opts);
        if(!drawn && !f.move?.ender)old(c,f,time,opts);
        if(dx)c.restore();
        if(drawn||!f.move?.ender)return;
      }
      if(f.move?.ender)f={...f,move:{...f.move,id:'heavy'}};
    }
    return old(c,f,time,opts);
  };
  V.Ruptura={sheets,cells,upper};
})();
