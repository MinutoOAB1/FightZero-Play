// Comandos de um quarto de círculo. Números seguem o teclado numérico com o rival à direita.
// O mesmo catálogo fornece o golpe enfileirado, a notação do HUD e as instruções da sala.
(()=>{
 'use strict';
 const V=globalThis.V;
 const lista=[
  {code:'236',key:'light',id:'special',where:'Chão ou ar'},
  {code:'236',key:'kickLight',id:'rush',where:'No chão'},
  {code:'214',key:'light',id:'skill',where:'No chão'},
  {code:'236',key:'heavy',id:'original',where:'No chão'},
  {code:'214214',key:'heavy',id:'estopim',where:'Chão · 3 níveis',only:0},
  {code:'214',key:'heavy',id:'titan',where:'Chão · 3 níveis',only:2},
  {code:'236236',key:'heavy',id:'super',where:'Super · 3 níveis'},
  {code:'214214',key:'kickHeavy',id:'team',where:'Convergência · 3 níveis'},
  {code:'236',key:'kickHeavy',id:'step',where:'1 nível · uma vez por combo'},
  {code:'214',key:'kickHeavy',id:'ruin',where:'Após 2 acertos no chão'},
  {code:'214',key:'kickHeavy',id:'fallFinish',where:'Após 2 acertos no ar'}
 ];
 const porId=Object.fromEntries(lista.map(m=>[m.id,m]));
 const strikes=['light','heavy','kickLight','kickHeavy'];
 const motionId=(id,k)=>k==='original'?'knee':k==='ruin'||k==='fallFinish'?'end':k;
 const titulo=(id,k)=>k==='step'?V.ruptura[id].step:V.moves[id][k==='original'?motionId(id,k):k]?.name;
 // No máximo quatro bordas por jogador, inclusive durante a pausa de impacto.
 const curto=18,duplo=34,fecho=7;
 function limpar(g,side){
   const team=g?.teams?.[side];
   if(team){
     team.gesto=null;
     team.last.left=team.last.right=-99;
   }
 }
 function estado(team,front,id){
   let t=team.gesto;
   if(!t||t.front!==front||t.id!==id)t=team.gesto={front,id,dir:0,line:[],time:[],last:0,corner:false};
   return t;
 }
 function inserir(t,d,now){
   const a=t.line,b=t.time;
   if(a.length===4){a.shift();b.shift()}
   a.push(d);b.push(now);t.last=now;
 }
 function giro(t,now){
   const a=t.line,b=t.time,n=a.length;
   if(n<2||now-t.last>fecho||a[n-2]!==2||a[n-1]===2||now-b[n-2]>curto)return '';
   const q=a[n-1]===6?'236':'214';
   return n===4&&a[0]===2&&a[1]===a[3]&&now-b[0]<=duplo&&b[1]-b[0]<=curto?q+q:q;
 }
 function ler(g,s,input,front){
   const team=g.teams[s],f=g.active(s),p=input.pressed||{},h=input.held||{},now=g.frame;
   const ator=V.idLutador(f);
   if(!V.labNames[ator]||s===1&&g.mode!=='versus'&&g.dummy!=='local'&&g.dummy!=='replay')return;
   if(!team.gesto?.line.length&&!team.gesto?.dir&&!input.turns?.length&&
      !(h.down||h.left||h.right||p.down||p.left||p.right)){
     if(team.gesto)team.gesto.travarDash=false;
     return;
   }
   const t=estado(team,front,ator),a=t.line,b=t.time;
   t.travarDash=false;
   const down=!!(h.down||p.down),l=!!(h.left||p.left),r=!!(h.right||p.right);
   const mask=(down?1:0)|(l?2:0)|(r?4:0);
   if(p.up||h.up||l&&r||p.taunt||p.pause||p.sol||p.team||p.special||p.tag||p.a1||p.a2){
     a.length=b.length=0;t.dir=mask;t.corner=false;return;
   }
   if(a.length&&now-t.last>curto)a.length=b.length=0;
   // A direção é relativa ao lutador. Preservar a ordem de vários toques
   // de teclado no mesmo passo de simulação, inclusive em um giro duplo.
   const lateral=(side)=>{
     const d=side===front?6:4;
     if(a.at(-1)===2&&now-t.last<=curto)t.travarDash=true;
     inserir(t,d,now);
   };
   if(input.turns?.length){
     for(const k of input.turns)if(k==='down')inserir(t,2,now);else lateral(k);
   }else{
     if(p.down||down&&!(t.dir&1))inserir(t,2,now);
     if(p.left||l&&!(t.dir&2))lateral('left');
     if(p.right||r&&!(t.dir&4))lateral('right');
   }
   // Baixo e lateral iniciados juntos e mantidos formam guarda estática.
   // Um passo anterior solto não a transforma em giro. Preserve o giro duplo.
   if(t.corner&&a.length>=2&&b.at(-1)===b.at(-2)&&now-t.last>=3&&giro(t,now).length!==6)
     a.length=b.length=0;
   // Deslizar da diagonal para a lateral termina o gesto sem nova borda.
   if(t.corner&&!down&&(l||r)&&((t.dir&6)===(mask&6))&&a.at(-1)!==2)t.last=now;
   t.corner=down&&(l||r);t.dir=mask;
   let key;
   for(const k of strikes)if(p[k]){
     if(key){a.length=b.length=0;return}
     key=k;
   }
   if(!key)return;
   // Permite ↓ + trás + botão no teclado, inclusive se as duas direções
   // vierem em ordem inversa no mesmo instante. Segurar defesa não repete.
   let code=giro(t,now);
   if(!code&&t.corner&&a.length>=2&&a.at(-1)===2&&a.at(-2)!==2&&now-b.at(-2)<=fecho){
     code=(front==='right'?r:l)?'236':'214';
   }
   a.length=b.length=0;
   if(!code||down&&!l&&!r)return;
   const m=lista.find(x=>x.key===key&&x.code===code&&(x.id!=='fallFinish'||f.y)&&(x.id!=='ruin'||!f.y)&&(x.only===undefined||x.only===ator));
   if(!m)return;
   const id=motionId(ator,m.id);
   if(f.endeavor&&(id==='step'||id==='end'))return;
   if(f.y&&['rush','skill','original','estopim','titan','ruin'].includes(m.id))return;
   if(!f.y&&m.id==='fallFinish')return;
   if(id==='step'||id==='end'){
     // As extensões só existem dentro de um combo confirmado.
     if(!f.landed||!f.move||f.move.ender||g.active(1-s).state!=='hit'||(id==='end'&&g.combo[s].hits<2))return;
     if(id==='step'&&!f.y&&f.move.id==='light'&&g.combo[s].hits<2)return;
   }
   // Não deixar os botões de um especial vazarem para uma projeção
   // no início da próxima sequência.
   team.last.left=team.last.right=team.last.light=team.last.kickLight=team.last.heavy=team.last.kickHeavy=team.last.special=-99;
   return {id,classic:m.id,front};
 }
 function notacao(id,direita,pad=false,side=0){
   const m=porId[id];
   if(!m)return '';
   const dir=(m.code[2]==='6')===direita?'right':'left';
   const label=k=>V.label(V.prefs[pad?'pad':'keys'][side][k][0]);
   const map=V.prefs.pad[side];
   const part=pad&&map.down[0]===13&&map[dir][0]===(dir==='right'?15:14)?(dir==='right'?'↓↘→':'↓↙←'):label('down')+' › '+label(dir);
   return (m.code.length===6?part+' › ':'')+part+' + '+label(m.key);
 }
 function setas(id,direita){
   const m=porId[id],part=(m.code[2]==='6')===direita?'↓↘→':'↓↙←';
   return m.code.length===6?part+' '+part:part;
 }
 V.Classico={lista,porId,ler,limpar,notacao,setas,titulo};
})();
