// Animações em coordenadas locais. As chaves sem recorte novo usam os atlas da Eclipse 3.
(()=>{
 'use strict';
 const V=globalThis.V,elenco=V.trilhasQuatro={};
 for(const id of [1,2,4,5]){
   const n=id===1,o=id===2,s=id===4,i=id===5;
   const list=elenco[id]={};
   const rota=(key,inicio,ativo,volta,x,y,dx,membro)=>list[key]=[inicio,ativo,volta,x,y,dx,membro];
   if(!o)rota('K1','low0 low1 low1 low2 low3','low4 low5','low5 low6 low7 low8',n?193:s?187:167,n?33:s?28:43,n?4:6,'low');
   if(n||s){
     rota('K2','leves0 fortes0 fortes0 fortes2 fortes0','fortes1 fortes1','fortes1 fortes2 fortes0 leves0 light7 light8',n?138:132,n?140:157,n?31:19,'heavy');
     rota('K3','light0 leves0 fortes0 fortes0 fortes2 fortes2 fortes0','strike2 strike2','strike2 fortes2 fortes0 fortes0 leves0 light7 light8',n?106:138,191,n?52:32,'heavy');
   }
   if(i){
     for(let j=o?1:2;j<=3;j++){
       const key='K'+j,prep=j===1?'guard0 base0 base1':'light0 guard0 guard0 base0 base1 base1';
       rota(key,prep,key+'a '+key+'b',key+'b '+key+'r base1 base0 guard0 light7 light8',o?[0,132,150,144][j]:j===2?135:125,o?[0,48,116,155][j]:j===2?117:169,j===1?4:j===2?14:20,j===1?'low':'heavy');
     }
   }
   // O golpe de braço original de Orun no ar já corresponde ao soco médio.
   if(!o)rota('AP2','airLight0 airLight1 airLight2 airLight3','airLight5 airLight4','airLight5 airLight6 airLight7 airLight8',n?144:s?140:110,n?165:s?174:144,23,'airLight');
   if(o){
     for(const air of [false,true])for(let j=1;j<=3;j++){
       const key=(air?'AK':'K')+j;
       const seq=str=>[...str].map(n=>key+n).join(' ');
       const intro=air?'salto3 ':j===1?'guard0 ':'light0 guard0 ';
       const end=air?' salto3 salto4':' guard0 light7 light8';
       rota(key,intro+seq(j===1?'pquv':'pqquuvv'),seq('aab'),seq('brsfhp')+end,
         air?[0,148,174,177][j]:[0,151,177,184][j],air?[0,100,149,72][j]:[0,48,116,155][j],
         air?j*5:0,air?'airMedium':j===1?'low':'heavy');
     }
   }else{
     rota('AK1','airMedium0 airMedium1 airMedium2','airMedium3 airMedium3','airMedium3 airMedium6 airMedium7 airMedium8',n?144:s?132:112,124,1,'airMedium');
     // O médio aéreo dos três já usa a perna em extensão.
     if(s)rota('AK3','ligacao2 airMedium2 airMedium3 fortes0 fortes0','fortes1 fortes1','fortes2 airMedium6 airMedium7 airMedium8',132,156,24,'airMedium');
     else rota('AK3','axe0 axe1 axe2 axe2 axe3','axe4 axe5','axe5 axe6 axe7 axe8',n?150:141,n?55:87,16,'axe');
   }
 }
})();
