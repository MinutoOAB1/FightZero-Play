'use strict';
// Endeavor. Arte autoral do jogo adaptada da imagem enviada. Os efeitos laranja
// estão pintados nos cels e não passam por partículas ou emissores.
(()=>{
 const V=globalThis.V,C=V.Cartum,source=C.endeavor28;
 const cap=(n,l,h)=>Math.min(h,Math.max(l,n));
 const at=(frames,t,dur)=>frames[cap(Math.floor(frames.length*t/Math.max(1,dur)),0,frames.length-1)];
 const levantar=[65,66,67,12];
 const route=(pre,active,end)=>({pre,active,end});
 const strikes={
  P1:route([28,29],[30],[31,28]),
  P2:route([32,33],[34],[35,28]),
  P3:route([36,37],[93],[39,33,28]),
  K1:route([40,41],[42],[43,40]),
  K2:route([44,45],[46],[47,40]),
  K3:route([48,49],[50],[51,47,40]),
  low:route([13,14,52,54],[55],[54,15,14,13]),
  chisel:route([12,13,88],[89],[53,52,14,13]),
  knee:route([40,44],[92],[43,40]),
  anti:route([36,37],[38],[39,33,28]),
  launcher:route([13,88,90],[91],[39,33,28]),
  axe:route([95,48,49],[94],[51,47]),
  step:route([76],[24],[25,77]),
  assist:route([24,32,33],[34],[35,28]),
  alt:route([13,52,54],[55],[54,15,13]),
  throw:route([68],[69],[70,71,76]),
  grab:route([68],[69],[70,71,76])
 };
 const air={
  P1:route([20,80],[81],[56,23]),
  P2:route([80,56],[82],[57,23]),
  P3:route([20,80,82],[83],[57,23]),
  K1:route([21],[84],[58,23]),
  K2:route([21,58],[59],[85,23]),
  K3:route([21,85],[87],[86,58,23]),
  axe:route([21,85],[86],[58,23])
 };
 const defaults={heavy:'P3',medium:'P2',light:'P1',ruin:'P3',fallFinish:'K3'};
 function attack(f){
   const m=f.move,t=f.t||0,airborne=m.air||f.y>12;
   const k=(m.id==='low'||m.id==='chisel'||m.id==='knee'||m.id==='anti'||m.id==='launcher')?m.id:m.labStrike||defaults[m.id]||m.id;
   const s=(airborne&&air[k])||strikes[k]||strikes.P2;
   if(t<m.startup)return at(s.pre,t,m.startup);
   {const active=t-m.startup;if(active<m.active)return at(s.active,active,m.active)}
   return at(s.end,t-m.startup-m.active,m.recovery);
 }
 function pose(f){
   const t=f.t||0,s=f.state,st=f.passada;
   if(f.entrada14!=null)return f.entrada14<48?4+Math.floor(f.entrada14/3)%8:0;
   if(s==='enter')return at([24,25,21,23,79,76],t,t+(f.remaining||5));
   if(s==='exit'||s==='dash'&&f.backstep)return at([27,78,23,79],t,t+(f.remaining||5));
   if(s==='guardLow')return t<3?18:19;
   if(s==='attack'&&f.move)return attack(f);
   if(s==='block'||s==='parry'||s==='guardLow')return f.low||s==='guardLow'||f.defesa?.low?19:t<4?17:16;
   if(s==='hit'||s==='stagger'||s==='stun'||s==='break'||s==='caught'||s==='grabbed')return f.y>12?63:f.low?61:f.remaining>15||t<3?62:60;
   if(s==='knockdown'||s==='down'||s==='ko'||s==='dead'||f.hp===0){
     const n=V.rules.knockdown.rise;
     if(f.y>10)return 63;
     return s!=='knockdown'||!f.hp||f.remaining>n?64:at(levantar,n-f.remaining,n);
   }
   if(s==='wake'||s==='rise'||s==='getup')return at([65,66,67,12,76],t,t+(f.remaining||5));
   if(s==='win'||s==='victory')return t<15?72:74;
   if(s==='taunt')return at([72,71,73,73,75],t,t+(f.remaining||9));
   if(s==='throw'||s==='grip'||s==='grab')return at([68,69,70,71],t,22);
   if(f.y>0||s==='jump')return f.vy>13?20:f.vy>4?21:f.vy>-4?22:23;
   if(s==='crouch'||f.low)return at([12,13,14,15],t,6);
   if(st?.rise)return at([15,14,13,12],4-st.rise,4);
   if(st?.release)return 16;
   if(f.rupturaRun||s==='dash'||s==='run')return t<3?24:at([25,26],t%10,10);
   if(f.rupturaBrake||s==='backdash'||s==='escape')return 27;
   if(s==='guard')return 16;
   if(s==='intro'||s==='enter')return 72;
   if(V.movimentoReduzido?.())return 0;
   return at([0,1,0,3,2,3],(t+(f.side?13:0))%92,92);
 }
 const special=f=>f?.endeavor||f?.id===6;
 const portrait=new Image(),icon=new Image();
 portrait.src=V.asset('rito6retrato');icon.src=V.asset('rosto6');
 C.ready=Promise.all([C.ready,portrait.decode(),icon.decode()]).then(async()=>{
   const book=C.books[6]??={};
   // As duas folhas da passada já foram decodificadas pelo módulo de marcha.
   for(const {offset,url,rects} of source.list){
     if(offset===4||offset===8){
       for(let j=0;j<4;j++)book['e'+(offset+j)]={...book['m'+(offset+j-4)],i:offset+j,key:'e'+(offset+j)};
       continue;
     }
     const sheet=await C.folha30(url);
     await Promise.all(rects.map(async(rect,j)=>{
       const im=await createImageBitmap(sheet,...rect),i=offset+j,key='e'+i;
       C.registrar(im);
       book[key]={key,i,w:im.width,h:im.height,im};
     }));sheet.close?.();
   }
   if(!book.e0)throw Error('Endeavor sem guarda');
   Object.defineProperty(book,'base',{value:book.e0});
   // Usar tinta do próprio membro, sem animar a chama ou adicionar luz.
   const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   const perfis={
     30:[.69,.26,.978,.287,.068,-.21,.005,.007],
     34:[.61,.21,.976,.235,.074,-.24,.022,.02],
     93:[.53,.26,.967,.24,.095,-.18,.216,.023],
     38:[.66,.28,.955,.055,.064,-.22,.23,.055],
     42:[.52,.52,.95,.502,.077,-.27,-.08,-.045],
     46:[.59,.425,.94,.272,.09,-.235,.19,.042],
     50:[.61,.357,.957,.103,.086,-.145,.29,.068],
     81:[.64,.228,.958,.237,.078,-.23,.035,.013],
     82:[.59,.215,.948,.259,.072,-.23,-.015,-.028],
     83:[.6,.28,.75,.483,.080,.12,-.24,-.047],
     84:[.48,.566,.947,.711,.093,-.195,-.18,-.047],
     59:[.57,.461,.95,.463,.085,-.23,.12,.026],
     87:[.57,.455,.962,.321,.092,-.165,.26,.052],
     89:[.57,.24,.958,.235,.075,-.27,.062,.026],
     55:[.58,.747,.948,.872,.103,-.235,-.203,-.06],
     91:[.61,.31,.952,.068,.075,-.19,.26,.057],
     92:[.55,.56,.868,.37,.108,-.16,.265,.045],
     86:[.54,.57,.946,.94,.085,-.10,-.31,-.057],
     94:[.53,.42,.927,.11,.088,-.185,.295,.065]
   };
   const cache=C.Velocidade.comuns[6]={};
   for(const [n,perfil] of Object.entries(perfis)){
     const src=book['e'+n];if(!src)continue;
     C.Velocidade.desenhar(ctx,src,perfil,true);
     const im=await createImageBitmap(ctx.canvas);C.registrar(im);
     cache[src.key]={...src,im};
   }
   ctx.canvas.width=ctx.canvas.height=1;
   delete C.endeavor28;
 });
 // Cada quadro é rígido. A sola fica em y=1 e o joelho recolhe na subida.
 const heights=[
  280,280,280,280, 278,276,281,279, 278,276,281,279,
  279,257,241,209, 279,271,246,212, 222,266,206,259, 225,245,249,253,
  277,274,272,276, 276,273,266,274, 248,263,305,279,
  279,276,272,276, 276,275,271,276, 276,274,272,274,
  220,218,218,185, 251,236,243,225, 277,242,278,220,
  91,150,210,262, 273,260,245,268, 281,280,289,269,
  279,278,270,222, 241,239,218,248, 231,225,237,232,
  224,223,241,265, 268,266,286,248
 ];
 const fulcrum={24:.40,25:.43,26:.44,27:.61,29:.46,30:.34,33:.43,34:.32,37:.46,38:.39,
    41:.41,42:.245,43:.39,44:.41,45:.34,46:.23,47:.36,48:.39,49:.31,50:.22,51:.38,
    52:.42,53:.35,54:.35,55:.35,56:.39,58:.38,59:.30,62:.61,63:.62,64:.53,68:.38,70:.43,
    81:.32,82:.38,84:.33,85:.33,86:.33,87:.33,89:.36,91:.42,92:.36,93:.28,94:.27};
 const contact={30:.285,34:.29,38:.08,42:.52,46:.31,50:.13,53:.34,54:.55,55:.88,
    56:.30,59:.45,81:.21,82:.23,83:.67,84:.52,85:.48,86:.72,87:.36,89:.24,91:.12,92:.43,93:.20,94:.25};
 function box(i){
   const r=C.books[6]['e'+i]||C.books[6].e0;
   const h=i<4?280*r.h/C.books[6].e0.h:heights[i],w=h*r.w/r.h;
   const rise=i>=20&&i<=23||i>=56&&i<=59||i>=80&&i<=87?Math.max(0,(280-h)*.45):0;
   return {key:r.key,im:r.im,sw:r.w,sh:r.h,x:-w*(fulcrum[i]??.5),y:1-h-rise,h,w};
 }
 const select=C.select,frame=C.enquadrar,previous=V.drawFighter;
 const projections={defesa1:61,defesa4:62,defesa5:64,queda0:63,queda4:63,queda1:65,queda2:66,queda3:67,agarrar4:60,agarrar5:61,baixo3:15,baixo0:12,base:0};
 C.select=(f,o)=>{
   if(!special(f))return select(f,o);
   if(f.grip){
     const q=f.grip,p=C.grab(f,o);
     if(q.s===f.side)return ['e'+(q.age<6?68:q.age<q.release-4?69:q.age<q.release+3?70:q.age<q.release+10?71:q.age<q.release+15?79:76),null,p];
     return ['e'+(projections[p?.key]??63),null,p];
   }
   if(f.lancamento){
     const [k,,rot]=C.lancamento16(f);
     return ['e'+(projections[k]??63),null,rot];
   }
   return C.Passada28.pose(f)??['e'+pose(f)];
 };
 C.enquadrar=(f,o,k)=>special(f)&&/^e\d+$/.test(k[0])?box(+k[0].slice(1)):frame(f,o,k);
 function paint(c,b,mirror){
   if(mirror){c.save();c.filter='hue-rotate(144deg) saturate(1.2)'}
   c.drawImage(b.im,0,0,b.sw,b.sh,b.x,b.y,b.w,b.h);
   if(mirror)c.restore();
   return true;
 }
 V.drawFighter=function(c,f,t,o={}){
   if(!special(f)||!C.books?.[6]?.e0)return previous.apply(this,arguments);
   const k=C.select(f,o),b=C.enquadrar(f,o,k);
   let smear=false;
   const m=f.move,remaining=m?m.startup-f.t:0;
   // A tinta ocupa somente os dois passos anteriores ao contato.
   const jet=m?.tecnica==='rush';
   if((!m?.tecnica||jet)&&f.state==='attack'&&!f.grip&&remaining>=1&&remaining<=2&&!V.movimentoReduzido()){
     const hit=jet?C.enquadrar(f,o,['p18']):box(attack({...f,t:m.startup}));
     const ink=C.Velocidade.comuns[6]?.[hit.key];
     if(ink){Object.assign(b,hit,{im:ink.im});smear=true}
   }
   const {key,x,y,w,h}=b;
   (C.last??=[])[f.side]={key,x,y,w,h,origem:k[0],smear};
   const r=k[2];
   if(r){
      const {dx,dy,angle,pivot:[px,py],flip}=r;
      c.save();c.translate(dx+px,dy+py);c.rotate(angle);c.translate(-px,-py);if(flip)c.scale(-1,1);
   }
   paint(c,b,o.mirrorSkin);
   if(r)c.restore();
   return true;
 };
 function alinhar(e,f,d){
   const m=e.toque?.move||f.move;
   if(!m||m.tecnica||!special(f)||e.projectile||f.grip||e.move!==m.id)return false;
   const i=attack({...f,t:m.startup,move:m}),v=contact[i];
   if(v==null)return false;
   const dir=e.toque?.dir||e.dir,b=box(i),reach=b.x+b.w*.961,dist=(d.x-f.x)*dir;
   const gap=cap(dist-(e.damage?8:V.Caixas.half)-reach,-10,9);
   e.x=f.x+(reach+gap)*dir;
   e.y=cap(f.y-b.y-b.h*v,d.y+12,d.y+(d.low?160:254));
   delete e.elo;delete e.desvio;delete e.ligacao;
   return true;
 }
 for(const k of ['local','arena']){
   const fallback=C.emissao[k];
   C.emissao[k]=f=>special(f)?undefined:fallback(f);
 }
 const F=C.filme,old={...F};
 F.ativo=id=>id===6||old.ativo(id);
 F.retrato=function(c,id,x,y,h,mirror){
    if(id!==6)return old.retrato(...arguments);
    const im=h>400?portrait:icon,s=h>400?h:h*.79,w=s*im.naturalWidth/im.naturalHeight;
    c.save();c.translate(x,y);if(mirror)c.scale(-1,1);
    c.drawImage(im,-w*(h>400?.60:.54),-s*(h>400?.29:.42),w,s);c.restore();return true;
 };
 F.icone=function(c,id,x,y,s){
   if(id!==6)return old.icone(...arguments);
   c.drawImage(icon,x,y,s,s);return true;
 };
 F.placa=function(el,id){
   if(id!==6)return old.placa(...arguments);
   const im=icon.cloneNode();im.style.cssText='display:block;width:100%;height:100%;object-fit:cover';
   el.style.background='none';el.replaceChildren(im);return true;
 };
 F.entrada=function(c,id,p,o,f){
   if(!special(f)&&id!==6)return old.entrada(...arguments);
   return paint(c,box(p===-5?0:p===-1?72:p===-2?73:76),o?.mirrorSkin);
 };
 F.vitoria=function(c,id,t,[x,y,w,h]){
   if(id!==6)return old.vitoria(...arguments);
   const r=box(t<.17?0:t<.39?72:74),s=h*r.sw/r.sh;
   c.drawImage(r.im,x+(w-s)/2,y,s,h);return true;
 };
 F.rival=function(c,m,b,team){
   if(m.targetId!==6)return old.rival(...arguments);
   return paint(c,box(b<(team?-29:0)?0:b<7?60:b<17?62:63),false);
 };
 F.eco=function(c,id,k,alt){
   if(id!==6)return old.eco(...arguments);
   return paint(c,box([76,32,33,34,35,76][k]??0),alt);
 };
 C.Convidado28={pose,box,attack,alinhar};
})();
