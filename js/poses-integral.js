/* Ruptura Integral • 24 novas poses por lutador. Os quadros usam o passo da
   simulação. Reflexo, iluminação e eco recebem a mesma pose sem avançar o jogo. */
(()=>{
 'use strict';
 const V=globalThis.V,previous=V.drawFighter;
 const atlas={"uniao1gancho":[[41,84,520,507,-112.476,-205.412,214.24,208.884],[661,58,559,536,-107.485,-218.535,231.985,222.44,119.52,170.395],[40,666,558,559,-109.824,-229.464,232.128,232.544],[658,654,567,574,-111.488,-234.456,235.872,238.784,116.064,225.304]],"uniao2gancho":[[54,107,517,490,-110.903,-215.867,232.133,220.01],[653,75,545,522,-115.326,-229.652,243.615,233.334,120.69,174.224],[35,670,562,558,-114.108,-243.644,249.528,247.752],[660,648,562,572,-117.744,-252.328,250.652,255.112,128.002,236.272]],"uniao3gancho":[[67,129,476,464,-99.696,-183.518,191.352,186.528],[667,92,528,503,-101.854,-197.896,211.728,201.703,106.265,160.202],[43,688,527,532,-100.596,-213.524,212.908,214.928],[678,661,512,563,-94.94,-224.432,206.848,227.452,107.06,215.948]],"uniao4gancho":[[45,93,524,480,-115.776,-204.2,226.368,207.36],[658,86,539,486,-119.35,-208.188,233.926,210.924,112.406,156.108],[52,691,541,527,-117.284,-228.336,235.876,229.772],[676,667,531,552,-118.26,-239.9,232.578,241.776,107.31,230.264]],"uniao5gancho":[[59,95,463,499,-92.23,-198.297,185.663,200.099],[681,81,490,514,-94.536,-205.444,197.96,207.656,100.192,156.56],[62,675,508,560,-91.829,-220.753,203.708,224.56],[680,655,508,577,-98.172,-230.492,205.232,233.108,103.424,215.544]],"uniao1leves":[[49,32,525,579,-118.863,-242.225,222.075,244.917],[664,32,538,579,-118.863,-242.225,227.574,244.917],[9,669,625,561,-130.728,-231.964,261.875,235.059],[643,689,602,541,-127.925,-226.8,255.85,229.925]],"uniao2leves":[[75,42,485,566,-102.144,-254.816,221.16,258.096],[665,40,543,569,-112.096,-253.476,245.436,257.188],[30,674,575,557,-116.22,-247.085,257.025,248.979],[655,661,557,572,-120.684,-255.736,251.764,258.544]],"uniao3leves":[[55,33,529,575,-101.094,-231.232,214.774,233.45],[679,31,531,577,-100.688,-232.044,215.586,234.262],[49,645,542,590,-104.52,-234.974,217.884,237.18],[653,645,567,592,-112.56,-234.974,227.934,237.984]],"uniao4leves":[[45,27,535,575,-114.009,-242.817,228.445,245.525],[647,37,564,565,-120.549,-239.669,241.956,242.385],[33,653,557,582,-121.688,-245.344,236.168,246.768],[647,666,575,569,-120.555,-239.264,243.225,240.687]],"uniao5leves":[[56,16,516,597,-95.985,-238.76,208.98,241.785],[673,19,532,593,-98.252,-238.134,215.992,240.758],[43,639,529,608,-106.392,-241.606,213.187,245.024],[653,641,565,604,-112.158,-239.396,227.13,242.808]],"uniao1fortes":[[44,5,446,613,-104.118,-242.21,179.292,246.426],[612,8,624,610,-101.854,-240.402,250.224,244.61],[37,630,444,615,-109.484,-244.632,179.376,248.46],[610,661,608,584,-122,-230.2,243.2,233.6]],"uniao2fortes":[[98,89,433,536,-94.224,-240.902,196.149,242.808],[738,7,410,619,-87.168,-278.664,186.14,281.026],[65,717,511,524,-99.426,-235.08,231.994,237.896],[691,791,488,452,-96.849,-203.714,223.992,207.468]],"uniao3fortes":[[55,14,439,596,-94.636,-236.392,176.039,238.996],[645,15,583,596,-84.21,-235.991,233.783,238.996],[46,636,486,604,-102.656,-240.001,194.886,242.204],[640,635,588,604,-103.6,-239.8,235.2,241.6]],"uniao4fortes":[[47,31,409,576,-94.128,-240.68,173.416,244.224],[653,28,551,580,-95.625,-242.95,234.175,246.5],[32,664,471,570,-115.056,-237.995,199.233,241.11],[647,693,565,541,-125.111,-227.445,241.255,231.007]],"uniao5fortes":[[77,5,494,610,-88.704,-237.392,195.624,241.56],[664,7,515,607,-97.812,-236.6,203.94,240.372],[43,631,533,615,-102.7,-239.95,210.535,242.925],[671,634,572,614,-104.804,-237.764,225.368,241.916]],"uniao1corrida":[[35,45,528,554,-113.919,-209.312,201.168,211.074],[672,30,522,569,-112.574,-210.684,195.228,212.806],[34,662,614,532,-112.644,-212.57,232.092,201.096],[668,656,541,573,-121.5,-213.5,202.875,214.875]],"uniao2corrida":[[67,87,530,491,-113.442,-212.306,232.14,215.058],[670,52,504,533,-109.22,-226.47,216.72,229.19],[25,674,597,497,-117.015,-228.68,259.695,216.195],[678,671,514,559,-108.288,-234.611,217.422,236.457]],"uniao3corrida":[[40,82,513,520,-97.146,-195.182,193.914,196.56],[660,67,514,533,-102.6,-200.02,195.32,202.54],[30,677,598,486,-96.646,-201.46,228.436,185.652],[688,674,521,554,-95.634,-206.522,196.938,209.412]],"uniao4corrida":[[65,75,479,502,-112.173,-206.666,199.743,209.334],[683,58,510,517,-117.86,-212.31,211.65,214.555],[45,688,589,467,-116.901,-212.69,246.791,195.673],[698,696,491,529,-108.054,-215.936,203.274,219.006]],"uniao5corrida":[[49,25,500,566,-89.79,-203.4,182.5,206.59],[654,23,500,564,-98.05,-205.83,185,208.68],[48,656,559,540,-85.608,-208.592,206.271,199.26],[668,654,484,585,-87.846,-209.903,175.692,212.355]],"uniao1esquiva":[[16,83,570,493,-129.976,-203.67,240.54,208.046],[620,157,594,401,-133.774,-166.534,250.668,169.222],[9,659,573,517,-121.302,-209.726,237.222,214.038],[595,731,637,478,-111.565,-198.133,268.177,201.238]],"uniao2esquiva":[[62,91,520,499,-112.455,-227.123,238.68,229.041],[634,172,558,394,-132.48,-173.34,256.68,181.24],[43,699,526,374,-113.336,-211.048,240.382,170.918],[626,734,574,474,-121.218,-211.926,260.596,215.196]],"uniao3esquiva":[[55,119,520,485,-107.44,-188.995,205.4,191.575],[605,212,591,366,-127.36,-143.076,235.218,145.668],[28,688,541,370,-113.49,-183.08,210.99,144.3],[588,728,629,434,-109.848,-169.742,250.342,172.732]],"uniao4esquiva":[[25,81,566,492,-128.007,-208.897,243.946,212.052],[614,161,594,404,-133.056,-167.48,256.608,174.528],[22,663,546,465,-120.249,-217.086,235.326,200.415],[593,703,633,501,-112.06,-213.207,272.823,215.931]],"uniao5esquiva":[[49,58,505,538,-102.18,-208.862,198.465,211.434],[625,152,596,433,-124.338,-164.784,233.036,169.303],[31,682,518,407,-94.527,-186.498,201.502,158.323],[625,684,574,530,-95.94,-203.36,223.86,206.7]],"uniao1finais":[[38,13,524,581,-122.802,-242.494,221.128,245.182],[615,52,607,537,-128.226,-226.058,258.582,228.762,125.67,158.75],[34,653,514,581,-107.158,-222.723,210.226,237.629],[628,612,591,587,-103.73,-260.17,242.31,240.67,130.79,75.26]],"uniao2finais":[[46,69,525,499,-112.484,-227.656,242.025,230.039],[611,130,630,425,-140.296,-207.468,311.22,209.95,165.49,129.91],[129,605,358,604,-75.582,-273.482,158.236,266.968],[603,686,592,441,-133.032,-231.324,285.344,212.562,137.852,61.178]],"uniao3finais":[[31,157,563,448,-111.925,-179.708,229.141,182.336],[648,30,578,583,-90.64,-237.136,238.136,240.196,140.492,188.932],[47,664,468,468,-112.34,-212.2,191.88,191.88],[646,673,558,562,-91.254,-259.094,224.316,225.924,123.816,48.044]],"uniao4finais":[[35,53,553,521,-118.969,-225.085,242.767,228.719],[627,51,594,524,-120.012,-225.446,260.172,229.512,127.02,171.572],[84,608,458,560,-100.619,-240.233,192.818,235.76],[582,632,652,534,-124.384,-235.288,271.232,222.144,140.192,79.704]],"uniao5finais":[[62,6,497,607,-92.23,-240.803,199.297,243.407],[628,41,591,572,-117.162,-234.152,244.674,236.808,116.334,159.218],[151,642,299,508,-52.959,-204.359,113.919,193.548],[610,684,568,418,-104.58,-217.705,235.72,173.47,117.445,69.965]]},sheets={};
 for(const name of Object.keys(atlas)){
   sheets[name]=V.prancha(name,+name[5]);
 }
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const pick=(row,u)=>row[clamp(Math.floor(u*row.length),0,row.length-1)];
 const groups={c:'corrida',d:'esquiva',l:'leves',h:'fortes',f:'finais',u:'gancho'};
 const legacy={a:'attack',g:'guard',m:'move',p:'step',r:'counter'};
 function sprite(c,f,key,dx=0,dy=0,opts={}){
   if(!key)return false;
   const kind=key[0],n=+key[1];
   let box,img;
   if(groups[kind]){
     const name='uniao'+f.id+groups[kind];
     box=atlas[name][n];img=sheets[name];
   }else if(f.id===3&&(kind==='p'||kind==='m')){
     const hd=V.hd.boxes[3][kind==='p'?n+4:[50,23,42,40][n]];
     img=V.hd.sheets[hd[0]];box=hd.slice(1);
   }else{
     const name='astro'+f.id+legacy[kind];
     box=V.mapaAstros[name]?.[n];img=V.Constelacao.sheets[name];
   }
   if(!box||!img?.naturalWidth)return false;
   const [sx,sy,sw,sh,x,y,w,h]=box;
   c.save();
   if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(V.Prisma.fonte(img),sx,sy,sw,sh,x+dx,y+dy,w,h);
   c.restore();
   return true;
 }
 // As coordenadas de contato das cinco novas finalizações são medidas na luva
 // ou no pé de cada desenho e servem também de referência para a faísca.
 function tip(f,sep){
   if(f.id&&(f.move?.id==='launcher'||f.move?.id==='anti')){
     const i=f.move.id==='anti'?3:1;
     const box=atlas['uniao'+f.id+'gancho'][i];
     const dx=clamp((sep??178)-32-box[8],-16,78);
     return {x:box[8]+dx,y:box[9],dx,i};
   }
   const air=f.move?.id==='fallFinish';
   if(!f.id||(!air&&f.move?.id!=='ruin'))return;
   const box=atlas['uniao'+f.id+'finais'][air?3:1];
   const x=box[8],y=box[9],desired=(sep??178)-(air?27:32);
   const dx=clamp(desired-x,-25,air?60:[0,78,55,39,58,71][f.id]);
   return {x:x+dx,y,dx};
 }
 const gait=[null,
   {distance:224,walk:140,beat:2,drive:4}, // Nyra desliza com passadas longas
   {distance:160,walk:112,beat:4,drive:8}, // Orun assenta os dois pés ao recuperar
   {distance:224,walk:112,beat:1,drive:4}, // Lume sai da guarda no primeiro impulso
   {distance:224,walk:140,beat:3,drive:5},
   {distance:160,walk:112,beat:2,drive:6}];
 const run=['c0','c1','c2','c0','c3','c2'];
 const walk=['p0','p1','p2','p3'];
 function shift(f){
   const t=f.t,g=gait[f.id],back=f.backstep;
   if(f.state==='walk'&&!f.y){
     const moving=f.rupturaRun,seq=moving?run:walk;
     const step=(moving?g.distance:g.walk)/seq.length;
     const part=(f.stride||0)/step,index=Math.floor(part)%seq.length;
     const key=seq[index],fraction=part-Math.floor(part);
     // O apoio desloca-se em sentido oposto ao avanço do quadril.
     const dx=key==='c2'?0:(.5-fraction)*step*(moving?.54:.62);
     const lift=moving&&key==='c2'?Math.sin(Math.PI*fraction)*(f.id===2?-2:-6):0;
     return [key,dx,lift];
   }
   if(f.state==='idle'){
     if(f.rupturaBrake)return [f.rupturaBrake>2?'d3':f.rupturaBrake===2?'a0':'g2',-f.rupturaBrake];
     if(f.rupturaTap)return [f.stepSign===f.dir?'p1':'p3',f.rupturaTap*f.stepSign*f.dir*2];
   }
   if((f.state==='jump'||f.state==='fall')&&f.pursuit&&f.y>45){
     if(f.vy>9)return ['c3',0,-3];
     if(f.vy>-4)return ['m2',0,-5];
   }
   if(f.state!=='dash')return;
   const q=t/Math.max(1,t+f.remaining);
   if(f.rupturaDodge==='air'&&f.y>0){
     return [q<.12||q>.82?'m2':'d2',back?-3:3,-Math.round(5*Math.sin(Math.PI*q))];
   }
   if(f.rupturaDodge){
     const row=back?['r3','d0','d0','d0','d3','g3']:['a0','d1','d1','d1','d3','a0','g3'];
     return [pick(row,q)];
   }
   if(f.rupturaStep){
     if(f.y>0)return [t<2?'d2':t<4?'c3':'m2',0,-5];
     return [pick(['a0','c1','c2','c0','l0'],q)];
   }
   if(back)return [pick(['r3','d0','d0','p3','g3'],q)];
   return [pick(['a0','c0','c1','c1','c2','c2','c0','c3','c2'],q)];
 }
 const start=[
   null,
   [['l0','l0','l1','a2'],['l0','l2','l2','l3','a1'],['l0','h0','a3','h2','h1']],
   [['g3','l0','l0','l1','a2'],['l0','l2','a0','l3','a1'],['l0','h0','a3','h1','h1','h2']],
   [['l0','l1','a2'],['l2','a0','l3','a1'],['g2','h0','a3','h1']],
   [['l0','l0','a2','l1'],['l0','l2','a0','l3','a1'],['g2','h0','a3','h2','h1']],
   [['l0','a2','l1'],['l0','l2','a0','l3','a1'],['l0','h0','h1','h1','h2']]
 ];
 const recover=[
   null,
   [['a2','l1','l0','g0'],['l3','l3','l2','l0','g3'],['h1','h2','h2','h0','h3','g0']],
   [['l1','l0','l0','g0'],['l3','a1','l0','g3'],['h3','h3','h0','l0','g2','g0']],
   [['l1','l0','g0'],['l3','l2','l0','g0'],['h1','h2','h0','h3','g3']],
   [['l1','l0','g2'],['l3','l2','a0','g0'],['h1','h2','h2','h0','h3','g3']],
   [['l1','l0','g3'],['l3','l2','l0','g0'],['h2','h2','h3','h3','h0','g3']]
 ];
 const normals=['light','medium','heavy'];
 const opening=[null,['l0','f0','f0','a0','l3'],['a0','l2','f0','f0','l3'],
   ['l2','f0','f0','h0','h1'],['l2','f0','f0','l3','a1'],['l0','f0','f0','h1','h2']];
 const settle=[null,['f1','l3','f0','l0','g3'],['f1','l3','a0','l0','g3'],
   ['h1','h2','h3','l0','g3'],['f1','l3','f0','a0','g3'],['f1','h2','h3','h0','g3']];
 function strike(f,sep){
   const {id,t,move:m}=f,age=t-m.startup,back=age-m.active;
   const u=t/m.startup,v=back/m.recovery,from=normals.indexOf(f.rupturaFrom);
   const hand=tip(f,sep);
   if(hand?.i){
     if(age<0){
       const seq=m.anti?['a0','u0','u1','u2']:['l0','a0','u0','u0'];
       return [pick(seq,u),hand.dx*.74*ease(u)-4*Math.sin(u*Math.PI)];
     }
     // O desenho de contato aparece no ápice da pausa antes de seguir
     // a trajetória da luva. A mão agora acompanha o rival ao subir.
     if(back<0&&age<=3){
       const i=Math.min(3,hand.i+age);
       return ['u'+i,hand.dx*(1-.4*ease(age/3))];
     }
     return;
   }
   if(hand){
     if(m.air){
       if(f.y<=0)return ['m3'];
       if(age<0)return [pick(['m2','f2','f2','f2'],u),hand.dx*.45*u,-7*Math.sin(Math.PI*u)];
       if(back<0)return ['f3',hand.dx];
       return [pick(['f3','f3','d2','m2','m2'],v),hand.dx*(1-ease(v*2)),0];
     }
     if(age<0){
       if(from>=0&&t<2)return [recover[id][from][0],9];
       return [pick(opening[id],u),hand.dx*.64*ease(u)-gait[id].drive*Math.sin(u*Math.PI)];
     }
     if(back<0)return ['f1',hand.dx];
     return [pick(settle[id],v),hand.dx*(1-ease(v*2))];
   }
   const n=normals.indexOf(m.id);
   if(m.air){
     if(n<0||f.y<=0)return;
     if(age<0 && u<.4)return [n===2?'f2':'m2',0,-3];
     if(back>=0 && v>.33 && v<.67)return ['m2',0,-3];
     return;
   }
   if(age<0&&from>=0&&t<Math.min(gait[id].beat,m.startup*.25))
     return [recover[id][from][0],from===0?8:14];
   if(n<0){
     // Conserva as extensões especiais, as cenas e os apoios da edição original.
     if(age<0&&m.id==='low')return [pick(['a0','m1'],u),2*ease(u)];
     return;
   }
   // A extensão durante o acerto continua a ser desenhada pela Sintonia.
   if(age>=0&&back<0)return;
   const gap=V.Tempera.extensao(id,n,false,sep).dx+[8,16,13][n];
   if(age<0)return [pick(start[id][n],u),gap*ease(u)-gait[id].drive*Math.sin(u*Math.PI)];
   return [pick(recover[id][n],v),gap*(1-ease(v/.63))];
 }
 function release(f){
   const h=f.rupturaHit;
   if(!h)return 0;
   const age=(V.game?.fight?.frame??h.at)-h.at;
   const d=f.move.id==='light'?2:gait[f.id].drive+(f.move.ender?2:0);
   return d*ease((age-h.hold+1)/Math.max(1,h.total-h.hold+1))*(1-ease((age-h.total)/5));
 }
 V.drawFighter=function(c,f,time,opts={}){
   if(!gait[f.id]||V.game?.page!=='play'||Number.isInteger(f.study))
     return previous(c,f,time,opts);
   const attack=f.state==='attack'&&f.move&&!f.move.cost;
   if((opts.style??V.prefs.style)===0){
     const p=attack?strike(f,opts.separation??170):shift(f);
     const dx=attack?release(f):0;
     if(dx){c.save();c.translate(dx,f.move.id==='fallFinish'?dx*.5:0)}
     const ok=p&&sprite(c,f,p[0],p[1],p[2],opts);
     if(!ok&&!f.move?.ender)previous(c,f,time,opts);
     if(dx)c.restore();
     if(ok||!f.move?.ender)return;
   }
   if(f.move?.ender)f={...f,move:{...f.move,id:'heavy'}};
   return previous(c,f,time,opts);
 };
 V.Integral={tip,sheets,atlas};
})();
