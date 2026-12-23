// Os quadros abaixo são somente apresentação. Todas as decisões de
// combate e os relógios de pose continuam sendo os da simulação do FightZero.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,rasters=new WeakSet(),books=[{},null,null,{}];
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 C.registrar=im=>rasters.add(im);
 C.folha30=async function(url){
   if(typeof Uint8Array.fromBase64==='function'&&url.startsWith('data:image/')){
     const bin=Uint8Array.fromBase64(url.slice(url.indexOf(',')+1));
     return createImageBitmap(new Blob([bin],{type:url.slice(5,url.indexOf(';'))}));
   }
   const im=new Image();im.src=url;await im.decode();return im;
 };
 C.usa=row=>C.on&&row.simple&&row.count===1&&rasters.has(row.frame.im);
 // Cada célula tem sua própria textura. Os apoios de Lume ficam no mesmo
 // espaço local de Kairo. A arena continua responsável pela direção da luta.
 async function decode(name,{rects,url,novo}){
   
   const image=await C.folha30(url);
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
   for(let i=0;i<rects.length;i++){
     const [x,y,w,h]=rects[i],main=name==='guarda'||name==='retrato',id=main?3*i:name[0]==='k'?0:3;
     const key=main?(name==='guarda'?'base':'retrato0'):name.endsWith('idle')?'folego'+i:name.endsWith('extra')?'folego'+(i+4):name.slice(1)+i;
     canvas.width=w;canvas.height=h;
     ctx.setTransform(1,0,0,1,-x,-y);
     // O pé na queda e a fita no chão dividem os cantos de duas células.
     // As células irregulares usam limites em coordenadas da prancha.
     let polygon;
     if(name.endsWith('defesa')&&i>=4){
       const cut=name==='kdefesa'?[[1000,710],[989,888],[884,921]]:[[985,734],[978,881],[859,921]];
       polygon=i===4?[[0,0],[1000,0],...cut,[0,921]]:[[1000,0],[1600,0],[1600,1100],[850,1100],...cut.slice().reverse()];
     }
     if(name==='lligar'&&i===4)polygon=[[0,0],[964,0],[964,797],[1000,886],[1000,1100],[0,1100]];
     if(name==='lligar'&&i===5)polygon=[[963,0],[1600,0],[1600,1100],[1005,1100],[963,796]];
     if(name==='kperna'&&i===3)polygon=[[0,0],[455,0],[455,750],[546,872],[560,1100],[0,1100]];
     if(name==='kperna'&&i===4)polygon=[[455,0],[1100,0],[1100,910],[564,910],[455,752]];
     if(polygon){ctx.beginPath();for(const p of polygon)ctx.lineTo(...p);ctx.closePath();ctx.clip()}
     ctx.drawImage(image,0,0);
     if(name==='kdefesa'){
       // O canal alfa dessa prancha inclui uma névoa de exportação. Teste
       // de cobertura na carga, antes de projetar sombras e calcular a borda.
       const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
       for(let j=3;j<d.length;j+=4)d[j]=clamp((d[j]-226)*11,0,255);
       ctx.putImageData(pixels,0,0);
     }
     if(novo){
       // Recorte das pranchas R16 e R19. Conservar apenas a ilha conectada ao
       // personagem. A borda antisserrilhada segue o alfa da própria arte.
       const pic=ctx.getImageData(0,0,w,h),d=pic.data;
       const n=w*h,seen=new Uint8Array(n),q=new Int32Array(n);
       let largest=0,main;
       for(let j=0;j<n;j++){
         if(seen[j]||d[j*4+3]<143)continue;
         let len=1;seen[j]=1;q[0]=j;
         for(let z=0;z<len;z++){
           const p=q[z],xx=p%w;
           for(let r=p-w;r<=p+w;r+=w)for(let u=r-1;u<=r+1;u++){
             if(u<0||u>=n||seen[u]||Math.abs(u%w-xx)>1||d[u*4+3]<143)continue;
             seen[u]=1;q[len++]=u;
           }
         }
         if(len>largest){main=q.slice(0,len);largest=len}
       }
       if(!main||largest<1800)throw Error('Célula vazia '+name+i);
       seen.fill(0);
       for(const p of main)seen[p]=1;
       for(let j=0;j<n;j++){
         const a=4*j+3;
         if(d[a]<=14){d[a]=0;continue}
         if(!seen[j]&&!seen[j-1]&&!seen[j+1]&&!seen[j-w]&&!seen[j+w]&&
             !seen[j-w-1]&&!seen[j-w+1]&&!seen[j+w-1]&&!seen[j+w+1]){d[a]=0;continue}
         d[a]=clamp((d[a]-14)*255/234,0,255);
       }
       ctx.putImageData(pic,0,0);
     }
     let src=canvas;
     if(id===3){
       const rev=document.createElement('canvas');rev.width=w;rev.height=h;
       const c=rev.getContext('2d');c.setTransform(-1,0,0,1,w,0);c.drawImage(canvas,0,0);src=rev;
     }
     const im=await createImageBitmap(src);
     rasters.add(im);books[id][key]={im,key,w,h};
   }
   image.close?.();canvas.width=canvas.height=1;
 }
 const pendentes30=Object.keys(C.pranchas);
 C.ready=Promise.all(Array.from({length:3},async()=>{
   while(pendentes30.length){
     const n=pendentes30.shift(),data=C.pranchas[n];
     await decode(n,data);
     delete C.pranchas[n];
   }
 })).then(async()=>{

   delete C.pranchas;C.books=books;
   if(typeof ImageData!=="undefined")await C.Velocidade.preparar(books,rasters);
 });
 C.warm=async(ids,continua)=>{
   const body=V.Eclipse?.skin;
   if(!body||!C.on||!V.Prisma.ligada())return;
   await C.ready;
   let start=performance.now(),bytes=0;
   // Carregar antes do combate em ordem de uso, preservando folga para reações raras.
   const rank=k=>/^p(?:[0-9]|[1-5][0-9])$/.test(k)?0.6:/^e[0-3]$/.test(k)||/^q6[0-3]$/.test(k)||k==='base'||k.startsWith('folego')?0:
     /^(m(?:[0-9]|1[01])$|passo|ataque|arranque|baixo[012]|chegada|voo|canal|forja)/.test(k)?1:
     /^(golpe|perna|encaixe|ligar[03]|defesa|agarrar|queda|gesto)/.test(k)?2:
     /^(pausa|cinema|suspiro|bloco|tecnica)/.test(k)?3:4;
   const limit=body.maxBytes*(ids.every(id=>id===0||id===3)?.86:.44);
   const teto=.86*body.maxBytes;
   const fila=[];
   for(const id of new Set(ids))for(const [key,r] of Object.entries(books[id]||{})){
     if(key==="retrato0")continue;
     fila.push([rank(key),r]);
     const a=C.Velocidade.comuns[id]?.[key],v=C.Velocidade.atlas[id]?.[key];
     if(a)fila.push([rank(key)+.3,a]);
     if(v&&a!==v)fila.push([rank(key)+.45,v]);
   }
   for(const [prioridade,r] of fila.sort((a,b)=>a[0]-b[0])){
     if(!continua())return;
     const {im,w:sw,h:sh}=r;
     const size=(sw+4)*(sh+4)*4;
     const key='0_0_'+sw+'_'+sh+'_none';
     if(!body.cache.get(im)?.has(key)){
       // Reutilizar as células já residentes sem cobrá-las pela segunda vez.
       // Reservar uma margem para as aberturas de uma dupla recém-escolhida.
       const alvo=prioridade===0 ? .95*body.maxBytes : teto;
       if(bytes+size>limit||body.bytes+size>alvo)continue;
       bytes+=size;
     }
     const tex=body.tile({im,sx:0,sy:0,sw,sh,filter:'none',key});
     body.renderer.texture.bind(tex.source,0);
     if(performance.now()-start>5){
       await new Promise(ok=>setTimeout(ok,0));start=performance.now();
     }
   }
 };
 // [altura da célula, âncora do quadril como fração da largura,
 //  altura de voo adicional, largura opcional]. Medidas na arena 1600 × 900.
 const metrics=[
   {base:[[268,.548,0,276]],andar:[[268,.55],[271,.59],[263,.53],[244,.55],[271,.586],[221,.58,29]],
    ataque:[[263,.537],[266,.452],[258,.55],[260,.423],[259,.48],[289,.528]],
    defesa:[[264,.57],[269,.55],[237,.58],[188,.57],[176,.48,47],[102,.51]],
    ligar:[[261,.536],[267,.55],[223,.54],[263,.526],[254,.555],[235,.461]],
    perna:[[270,.54],[263,.43],[256,.416],[185,.399],[180,.442,35],[208,.46,28]]},
   null,null,
   {base:[[257,.585,0,239]],andar:[[256,.53],[261,.597],[254,.55],[215,.55],[257,.525],[208,.53,33]],
    ataque:[[253,.578],[255,.46],[248,.564],[247,.433],[247,.50],[269,.562]],
    defesa:[[254,.558],[260,.535],[234,.584],[186,.54],[164,.512,49],[100,.47]],
    ligar:[[253,.565],[257,.552],[209,.55],[250,.55],[246,.534],[229,.442]],
    perna:[[256,.515],[256,.401],[249,.416],[173,.378],[176,.446,34],[226,.43,22]]}
 ];
 Object.assign(metrics[0],{
   agarrar:[[242,.52],[216,.53],[294,.53],[204,.54],[243,.54],[182,.5,29]],
   baixo:[[258,.54,0,251],[227,.54,0,233],[185,.52],[142,.51],[181,.51],[217,.55]],
   passo:[[266,.565],[268,.60],[269,.59],[267,.573],[265,.556],[263,.541]],
   salto:[[205,.55],[268,.574],[233,.56,24],[199,.578,50],[260,.56,6],[208,.533]],
   cinema:[[265,.545],[262,.55],[258,.51],[264,.426],[278,.58,12],[227,.511,17]],
   atitude:[[278,.56],[311,.54],[266,.56],[255,.54],[238,.54],[265,.51]],
   tecnica:[[183,.45],[251,.51],[256,.525,8],[297,.556],[260,.505],[218,.513,19]]
 });
 Object.assign(metrics[3],{
   agarrar:[[234,.52],[207,.53],[281,.53],[196,.54],[232,.54],[174,.5,33]],
   baixo:[[248,.543,0,231],[219,.54,0,222],[184,.539],[131,.51],[173,.52],[207,.54]],
   passo:[[255,.556],[257,.574],[258,.595],[256,.589],[254,.532],[252,.523]],
   salto:[[185,.56],[258,.54],[211,.523,33],[188,.51,48],[247,.525,6],[183,.51]],
   cinema:[[253,.54],[213,.525],[254,.56],[256,.405],[197,.56,31],[208,.44,24]],
   atitude:[[265,.55],[300,.54],[258,.535],[243,.536],[216,.51],[250,.5]],
   tecnica:[[172,.446],[243,.49],[204,.511,30],[287,.526],[251,.49],[195,.553,35]]
 });
 Object.assign(metrics[0],{
   canal:[[262,.554],[262,.554],[262,.554],[262,.554],[262,.537],[262,.535]],
   gesto:[[268,.555,0,292],[274,.555,0,292],[274,.523,0,309],[274,.555,0,292],[274,.523,0,310],[268,.555,0,292]],
   chegada:[[287,.54],[284,.69],[290,.68],[287,.55],[289,.60],[268,.55,0,274]],
   pausa:[[264,.583,0,284],[263,.583,0,284],[268,.587,0,289],[244,.584],[276,.597],[249,.586]]
 });
 Object.assign(metrics[3],{
   gesto:[[257,.572,0,229],[268,.572,0,229],[268,.572,0,229],[268,.583,0,233],[268,.57,0,236],[257,.572,0,229]],
   chegada:[[277,.557],[273,.68],[278,.69],[277,.548],[276,.65],[257,.55,0,224]],
   pausa:[[257,.572,0,251],[249,.567,0,249],[258,.566,0,246],[197,.569],[266,.56],[232,.57]]
 });
 const sample=(row,u)=>row[Math.min(row.length-1,Math.floor(clamp(u,0,1)*row.length))];
 C.metrics=metrics;
 // Sequências em passos de simulação. Os pontos de contato são os da luta,
 // inclusive quando há cancelamento para outro comando ou pausa de impacto.
 function action(f,o){
   const m=f.move,lum=f.id===3,id=m.id;
   const age=f.t-m.startup,left=age-m.active;
   const up=age<0,down=left>=0;
   const u=up?f.t/Math.max(1,m.startup):down?left/Math.max(1,m.recovery):age/Math.max(1,m.active);
   function seq(anticipate,strike,recovery,align=false){
     const k=sample(up?anticipate:down?recovery:strike,u);
     const p=align&&!up&&!down?V.Corpo.pose(f,o.separation):null;
     return [k,p];
   }
   if(id==='grab'||id==='throw')return seq(['ataque0','agarrar0'],['agarrar1','agarrar2'],['agarrar3','baixo5','ligar0']);
   const gesto=C.emissao?.gesto(f);
   if(gesto)return [gesto];
   if(id==='estopim'){
     const dash=V.rules.estopim.dashAt;
     if(up&&f.t>=dash)return ['andar3'];
     return seq(['cinema0','cinema1','ligar4'],['cinema3'],['cinema3','cinema3','cinema2','ataque2','ataque0','ligar0']);
   }
   if(id==='ruin'||id==='fallFinish'||m.ender){
     if(m.air||id==='fallFinish')return seq(['salto2','salto3','cinema4'],['cinema5'],['cinema5','andar5','salto4','salto5','baixo5','ligar0']);
     return seq(['ligar0','cinema1','cinema2'],['cinema3'],['cinema3','cinema2','ligar3','ataque0','ligar0']);
   }
   if(id==='team'||id==='link'||id==='super'){
     if(lum)return seq(['cinema0','baixo1','cinema1','cinema2'],['tecnica4','cinema3','perna2','perna1'],['perna2','cinema2','salto5','baixo5','ligar0']);
     return seq(['cinema0','atitude2','cinema1','ataque2','cinema2'],['cinema3','ataque3','cinema3'],['cinema3','ataque4','ligar3','ataque0','ligar0']);
   }
   // O núcleo reaproveita a ficha de tempo por força. A família dita
   // qual membro está atacando. O chute médio é circular para os dois.
   if(m.labStrike?.startsWith('K')){
     const kick=m.labStrike;
     if(m.air){
       if(down&&!f.y)return [sample(['salto5','baixo5','baixo0'],u)];
       if(kick==='K1')return seq(['andar5','perna0'],['perna4'],['andar5','salto4'],true);
       if(kick==='K2')return seq(['salto3','andar4','perna0'],['perna4','tecnica4'],['perna4','andar5','salto4'],true);
       return seq(['salto2','perna0','tecnica2'],['tecnica2','perna4'],['perna4','andar5','salto4'],true);
     }
     if(kick==='K1')return seq(['baixo1','baixo2'],['perna3'],['perna3','baixo2','baixo1','baixo0'],true);
     if(kick==='K2')return seq(['ligar0','passo3','perna0'],['perna2','tecnica4'],['tecnica4','perna0','passo3','ligar0'],true);
     return seq(['baixo0','perna0','tecnica2'],['perna1','perna2'],['perna2','tecnica4','perna0','baixo5','ligar0'],true);
   }
   if(m.air||id==='axe'){
     if(down&&!f.y)return [sample(['salto5','baixo5','baixo0'],u)];
     const prep=['salto2','andar5','perna0'],back=['perna4','andar5','salto3','salto4'];
     if(id==='axe')return seq(['andar5','perna0','tecnica2'],['tecnica2','perna4',lum?'cinema5':'tecnica4'],back,true);
     if(id==='light')return seq(['andar5','salto2'],['perna5'],['tecnica5','andar5','salto4'],true);
     if(id==='medium')return m.labStrike==='P2'?seq(['salto3','andar5','salto2'],['perna5','tecnica5'],['tecnica5','andar5','salto4'],true):seq(prep,['perna4'],back,true);
     if(id==='heavy')return seq(['salto3','salto2','andar5'],['tecnica5'],['tecnica5','salto3','salto4'],true);
     return seq(prep,lum?['tecnica4','perna4']:['perna5','cinema5'],back);
   }
   const rise=['baixo5','ataque2','ataque4','ataque5'],recover=['ataque5','ataque4','ataque2','ataque0','ligar0'];
   switch(id){
     case 'light':return seq(['ataque0','ligar3'],['ataque1'],['ataque1','ligar3','ataque0'],true);
     case 'chisel':return seq(['baixo1','baixo2'],['tecnica0'],['tecnica0','baixo2','baixo5','baixo0'],true);
     case 'medium':return seq(['ataque0','ataque2','ligar3'],['ataque3'],['ataque3','ataque4','ligar3','ataque0'],true);
     case 'heavy':return seq(['ligar0','ataque0','ataque2','cinema2','ataque4'],['ataque3'],['ataque3','ataque4','cinema2','ligar3','ataque0','ligar0'],true);
     case 'launcher':return seq(rise,['ataque5'],recover,true);
     case 'anti':return seq(rise,['ataque5','tecnica3'],['tecnica3',...recover],true);
     case 'low':return seq(['baixo1','baixo2','defesa3'],['perna3'],['perna3','defesa3','baixo5','baixo0'],true);
     case 'knee':return seq(['ligar0','passo3','perna0'],['tecnica1'],['tecnica1','perna0','passo3','ligar0'],true);
     case 'special':return lum?
       seq(['ligar4','cinema2','perna0'],['perna2','perna1'],['perna1','tecnica4','perna0','baixo5','ligar0']):
       seq(['ataque0','ligar4','ataque2'],['ligar5'],['ligar5','ligar5','ataque4','ligar3','ataque0','ligar0']);
     case 'skill':return lum?
       seq(['baixo1','salto0','cinema2'],['tecnica4','cinema3','tecnica2'],['tecnica2','perna0','andar5','salto5','baixo5','ligar0']):
       seq(rise,['ataque5','tecnica3'],['tecnica3','andar4','salto4','salto5','baixo0']);
     case 'rush':return seq(['baixo5','atitude4','andar3'],[lum?'perna4':'cinema3'],['ataque4','cinema2','ligar0']);
     case 'alt':return seq(rise,[lum?'perna1':'tecnica3'],recover);
     case 'assist':return seq(['ligar0','andar3'],[lum?'perna2':'ataque3'],['cinema2','ligar3','ataque0']);
     default:return seq(['ataque2','ligar4'],['ligar5'],['ligar3','ataque0']);
   }
 }
 function escolher(f,o){
   const s=f.state;
   if(f.entrada14!=null)return C.chegar(f);
   const grip=C.grab(f,o);
   if(grip)return [grip.key,null,grip];
   if(f.lancamento)return C.lancamento16(f);
   if((s==='attack'||s==='throw')&&f.move)return C.ataque16(f,o,action(f,o));
   return C.pose16(f,o);
 }
 function select(f,o){
   const cel=C.Passada28?.pose(f,o)??C.novo23?.(f,o)??escolher(f,o);
   // A recuperação termina na mesma guarda usada no primeiro passo livre.
   return cel?.[0]==='base'&&!cel[2]?[C.repouso(f)]:cel;
 }
 C.select=select;
 // O ponto é só o de apresentação do impacto. O jogo já decidiu o acerto.
 // A extensão cessa na luva ou na primeira superfície defensiva atingida.
 function horizontal(key,tip,x,w){
   const jab=key==='ataque1'||key==='direto2';
   const reach=tip.x+(jab?10:2);
   return x+clamp(reach-(x+w*(key==='ataque5'||key==='tecnica3' ? .84 : .988)),-23,46);
 }
 const align=V.ContatoVisual.alinhar;
 V.ContatoVisual.alinhar=function(e,f,d){
   const ok=align.call(this,e,f,d),q=e.toque;
   if(!ok||!C.on||C.Atlas23?.tem(f.id)||!books[f.id]||!V.Prisma.ligada()||!q||q.move.air||f.y||d.y||d.low||
     !['light','medium','heavy','chisel'].includes(e.move))return ok;
   const dist=(d.x-f.x)*e.dir;
   const p=V.Corpo.tip({id:f.id,state:'attack',phase:'active',move:q.move,t:q.t,y:0},dist);
   if(q.move.labStrike?.startsWith('K'))return ok;
   const jab=e.move==='light'||e.move==='chisel',low=e.move==='chisel',index=jab?1:3,key=low?'tecnica0':'ataque'+index;
   if(!p||!books[f.id][key])return ok;
   const {w:sw,h:sh}=books[f.id][key],[h,anchor]=low?metrics[f.id].tecnica[0]:metrics[f.id].ataque[index];
   const w=h*sw/sh,x=horizontal(key,p,-w*anchor,w)+w*.965;
   const stop=dist-(e.damage>0?0:43),at=Math.min(stop,x);
   const contact=low?h*.622:h*(jab?(f.id===0 ? .781:.775):(f.id===0 ? .764:.739));
   e.x=f.x+e.dir*at;e.y=contact;
   delete e.ligacao;delete e.desvio;delete e.elo;
   if(stop-x>6&&stop-x<64){
     e.x=f.x+e.dir*stop;e.ligacao={dx:stop-x,dy:0,grau:jab?0:e.move==='medium'?1:2};
   }
   return ok;
 };
 const old=V.drawFighter;
 V.drawFighter=function(c,f,t,o={}){
   // A guarda pode decodificar antes de cinema3. O Estúdio permite
   // uma demonstração durante a carga. Só publicar coleções completas.
   const book=C.books?.[f.id];
   if(!C.on||!book?.base)return old(c,f,t,o);
   const choice=select(f,o);
   if(!choice||!book[choice[0]])throw Error("Pose ausente "+f.id+"/"+choice?.[0]);
   return pintar(c,f,t,o,choice);
 };
 C.enquadrar=function(f,o,choice){
   const [key,contact,transform]=choice,{im,w:sw,h:sh}=books[f.id][key];
   const [h,anchor,rise=0,wide]=metrics[f.id][key.replace(/\d$/,'')][Number(key.at(-1))||0];
   const w=wide||h*sw/sh,close=clamp((245-(o.separation??250))/94,0,1);
   let x=-w*anchor,y=1-h-rise;
   // O avanço das poses ativas segue o mesmo ponto da ponta da luva ou
   // do tênis que o cálculo original. Conservar o pé de apoio no chão.
   if(!transform&&contact&&Number.isFinite(contact.x)){
     x=horizontal(key,contact,x,w);
   }else if(!transform&&(key==='base'||key.startsWith('folego')||key.startsWith('suspiro')||key==='ataque0'||key==='ligar0'||key==='andar2'||key==='ligar1')){
     // A câmera abre as bases dos dois lutadores. Não afastar a guarda novamente.
     if(key==='ataque0'||key==='ligar0')x-=close*5;
   }else if(key==='defesa1')x+=close*(f.id===3?6:-9);
   else if(key==='defesa2')x-=close*11;
   return {key,transform,im,sw,sh,x,y,w,h};
 };
 function pintar(c,f,t,o,choice){
   const smear=C.Velocidade?.quadro(f,o,choice);
   const {key,transform,im,sw,sh,x,y,w,h}=smear||C.enquadrar(f,o,choice);
   const b=[0,0,sw,sh,x,y,w,h];
   c.save();
   if(transform){
     const {dx,dy,angle,pivot:[px,py],flip}=transform;
     c.translate(dx+px,dy+py);c.rotate(angle);c.translate(-px,-py);
     if(flip)c.scale(-1,1);
   }
   if(o.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
   const s=V.game?.arena?.tecidos?.[f.side];
   let zone;
   // Só as pontas livres, já fora do contorno de pernas, braços e cabelo.
   if(key.startsWith('folego'))zone=f.id===0?[.205,0,.406]:[.153,.293,.642];
   else if(key==='base')zone=f.id===0?[.325,.0,.421]:[.244,.23,.586];
   else if(key.startsWith('pausa')||key.startsWith('gesto')||key==='chegada5')zone=f.id?[.19,.22,.55]:[.216,0,.40];
   else if(key.startsWith('passo'))zone=f.id?[.20,.2,.53]:[.215,0,.395];
   else if(key.startsWith('andar')||key==='ataque0'||key==='ligar0'||key==='ligar1')
     zone=f.id===0?[.246,0,.398]:key==='andar5'?null:[.208,.21,.536];
   if(C.tecido23?.draw(c,f,im,b,key,!!smear)){
     // A célula composta conserva o mesmo registro do corpo no Pixi.
   }else if(zone&&s?.id===f.id&&V.Tecidos.enabled&&V.prefs.effects&&!V.movimentoReduzido()){
     const [L,low,high]=zone,span=L*w,amp=Math.min(key.startsWith('folego')?.55:1,span*.24/(f.id?9:13));
     s.last=zone;
     if(f.id===0&&C.Velocidade)C.Velocidade.faixa(c,im,b,L,high,s.tip*amp,s.mid*amp);
     else V.ImpulsoTecidoElenco.dobrar(c,im,b,false,L,low,high,s.tip*amp/span,s.mid*amp*2/span);
   }else c.drawImage(im,...b);
   c.restore();
   (C.last??=[])[f.side]={key,x,y,w,h,smear:!!smear,origem:choice[0]};
 };
})();
