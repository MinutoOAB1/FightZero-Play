/* Prisma • cores em bandas, luz de recorte e tinta calculadas antes da partida.
   Cada prancha mantém os pixels de cobertura, a escala e as âncoras da Ignição. */
(()=>{
  'use strict';
  const V=globalThis.V,P=V.prefs||{style:0};
  const ligada=()=>P.style===0&&P.cel!==false;
  // 6 e 7 são pranchas da Têmpera com mais de uma paleta.
  function personagem(k){
    if(/^impulso_tita_(preparo|impacto|retorno)$/.test(k))return 2;
    if(/^sol_(novo|recuo|carga)$/.test(k))return 0;
    const m=k.match(/^(?:cel([0-5])[a-f]|hd([03])_(?:[0-5]|1[012])|an([03])[0-2]|astro([1-5])(?:attack|counter|guard|move|step|strike|taunt)|ai_(?:curva|desvio|guarda|ligacao|passagem|passos|reacao|resposta|retomada|salto)([0-5])|uniao([1-5])\w+|rito([0-5])(?:preparo|ataque|climax)|corpo_(?:([1-5])_)?[a-zA-Z]+|brasa_(?:attack|counter|guard|taunt)|ruptura_\w+|apice_(?:alto|baixo|ceu|meio|terra))$/);
    if(m)return Number(m.slice(1).find(Boolean)||0);
    if(k==='temperadupla')return 6;
    if(/^tempera(?:passo|salto|tronco)$/.test(k))return 7;
    return -1;
  }
  function atual(im){
    return im?.alternativa?.naturalWidth && im.prisma!==ligada()?im.alternativa:im;
  }
  function fonte(im){
    const textura=atual(im);
    return textura.lamina||textura;
  }
  function rotulo(){
    return ligada()?'Prisma 2.5D':V.looks[P.style];
  }
  function alternar(d,g){
    const proximo=((ligada()?0:P.style+1)+d+4)%4;
    P.style=Math.max(0,proximo-1);
    P.cel=proximo===0;
    V.save();
    if(!P.style)V.Pranchas.comparar().catch(()=>g.notice('Não foi possível trocar todas as pranchas.'));
  }
  // O recorte acompanha o foco luminoso da arena em coordenadas locais.
  // Usa a camada que já existe para o poder, inclusive durante o hit stop.
  function luz(c,f,light,fx,flash){
    if(!light||!ligada()||light.asc)return;
    const a=Math.min(1,light.power*fx*flash);
    if(!(a>.05))return;
    const x=Math.min(200,Math.max(-200,(light.x-f.x)*f.dir));
    const y=Math.max(-290,Math.min(0,f.y-light.y));
    const r=148+68*a;
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'#fffde8');
    glow.addColorStop(.29,light.col);
    glow.addColorStop(.72,light.col+'49');
    glow.addColorStop(1,light.col+'00');
    c.save();
    c.globalCompositeOperation='source-atop';
    c.globalAlpha=.245*a;
    c.fillStyle=glow;
    c.fillRect(x-r,y-r,r*2,r*2);
    c.restore();
  }
  V.Prisma={personagem,ligada,atual,fonte,rotulo,alternar,luz};
})();
