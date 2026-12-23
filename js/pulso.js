/* Pulso • montagem das sequências de luta usando os recortes originais de
   Ignição, Ascensão, Ruptura e Convergência. Poses em tempo de simulação,
   nunca pelo relógio da tela. Uma única chamada de desenho por corpo.
   Não troca a ficha de combate, a caixa ativa, o alvo ou o tempo dos golpes. */
(()=>{
 'use strict';
 const V=globalThis.V,drawBase=V.drawFighter;
 const {sin,cos,PI,min,max,abs,floor}=Math;
 const clamp=x=>min(1,max(0,x));
 const smooth=x=>(x=clamp(x),x*x*(3-2*x));
 const sin01=x=>sin(PI*clamp(x));
 const sample=(row,t)=>row[min(row.length-1,max(0,floor(t*row.length)))];
 const classes=['light','medium','heavy','low','knee','chisel','anti','launcher','airLight','airMedium','airHeavy','axe'];
 const fly={light:'airLight',medium:'airMedium',heavy:'airHeavy',axe:'axe'};
 const mass=[1,.94,1.24,.87,1.02,.94],tempo=[68,80,94,58,81,64];
 const records=V.roster.map(({id})=>{
   const book=Object.create(null),prefix=id?id+'_':'';
   // Vistas sobre as pranchas já pré-carregadas. Não há cópia de pixels.
   function index(k,sheet,boxes){
     boxes?.forEach((box,i)=>{
       if(box)book[k+i]={im:box[10]?V.Corpo.sheets[box[10]]:sheet,b:box};
     });
   }
   for(const k of [...classes,'elo'])index(k,V.Corpo.sheets[prefix+k],V.Corpo.atlas[prefix+k]);
   for(const k of ['curva','salto','passagem','ligacao','guarda','retomada','resposta','desvio','reacao'])
     index(k,V.Auge.sheets[k+id],V.Auge.frames[k+id]);
   for(const k of ['preparo','ataque','climax']){
     const tag='rito'+id+k;
     index(k,V.Posturas.sheets[tag],V.Posturas.atlas[tag]);
   }
   if(id){
     for(const k of ['leves','fortes','gancho','finais','corrida','esquiva']){
       const tag='uniao'+id+k;
       index(k,V.Integral.sheets[tag],V.Integral.atlas[tag]);
     }
     for(const k of ['attack','strike','guard','counter','move']){
       const tag='astro'+id+k;
       index(k,V.Constelacao.sheets[tag],V.mapaAstros[tag]);
     }
   }else{
     for(const [k,v] of Object.entries(V.Ruptura.cells))book[k]={im:v[0],b:v.slice(1)};
   }
   if(id===0||id===3){
     for(let n=0;n<85;n++)book['nova'+n]={im:V.sheets[id][2+floor(n/25)],nova:n};
   }
   return book;
 });
 function paint(c,f,o,name,x=0,y=0,a=0,pivot=0,stroke=null){
   const r=records[f.id][name];
   if(!r?.im?.naturalWidth)return false;
   c.save();
   if(f.passada?.impacto!=null||f.move?.air&&f.phase==='recovery')
     V.EclipseMov?.apoio(c,f,name,+name.at(-1));
   if(a){c.translate(x,y-pivot);c.rotate(a);c.translate(0,pivot)}
   else if(x||y)c.translate(x,y);
   if(r.nova!==undefined){
     if(!(f.id===3&&V.ImpulsoTecidoElenco?.nova?.(c,f,o,r.nova,r.im)))V.novaDraw(c,f,r.nova,r.im,o);
   }
   else{
     const b=r.b;
     if(o.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
     c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
     const img=V.Prisma.fonte(r.im);
     const ink=f.id?V.ImpulsoElenco:V.Impulso;
     const fabric=f.id?V.ImpulsoTecidoElenco:V.ImpulsoTecido;
     const composed=(stroke&&(V.Arrasto?.golpe(c,f,stroke,name)||ink?.draw(c,f,stroke,name,b,img)))||fabric?.draw(c,f,o,name,b,img);
     if(!composed)c.drawImage(img,b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7]);
   }
   c.restore();
   return true;
 }
 // Poses vizinhas escolhidas por contorno e apoio dos pés. O banco é
 // compilado uma única vez. A luva e o pé ativos continuam em Corpo 4/5.
 const links=[
   {"light":{},"medium":{"6":"elo4"},"heavy":{"0":"light1","1":"knee1"},"low":{"0":"chisel1","7":"salto8"},"knee":{"0":"launcher0"},"chisel":{"0":"anti1","7":"salto8"},"anti":{"0":"chisel0","1":"chisel1"},"launcher":{"0":"anti8","2":"salto0"},"airLight":{"0":"airHeavy6","7":"curva3"},"airMedium":{"6":"airLight8"},"airHeavy":{"1":"ar2","6":"airLight7"},"axe":{}},
   {"light":{"5":"heavy1","6":"medium0"},"medium":{"5":"light1"},"heavy":{"0":"medium7","6":"light6"},"low":{"0":"anti2","6":"elo3","7":"heavy0"},"knee":{"0":"light6","1":"chisel1","6":"chisel0","7":"chisel7"},"chisel":{"1":"light6","2":"launcher2","6":"low7"},"anti":{"6":"medium7"},"launcher":{"2":"anti2"},"airLight":{"6":"airMedium7"},"airMedium":{"7":"curva3"},"airHeavy":{"0":"axe7","6":"airLight6"},"axe":{"5":"salto5","6":"airHeavy7"}},
   {"light":{},"medium":{},"heavy":{"2":"light6","6":"anti1"},"low":{"0":"heavy7","5":"elo2"},"knee":{},"chisel":{},"anti":{"2":"chisel2","6":"chisel7"},"launcher":{"1":"elo3"},"airLight":{"2":"airMedium6"},"airMedium":{"6":"airLight1"},"airHeavy":{"0":"airMedium7","6":"axe7"},"axe":{"7":"airMedium7"}},
   {"light":{"2":"elo4"},"medium":{},"heavy":{"0":"anti0","1":"chisel6","2":"medium2"},"low":{"1":"chisel1","2":"anti2"},"knee":{"0":"elo0","6":"medium1","7":"chisel0"},"chisel":{"0":"light6","1":"anti2","6":"light1"},"anti":{"0":"light1","2":"medium2","6":"medium6","7":"medium7"},"launcher":{"1":"elo4"},"airLight":{"6":"airMedium7","7":"curva3"},"airMedium":{"6":"elo6"},"airHeavy":{"5":"airMedium2","6":"elo6"},"axe":{"0":"airLight0","5":"curva3"}},
   {"light":{"1":"chisel1"},"medium":{},"heavy":{},"low":{"0":"knee1","1":"chisel1","6":"chisel7"},"knee":{"0":"chisel7"},"chisel":{"0":"knee7","1":"light2"},"anti":{"0":"launcher1"},"launcher":{"0":"anti0","1":"light2","6":"chisel7"},"airLight":{},"airMedium":{"0":"airLight1"},"airHeavy":{"1":"airLight6","5":"axe0"},"axe":{"0":"airHeavy1","5":"salto3"}},
   {"light":{"2":"medium1"},"medium":{"6":"light7"},"heavy":{"2":"anti2","7":"light7"},"low":{"1":"knee1","2":"chisel6","6":"chisel7","7":"light8"},"knee":{"0":"low7","2":"low1"},"chisel":{"0":"light8","6":"knee1"},"anti":{"1":"chisel7"},"launcher":{"0":"anti7","2":"chisel1","5":"elo5","7":"anti0"},"airLight":{"2":"airMedium1","5":"airHeavy7"},"airMedium":{"5":"curva3"},"airHeavy":{"5":"salto4","7":"axe7"},"axe":{"0":"airLight1","6":"airMedium6"}}
 ];
 const enter={
   light:'passagem0',medium:'passagem1',heavy:'passagem1',low:'passagem1',
   anti:'passagem1',launcher:'passagem1',knee:'passagem3',chisel:'passagem1',
   airLight:'curva2',airMedium:'salto3',airHeavy:'curva3',axe:'curva2'
 };
 const settle={
   light:'passagem3',medium:'passagem0',heavy:'passagem3',low:'passagem1',chisel:'passagem1',
   anti:'passagem0',launcher:'passagem3',knee:'passagem0'
 };
 const routes=links.map((bank,id)=>{
   const list={};
   for(const key of classes){
     const source=bank[key],pre=[],post=[];
     // Somente a transição apropriada ao gesto. O quadro de maior
     // aceleração (3 para 4) permanece curto mesmo nos pesos pesados.
     for(let j=0;j<9;j++){
       if(j===4)continue;
       const path=j<4?pre:post;
       path.push(key+j);
       if(source[j])path.push(source[j]);
     }
     list[key]={pre,post,base:[key+0,key+1,key+2,key+3],short:[key+0,key+2,key+3],
       lead:[enter[key],...pre],end:settle[key],air:!settle[key]};
   }
   return list;
 });
 function airReturn(f){
   if(f.y<=42&&f.vy<0)return 'curva6';
   if(f.y<=95&&f.vy<0)return 'salto6';
   return f.vy>5?'salto3':f.vy>1?'curva2':f.vy>-3?'salto4':f.vy>-7?'curva3':f.vy>-12?'salto5':'curva4';
 }
 const airSettle=['curva3','ligacao2','curva4','curva5','salto6','curva4'];
 const plant=['curva7','salto7','curva8','salto0','salto8','passagem1','passagem0'];
 function landing(c,f,o){
   const a=f.passada?.impacto;
   if(a==null||a<0)return false;
   return paint(c,f,o,plant[min(a,6)],0,0);
 }
 function body(c,f,o,path,key,m){
   const id=f.id,a=f.t-m.startup,r=a-m.active;
   if(m.air&&f.y<=0&&landing(c,f,o))return true;
   // Preserve o desenho durante o hit stop e a extensão real das caixas.
   if(a>=0&&r<0)return false;
   const p=V.Corpo.pose(f,o.separation);
   if(!p||p.key!==key)return false;
   let name,x=p.dx,y=p.dy+1,angle=0;
   const air=path.air,load=mass[id],strong=key==='heavy'||key==='launcher'||key==='airHeavy'||key==='axe';
   if(a<0){
     if(f.rupturaFrom&&(p.index===0||f.t<2)&&(!id||a< -2))return false;
     const d=m.startup,t=f.t,u=t/d;
     const row=d<4?path.short:d<path.pre.length?path.base:d>=path.pre.length+2?path.lead:path.pre;
     // Distribuir a preparação sobre o pé de apoio. O último gesto de
     // preparação antecipa o contato e nunca é pulado pelo arredondamento.
     name=sample(row,(t+.5)/d);
     if(a===-1)name=key+3;
     const q=sin01(u)**2;
     x-=(air?4:strong?4:2.7)*q*load;
     if(air){angle=-q*(strong?.084:.048);y-=q*(strong?3.8:1.9)}
   }else{
     const v=r/max(1,m.recovery);
     const elapsed=(r+.5)/m.recovery;
     // Depois do último quadro ativo, uma extensão breve e recolhimento
     // contínuo. No ar o fim depende de onde o lutador está no salto.
     const tail=air?(m.recovery>=15?4:2):(m.recovery>=13?4:1);
     const last=m.recovery-tail;
     if(r>=last){
       name=air?(tail>=4&&r<last+2&&f.y>95?airSettle[id]:airReturn(f)):
         tail===4&&r<last+2&&path.end!=='passagem1'?'passagem1':path.end;
     }else{
       // Se a extensão 5 já foi exibida na janela ativa, um passo de
       // acompanhamento basta. Evita outro congelamento após o contato.
       const extended=V.Caixas.gesto(id,key,m.active-1,m.active)===5;
       const hold=extended?1:min(3,max(1,floor(last/path.post.length)));
       const u=r<hold?0:(1+(path.post.length-1)*(r-hold+.5)/max(1,last-hold))/path.post.length;
       name=sample(path.post,u);
     }
     const q=sin01(elapsed);
     if(air){angle=q*(strong?.082:.039);y+=q*(strong?3:1.8);x+=q*2.1}
     else x-=load*(strong?2.8:1.3)*sin01((v-.3)/.7);
   }
   if(id?V.ImpulsoElenco:V.Impulso){
     const pre=a<0,t=pre?f.t:r,len=pre?m.startup:m.recovery;
     name=id?V.ImpulsoElenco.cell(f,key,pre,t,len,name):V.Impulso.cell(key,pre,t,len,name);
     // O peso recua na pose curta de antecipação e volta ao eixo no contato.
     // A primeira metade dos elos de combo continua a cargo de Corpo.
     if(a===-2){
       const thrust=anticipation[id];
       if(air)angle-=.028*thrust;
       else{
         // Um único passo. Incline a guarda sobre o pé de apoio, sem arrastá-lo.
         c.save();
         c.transform(1,0,(strong?.041:.026)*thrust,1,0,0);
         const shown=paint(c,f,o,name,x,y,angle,115);
         c.restore();
         return shown;
       }
     }
     return paint(c,f,o,name,x,y,angle,115,a===-1?key:null);
   }
   return paint(c,f,o,name,x,y,angle,115);
 }

 const anticipation=[1,.87,1.24,.84,.92,1.05];
 // Cada linha tem preparação, ação e recuperação. O relógio é o da
 // própria técnica, inclusive em contragolpes e cancelamentos.
 const score=[
  {
   special:['passagem1 encaixe1 medium2 nova76 nova77 nova78','nova79 medium5','medium6 encaixe2 elo4 medium7 encaixe1 light0 passagem0'],
   rush:['passagem1 preparo0 preparo1 nova80 impulso0 nova81 nova82','nova83 nova83 encaixe3','encaixe2 nova82 nova84 nova19 salto0 passagem1 passagem3 light8'],
   skill:['salto0 ascendente0 launcher2 gancho0 nova46 gancho1','nova48 gancho3 ascendente2','launcher6 launcher7 gancho2 gancho1 ascendente1 ascendente3 passagem1 light8'],
   throw:['passagem1 passagem4 nova60','nova61','nova62 nova63 nova64 salto0 passagem1 passagem0']
  },
  {
   special:['guard3 ataque2 passagem0 passagem4 leves0 ligacao0','strike3','strike3 ataque0 passagem7 leves1 ligacao0 passagem4 guard3 guard1'],
   rush:['guard2 leves0 leves2 leves3 attack1 medium3','strike1 leves3','attack1 leves1 passagem4 guard3 passagem0 guard2 guard1'],
   skill:['guard2 preparo0 passagem4 ligacao0 passagem5 passagem8','strike3','strike3 ataque0 ligacao0 passagem4 leves0 attack0 guard3 guard0']
  },
  {
   special:['guard1 leves0 leves1 elo4 light2 leves3 light3','strike1 light4 light5','gancho1 leves2 leves1 elo3 guard2 passagem1 guard1 guard0'],
   rush:['guard1 light1 leves0 passagem1 desvio4 corrida0 corrida1 corrida3','strike3 corrida0 strike3','corrida3 corrida0 leves0 low1 chisel1 passagem1 passagem0 guard2 guard0'],
   skill:['guard3 preparo0 preparo1 preparo2 chisel2 passagem5 passagem8 ataque2','strike2','ataque1 ataque0 preparo1 preparo0 leves0 guard2 passagem1 guard3']
  },
  {
   special:['nova75 nova76 nova77 nova37','nova78 nova79 nova38','nova78 nova37 nova39 nova35 nova29 passagem0'],
   rush:['passagem1 nova80 nova10 nova11 nova84','nova42 nova43','nova42 nova84 nova41 nova44 nova4 nova0 passagem0'],
   skill:['nova65 nova76 nova77 nova82','nova67 nova68 nova83','nova69 nova19 nova84 nova41 nova44 nova4 salto8 passagem0'],
   throw:['passagem1 passagem4 nova60','nova61','nova62 nova63 nova64 salto0 passagem1 passagem0']
  },
  {
   special:['guard3 leves2 leves1 ataque0 attack1','strike1 leves1','attack1 leves1 leves2 passagem4 guard3 guard1'],
   rush:['guard3 preparo0 corrida0 corrida3 preparo2 ataque0','strike0 light4','leves1 attack1 leves2 guard2 passagem1 guard3 guard0'],
   skill:['leves2 preparo3','strike3 finais1 ligacao1 ataque3 strike3','finais1 passagem7 ligacao1 passagem4 passagem3 leves2 guard2 guard1 guard0']
  },
  {
   special:['guard2 preparo0 preparo1 attack0 leves1 gancho1','strike2','strike2 gancho1 leves1 preparo1 passagem1 guard3 guard2 guard0'],
   rush:['guard3 preparo0 preparo1 preparo2 passagem5 passagem8 ataque2','strike3','ataque2 passagem8 passagem5 preparo2 preparo1 attack0 passagem0 guard3 guard0'],
   skill:['guard2 ligacao0 leves2 attack1 gancho1','strike2 leves1','attack1 leves1 passagem7 guard3 passagem0 guard1 guard0']
  }
 ];
 const aerial=['curva2 elo6 airLight2 airLight3','airLight4 airLight5','airLight6 airLight7 airLight8 curva2 salto4 curva3 salto5'];
 // Comandos aéreos conservam os pés recolhidos. Cada desenho de saída
 // segue a fase real de voo em vez de gastar o restante da ficha no chão.
 const arc=[
   ['ar0 airLight1 airLight2 airLight3','ar1 airLight5','airLight6 ar0 airLight7 airLight8 curva3 curva4'],
   aerial,
   ['curva2 airMedium1 airMedium2 airMedium3','airMedium4 airMedium5','airMedium6 airMedium7 airMedium8 curva3 curva4'],
   ['nova65 nova66 nova67 airMedium3','nova68 airMedium4','airMedium5 airMedium6 nova69 airMedium7 curva3 curva4'],
   aerial,aerial
 ];
 function compile(row,id,action){
   return row.map(line=>{
     const names=line.split(' ');
     for(const name of names)if(!records[id][name])throw Error('Pulso '+id+' / '+action+' / '+name);
     return names;
   });
 }
 for(const {id} of V.roster){
   const moves=score[id];
   moves.air=arc[id];
   if(!moves.throw)moves.throw=['guard3 passagem4 passagem7','passagem7','passagem4 passagem5 passagem8 passagem2 resposta1 passagem5 passagem4 guard3 guard0'];
   for(const name in moves)moves[name]=compile(moves[name],id,name);
 }
 function technique(c,f,o,m,row){
   if(m.air&&f.y<=0&&landing(c,f,o))return true;
   const a=f.t-m.startup,r=a-m.active,id=f.id;
   const pre=a<0,active=!pre&&r<0;
   const phase=pre?0:active?1:2;
   const t=pre?f.t:active?a:r;
   const len=pre?m.startup:active?m.active:m.recovery;
   const v=(t+.5)/len,w=(t+1)/len;
   let name=sample(row[phase],v);
   if(pre){
     const prep=id
       ? V.ImpulsoElenco?.wind?.[id]?.[m.air&&m.id==='special'?'air':m.id]
       : V.Impulso?.wind[m.air?'air':m.id];
     if(prep?.length===len)name=prep[t];
   }
   if(m.air&&!pre&&!active&&v>.75)name=airReturn(f);
   const weight=mass[id],drive=m.id==='rush'?8:m.id==='throw'?3:m.anti?5:6;
   // Impulso até a extensão, uma pequena soltura, retorno ao eixo.
   let x=pre?drive*smooth(w)-weight*4*sin01(w):active?drive+2*sin01(v):drive*(1-smooth(v*1.7));
   const pitch=m.air?-.068*sin01(v)*(pre?1:-1):0;
   // A arte de Ascensão já compensa 15 unidades nos quadros de extensão.
   if(active&&!m.air&&records[id][name]?.nova>=75)x-=9;
   if(id===3&&m.id==='skill'&&active)x+=4;
   return paint(c,f,o,name,x,m.air?-sin01(v)*3:0,pitch,117);
 }

 const support=['rush','special','rush','rush','special','special'];
 const alt=['skill','skill','skill','skill','skill','rush'];
 const arrival=['corrida2','corrida3','corrida0','salto0','curva8','salto8','passagem1','passagem0'];
 const depart=['passagem1','passagem2','desvio8','desvio9','desvio10','desvio11'];
 const lowHold=['salto7','curva7','curva8','curva7'];
 const guardCycle=[0,0,0,1,1,0,0,0,0,0,1,0];
 function resting(c,f,o){
   const s=f.state,id=f.id,step=f.passada;
   if(s==='enter'||s==='exit'){
     return paint(c,f,o,sample(s==='enter'?arrival:depart,f.t/max(1,f.t+f.remaining)));
   }
   if(s==='idle'&&step?.impacto!=null&&step.impacto<7)return landing(c,f,o);
   if(!id&&s==='idle'&&f.rupturaBrake&&!f.y&&!step?.rise&&!step?.release)
     return paint(c,f,o,f.rupturaBrake>=4?'passos3':f.rupturaBrake>=2?'ascendente3':'passos2',-f.rupturaBrake,1);
   if(id&&s==='idle'&&f.rupturaBrake&&!f.y&&!step?.rise&&!step?.release)
     return paint(c,f,o,f.rupturaBrake>2?'esquiva3':f.rupturaBrake===2?'attack0':'guard2',-f.rupturaBrake,0);
   // O ápice usa a mesma prancha de salto na subida e na queda. Intercalar
   // a base do soco aéreo aqui estendia as pernas por apenas dois quadros.
   if(f.y||step?.move||f.rupturaRun||f.vx)return false;
   // O balanço de guarda só ocorre parado. Nenhum passo em movimento é
   // substituído, inclusive ao caminhar de costas com a defesa armada.
   if((s==='guard'||s==='guardLow'||s==='crouch')&&f.t>=5){
     const period=s==='crouch'?floor(tempo[id]*.52):tempo[id],u=(f.t-5)%period/period;
     const shift=sin(u*2*PI);
     const name=s==='crouch'?sample(lowHold,u):'guarda'+((s==='guardLow'?6:3)+sample(guardCycle,u));
     return paint(c,f,o,name,shift*1.3,0,shift*.006);
   }
   return false;
 }
 function render(c,f,o){
   const id=f.id,m=f.move;
   if(!(f.state==='attack'||f.state==='throw')||!m)return resting(c,f,o);
   if(m.cost||m.ender||m.id==='sol'||m.id==='team')return false;
   const key=m.air?fly[m.id]:m.id;
   const path=routes[id][key];
   if(path&&V.Corpo.enabled)return body(c,f,o,path,key,m);
   const action=m.id==='assist'?support[id]:m.id==='alt'?alt[id]:m.air&&m.id==='special'?'air':m.id;
   const row=score[id][action];
   return row?technique(c,f,o,m,row):false;
 }
 V.drawFighter=function(c,f,time,o={}){
   if(V.game?.page==='play'&&(o.style??V.prefs.style)===0&&V.prefs.cel!==false&&
      !Number.isInteger(f.study)&&records[f.id]&&render(c,f,o))return;
   return drawBase(c,f,time,o);
 };
 V.Pulso={routes,score,records,plant,arrival,depart,lowHold,guardCycle,tempo};
})();
