// R37 • Manter as texturas animadas na GPU e descartar superfícies de lutas encerradas.
(()=>{
 'use strict';
 if(typeof document==='undefined')return;
 const V=globalThis.V,g=V?.game,fx=V?.Eclipse,tecido=V?.Cartum?.tecido23;
 if(!g||!fx||V.desempenho37)return;
 const dados=V.desempenho37={
   tecidos:0,texturas:0,novas:0,reusos:0,bytes:0,preparadas:0,
   descartadas:0,liberados:0,gradeFixa:false
 };
 const battle=document.getElementById('battle'),front=document.getElementById('foreground');
 const view=document.getElementById('eclipse'),world=battle.getContext('2d');

 // O nível de efeitos permanece completo. Só reduzir a sobreamostragem em janelas
 // nas quais o palco ainda cobre todos os pixels físicos. O HUD não participa.
 const speed=fx.speed,step=speed.step;
 let pequena=false;
 function medir(){
   pequena=Math.min(innerWidth,innerHeight*16/9)*devicePixelRatio<=1280.25;
 }
 medir();addEventListener('resize',medir);
 function ajustar(c){
   const p=V.prefs;
   if(pequena&&p.adaptive&&p.eclipse&&p.effects&&fx.ready&&!fx.failed&&
       !g.picks?.some(team=>team.includes(6))){
     if(!dados.gradeFixa||battle.width!==1280||front.width!==1280||view.width!==1600){
       speed.liberar();
       speed.apply(2,c);
       // apply(2) configura os dois tamanhos. A lente, o fluxo e as faíscas
       // devem continuar com o mesmo detalhamento de uma luta em Full HD.
       speed.tier=0;
       dados.gradeFixa=true;
     }
     return true;
   }
   if(dados.gradeFixa){
     speed.apply(0,c);
     dados.gradeFixa=false;
   }
   return false;
 }
 speed.step=function(dt,c){
   if(!ajustar(c))return step.call(this,dt,c);
 };

 // Compartilhar a extração com o aquecimento do elenco. As capas precisam
 // estar prontas antes que antecipar() desenhe as poses na arena oculta.
 const preparar=g.prepararTitulares;
 g.prepararTitulares=async function(ids,continua){
   if(!continua())return;
   ajustar(world);
   if(tecido&&fx.ready&&V.prefs.effects&&V.prefs.eclipse){
     await Promise.all([...new Set(ids)].map(id=>tecido.iniciar(id)));
     if(!continua())return;
   }
   await preparar.call(this,ids,continua);
   if(continua()&&battle.hidden&&tecido?.pintar&&P?.Texture&&body?.tile&&
      fx.ready&&!fx.failed&&V.prefs.eclipse&&V.prefs.effects&&V.Prisma.ligada()){
     // Os planos de demonstração podem pedir somente texturas estáticas.
     // Exercitar também as primeiras poses com o estado de tecido descartável.
     aquecer(ids);
   }
 };

 // A cena de preparação pode entregar a placa, o céu ou o piso à próxima
 // arena. Conservar as referências vivas e todas as imagens dos atlas.
 function telas(arena){
   const l=arena?.stageLayer;
   const lista=[l?.sky,l?.floor,l?.low,l?.snapshot?.b,arena?.ambiente?.plate];
   for(const lado of arena?.layers||[])lista.push(lado.full,lado.small);
   return new Set(lista.map(c=>c?.canvas).filter(Boolean));
 }
 const reset=g.resetView;
 g.resetView=function(...args){
   const velha=this.arena;
   const result=reset.apply(this,args);
   if(velha&&velha!==this.arena){
     const emUso=telas(this.arena);
     for(const pic of telas(velha)){
       if(emUso.has(pic)||pic.isConnected||pic.width<=1||pic.height<=1)continue;
       dados.liberados+=pic.width*pic.height*4;
       dados.descartadas++;
       pic.width=pic.height=1;
     }
   }
   // A partida com Endeavor tem um caminho próprio que não chama speed.step.
   ajustar(world);
   return result;
 };

 const P=globalThis.PIXI,body=V.EclipseCorpo?.Body?.prototype;
 if(!tecido?.pintar||!P?.Texture||!body?.tile)return;
 // Cada lado tem a própria textura de trabalho por tamanho. O cache geral
 // continua responsável pelo espelho, smear, câmera especial e composições.
 const pool=new Map(),ativos=new WeakMap(),limite=28*1024*1024;
 function superficie(side,w,h){
   const key=side+'/'+w+'/'+h;
   let item=pool.get(key);
   if(item){pool.delete(key);pool.set(key,item);return item}
   const canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   // Usar o mesmo rasterizador das tiras em tecidos-cartum.js. A combinação
   // GPU/CPU pode arredondar de maneira diferente uma tira de só um pixel.
   const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
   ctx.imageSmoothingEnabled=false;
   item={ctx,tex:P.Texture.from(canvas,true),bytes:w*h*4};
   dados.novas++;dados.bytes+=item.bytes;pool.set(key,item);
   // Conservar no mínimo as duas texturas em uso pelo desenho atual.
   while(pool.size>2&&dados.bytes>limite){
     const k=pool.keys().next().value,old=pool.get(k);
     pool.delete(k);dados.bytes-=old.bytes;
     old.tex.destroy(true);old.ctx.canvas.width=1;
   }
   return item;
 }
 function compor(layer,estado,item,pad){
   const chave=tecido.chaveTecido(layer,estado);
   if(item.chave===chave){dados.reusos++;return}
   const {ctx}=item,w=ctx.canvas.width,h=ctx.canvas.height;
   ctx.clearRect(0,0,w,h);
   ctx.save();
   try{
     // Margem transparente idêntica a Body.tile. A roupa usa o mesmo recorte
     // e as mesmas coordenadas inteiras da composição por ImageBitmap.
     ctx.translate(2,2);
     ctx.beginPath();ctx.rect(0,0,w-4,h-4);ctx.clip();
     tecido.pintar(ctx,layer,estado,pad);
   }finally{ctx.restore()}
   item.tex.source.update();
   item.chave=chave;
 }
 function aquecer(ids){
   if(!V.Tecidos.enabled||V.movimentoReduzido()||ids.length!==2)return;
   const estado={tick:1},atores=ids.map((id,side)=>({id,side,x:side?1240:760,y:0,dir:side?-1:1}));
   V.Tecidos.step(estado,{frame:0,active:i=>atores[i]});
   for(const f of atores){
     const s=estado.tecidos?.[f.side],book=V.Cartum.books?.[f.id];
     if(!book||!s?.pecas||f.id===6)continue;
     const poses=f.id===0||f.id===3?['folego0','base','ataque0','direto2']:['q60','q61','q12','q112'];
     for(const nome of poses){
       const layer=tecido.capas.get(book[nome]?.im);
       if(!layer)continue;
       const pad=Math.round(layer.h*.1);
       const item=superficie(f.side,layer.w+2*pad+4,layer.h+2*pad+4);
       compor(layer,s.pecas,item,pad);
       fx.renderer.texture.bind(item.tex.source,0);
       dados.preparadas++;
     }
   }
 }
 const tile=body.tile;
 body.tile=function(r){
   const v=ativos.get(r);
   if(v&&v.stamp===this.stamp&&v.im===r.im&&v.key===r.key){
     ativos.delete(r);
     dados.texturas++;
     return v.tex;
   }
   return tile.call(this,r);
 };
 const draw=tecido.draw;
 tecido.draw=function(c,f,im,b,key,smear){
   const skin=fx.skin,row=skin?.rows[f.side];
   if(!row?.direct||c.drawImage!==row.record||row.count||row.pieces||f.endeavor||smear||
      c.filter!=='none'||c.globalAlpha!==1||!V.Tecidos.enabled||!V.prefs.effects||
      V.movimentoReduzido()||f.move&&(!V.prefs.cel||f.t===f.move.startup-3)||
      !(im instanceof ImageBitmap||im instanceof HTMLImageElement))return draw.apply(this,arguments);
   const s=fx.arena?.tecidos?.[f.side],layer=tecido.capas.get(im);
   if(!s?.pecas||s.id!==f.id||!layer)return draw.apply(this,arguments);
   const [,,sw,sh,x,y,w,h]=b,pad=Math.round(layer.h*.1),dw=layer.w+pad*2,dh=layer.h+pad*2;
   if(!(w>0&&h>0&&sw>0&&sh>0))return draw.apply(this,arguments);
   const item=superficie(f.side,dw+4,dh+4);
   compor(layer,s.pecas,item,pad);
   const px=pad*w/sw,py=pad*h/sh;
   c.drawImage(im,0,0,dw,dh,x-px,y-py,w+2*px,h+2*py);
   ativos.set(row.frame,{stamp:skin.stamp,tex:item.tex,im,key:row.frame.key});
   dados.tecidos++;
   if(fx.preparando)dados.preparadas++;
   return true;
 };
})();
