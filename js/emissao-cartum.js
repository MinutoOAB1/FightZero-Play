// Sala R17. Pontos de emissão medidos no recorte de cada pose, antes de
// espelhar a arte. Apenas a apresentação consome estas coordenadas.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 // UV do centro da luva ou espaço entre as palmas no recorte já aparado.
 // A posição y do Canvas cresce para baixo. Todos os dados são locais até
 // a conversão final para sala, assistência ou plano da técnica.
 const pontos={
   canal0:[.369,.448],canal1:[.558,.431],canal2:[.772,.340],
   canal3:[.846,.314],canal4:[.931,.262],canal5:[.922,.262],
   ligar0:[.770,.264],ligar1:[.782,.278],ligar2:[.934,.383],ligar3:[.914,.245],
   ligar4:[.358,.356],ligar5:[.898,.239],
   ataque0:[.822,.227],ataque1:[.944,.221],ataque2:[.349,.427],
   ataque3:[.941,.232],ataque4:[.929,.295],ataque5:[.789,.048],
   cinema0:[.792,.272],cinema1:[.355,.530],cinema2:[.935,.293],
   cinema3:[.944,.303],cinema4:[.787,.045],cinema5:[.933,.927],
   andar3:[.943,.334],andar4:[.914,.195],andar5:[.865,.312],perna5:[.943,.285],
   atitude2:[.890,.452],atitude4:[.939,.375],perna0:[.832,.204],
   baixo0:[.877,.258],baixo1:[.937,.397],baixo5:[.896,.325],
   voo4:[.935,.274],voo5:[.94,.268],salto2:[.935,.266],salto3:[.933,.358],salto4:[.889,.305],salto5:[.616,.938],
   tecnica3:[.759,.049],tecnica5:[.928,.541]
 };
 const ids=new Set(['special','rush','skill','super','link','team','estopim','ruin','fallFinish','assist','alt']);
 const on=()=>C.on&&!!C.books?.[0]?.cinema3;
 function gesto(f){
   if(f.id!==0)return;
   const m=f.move;
   if(m.id==='special'&&!m.air&&C.books[0]?.canal0){
     const t=f.t,x=t-m.startup,back=x-m.active;
     if(x<0)return x< -5?'canal0':x< -3?'canal1':x< -2?'canal2':x< -1?'canal3':'canal4';
     return back<2?'canal5':back<5?'canal4':back<8?'canal3':back<11?'canal2':back<14?'ataque0':'ligar0';
   }
   if(m.id==='estopim'){
     const t=f.t,x=t-m.startup,d=V.rules.estopim.dashAt;
     if(t<6)return 'cinema0';
     if(t<31)return 'cinema1';
     if(t<=d)return C.books[0]?.canal0?(t<d-2?'canal0':'canal1'):'ligar4';
     if(x<0)return x<=-3?'andar3':x===-2?'perna5':'cinema2';
     if(x<11)return 'cinema3';
     return x<16?'cinema2':x<22?'ataque2':x<28?'ataque0':'ligar0';
   }
 }
 function medir(f,key,options={separation:240}){
   const uv=pontos[key]||C.uv16?.[key];
   if(!uv)return;
   const q=C.enquadrar(f,options,[key]);
   return {key,x:q.x+q.w*uv[0],y:q.y+q.h*uv[1]};
 }
 const cache=new WeakMap();
 function local(f){
   if(f.id!==0||!on()||!ids.has(f.move?.id)||f.state!=='attack')return;
   const d=V.game?.fight?.active(1-f.side);
   const separation=d?Math.abs(d.x-f.x):240;
   const prev=cache.get(f);
   if(prev&&prev.m===f.move&&prev.t===f.t&&prev.y===f.y&&prev.dist===separation)return prev.p;
   const o={separation},key=C.select(f,o)?.[0],p=medir(f,key,o);
   cache.set(f,{m:f.move,t:f.t,dist:separation,y:f.y,p});return p;
 }
 function arena(f){
   const p=local(f);if(!p)return;
   const reserva=f.move.id==='assist'||f.move.id==='alt'||V.game?.fight?.assists?.includes(f);
   const s=reserva ? .92 : 1;
   return {x:f.x+f.dir*p.x*s,y:-f.y+p.y*s-(reserva?9:0)};
 }
 function estopim(f,m,t,k){
   if(!on()||f.id!==0)return;
   const forte=medir(f,'cinema3');
   const contato={x:938+k*forte.x,y:720+k*forte.y};
   const p=local(f);
   if(t>=125)m.mao=contato;
   else if(p)m.mao={x:(t<115?395:m.x)+k*p.x,y:720+k*p.y};
   return contato;
 }
 C.emissao={local,arena,gesto,estopim};
})();
