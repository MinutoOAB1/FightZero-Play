// Posturas de transição, provocação e entrada. A posição é apenas de cena.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 C.duracao=72;
 C.abrir=g=>C.on&&g.mode==='training'&&V.prefs.intros&&!V.movimentoReduzido()&&
   C.dupla(g.stage,g.fight);
 C.entrar=fight=>{
   const g=V.game;
   if(!C.on||!g?.chegada14||g.fight!==fight||!g.intro)return;
   const age=C.duracao-g.intro;
   return [0,1].map(side=>{
     const f=fight.active(side),t=Math.max(0,age-(side?4:0)),l=f.id===3;
     const dur=l?49:53,q=Math.min(1,t/dur);
     const d=(l?296:315)*(1-q)*(1-q*.10);
     return {...f,x:f.x-d*f.dir,entrada14:t,t,passada:null,state:'walk'};
   });
 };
 C.chegar=f=>{
   // A passada de entrada usa os mesmos quatro apoios do duelo.
   return [C.andar19(f)];
 };
 // Os oito cortes e o retorno à base seguem o relógio de Brasa e Constelação.
 const quadro=(l,t)=>t<4||t>=79?-1:t<11?0:t<25?1:t<31?2:t<39?3:t<49?1:t<53?4:t<70?3:5;
 C.gesto=f=>{
   const i=quadro(f.id===3,f.t);
   return i<0?'base':'gesto'+i;
 };
 const palmas=[[[66,-194],[69,-205],[121,-207],[94,-202],[123,-207],[66,-194]],
               [[58,-176],[57,-196],[87,-201],[45,-204],[104,-194],[58,-176]]];
 C.maoGesto=f=>{
   if(!C.on||f.state!=='taunt'||(f.id!==0&&f.id!==3))return;
   const l=f.id===3;
   return palmas[+l][quadro(l,f.t)];
 };
 const respostas={r0:'defesa1',r1:'defesa2',r2:'pausa4',r3:'pausa0',leg:'baixo1',
   knee:'baixo3',down:'baixo2',body:'pausa5',bend:'baixo1',ready:'ligar0',flight:'defesa4'};
 C.reagir=f=>{
   const r=f.recoil;
   if(!r?.tier||!['low','mid','high'].includes(r.zone)||!V.Tempera?.select)return;
   const [tipo,angulo,x]=V.Tempera.select(f);
   if(tipo==='flight'&&f.y<=0)return ['defesa5'];
   const key=respostas[tipo];if(!key)return;
   if(tipo!=='flight')return [key];
   const a=Math.max(-.56,Math.min(.4,angulo)) * Math.min(1,f.y/64);
   return [key,null,{key,dx:x,dy:0,angle:a,pivot:[0,-119],flip:false}];
 };
})();
