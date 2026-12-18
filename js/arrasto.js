// Eclipse 3 • poses de velocidade pré-compostas em coordenadas locais.
// O relógio é o da simulação. Nunca adiantar o contato, inclusive durante um cancelamento.
(()=>{
 'use strict';
 const V=globalThis.V,base=V.drawFighter,fichas=V.fichasArrasto;
 const art=fichas.map((_,id)=>V.prancha('impulso_arrasto'+id,id));
 function quadro(c,id,b){
   const sheet=art[id];
   if(!b||!sheet?.naturalWidth)return false;
   c.drawImage(V.Prisma.fonte(sheet),b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
   return true;
 }
 // A pose do tronco e a rotação continuam a cargo de Pulso. As doze
 // ilustrações originais de Kairo seguem no traço próprio de Impulso.
 function golpe(c,f,key,name){
   const b=fichas[f.id]?.[key];
   return b?.[8]===name&&quadro(c,f.id,b);
 }
 function gesto(f){
   if(f.state==='dash'&&!f.rupturaStep){
     const back=f.backstep;
     if(f.rupturaDodge==='ground')return f.t===4&&(back?'reverse':'slip');
     if(f.rupturaDodge==='air')return f.t===2&&(back?'fade':'aerial');
     return f.t===2&&(back?'back':'dash');
   }
   // Rush de Nyra e Íon não projeta o corpo com a mesma velocidade.
   return f.state==='attack'&&f.move?.id==='rush'&&!f.move.air&&
          f.t===f.move.startup-1&&'rush';
 }
 V.drawFighter=function(c,f,time,o={}){
   const key=gesto(f);
   if(key&&V.game?.page==='play'&&(o.style??V.prefs.style)===0&&V.prefs.cel!==false&&
      !Number.isInteger(f.study)&&fichas[f.id]?.[key]){
     c.save();
     if(o.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
     const shown=quadro(c,f.id,fichas[f.id][key]);
     c.restore();
     if(shown)return;
   }
   return base(c,f,time,o);
 };
 V.Arrasto={golpe,art};
})();
