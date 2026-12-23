// R37 • Lume. A rota é independente do renderizador e usa passos de 1/60 s.
// Os registros das poses são os do jogo. Só o eixo de apoio muda no espaço do palco.
(()=>{
 'use strict';
 const V=globalThis.V??={};
 const hits=[49,76,104,110,115,120,125,129,133,137,141,145,149,153,157,216];
 const duration=306,launch=240;
 // A posição da frente da luva na célula não inclui a extensão da tinta de velocidade.
 const pontos={ataque3:[.973,.262],direto2:[.974,.392],golpe1:[.963,.270],encaixe1:[.881,.116],golpe4:[.967,.062]};
 // Índice da pose de contato, recuo de preparação, tempo da pausa, tempo do smear.
 const golpes=[
   ['ataque3','ataque2',4,2],['golpe1','golpe0',4,2],
   ['direto2','direto1',2,2],['ataque3','ligar3',2,1],
   ['golpe1','golpe0',2,1],['direto2','direto1',2,1],
   ['encaixe1','ataque2',2,1],['ataque3','ligar3',2,1],
   ['direto2','direto1',2,1],['golpe1','golpe0',2,1],
   ['ataque3','ataque4',2,1],['direto2','direto1',2,1],
   ['ataque3','ligar3',2,1],['golpe1','golpe0',2,1],
   ['direto2','direto1',2,1],['golpe4','golpe0',24,2]
 ];
 const lua=[
   [0,'folego0'],[4,'ligar0'],[7,'cinema0'],[10,'gesto2'],[13,'atitude0'],[17,'atitude1'],
   [26,'atitude2'],[31,'ligar4'],[34,'pique3'],[39,'pique0'],[41,'pique1'],[43,'arranque1'],[45,'cinema1'],
   [53,'ataque4'],[54,'arranque1'],[56,'pique2'],[58,'arranque4'],[60,'arranque5'],[64,'pique3'],
   [67,'pique0'],[69,'pique1'],[71,'arranque1'],[73,'ataque2'],
   [80,'ataque4'],[81,'arranque1'],[83,'pique1'],[85,'pique2'],[87,'arranque4'],
   [89,'arranque5'],[93,'pique3'],[95,'pique0'],[97,'pique1'],[99,'cinema1'],[101,'direto1'],
   [106,'soltar0'],[107,'ataque2'],[112,'ataque4'],[117,'ligar3'],[122,'soltar0'],
   // Recolhe o direto, puxa o braço, abre o peito para o grito e carrega nos joelhos.
   [159,'soltar0'],[161,'ligar3'],[164,'ataque2'],[167,'ligar4'],[170,'golpe0'],
   [174,'pausa4'],[179,'atitude2'],[188,'atitude3'],[192,'ligar4'],[196,'baixo5'],
   [200,'encaixe0'],[205,'salto0'],[210,'baixo5'],
   // A tabela de golpes assume em 213. No lançamento a luva continua subindo.
   [240,'golpe4'],[246,'tecnica3'],[252,'encaixe5'],[258,'voo4'],[264,'salto5'],
   [271,'baixo5'],[279,'baixo0'],[285,'ligar0'],[293,'folego0']
 ];
 const rival=[
   [0,'folego0'],[49,'defesa2'],[53,'defesa1'],[59,'defesa2'],[68,'baixo0'],[72,'ligar0'],
   [76,'defesa2'],[80,'defesa1'],[85,'defesa2'],[94,'baixo0'],[99,'folego0'],
   [104,'defesa2'],[111,'defesa1'],[114,'defesa2'],[122,'baixo0'],[124,'ligar0'],[126,'defesa1'],[128,'defesa2'],
   [138,'defesa1'],[140,'defesa2'],[150,'defesa1'],[152,'defesa2'],
   [214,'baixo0'],[215,'ligar0'],[216,'defesa1']
 ];
 const percurso=[
   [0,660],[30,660],[34,652],[38,651],[40,664],[43,726],[45,794],[47,844],[48,868],
   [49,880],[52,880],[53,937],[54,1038],[55,1161],[56,1262],[57,1320],[58,1349],
   [60,1375],[62,1380],[65,1380],[67,1371],[69,1354],[71,1326],[73,1305],[74,1284],
   [75,1273],[76,1265],[79,1265],[80,1202],[81,1090],[82,959],[83,845],[84,759],
   [85,705],[87,669],[89,655],[91,651],[94,660],[96,676],[98,727],[100,796],[102,839],
   [103,858],[104,869],[105,869],[108,852],[110,857],[111,857],[113,865],[115,879],[116,879],
   [118,880],[120,888],[121,888],[123,890],[125,930],[126,933],[127,906],[129,883],[130,883],
   [131,896],[133,905],[134,905],[135,902],[137,909],[138,909],[139,905],[141,900],[142,900],
   [143,912],[145,922],[146,922],[147,915],[149,912],[150,912],[151,925],[153,935],[154,935],
   [155,934],[157,940],[158,940],[161,931],[165,923],[170,923],[174,922],[188,922],[192,920],
   [196,919],[200,919],[205,918],[209,920],[211,925],[213,952],[214,990],[215,1028],
   [216,1057],[239,1057],[246,1072],[252,1082],[264,1089],[270,1089],[279,1085],[289,1082]
 ];
 const recoil=[
   [0,1070],[51,1070],[53,1084],[57,1098],[61,1101],[75,1101],[79,1101],[82,1071],
   [85,1048],[90,1034],[96,1030],[103,1030]
 ];
 for(let i=2;i<15;i++){
   const x=1030+(i-2)*6.5,t=hits[i];
   recoil.push([t,x],[t+1,x+7]);
   if(i<14)recoil.push([t+3,x+5]);
 }
 recoil.push([213,1115],[216,1120],[239,1120]);
 const rise=[[0,0],[214,0],[215,1],[216,2],[239,2],[243,30],[247,48],[252,55],[256,51],[262,36],[267,18],[271,0]];
 const indexAt=(t,rows)=>{let i=rows.length-1;while(i>0&&rows[i][0]>t)i--;return i};
 function pos(t,rows){
   const i=indexAt(t,rows),a=rows[i],b=rows[i+1];
   return Math.round(b?a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]):a[1]);
 }
 function plan(t){
   for(let i=0;i<hits.length;i++){
     const [key,pre,hold,ink]=golpes[i],dt=t-hits[i];
     if(dt< -ink-1)break;
     if(dt===-ink-1)return {key:pre,index:i,smear:false,hit:false};
     if(dt>=-ink&&dt<hold)return {key,index:i,smear:dt<0,hit:dt===0};
   }
   return {key:lua[indexAt(t,lua)][1],index:-1,smear:false,hit:false};
 }

 // Coordenadas de referência do motor. A arena faz a translação e o espelhamento.
 function route(t){
   return {
     x:pos(t,percurso),y:pos(t,rise),dir:t<58||t>=87?1:-1,
     bx:pos(t,recoil),by:0,bdir:t<58||t>=86?-1:1
   };
 }

 // Centro da luva nas células da carga, medido a partir da sola de apoio.
 // As partículas e o corpo acompanham o mesmo desenho, sem interpolar o punho.
 const carga={
   direto2:[122,147],soltar0:[103,144],ligar3:[73,176],ataque2:[48,173],
   ligar4:[-28,131],golpe0:[-30,143],pausa4:[-40,164],atitude2:[-57,136],
   atitude3:[-56,161],baixo5:[25,130],encaixe0:[-29,103],salto0:[-26,96],
   golpe4:[103,246]
 };
 function luva(t){
   if(t<157||t>=launch)return null;
   const {x,y}=route(t),[dx,dy]=carga[plan(t).key];
   return {x:x+dx,y:y+dy};
 }

 // O elenco usa três atlas com nomes diferentes para uma mesma reação.
 const elenco={folego0:'q60',ligar0:'q60',defesa1:'q26',defesa2:'q27',baixo0:'q1'};
 const endeavor={folego0:'e0',ligar0:'e0',defesa1:'e62',defesa2:'e61',baixo0:'e12'};
 // Registros em unidades de palco. O sétimo contato encontra a guarda aberta
 // a distâncias diferentes nos sete desenhos. A correção não move a pushbox.
 const ajusteSetimo=[0,37,0,17,43,27,0];
 const alturaFinal=[0,14,0,13,6,23,0];
 function reacao(f,t){
   const k=rival[indexAt(t,rival)][1];
   if(f.endeavor||f.id===6)return endeavor[k];
   if(t>=216&&(f.id===4||f.id===5))return 'q149';
   return f.id===0||f.id===3?k:elenco[k];
 }
 function frame(f){
   const p=f.pose37,C=V.Cartum;
   if(!p||!C?.books?.[f.endeavor?6:f.id]?.[p.key])return null;
   const q=C.enquadrar(f,{separation:288},[p.key]);
   if(p.dx)q.x+=p.dx;
   const ink=p.smear&&C.Velocidade?.comuns?.[f.id]?.[p.key];
   if(ink)q.im=ink.im;
   return q;
 }
 const draw=V.drawFighter;
 if(draw)V.drawFighter=function(c,f,t,o={}){
   const C=V.Cartum;
   if(!f.pose37||!C?.on)return draw.apply(this,arguments);
   const q=frame(f);
   if(!q)return draw.apply(this,arguments);
   const {key,im,x,y,sw,sh,w,h}=q,smear=!!f.pose37.smear;
   const b=[0,0,sw,sh,x,y,w,h];
   if(o.mirrorSkin){c.save();c.filter='hue-rotate(144deg) saturate(1.2)'}
   if(f.pose37.frozen||!C.tecido23?.draw(c,f,im,b,key,smear))c.drawImage(im,...b);
   if(o.mirrorSkin)c.restore();
   (C.last??=[])[f.side]={key,x,y,w,h,origem:key,smear};
   return true;
 };
 function release(f){delete f.pose37;delete f.impact37;}

 // a e b são exclusivamente as cópias de desenho fornecidas pela arena.
 // A partir de launch a trajetória da vítima pertence à física normal da queda.
 function pose(t,a,b){
   if(t<0||t>=duration){release(a);release(b);return null}
   const q=plan(t),{x,y,dir,bx,by,bdir}=route(t),prev=route(Math.max(0,t-1));
   const id=b.endeavor?6:b.id;
   if(q.key==='encaixe1')q.dx=ajusteSetimo[id]||0;
   if(id===3&&q.key==='direto2'&&t>=132)q.dx=8;
   if(q.smear&&V.movimentoReduzido?.())q.smear=false;
   const ativo=t>=39&&t<launch;
   const dt=q.index>=0?t-hits[q.index]:0;
   const move=ativo?V.moves?.[3]?.light:null;
   Object.assign(a,{x,y,dir,vx:x-prev.x,vy:y-prev.y,pose37:q,
      state:ativo?'attack':'idle',move,t:move?Math.max(0,move.startup+dt):t,
      phase:ativo?(q.index===-1?'recovery':dt<0?'startup':'active'):null,landed:false,grip:null,lancamento:null,passada:null});
   if(t<launch){
     const frozen=t>=158&&t<214||t>=216;
     const dy=t>=216?alturaFinal[id]||0:0,dx=t>=216&&id===5?-14:0;
     Object.assign(b,{x:bx,y:by,dir:bdir,vx:frozen?0:bx-prev.bx,vy:by-prev.by,
       pose37:{key:reacao(b,t),frozen,dx,dy},t:Math.max(0,(frozen?(t>=216?216:158):t)-49),
       state:t<49?'idle':'hit',move:null,phase:null,grip:null,lancamento:null,passada:null});
   }else release(b);
   const box=frame(a),uv=pontos[q.key]||[.58,.36];
   const result={...q,dir,x:x+dir*(box?box.x+uv[0]*box.w:0),y:y-(box?box.y+uv[1]*box.h:-170)};
   if(t>=158&&t<216)Object.assign(result,luva(t));
   a.impact37=q.hit?result:null;
   return result;
 }
 V.Lume37={hits,duration,launch,pose,release,frame,route,luva,alturaFinal:id=>alturaFinal[id]||0};
})();
