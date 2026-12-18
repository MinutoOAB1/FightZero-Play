// Trilhas em passos de simulação. Os recortes são locais, espelhados pela arena.
// Preparação, extensão, retorno, posição da ponta e compensação de apoio.
(()=>{
 'use strict';
 const V=globalThis.V,base=V.drawFighter,oldTip=V.Corpo.tip;
 const sheet=V.roster.map(({id})=>V.prancha('impulso_seis'+id,id));
 const tracks={...V.trilhasQuatro,
  0:{
   P2:['preparo0 preparo1 preparo2 preparo2 preparo3','ataque0 ataque1','ataque1 ataque2 preparo3 preparo1 light7 light8',135,158,21,'medium'],
   P3:['light1 medium1 gancho0 gancho0 martelo0 gancho0 gancho1','gancho2 gancho3','gancho3 gancho2 gancho1 ataque2 encaixe2 light7 light8',122,188,42,'launcher'],
   K1:['low1 nova40 nova41','nova42 nova42','nova42 nova44 low6 low7 low8',136,54,8,'low'],
   K2:['heavy0 heavy1 heavy2 heavy2 heavy3','circular circular','circular heavy3 heavy6 heavy7 heavy8',154,143,12,'heavy'],
   AP2:['ar0 airLight1 ar0 airLight3','ar1 airLight4','airLight5 airLight6 airLight7 airLight8',130,157,14,'airLight'],
   AK1:['airMedium1 airMedium2','airMedium3 airMedium4','airMedium3 airMedium6 airMedium7 airMedium8',124,127,11,'airMedium'],
   AK3:['axe0 axe1 axe2 axe2 axe3','axe4 axe5','axe5 axe6 axe7 axe8',154,71,12,'axe']
  },
  3:{
   P1:['nova26 nova27','nova28 nova28','nova27 nova29 nova25',126,174,8,'light'],
   P2:['nova30 nova31 nova31 nova32','nova33 attack1','attack2 nova32 nova34 light7 light8',128,164,24,'medium'],
   P3:['leves0 counter1 gancho0 gancho0 gancho0 gancho1','gancho2 gancho3','gancho3 gancho2 gancho1 counter3 light7 light8',111,184,45,'launcher'],
   K1:['chisel1 chisel2 chisel3','chisel4 chisel5','chisel5 chisel6 chisel7 chisel8',147,74,2,'low'],
   AP2:['airLight1 nova16 nova17','nova17 nova17','nova17 airLight6 airLight7 airLight8',104,188,25,'airLight'],
   AP3:['airLight0 airLight1 airLight2 airLight3','airLight5 airLight5','airLight5 airLight6 airLight7 airLight8',144,145,11,'airHeavy'],
   AK1:['airMedium1 airMedium2','airMedium3 airMedium3','airMedium6 airMedium7 airMedium8',125,125,5,'airMedium'],
   AK3:['airHeavy0 airHeavy1 airHeavy2 airHeavy3','airHeavy4 airHeavy5','airHeavy5 airHeavy6 airHeavy7 airHeavy8',143,105,18,'axe']
  }
 };
 for(const list of Object.values(tracks))for(const track of Object.values(list)){
   for(let n=0;n<3;n++)track[n]=track[n].split(' ');
 }
 const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
 function displacement(f,sep,route){
   if(f.id===2&&f.move.labStrike?.startsWith('K')&&!f.move.air)return 0;
   const a=f.t-f.move.startup,rec=a-f.move.active;
   const load=a<0?smooth((f.t+.25)/f.move.startup):rec<0?1:1-smooth((rec+.5)/f.move.recovery);
   const push=route[5]+Math.min(16,Math.max(-10,((sep??170)-170)*.37));
   return load*push;
 }
 // Mantém o rastro e o ponto de impacto na mão ou no pé correspondente.
 V.Corpo.tip=function(f,dist){
   const p=oldTip(f,dist),m=f.move;
   if(!p||!m?.labStrike)return p;
   const tag=m.air?'A'+m.labStrike:m.labStrike;
   const tr=tracks[f.id]?.[tag];
   if(!tr)return p;
   p.x=tr[3]+displacement(f,dist,tr);p.y=tr[4];p.key=tr[6];
   return p;
 };
 function paint(c,f,o,key,row){
   const m=f.move,age=f.t-m.startup,tail=age-m.active;
   if(m.air&&f.y<=0&&tail>=0)return false;
   const phase=age<0?0:tail<0?1:2;
   const u=phase===0?(f.t+.25)/Math.max(1,m.startup-1):phase===1?age/m.active:(tail+.5)/m.recovery;
   const names=row[phase];
   const name=names[Math.min(names.length-1,Math.floor(u*names.length))];
   const cell=age===-1?key:name;
   const b=V.seisFichas[f.id]?.[cell];
   const r=V.Pulso.records[f.id][name];
   const art=b?sheet[f.id]:r?.im;
   if(!art?.naturalWidth)return false;
   const hit=f.rupturaHit;
   let dx=displacement(f,o.separation,row);
   if(age===-2)dx-=4;
   if(hit&&phase===1){
     const elapsed=(V.game?.fight?.frame??hit.at)-hit.at;
     dx+=3.5*smooth((elapsed-hit.hold+1)/Math.max(1,hit.total-hit.hold));
   }
   c.save();
   c.translate(dx,0);
   if(age===-2)c.transform(1,0,.023,1,0,0);
   if(o.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   if(!b&&r.nova!==undefined){
     // O avanço de novaDraw já está incluído no deslocamento contínuo.
     if(phase===1&&!m.air)c.translate(r.nova===28?-14:r.nova===33?-17:-9,0);
     V.novaDraw(c,f,r.nova,art,o);
   }else{
     const box=b||r.b;
     c.drawImage(V.Prisma.fonte(art),box[0],box[1],box[2],box[3],box[4],box[5]+(b?0:1),box[6],box[7]);
   }
   c.restore();return true;
 }
 V.drawFighter=function(c,f,time,o={}){
   const m=f.move;
   if(f.state==='attack'&&m?.labStrike&&V.game?.page==='play'&&!Number.isInteger(f.study)){
     const tag=m.air?'A'+m.labStrike:m.labStrike;
     const row=tracks[f.id]?.[tag];
     if(row&&paint(c,f,o,tag,row))return;
   }
   // Mantém todas as fases já correspondentes ao membro correto na Eclipse.
   return base(c,f,time,o);
 };
 // Prepara os recortes mais usados durante o confronto, com a mesma chave
 // e o mesmo orçamento que a arena. As reservas continuam sob demanda.
 function aquecer(ids){
   const gpu=V.Eclipse?.skin;
   if(!V.prefs.eclipse||!V.Eclipse?.ready||!gpu?.tile)return;
   const ativos=[...new Set(ids)];
   // A transição para a arena é o último ponto seguro para subir as
   // texturas mais caras de Orun. Reservar memória para o resto da luta.
   const limite=Math.min(gpu.maxBytes*.68,gpu.bytes+20*1024*1024);
   if(ativos.includes(2)){
     const teto=gpu.maxBytes*.77;
     const preparar=(im,sx,sy,sw,sh)=>{
       if(!im||gpu.bytes+(sw+4)*(sh+4)*4>teto)return;
       const tex=gpu.tile({im,sx,sy,sw,sh,filter:'none',key:sx+'_'+sy+'_'+sw+'_'+sh+'_none'});
       gpu.renderer.texture.bind(tex.source,0);
     };
     const folha=V.Prisma.atual(sheet[2])?.lamina;
     const gestos=['K1','K2','K3','AK1','AK2','AK3'];
     if(folha)for(const fase of ['a','','p','q','v','b','u','r','s','f','h']){
       for(const gesto of gestos){
         const box=V.seisFichas[2]?.[gesto+fase];
         if(box)preparar(folha,box[0],box[1],box[2],box[3]);
       }
       if(fase==='a')V.Tita?.aquecer(preparar);
     }
   }
   for(const phase of [1,0,2])for(const key of ['K1','K2','K3','P2','P3','AK1','AK3','AP2']){
     for(const id of ativos){
       const track=tracks[id]?.[key];
       if(!track)continue;
       const name=phase===0?key:track[phase][0],b=V.seisFichas[id]?.[name];
       const record=V.Pulso.records[id][name],art=b?sheet[id]:record?.im;
       if(!art?.naturalWidth||!art.lamina||!(b||record.b))continue;
       const [sx,sy,sw,sh]=b||record.b;
       if(gpu.bytes+(sw+4)*(sh+4)*4>limite)return;
       gpu.tile({im:V.Prisma.fonte(art),sx,sy,sw,sh,filter:'none',key:sx+'_'+sy+'_'+sw+'_'+sh+'_none'});
     }
   }
 }
 V.seisArte={sheet,tracks,aquecer,displacement};
})();
