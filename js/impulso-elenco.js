/* Impulso Integral • exposição e lâminas de velocidade de Nyra, Orun, Lume, Sael e Íon.
   Todos os índices são relativos ao movimento da ficha. Sem relógio paralelo.
   As imagens desta etapa são exclusivas do último passo do preparo. */
(()=>{
  'use strict';
  const V=globalThis.V;
  const keys=['light','medium','heavy','low','knee','chisel','anti','launcher','airLight','airMedium','airHeavy','axe'];
  const airKeys={airLight:'light',airMedium:'medium',airHeavy:'heavy'};
  const cells=[null,[[365,726,222,102,54.6667,-187],[404,466,232,229,60.3333,-228],[648,466,295,192,31,-193],[6,726,347,155,74,-48.6667],[781,6,264,267,62.6667,-257.6667],[599,726,309,97,49.3333,-138],[6,466,168,248,79,-225.6667],[6,6,214,448,81.6667,-196],[6,893,270,86,55.6667,-188],[473,6,296,283,47.6667,-148.6667],[232,6,229,382,77,-227.6667],[186,466,206,237,78,-105.3333]],[[6,823,397,205,-11.3333,-215],[331,1040,213,135,46.3333,-201.6667],[402,6,401,403,37.3333,-244.6667],[815,6,254,391,84.6667,-188],[6,1040,313,182,-36,-253],[864,472,249,210,-12,-155],[261,472,298,291,19,-222.3333],[6,472,243,339,64,-174],[770,823,341,183,41.6667,-200.6667],[415,823,343,198,29.3333,-164.6667],[571,472,281,278,21.6667,-196.6667],[6,6,384,454,15,-241]],[[684,1121,218,93,37.3333,-162.6667],[6,894,313,215,19.3333,-143.6667],[6,560,285,322,26.3333,-176.6667],[601,894,348,155,34.3333,-66],[303,560,228,301,23,-134.3333],[6,1121,375,147,8,-59],[6,6,298,542,31.3333,-231.3333],[797,6,146,396,55,-188.6667],[393,1121,279,136,9.3333,-159.6667],[543,560,299,292,29,-128],[331,894,258,179,22.3333,-128.6667],[316,6,469,518,30.3333,-223.6667]],[[552,736,209,99,45.3333,-158.3333],[773,736,209,83,54,-182.6667],[265,536,316,180,12.3333,-183],[6,536,247,188,66.6667,-71.3333],[266,736,274,126,7.6667,-189.3333],[593,536,254,154,23.3333,-145.6667],[902,6,182,235,31.6667,-229.6667],[662,6,228,281,57,-173.3333],[6,736,248,128,45,-171.3333],[859,536,247,152,50,-134.6667],[325,6,325,464,53.3333,-235],[6,6,307,518,57.6667,-221.3333]],[[966,575,152,89,44.6667,-156.6667],[547,575,202,112,-11,-161],[6,332,308,231,35,-217.6667],[6,575,282,158,52.3333,-75.3333],[551,332,310,197,3.6667,-162],[761,575,193,112,29,-120.3333],[873,332,161,192,37.3333,-195.3333],[6,6,278,314,25.6667,-151.3333],[300,575,235,149,22,-155.3333],[326,332,213,199,33.3333,-121.6667],[296,6,287,303,24.3333,-185.6667],[595,6,322,282,43,-119]]];
  const plan=[null],retreat=[null],wind=[null],tiles=[null],art=[null];
  // Desenhos de transferência adicionais entre a guarda e a compressão.
  // 2, 3 e 4 estão no atlas do próprio golpe. Para golpes longos, os
  // desenhos 3 e 4 juntos articulam o fim da trajetória em dois instantes.
  const start=[null,
    ['0 1 2 2 3','passagem1 0 1 2 2 3','passagem1 0 medium7 1 light6 2 2 3',
     '0 anti2 1 2 3 4','passagem3 0 light6 1 2 2 3','0 1 light6 2 2 3',
     '0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 elo6 2 3 4','0 1 2 2 3'],
    ['0 1 2 2 3','passagem1 0 1 2 2 3','passagem1 0 1 2 2 3',
     '0 heavy7 1 2 2 3','passagem3 0 1 2 2 3','0 1 2 2 3',
     '0 1 2 2 3','0 1 elo3 2 2 3','0 1 2 2 3','0 1 airMedium7 2 2 3',
     '0 1 2 2 3','0 1 2 2 3'],
    ['0 2 3','0 1 2 2 3','passagem1 0 1 2 3 4','0 1 2 2 3','0 1 2 2 3','0 1 2 3',
     '0 1 2 3 4','0 1 2 2 3','0 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 3 4'],
    ['0 1 2 2 3','0 1 2 2 3','passagem1 0 1 2 2 3','0 1 2 2 3','0 1 2 3 4','0 1 2 3 4',
     '0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3'],
    ['0 1 2 2 3','0 light7 1 2 2 3','passagem1 0 knee7 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3',
     '0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3','0 1 2 2 3']
  ];
  // Pesos de exposição. Nyra alinha a mão, Orun sustenta o peso, Lume
  // abre o arco rapidamente, Sael recolhe o pulso e Íon solta em dois tempos.
  // Cada gesto essencial aparece uma vez antes de distribuir os passos livres.
  const weights=[null,
    [[1,3,5,2],[1,2,3,5,3],[1,2,4,3]],
    [[1,2,5,3],[2,5,5,3,2],[1,2,4,5]],
    [[2,3,1,2],[1,2,3,2,1],[2,3,1,2]],
    [[3,4,2,1],[1,2,5,2,4],[1,4,2,1]],
    [[1,4,1,4],[2,1,3,4,1],[1,3,1,3]]
  ];
  const startsByAir=[null,[6,7,10],[8,8,11],[3,5,8],[5,6,9],[5,7,10]];
  function expose(names,len,w){
    if(len<=names.length)return Array.from({length:len},(_,t)=>names[Math.round(t*(names.length-1)/Math.max(1,len-1))]);
    const score=names.map((_,i)=>w[Math.min(w.length-1,Math.floor((i+.5)/names.length*w.length))]);
    const out=[],total=score.reduce((a,b)=>a+b,0);
    let idx=0;
    for(let i=0;i<names.length;i++){
      idx+=score[i];
      const end=i+1+Math.round((len-names.length)*idx/total);
      while(out.length<end)out.push(names[i]);
    }
    return out;
  }
  for(let id=1;id<=5;id++){
    const timing=weights[id],moves=V.moves[id];
    const pre=plan[id]={},post=retreat[id]={},atlas=tiles[id]={},tech=wind[id]={};
    art[id]=V.prancha('impulso_'+id,id);
    keys.forEach((k,i)=>{
      const m=moves[airKeys[k]||k],path=V.Pulso.routes[id][k];
      if((airKeys[k]||k)==='medium')return; // Células antigas do atlas, sem golpe associado.
      const d=airKeys[k]?startsByAir[id][i-8]:m.startup;
      const poses=start[id][i].split(' ').map(s=>s.length===1?k+s:s);
      const pulse=poses.pop(),prep=poses.pop();
      pre[k]=[...expose(poses,d-2,timing[0]),prep,pulse];
      // A primeira pose de retorno é breve. Os dois últimos desenhos no
      // ar continuam seguindo a altura e a velocidade da simulação.
      const r=m.recovery,tail=path.air?(r>=15?4:2):(r>=13?4:1);
      const release=path.post.slice(1);
      const finish=path.air?Array(tail).fill(null):tail===4&&path.end!=='passagem1'?
        ['passagem1','passagem1',path.end,path.end]:Array(tail).fill(path.end);
      post[k]=[path.post[0],...expose(release,r-tail-1,timing[1]),...finish];
      atlas[k]={name:pulse,b:cells[id]?.[i]};
    });
    for(const k of ['special','skill','rush','throw','air']){
      const d=moves[k==='air'?'special':k].startup;
      const seq=V.Pulso.score[id][k][0];
      tech[k]=[...expose(seq.slice(0,-1),d-1,timing[2]),seq[seq.length-1]];
    }
  }
  function cell(f,k,pre,t,len,original){
    const row=(pre?plan:retreat)[f.id]?.[k];
    return row?.length===len?row[t]??original:original;
  }
  function draw(c,f,key,name,b,img){
    const sheet=art[f.id],tile=tiles[f.id]?.[key];
    if(!tile?.b||tile.name!==name||!sheet?.naturalWidth)return false;
    c.drawImage(img,b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
    const [sx,sy,w,h,x,y]=tile.b;
    c.drawImage(V.Prisma.fonte(sheet),sx,sy,w,h,x,y,w/3,h/3);
    return true;
  }
  V.ImpulsoElenco={plan,retreat,wind,art,cell,draw};
})();
