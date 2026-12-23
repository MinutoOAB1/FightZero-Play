// R36 • Smears de combate.
// R22b • Células de velocidade da dupla. Coordenadas locais, antes de espelhar.
// Cada linha segue a articulação, o ponto de saída, a largura do membro,
// a direção do rastro e o desvio no meio do arco. A escala é a da célula.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,atlas={0:{},3:{}},comuns={0:{},3:{}};
 const perfis={
   0:{
    direto2: [.64,.284,.962,.393,.062,-.231,-.017, .016],
    ataque3: [.56,.239,.952,.235,.065,-.276, .047, .012],
    golpe1:  [.68,.150,.946,.272,.075,-.222, .235, .055],
    perna3:  [.61,.740,.955,.895,.118,-.270,-.202, .060],
    golpe5:  [.60,.426,.958,.348,.087,-.261, .241, .070],
    encaixe2:[.60,.379,.966,.184,.104,-.139, .337, .052],
    perna5:  [.60,.292,.963,.281,.067,-.251, .069, .019],
    golpe3:  [.59,.549,.951,.829,.114,-.068,-.335,-.061],
    perna4:  [.59,.535,.967,.387,.119,-.248, .227, .050],
    tecnica5:[.67,.350,.955,.524,.078,-.172,-.243,-.058],
    encaixe1:[.63,.295,.942,.056,.067,-.135, .311, .044],
    cinema3: [.54,.306,.966,.306,.063,-.267, .054, .017],
    forja4:  [.62,.324,.904,.296,.146,-.230, .112, .026],
    canal5:  [.61,.307,.932,.263,.093,-.205, .084, .012],
    cinema5: [.67,.613,.947,.927,.101,-.098,-.340,-.063],
    tecnica0:[.65,.375,.958,.377,.079,-.235, .066, .021],
    tecnica1:[.65,.528,.889,.408,.125,-.084, .235, .028]
   },
   3:{
    direto2: [.62,.302,.962,.392,.055,-.232,-.027, .013],
    ataque3: [.57,.257,.952,.262,.052,-.242, .033, .018],
    golpe1:  [.67,.144,.941,.278,.063,-.183, .229, .065],
    perna3:  [.57,.753,.943,.898,.127,-.268,-.229, .056],
    perna1:  [.60,.414,.962,.319,.091,-.186, .281, .052],
    remate2: [.62,.405,.969,.300,.095,-.097,-.214,-.031],
    perna5:  [.58,.285,.954,.277,.057,-.260, .057, .015],
    golpe4:  [.61,.272,.940,.072,.063,-.143, .284, .048],
    tecnica5:[.66,.327,.941,.500,.067,-.159,-.264,-.037],
    perna4:  [.56,.561,.965,.459,.129,-.230, .275, .062],
    encaixe1:[.65,.287,.875,.123,.069,-.110, .290, .048],
    tecnica2:[.61,.447,.858,.115,.127,-.105, .341, .047],
    encaixe2:[.59,.413,.938,.197,.107,-.172, .321, .068],
    cinema3: [.58,.433,.950,.296,.094,-.235, .231, .054],
    cinema4: [.52,.569,.773,.483,.146,-.083, .258, .042],
    cinema5: [.58,.552,.943,.858,.100,-.096,-.324,-.056],
    encaixe3:[.58,.450,.801,.365,.100,-.083, .243, .032]
   }
 };
 const clamp=x=>Math.min(1,Math.max(0,x));
 function ease(x){x=clamp(x);return x*x*(3-2*x)}
 // A dobra do Pixi é contínua no shader. Em Canvas a mesma faixa livre
 // é dividida em colunas e volta progressivamente à posição do recorte.
 function faixa(c,im,b,L,alto,ponta,meio){
   const [,,sw,sh,x,y,w,h]=b,span=w*L;
   const draw=c.drawImage.eclipseFold?
     c.drawImage.eclipseFold(c,im,b,false,L,0,alto,ponta/span,2*meio/span,true):c.drawImage;
   if(!draw)return;
   if(Math.max(Math.abs(ponta),Math.abs(meio))<.04){draw.call(c,im,...b);return}
   const n=Math.max(12,Math.ceil(span/1.75)),fim=alto+.128;
   draw.call(c,im,sw*L,0,sw*(1-L),sh,x+span,y,w-span,h);
   draw.call(c,im,0,sh*fim,sw*L,sh*(1-fim),x,y+fim*h,span,h*(1-fim));
   for(let i=0;i<n;i++){
     const a=(i+.5)/n,u=i*L/n,d=L/n;
     const dy=a<.5?ponta+(meio-ponta)*2*a:meio*(2-2*a);
     const end=fim-.067*ease((a-.3)/.65);
     let v=0,offset=dy;
     for(let j=0;j<=5;j++){
       const q=j===5?fim:alto-.045+(end-alto+.045)*j/4;
       const to=dy*(1-ease(j/4));
       if(q>v)draw.call(c,im,u*sw,v*sh,d*sw,(q-v)*sh,x+u*w,y+v*h+offset,d*w,(q-v)*h+to-offset);
       v=q;offset=to;
     }
   }
 }
 // Integrar a cor da própria luva ou bota na direção do golpe. Faixas
 // afiladas de comprimentos diferentes preservam as linhas da arte.
 function desenhar(ctx,src,perfil,forte){
   // O chute diagonal da Nyra termina abaixo da janela de medição comum.
   if(src.key==='q47'&&src.uv?.[1]===.58)perfil=[.595,.68,.96,.95,.106,-.129,-.304,-.047];
   const [x0,y0,x1,y1,raio,tx,ty,curva]=perfil;
   const {im,w,h}=src;
   ctx.canvas.width=w;ctx.canvas.height=h;ctx.drawImage(im,0,0);
   const ax=x0*w,ay=y0*h,bx=x1*w,by=y1*h,dx=bx-ax,dy=by-ay;
   const reto=Math.abs(ty)<.105;
   // Abrir o arco nos diretos, onde o borrão reto cai sobre o próprio braço.
   const escala=forte?(reto?1.64:1.49):1;
   const altura=forte&&reto&&y1<.51&&y0<.51? Math.max(src.key==='q12'?.178:.139,ty):ty;
   const r=raio*h,l2=dx*dx+dy*dy,X=tx*w*escala,Y=altura*h*escala,L=Math.hypot(X,Y),nx=-Y/L,ny=X/L;
   const extra=r*(forte?1.9:1.35)+Math.abs(curva)*h;
   const left=Math.max(0,Math.floor(Math.min(ax,bx)+Math.min(0,X)-extra));
   const top=Math.max(0,Math.floor(Math.min(ay,by)+Math.min(0,Y)-extra));
   const W=Math.min(w,Math.ceil(Math.max(ax,bx)+Math.max(0,X)+extra))-left;
   const H=Math.min(h,Math.ceil(Math.max(ay,by)+Math.max(0,Y)+extra))-top;
   const frame=ctx.getImageData(left,top,W,H),out=frame.data,base=out.slice();
   const mask=new Float32Array(W*H);
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
     const px=x+left-ax,py=y+top-ay,t=(px*dx+py*dy)/l2;
     if(t<=0||!base[i*4+3])continue;
     const u=Math.min(1,t),a=px-dx*u,b=py-dy*u;
     mask[i]=ease(t/.43)*ease((1-(a*a+b*b)/(r*r))/.38);
   }
   const samples=forte?36:24;
   // Quantizar apenas o seno do arco durante a preparação do atlas.
   // A posição da amostra continua em ponto flutuante até ler o texel.
   const arco=new Float32Array(1200);
   for(let k=0;k<arco.length;k++)arco[k]=Math.sin(Math.PI*k/1024)*(forte?(reto?.50:.43):.34);
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
     const p=i*4,body=base[p+3]/255,m=mask[i];
     if(body>.97&&!m)continue;
     const across=(x+left-bx)*nx+(y+top-by)*ny;
     const lane=across/Math.max(2,h*(forte?.011:.008));
     const section=Math.floor(lane),fine=lane-section;
     const factor=forte?.69+.215*Math.sin(section*23.13)+.135*Math.cos(section*9.03)+.12*fine:.59+.26*Math.sin(section*23.13)+.13*Math.cos(section*9.03)+.09*fine;
     let R=0,G=0,B=0,A=0,peak=0;
     for(let k=1;k<=samples;k++){
       const t=k/samples*factor;
       const bend=curva*h*4*t*(1-t)+across*arco[Math.round(t*1024)];
       const sx=Math.round(x-X*t-nx*bend),sy=Math.round(y-Y*t-ny*bend);
       if(sx<0||sy<0||sx>=W||sy>=H)continue;
       const j=sy*W+sx,q=j*4;
       const a=mask[j]*base[q+3]/255*(1-t*(forte?.65:.88));
       if(!a)continue;
       peak=Math.max(peak,a);A+=a;
       R+=base[q]*a;G+=base[q+1]*a;B+=base[q+2]*a;
     }
     if(A<.015)continue;
     // No membro, borrar apenas o gesto. Na transparência puxar as
     // pinceladas, respeitando todo o resto da silhueta original.
     const trail=forte?Math.min(.99,peak*.88+A*.124)*ease(A):Math.min(.94,peak*.55+A*.079)*ease(A*.7);
     const added=(1-body)*trail,alpha=body+added;
     // Manter o desenho da ponta e reforçar a tinta nas bordas das mechas.
     const proj=((x+left-ax)*dx+(y+top-ay)*dy)/l2;
     const ponta=ease((proj-.68)/.28);
     const mix=(added+body*m*(forte?.67-.57*ponta:.67-.37*ponta)*ease(A*.29))/alpha;
     const ganho=forte?1.12+.19*(1-body):1+.25*(1-body)+.12*body;
     const contraste=(1-ganho)*105+(forte?(1-body)*(24+17*Math.sin(section*7.3)):0);
     R=R*ganho+A*contraste;G=G*ganho+A*contraste;B=B*ganho+A*contraste;
     out[p]=base[p]*(1-mix)+mix*R/A;
     out[p+1]=base[p+1]*(1-mix)+mix*G/A;
     out[p+2]=base[p+2]*(1-mix)+mix*B/A;
     out[p+3]=255*alpha;
   }
   ctx.putImageData(frame,left,top);
 }
 let roteiroPronto;
 const roteiros=new Promise(ok=>{roteiroPronto=ok});
 async function preparar(books,rasters){
   // A decodificação das pranchas pode terminar antes da leitura das fichas.
   await roteiros;
   const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   for(const id of [0,3]){
     const {fisicas,outras}=C.destinos(id);
     for(const [key,perfil] of Object.entries(perfis[id])){
       const src=books[id][key];
       if(!src)throw Error('Falta a célula '+id+'/'+key);
       async function criar(forte){
         desenhar(ctx,src,perfil,forte||id===0&&key==='cinema3');
         const im=await createImageBitmap(ctx.canvas);
         rasters.add(im);
         return {...src,im};
       }
       const normal=fisicas.has(key);
       atlas[id][key]=await criar(normal&&!outras.has(key));
       if(normal)comuns[id][key]=outras.has(key)?await criar(true):atlas[id][key];
     }
   }
   ctx.canvas.width=ctx.canvas.height=1;
 }
 function obter(id,key,fisico=false){
   return (fisico||V.prefs.effects)&&!V.movimentoReduzido()?(fisico?comuns:atlas)[id]?.[key]?.im:null;
 }
 function quadro(f,o,choice){
   const m=f.move;
   if(f.state!=='attack'||!m||f.grip||m.id==='grab'||m.id==='throw')return;
   const falta=m.startup-f.t;
   // Dois passos consecutivos evitam perder a célula ao consumir dois
   // ticks por desenho. Nunca carregar a tinta para o contato ou a pausa.
   if(falta<1||falta>2||falta===2&&!C.somenteMembro(f)&&!(f.id===0&&m.id==='super'))return;
   if(falta===2){
     // Repetir a origem exata do quadro de velocidade. Um avanço distinto
     // aqui faria a luva recuar entre os dois desenhos do direto.
     choice=C.ataque16({...f,t:m.startup-1},o,choice);
   }
   // Antecipar somente o desenho. Relógio, colisão, emissão e pausa de
   // contato continuam a ler o estado real da simulação.
   const antecipado={...f,t:m.startup,phase:'active'};
   const pose=C.ataque16(antecipado,o,null);
   if(!pose)return;
   const key=pose[0],im=obter(f.id,key,C.somenteMembro(f));
   if(!im)return;
   const caixa=C.enquadrar(f,o,key===choice[0]?choice:[key]);
   if(key!==choice[0])caixa.x+=(choice[1]?.passo16||0)-Math.min(13,caixa.w*.04);
   return {...caixa,im};
 }
 C.Velocidade={desenhar,atlas,comuns,roteiroPronto,preparar,obter,quadro,faixa};
})();
