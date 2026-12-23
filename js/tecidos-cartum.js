// Tecidos da edição Cartum. As pranchas de cada peça são montadas com os
// próprios contornos das poses. A composição continua sendo um único sprite
// no renderizador de luz. Nenhuma transformação é aplicada ao tronco.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,{min,max,sin,round,abs}=Math;
 const limitar=(x,a,b)=>min(b,max(a,x));
 // massa, amplitude máxima em fração da altura, período e fase do vento
 const tecido={
   bandana:[.83,.071,72,0],cintura:[1.18,.053,91,1.63],
   fita:[.63,.076,54,1.1],laco:[.76,.067,67,3.9],
   cauda:[1.31,.049,97,1.4],casaca:[1.73,.043,115,2.7],
   manto:[1.84,.056,108,.42],mechas:[1.05,.053,86,2.75],
   cabelo:[.72,.016,61,1.9]
 };
 const nomes=[['bandana','cintura'],['cauda','casaca'],[],['fita','laco'],['mechas','manto'],[]];
 // O deslocamento é medido no chão da arena, já corrigido pela direção do lutador.
 // Cada ponta tem um oscilador amortecido por eixo e uma fila de oito amostras.
 // A barra do manto sente uma mudança de velocidade depois da parte presa à cintura.
 const TAU=2*Math.PI;
 let selo=0;
 const mix=(a,b,t)=>a+(b-a)*t;
 const simular=V.Tecidos.step;
 function criarPeca(k,id,side){
  const manto=k==='manto',mecha=k==='mechas',leve=id===3,baixo=k===nomes[id][1];
  const fase=tecido[k][3]+id*.44+side*.95;
  return {fase,x:0,y:0,v:0,w:0,vel:0,ang:0,meio:0,quadro:0,dobra:0,
    manto,mecha,baixo,onda:manto?.72:mecha?.48:1,
    k:manto?.20:mecha?.29:leve?.42:baixo?.33:.37,
    amort:manto?.50:mecha?.58:.426,
    atraso:manto?7:mecha?4:5,linha:new Float32Array(16),leitura:new Float32Array(16),indice:0,
    pulso:0,respiro:0,relogio:0,vento:fase};
 }
 function avanco(r,dx,dy,ax,ay,ciclo,t){
   const k=r.k,z=r.amort;
   // O impulso de frenagem faz a ponta ultrapassar a base e voltar em arco.
   r.v+=k*(ax*(ax<0?1.39:.78)+ay*.15);
   r.w+=k*(ay*1.01-ax*(ax<0?1.05:.54));
   const alvo=dx*.87+abs(dy)*.20,queda=dy*.74-dx*.52;
   for(let j=0;j<3;j++){
    r.v+=(k*k*(alvo-r.x)-2*z*k*r.v)/3;r.x+=r.v/3;
    r.w+=(k*k*(queda-r.y)-2*z*k*r.w)/3;r.y+=r.w/3;
   }
   const i=r.indice=((r.indice+2)&15);
   r.linha[i]=limitar(r.x,-1.40,1.40);
   r.linha[i+1]=limitar(r.y,-1.36,1.36);
   r.fase+=TAU/60*(r.manto?.65:r.k>.4?1.42:1.14);
   if(!t){
    r.leitura.set(r.linha);r.base=i;
    r.vento=r.fase;r.respiro=sin(TAU*(ciclo-(r.baixo?2:1)/8)-Math.PI/2);
    r.quadro=round(r.linha[i]*12);r.dobra=round(r.linha[i+1]*10);
   }
 }
 V.Tecidos.step=function(arena,fight){
  simular(arena,fight);
  if(!V.Tecidos.enabled||!V.prefs.effects||V.movimentoReduzido()||fight.stop||fight.superFreeze||fight.inspector?.hold)return;
  for(let side=0;side<2;side++){
   const f=fight.active(side),s=arena.tecidos?.[side];if(!s||s.tick24===arena.tick)continue;
   s.tick24=arena.tick;
   const init=!s.pecas||s.actor!==f;
   if(init){
    s.pecas={};s.actor=f;s.lado=f.dir;s.px=f.x;s.py=f.y;s.dx=0;s.dy=0;s.passos=0;
    s.itens=[...nomes[f.id],'cabelo'];
    for(const k of s.itens)s.pecas[k]=criarPeca(k,f.id,side);
   }
   if(s.lado!==f.dir){
    s.dx=-s.dx;s.lado=f.dir;
    for(const k of s.itens){
     const r=s.pecas[k];r.v*=-.3;r.x*=-.3;r.vel=r.vel*.28-r.ang*.38;
     for(let i=0;i<16;i+=2)r.linha[i]*=-.3;
    }
   }
   const dx=limitar((f.x-s.px)*f.dir,-20,20),dy=limitar(f.y-s.py,-25,25);
   const ax=dx-s.dx,ay=dy-s.dy;
   s.px=f.x;s.py=f.y;s.dx=dx;s.dy=dy;
   const t=s.passos++,ciclo=((fight.frame??t)+side*18.6)/(f.id===3?76:88);
   for(const k of s.itens){
    const r=s.pecas[k];
    if(k!=='cabelo'){
     avanco(r,dx/15,dy/20,ax/15,ay/20,ciclo,t&1);
     if(!(t&1)){r.relogio=t;r.selo=++selo}
    }else{
     const [massa,,periodo]=tecido[k];
     r.fase+=(TAU/periodo)*(1+min(.65,abs(dx)*.06));
     const alvo=limitar(.31*sin(r.fase)+.092*sin(r.fase*2.14)+dy*.061-dx*.036,-.9,.9);
     r.meio+=(alvo*.49-r.meio)*(.36/massa);
     r.vel=(r.vel+(alvo-r.ang)*.128/massa+limitar(ay*.031-ax*.021,-.38,.38)/massa)*.795;
     r.ang=limitar(r.ang+r.vel,-1,1);
     if(!(t&1)){r.quadro=round(r.ang*12);r.dobra=round(r.meio*10)}
    }
   }
  }
 };
 const origens=new WeakMap(),capas=new WeakMap(),folhas={},lru=new Map(),prontas=new Map();
 const surface=(w,h)=>{const c=new OffscreenCanvas(w,h);return c.getContext('2d',{alpha:true,willReadFrequently:true})};
 // Cada acessório tem uma folha independente e um retângulo por pose.
 // As bordas transparentes pertencem à célula, nunca à célula vizinha.
 function guardar(id,nome,key,im){
  const grupo=folhas[id]??={},paginas=grupo[nome]??=[];
  let pg=paginas.at(-1);
  if(pg&&pg.x+im.width+2>pg.ctx.canvas.width){pg.x=1;pg.y+=pg.linha+2;pg.linha=0}
  if(!pg||pg.y+im.height+2>pg.ctx.canvas.height){
   pg={ctx:surface(1024,1024),x:1,y:1,linha:0,cels:{}};paginas.push(pg);
  }
  const box=pg.cels[key]=[pg.x,pg.y,im.width,im.height];
  pg.ctx.putImageData(im,pg.x,pg.y);pg.x+=im.width+2;pg.linha=max(pg.linha,im.height);
  return {nome,sheet:pg.ctx.canvas,box};
 }
 // Só aceitar ilhas que terminem na linha de fixação. Um pixel do corpo
 // fora da máscara fica intacto, inclusive entre duas pontas do mesmo laço.
 function ilhas(d,w,h,id,limite){
  const W=round(w*limite),seen=new Uint8Array(W*h),fila=new Int32Array(W*h),partes=[];
  for(let j=0;j<seen.length;j++){
   const start=(Math.floor(j/W)*w+j%W)*4;
   if(seen[j]||d[start+3]<22)continue;
   let n=1,x0=W,y0=h,x1=0,y1=0,tinta=0,sy=0;
   fila[0]=j;seen[j]=1;
   for(let a=0;a<n;a++){
    const u=fila[a],x=u%W,y=Math.floor(u/W),i=4*(y*w+x),R=d[i],G=d[i+1],B=d[i+2];
    x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y);sy+=y;
    if(id===0?R>65&&R>G*1.85&&R>B*1.27:
       id===3?R>72&&G>60&&B<G*.58&&G>R*.63:
       id===1?B>126&&B>=R*.95&&G>85:B>68&&B>G*1.2&&B>R*.9)tinta++;
    for(let a=u-W;a<=u+W;a+=W)for(let z=a-1;z<=a+1;z++){
     if(z<0||z>=seen.length||seen[z]||abs(z%W-x)>1||d[(Math.floor(z/W)*w+z%W)*4+3]<22)continue;
     seen[z]=1;fila[n++]=z;
    }
   }
   const center=sy/n/h;
   if(x1<W-2||x0>W*.71||n<w*h*.0015||y1/h>.875||center>.747||tinta/n<(id===4?.245:.31))continue;
   const upper=center<[.397,.525,0,.45,.363][id];
   if(id===4&&!upper&&y1/h>.849||id===1&&upper&&y1/h>.7)continue;
   const nome=nomes[id][upper?0:1];
   if(!nome)continue;
   partes.push({nome,x0,y0,x1,y1,xy:fila.slice(0,n).map(k=>Math.floor(k/W)*w+k%W)});
  }
  return partes;
 }
 const scratch=surface(1,1);
 // Sael abaixa a capa junto à bota. Nos desenhos em que as
 // silhuetas se tocam, isolar só a parte livre antes da linha de apoio.
 // Último par de cada linha = limite da mecha e altura do vão.
 const franjas={q2:[.143,.424,.858,.175,.427],q3:[.122,.458,.913,.173,.46],
   q6:[.139,.418,.861,.165,.414],q7:[.064,.539,1,.19,.48],
   q8:[.062,.48,1,.165,.46],q9:[.107,.427,.837,.151,.397],q10:[.093,.409,.819,.151,.404]};
 function bordaSael(d,w,h,[x,top,bottom,m,gap]){
  const cortar=(nome,u,a,b)=>{
   const x1=Math.floor(w*u),y0=Math.floor(h*a),y1=Math.min(h-1,Math.floor(h*b)),xy=[];
   for(let y=y0;y<=y1;y++)for(let x=0;x<=x1;x++){
    const k=y*w+x;if(d[k*4+3])xy.push(k);
   }
   return {nome,x0:0,y0,x1,y1,xy};
  };
  return [cortar('manto',x,top,bottom),cortar('mechas',m,0,Math.min(gap,top)-.002)];
 }
 // Guias dos desenhos inspecionados no ensaio. Limitar a extração ao
 // filete dourado para que o tecido passe por cima da coxa sem levar a bota.
 const recorte={
  q80:[.315,.815,.409],q81:[.316,.82,.389],q82:[.353,.795,.355],q83:[.31,.693,.291],q84:[.35,.648,.292],
  q85:[.36,.62,.295],q86:[.355,.64,.25],q96:[.338,.903,.46],q97:[.33,.879,.404],q98:[.33,.782,.33],
  q99:[.32,.786,.397],q100:[.356,.987,.482],q101:[.325,.865,.394],q102:[.35,.76,.354],q103:[.35,.833,.423],
  q104:[.321,.862,.435],q105:[.315,.85,.363],q106:[.33,.84,.363],q107:[.33,.82,.392]
 };
 const barras={
   q106:[[0,235],[10,233],[34,201],[55,189],[89,170]],q107:[[0,241],[12,239],[38,207],[84,183]],q102:[[0,227],[24,227],[46,198],[95,178]],
   q83:[[0,191],[29,191],[56,180],[92,165]],q84:[[0,182],[67,181],[90,163],[112,156]],q85:[[0,183],[31,172],[55,156],[105,148]],
   q86:[[0,153],[15,153],[42,143],[74,134],[105,129]],q100:[[0,232],[50,232],[61,209],[94,157]],q104:[[0,230],[37,230],[52,204],[91,182]],
   q96:[[0,201],[13,196],[35,178],[92,151]],q97:[[0,231],[14,231],[38,207],[83,171]]
 };
 function mantoSael(d,w,h,key,forro){
   const [lim,base,div]=recorte[key]||[.33,.82,.385];
   const L=round(lim*w),corte=round(w*.245),topo=round(div*h),fundo=min(h-1,round(base*h));
   const guia=barras[key],barra=[],mechas=[];
   let ant=fundo,limite=fundo;
   for(let x=0;x<L;x++){
    let y=fundo;
    if(guia){
     let a=1;while(a<guia.length-1&&guia[a][0]<x)a++;
     const [x1,y1]=guia[a-1],[x2,y2]=guia[a];
     y=min(h-1,round(mix(y1,y2,(x-x1)/(x2-x1))));
    }else if(x>=w*.065){
     while(y>topo){
      const k=(y*w+x)*4,R=d[k],G=d[k+1],B=d[k+2];
      if(d[k+3]>125&&R>133&&G>80&&R>G*1.09&&G>B*1.065&&y>topo+h*.04)break;
      y--;
     }
     y=y<=topo||y>ant+h*.018?ant:limitar(y+round(h*.008),ant-4,ant+1);
    }
    ant=y;limite=max(limite,y);
    for(let j=0;j<=y;j++){
     const i=j*w+x;if(!d[i*4+3])continue;
     if(j>=topo)barra.push(i);else if(x<corte)mechas.push(i);
    }
    if(y+3<h&&d[4*((y+1)*w+x)+3]>128&&d[4*(y*w+x)+3]>128){
     for(let j=max(topo,y-round(h*.077));j<=y;j++)if(d[(j*w+x)*4+3]>160)forro.push(j*w+x);
    }
   }
   return [{nome:'manto',x0:0,y0:topo,x1:L-1,y1:limite,xy:barra},
     {nome:'mechas',x0:0,y0:0,x1:corte-1,y1:topo-1,xy:mechas}];
 }
function pendant(r,id,data,w,h){
 if(id!==0&&id!==3&&id!==4)return null;
 if(!(r.key.startsWith('folego')||id===4&&/^q(6[0-3]|18[4-7])$/.test(r.key)))return null;
 let [x,y,end,bot]=id===0?[222,310,362,513]:id===3?[255,309,334,505]:[round(.419*w),round(.497*h),round(.62*w),round(.737*h)];
 let W=end-x,H=bot-y,layer=surface(W,H),img=layer.createImageData(W,H),d=img.data,mask=new Uint8Array(W*H);
 for(let b=-4;b<H;b++)for(let a=3;a<W-3;a++){
  let j=4*((b+y)*w+a+x),R=data[j],G=data[j+1],B=data[j+2];
  if(data[j+3]<156)continue;
  let ok=id===0?R>88&&R>2.15*G&&R>1.68*B:id===3?R>58&&G>50&&G>R*.68&&G>B*1.85:R>91&&R>G&&G>41&&G>B*1.32;
  if(!ok||id===0&&y+b>462+Number(r.key.at(-1))*2||id===3&&y+b>477)continue;
  let radius=id===4?2:4;
  for(let i=-radius;i<=radius;i++)for(let u=-radius;u<=radius;u++){
    if((i*i+u*u)<=(radius+.34)**2&&b+i>=0&&b+i<H)mask[(b+i)*W+a+u]=1;
  }
 }
 let height=0;
 const delta=([0,1,4,8,8,13,17,22][+r.key.at(-1)]||0);
 const crotch=a=>id===4?h:id===3?396+max(0,(290-a)*1.33,(a-300)*.60):404+max(0,(287-a+delta*.42)*1.15,(a-316)*.48)+delta*.55;
 for(let b=0;b<H;b++){
   let l=W,m=-1;
   for(let a=0;a<W;a++)if(mask[b*W+a]){l=min(l,a);m=max(m,a)}
   if(l===W)continue;
   height=b+1;

   for(let a=l;a<=m;a++){
    let z=b*W+a;if(!mask[z]||id===0&&a+x<259&&b+y>442+delta||id===3&&(a+x<277||a+x>319))continue;
    let k=4*((y+b)*w+a+x);
    for(let p=0;p<4;p++)d[z*4+p]=data[k+p];
    if(data[k+3]&&y+b<=crotch(a+x)){
     data[k]=id===3?82:34;data[k+1]=id===3?54:17;data[k+2]=id===3?75:43;
     if(y+b>crotch(a+x)-4){data[k]=16;data[k+1]=8;data[k+2]=25}
    }else if(id===4||id===0&&a+x>257||id===3&&a+x>286)data[k+3]=0
   }
 }
 if(id!==4)for(let b=0;b<H;b++)for(let a=0;a<W;a++){
   const X=a+x,Y=y+b,k=4*(Y*w+X);
   if(Y<=crotch(X)&&!(id===0&&Y>444+delta&&X>=262+.12*delta))continue;
   if(id===0&&X>261+.12*delta&&X<348&&Y<491||id===3&&X>=275&&X<=319&&Y<486)data[k+3]=0;
 }
 layer.putImageData(img,0,0);
 let sh=surface(W,H);sh.drawImage(layer.canvas,0,0);sh.globalCompositeOperation='source-in';sh.fillStyle='#0a0329a0';sh.fillRect(0,0,W,H);
 return {x,y,w:W,h:H,height,im:layer.canvas,shadow:sh.canvas}
}
 function pendulo(ctx,l,r,id,pad){
   const i=(r.base+10)&15;
   const ang=(id===4?.044:id===3?.083:.057)*(sin(r.vento*.87+.4)+.6*r.respiro-1.9*r.leitura[i]+.5*r.leitura[i+1]);
   ctx.save();ctx.translate(pad+l.x,pad+l.y);ctx.transform(1,0,-ang,1,0,0);
   ctx.globalCompositeOperation='source-atop';ctx.drawImage(l.shadow,3,5);
   ctx.globalCompositeOperation='source-over';ctx.drawImage(l.im,0,0);ctx.restore()
 }
 function extrair(id,r){
  const {im,w,h,key}=r;
  if(capas.has(im))return;
  scratch.canvas.width=w;scratch.canvas.height=h;scratch.drawImage(im,0,0);
  const corpo=scratch.getImageData(0,0,w,h),d=corpo.data;
  let partes=[];const forro=[];
  if(id===4&&(recorte[key]||/^q(6[0-3]|18[4-7])$/.test(key)))partes=mantoSael(d,w,h,key,forro);
  else if(id===4&&franjas[key])partes=bordaSael(d,w,h,franjas[key]);
  else if(nomes[id].length){
   const maximo=[.34,.287,0,.302,.305][id];
   for(let x=maximo;x>.091;x-=.035){
    const q=ilhas(d,w,h,id,x);
    if(new Set(q.map(p=>p.nome)).size>new Set(partes.map(p=>p.nome)).size)partes=q;
    if(new Set(partes.map(p=>p.nome)).size===2)break;
   }
  }
  const lista=[];
  const salvar=(nome,x0,y0,x1,y1,coords,cabelo)=>{
   const W=x1-x0+1,H=y1-y0+1;
   if(!coords.length||W<4||H<4)return;
   const camada=new ImageData(W,H);
   for(const k of coords){
    const j=((Math.floor(k/w)-y0)*W+k%w-x0)*4;
    for(let t=0;t<4;t++)camada.data[j+t]=d[k*4+t];
    d[k*4+3]=0;
   }
   const pos=guardar(id,nome,key+'-'+lista.length,camada);
    if(!cabelo){
     // Os três níveis de luz ficam na mesma coleção de pranchas. A cada
     // passo desenhar somente a tira do tom que corresponde ao lado da dobra.
     const data=camada.data,brilho=new ImageData(W,H),claro=brilho.data;
     for(let y=0;y<H;y++){
       const faixa=y/H,up=1+.127*(1-faixa),down=.77+.13*(1-faixa);
       for(let x=0;x<W;x++){
         const i=(y*W+x)*4;if(!data[i+3])continue;
         claro[i]=data[i]*up+3;claro[i+1]=data[i+1]*up+3;
         claro[i+2]=data[i+2]*up;claro[i+3]=data[i+3];
         data[i]*=down;data[i+1]*=down;data[i+2]=data[i+2]*down+6;
       }
     }
     const nomeCel=id+'/'+key+'-'+lista.length;
     pos.escuro=guardar(8,'tons',nomeCel+'e',camada);
     pos.brilho=guardar(8,'tons',nomeCel+'b',brilho)
    }
   lista.push({...pos,x0,y0,cabelo});
  };
  for(const p of partes)salvar(p.nome,p.x0,p.y0,p.x1,p.y1,p.xy,false);
  for(let k of forro){d[k*4]=33;d[k*4+1]=16;d[k*4+2]=45;d[k*4+3]=255}
  const tie=pendant(r,id,d,w,h);
  // Mechas curtas e coques. Somente a coroa acima da linha da testa.
  const topo=round(h*[.071,.053,.055,.102,.06,.109][id]),q=[];
  let ini=w,fim=0;
  for(let y=0;y<topo;y++)for(let x=0;x<w;x++){
   const i=y*w+x,j=i*4;if(!d[j+3])continue;
   if(id===0&&x<w*.33||id===3&&x>w*.71)continue;
   q.push(i);ini=min(ini,x);fim=max(fim,x);
  }
  if(q.length>80&&cabeca(id,key))salvar('cabelo',ini,0,fim,topo-1,q,true);
  if(!lista.length){capas.set(im,null);return}
  scratch.putImageData(corpo,0,0);
  const fundo=scratch.canvas.transferToImageBitmap();
  capas.set(im,{id,key,fundo,lista,w,h,tie});
 }
 const cabeca=(id,k)=>/^m(?:[0-9]|1[01])$/.test(k)|| (id===0||id===3?
  /^(base|folego|passo|andar|arco|salto|voo|baixo|bloco|pausa|pique|chegada|gesto|ligar[01]|ataque0)/.test(k):
  /^q([0-9]|1[01]|2[45]|3[6-9]|4[0-5]|5[6-9]|6[0-9]|[789]\d|10\d|11[01]|14[4-7]|15[45]|17[6-9]|18[0-7])$/.test(k));
 async function iniciar(id){
  if(!nomes[id])return;
  if(prontas.has(id))return prontas.get(id);
  const task=(async()=>{
   await C.ready;let inicio=performance.now();
   for(const [key,r] of Object.entries(C.books[id]||{})){
    if(!cabeca(id,key)&&!(nomes[id].length&&(id===0||id===3?/^(ataque|direto|golpe|perna|encaixe|tecnica|arranque|canal|cinema|agarrar)/.test(key):/^q(1[2-9]|2[0-3]|3[2-5]|4[6-9]|5[0-5]|11[2-9]|1[23]\d|14[0-3]|15[6-9]|1[67]\d)$/.test(key))))continue;
    extrair(id,r);
    if(performance.now()-inicio>8){await new Promise(ok=>setTimeout(ok,0));inicio=performance.now()}
   }
  })();
  prontas.set(id,task);return task;
 }
 const warm=C.warm;
 C.warm=async(ids,continua)=>{
  const all=new Set([...(V.game?.picks?.flat()||[]),...ids]);
  await Promise.all([...all].map(iniciar));
  if(continua())await warm(ids,continua);
 };
 // Composição nativa por tiras. Nunca interpolar rosto, tronco ou pernas.
 // A tira parte da raiz e usa um deslocamento monotônico na horizontal.
 // Trechos consecutivos com a mesma altura se tornam uma só chamada ao Canvas.
 const recentes=new Map();
 function lembrar(chave,r){
   lru.set(chave,r);
   if(lru.size>28)lru.delete(lru.keys().next().value);
   return r;
 }
 function montarPonta(ctx,parte,r,h,pad,ordem){
   const {sheet,box:[X,Y,L,H],x0,y0}=parte;
   const s=r.leitura,i=r.base;
   const leve=r.k>.40,qs=r.manto?3.1:r.mecha?4.1:leve?7.9:6.7;
   const M=h*limitar(L/(h*(r.manto?.29:.25)),.32,1.2);
   const b=round(M*.13)+2,origemX=pad+x0+L,origemY=pad+y0;
   let x=0,y=0,ultimo=0,fim=0,valor=0;
   for(let a=0;a<=L;a++){
    const u=a/L,q=u*u*(2-u);
    const lag=r.atraso*q,m=lag|0,base=(i-2*m)&15,antes=(base+14)&15;
    const dx=mix(s[base],s[antes],lag-m),dy=mix(s[base+1],s[antes+1],lag-m);
    const fase=r.vento-u*qs+ordem*.46+sin(r.relogio*.047+u)*.34;
    const onda=sin(fase),brisa=sin(fase*.52+r.relogio*.037);
    const drift=sin(r.vento*.63-1.62*u+ordem*.31);
    const flutter=r.onda*((.022+.012*min(1,abs(dx)+abs(dy)*.56))*onda*(.3+.7*u)+.009*brisa);
    const offY=round(limitar(M*(q*((r.manto?.058:r.mecha?.039:.068)*dy+
       (r.manto?.021:.014)*r.respiro+r.onda*.019*drift)+u*flutter*1.15),-min(b,pad+y0-2),min(b,pad+h-y0-H-2)));
    const reach=limitar((r.manto?.168:r.mecha?.13:.208)*dx+.044*r.onda*onda+.033*drift-.042*abs(dy),-.29,.34);
    const dest=min(L+x0+pad-2,limitar(round(a+L*q*reach),fim,fim+2));
    const luz=sin(fase+1)+.36*dy;
    const tom=u<.12?0:luz<-.55?1:luz>.62?2:0;
    if(a&&(offY!==y||a===L||tom!==valor||a-ultimo===8)){
     if(dest>x){
      const {sheet,box}=valor===1?parte.escuro:valor===2?parte.brilho:parte;
      ctx.drawImage(sheet,box[0]+L-a,box[1],a-ultimo,H,origemX-dest,origemY+y,dest-x,H);
     }
     x=dest;ultimo=a;
    }
    fim=dest;y=offY;valor=tom;
   }
 }
 function chaveTecido(layer,estado){
  return layer.id+'/'+layer.key+'/'+layer.lista.map(p=>{
    const r=estado[p.nome];return p.cabelo?r.quadro+','+r.dobra:r.selo;
  }).join('/');
 }
 // O mesmo desenho serve para o bitmap convencional e a textura reutilizável.
 function pintar(ctx,layer,estado,pad){
  const {h,lista,fundo}=layer;
  ctx.drawImage(fundo,pad,pad);
  for(let p=0;p<lista.length;p++){
   const parte=lista[p],{sheet,box:[X,Y,L,H],x0,y0,nome,cabelo}=parte,r=estado[nome];
   if(!cabelo){montarPonta(ctx,parte,r,h,pad,p);continue}
   const amp=tecido[nome][1]*h*min(1,H/(h*.065));
   let begin=0,last;
   for(let j=0;j<=H;j++){
    const u=1-j/H,delta=round(amp*(r.quadro/12*u*u+r.dobra/10*2*u*(1-u)));
    if(j&&(last!==delta||j===H)){
      ctx.drawImage(sheet,X,Y+begin,L,j-begin,pad+x0+last,pad+y0+begin,L,j-begin);
      begin=j;
    }
    last=delta;
   }
  }
  if(layer.tie)pendulo(ctx,layer.tie,estado[nomes[layer.id][1]],layer.id,pad);
 }
 function vestir(layer,estado){
  const {w,h}=layer,pad=round(h*.10),chave=chaveTecido(layer,estado);
  if(lru.has(chave)){const r=lru.get(chave);lru.delete(chave);lru.set(chave,r);return r}
  const anterior=recentes.get(chave)?.deref();
  if(anterior?.width&&V.Eclipse?.skin?.cache?.has(anterior))return lembrar(chave,{im:anterior,pad});
  const ctx=surface(w+pad*2,h+pad*2);ctx.imageSmoothingEnabled=false;
  pintar(ctx,layer,estado,pad);
  const im=ctx.canvas.transferToImageBitmap();
  C.registrar(im);
  if(typeof WeakRef==='function'){
    recentes.delete(chave);recentes.set(chave,new WeakRef(im));
    if(recentes.size>256)recentes.delete(recentes.keys().next().value);
  }
  return lembrar(chave,{im,pad});
 }
 function celula(f,im,smear){
  if(f.endeavor)return false;
  if(smear||!V.Tecidos.enabled||!V.prefs.effects||V.movimentoReduzido())return false;
  const s=V.game?.arena?.tecidos?.[f.side],layer=capas.get(im);
  if(!s?.pecas||s.id!==f.id||!layer||f.move&&(!V.prefs.cel||f.t===f.move.startup-3))return false;
  const v=vestir(layer,s.pecas);
  origens.set(v.im,im);
  return v;
 }
 function draw(c,f,im,b,key,smear){
  if(smear){c.drawImage(im,...b);return true}
  const v=celula(f,im,smear);if(!v)return false;
  const [,,sw,sh,x,y,w,h]=b,px=v.pad*w/sw,py=v.pad*h/sh;
  c.drawImage(v.im,0,0,v.im.width,v.im.height,x-px,y-py,w+2*px,h+2*py);
  return true;
 }
 C.tecido23={origem:im=>origens.get(im)??C.Passada28?.original(im)??im,celula,draw,capas,folhas,iniciar,vestir,pintar,chaveTecido};
})();
