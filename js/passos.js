/* Ignição · a caminhada e a corrida seguem o relógio original da luta.
   O deslocamento real ainda determina o apoio e o som dos pés. */
(()=>{
 'use strict';
 const V=globalThis.V;
 const wrap=(x,n)=>(x%n+n)%n;
 // Distâncias entre os apoios dos pés (frente e trás), preservadas para
 // o modelo articulado, que anima as pernas pela distância percorrida.
 const cycles=[[46.58,80.56],[56.75,76.36],[77.27,59.36],[62.54,64.93],[63.3,87.98],[55.32,70.53]]
   .map(([front,back])=>({period:front+back,front}));
 const walking=s=>s==='guard'||s==='walk';
 // Quatro poses de cinco passos lógicos como na caminhada de Kairo.
 // O recuo reproduz exatamente as mesmas poses de trás para a frente.
 // O sentido é relativo ao adversário, independentemente do lado da tela.
 function fase(f){
   const i=Math.floor(f.t/5)%4;
   return f.state==='guard'?3-i:i;
 }
 const low=s=>s==='guardLow'||s==='crouch';
 const ground=s=>walking(s)||low(s)||s==='idle';
 const levels={high:0,mid:1,low:2};
 // Chamado apenas no final de um passo de simulação. A pausa de impacto,
 // a pausa manual, os reflexos e as sombras não alteram pose nem som.
 function update(f){
   const old=f.passada,s=f.state,id=f.id,prev=old?.state;
   const dist=((f.x-(old?.x??f.x-f.vx))*f.dir);
   const cycle=cycles[id];
   const moving=walking(s)&&!f.rupturaRun&&!f.y&&Math.abs(dist)>.03&&Math.abs(f.vx)>.03;
   const step={state:s,x:f.x,y:f.y,move:moving,dir:f.dir,still:0,foot:0};
   // Inclui o pouso durante a recuperação de um ataque aéreo. Guardar
   // o primeiro contato evita reiniciar o pouso ao voltar ao repouso.
   if(f.y<=0&&(s==='idle'||s==='attack'&&f.move?.air)){
     if(old?.y>0)step.impacto=0;
     else if(old?.impacto!=null&&old.impacto<6)step.impacto=old.impacto+1;
     else if(s==='attack'&&old?.impacto!=null)step.impacto=7;
   }
   if(f.y<=0&&ground(s)){
     if(old?.y>0)step.landing=4;
     else if(old?.landing>1)step.landing=old.landing-1;
     if(low(prev)&&!low(s))step.rise=4;
     else if(old?.rise>1&&!low(s))step.rise=old.rise-1;
   }
   if(moving){
     const resume=old?.move&&old.dir===f.dir;
     const prevPhase=resume?old.phase:cycle.front*(dist<0?.24:.68);
     const phase=wrap(prevPhase-dist,cycle.period);
     step.phase=phase;
     step.back=dist<0;
      if(!V.prefs?.style){
        // Ignição e Prisma trocam a pose a cada cinco passos, mesmo no recuo.
        // O pé só toca ao entrar na pose de apoio com deslocamento real.
        const frame=fase(f);
        if(resume&&s===prev&&frame!==old.frame){
          if(frame===1)step.foot=1;
          else if(frame===3)step.foot=2;
        }
        step.frame=frame;
      }else if(resume){
       if(Math.abs(phase-prevPhase)>cycle.period*.5)step.foot=1;
       else if((prevPhase<cycle.front)!==(phase<cycle.front))step.foot=2;
     }
   }else if(walking(s)&&!f.rupturaRun){
     step.still=old&&!old.move&&prev===s?old.still+1:0;
   }
   if(s==='block'||s==='parry')step.level=levels[f.defesa?.altura]??1;
   if(!moving&&ground(s)&&!f.rupturaRun){
     if(prev==='block'||prev==='parry'){
       step.release=3;step.level=old.level??1;
     }else if(old?.release>1){step.release=old.release-1;step.level=old.level}
   }
   f.passada=step;
 }
 const evade=[4,4,5,5,6,6,6,7,7,7,4,4,15,15];
 const fade=[8,8,9,9,9,10,10,10,11,11,11,8,8,15];
 function pose(f){
   const {id,state:s,t,defesa:d}=f;
   const a=f.passada?.state===s?f.passada:null;
   const leap='salto'+id,step='passos'+id,slip='desvio'+id,change='passagem'+id;
   const curve='curva'+id;
   if(s==='knockdown'&&f.hp&&f.y<=0){
     // A recuperação termina no último passo da queda, inclusive no ricochete.
     const q=24*t/Math.max(1,t+f.remaining);
     return ['retomada'+id,q<2?0:q<4?1:q<8?2:q<11?3:q<14?4:q<17?5:q<20?6:q<22?7:8];
   }
   if(s==='parry'&&f.y===0&&!d?.acao){
     // Separação após uma interrupção ou escape de projeção.
     const q=t/Math.max(1,t+f.remaining);
     return q<.16?['guarda'+id,5]:q<.76?[slip,q<.34?8:q<.56?9:10]:
       q<.9?[change,4]:[step,0];
   }
   if(s==='dash'&&!f.rupturaStep){
     if(f.rupturaDodge==='air'){
       const seq=f.backstep?[3,4,5,5,4,3,2,2,5,6]:[2,3,4,4,3,2,3,4,5,6];
       return [leap,seq[Math.min(t,9)]];
     }
     if(!f.rupturaDodge)return ['ignicao',t];
     const seq=f.backstep?fade:evade;
     return [slip,seq[Math.min(t,seq.length-1)]];
   }
   if(s==='jump'||s==='fall'){
     if(f.y<=0||d?.acao==='airTech')return;
     // As poses seguem a velocidade vertical. Pular e soltar cedo apenas
     // encurta a subida. A antecipação do pouso depende da distância ao piso.
     if(s==='jump'){
       if(t<=1)return [leap,1];
       if(t<=4&&f.vy>10)return [curve,0];
       if(f.vy>13)return [leap,2];
       if(f.vy>10)return [curve,1];
       if(f.vy>6)return [leap,3];
       if(f.vy>2)return [curve,2];
       return [leap,4];
     }
     if(f.y<=46)return [curve,6];
     if(f.y<=104)return [leap,6];
     if(f.vy> -2)return [leap,4];
     if(f.vy> -5)return [curve,3];
     if(f.vy> -9)return [leap,5];
     if(f.vy> -13)return [curve,4];
     return [curve,5];
   }
   if(!ground(s)||f.y>0)return;
   // No canto, a guarda parada conserva as poses defensivas por altura.
   if(walking(s)&&(f.rupturaRun||(a?a.move:Math.abs(f.vx)>.03)))
     return ['ignicao',f.rupturaRun?t%V.rules.dash:t];
   if(s==='guardLow'&&t<3)return [change,2];
   if(s==='crouch'){
     if(t<4)return [leap,t<2?8:0];
     const phase=((t-4)/[48,58,67,42,54,46][id])%1;
     return phase<.26||phase>.9?[leap,7]:[curve,phase<.48||phase>.74?7:8];
   }
   if(a?.landing&&s==='idle')return [leap,a.landing>=3?7:a.landing===2?0:8];
   if(a?.rise&&s==='idle')return a.rise>2?[leap,0]:[leap,8];
   if(a?.release)return [change,a.level+3];
   if(s==='guard'&&(a?.still??t)<3)return [change,(a?.still??t)<1?0:1];
   if(s==='walk')return [step,0];
 }
 V.Passos={update,pose,cycles,fase};
})();
