/* Constelação · pinturas dos poderes. Os retângulos foram medidos a partir
   do alfa visível (60/255) nas quatro pranchas originais de 1254 × 1254. */
(()=>{
  'use strict';
  const V=globalThis.V;
  const boxes={
    1:[[33,138,562,379],[640,169,584,278],[37,681,553,499],[663,662,551,515]],
    2:[[34,130,567,365],[674,32,540,544],[34,673,557,486],[653,650,566,536]],
    4:[[65,39,537,559],[645,129,592,370],[99,637,440,601],[641,645,580,567]],
    5:[[55,81,516,449],[652,44,551,525],[22,659,587,557],[655,650,570,554]]
  };
  const cells={};
  // As margens são extras. A âncora e a escala continuam sendo da figura
  // visível, inclusive junto à borda de um quadrante.
  function borda(c,w,h,vertical,inicio,fim){
    const n=vertical?h:w;
    const g=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    g.addColorStop(0,'#0000');
    g.addColorStop(inicio*.33/n,'#0004');
    g.addColorStop(inicio/n,'#000');
    g.addColorStop(1-fim/n,'#000');
    g.addColorStop(1-fim*.33/n,'#0004');
    g.addColorStop(1,'#0000');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  function recorte(im,id,index,[x,y,w,h]){
    const qx=index%2*627,qy=index<2?0:627;
    const dx=Math.round(w*.05),dy=Math.round(h*.05);
    const l=Math.min(dx,x-qx),r=Math.min(dx,qx+627-x-w);
    const t=Math.min(dy,y-qy),b=Math.min(dy,qy+627-y-h);
    const width=l+w+r,height=t+h+b;
    const canvas=Object.assign(document.createElement('canvas'),{width,height});
    const c=canvas.getContext('2d'),sx=im.naturalWidth/1254,sy=im.naturalHeight/1254;
    const pintar=()=>c.drawImage(im,(x-l)*sx,(y-t)*sy,width*sx,height*sy,0,0,width,height);
    pintar();
    c.globalCompositeOperation='destination-in';
    // Os cristais trazem uma névoa de baixa opacidade em toda a prancha.
    // Reaplicar o alfa isola o gelo sem retirar os detalhes dos fragmentos.
    if(id===1)pintar();
    borda(c,width,height,false,l,r);
    borda(c,width,height,true,t,b);
    return {canvas,ox:.5+l/w,oy:.5+t/h,sx:width/w,sy:height/h};
  }
  const atlas=[1,2,4,5].map(id=>{
    const im=V.prancha('astro'+id+'fx',id);
    im.decoding='async';
    im.onload=()=>{cells[id]=boxes[id].map((box,i)=>recorte(im,id,i,box))};
    return im;
  });
  function draw(c,id,index,x,y,w,h,rotation=0,opacity=1){
    const cell=cells[id]?.[index];
    if(!cell||w<=0||h<=0||opacity<=0)return false;
    c.save();c.translate(x,y);c.rotate(rotation);
    c.globalAlpha*=Math.min(1,opacity);
    c.drawImage(cell.canvas,-w*cell.ox,-h*cell.oy,w*cell.sx,h*cell.sy);
    c.restore();return true;
  }
  V.AstroFX={draw,atlas};
})();
