/* Ignição HD. As pranchas têm índices locais, independentes das 180
   poses do Estúdio. Cada recorte traz o arquivo, o retângulo de origem
   e o retângulo de destino em relação ao pé de apoio. */
(() => {
  'use strict';
  const V=globalThis.V;
  const boxes={
    0:[
      ["hd0_0",5,5,542,595,-116.57,-245,224.013,246],
      ["hd0_0",568,5,546,603,-118.493,-248,225.384,249],
      ["hd0_0",5,628,547,613,-118.782,-251,224.779,252],
      ["hd0_0",568,628,553,606,-120.033,-249,228.063,250],
      ["hd0_1",5,5,603,611,-146.437,-244,241.782,245],
      ["hd0_1",627,5,489,612,-135.623,-248,198.792,249],
      ["hd0_1",5,635,612,618,-145.563,-242,240.633,243],
      ["hd0_1",627,635,497,620,-133.592,-246,197.84,247],
      ["hd0_2",5,5,564,608,-117.007,-241,224.429,242],
      ["hd0_2",609,5,563,607,-116.8,-241,224.4,242],
      ["hd0_2",5,623,594,608,-116.832,-239,234.455,240],
      ["hd0_2",609,623,563,607,-117.283,-242,225.327,243],
      ["hd0_3",5,5,586,605,-116.192,-231,224.69,232],
      ["hd0_3",625,5,577,599,-117.98,-233,225.377,234],
      ["hd0_3",5,622,610,600,-119.88,-231,235.88,232],
      ["hd0_3",625,622,605,607,-120.655,-236,236.217,237],
      ["hd0_4",5,5,464,607,-60.927,-245,187.855,246],
      ["hd0_4",636,5,574,609,-68.851,-246,232.758,247],
      ["hd0_4",5,629,621,610,-67.746,-248,253.505,249],
      ["hd0_4",636,629,505,614,-60.664,-245,202.186,246],
      ["hd0_5",5,5,586,639,-122.072,-242,222.782,243],
      ["hd0_5",620,5,590,637,-119.06,-236,219.458,237],
      ["hd0_5",5,654,596,582,-116.752,-208,214.045,209],
      ["hd0_5",620,654,605,512,-118.122,-181,215.188,182],
      ["hd0_6",5,5,566,595,-114.074,-226,215.899,227],
      ["hd0_6",609,5,550,603,-118.506,-238,217.923,239],
      ["hd0_6",5,645,594,627,-138.989,-253,240.589,254],
      ["hd0_6",609,645,592,630,-145.602,-261,246.146,262],
      ["hd0_7",5,5,560,554,-84.509,-208,211.272,209],
      ["hd0_7",663,5,590,588,-89.504,-222,223.761,223],
      ["hd0_7",5,629,648,553,-101.297,-215,253.241,216],
      ["hd0_7",663,629,542,614,-78.706,-222,196.765,223],
      ["hd0_8",5,5,582,573,-91.419,-224,228.546,225],
      ["hd0_8",653,5,598,585,-94.869,-231,237.173,232],
      ["hd0_8",5,600,638,561,-101.612,-228,260.544,229],
      ["hd0_8",653,600,594,575,-94.224,-227,235.56,228],
      ["hd0_9",5,5,585,578,-101.562,-179,182.188,180],
      ["hd0_9",606,5,590,491,-125.902,-185,223.656,186],
      ["hd0_9",5,635,545,573,-109.25,-221,211.114,222],
      ["hd0_9",606,635,591,620,-126.184,-245,234.456,246],
      ["hd0_10",5,5,498,506,-103.714,-197,194.857,198],
      ["hd0_10",513,5,443,615,-93.039,-240,173.378,241],
      ["hd0_10",5,630,482,488,-97.471,-188,186.667,189],
      ["hd0_10",513,630,452,614,-86.701,-229,169.118,230],
      ["hd0_11",5,5,532,615,-109.409,-242,210.098,243],
      ["hd0_11",588,5,569,615,-126.225,-247,229.39,248],
      ["hd0_11",5,630,573,611,-126.207,-243,228.775,244],
      ["hd0_11",588,630,537,599,-102.722,-222,199.841,223],
      ["hd0_12",5,5,506,494,-101.22,-199,204.878,200],
      ["hd0_12",700,5,625,501,-125.025,-192,240.96,193],
      ["hd0_12",5,567,527,552,-97.376,-195,187.091,196],
      ["hd0_12",700,567,685,535,-125.989,-191,246.034,192],
      ["hd0_13",5,5,549,522,-113.551,-206,217.748,207],
      ["hd0_13",624,5,566,597,-92.793,-213,202.85,214],
      ["hd0_13",5,619,604,604,-109.005,-210,211,211],
      ["hd0_13",624,619,609,603,-111.795,-204,207.047,205]
    ],
    3:[
      ["hd3_0",5,5,441,604,-86.218,-236,172.829,237],
      ["hd3_0",456,5,441,607,-86.876,-239,174.149,240],
      ["hd3_0",5,626,441,611,-87.384,-242,175.167,243],
      ["hd3_0",456,626,441,597,-88.704,-240,177.813,241],
      ["hd3_1",5,5,478,610,-114.212,-236,185.546,237],
      ["hd3_1",493,5,259,607,-69.213,-240,102.375,241],
      ["hd3_1",5,626,468,609,-103.369,-234,180.412,235],
      ["hd3_1",493,626,307,611,-86.24,-238,119.696,239],
      ["hd3_2",5,5,471,611,-90.296,-234,180.977,235],
      ["hd3_2",514,5,471,612,-89.764,-233,179.911,234],
      ["hd3_2",5,627,499,611,-89.143,-231,189.333,232],
      ["hd3_2",514,627,470,610,-90.059,-233,180.118,234],
      ["hd3_3",5,5,512,604,-95.731,-225,191.462,226],
      ["hd3_3",595,5,507,605,-94.866,-226,190.108,227],
      ["hd3_3",5,621,580,606,-104.02,-225,216.272,226],
      ["hd3_3",595,621,518,606,-96.964,-226,193.927,227],
      ["hd3_4",5,5,335,607,-35.565,-234,129.347,235],
      ["hd3_4",594,5,517,604,-54.711,-235,201.894,236],
      ["hd3_4",5,622,579,602,-60.523,-237,228.877,238],
      ["hd3_4",594,622,376,603,-51.755,-235,146.862,236],
      ["hd3_5",5,5,446,645,-80.79,-233,161.58,234],
      ["hd3_5",478,5,449,629,-81.447,-228,163.258,229],
      ["hd3_5",5,660,463,587,-79.026,-200,158.395,201],
      ["hd3_5",478,660,457,517,-78.705,-176,156.379,177],
      ["hd3_6",5,5,491,612,-88.4,-220,177.162,221],
      ["hd3_6",506,5,491,613,-93.047,-232,186.476,233],
      ["hd3_6",5,632,489,617,-97.595,-246,195.592,247],
      ["hd3_6",506,632,491,616,-100.938,-253,202.29,254],
      ["hd3_7",5,5,460,646,-58.886,-206,147.214,207],
      ["hd3_7",669,5,654,535,-98.35,-200,245.876,201],
      ["hd3_7",5,661,445,579,-56.2,-182,140.501,183],
      ["hd3_7",669,661,517,626,-67.016,-202,167.54,203],
      ["hd3_8",5,5,374,594,-51.024,-202,127.561,203],
      ["hd3_8",626,5,579,594,-80.312,-205,200.78,206],
      ["hd3_8",5,616,611,559,-60.222,-203,223.045,204],
      ["hd3_8",626,616,473,601,-64.792,-205,161.98,206],
      ["hd3_9",5,5,461,492,-55.873,-168,158.308,169],
      ["hd3_9",483,5,446,552,-80.836,-179,145.309,180],
      ["hd3_9",5,650,435,581,-78.351,-210,157.794,211],
      ["hd3_9",483,650,468,635,-87.237,-236,174.474,237],
      ["hd3_10",5,5,383,526,-76.546,-190,138.876,191],
      ["hd3_10",398,5,379,617,-75.727,-230,141.605,231],
      ["hd3_10",5,632,379,465,-81.764,-178,145.752,179],
      ["hd3_10",398,632,364,608,-68.8,-214,128.432,215],
      ["hd3_11",5,5,478,612,-89.723,-228,178.695,229],
      ["hd3_11",540,5,486,616,-93.752,-233,184.456,234],
      ["hd3_11",5,635,525,620,-101.901,-228,193.798,229],
      ["hd3_11",540,635,517,602,-94.43,-212,182.825,213],
      ["hd3_12",5,5,491,522,-97.569,-191,180.554,192],
      ["hd3_12",700,5,604,563,-110.48,-190,204.959,191],
      ["hd3_12",5,588,536,567,-96.34,-188,178.63,189],
      ["hd3_12",700,588,685,573,-117.054,-183,220.091,184],
      ["hd3_13",5,5,473,545,-82.956,-179,156.133,180],
      ["hd3_13",654,5,466,576,-75.972,-183,148.739,184],
      ["hd3_13",5,627,509,612,-77.09,-179,149.607,180],
      ["hd3_13",654,627,639,602,-95.802,-187,199.593,188]
    ]
  };
  const sheets={};
  // O filme e as pranchas de estudo usam os quadros originais. Evitamos
  // decodificar na luta as folhas 6 a 9 e 13, reservadas à transformação.
  for(const id of [0,3])for(const page of [0,1,2,3,4,5,10,11,12]){
    const key='hd'+id+'_'+page;
    sheets[key]=V.prancha(key,id);
  }
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const pick=(list,t,d)=>list[clamp(Math.floor(list.length*t/Math.max(1,d)),0,list.length-1)];
  const ease=v=>{const u=clamp(v,0,1);return u*u*(3-2*u)};
  const breath=[0,0,1,2,3,3,2,1],tired=[0,0,1,3,2,3,1,0];
  const bases={light:8,medium:12,heavy:16};
  const baseFor=f=>f.move.id==='super'?(f.id===3?16:12):bases[f.move.id];
  function strike(f,tr){
    const m=f.move,superMove=m.id==='super';
    const b=baseFor(f);
    if(!b||superMove&&V.game?.page==='studio')return;
    const age=f.t-m.startup,back=age-m.active;
    if(m.air&&!superMove){
      // As poses aéreas de Ignição mantêm o figurino normal até o pouso.
      if(f.y<=0&&back>=0)return (tr?tr.frame-tr.landing:back)<5?40:0;
      return;
    }
    if(age<0)return pick(superMove||m.id==='heavy'?[0,b,b,b+1,b+1]:[b,b,b+1,b+1],f.t,m.startup);
    if(back<0)return b+2;
    return pick(superMove?[b+2,b+3,b+3,b,0,0,1]:[b+2,b+3,b+3,b+3,0,1],back,m.recovery);
  }
  // Laços, reflexos e iluminação podem redesenhar o mesmo quadro. A
  // posição real do lutador só avança uma vez por passo da simulação.
  const tracks=new WeakMap();
  function observe(f){
    const game=V.game?.fight;
    if(!game||f.maxHp===undefined||V.game.page!=='play')return;
    const actor=game.active(f.side);
    if(actor.id!==f.id||actor.state!==f.state)return;
    let tr=tracks.get(actor);
    if(!tr||tr.frame>game.frame){
      tr={x:actor.x,y:actor.y,state:f.state,frame:-1,landing:-9,rise:-9};
      tracks.set(actor,tr);
    }
    if(tr.frame!==game.frame||tr.state!==f.state){
      if(tr.y>0&&actor.y<=0)tr.landing=game.frame;
      if((tr.state==='guardLow'||tr.state==='crouch')&&f.state==='idle')tr.rise=game.frame;
      const delta=Math.abs(actor.x-tr.x);
      tr.distance=tr.state===f.state?(tr.distance||0)+delta:0;
      tr.still=delta<.05;
      tr.frame=game.frame;tr.x=actor.x;tr.y=actor.y;tr.state=f.state;
    }
    return tr;
  }
  function frame(f,sec,tr){
    const {t,state}=f,wind=f.id===3;
    switch(state){
      case 'attack':if(f.move)return strike(f,tr);return;
      case 'walk':case 'guard':{
        const distance=tr?.distance??Math.abs(f.vx)*t;
        const step=Math.floor(distance/(wind?44:31))%4;
        const still=tr?.still??!f.vx;
        if(state==='guard')return t<3||still?20:[20,7,6,5][step];
        return still?0:4+step;
      }
      case 'parry':case 'block':return f.low?23:t<5||state==='parry'?21:20;
      case 'guardLow':case 'crouch':return t<4?22:23;
      case 'jump':return t<2?40:f.vy>5?41:42;
      case 'fall':return f.vy>-4?42:43;
      case 'dash':
        if(f.vx*f.dir>=0)return pick([48,49,49,50,51,51],t,f.id===0||f.remaining>0?t+f.remaining:V.rules.dash);
        if(t<3)return 21;
        if(wind&&f.backstep)return pick([21,21,7,7,20],t,t+f.remaining);
        if(t>=8)return t<10?7:20;
        return;
      case 'hit':
        if(f.y>0)return;
        if(f.remaining<=5)return 47;
        if(f.lastDamage<60)return 44;
        if(f.lastDamage<95)return t<9?45:44;
        return t<11?46:45;
      case 'knockdown':if(f.y<=0&&f.remaining<=4)return 40;return;
      case 'ko':if(f.y<=0&&t<8)return t<4?45:46;return;
      case 'win':if(f.y>0)return 43;if(t<10)return 0;return;
      case 'idle':
        if(tr&&tr.frame-tr.landing<5)return 40;
        if(tr&&tr.frame-tr.rise<4)return tr.frame-tr.rise<2?22:20;
        if(f.hp<=f.maxHp*.28)return tired[Math.floor(sec*9.8)%8];
        return breath[Math.floor(sec*(wind?7.9:6.25))%8];
    }
  }
  // O passo acompanha a distância visual de contato sem esticar o
  // desenho nem deslocar as caixas de colisão.
  function reach(f,separation){
    const m=f.move;
    if(!m||f.state!=='attack'||m.air&&m.id!=='super')return 0;
    const big=m.id==='super',body=boxes[f.id][baseFor(f)+2];
    const target=big?Math.min(m.range,separation??m.range)+7:m.range-32;
    const gap=clamp(target-body[5]-body[7],big?-54:-6,big?171:42);
    const delay=big?3:0;
    const step=ease((f.t-delay)/Math.max(1,m.startup-delay));
    const back=ease((f.t-m.startup-m.active)/Math.max(1,m.recovery*(big?.28:.73)));
    return gap*step*(1-back);
  }
  function draw(c,f,time,opts){
    const index=frame(f,time,observe(f));
    if(f.id===3&&V.Constelacao?.draw(c,f,time,opts,index))return true;
    if(f.id===0 && V.Brasa?.draw(c,f,time,opts,index))return true;
    if(index===undefined)return false;
    const [key,sx,sy,sw,sh,x,y,w,h]=boxes[f.id][index],im=sheets[key];
    if(!im?.naturalWidth)return false;
    c.save();
    if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(V.Prisma.fonte(im),sx,sy,sw,sh,x+reach(f,opts.separation),y+1,w,h);
    c.restore();
    return true;
  }
  V.hd={boxes,sheets,frame,draw};
})();
