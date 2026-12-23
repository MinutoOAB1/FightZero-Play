// Marcha de combate. O quadril avança com a simulação. As duas pernas
// trocam de lado em m2 e m6, com dois contatos por ciclo, m0 e m4.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,folhas=C.marcha28;
 if(!folhas)return;
 const slot=f=>f.endeavor?6:(V.idLutador?.(f)??f.id);
 const fichas=[],instantes=new WeakMap();
 const volta=p=>p-8*Math.floor(p/8);
 function quadro(p,c){
   for(let i=0;i<c.limites.length;i++)if(p<c.limites[i])return c.ordem[i];
   return 0;
 }
 const chave=i=>'m'+i;
 // Altura de exposição, eixo e dois pontos de apoio. Medição sobre
 // miniaturas a 280 de altura. X cresce da esquerda para a direita e Y
 // mede a folga acima do chão. Primeiro a perna próxima, depois a distante.
 const escalas=[
   {inicio:0,curso:296,cels:[
     [268,138,210,0,37,0],
     [264,128,164,0,70,13],
     [270,130,110,0,105,24],
     [271,129,44,0,207,16],
     [268,145,31,0,216,0],
     [264,136,51,4,168,0],
     [270,133,105,35,111,0],
     [271,133,214,4,41,0]
   ]},
   {inicio:0,curso:296,cels:[
     [269,135,222,0,34,0],
     [266,116,147,0,51,7],
     [272,109,86,0,107,41],
     [274,108,40,0,181,31],
     [269,127,26,0,212,0],
     [266,122,69,3,158,0],
     [272,118,103,23,100,0],
     [274,112,198,21,40,0]
   ]},
   {inicio:0,curso:274,cels:[
     [281,136,192,0,58,0],
     [276,97,126,0,25,7],
     [284,63,42,0,63,19],
     [285,122,58,0,193,8],
     [281,147,53,0,210,0],
     [276,108,19,3,144,0],
     [284,71,46,31,48,0],
     [285,120,178,3,51,0]
   ]},
   {inicio:0,curso:296,cels:[
     [257,129,213,0,44,0],
     [254,120,156,0,65,7],
     [260,119,95,0,91,28],
     [261,122,60,0,193,11],
     [257,136,48,0,221,0],
     [254,125,61,6,158,0],
     [260,125,106,44,109,0],
     [261,134,230,10,67,0]
   ]},
   {inicio:0,curso:296,cels:[
     [269,142,215,0,46,0],
     [265,120,140,0,68,7],
     [271,119,90,0,113,28],
     [272,130,43,0,201,20],
     [269,144,29,0,218,0],
     [265,120,41,10,140,0],
     [271,120,86,22,92,0],
     [272,131,191,9,40,0]
   ]},
   {inicio:0,curso:276,cels:[
     [252,125,205,0,42,0],
     [249,84,114,0,25,7],
     [255,56,30,0,44,20],
     [256,117,55,0,201,19],
     [252,130,46,0,214,0],
     [249,74,20,3,111,0],
     [255,57,46,17,30,0],
     [256,112,186,9,50,0]
   ]},
   {inicio:0,curso:240,cels:[
     [281,123,182,0,48,0],
     [277,95,121,0,33,2],
     [284,74,47,0,38,12],
     [285,99,49,0,170,4],
     [281,111,44,0,163,0],
     [277,78,25,8,112,0],
     [284,76,26,4,42,0],
     [285,98,146,1,54,0]
   ]}
 ];
 // Registro R29. Coluna nativa da ponta da sola, último pixel com alfa
 // de pelo menos 154 até quatro unidades acima do piso. O topo mede a
 // posição do cabelo em unidades da tela. Não mover o ponto pela sola.
 const referencias=[
   {eixo:-6,piso:[4,1,0,0,1,1,0,0,0,1,1,0],ancora:[77,68],
    ponta:[87,410,372,101,75,414,347,94,380,275,368,250],
    topo:[124.16,119.46,119.38,119.67,131.86,126.32,125.51,134.75,115.67,117.68,113.52,118.34]},
   {eixo:-21,piso:[1,1,1,1,1,0,0,0,0,1,1,1],ancora:[75,73],
    ponta:[77,329,288,90,59,357,304,92,309,180,295,169],
    topo:[104.85,87.27,86.33,89.6,106.21,96.94,94.2,92.25,80.68,80.87,79.84,81.22]},
   {eixo:-4,piso:[4,0,0,0,1,0,0,6,0,1,0,0],ancora:[76,69],
    ponta:[125,316,194,126,116,359,203,111,276,140,301,139],
    topo:[133.55,92.96,59.57,123.71,141.5,105.65,68.59,136.96,79.56,64.09,91.96,69.95]},
   {eixo:-7,piso:[0,0,0,0,6,0,1,0,1,0,1,0],ancora:[84,80],
    ponta:[100,358,309,133,108,346,341,146,350,247,376,237],
    topo:[112.2,103.16,106.13,105.29,116.82,107.54,113.24,117.26,106.66,110.06,108.33,110.79]},
   {eixo:-20,piso:[2,0,0,0,1,0,0,0,0,0,1,0],ancora:[63,65],
    ponta:[104,304,280,97,67,305,284,92,285,175,307,146],
    topo:[112.68,91.64,97.21,110.58,116.7,94.07,98.27,116.81,82.42,83.75,83.38,80.7]},
   {eixo:-5,piso:[0,0,1,1,0,1,0,0,1,1,0,1],ancora:[82,84],
    ponta:[95,301,182,124,105,279,186,112,279,117,281,118],
    topo:[113.63,72.93,44.11,103.18,113.31,64.51,46.55,101.62,61.01,47.11,60.37,45.97]},
   {eixo:-3,piso:[0,0,0,8,5,0,1,0,1,0,1,0],ancora:[68,67],
    ponta:[109,336,223,101,97,289,211,123,253,137,270,120],
    topo:[116.82,86.47,73.39,109.19,122.2,84.68,74.45,103.83,77.69,74.51,91.29,75.68]}
 ];
 // m8 e m9 completam a primeira passada, m10 e m11 a segunda.
 // O relógio continua medido em oitavos do percurso. Os limiares são
 // frações da distância ao próximo apoio, não durações em telas.
 const pontes=[
   {cels:[[268,126,138,0,73,19],[273,127,95,0,162,30],[268,124,61,18,135,0],[273,117,171,23,89,0]],
    limites:[0.28,1.08,1.67,2.23,3.12,3.79,4.27,5.07,5.7,6.21,7.28,7.72]},
   {cels:[[270,109,127,0,56,18],[273,107,65,0,126,29],[270,110,54,17,117,0],[273,106,151,21,67,0]],
    limites:[0.26,1.1,1.7,2.22,3.15,3.79,4.3,5.13,5.68,6.22,7.12,7.78]},
   {cels:[[281,84,97,0,27,17],[284,69,31,0,94,31],[281,96,32,17,115,0],[284,62,105,21,36,0]],
    limites:[0.3,1.1,1.69,2.22,3.1,3.76,4.27,5.08,5.66,6.25,7.28,7.71]},
   {cels:[[258,126,137,0,66,17],[262,127,92,0,158,30],[258,127,70,16,148,0],[262,128,185,32,86,0]],
    limites:[0.37,1.09,1.68,2.22,3.09,3.68,4.37,5.09,5.68,6.22,7.09,7.68]},
   {cels:[[269,109,114,0,48,18],[274,107,62,0,132,26],[269,111,47,19,119,0],[274,100,129,24,50,0]],
    limites:[0.26,1.06,1.7,2.22,3.12,3.79,4.3,5.14,5.68,6.22,7.26,7.69]},
   {cels:[[252,75,105,0,24,15],[256,56,24,0,91,30],[252,75,25,18,100,0],[256,57,119,32,26,0]],
    limites:[0.32,1.1,1.65,2.19,3.17,3.72,4.27,5.1,5.67,6.22,7.25,7.78]},
   {cels:[[282,81,97,0,27,9],[286,68,40,0,120,25],[282,93,22,16,104,0],[286,78,124,11,38,0]],
    limites:[0.26,1.09,1.69,2.24,3.28,3.76,4.27,5.09,5.67,6.21,7.08,7.76]}
 ];
 const primeira=i=>i<4||i===8||i===9;
 async function ler(id,fonte){
   const cfg=escalas[id],poses=[];
   if(!cfg)return;
   for(const {rects,url,offset} of fonte.list){
     const sheet=await C.folha30(url);
     try{
       for(let j=0;j<rects.length;j++){
         const i=offset+j,[x,y,w,h]=rects[j];
         if(i<0||i>=12||poses[i]||x<0||y<0||w<=0||h<=0||x+w>sheet.width||y+h>sheet.height)
           throw Error('Recorte inválido na marcha '+id+'/'+i);
         const im=await createImageBitmap(sheet,x,y,w,h);
         C.registrar(im);
         poses[i]={key:chave(i),im,w,h};
       }
     }finally{sheet.close?.()}
   }
   if(poses.slice(0,8).filter(Boolean).length!==8)throw Error('Marcha incompleta '+id);
   const extra=poses.slice(8).filter(Boolean).length===4&&pontes[id];
   const artes=extra?cfg.cels.concat(extra.cels):cfg.cels;
   const ref=referencias[id];
   const frames=artes.map(([H,eixo,p,yp,l,yl],i)=>{
     const r=poses[i],z=H/280,base=Math.min(yp,yl);
     const topo=ref.topo[i],eixoTronco=(ref.eixo-topo)*.8-eixo*z*.2;
     return {r,z:H/r.h,topo,eixo:eixoTronco,toe:(ref.ponta[i]+.5)*H/r.h,solo:ref.piso[i]*H/r.h,w:r.w*H/r.h,h:H,x:-eixo*z,y:1-H+base*z,perto:p*z,longe:l*z,
       pertoY:(yp-base)*z,longeY:(yl-base)*z};
   });
   if(frames[0].perto<=frames[0].longe||frames[4].longe<=frames[4].perto)
     throw Error('Apoios invertidos na marcha '+id);
   // As fases de pé atrás e calcanhar à frente ficam próximas do
   // contato no solo. O joelho em passagem ocupa o intervalo maior.
   const ordem=extra?[0,1,8,2,9,3,4,5,10,6,11,7]:[0,1,2,3,4,5,6,7];
   const limites=extra?.limites??[.36,1.39,2.74,3.71,4.36,5.39,6.74,7.71];
   if(limites.length!==ordem.length||ordem.some((k,i)=>!frames[k]||i&&limites[i]<=limites[i-1]))
     throw Error('Fases fora de ordem na marcha '+id);
   return {frames,ordem,limites,ancora:ref.ancora,passo:cfg.curso/8,inicio:cfg.inicio};
 }
 C.ready=Promise.all([C.ready,...Object.entries(folhas).map(async([chave,fonte])=>{
   const id=Number(chave);
   fichas[id]=await ler(id,fonte);
 })]).then(()=>{
   for(const [id,ficha] of fichas.entries()){
     if(ficha)for(const {r} of ficha.frames)(C.books[id]??={})[r.key]=r;
   }
   delete C.marcha28;
 });
 const marcha=s=>s==='walk'||s==='guard';
 function livre(f){
   return !f.y&&!f.move&&!f.rupturaRun&&!f.rupturaBrake&&!f.grip&&!f.lancamento&&
     f.entrada14==null&&(marcha(f.state)||f.state==='idle');
 }
 // Avanço e recuo percorrem as mesmas fases em sentidos opostos.
 // A chave é a passada já concluída. Nem câmera, nem reflexo, nem
 // repetição da imagem durante uma pausa podem adiantar o relógio.
 function atualizar(f,anterior){
   const a=f.passada,c=fichas[slot(f)];
   if(!C.on||!c||!a)return false;
   if(a===anterior||!livre(f))return true;
   const velho=anterior?.dir===a.dir?instantes.get(anterior):null;
   if(a.move&&marcha(a.state)){
     const dx=(anterior?(a.x-anterior.x):f.vx)*a.dir;
     const delta=Number.isFinite(dx)?dx:0;
     const fase=volta((velho?.fase??c.inicio)+delta/c.passo);
     const i=quadro(fase,c),sinal=delta<0?-1:1;
     const toca=velho&&velho.indice!==i&&(i===0||i===4);
     // Só a pista de som acompanha o contato. Não trocar comandos,
     // velocidade, temporizadores ou colisões da simulação.
     a.foot=toca?((i===0)===(sinal>0)?1:2):0;
     instantes.set(a,{fase,indice:i,sinal,saida:0});
   }else if(velho&&a.state==='idle'&&!a.release&&!a.rise&&a.impacto==null){
     // Terminar o apoio mais próximo. Ação, salto e defesa interrompem
     // a transição imediatamente, inclusive no primeiro passo.
     const saida=velho.saida+1,i=velho.indice,n=c.ordem.length;
     if((i!==0&&i!==4)||saida<=(velho.pousou??0)+1){
       const pos=c.ordem.indexOf(i),meio=c.ordem.indexOf(4);
       const atras=pos<meio?pos:pos-meio,adiante=(pos<meio?meio:n)-pos;
       const sentido=!atras?0:atras===adiante?velho.sinal:atras<adiante?-1:1;
       const idx=(pos+sentido+n)%n,j=c.ordem[idx];
       const fase=j===0||j===4?j:(c.limites[idx-1]+c.limites[idx])*.5;
       instantes.set(a,{fase,indice:j,sinal:velho.sinal,saida,
         pousou:j===0||j===4?velho.pousou??saida:undefined});
     }
   }
   return true;
 }
 function instante(f,c){
   if(!c||!livre(f))return;
   const a=f.passada;
   if(a?.state&&a.state!==f.state)return;
   const salvo=instantes.get(a);
   if(salvo)return salvo;
   // Exibições avulsas e prévias sem partida ativa.
   if(!marcha(f.state)||!(a?.move??(Math.abs(f.vx)>.03)))return;
   const sinal=f.state==='guard'?-1:1;
   const fase=volta(c.inicio+(f.t||0)*Math.abs(f.vx||0)*sinal/c.passo);
   return {fase,indice:quadro(fase,c),sinal,saida:0};
 }
 function pose(f){
   const marca=instante(f,fichas[slot(f)]);
   if(marca)return [chave(marca.indice)];
 }
 // O último quadro com os dois pés no piso termina o impulso da
 // perna traseira. Só o primeiro desenho plano inicia o apoio seguinte.
 const apoio=m=>m.indice===4||m.indice>0&&primeira(m.indice)?0:1;
 const originais=new WeakMap(),cache=new WeakMap();
 const tela=typeof OffscreenCanvas==='undefined'?null:new OffscreenCanvas(1,1);
 const ctx=tela?.getContext('2d',{alpha:true,willReadFrequently:true});
 const arred=Math.round;
 function registro(c,m){
   const i=m.indice,a=apoio(m),q=c.frames[i],z=q.z;
   // Após a volta, m0 ainda pertence ao impulso da perna distante.
   // A fase é deslocamento físico acumulado. A mesma ponta da bota
   // reaparece no mesmo X do mundo mesmo depois de inverter a marcha.
   const t=volta(m.fase-4*a);
   const alvo=c.ancora[a]-t*c.passo;
   const tronco=q.eixo+2.7*Math.cos(m.fase*Math.PI*.5);
   const livre=m.saida?Math.max(0,1-m.saida*.32):1;
   const delta=(alvo-tronco-q.toe)*livre;
   // Deslocar pixels inteiros na resolução nativa. A fração restante
   // pertence ao registro do desenho, nunca à escala do personagem.
   const pixels=arred(delta/z),x=tronco+delta-pixels*z;
   return {q,x,pixels,sola:x+pixels*z+q.toe};
 }
 // Manter o traço original da bota inteira abaixo do tornozelo. O
 // quadril, os ombros, a guarda e a cabeça não recebem o ajuste do pé.
 // Faixas consecutivas de mesmo registro são copiadas em uma única
 // operação. A silhueta e as peças de tecido continuam em um bitmap.
 function montar(q,m,v,pixels){
   const fonte=v?.im||q.r.im,pad=v?.pad||0;
   const anterior=cache.get(m);
   if(anterior?.fonte===fonte&&anterior.pixels===pixels)return anterior;
   const w=fonte.width,h=fonte.height;
   const esquerda=Math.max(0,-pixels-pad),direita=Math.max(0,pixels-pad);
   const largura=w+esquerda+direita;
   if(tela.width!==largura)tela.width=largura;
   if(tela.height!==h)tela.height=h;
   ctx.imageSmoothingEnabled=false;
   const ini=pad+arred(q.r.h*.53),fim=pad+arred(q.r.h*.815);
   // Em abertura larga o pé no ar segue a arte, sem receber o
   // impulso do outro. As duas botas têm regiões rígidas. A faixa de
   // encontro fica entre as pernas, nunca na ponta do calçado.
   const aberta=[0,3,4,7].includes(m.indice);
   const L=pad+arred(q.r.w*.32),R=pad+arred(q.r.w*.68);
   function trecho(y,n,x){
     if(!aberta||!x){
       ctx.drawImage(fonte,0,y,w,n,esquerda+x,y,w,n);
       return;
     }
     ctx.drawImage(fonte,0,y,L,n,esquerda+x,y,L,n);
     ctx.drawImage(fonte,L,y,R-L,n,esquerda+L+x,y,R-L-x,n);
     ctx.drawImage(fonte,R,y,w-R,n,esquerda+R,y,w-R,n);
   }
   let inicio=0,anteriorX=0;
   for(let y=ini;y<=fim;y++){
     const t=(y-ini)/(fim-ini),x=arred(pixels*t*t*(3-2*t));
     if(x===anteriorX)continue;
     trecho(inicio,y-inicio,anteriorX);
     inicio=y;anteriorX=x;
   }
   trecho(inicio,h-inicio,pixels);
   const im=tela.transferToImageBitmap();
   C.registrar(im);
   originais.set(im,q.r.im);
   const foto={im,fonte,pixels,dx:pad+esquerda,dy:pad};
   cache.set(m,foto);
   return foto;
 }
 function dados(f){
   const c=fichas[slot(f)],m=instante(f,c);
   if(!m)return;
   const {indice:i,fase,saida}=m,{q,x,pixels,sola}=registro(c,m),a=apoio(m);
   const base=x+pixels*q.z,aberta=[0,3,4,7].includes(i);
   return {key:q.r.key,fase,indice:i,saida,apoio:a,pertoX:(aberta&&a?x:base)+q.perto,longeX:(aberta&&!a?x:base)+q.longe,
     pertoY:q.pertoY,longeY:q.longeY,solaX:sola,solaY:q.solo,
     salto:a?q.pertoY:q.longeY,topoX:x+q.topo,ajuste:pixels*q.z};
 }
 const enquadrar=C.enquadrar;
 C.enquadrar=function(f,o,choice){
   const key=choice[0];
   if(key[0]!=='m'||!/^m(?:[0-9]|1[01])$/.test(key))return enquadrar(f,o,choice);
   const c=fichas[slot(f)],q=c.frames[Number(key.slice(1))],m=instante(f,c);
   if(!m||q.r.key!==chave(m.indice)||!ctx)
     return {im:q.r.im,key,x:q.x,y:q.y,w:q.w,h:q.h,sw:q.r.w,sh:q.r.h};
   const {x,pixels}=registro(c,m),v=C.tecido23?.celula(f,q.r.im,false);
   const {im,dx,dy}=montar(q,m,v,pixels);
   return {im,key,x:x-dx*q.z,y:q.y-dy*q.z,w:im.width*q.z,h:im.height*q.z,sw:im.width,sh:im.height};
 };
 // A captura direta usa a textura original e envia o mesmo registro
 // à GPU. Retratos, recortes de CPU e gravações conservam o bitmap.
 function gpu(f){
   if(!C.on)return;
   const c=fichas[slot(f)],m=instante(f,c);
   if(!m)return;
   const {q,x,pixels}=registro(c,m),v=C.tecido23?.celula(f,q.r.im,false);
   const im=v?.im||q.r.im,pad=v?.pad||0,z=q.z;
   const w=im.width,h=im.height;
   return {im,key:q.r.key,x:x-pad*z,y:q.y-pad*z,w:w*z,h:h*z,
     dx:pixels/(w+4),inicio:(2+pad+arred(q.r.h*.53))/(h+4),
     fim:(2+pad+arred(q.r.h*.815))/(h+4),
     limite:[0,3,4,7].includes(m.indice)?(2+pad+arred(q.r.w*.32))/(w+4):0};
 }
 C.Passada28={atualizar,pose,dados,gpu,original:im=>originais.get(im),
   ordem:id=>fichas[id]?.ordem.slice(),curso:id=>8*fichas[id]?.passo};
})();