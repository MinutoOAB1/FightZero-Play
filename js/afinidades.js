/* Afinidades · arte sequencial para as cinco escolas da Ruptura.
   A simulação determina poses, contato e alcance. A arte só lê esses dados. */
(()=>{
 'use strict';
 const V=globalThis.V,L=V.luzElenco,P=V.Poderes;
 const frames={"afin10":[[150,149,125,124,-74,-63,418],[508,128,188,176,-119,-89,418],[873,105,296,225,-159,-104,418],[23,507,359,241,-222,-116,418],[418,493,402,263,-265,-127,418],[835,513,406,216,-269,-106,418],[17,945,379,219,-242,-97,418],[449,956,338,192,-185,-83,418],[886,978,289,143,-145,-76,418]],"afin11":[[64,165,175,106,-25,-53,418],[466,127,264,170,-25,-85,418],[866,111,357,205,-25,-102,418],[20,498,379,243,-25,-121,418],[418,476,415,286,-25,-143,418],[844,458,408,318,-25,-159,418],[5,877,392,301,-25,-150,418],[430,922,363,227,-181,-113,418],[845,970,369,143,-184,-71,418]],"afin12":[[90,294,178,85,-89,-76,420],[486,257,254,120,-127,-111,420],[886,198,322,181,-161,-172,420],[20,530,359,245,-179,-236,420],[418,454,397,323,-196,-314,420],[837,454,418,326,-206,-317,420],[3,861,405,335,-202,-326,420],[425,913,380,282,-190,-273,420],[857,976,338,215,-169,-206,420]],"afin13":[[157,47,154,275,-77,-137,362],[461,14,224,331,-112,-165,362],[768,0,281,356,-140,-176,362],[55,363,290,350,-145,-175,362],[399,366,306,337,-153,-168,362],[766,376,279,319,-139,-159,362],[66,766,244,265,-170,-184,362],[390,755,297,300,-208,-209,362],[741,733,328,347,-230,-242,362],[21,1092,326,331,-229,-231,362],[381,1100,300,300,-150,-150,362],[746,1089,280,298,-140,-149,362]],"afin14":[[167,224,178,90,-157,-81,362],[448,156,256,158,-235,-149,362],[730,75,354,244,-333,-235,362],[0,372,363,306,-343,-297,362],[364,399,362,274,-341,-265,362],[733,428,348,244,-327,-235,362],[110,820,144,139,-72,-69,362],[416,766,254,244,-127,-122,362],[728,723,349,330,-174,-163,362],[3,1082,356,342,-178,-169,362],[367,1082,350,337,-175,-168,362],[733,1085,340,332,-170,-166,362]],"afin20":[[84,72,269,256,-134,-128,418],[464,42,331,308,-165,-154,418],[852,18,385,355,-192,-177,418],[8,421,404,387,-202,-193,418],[417,416,416,401,-208,-199,418],[835,416,417,400,-208,-198,418],[6,835,412,404,-206,-201,418],[430,838,399,381,-199,-190,418],[856,861,380,347,-190,-173,418]],"afin21":[[57,298,290,65,-145,-56,418],[455,255,351,108,-175,-99,418],[844,197,397,166,-198,-157,418],[7,546,400,206,-200,-197,418],[423,499,404,255,-202,-246,418],[843,494,403,260,-201,-251,418],[8,924,402,252,-201,-243,418],[427,971,383,206,-191,-197,418],[852,1055,348,121,-174,-112,418]],"afin22":[[113,276,203,125,-101,-116,418],[460,226,297,174,-148,-165,418],[869,152,342,248,-171,-239,418],[12,484,383,333,-191,-324,418],[416,422,415,395,-207,-386,418],[841,426,406,391,-203,-382,418],[14,857,395,381,-197,-372,418],[438,895,368,343,-184,-334,418],[874,986,334,252,-167,-243,418]],"afin23":[[151,49,174,260,-87,-130,362],[405,31,289,299,-144,-149,362],[739,6,336,334,-168,-167,362],[11,364,351,349,-175,-174,362],[374,372,332,329,-166,-164,362],[728,395,331,298,-165,-149,362],[51,757,248,248,-173,-172,362],[385,743,297,285,-208,-198,362],[733,734,339,317,-238,-221,362],[5,1094,355,329,-250,-230,362],[368,1097,339,318,-169,-159,362],[737,1110,330,300,-165,-150,362]],"afin24":[[109,262,242,83,-221,-74,362],[389,96,332,249,-311,-240,362],[728,32,356,313,-335,-304,362],[0,386,362,320,-341,-311,362],[364,402,355,304,-334,-295,362],[730,410,349,295,-328,-286,362],[40,754,296,285,-148,-142,362],[399,738,305,316,-152,-158,362],[732,734,343,327,-171,-163,362],[8,1089,343,338,-171,-169,362],[372,1096,341,331,-170,-165,362],[734,1104,334,315,-167,-157,362]],"afin30":[[80,252,147,126,-73,-63,418],[467,167,277,211,-138,-105,418],[886,78,349,300,-174,-150,418],[20,467,388,338,-194,-169,418],[431,447,400,362,-200,-181,418],[843,440,411,367,-206,-183,418],[9,860,403,370,-201,-185,418],[442,876,367,350,-183,-175,418],[867,868,365,337,-182,-168,418]],"afin31":[[220,187,175,79,-87,-39,418],[534,174,282,102,-141,-51,418],[854,146,394,155,-197,-77,418],[4,514,407,201,-203,-100,418],[417,502,414,231,-206,-115,418],[846,512,408,210,-204,-105,418],[9,941,402,175,-201,-87,418],[422,994,405,102,-202,-51,418],[842,1032,385,42,-192,-21,418]],"afin32":[[127,148,165,140,-82,-70,418],[500,83,264,244,-132,-122,418],[877,39,338,334,-169,-167,418],[26,437,373,371,-186,-185,418],[420,420,415,406,-207,-203,418],[843,421,401,409,-200,-204,418],[15,841,396,387,-198,-192,418],[445,855,373,365,-186,-182,418],[875,866,348,343,-174,-171,418]],"afin33":[[43,136,223,131,-111,-65,362],[378,102,293,187,-146,-93,362],[722,67,343,230,-170,-115,362],[1,414,362,256,-182,-128,362],[367,421,357,242,-178,-121,362],[728,464,343,169,-171,-84,362],[9,750,307,285,-215,-198,362],[376,742,302,297,-212,-207,362],[724,738,323,304,-226,-212,362],[5,1100,333,314,-234,-219,362],[361,1104,333,307,-166,-153,362],[717,1110,344,293,-170,-146,362]],"afin34":[[190,252,151,87,-130,-78,362],[393,182,311,157,-290,-148,362],[724,26,351,313,-330,-304,362],[5,385,348,315,-327,-306,362],[364,441,340,258,-319,-249,362],[730,477,331,221,-310,-212,362],[106,823,159,152,-79,-76,362],[387,746,310,300,-155,-150,362],[730,732,338,333,-169,-166,362],[8,1096,344,326,-172,-163,362],[378,1100,336,321,-168,-160,362],[746,1113,307,291,-153,-145,362]],"afin40":[[162,165,135,111,-67,-55,418],[527,90,208,225,-104,-112,418],[897,50,303,309,-151,-154,418],[36,440,369,354,-184,-177,418],[435,427,388,374,-194,-187,418],[849,427,396,381,-198,-190,418],[35,861,369,351,-184,-175,418],[465,875,345,315,-172,-157,418],[898,950,291,203,-145,-101,418]],"afin41":[[235,150,165,142,-133,-70,418],[509,124,299,185,-267,-91,418],[842,98,408,237,-376,-119,418],[2,484,414,273,-385,-132,418],[416,484,418,290,-390,-135,418],[834,481,420,284,-389,-132,418],[7,895,411,275,-381,-133,418],[447,922,380,221,-190,-110,418],[891,980,338,143,-169,-71,418]],"afin42":[[157,169,112,115,-56,-57,418],[552,104,147,229,-73,-114,418],[950,49,201,309,-100,-154,418],[93,452,261,348,-130,-174,418],[448,416,362,416,-181,-207,418],[868,417,352,411,-176,-205,418],[26,854,357,380,-178,-190,418],[459,870,316,322,-158,-161,418],[902,925,279,246,-139,-123,418]],"afin43":[[50,14,205,332,-102,-166,362],[386,7,299,339,-149,-169,362],[729,7,348,339,-174,-169,362],[8,365,337,340,-168,-170,362],[377,377,325,309,-162,-154,362],[750,409,318,263,-159,-131,362],[25,741,306,318,-215,-222,362],[379,737,323,322,-227,-225,362],[731,736,347,321,-244,-224,362],[10,1090,339,337,-238,-235,362],[374,1099,330,310,-165,-155,362],[739,1106,319,305,-159,-152,362]],"afin44":[[149,237,192,71,-171,-62,362],[420,215,284,93,-263,-84,362],[734,143,340,165,-319,-156,362],[5,438,349,214,-328,-205,362],[371,456,345,196,-324,-187,362],[747,469,330,182,-309,-173,362],[100,811,161,164,-80,-82,362],[410,768,264,247,-132,-123,362],[732,732,340,320,-170,-160,362],[8,1088,335,330,-167,-165,362],[374,1090,331,320,-165,-160,362],[747,1097,313,321,-156,-160,362]],"afin50":[[120,126,179,169,-122,-95,418],[459,103,301,227,-216,-121,418],[837,97,400,247,-317,-123,418],[5,485,402,295,-319,-142,418],[419,465,412,322,-329,-161,418],[835,468,415,320,-332,-156,418],[2,899,397,301,-314,-132,418],[419,913,391,262,-180,-126,418],[853,939,331,195,-141,-114,418]],"afin51":[[69,289,280,105,-140,-96,418],[479,187,299,209,-149,-200,418],[889,121,314,275,-157,-266,418],[31,483,349,331,-174,-322,418],[430,418,401,396,-200,-387,418],[843,436,399,378,-199,-369,418],[27,836,361,388,-180,-379,418],[441,883,371,340,-185,-331,418],[884,961,311,261,-155,-252,418]],"afin52":[[211,95,136,229,-68,-114,418],[514,59,279,309,-139,-154,418],[886,4,349,403,-174,-201,418],[10,418,390,418,-195,-209,418],[411,418,412,414,-204,-207,418],[834,420,417,412,-207,-206,418],[26,837,385,405,-192,-202,418],[437,861,382,364,-191,-182,418],[862,909,367,270,-183,-135,418]],"afin53":[[30,96,236,181,-118,-90,362],[369,57,338,246,-169,-123,362],[724,36,352,311,-176,-155,362],[3,399,357,289,-178,-144,362],[369,413,351,255,-175,-127,362],[746,443,323,192,-161,-96,362],[25,743,248,215,-173,-149,362],[372,741,332,295,-233,-205,362],[726,727,360,335,-255,-234,362],[7,1090,354,329,-249,-230,362],[377,1100,325,298,-162,-149,362],[747,1116,313,285,-156,-142,362]],"afin54":[[174,238,170,91,-149,-82,362],[423,198,293,133,-272,-124,362],[724,149,356,184,-335,-175,362],[0,495,356,199,-335,-190,362],[362,520,355,172,-334,-163,362],[735,543,344,145,-323,-136,362],[87,792,197,198,-98,-99,362],[419,780,258,235,-129,-117,362],[740,744,317,292,-158,-146,362],[0,1084,356,338,-178,-167,362],[370,1107,341,277,-170,-138,362],[740,1115,331,256,-165,-128,362]]},sheets={};
 const idx={special:0,rush:1,skill:2};
 for(const key of Object.keys(frames)){
   sheets[key]=V.prancha(key,+key[4]);
 }
 const keyOf=(id,k)=>'afin'+id+k;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 const ramp=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const ready=key=>A.enabled&&sheets[key]?.naturalWidth>0;
 const clock=f=>{
   const h=f.rupturaHit;
   return h&&V.game?.page==='play'?clamp(V.game.fight.frame-h.at,0,h.total):0;
 };
 function local(c,x,y,dir,fx){
   c.save();c.translate(x,y);c.scale(dir||1,1);c.globalAlpha*=clamp(fx);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 }
 function put(c,key,i,x,y,width,strength=1,angle=0){
   if(strength<.008||!ready(key))return;
   const [sx,sy,w,h,ox,oy,unit]=frames[key][i],s=width/unit;
   c.save();c.translate(x,y);
   if(angle)c.rotate(angle);
   c.globalAlpha*=clamp(strength);
   V.Pranchas.efeito(c,sheets[key],sx,sy,w,h,ox*s,oy*s,w*s,h*s);
   c.restore();
 }
 function mask(c,x,y,w,h){
   c.beginPath();c.rect(-760,-760,1520,1520);
   c.ellipse(x,y,w,h,0,0,Math.PI*2);c.clip('evenodd');
 }
 function trimFloor(c,y){
   c.beginPath();c.rect(-760,-760,1520,764+y);c.clip();
 }
 // Um único ciclo visual por golpe, com três fases distintas. A pausa de
 // contato deixa os contornos evoluírem sem avançar a mão, o pé ou a guarda.
 function render(c,f,fx,front,flash,legacy){
   const m=f.move,k=idx[m?.id],id=f.id,key=keyOf(id,k);
   if(!fx||!id||k===undefined||f.state!=='attack'||!P.ativo||!ready(key))return legacy();
   const t=f.t-m.startup,flight=m.type==='shot'||m.type==='pulse'||m.type==='trap';
   const age=t+.29*clock(f),launch=ramp(-5,0,t);
   const warm=ramp(-m.startup-1,-m.startup*.34,t);
   const tail=ramp(m.active,m.active+10,age);
   const alive=warm*(flight?1-ramp(-1,3,t):1-ramp(m.active+4,m.active+11,age));
   // A prancha carrega o desenho e o Pixi compõe os acentos. O sinal
   // das armadilhas e o contorno defensivo continuam legíveis no Canvas.
   let result=true;
   if(!V.Eclipse?.active||m.type==='trap'||m.type==='counter'||m.type==='shield'){
     c.save();c.globalAlpha*=front?.39:.56;
     result=legacy();c.restore();
   }
   if(!alive||flight&&!front)return result;
   let i=t<0?clamp(Math.floor(3+3*t/m.startup),0,2):
      age<m.active?3+Math.floor(3*age/m.active):6+clamp(Math.floor((age-m.active)/3),0,2);
   if(m.type==='counter'&&f.landed)i=6+clamp(Math.floor(clock(f)/4),0,2);
   local(c,f.x,-f.y,f.dir,fx*alive);
   trimFloor(c,f.y);
   if(front)mask(c,18,m.air?-169:-199,id===2?59:49,49);
   const draw=(x,y,w,a=1,rot=0)=>put(c,key,i,x,y,w,a,rot);
   if(flight){
     // O selo na mão se desfaz na emissão. Só o objeto real percorre a arena.
     if(front){
       if(m.type==='shot'){
         draw(55+26*launch,id===1?-152+47*launch:-146+47*launch,94,.92);
       }else if(m.type==='trap'){
         draw(76,-57,78,.94);
       }else draw(62,0,108,.86);
     }
   }else if(id===1){
     // A lança cresce a partir da palma. A ponta acompanha os 380 de alcance.
     const x=47+63*launch-22*tail;
     const y=m.air?-108:-149-27*launch;
     draw(x,y,138+139*launch,front?.93:.69,-.03);
   }else if(id===2){
     if(k===0){
       const x=77+101*launch-31*tail,y=m.air?-103:-155-32*launch;
       if(front)mask(c,x,y,27,27);
       draw(x,y,176+46*launch,front?.88:1);
     }else{
       // O centro de massa avança pela base do ombro e a poeira fica atrás.
       if(!front)draw(-26+43*launch,0,302+84*launch);
     }
   }else if(id===3){
     if(k===0){
       if(front)mask(c,18,-103,66,69);
       draw(59+50*launch,m.air?-96:-136,214+44*launch,front?.77:.95,-.19);
     }else if(k===1){
       if(front){c.beginPath();c.rect(32,-128,160,135);c.clip()}
       draw(-45,-51,266+109*launch,front?.71:1,-.05);
     }else{
       const y=-126-60*ramp(0,m.active,t);
       if(front)mask(c,25,y,87,88);
       draw(36,y,254+83*launch,front?.57:1);
     }
   }else if(id===4){
     if(k===0)draw(75+76*launch,-144-17*launch,225,front?.76:1);
     else if(k===1){
       if(front){c.beginPath();c.rect(78,-245,145,224);c.clip()}
       draw(67+74*launch,-127,329+108*launch,front?.81:1);
     }else{
       // O reflexo se parte no contragolpe ou ao expirar a guarda.
       draw(99,-131,251,front?.66:1);
     }
   }else if(id===5){
     if(front)mask(c,15,-108,69,91);
     draw(58+46*launch,-135,278,front?.78:.99);
   }
   c.restore();return result;
 }
 // Mantém luz de contato, sombra, marcas de solo e partículas da edição anterior.
 const aura=L.aura,wind=P.draw;
 L.aura=function(c,f,fx,front,flash){
   const legacy=()=>aura.call(this,c,f,fx,front,flash);
   return L.poder(f)?render(c,f,fx,front,flash,legacy):legacy();
 };
 P.draw=function(c,f,tick,fx,front,flash=.6){
   const legacy=()=>wind.call(this,c,f,tick,fx,front,flash);
   return f.id===3?render(c,f,fx,front,flash,legacy):legacy();
 };
 const projectile=L.projetil;
 L.projetil=function(c,p,fx,flash){
   const key=keyOf(p.id,idx[p.move?.id]);
   if(!fx||!ready(key)||!P.ativo)return projectile.call(this,c,p,fx,flash);
   const trap=p.kind==='trap',pulse=p.kind==='pulse';
   const t=(p.move.life||Math.ceil(p.move.range/p.move.speed))-p.life;
   let i=p.life<7?8-Math.floor(p.life/3):[3,4,5,4][Math.floor(t/(trap?4:2))%4];
   if(trap&&(p.delay>0||p.arming))i=clamp(Math.floor(3*t/Math.max(1,p.move.delay)),0,2);
   // O sinal de aviso da bobina pertence à camada original, acima do desenho.
   if(trap){
     local(c,p.x,0,p.dir,fx);
     put(c,key,i,0,0,3.25*p.r,p.delay>0||p.arming?.71:.96);
     c.restore();
     return projectile.call(this,c,p,fx,flash);
   }
   // A esteira e os arcos elétricos já estão no lote de partículas.
   // Uma única pintura do núcleo evita compor o mesmo raio duas vezes.
   if(!V.Eclipse?.active||!V.Eclipse.hasSkill){
     c.save();c.globalAlpha*=.52;
     const drawn=projectile.call(this,c,p,fx,flash);
     c.restore();
     if(!drawn)return false;
   }
   local(c,p.x,pulse?0:-p.y,p.dir,fx);
   if(pulse)put(c,key,i,-.67*p.r,0,3.64*p.r,.98);
   else put(c,key,i,0,0,p.r*(p.id===1?4.32:4.45),.98);
   c.restore();return true;
 };
 function contact(c,e,fx,front,flash,legacy){
   const key=keyOf(e.id,4);
   if(!fx||!P.ativo||!ready(key)||idx[e.move]===undefined||!(e.damage>0)||
      !['hit','counter','punish'].includes(e.type))return legacy();
   c.save();c.globalAlpha*=front?.53:.43;
   const result=legacy();c.restore();
   const u=e.age/e.life;
   const i=6+(u<.07?0:u<.15?1:u<.29?2:u<.46?3:u<.69?4:5);
   const w=[0,204,278,233,221,236][e.id]*(.8+.38*ramp(0,.67,u));
   const a=(.64+.36*flash)*(1-ramp(.53,1,u));
   local(c,e.x,-e.y,e.dir,fx);
   trimFloor(c,e.y);
   if(front)put(c,key,i,0,0,w,a);
   else if(i>=8)put(c,key,i,0,0,w*1.32,a*.48);
   c.restore();return result;
 }
 const impact=L.impacto,windImpact=P.impact;
 L.impacto=function(c,e,fx,front,flash=.6){
   const legacy=()=>impact.call(this,c,e,fx,front,flash);
   return L.evento(e)?contact(c,e,fx,front,flash,legacy):legacy();
 };
 P.impact=function(c,e,fx,front,flash=.6){
   const legacy=()=>windImpact.call(this,c,e,fx,front,flash);
   return e.id===3?contact(c,e,fx,front,flash,legacy):legacy();
 };
 function final(c,f,fx,front,flash=.6){
   const key=keyOf(f.id,3),m=f.move;
   if(!fx||!m?.ender||f.state!=='attack'||!ready(key))return false;
   const t=f.t-m.startup,age=t+.3*clock(f);
   if(age< -5||age>14)return true;
   const foe=V.game?.fight?.active(1-f.side);
   const air=m.id==='fallFinish',sep=foe?Math.abs(f.x-foe.x):178;
   const hand=V.Integral.tip(f,sep);
   if(!hand)return false;
   const i=(air?6:0)+(age< -2?0:age<0?1:age<3?2:age<6?3:age<9?4:5);
   const x=hand.x+(air?4:11),y=-hand.y;
   const w=[0,182,237,208,190,215][f.id]+(air?31:0);
   local(c,f.x,-f.y,f.dir,fx*(1-ramp(9,14,age)));
   trimFloor(c,f.y);
   if(front){
     mask(c,x-11,y,22,24);
     mask(c,13,-179,56,56);
   }
   put(c,key,i,x,y,w,front?.63+.17*flash:1);
   c.restore();return true;
 }
 function step(c,e,fx,front,flash=.6){
   const key=keyOf(e.id,4);
   if(front||!fx||!ready(key))return;
   const i=clamp(Math.floor(e.age/3),0,5);
   const w=[0,198,234,203,227,246][e.id]*(e.air?.84:1);
   local(c,e.x,e.air?112-e.y:0,e.dir,fx);
   put(c,key,i,12,-2,w,(1-ramp(11,18,e.age))*(.82+.18*flash),e.air?.19:0);
   c.restore();
 }
 const A=V.Afinidades={sheets,frames,enabled:true,final,step};
})();
