// Recuo e pausa de impacto · unidades de palco e passos de 1/60 s.
(()=>{
  'use strict';
  const V=globalThis.V;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  // Parâmetros de jogo, em unidades do palco. Massa relativa a Kairo,
  // fração do embalo transferida ao contato, elevação do lançador,
  // elasticidade na parede e persistência do deslize ao cair.
  const perfil=[
    {massa:1,   impulso:.72, altura:5.5, parede:.96, piso:.035}, // Kairo
    {massa:.93, impulso:.48, altura:2,   parede:1.08,piso:.085}, // Nyra
    {massa:1.38,impulso:.84, altura:8,   parede:.70, piso:.105}, // Orun
    {massa:.81, impulso:.58, altura:-3,  parede:1.28,piso:-.09}, // Lume
    {massa:1.07,impulso:.39, altura:-1,  parede:.87, piso:-.055},// Sael
    {massa:.97, impulso:.63, altura:3.5, parede:1.17,piso:-.015} // Íon
  ];
  const normals=new Set(['light','chisel','medium','knee','heavy','low']);
  const faixa={light:0,chisel:0,medium:1,knee:1,low:1,heavy:2};
  function contact(f,d,m,dir,sourceVx,targetVx){
    if(!normals.has(m.id)||m.air||m.cost||m.reversao||d.y||d.vy||!d.hp)return;
    const a=perfil[f.id],b=perfil[d.id];
    const entrada=f.move===m||f.move?.id===m.id?(f.entradaR4||0):0;
    const speed=clamp((sourceVx+entrada*a.impulso-targetVx)*dir,-12,12);
    const inertia=b.massa/a.massa;
    const wall=dir>0?V.rules.width-V.rules.margin-d.x:d.x-V.rules.margin;
    return {velocidade:speed,inercia:inertia,parede:wall,peso:faixa[m.id]};
  }
  // Redistribuir o recuo no tempo, mantendo a soma da progressão
  // geométrica até o primeiro passo livre. Um alvo pesado começa mais
  // devagar. A aproximação rápida acentua o impulso inicial.
  const sum=(drag,n)=>(1-drag**n)/(1-drag);
  function recoil(d,c){
    if(!c||!d.hp||d.inv||d.vy||!d.vx||d.remaining<3)return;
    const r=d.recoil,block=d.state==='block';
    if(!block&&r?.kind!=='hit')return;
    const drag=block?.86:r.drag,n=d.remaining-1;
    // Quanto mais concentrado o golpe, maior o impulso inicial e menor
    // a cauda do recuo. Uma defesa comum dissipa o movimento mais cedo.
    const change=.037-.009*c.peso+.076*(c.inercia-1)-.002*c.velocidade;
    const next=Math.min(.962,drag+clamp(change*(block?.76:1),.002,.068));
    const travel=d.vx*sum(drag,n);
    c.percurso=Math.min(c.parede,Math.abs(travel));
    c.impulso=d.vx=c.parede>0?travel/sum(next,n):0;
    if(block)d.atritoR2=next;
    else r.drag=next;
  }
  // Deslocamento adicional no arco. A curva começa e termina no zero.
  // A diferença entre duas velocidades consecutivas ajusta o impulso
  // antes da integração normal de gravidade e atrito. No fim do trecho,
  // posição e velocidade coincidem novamente com a parábola original.
  const arco=(t,n)=>{
    if(t<=0||t>=n)return 0;
    const u=t/n;
    return 16*u*u*(1-u)*(1-u);
  };
  function voo(f){
    const r=f.recoil;
    if(f.state!=='hit'||!f.hp||r.pickup)return;
    const wall=r.kind==='rebound';
    const t=f.t-r.age;
    if(t<1||t>13)return;
    if(f.inv&&f.airHits===V.rules.maxAirHits&&r.kind==='hit'&&
       (normals.has(r.move)||r.move==='axe')){
      if(t===1&&f.vy<=-9){
        // A quarta pancada encerra o combo. Só acentuar uma queda
        // com altura suficiente para devolver o arco antes do piso.
        let n=12;
        while(n>=6&&f.y+f.vy*n-V.rules.gravity*n*(n-1)*.5<=0)n--;
        if(n>=6)r.arcoR4={n,y:-6*perfil[f.id].massa*(n/12)**2,x:0};
      }
    }else if(f.inv||f.airHits)return;
    else if(!wall&&(r.kind!=='hit'||(r.move!=='launcher'&&r.move!=='anti')))return;
    else if(t===1){
      if(!wall&&(f.y||f.vy<11))return;
      const a=perfil[r.source],b=perfil[f.id];
      // A projeção mais pesada de Orun tem maior elevação. Na parede,
      // o impulso do atacante e a massa do alvo repartem a restituição.
      const altura=clamp(a.altura+11*(1-b.massa),-6,10);
      // Um passo de salto e outro para o comando do leve, além do
      // início desse golpe. Fechar o arco antes do reencontro, pois a
      // altura relativa determina o instante da próxima queda da dupla.
      const n=r.move==='launcher'?Math.min(8,2+V.moves[r.source].light.startup):8;
      r.arcoR4=wall?{
        y:clamp(10*(b.parede-1)+a.altura*.30,-3.5,5),
        x:-r.dir*clamp(11*(b.parede-1)+5*(a.massa-1),-4,5),n:12
      }:{y:altura*(r.move==='anti'?.7:n/8),x:0,n};
    }
    if(!r.arcoR4)return;
    const n=r.arcoR4.n;
    if(t>n+1)return;
    const prev=arco(t-1,n),delta=arco(t,n)-prev,old=prev-arco(t-2,n);
    f.vy+=r.arcoR4.y*(delta-old);
    if(wall)f.vx+=r.arcoR4.x*(delta-.97*old);
  }
  // Só desliza quem já entrou em queda protegida. Não altera perseguição,
  // retomada no piso, ricochete, captura ou animação de golpe exclusivo.
  function landing(f,speed,vx,frame){
    const slide=Math.sign(vx)*Math.min(4.2,Math.abs(vx)*clamp(.55-speed*.011,.15,.45));
    const base=clamp(.78-speed*.003,.64,.78),n=Math.max(1,f.remaining-1);
    f.atritoR2=clamp(base+perfil[f.id].piso,.55,.88);
    f.vx=slide*sum(base,n)/sum(f.atritoR2,n);
    f.pisoR2={frame,velocidade:speed,deslizamento:f.vx};
  }
  // A duração varia por golpe e resultado. A pausa lógica é compartilhada,
  // inclusive nas trocas. Apenas o instante de liberação visual é individual.
  const fixed=new Set(['sol','titan','estopim','grab','throw']);
  const finish=new Set(['team','super','link','ruin','fallFinish']);
  const light=new Set(['light','chisel','assist','alt']);
  const medium=new Set(['medium','low','knee','axe']);
  function pause(f,m,result){
    if(fixed.has(m.id))return;
    const rank=finish.has(m.id)?3:light.has(m.id)?0:medium.has(m.id)?1:2;
    // O perfil físico 2 é compartilhado por Orun e Endeavor.
    // Não somar um passo de pausa ao chute quando o soco já define o ritmo.
    const foot=m.labStrike?.startsWith('K') && f.id!==2;
    const weight=f.id===2?1:f.id===3?-1:0;
    if(result==='break')return clamp(11+rank+weight,10,15);
    if(result==='perfect')return clamp(6+rank+weight,5,8);
    if(result==='block')return clamp(2+rank+(weight>0?1:0),2,5);
    const boost=Number(!!foot||f.id===0||m.id==='heavy'||m.ender===true);
    const beat=m.stop+boost+Number(result==='punish');
    if(result==='counter')return clamp(beat+2,9,14);
    if(rank===0)return clamp(beat,3,5);
    if(rank===1)return clamp(beat,5,8);
    if(rank===2)return clamp(beat,8,12);
    return clamp(beat+2,10,18);
  }
  V.ImpactoR2={contact,recoil,landing,pause,voo};
})();
