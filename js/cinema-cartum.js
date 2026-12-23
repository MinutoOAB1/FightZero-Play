// Sala R17 • os mesmos pontos de corte, relógio e focos de luz da partida.
// Em Node instala as chamadas apenas na cópia montada pelo laboratório.
// No navegador desenha com o atlas já carregado para a dupla ativa.
(function(){
 'use strict';
 if(typeof module!=='undefined'&&module.exports){
   module.exports=function instalar(change){
     const tap='V.Cartum?.filme';
     const antes=(line,call)=>[line,'if(!'+tap+'?.'+call+')'+line];
     change('js/apice.js',[
       antes("stamp(c,air?'mergulho':'maos',0,0,0,1920,1080);","abertura(c,m,0,0)"),
       antes("V.drawFighter(c,target,(b+90)/60,{style:0,separation:270,mirrorSkin:m.side===0&&k===0});","rival(c,m,b)"),
       ["const key=air?'ceu':'terra',rect=frames[key][frame];",
        "if(!"+tap+"?.ataque(c,m,b,x,y,destX,destY,frame)){const key=air?'ceu':'terra',rect=frames[key][frame];"],
       ["rect[2],rect[3]);c.restore();","rect[2],rect[3]);c.restore();}"]
     ]);
     change('js/auge.js',[
       ["const im=sheets[(air?'voo':'chao')+id];","const im=sheets[(air?'voo':'chao')+id];if("+tap+"?.ativo(id))behind(c,id,t,air);"],
       ["if(!im?.naturalWidth)return;", "if(!im?.naturalWidth){"+tap+"?.abertura(c,m,0,0);return}"],
       antes("c.drawImage(V.Prisma.fonte(im),-w*.5,-h*.5,w,h);","abertura(c,m,-960,-540)"),
       ["V.drawFighter(c,{id:rival,side:1-m.side,hp:800","if(!"+tap+"?.rival(c,m,b))V.drawFighter(c,{id:rival,side:1-m.side,hp:800"],
       antes("strikePose(c,m,frame,x,y,s);","ataque(c,m,b,x,y,tx,ty,frame)")
     ]);
     change('js/convergencia.js',[
       antes("V.Posturas.draw(c,id,index,{mirrorSkin});","eco(c,id,index,mirrorSkin)"),
       ["const detail=V.Posturas.tip({id},index),","const detail="+tap+"?.ponta(id,index)??V.Posturas.tip({id},index),"],
       ["if(im.naturalWidth){","if("+tap+"?.ativo(id)||im.naturalWidth){"],
       antes("c.drawImage(im,0,0,1664,936);","retrato(c,id,765,385,1510)"),
       ["V.drawFighter(c,{id,state:t<-29?","if(!"+tap+"?.rival(c,film,t,true))V.drawFighter(c,{id,state:t<-29?"]
     ]);
     change('js/entradas.js',[
       ["if(im.naturalWidth){","if("+tap+"?.ativo(id)||im.naturalWidth){"],
       ["function corpo(c,f,pose,opts,time){","function corpo(c,f,pose,opts,time){if("+tap+"?.entrada(c,f.id,pose,opts,f))return;"],
       ["const [x,y]=mao(id,pose);","const [x,y]="+tap+"?.palma(id,pose)??mao(id,pose);"],
       antes("c.drawImage(im,px,[29,34,-65,49,43,-20][id]-t*.27,w,h);","retrato(c,id,1192,305-t*.19,930+t*.66,true)"),
       antes("c.drawImage(image,sx+68,sy+30,378,378,x,y,size,size);","icone(c,id,x,y,size)")
     ]);
     change('js/hud.js',[
       ["if(atlas?.complete && atlas.naturalWidth) {","if(!"+tap+"?.retrato(c,id,x+w*.57,y+h*.405,h*2.17)&&atlas?.complete&&atlas.naturalWidth) {"]
     ]);
     change('js/cinema.js',[
       ["if(hero?.naturalWidth){","if("+tap+"?.ativo(id)||hero?.naturalWidth){"],
       antes("c.drawImage(hero,-60-rate*.16,94-rate*.12,w,w*hero.naturalHeight/hero.naturalWidth);","retrato(c,id,527,340-rate*.11,1000+rate)"),
       antes("head(c,atlas,id,[15,eyes[id]-70,462,167],-800-t*38,-123,740,265,true);","retrato(c,id,-368-34*t,0,1430)")
     ]);
     change('js/vitoria.js',[
       ["function sprite(c,p){","function sprite(c,p,id,t){if("+tap+"?.vitoria(c,id,t,p.dst))return;"],
       ["sprite(c,p);c.restore();","sprite(c,p,id,t);c.restore();"],
       ["    sprite(c,p);\n    if(amount){","    sprite(c,p,id,t);\n    if(amount){"],
       ["inset.append(portrait);","inset.append(portrait);"+tap+"?.placa(portrait,id);"],
       ["pair.append(portrait);","pair.append(portrait);"+tap+"?.placa(portrait,id);"]
     ]);
     change('js/estopim.js',[
       ["const tex=color?whiteMask(m.name):(sil['cor'+m.name]||A[m.name])",
        "const novo="+tap+"?.estampa(m.name,!!color),tex=novo??(color?whiteMask(m.name):(sil['cor'+m.name]||A[m.name]))"],
       ["stamp(tex,-m.w*m.anchor,-m.h*.5,m.w,m.h,color?ink(color)[0]:0xffffff)",
        "const w=novo?m.h*tex.width/tex.height:m.w;stamp(tex,-w*m.anchor,-m.h*.5,w,m.h,color?ink(color)[0]:0xffffff)"],
       ["const renderer=fx.renderer;","const renderer=fx.renderer;"+tap+"?.aquecer(renderer,ids);"]
     ]);
   };
   return;
 }
 const V=globalThis.V,C=V.Cartum;
 const ativo=id=>C.on&&(id===0||id===3)&&!!C.books?.[id]?.cinema0;
 const cel=(id,key)=>C.books[id][key].im;
 const ease=(a,b,n)=>{const t=Math.max(0,Math.min(1,(n-a)/(b-a)));return t*t*(3-2*t)};
 function tinta(c,alt){
   c.save();if(alt)c.filter='hue-rotate(144deg) saturate(1.2)';
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 }
 function corpo(c,id,key,x,y,h,anchor=.54){
   const im=cel(id,key),w=h*im.width/im.height;
   c.drawImage(im,x-w*anchor,y-h,w,h);
 }
 // A fixação no olho mantém a linha de visão dos dois lados em recortes
 // largos, na faixa horizontal do super e no início da finalização.
 function retrato(c,id,x,y,h,espelho=false){
   if(!ativo(id))return false;
   const face=C.books[id].retrato0?.im;
   const im=face||cel(id,'cinema0');
   const fx=face?(id===0 ? .773 : .682):.701,fy=face ? .392 : .162;
   if(!face)h*=2.85;
   const w=im.width/im.height*h;
   c.save();c.translate(x,y);if(espelho)c.scale(-1,1);
   c.drawImage(im,-w*fx,-h*fy,w,h);c.restore();
   return true;
 }
 function icone(c,id,x,y,size){
   if(!ativo(id))return false;
   c.save();c.beginPath();c.rect(x,y,size,size);c.clip();
   retrato(c,id,x+size*.60,y+size*.39,size*1.84);c.restore();
   return true;
 }
 function placa(element,id){
   if(!ativo(id))return;
   const art=document.createElement('canvas');
   art.width=art.height=896;
   const c=art.getContext('2d');c.fillStyle=id===0?'#9a282a':'#197369';c.fillRect(0,0,896,896);
   retrato(c,id,408,318,1300,true);
   art.style.cssText='display:block;width:100%;height:100%;object-fit:cover';
   element.style.background='none';element.replaceChildren(art);
 }
 function abertura(c,m,dx,dy){
   if(!ativo(m.id))return false;
   c.save();c.translate(dx,dy);
   const x=1015+(m.air?44:0),y=m.air?444:410;
   const glow=c.createRadialGradient(x,y,65,x,y,1200);
   glow.addColorStop(0,m.id===0?'#ffa13688':'#65efbd85');glow.addColorStop(1,'#08112600');
   c.fillStyle=glow;c.fillRect(-360,-300,2600,1740);
   retrato(c,m.id,x,y,m.id===0?2210:2410);
   c.restore();return true;
 }
 // Silhuetas do Estopim reutilizadas nos rastros e nos cortes de impacto.
 // A máscara branca mantém a cobertura do desenho, inclusive nas pontas.
 const estampas=new WeakMap();
 const punho={guarda0:'base',soco2:'ataque2',soco3:'ataque0',preparo0:'cinema0',preparo1:'cinema1',preparo2:'canal0',preparo3:'ataque2',
   rastro2:'andar3',rastro3:'andar3',ar2:'perna5',soco0:'cinema3',soco1:'cinema2'};
 function estampa(name,branco,rapida=false){
   if(!C.on)return;
   let id=0,key=punho[name];
   if(!key){
     const m=/^(kairo|nyra|orun|lume|sael|ion)-(\d+)-/.exec(name);
     if(!m)return;
     id=['kairo','nyra','orun','lume','sael','ion'].indexOf(m[1]);key=C.rastro16(+m[2]);
     if(C.Atlas23?.tem(id))key='q'+(C.Atlas23.mapa[key]??60);
   }
   if(!ativo(id)&&!C.Atlas23?.usa(id))return;
   const im=(rapida&&C.Velocidade?.obter(id,key))||cel(id,key),P=globalThis.PIXI;
   let par=estampas.get(im);
   if(!par){
     const mask=document.createElement('canvas');mask.width=im.width;mask.height=im.height;
     const c=mask.getContext('2d');c.drawImage(im,0,0);
     c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,mask.width,mask.height);
     par=[P.Texture.from(im),P.Texture.from(mask)];estampas.set(im,par);
   }
   return par[+branco];
 }
 function aquecer(renderer,ids){
   if(!C.on||!ids.includes(0))return;
   const names=['preparo2','rastro2','rastro3','ar2','soco0','soco1'];
   for(const id of ids)if(id===0||id===3){
     for(const [nome,b] of Object.entries(V.EstFichas['r'+id]))if(b[4]<54)names.push(nome);
   }
   for(const name of names)for(const mask of [false,true]){
     if(name==="soco0"){const veloz=estampa(name,mask,true);if(veloz)renderer.texture.bind(veloz.source,0); }
     const tex=estampa(name,mask);if(tex)renderer.texture.bind(tex.source,0);
   }
 }

 // Índice recebido da cena da R10. As quatro exposições são decididas
 // por js/apice.js ou js/auge.js, já com a pausa e a mudança de lado.
 // Cada par representa [célula, altura]. O último usa [célula, U, V].
 const cortes={
   0:{
     solo:[['canal0',658],['canal1',655],['canal3',650],['canal5',.927,.267]],
     ar:[['encaixe4',485],['cinema4',574],['encaixe5',585],['cinema5',.938,.931]]
   },
   3:{
     solo:[['cinema1',529],['perna0',682],['encaixe3',704],['encaixe2',.966,.204]],
     ar:[['salto2',470],['encaixe4',466],['cinema4',468],['cinema5',.959,.934]]
   }
 };
 function ataque(c,m,b,x,y,tx,ty,frame){
   const id=m.id;
   if(!ativo(id))return false;
   const ar=!!m.air,ki=id===0;
   const track=cortes[id][ar?'ar':'solo'],[key,u,v]=track[3],im=cel(id,key);
   // A âncora final é a palma aberta ou a sola do tênis. No solo a
   // segunda âncora é o chão. Em voo a altura da célula permanece fixa.
   const h=ar?(ki?610:567):(y-ty)/(1-v),w=h*im.width/im.height;
   const ancora=ki?736:tx-140.492*3.04;
   tinta(c,m.side===1&&m.targetId===id);
   const transicao=b===-1&&C.Velocidade?.obter(id,key);
   if(frame===3||transicao){
     const projecao=ki?ease(5,32,b):ease(4,27,b);
     const pontaX=tx+(ar?(ki?54:95):(ki?44:30))*projecao;
     const pontaY=ty+(ar?(ki?84:126)*projecao:0);
     c.drawImage(transicao||im,pontaX-u*w-(transicao?38:0),pontaY-v*h-(transicao&&ar?31:0),w,h);
   }else{
     const [nome,altura]=track[frame];
     if(ar){
       // Trajetória de aproximação com marca final comum ao corte e ao clarão.
       const s=ease(-11,0,b);
       const cx=x+(ki?92:40)+s*(tx-(u-.54)*w-x-(ki?92:40));
       const centroY=ty+(.48-v)*h;
       const cy=(y-(ki?15:360))*(1-s)+centroY*s;
       corpo(c,id,nome,cx,cy+altura*.52,altura,.545);
     }else{
       const centro=tx-(u-.54)*w;
       const avancar=ease(-8,0,b);
       corpo(c,id,nome,centro+(x-ancora)*(1-avancar),y,altura,.54);
     }
   }
   c.restore();return true;
 }
 // No corte a simulação fica suspensa. O relógio da própria cena governa
 // a guarda de quem recebe a finalização, inclusive antes do primeiro contato.
 function espera(m,id){
   return C.repouso({id,t:m.age,side:1-m.side});
 }
 function rival(c,m,b,equipe=false){
   const id=m.targetId;
   if(!ativo(id))return false;
   tinta(c,m.side===0&&m.id===id);
   if(equipe&&b< -29)corpo(c,id,'ataque0',0,0,id===0?250:240,.54);
   else if(!equipe&&b<0){
     const key=espera(m,id);
     if(m.air)corpo(c,id,key,0,-31,id===0?193:181,.55);
     else corpo(c,id,key,0,0,id===0?250:240,.54);
   }else if(b<(equipe?10:7)){
     const key=!equipe&&id===0&&b>=4?'pausa4':'defesa1';
     corpo(c,id,key,24,m.air?-36:0,id===0?248:243,.49);
   }else if(b<(equipe?25:m.id===0?12:10))corpo(c,id,'queda4',12,-36,id===0?179:174,.51);
   else corpo(c,id,'defesa4',12,-36,id===0?169:158,.51);
   c.restore();return true;
 }
 // O clímax de equipe tem quatro quadros próprios. Conservar a trajetória
 // e medir no próprio desenho tanto a ponta do golpe quanto a trilha.
 // [nome, altura, âncora horizontal, elevação, u da ponta, v da ponta]
 const equipe={
   0:[['encaixe0',196,.53,0,.69,.94],['encaixe5',222,.54,3,.793,.063],
      ['perna5',216,.33,0,.945,.285],['arranque5',164,.50,0,.699,.943]],
   3:[['arranque5',149,.55,0,.55,.94],['encaixe4',188,.55,33,.773,.396],
      ['perna4',185,.454,53,.965,.523],['queda5',221,.55,0,.786,.319]]
 };
 function ponta(id,index){
   if(!ativo(id)||index<8)return;
   const [key,h,anchor,rise,u,v]=equipe[id][index-8],im=cel(id,key);
   return {x:(u-anchor)*h*im.width/im.height,y:h*(1-v)+rise};
 }
 function eco(c,id,index,alt){
   if(!ativo(id))return false;
   tinta(c,alt);
   if(index>=8){
     const [key,h,anchor,rise]=equipe[id][index-8];
     corpo(c,id,key,0,-rise,h,anchor);
   }else{
     const key=C.equipe16(id,index);
     const h=key==='cinema1'&&id===3?205:/^(encaixe4|cinema4|perna4)$/.test(key)?184:246;
     corpo(c,id,key,0,0,h);
   }
   c.restore();return true;
 }
 function entrada(c,id,pose,o,f){
   if(!ativo(id))return false;
   if(pose>=0)return eco(c,id,pose,o?.mirrorSkin);
   const key=pose===-5&&f?C.repouso(f):['base','gesto0','gesto2','gesto3','gesto4','base'][-pose];
   tinta(c,o?.mirrorSkin);corpo(c,id,key,0,0,id===0?247:235);c.restore();return true;
 }
 function palma(id,pose){
   if(!ativo(id)||id!==0||pose>=0)return;
   return [[45,-163],[65,-180],[106,-195],[87,-192],[108,-195],[65,-180]][-pose];
 }
 // Exposições coincidentes com a linha de tempo de vitória, inclusive a
 // descida do salto da Lume, que passava direto para o apoio na R14.
 function vitoria(c,id,t,dst){
   if(!ativo(id))return false;
   const [x0,y0,w,h]=dst,x=x0+w*.50,y=y0+h;
   const key=id===0?
     t<.16?'ligar0':t<.31?'cinema0':t<.49?'atitude2':t<.68?'cinema1':'atitude1':
     t<.14?'cinema1':t<.25?'ligar2':t<.36?'andar4':t<.47?'encaixe4':t<.65?'cinema4':
     t<.76?'queda5':t<.89?'ligar2':t<1.02?'base':'atitude1';
   const altura=key==='cinema4'||key==='encaixe4'?h*.76:key==='ligar2'?h*.87:h;
   corpo(c,id,key,x,y,altura,.53);
   return true;
 }
 C.filme={ativo,retrato,icone,placa,abertura,ataque,rival,eco,ponta,entrada,palma,vitoria,estampa,aquecer};
})();
