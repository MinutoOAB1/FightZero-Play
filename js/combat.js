/* Simulação de combate sem DOM, áudio ou relógio real. step recebe dois quadros de comandos. */
(() => {
  'use strict';
  const V = globalThis.V = globalThis.V || {};
  const rules = V.rules;
  const lutador=V.idLutador;
  const restritos=new Set(['sol','titan','estopim','step','end','ruin','fallFinish','freioR2']);
  const vedado=(f,id)=>f.endeavor&&restritos.has(id);
  V.tauntFrames = 84;
  const free = new Set(['idle','walk','guard','guardLow','crouch','jump','fall']);
  const attacking = f => f.state === 'attack' || f.state === 'throw';
  const specials = new Set(['special','rush','skill']);
  const finalizadores = new Set(['super','link','team','ruin','fallFinish','titan']);
  const ranged = new Set(['shot','pulse','trap']);
  const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
  const duration = m => m.startup + m.active + m.recovery;
  const cancelDeadline = m => m.startup + m.active + rules.cancelRecovery;
  const pos = side => rules.width/2 + (side ? 171 : -171);
  const noInput = () => ({held:{},pressed:{}});
  const emptyInputs=[];
  // A abertura altera apenas a continuação do combo. O primeiro acerto
  // mantém o dano da ficha, mesmo em uma sequência iniciada por assistência.
  function aberturaDano(m){
    if(m.id==='light'||m.id==='chisel')return .84;
    if(m.id==='assist'||m.id==='alt'||ranged.has(m.type))return .80;
    if(m.id==='rush')return .89;
    if(m.id==='low'||m.id==='launcher')return .96;
    return 1;
  }
  function escalaDano(combo,m){
    if(combo.hits===1){combo.inicio=aberturaDano(m);return 1}
    // O piso de um Super vale para a técnica inteira, inclusive a coluna
    // de Orun e os pulsos de Endeavor. Não renovar o piso a cada toque.
    const interno=m.pillar?1:(m.hitIndex||1)-1;
    const pos=Math.max(0,combo.hits-1-interno);
    const piso=m.cost?rules.specialFloor:rules.minScaling;
    return Math.max(piso,rules.scaling**pos*(combo.inicio??1))*rules.scaling**interno;
  }
  const blankCombo = () => ({hits:0,damage:0,moves:[],timer:0});
  const approach = (a,b,n) => a+clamp(b-a,-n,n);
  const chaseMove = f => f.landed && (f.move?.id==='launcher' || f.move?.id==='skill' && f.move.anti && f.move.launch>=13);
  const forjaStrike = m => m.type==='strike' && !m.cost && m.id!=='assist' && m.id!=='alt';
  // Arranque solar e Passo da brisa. O relógio entre acertos é o da
  // luta em passos de 60 Hz. Variar a abertura devolve o valor integral.
  // Um avanço no meio de uma rota preserva a escala normal do combo.
  function abertura(g,f,d,m,combo,point){
    if(!V.recursos?.equilibrio||combo.hits!==1)return;
    const t=g.teams[f.side],prev=t.entradaR7;
    t.entradaR7=null;
    if((f.id!==0&&f.id!==3)||m.id!=='rush'||m.cost||m.reversao||m.air||g.active(f.side)!==f)return;
    t.entradaR7={at:g.frame,id:f.id,alvo:d.id};
    if(prev&&prev.id===f.id&&prev.alvo===d.id&&g.frame-prev.at<=180)
      point.repeticaoR7=true;
  }
  const mirrorReady=(d,m)=>d.move?.type==='counter'&&d.phase==='active'&&!d.spent&&
    !!d.hp&&!d.inv&&m.type!=='throw'&&m.id!=='team'&&m.id!=='estopim'&&m.id!=='titan';
  // Espelho vivo neutraliza o ataque a qualquer distância. A resposta
  // precisa alcançar o titular adversário, mesmo contra um disparo.
  function mirrorReply(g,d){
    const m=d.move,target=g.active(1-d.side);
    d.spent=true;
    // Ao ler o ataque com o Espelho, Sael já recolhe a guarda. Um
    // Espelho vazio conserva toda a janela para o oponente punir.
    if(V.recursos?.equilibrio&&d.id===4)d.remaining=Math.max(1,d.remaining-5);
    g.emit('parry',d,m.id,'Reversão');
    if(Math.abs(target.x-d.x)<=m.range&&target.y<=d.y+m.maxY&&target.y+heightOf(target)>=d.y+m.minY)
      return {f:d,target,m,projectile:false};
  }
  // O duplo toque da Ignição mantém o impulso durante os 12 passos do dash.
  // O deslocamento por passo já inclui a saída e a frenagem.
  const slip={ground:[2,6,12,16,18,18,14,10,7,4,2,1,0,0],air:[7,14,18,18,15,10,6,3,1,0]};
  const tapCurve=[0,1.6,3.1,4.4];
  const descent=[22,20,25,21,22,23];
  // Convergências. A investida é movimento real do corpo, enquanto a chuva,
  // a falha, o eco e os polos têm área própria e cessam se a pose for interrompida.
  const solarSteps=[8,13,18,24,29,34,38,43,46,49,26,19,12];
  const spiralSteps=[4,8,12,16,20,24,26,28,25,23,21,19,17,15,13,8,1];
  const feintSteps=[-4,-8,-12,-12,-8,-4,0,0,0,4,8,12,12,8,4];
  const jet=[6,12,21,28,32,34,30,23,16,12,9,5];
  const inStage=x=>clamp(x,rules.margin,rules.width-rules.margin);
  function convergenceMotion(f,foe) {
    const m=f.move,c=f.convergence,t=f.t;
    if(f.endeavor){
      // O parceiro só abre a sequência. No solo, o próprio lutador
      // lança o rival. Não perseguir uma esquiva, defesa ou troca.
      f.vx=0;
      if(c.hitAt==null){if(!t&&m.air)f.vy=Math.min(3,f.vy);return}
      const dt=t-c.hitAt;
      if(dt<2||dt>m.intervalo)return;
      if(dt===2)f.vy=17.6;
      const restante=(foe.x-f.x)*c.dir-126;
      f.vx=c.dir*clamp(restante/(m.intervalo+1-dt),0,34);
      return;
    }
    const gap=Math.max(0,(foe.x-f.x)*c.dir-rules.body-18);
    let step=0;
    if (f.id===0) {
      step=solarSteps[t-5] || 0;
    } else if (f.id===3) {
      step=spiralSteps[t-5] || 0;
      if (t===m.startup) f.vy=11.4;
    } else if (f.id===4) {
      step=feintSteps[t] || 0;
      // Junto à parede, repõe apenas o espaço realmente cedido na esquiva.
      if (step>0) step=Math.min(step,Math.max(0,(c.origin-f.x)*c.dir));
    }
    f.vx=f.spent ? 0 : c.dir*Math.min(step,gap);
    if (m.air && t===0) {
      // Orun precisa tocar o solo antes de abrir a falha. Em voo os demais
      // freiam no preparo, sem cancelar a gravidade depois do lançamento.
      f.vy=f.id===2 ? -Math.max(12,f.y/(m.startup-2)) : Math.min(3,f.vy);
    }
  }
  function convergenceArea(f,foe) {
    const c=f.convergence,m=f.move;
    const progress=clamp((f.t-m.startup)/(m.active-1),0,1);
    const at=distance=>inStage(c.origin+c.dir*distance);
    c.from=f.x;
    c.bottom=f.y;
    c.top=f.y+m.maxY;
    c.contact=f.y+m.contact;
    switch (lutador(f)) {
      case 6:
        if(c.hitAt==null){
          c.from=f.x;c.to=inStage(f.x+c.dir*m.range);
          c.bottom=0;c.top=m.maxY;c.contact=foe.y+89;
        }else{
          c.from=f.x;c.to=inStage(f.x+c.dir*216);
          c.bottom=Math.max(0,f.y-98);c.top=f.y+303;c.contact=foe.y+m.contact;
        }
        break;
      case 0:
      case 3:
        c.to=inStage(f.x+c.dir*m.reach);
        if (f.id===3) c.bottom=Math.max(0,f.y-36);
        break;
      case 1:
        // Depois da marcação o centro fica fixo, permitindo sair pelo flanco.
        if (f.t<=m.lockAt) c.aim=at(clamp((foe.x-c.origin)*c.dir,m.radius,m.range-m.radius));
        c.from=inStage(c.aim-c.dir*m.radius);
        c.to=inStage(c.aim+c.dir*m.radius);
        c.bottom=0; c.top=m.maxY; c.contact=foe.y+m.contact;
        break;
      case 2: {
        // O golpe anterior já abriu uma fissura sob o alvo. No cancelamento
        // a frente nasce ali e cobre o restante do piso na mesma velocidade.
        const front=Math.min(m.range,c.front+(m.range-m.front)*progress);
        const trail=c.confirmed && foe.state==='hit' && foe.chain ? 0 : Math.max(0,front-m.band);
        c.from=at(trail);
        c.to=at(front);
        c.bottom=0; c.top=m.maxY; c.contact=m.contact;
        // Só um rival ainda em reação ao golpe anterior pode ser colhido
        // no alto. Quem saltou livremente passa por cima da frente rasteira.
        if (c.confirmed && foe.state==='hit' && foe.chain && foe.y>m.maxY) {
          c.top=rules.maxY;
          c.contact+=foe.y;
        }
        break;
      }
      case 4:
        c.to=inStage(f.x+c.dir*(m.reach+(m.range-m.reach)*progress));
        break;
      case 5:
        c.from=c.origin;
        c.to=c.aim;
        c.bottom=0;
        c.top=c.boost ? rules.maxY : m.contact+1+(m.maxY-m.contact-1)*progress;
        c.contact=m.contact;
        break;
    }
  }
  // A força continua identificando as rotas de combo, custos e janelas.
  // A família fica no comando enfileirado e na instância, nunca em V.moves.
  const tierNumber={light:1,heavy:3};
  const labNames=V.labNames={
    6:{P1:'Jab curto',P3:'Cruzado de direita',K1:'Chute baixo',K3:'Chute alto'},
    1:{P1:'Fio de neve',P3:'Gume do inverno',K1:'Geada rasa',K3:'Arco boreal'},
    2:{P1:'Dorso de rocha',P3:'Colapso',K1:'Abalo',K3:'Pilar de granito'},
    4:{P1:'Palma vazia',P3:'Sino violeta',K1:'Sombra rente',K3:'Meia-lua violeta'},
    5:{P1:'Chispa',P3:'Rotor de plasma',K1:'Fio terra',K3:'Descarga alta'},
    0:{P1:'Estalo',P3:'Gancho da forja',
       K1:'Toque de cinza',K3:'Martelo solar'},
    3:{P1:'Jab de brisa',P3:'Gancho de tufão',
       K1:'Fio de brisa',K3:'Calcanhar de vento'}
  };
  // P1/K1 e P3/K3 continuam identificando as lâminas de arte originais.
  // As duplas de colisão usam apenas os índices 0 (fraco) e 1 (forte).
  const kickBoxes=[
    [[54,44,0,95],[181,175,71,184]],
    [[31,36,0,92],[193,183,74,217]],
    [[48,52,0,102],[155,151,58,203]],
    [[74,65,0,109],[182,112,64,193]],
    [[29,36,0,91],[191,183,71,219]],
    [[44,48,0,96],[169,164,60,204]]
  ];
  // Alcance, recuperação e dano extras dos chutes.
  const legs=[
    [[0,1,-4],[5,2,0]],
    [[4,2,-4],[7,3,0]],
    [[0,2,-4],[2,4,5]],
    [[0,1,-4],[5,2,0]],
    [[1,1,-4],[4,2,0]],
    [[2,1,-4],[5,3,2]]
  ];
  const airFeet=[[106,76],[124,55],[100,72],[106,76],[124,156],[124,87]];
  V.golpeSeis=labMove;
  function labMove(id,move,family,nome=id){
    if(id===6)id=2;
    const tier=tierNumber[move.id];
    if(!tier||!labNames[id])return move;
    const labStrike=family+tier,kick=family==='K',index=tier===1?0:1;
    const m={...move,labStrike,name:labNames[nome][labStrike]+(move.air?' · ar':'')};
    if(move.air){
      m.contact=kick?airFeet[id][index]:tier===1?164:104;
      if(kick)m.range+=tier===1?2:6;
    }else if(kick){
      if(move.ritmoChuteOuAr)Object.assign(m,move.ritmoChuteOuAr);
      const [h0,h1,bottom,top]=kickBoxes[id][index];
      m.labTip=[h0,h1];m.minY=bottom;m.maxY=top;m.contact=h0;
      if(tier===1)m.level='low';
      const [reach,recovery,bonus]=legs[id][index];
      m.range+=reach;m.recovery+=recovery;m.damage+=bonus;
    }else if(id===0||id===3){
      m.contact=(id===0?[170,169]:[164,174])[index];
    }else m.contact??=150;
    return m;
  }
  const jumping = {
    light: {minY:38,maxY:158,range:166,stun:23,push:2.4},
    heavy: {minY:-44,maxY:168,startup:9,stun:34,push:4.2}
  };
  function airMove(id,m) {
    const a=jumping[m.id],light=m.id==='light';
    if (!id) return a;
    // As extensões no ar conservam o alcance e o ritmo de cada lutador.
    const speed=light?m.startup:[9,10,11,8,9,10][id];
    return {...a,startup:speed,range:m.range+(light?7:0),stun:a.stun+(id===2?2:0)};
  }
  // Têmpera. O recuo do golpe confirmado usa os passos até a liberação,
  // sem mexer na velocidade de defesa ou em assistências. advance consome o último.
  const pillar={...V.moves[2].titan,pillar:true,damage:235,stun:59,launch:21.5,push:7.4,stop:17,maxY:340};
  const groundDrag={light:.84,chisel:.84,heavy:.90,low:.86,special:.91};
  // Maestria · par de pontas (x,y) das poses ativas 4 e 5 de cada lutador.
  // Dados locais de corpo.js, arredondados uma vez. A simulação independe
  // da resolução, da presença das imagens e do estilo gráfico escolhido.
  const pontas={
    light:[[119,170,128,181],[154,184,147,175],[149,222,147,161],[132,176,130,155],[127,177,116,200],[115,154,115,137]],
    heavy:[[154,208,153,178],[141,186,145,184],[117,67,83,34],[123,182,132,112],[131,179,118,168],[106,163,103,90]],
    low:[[173,15,165,19],[198,28,175,41],[180,36,165,57],[159,21,162,15],[184,24,168,76],[150,30,150,45]],
    anti:[[88,241,129,260],[113,248,66,246],[92,265,58,266],[104,238,122,202],[101,237,-36,231],[73,239,-1,232]],
    launcher:[[104,204,95,243],[131,214,122,248],[64,266,0,270],[51,239,48,236],[77,212,41,213],[110,187,73,213]],
    chisel:[[139,107,107,105],[176,132,177,132],[152,127,145,125],[147,74,156,88],[125,140,133,136],[113,113,113,107]],
    knee:[[118,147,120,173],[170,167,155,160],[90,166,101,161],[94,156,96,144],[108,158,109,162],[125,138,120,133]],
    airLight:[[118,163,131,164],[142,185,147,173],[172,195,166,189],[140,173,142,149],[143,173,139,174],[120,171,120,165]],
    airHeavy:[[138,57,133,33],[141,110,150,66],[149,120,137,110],[142,112,131,110],[140,107,-65,121],[96,84,82,78]],
    axe:[[153,53,150,25],[135,51,130,48],[113,97,103,98],[119,54,127,53],[136,80,131,55],[126,65,119,65]]
  };
  const virada={light:.59,heavy:.50,low:.54,anti:.34,launcher:.40,
    airLight:.59,airHeavy:.50,chisel:1,knee:.50,axe:.47};
  const aereo={light:'airLight',heavy:'airHeavy',axe:'axe'};
  // Um só relógio para o recorte desenhado e a área de acerto. Algumas
  // poses levam o braço para trás ao recolher e ficam no ápice até o fim.
  function gesto(id,key,age,active){
    const hold=id>0&&((key==='anti'||key==='launcher')&&id!==3||
      id===4&&key==='airHeavy'||id===5&&key==='heavy');
    return hold||age<active*virada[key]?4:5;
  }
  function perfis(id,key){
    const p=pontas[key][id],up=key==='anti'||key==='launcher',low=key==='low';
    const alto=key==='heavy'||key==='knee',air=key.startsWith('air')||key==='axe';
    return [0,2].map(n=>{
      const x=p[n],y=p[n+1];
      // A parte proximal cobre a trajetória do membro. Na ponta, o arco é
      // mais estreito. O eixo de apoio e o alcance horizontal não mudam.
      const base=up?96:air?83:alto?65:48;
      const floor=low?0:Math.min(114,y-base);
      const top=y+(up?72:air?70:low?30:alto?48:38);
      return {pose:4+n/2,split:clamp(.52+x*.0011,.54,.78),min:floor,max:top,x,y};
    });
  }
  const formas=V.roster.slice(0,6).map(f=>Object.fromEntries(Object.keys(pontas).map(k=>[k,perfis(f.id,k)])));
  const half=43,heightOf=f=>f.low?127:214;
  function profile(f,m){
    const age=f.t-m.startup;
    if(age<0||age>=m.active||m.cost||m.ender)return;
    const key=m.air?aereo[m.id]:m.id;
    const pair=formas[f.id]?.[key];
    if(pair)return pair[gesto(f.id,key,age,m.active)-4];
  }
  function volume(f,m,isMain,out){
    const c=f.convergence;
    out.leque=false;
    if(m.id==='titan'){
      // A falha varre o piso. O feixe, se confirmado, irrompe no ponto fixo da fratura.
      const tip=Math.min(m.range,240+Math.max(0,f.t-m.startup)*38);
      out.dir=f.dir;out.start=f.x;out.end=out.seam=f.x+tip*f.dir;out.pose=0;
      out.bottom=out.lo=0;out.top=out.hi=m.maxY;return out;
    }
    if(c){
      out.dir=c.dir;out.start=c.from;out.end=c.to;out.bottom=c.bottom;out.top=c.top;
      out.seam=c.to;out.pose=0;out.lo=c.bottom;out.hi=c.top;return out;
    }
    const b=isMain?profile(f,m):null;
    out.dir=f.dir;out.start=f.x-(isMain?0:24)*f.dir;out.end=f.x+m.range*f.dir;
    out.bottom=f.y+m.minY;out.top=f.y+m.maxY;
    if(m.tecnica==='special'){
      // O mesmo leque parte da mão e abre progressivamente. O alcance e
      // a altura dos fios não saltam para a última pose no primeiro passo.
      const age=clamp(f.t-m.startup,0,3);
      out.end=f.x+f.dir*(225+71*age);
      out.bottom=f.y+105-26*age;out.top=f.y+197+26*age;
      out.leque=true;
    }else if(m.tecnica==='skill'){
      out.top=f.y+Math.min(m.maxY,92+60*Math.max(0,f.t-m.startup));
    }
    out.pose=b?b.pose:0;
    out.seam=b?f.x+f.dir*m.range*b.split:out.end;
    out.lo=b?f.y+clamp(b.min,m.minY,m.maxY):out.bottom;
    out.hi=b?f.y+clamp(b.max,m.minY,m.maxY):out.top;
    if(b&&m.labTip){
      const h=m.labTip[b.pose-4];
      out.lo=f.y+clamp(h-65,m.minY,Math.min(m.maxY,114));
      out.hi=f.y+clamp(h+48,m.minY,m.maxY);
    }
    return out;
  }
  const distal=(v,x)=>(x-v.seam)*v.dir>0;
  // A borda distante representa a altura máxima. Perto do punho,
  // recortar a colisão e a faísca na seção realmente ocupada pelo fogo.
  function meiaAltura(v,x){
    const largura=(v.end-v.start)*v.dir-98;
    return Math.max(26,(v.top-v.bottom)*.5*clamp(((x-v.start)*v.dir-98)/largura,0,1));
  }
  function intersects(v,d){
    if((d.x-v.start)*v.dir<0||(d.x-v.end)*v.dir>0)return false;
    if(v.leque){
      const y=(v.top+v.bottom)*.5,h=meiaAltura(v,d.x);
      return d.y<=y+h&&d.y+heightOf(d)>=y-h;
    }
    const tip=distal(v,d.x);
    return d.y<=(tip?v.hi:v.top)&&d.y+heightOf(d)>=(tip?v.lo:v.bottom);
  }
  function superposition(point,v,d){
    const tip=distal(v,d.x);
    const lo=Math.max(d.y,tip?v.lo:v.bottom),hi=Math.min(d.y+heightOf(d),tip?v.hi:v.top);
    if(hi>=lo)point.y=clamp(point.y,lo,hi);
  }
  const missileHit=(p,d)=>Math.abs(p.x-d.x)<=p.r+half&&p.y+p.r>=d.y&&p.y-p.r<=d.y+heightOf(d);
  // Preservar o ponto habitual na frente do corpo quando possível,
  // limitando a faísca à interseção real, inclusive em contato de raspão.
  function missileContact(point,p,d){
    point.x=clamp(d.x-p.dir*32,Math.max(d.x-half,p.x-p.r),Math.min(d.x+half,p.x+p.r));
    point.y=clamp(p.y,d.y,d.y+heightOf(d));
  }
  function bodyLimit(a,b){
      const high=a.y>b.y?a:b, low=a.y>b.y?b:a;
      // Reconstrói a separação de forma gradual na descida antes de tocar os ombros.
      const height=high.y-low.y;
      const descending=high.vy<low.vy && (free.has(high.state) || high.move?.air);
      return height<=200 ? rules.body : descending ? rules.body*clamp((251-height)/51,0,1) : 0;
  }
  // Usar a mesma janela de cada pulso na simulação e no inspetor.
  function janela(f,target){
    const m=f.move,a=f.salva;
    if(!m?.partes)return !f.spent;
    if(!a)return !f.spent&&f.t-m.startup<m.janela;
    return a.hits<m.partes.length&&f.t===a.hitAt+a.hits*m.intervalo&&
      target.state==='hit'&&target.chain===a.chain&&target.reactionMove===m.id&&lutador(target)===a.alvo;
  }
  V.Caixas={heightOf,half,gesto,volume,intersects,missileHit,bodyLimit,forjaStrike,janela};
  const travel=(mu,ticks)=>(1-mu**ticks)/(1-mu);
  const groundSpeed=(move,drag)=>{
    const ticks=move.stun-1;
    const distance=move.push*travel(.86,ticks);
    return distance/travel(drag,ticks);
  };
  // O contador do HUD sobrevive à reação. A confirmação real exige o mesmo
  // lutador, o mesmo alvo e o último golpe direto ainda em reação no chão.
  function confirmado(g,f,d,parede=false){
    const r=d.recoil;
    const rebate=parede&&r?.kind==='rebound'&&d.airHits<rules.maxAirHits;
    return !f.y&&(rebate||!d.y&&!d.vy)&&d.hp&&!d.inv&&d.state==='hit'&&d.chain&&d.chain<rules.maxHits&&
      r?.side===f.side&&r.source===f.id&&r.actor===lutador(f)&&r.direct&&(rebate||r.kind==='hit'||r.kind==='wall')&&
      g.combo[f.side].hits===d.chain;
  }
  function ligar(g,f,d,move,paid){
    if(move.air||move.reversao||!confirmado(g,f,d))return;
    const r=d.recoil,prev=r.move,id=move.id;
    const light=prev==='light'&&(d.chain===1||d.chain===2&&r.mixed);
    const normal=light||prev==='heavy'&&d.chain<=4;
    if(!paid&&(!normal||g.frame-r.born>rules.confirmFrames))return;
    const previous=g.combo[f.side].lastLight;
    const alternate=light&&d.chain===1&&previous&&id==='light'&&
      move.labStrike===(previous==='P1'?'K1':'P1');
    if(!paid&&!alternate&&!(specials.has(id)||light&&(id==='heavy'||id==='launcher')))return;
    if(!paid&&prev==='heavy'&&!f.landed)return;
    if(f.move&&(!f.landed||f.move.id!==prev))return;
    if(move.type==='counter'||move.type==='trap')return;
    // A folga só nasce no início da continuação. Nunca renovar a reação em
    // um terceiro fraco, num bloqueio ou ao apertar um comando impossível.
    const gap=(d.x-f.x)*f.dir;
    if(gap<0||gap>Math.min(320,move.range+move.drive*move.startup))return;
    const flight=ranged.has(move.type)?Math.ceil(Math.max(0,gap-90)/move.speed):0;
    const extra=Math.max(0,move.startup+2+flight-d.remaining);
    d.remaining+=extra;
    r.duration+=extra;
  }
  // Um único próximo acerto pode guardar uma continuação. Fila de duas
  // posições, sem reexecutar séries ao soltar a guarda ou errar o alvo.
  function segue(f,first,next){
    const a=first.variant||first.id,b=next.variant||next.id;
    if(a==='light'&&b==='light')return first.family&&next.family&&first.family!==next.family;
    if(a==='light'&&(b==='knee'||b==='heavy'||b==='launcher'))return true;
    if(!next.classic||!specials.has(b))return false;
    return a==='light'||a==='heavy'||a==='knee'||V.ligacoes[lutador(f)][a]===b;
  }
  // Só há ajuste se a reação veio do golpe que está sendo cancelado.
  // Limitar o recuo ao alcance disponível, sem puxar ou teleportar o rival.
  function followup(f,d,move){
    const r=d.recoil,prev=f.move?.id,id=move.id;
    // O segundo leve corta a repetição aos 14 quadros. Se o jogador já
    // confirmou o forte, preserve a ligação até o primeiro quadro ativo.
    if(r?.doubleJab&&r.side===f.side&&r.source===f.id&&prev==='light'&&
       (id==='heavy'||id==='launcher')&&f.t<=f.move.startup+f.move.active+1&&d.state==='hit'){
      const extra=Math.max(0,move.startup+2-d.remaining);
      d.remaining+=extra;r.duration+=extra;
    }
    if(f.endeavor||!f.landed||r?.source!==f.id||r.side!==f.side||r.move!==prev)return move;
    const launch=f.id===2 && id==='super' && prev==='special';
    const close=(f.id===2 || f.id===4) && id==='special' && prev==='heavy' && !d.y && !f.move.air;
    if ((launch || close) && d.vx*f.dir>0) {
      const ticks=move.startup+1, drag=launch?.97:r.drag;
      const maxTravel=move.range-(launch?.5:.25)+ticks*move.drive-Math.abs(d.x-f.x);
      const limit=Math.max(0,maxTravel/travel(drag,ticks));
      if(Math.abs(d.vx)>limit){
        r.beforeCancel=d.vx;
        d.vx=f.dir*limit;
      }
    }
    if(f.id===3){
      // Só a entrada de joelhada estende a reação a dois leves.
      if (id==='knee' && r.doubleJab) {
        d.remaining++;
        r.duration++;
      }
    }
    return move;
  }
  function placeContact(point,f,d,m,pickup,box) {
    const height=heightOf(d);
    // A reação pode desfazer o agachamento antes da renderização.
    // Guardar a faixa original para a arte, sem alterar a resolução do golpe.
    point.targetBottom=d.y;
    point.targetHeight=height;
    const targetHeight=pickup?36:m.labStrike?m.contact:m.id==='axe'?m.contact:m.id==='fallFinish'?(m.contact??74):m.air?
      (m.id==='light'?173:m.id==='heavy'?110:134):
      m.contact??({light:156,heavy:177,low:42,launcher:151,anti:171,skill:158,rush:129,special:135}[m.id]??125);
    // Altura dentro da interseção real dos volumes, independente do desenho e da guarda.
    point.y=ranged.has(m.type)?clamp(f.y,d.y,d.y+height):pickup?d.y+36:clamp(f.y+targetHeight,Math.max(d.y,f.y+m.minY),Math.min(d.y+height,f.y+m.maxY));
    if(box)superposition(point,box,d);
    const v=(point.y-d.y)/height;
    point.zone=v<.35?'low':v>=.70?'high':'mid';
    point.tier=m.tier??(m.id==='light'?'light':m.id==='low'?'medium':'heavy');
  }
  // Ascensão · Defesa dos seis lutadores.
  // A guarda pertence ao lutador. Reversão e interrupção pagam pela equipe.
  // Os relógios de defesa contam passos de jogo, excluindo pausa de impacto.
  const Defesa=V.Defesa=(()=>{
    const nivelReversao=1, nivelInterrupcao=2;
    const guardas={light:9,chisel:10,knee:18,heavy:30,axe:22,low:15,
      anti:23,launcher:24,special:21,rush:24,skill:26,super:36,team:42,
      assist:11,alt:12,link:20,ruin:29,fallFinish:26};
    const respostas=new Set(['light','heavy','low','anti','launcher','knee','chisel','axe']);
    const protegidos=new Set(['throw',...finalizadores]);
    const aceita=id=>!!V.perfilDefensivo[id];
    function iniciar(f){
      if(aceita(f.id))f.defesa={guarda:100,pausa:0,acao:'',tempo:0,duracao:0,altura:'mid',
        resposta:0,aereaUsada:false};
    }
    function marcar(f,acao,duracao,altura='mid'){
      const d=f.defesa;
      d.acao=acao;d.tempo=0;d.duracao=duracao;d.altura=altura;
    }
    function mudou(f,state){
      const d=f.defesa;
      if(d.acao==='guardBreak'&&state!=='stagger')d.guarda=50;
      if(!free.has(state))d.resposta=0;
      if(d.acao && !(d.acao==='airTech' && (state==='jump'||state==='fall')))
        marcar(f,'',0);
      if(state==='enter'||state==='exit'||state==='win'||state==='ko'){
        d.aereaUsada=false;d.resposta=0;f.airTech=false;
      }
    }
    function passo(f){
      const d=f.defesa;
      if(d.acao && ++d.tempo>=d.duracao && d.acao!=='guardBreak')marcar(f,'',0);
      if(d.resposta>0)d.resposta--;
      if(d.pausa>0)d.pausa--;
      else if(d.guarda<100&&f.hp&&f.state!=='block'&&f.state!=='stagger'&&f.state!=='hit')
        d.guarda=Math.min(100,d.guarda+.5);
    }
    function proteger(f,m,ponto,perfeita,escudo){
      const d=f.defesa,baixo=f.low;
      const altura=baixo?'low':m.level==='high'?'high':'mid';
      const desgaste=escudo||perfeita?0:(guardas[m.id]??18);
      d.guarda=clamp(d.guarda-desgaste+(perfeita?12:0),0,100);
      if(!escudo)d.pausa=perfeita?0:72;
      const quebra=d.guarda===0;
      Object.assign(ponto,{altura,defensor:f.id,guarda:d.guarda,quebra,desgaste});
    }
    function bloquear(g,f,m,ponto,perfeita){
      const d=f.defesa;
      if(ponto.quebra){
        f.vx=-f.dir*1.8; f.inv=0;
        setState(f,'stagger',42);
        marcar(f,'guardBreak',42,ponto.altura);
        g.teams[f.side].queued=null;
        g.stop=Math.max(g.stop,9);
        g.emit('guardBreak',f,m.id,'Guarda quebrada',{dir:f.dir,altura:ponto.altura});
      }else{
        marcar(f,perfeita?'perfect':'block',f.remaining,ponto.altura);
        if(perfeita)d.resposta=f.remaining+12;
      }
    }
    function resposta(f,m){
      return f.defesa?.resposta>0 && !m.air && respostas.has(m.id);
    }
    function recupera(f){
      if(!f.defesa||!f.hp||!f.y||f.defesa.aereaUsada)return false;
      if((f.state==='jump'||f.state==='fall')&&f.airTech)return true;
      if(f.state!=='hit'||f.remaining>6||f.remaining<=0||f.inv||f.y<24)return false;
      if(protegidos.has(f.reactionMove)||!f.recoil||f.recoil.pickup)return false;
      return f.recoil.kind==='hit'||f.recoil.kind==='wall';
    }
    function aerea(g,f,h){
      const dir=Number(!!h.right)-Number(!!h.left);
      f.chain=0;f.airTech=false;f.pursuit=false;f.defesa.aereaUsada=true;
      const perfil=V.perfilDefensivo[f.id];
      f.vx=dir*perfil.vooX;
      f.vy=perfil.vooY;
      f.inv=Math.max(f.inv,rules.airTech);
      setState(f,'jump');
      marcar(f,'airTech',rules.airTech,'high');
      g.emit('airTech',f,'jump','Recuperação aérea',{dir:dir||f.dir,air:true});
    }
    function interrompe(g,f){
      if(!f.defesa||!f.hp||f.state!=='hit'||f.inv||f.chain<2||
        protegidos.has(f.reactionMove)||g.winner!==null||g.transition)return false;
      const s=1-f.side,a=g.active(s);
      // Não atravessar uma captura, cena confirmada, entrada ou troca.
      return a.hp>0&&g.combo[s].hits>=2&&!a.move?.cost&&!a.move?.ender&&
        (free.has(a.state)||a.state==='attack'||a.state==='dash'||a.state==='block');
    }
    function reverter(g,f){
      if(f.state!=='block'||!f.hp||f.y||f.inv||!f.defesa)return false;
      const s=f.side;
      if(g.teams[s].energy<nivelReversao){g.error(f,'Reversão exige 1 nível');return false}
      const m={...V.moves[lutador(f)][V.perfilDefensivo[lutador(f)].golpe],reversao:true,gain:0};
      g.addMeter(s,-nivelReversao);
      setState(f,'attack',duration(m),m);
      f.inv=m.startup+2;f.vx=f.dir*m.drive;f.linked=false;
      marcar(f,'reversal',f.inv);
      g.emit(f.endeavor?'swing':'special',f,m.id,m.name,{reversao:true});
      g.emit('reversal',f,m.id,'Reversão',{dir:f.dir,custo:nivelReversao,tecnica:m.name});
      return true;
    }
    function interromper(g,f){
      if(!interrompe(g,f))return false;
      const s=f.side,r=1-s,a=g.active(r);
      if(g.teams[s].energy<nivelInterrupcao){g.error(f,'Interrupção exige 2 níveis');return false}
      g.addMeter(s,-nivelInterrupcao);
      // Há um único afastamento, sem dano e sem preparar nova confirmação.
      const dir=f.x<a.x?1:-1,air=!!f.y,dist=Math.abs(f.x-a.x);
      setState(f,'parry',14);
      f.dir=dir;f.chain=0;f.inv=22;f.airTech=false;
      const perfil=V.perfilDefensivo[f.id];
      f.vx=-dir*perfil.recuo;
      f.vy=air?4:0;
      marcar(f,'burst',14);
      setState(a,'parry',20);
      a.chain=0;a.inv=Math.max(a.inv,12);a.vx=dir*clamp((384-dist)/20,0,perfil.repulsao);
      a.vy=a.y?2.2:0;a.airTech=false;
      g.teams[r].queued=null;
      g.combo[r]=blankCombo();
      if(g.practice)g.combo[r].timer=rules.comboDisplay;
      g.stop=6;g.forjaSlow=0;
      g.emit('burst',f,'burst','Interrupção',{dir,air,custo:nivelInterrupcao});
      return true;
    }
    // Ler os dois comandos antes de avançar qualquer lutador. Ambos os lados
    // podem interromper durante a pausa com o mesmo prazo de entrada.
    function pulso(g){
      for(const s of [0,1]){
        const t=g.teams[s];
        if(t.queued?.id!=='burst')continue;
        t.queued=null;
        if(interromper(g,g.active(s)))return true;
      }
      return false;
    }
    function treino(g,p,foe){
      const profile=g.dummy;
      if(profile!=='pressure'&&profile!=='launch'&&profile!=='crush')return null;
      const tecla=(...seq)=>{
        const held=Object.fromEntries(seq.map(k=>[k,true]));
        return {pressed:{...held},held};
      };
      if(profile==='pressure' && p.landed && p.move && p.t===p.move.startup){
        if(p.move.id==='light')return tecla(p.dir>0?'right':'left','kickLight');
        if(p.move.id==='knee')return tecla('heavy');
      }
      if(!free.has(p.state)||p.y||foe.y||!foe.hp||foe.state==='stagger'||foe.state==='knockdown')return noInput();
      if(Math.abs(foe.x-p.x)>111)
        return {held:{[p.x<foe.x?'right':'left']:true},pressed:{}};
      if(profile==='launch')return tecla('down','heavy');
      return tecla(profile==='pressure'?'light':'heavy');
    }
    function cpu(g){
      const p=g.active(1),a=g.active(0),brain=g.brain,n=g.difficulty;
      if(typeof brain?.random!=='function'||!n||!p.defesa)return null;
      const meter=g.teams[1].energy,perto=Math.abs(p.x-a.x)<190;
      const decide=(chance,...botoes)=>{
        if(brain.random()>=chance)return null;
        const held=Object.fromEntries(botoes.map(k=>[k,true]));
        return {pressed:{...held},held};
      };
      if(p.state==='block'&&p.t===5&&meter>=1&&perto)
        return decide(n===2?.27:.11,'heavy','kickHeavy');
      if(p.state==='parry'&&p.defesa.resposta&&p.t===4&&perto)
        return decide(n===2?.72:.38,'light');
      if(p.state==='hit'&&p.t===6&&p.chain>=3&&meter>=2&&interrompe(g,p))
        return decide(n===2?.34:.14,'light','heavy');
      if(p.remaining===4&&recupera(p))
        return decide(n===2?.65:.28,'up',p.dir===1?'left':'right');
      return null;
    }
    return {aceita,iniciar,mudou,passo,proteger,bloquear,resposta,recupera,aerea,
      interrompe,reverter,pulso,treino,cpu,nivelReversao,nivelInterrupcao};
  })();
  // R32. Apenas técnicas de corpo a corpo. Os valores são a força de cada
  // contato e o intervalo (passos ativos, sem contar as pausas). Não são dano.
  const contatosFisicos=[
    {special:[2,32,74],rush:[3,39,90],skill:[3,37,85]}, // Kairo
    {rush:[3,36,84]},                                    // Nyra, somente de perto
    {special:[3,45,110],rush:[3,44,102]},                // Orun
    {special:[3,32,72],rush:[3,34,82],skill:[3,33,80]}, // Lume
    {rush:[2,34,78]},                                   // Sael
    {},                                                 // Íon usa descargas e armadilhas
    {rush:[2,22,42,79],skill:[5,36,80]}                 // Endeavor
  ];
  const pausaFisica=forca=>clamp(Math.round(forca/11),3,12);
  function iniciarContato(f,d,m,point,original){
    const id=lutador(f),perfil=contatosFisicos[id]?.[m.id];
    if(!perfil||m.reversao||m.partes||m.cost||m.type!=='strike'||m.ender||
       (id===1&&Math.abs(d.x-f.x)>205))return;
    const intervalo=perfil[0],total=perfil.length-1;
    // A batida na parede já tem sua própria pausa. Não a antecipe nem
    // encaixe outra faísca na trajetória de retorno.
    if(m.id===V.footwork[f.id].wall){
      const margem=f.dir>0?rules.width-rules.margin-d.x:d.x-rules.margin;
      if(margem<=V.footwork[f.id].force*intervalo*(total-1))return;
    }
    // Uma colisão tardia mantém o impacto único em vez de estender o golpe.
    if(f.t+intervalo*(total-1)>=m.startup+m.active)return;
    // Em uma sequência, respeite a janela inicial do comando seguinte.
    const primeira=d.state==='hit'&&d.chain?Math.max(5,pausaFisica(perfil[1])):pausaFisica(perfil[1]);
    f.contatoFisico={perfil,proximo:f.t+intervalo,indice:2,alvo:lutador(d),dir:f.dir,
      restante:Math.max(0,original-primeira)};
    point.hitIndex=1;
    point.hitTotal=total;
    point.proximoImpacto=primeira+intervalo;
    return primeira;
  }

  function setState(f,state,lock=0,move=null) {
    if (free.has(state) && f.state === state) return;
    if(f.atritoR2){f.atritoR2=0;f.pisoR2=null}
    if (f.defesa) Defesa.mudou(f,state);
    if (f.convergence) f.convergence=null;
    if (f.salva) f.salva=null;
    if (f.contatoFisico) f.contatoFisico=null;
    if(f.epicentre)f.epicentre=null;
    if(f.ignicao!=null)delete f.ignicao;
    if(f.estopim)f.estopim=null;
    if(f.lancamento&&state!=='ko')f.lancamento=null;
    if(f.titanFall)f.titanFall=false;
    if (f.rupturaEnd) f.rupturaEnd=null;
    if (f.rupturaDodge) f.rupturaDodge=null;
    if (f.rupturaStep) f.rupturaStep=false;
    if (state!=='walk' && f.rupturaRun) f.rupturaRun=false;
    if (!['walk','guard','idle'].includes(state)) {
      f.rupturaBrake=0;
      f.rupturaTap=0;
    }
    if (f.rupturaHit) f.rupturaHit=null;
    if (f.rupturaFrom) f.rupturaFrom='';
    if (f.recoil) f.recoil=null;
    if (f.pursuit && !['jump','fall','attack'].includes(state)) f.pursuit=false;
    f.state = state;
    f.t = 0;
    f.move = move;
    f.remaining = lock;
    f.phase = move ? 'startup' : '';
    f.spent = f.landed = false;
    f.low = state === 'guardLow' || state === 'crouch' || move?.id === 'low' || move?.id==='chisel';
  }
  // A reação durante o voo não pode consumir a recuperação no chão.
  // Conservar uma reação já mais longa e a proteção de saída de advance().
  function derrubar(f,minimo=0) {
    const tempo=rules.knockdown,id=f.reactionMove;
    const base=finalizadores.has(id)?tempo.heavy:
      id==='throw'||id==='grab'?tempo.throw:tempo.normal;
    const duracao=Math.max(base,minimo);
    setState(f,'knockdown',duracao);
    f.inv=duracao;
  }
  function makeFighter(escolha,side) {
    // O id físico orienta colisões, gravidade e as pranchas. A ficha
    // original identifica o participante mesmo com um Orun na equipe.
    if(escolha===6)V.registrarEndeavor();
    const id=escolha===6?2:escolha,health=V.roster[escolha].hp;
    const f = {id, side, x:pos(side), y:0, dir:side?-1:1, vx:0, vy:0,
      hp:health,maxHp:health,cd:0,inv:0,shield:0,airTech:false,
      backAge:99,wasBack:false,chain:0,airHits:0,lastDamage:0};
    if(escolha===6){f.endeavor=true;f.lutador=6}
    setState(f,'idle');
    Defesa.iniciar(f);
    return f;
  }
  const history = () => ({left:-99,right:-99,light:-99,kickLight:-99,heavy:-99,kickHeavy:-99,special:-99});
  const freshTeam = (ids,side,practice) => ({
    members:ids.map(id => makeFighter(id,side)),active:0,
    energy:practice ? rules.energyMax : rules.energyStart,
    tagCd:0,queued:null,last:history(),next:null
  });

  class Fight {
    constructor(options={}) {
      this.options = options;
      this.mode = options.mode || 'cpu';
      this.difficulty = clamp(options.difficulty ?? 1,0,2);
      this.dummy = options.dummy || 'stand';
      this.practice = this.mode === 'training' || this.mode === 'challenge';
      this.reset();
    }
    reset() {
      this.teams = (this.options.teams || [[0,1,2],[3,4,5]]).map((ids,side) => freshTeam(ids,side,this.practice));
      this.frame = this.stop = this.transition = 0;
      this.pulsoContato=null;
      this.superFreeze=null;
      this.grip=null;
      this.forjaSlow=0;
      this.winner = null;
      this.reason = '';
      this.time = this.practice ? 0 : this.options.time ?? 99;
      this.clock = this.time*60;
      this.events = [];
      this.combo = [blankCombo(),blankCombo()];
      this.assists = [];
      this.inspector=this.lastImpact=null;
      this.contactBox = {};
      this.projectiles = [];
      this.inputs = [noInput(),noInput()];
      this.brain = V.Brain ? new V.Brain(this.difficulty,this.options.seed) : null;
    }
    active(s) { return this.teams[s].members[this.teams[s].active]; }
    reserves(s) { return this.teams[s].members.filter((_,i) => i !== this.teams[s].active); }
    addMeter(s,amount) {
      // Somar em milionésimos evita perder uma barra por erro de ponto flutuante.
      const valor=this.teams[s].energy+amount;
      this.teams[s].energy=clamp(Math.round(valor*1e6)/1e6,0,rules.energyMax);
    }
    emit(type,f,move=f.move?.id,text='',data={}) {
      const e={type,x:f.x,y:f.y+125,side:f.side,id:f.id,move,text,...data};
      if(f.endeavor){e.endeavor=true;e.lutador=6}
      this.events.push(e);
    }
    error(f,text) {
      if (f.side === 0 || this.mode === 'versus') this.emit('error',f,'',text);
    }
    opponentInput() {
      if (this.practice && this.dummy !== 'cpu') {
        const held = {}, pressed = {};
        const p = this.active(1), foe = this.active(0);
        const treino=Defesa.treino(this,p,foe);
        if(treino)return treino;
        const right = p.x < foe.x;
        if (this.dummy === 'guard') {
          held[right?'left':'right'] = true;
          held.down = foe.move?.level==='low' || this.projectiles.some(a =>
            a.side===0 && a.move.level==='low' && Math.abs(a.x-p.x)<104) ||
            this.assists.some(a => a.side===0 && a.move.level==='low' &&
              a.move.type==='strike' && a.phase!=='recovery' && Math.abs(a.x-p.x)<a.move.range+30);
          // A defesa contínua de treino não gera aparos automáticos no reinício.
          p.wasBack = true;
          p.backAge = 99;
        } else if (this.dummy === 'attack') {
          if (Math.abs(p.x-foe.x) > V.moves[lutador(p)].light.range-10) held[right?'right':'left'] = true;
          else if (free.has(p.state)) pressed.light = true;
        }
        return {held,pressed};
      }
      return Defesa.cpu(this) || this.brain?.think(this,1) || noInput();
    }
    // Borda de botão, não repetição automática. Os comandos sobrevivem à pausa de impacto.
    read(s,input) {
      const p=input.pressed || {}, h={...input.held,...p};
      if(input.roll&&p.light&&p.kickLight){
        const first=input.roll,second=first==='light'?'kickLight':'light';
        this.read(s,{held:{...h,[second]:false},pressed:{...p,[second]:false},turns:input.turns});
        this.read(s,{held:{...h,[first]:false},pressed:{[second]:true},rolled:true});
        return;
      }
      const team=this.teams[s], f=this.active(s), last=team.last;
      if(f.state==='activation')return;
      if(p.sol && f.id===2&&!f.endeavor){
        V.Classico?.limpar(this,s);
        if(!f.y && f.move?.id!=='titan')team.queued={id:'titan',life:rules.attackBuffer};
        return;
      }
      // O salto pode ter cruzado o rival depois do último control. Quem já
      // pode virar lê o lado atual. Um ataque em curso mantém sua direção.
      const canTurn=free.has(f.state) || f.state==='block' || f.remaining===1;
      const front=(canTurn ? this.active(1-s).x>=f.x : f.dir>0)?'right':'left';
      const giro=V.Classico?.ler(this,s,input,front);
      const dbl=d => p[d] && this.frame-last[d]<=rules.doubleTap;
      const dash=team.gesto?.travarDash?0:dbl('left')?-1:dbl('right')?1:0;
      if(!giro)for (const k of Object.keys(last)) if (p[k]) last[k]=this.frame;
      const chord=(a,b) => (p[a]||p[b]) && (h[a]||p[a]) && (h[b]||p[b]) &&
        Math.abs(last[a]-last[b])<=rules.chord;
      // Um botão sustentado do golpe anterior nunca vira parte da nova dupla.
      // Durante a pausa também é possível juntar duas bordas antes que a fila rode.
      const duel=f.state==='attack' && forjaStrike(f.move);
      const pair=k=>p[k]&&p.special || duel && f.landed && team.queued &&
        chord(k,'special') && this.frame-Math.min(last[k],last.special)<=2 &&
        (team.queued.id===k || specials.has(team.queued.id));
      const foot=labNames[f.id]&&(p.kickHeavy?'heavy':p.kickLight?'light':null);
      let id;
      if (p.grab) id='grab';
      else if (giro) id=giro.id;
      else if (p.tag) id='tag';
      else if (p.a1 || p.a2) id='call';
      else if (p.team) id='team';
      else if (chord('special','heavy')) id='super';
      else if (f.defesa && f.state==='block' && chord('heavy','kickHeavy')) id='reversal';
      else if (f.defesa && f.state==='hit' && chord('light','heavy')) id='burst';
      // Um botão mantido do acerto anterior não abre uma nova projeção.
      else if (p.light&&p.kickLight) id='throw';
      else if (duel && p.end) id='end';
      else if (duel && pair('light')) id='step';
      else if (p.special) id=h.down?'skill':h[front]?'rush':'special';
      else if (foot) id=p.kickHeavy&&h.down&&!h.up?'low':foot;
      else if (p.heavy) id=f.y?'heavy':h.down?'launcher':h[front]?'anti':'heavy';
      else if (p.light) id='light';
      else if (p.up) id='jump';
      else if (p.taunt && !!h.left!==!!h.right && !h.down && free.has(f.state)) id='slip';
      else if (dash) id='dash';
      // Uma pressão isolada, sem guardar o gesto para depois de um golpe.
      else if (p.taunt && f.state==='idle' && !f.y && !f.inv && !this.stop &&
          !team.queued && this.frame>=(f.tauntReady||0) &&
          !Object.keys(h).some(k=>k!=='taunt' && h[k])) id='taunt';
      if (!id||vedado(f,id)) return;
      if(id==='titan' && f.move?.id==='titan')return;
      const next={id,life:rules.buffer,dash,alt:!!h.down,slot:(p.a2||p.tag&&h.down)?1:0};
      // Conserva o botão de origem na fila. Assim, duas pressões próximas
      // ainda podem formar a projeção, o passo pago ou uma finalização.
      if (giro&&!p.grab){next.classic=giro.classic;next.front=giro.front;if(id==='knee')next.variant='knee'}
      else if (tierNumber[id]&&labNames[f.id])next.family=foot?'K':'P';
      if(!h.up&&!giro){
        if(!f.y && id==='light' && !foot && h.down)next.variant='chisel';
        if(!f.y && id==='light' && foot && h[front] && !h.down && !(h.left&&h.right))next.variant='knee';
        // Após o forte aéreo, baixo + chute forte continua guardando a rasteira para o pouso.
        if(f.y && id==='low' && f.move?.id!=='heavy')next.variant='axe';
      }
      if (id==='slip') next.dash=h.right?1:-1;
      {
        const q=team.queued;
        if (q?.id==='step' && (jumping[id] || next.variant) && f.landed) { q.after=next; return; }
        if (id==='dash' && q && q.id!=='dash') return;
        if (jumping[id] || next.variant || specials.has(id) || id==='jump' || id==='super') next.life=rules.attackBuffer;
        if (f.landed && f.move?.air && f.move.id==='heavy' && (id==='rush'||id==='low')) next.life=rules.landingBuffer;
        // Preserva dois toques distintos durante a pausa de um lançamento confirmado.
        if (q?.id==='jump' && chaseMove(f) && jumping[id]) { q.after=next; return; }
        if (p.up && chaseMove(f) && jumping[id]) {
          team.queued={id:'jump',life:rules.attackBuffer,after:next}; return;
        }
      }
      const prior=team.queued;
      if(!f.y&&prior&&(input.rolled||duel)&&segue(f,prior,next)){
        // Não trocar o chute ainda pendente pela habilidade seguinte.
        if(!prior.follow||next.classic)prior.follow=next;
        return;
      }
      if(duel&&!f.y&&!f.move.air&&!f.landed&&f.phase==='startup'&&
         segue(f,{id:f.move.id,family:f.move.labStrike?.[0]},next))next.waitFor=f.move;
      team.queued=next;
    }
    advance(f) {
      f.t++;
      if (f.inv) f.inv--;
      if (f.shield) f.shield--;
      if (f.remaining) f.remaining--;
      if (attacking(f)) {
        const m=f.move;
        f.phase=f.t<m.startup?'startup':f.t<m.startup+m.active?'active':'recovery';
      }
      if (free.has(f.state) || f.remaining || f.state==='exit' || f.state==='ko') return;
      if (f.state==='knockdown') f.inv=Math.max(f.inv,12);
      if (f.state==='hit' && f.y>0) {
        f.inv=Math.max(f.inv,6);
        f.airTech=true;
      }
      f.vx *= f.y>0 ? 0.6 : 0;
      setState(f,f.y>0?'fall':'idle');
      f.chain=0;
    }
    superWindow(f) {
      // A ação é avançada antes da consulta do cancelamento. Não incluir
      // o passo em que o lutador já terá voltado ao estado livre.
      if (!f.landed || !this.canCancel(f,'super')) return 0;
      return Math.max(0,Math.min(f.remaining-1,cancelDeadline(f.move)-f.t));
    }
    canCancel(f,id) {
      if (!attacking(f)||vedado(f,id)) return false;
      if (f.move.ender||f.move.reversao||f.move.id==='titan'||f.estopim) return false;
      if(id==='estopim')return f.id===0&&!!f.landed&&this.canCancel(f,'super');
      const a=f.move.id;
      if ((id==='super' && ['special','heavy','rush','skill','launcher','anti'].includes(a) ||
          (id==='throw'||id==='grab') && ['light','low','chisel','knee'].includes(a)) && f.t<=rules.chord && !f.spent) return true;
      if (f.landed) {
        if (a==='light' && id==='heavy' && f.move.air && f.y>0 &&
            f.t<=cancelDeadline(f.move)) return true;
        if (id==='jump' && chaseMove(f)) {
          const window=f.id!==0 && a==='launcher'?f.move.active+rules.cancelRecovery:12;
          return f.t<=f.move.startup+window;
        }
        if (a==='heavy' && f.move.air && !f.y && ['rush','low'].includes(id)) return true;
      }
      if (!f.landed || f.t > cancelDeadline(f.move)) return false;
      if (a==='launcher' && id==='jump') return true;
      if (a==='throw'||a==='grab'||a==='team'||a==='super') return false;
      if (['super','team','tag'].includes(id)) return true;
      if (a==='light' && !f.move.air && ['chisel','knee'].includes(id)) return true;
      if (a==='chisel') return ['knee','heavy','low','rush','special'].includes(id) ||
        V.roster[lutador(f)].cancels.includes('light>'+id);
      if (a==='knee') return ['heavy','launcher'].includes(id) || specials.has(id);
      if (a==='light' && f.move.air && id==='axe') return true;
      if (a==='axe' && f.y>0) return ['light','heavy','special'].includes(id);
      // O leve confirmado pode ir direto ao forte ou ao lançador.
      if(a==='light'&&!f.move.air&&(['heavy','launcher','low'].includes(id)||specials.has(id)))return true;
      // Um forte no chão abre os poderes das sete fichas. Preserve as
      // rotas próprias fora desta janela, inclusive as rotas aéreas.
      if(a==='heavy'&&!f.move.air&&specials.has(id)&&V.recursos?.equilibrio!==false&&
         confirmado(this,f,this.active(1-f.side)))return true;
      return V.roster[lutador(f)].cancels.includes(a+'>'+id);
    }
    call(f,cmd) {
      const s=f.side, team=this.teams[s], sub=this.reserves(s)[cmd.slot];
      if (!sub || !sub.hp) return this.error(f,'Aliado indisponível');
      if (sub.cd || this.assists.some(a => a.side===s)) return this.error(f,'Aguarde a assistência');
      const link=f.move?.id==='super' && f.landed && !f.linked &&
        f.t < f.move.startup+f.move.active+12 && this.active(1-s).state==='hit';
      if (!link && (f.state==='stagger'||f.state==='hit'||f.state==='block'||f.state==='knockdown'||f.state==='exit'||f.state==='enter')) return;
      const m=V.moves[lutador(sub)][link?'link':cmd.alt?'alt':'assist'];
      if (team.energy<m.cost) return this.error(f,'Exige '+m.cost+' níveis');
      if (link) {
        this.addMeter(s,-m.cost);
        f.linked=true;
        this.stop=Math.max(this.stop,rules.bigFreeze);
      }
      sub.cd=rules.assistCd;
      const ally=makeFighter(lutador(sub),s);
      ally.dir=f.dir;
      ally.x=clamp(f.x-f.dir*38,rules.margin,rules.width-rules.margin);
      if (link) ally.x=clamp(this.active(1-s).x-f.dir*219,rules.margin,rules.width-rules.margin);
      setState(ally,'attack',duration(m),m);
      this.assists.push(ally);
      this.emit(link?'super':'assist',ally,m.id,m.name);
    }
    swap(f,cmd) {
      const s=f.side, team=this.teams[s], subs=this.reserves(s);
      let sub=subs[cmd.slot];
      if (!cmd.slot && !sub?.hp) sub=subs.find(a=>a.hp);
      if (!sub?.hp) return this.error(f,'Sem reserva');
      if (team.tagCd || this.assists.some(a=>a.side===s)) return this.error(f,'Troca em recarga');
      const cost=attacking(f)?rules.tagCost:0;
      if (team.energy<cost) return this.error(f,'Troca exige 1 nível');
      this.addMeter(s,-cost);
      team.next=team.members.indexOf(sub);
      team.tagCd=rules.tagCd;
      f.vx=f.vy=0;
      f.inv=cost?8:0;
      setState(f,'exit',cost?6:10);
      this.emit('tag',f,'tag',V.roster[lutador(sub)].name);
    }
    join(s) {
      const team=this.teams[s], previous=this.active(s);
      team.active=team.next;
      team.next=null;
      team.queued=null;
      team.last=history();
      const sub=this.active(s);
      sub.x=previous.x;
      sub.dir=previous.dir;
      sub.y=sub.vy=sub.vx=sub.chain=sub.airHits=0;
      sub.wasBack=false;
      sub.inv=11;
      previous.cd=Math.max(previous.cd,120);
      previous.shield=0;
      setState(previous,'idle');
      setState(sub,'enter',13);
    }
    // As duas saídas usam a confirmação direta do titular. Assistência, defesa,
    // ataque no vazio e o contador residual de combo não habilitam a troca.
    branch(f,id) {
      const s=f.side,team=this.teams[s],d=this.active(1-s),combo=this.combo[s],m=f.move;
      const air=f.y>0;
      if (!f.landed || !m || !forjaStrike(m) || m.ender ||
          !d.hp || d.state!=='hit' || !d.chain || d.recoil?.source!==f.id ||
          d.recoil.side!==s || d.recoil.move!==m.id || d.inv || combo.hits>=rules.maxHits ||
          f.t>m.startup+m.active+rules.branchRecovery || !!m.air!==air) return true;
      if (air && !['light','axe'].includes(m.id)) return true;
      if (!air && !['low','heavy','special','rush','light','chisel','knee'].includes(m.id) &&
          !(f.id===5 && m.id==='skill')) return true;
      if (id==='step') {
        if (!air && m.id==='light'&&combo.hits<2) return true;
        if (combo.rupturaStep) { this.error(f,'Um passo por combo'); return true; }
        if (team.energy<1) { this.error(f,'Exige 1 nível'); return true; }
        combo.rupturaStep=true;
        this.addMeter(s,-1);
        setState(f,'dash',V.ruptura[f.id].stride.length);
        f.rupturaStep=true;f.backstep=false;
        if (air) f.vy=clamp(d.vy+(d.y-f.y)*.055,0,8);
        this.emit('step',f,'step',V.ruptura[f.id].step,{dir:f.dir,air});
        return true;
      }
      if (combo.hits<2) return true;
      const end=air?'fallFinish':'ruin',move=V.moves[lutador(f)][end];
      setState(f,'attack',duration(move),move);
      f.rupturaFrom=m.id;
      f.rupturaEnd=end;
      f.vx=air?f.dir*clamp(((d.x-f.x)*f.dir-118)/move.startup + d.vx*f.dir,0,9):0;
      if (air) f.vy=clamp(d.vy+(d.y-f.y)*.05,1,8);
      this.emit('swing',f,end,move.name,{ender:true,air});
      return true;
    }
    perform(f,cmd,h) {
      if(cmd.id==='medium'||cmd.id==='kickMedium'||cmd.variant==='medium'||vedado(f,cmd.id)||vedado(f,cmd.variant))return true;
      // A ativação é arbitrada para os dois lados antes da primeira física.
      if(cmd.id==='titan')return false;
      if(cmd.id==='estopim'&&(f.id!==0||f.y||f.vy||f.estopim||this.active(1-f.side).lancamento))return true;
      const variant=cmd.variant && !!V.moves[lutador(f)][cmd.variant].air===(f.y>0);
      const id=variant?cmd.variant:cmd.id, s=f.side, team=this.teams[s];
      if (id==='jump' && Defesa.recupera(f)){Defesa.aerea(this,f,h);return true}
      if (f.state==='taunt') return false;
      if (id==='end'||id==='step') return this.branch(f,id);
      if (id==='slip') {
        const air=f.y>0;
        if (!free.has(f.state) || f.inv || f.rupturaCd || (air && f.slipped)) return true;
        const key=air?'air':'ground';
        setState(f,'dash',slip[key].length);
        f.rupturaDodge=key;f.rupturaCd=32;f.slipDir=cmd.dash;
        f.backstep=cmd.dash!==f.dir;
        if (air) { f.slipped=true;f.vy=clamp(f.vy*.32,-2,6); }
        this.emit('evade',f,'slip',air?'Desvio aéreo':'Esquiva',{dir:cmd.dash});
        return true;
      }
      if (id==='taunt') {
        f.tauntReady=this.frame+180;
        setState(f,'taunt',V.tauntFrames);
        this.emit('taunt',f);
        return true;
      }
      if (id==='call') {
        this.call(f,cmd);
        return true;
      }
      const style=V.footwork[f.id];
      const fromDash=f.state==='dash' && !f.rupturaDodge && !f.rupturaStep && f.t>=(f.backstep?style.back:style.cancel) &&
        (jumping[id] || variant || specials.has(id) || ['jump','low','launcher','anti','throw','grab','super'].includes(id));
      // Uma troca entre soco e chute leves por sequência. Somente no acerto,
      // sem renovar infinitamente a janela com o mesmo ataque.
      const mix=id==='light'&&f.move?.id==='light'&&f.landed&&!f.y&&!f.move.air&&
        !f.move.reversao&&cmd.family&&f.move.labStrike===(cmd.family==='P'?'K1':'P1')&&
        this.combo[s].moves.at(-2)!=='light'&&f.t<=cancelDeadline(f.move);
      const target=this.active(1-s);
      const paid=cmd.classic&&f.move&&V.ligacoes[lutador(f)][f.move.id]===id&&
        f.state==='attack'&&f.landed&&!f.move.reversao&&!f.move.air&&!f.move.ender&&
        f.t<=cancelDeadline(f.move)&&confirmado(this,f,target,true)&&target.recoil.move===f.move.id;
      if(paid){
        if(this.combo[s].saidaR2){this.error(f,'Uma ligação por combo');return true}
        if(team.energy<1){this.error(f,'Ligação exige 1 nível');return true}
      }
      if (!fromDash && !free.has(f.state) && !mix && !paid && !this.canCancel(f,id)) return false;
      const air=f.y>0;
      if (air && ['dash','tag','throw','grab','launcher','anti','low','rush','skill'].includes(id)) return false;
      if (id==='tag') {
        this.swap(f,cmd);
      } else if (id==='jump') {
        if (air && (!f.airTech || f.defesa?.aereaUsada)) return false;
        const follow=f.move?.id==='launcher';
        f.vy=air?7:follow?16.5:rules.jump;
        f.vx=follow?f.dir*5.6:(Number(!!h.right)-Number(!!h.left))*V.impulseSpeed(f);
        {
          f.pursuit=chaseMove(f);
          if (f.pursuit) {
            const target=this.active(1-s), gap=(target.x-f.x)*f.dir;
            // Ajusta o arco no impulso. Depois do salto, o adversário não é rastreado.
            f.vx=f.dir*clamp((gap-100)*0.14+target.vx*f.dir,2.8,style.chase);
            f.vy=clamp(target.vy+target.y*0.072+0.8,14,17);
            this.emit('pursuit',f,'jump','',{forja:true,dir:f.dir});
          }
        }
        if (air) { f.inv=Math.max(f.inv,rules.airTech); this.emit('evade',f,id,'Recuperação'); }
        f.airTech=false;
        setState(f,'jump');
      } else if (id==='dash') {
        const back=cmd.dash!==f.dir;
        f.vx=cmd.dash*V.impulseSpeed(f)*(back?1.8:2.27);
        f.backstep=back;
        setState(f,'dash',rules.dash);
        if (back) f.inv=5;
      } else {
        let move=V.moves[lutador(f)][id];
        if (team.energy < move.cost) {
          this.error(f,move.cost===1?'Exige 1 nível':'Exige '+move.cost+' níveis');
          return true;
        }
        if (ranged.has(move.type) && this.projectiles.some(p=>p.side===s && p.move.id===id)) {
          this.error(f,'Ainda em campo');
          return true;
        }
        if (air && (id==='team'||f.endeavor&&move.tecnica)) move={...move,air:true};
        else if (air && !move.air) move={...move,air:true,level:'high',minY:-100,maxY:175,drive:0};
        const confirmed=id==='team' && f.landed && this.active(1-s).state==='hit';
        // A marca de Nyra começa um passo mais cedo ao cancelar de um acerto.
        if (confirmed && f.id===1) move={...move,startup:move.startup-1};
        if (air && jumping[id]) {
          if(move.ritmoChuteOuAr)move={...move,...move.ritmoChuteOuAr};
          move={...move,...airMove(f.id,move)};
        }
        if(cmd.family&&!variant)move=labMove(f.id,move,cmd.family,lutador(f));
        // Íon ganha quatro passos para se posicionar depois de armar a
        // Bobina no neutro. Sem adiantar o disparo ou encurtar cancelamentos.
        if(V.recursos?.equilibrio&&f.id===5&&move.type==='trap'&&id==='rush'&&!air&&
           free.has(f.state)&&this.active(1-s).state!=='hit')move={...move,recovery:move.recovery-4};
        this.addMeter(s,-move.cost);
        if(paid){
          this.combo[s].saidaR2=true;
          this.addMeter(s,-1);
          this.emit('freioR2',f,f.move.id,'Ligação · '+move.name,{energia:team.energy,custo:1,origem:f.move.id,destino:id});
        }
        ligar(this,f,target,move,paid);
        if(f.landed)move=followup(f,target,move);
        f.linked=false;
        f.vx=air ? f.vx*(jumping[id]||id==='axe'?style.carry:0.68) : 0;
        const prev=f.landed && f.move && forjaStrike(f.move) && forjaStrike(move)?f.move.id:'';
        if (Defesa.resposta(f,move))move={...move,resposta:true};
        if (f.defesa?.acao==='airTech')f.inv=0;
        setState(f,move.type==='throw'?'throw':'attack',duration(move),move);
        if (prev) f.rupturaFrom=prev;
        if (id==='team') {
          // Íon converte a própria Bobina em carga para o pulso. Armadilhas
          // adversárias ou das assistências seguem seu curso normal.
          const idx=f.id===5 ? this.projectiles.findIndex(p=>p.side===s && p.id===5 &&
            p.primary && p.kind==='trap' && p.life>0) : -1;
          const node=idx<0 ? null : this.projectiles.splice(idx,1)[0];
          const reach=move.range+(node?move.extension:0);
          f.convergence={origin:f.x,dir:f.dir,aim:inStage(f.x+f.dir*reach),confirmed,
            boost:!!node,node:node?.x??null,evaded:false};
          if(f.endeavor){
            const partner=this.reserves(s).find(a=>a.hp>0&&!a.cd);
            f.convergence.partner=partner?lutador(partner):null;
          }else if (f.id===2) {
            const target=this.active(1-s);
            const gap=(target.x-f.x)*f.dir;
            // A fissura fica travada na projeção do impulso inicial.
            const lead=clamp(target.vx*f.dir*move.startup,0,move.band-20);
            f.convergence.front=confirmed ? clamp(gap+lead+12,move.front,move.range) : move.front;
          }
          convergenceArea(f,this.active(1-s));
        }
        if(id==='estopim'){
          const r=rules.estopim,dist=(this.active(1-s).x-f.x)*f.dir;
          f.estopim={origin:f.x,travel:clamp(dist-305/r.scale,0,619/r.scale)};
          if(!cmd.classic)team.classicLast={id,actor:f.id,frame:this.frame,front:f.dir>0?'right':'left',shortcut:true};
          this.emit('windup',f,id,'',{dir:f.dir});
          return true;
        }
        if (move.cost) {
          this.stop=Math.max(this.stop,id==='team'?rules.teamFreeze:rules.bigFreeze);
          this.emit(id,f,id,move.name,f.convergence?{dir:f.dir,convergence:{...f.convergence}}:{});
        } else this.emit(specials.has(id)?'special':'swing',f,id,specials.has(id)?move.name:'');
      }
      return true;
    }
    control(s) {
      let f=this.active(s);
      if(f.state==='activation'){
        const m=V.moves[lutador(f)].titan;
        setState(f,'attack',duration(m),m);
        f.vx=0;f.linked=false;
        f.epicentre={crack:-1,burst:-1,land:-1,x:f.x,hitAt:-1,chain:0};
        this.emit('special',f,m.id,m.name);
        return;
      }
      const foe=this.active(1-s), team=this.teams[s], h=this.inputs[s].held || {};
      const startRun=f.state==='dash' && f.remaining===1 && !f.backstep &&
        !f.rupturaStep && !f.rupturaDodge && !f.y;
      const running=f.rupturaRun;
      const walked=(f.state==='walk'||f.state==='guard') && f.t<2;
      if(f.rupturaCd) f.rupturaCd--;
      if(team.queued?.id==='reversal'){
        team.queued=null;
        if(Defesa.reverter(this,f))return;
      }
      this.advance(f);
      if (f.state==='exit' && !f.remaining) { this.join(s); f=this.active(s); }
      if (free.has(f.state) || f.state==='block') f.dir=foe.x>=f.x?1:-1;
      const horizontal=Number(!!h.right)-Number(!!h.left);
      const back=horizontal===-f.dir;
      f.backAge=back ? (f.wasBack?f.backAge+1:0) : 99;
      f.wasBack=back;
      const q=team.queued;
      if (q) {
        // O Estopim é arbitrado para os dois jogadores antes da física.
        if(q.waitFor&&(f.move!==q.waitFor||f.spent&&!f.landed||f.phase==='recovery'&&!f.landed)){
          team.queued=null;
        }else if(q.waitFor&&!f.landed){
          // A continuação expira com o golpe que a originou, não no preparo.
        }else if (q.id!=='estopim' && this.perform(f,q,h)) {
          team.queued=q.after||null;
          if(q.follow&&f.state==='attack'&&f.t===0&&f.move?.id===(q.variant||q.id))
            team.queued={...q.follow,waitFor:f.move};
        }
        else if (--q.life<=0) {
          team.queued=null;
          this.inspector?.expired(s,q,this.frame);
        }
        if(q.classic&&team.queued!==q){
          const started=q.id==='step'?f.rupturaStep&&f.t===0:f.move?.id===(q.id==='end'?q.classic:q.id)&&f.t===0;
          if(started)team.classicLast={id:q.classic,actor:lutador(f),frame:this.frame,front:q.front};
        }
      } else if(h.saltoMantido&&h.up&&!h.down&&!f.y&&!f.vy&&free.has(f.state)){
        // Reaproveita o salto normal no primeiro passo livre após tocar o
        // chão. O comando na fila tem prioridade. Não cancela, nem faz tech.
        this.perform(f,{id:'jump'},h);
      }
      const profile=V.ruptura[f.id];
      if (f.state==='block') f.low=!!h.down;
      if (free.has(f.state)) {
        const style=V.footwork[f.id];
        if (f.y>0 || f.vy>0) {
          if (!f.pursuit && f.state==='jump' && f.t===4 && f.vy>13 && !h.up) f.vy-=style.cut;
          if (!f.pursuit && f.vy<0) f.vy-=style.fall;
          if (horizontal) f.vx=approach(f.vx,horizontal*V.impulseSpeed(f)*1.2,style.steer);
          else f.vx=approach(f.vx,0,f.pursuit?0.43:0.24);
          setState(f,f.vy>0?'jump':'fall');
        } else {
          const stationary=s===1 && this.practice && this.dummy==='guard';
          const run=!h.down && !stationary && !back && horizontal &&
            (startRun || running) && Math.abs(foe.x-f.x)>rules.body+4;
          f.rupturaRun=!!run;
          if (running && !run && !horizontal && !h.down) f.rupturaBrake=6;
          else if (horizontal||h.down) f.rupturaBrake=0;
          else if (f.rupturaBrake) f.rupturaBrake--;
          if (walked && !horizontal && !h.down && !running && Math.abs(f.vx)>0) {
            f.rupturaTap=3;f.stepSign=Math.sign(f.vx);
          } else if (horizontal||h.down) f.rupturaTap=0;
          // Resposta imediata da Ignição ao caminhar, inverter e soltar.
          // Toques curtos e a saída da corrida conservam os comandos da Ruptura.
          const speed=run?V.impulseSpeed(f):V.roster[lutador(f)].speed;
          const target=horizontal*speed*(back?0.69:run?profile.run:1);
          f.vx=h.down || stationary ? 0 : f.rupturaTap ?
            f.stepSign*tapCurve[f.rupturaTap--]*profile.tap :
            f.rupturaBrake ? approach(f.vx,0,profile.brake) : target;
          setState(f,h.down ? (back?'guardLow':'crouch') : back?'guard':horizontal?'walk':'idle');
        }
      } else if (f.rupturaDodge) {
        f.vx=f.slipDir*slip[f.rupturaDodge][f.t]*profile.slip[f.rupturaDodge==='air'?1:0];
        if (f.t===2) f.inv=Math.max(f.inv,f.rupturaDodge==='ground'?5:3);
      } else if (f.rupturaStep) {
        f.vx=f.dir*clamp((foe.x-f.x)*f.dir-rules.body-5,0,profile.stride[f.t]);
      } else if (f.estopim) {
        const recovery=f.t-f.move.startup;
        f.vx=f.landed&&recovery>=10&&recovery<=39 ? -f.dir*114/(30*rules.estopim.scale) : 0;
      } else if (f.convergence) {
        convergenceMotion(f,foe);
      } else if (f.endeavor&&attacking(f)&&f.move.id==='rush'){
        const alcance=Math.max(0,(foe.x-f.x)*f.dir-rules.body);
        f.vx=f.spent?0:f.dir*Math.min(alcance,jet[f.t-4]||0);
      } else if (attacking(f) && !f.y) {
        f.vx=f.t<f.move.startup+f.move.active?f.dir*f.move.drive:0;
        if (f.landed && forjaStrike(f.move)) {
          f.vx=0;
          if (f.move.id===V.footwork[f.id].wall && foe.recoil?.kind==='rebound') {
            const age=foe.t-foe.recoil.age;
            f.vx=-f.dir*Math.max(0,13-age*1.8);
          }
        }
      }
    }
    rebound(d,floor,speed) {
      const r=d.recoil;
      if (!r || d.state!=='hit' || !d.hp) return false;
      const f=this.active(r.side), combo=this.combo[r.side];
      if (f.id!==r.source || !f.hp || !d.chain) return false;
      if (floor && r.kind==='bounce') {
        // Na segunda queda só a rasteira ou o arranque podem atingir o rival, por nove quadros.
        derrubar(d,rules.knockdown.throw);
        d.recoil={...r,kind:'floor',age:0,born:this.frame,hold:0,duration:d.remaining};
        return true;
      }
      if (floor) {
        if (r.kind!=='slam' || combo.floor) return false;
        combo.floor=true;
        // Preserva os 20 passos de voo e a janela de retomada na segunda queda.
        d.vy=clamp(7.30+(speed-26)*.065,7.30,7.40);
        d.vx=r.dir*2.4;
        d.remaining=30;
      } else {
        if (r.kind!=='wall' || combo.wall || (r.dir>0?d.x<rules.width-rules.margin:d.x>rules.margin)) return false;
        combo.wall=true;
        d.vx=-r.dir*clamp(speed*.60,5.6,7.4);
        // A parede ainda devolve o alvo, sem anular a perda de sustentação.
        if (d.airHits<2) d.vy=8.6;
        d.remaining=27;
      }
      r.kind=floor?'bounce':'rebound';
      r.age=d.t;
      r.hold=floor?3:6;
      r.born=this.frame;
      r.duration=d.remaining;
      r.speed=speed;
      this.stop=Math.max(this.stop,r.hold);
      this.emit(floor?'groundBounce':'wallBounce',f,r.move,'',
        {forja:true,x:d.x,y:d.y+(floor?6:105),dir:r.dir,stop:r.hold,speed,tier:r.tier,zone:r.zone});
      return true;
    }
    flight(f){
      // Um único impulso confirmado, sem levantar novamente com golpes repetidos.
      const e=f.lancamento,r=rules.estopim,k=r.scale,t=++e.age;
      let x=0,y=0;
      if(t<48){
        const u=t/48;
        x=r.flight*u*(1.36-.36*u);
        y=e.y*(1-u)+4*u*(1-u)*291/k;
      }else if(t<66){
        const u=clamp((t-50)/16,0,1);
        x=r.flight+r.skip*u*(1.25-.25*u);
        y=4*u*(1-u)*83/k;
      }else{
        const u=clamp((t-66)/17,0,1);
        x=r.flight+r.skip+r.slide*u*(2-u);
      }
      const next=clamp(e.x+e.dir*x/k,rules.margin,rules.width-rules.margin);
      f.vx=next-f.x;f.vy=y-f.y;f.y=y;f.x=next;
      if(t===48||t===66){
        f.airHits=0;f.airTech=false;f.slipped=false;
        if(f.defesa)f.defesa.aereaUsada=false;
        this.emit(t===48?'crash':'skid',this.active(e.side),'estopim','',{x:f.x,y:0,dir:e.dir});
      }
      if(t===48&&f.hp){
        const lock=f.remaining;
        setState(f,'knockdown',lock);
        f.lancamento=e;
      }
    }
    physics(f) {
      if(f.lancamento){this.flight(f);return}
      if(V.recursos?.fisica && f.recoil) V.ImpactoR2?.voo?.(f);
      const next=f.x+f.vx;
      f.x=clamp(next,rules.margin,rules.width-rules.margin);
      const r=f.state==='hit' && f.recoil;
      if(f.x!==next&&!f.y&&!f.vy&&(f.atritoR2||r?.kind==='hit'&&V.recursos?.fisica))f.vx=0;
      if (r) {
        const before=Math.abs(f.vx);
        f.vx*=(f.y>0||f.vy!==0) ? .97 : r.drag;
        if (r.kind==='wall') this.rebound(f,false,before);
      } else if (f.state==='hit'||f.state==='block'||f.state==='stagger'||f.state==='knockdown') f.vx*=f.atritoR2||0.86;
      if (f.y>0 || f.vy) {
        if(f.titanFall && f.t===26){f.vy=-22;f.vx=f.dir*-5.8}
        f.y+=f.vy;
        f.vy-=rules.gravity;
        if (f.y>rules.maxY) { f.vy=0; f.y=rules.maxY; }
        if (f.y<=0) {
          const impactSpeed=Math.abs(f.vy+rules.gravity);
          if(f.titanFall && f.hp && this.winner===null && !this.transition){
            const owner=this.active(1-f.side);
            if(owner.epicentre)owner.epicentre.land=this.frame;
            this.stop=Math.max(this.stop,5);
            this.emit('seismicFall',owner,'titan','',{x:f.x,y:0});
          }
          // Se o finalizador esgotou a reação no ar, distinguir a queda
          // passiva de um salto ou recuperação aérea comandada.
          const fimAereo=f.state==='fall' && f.airTech && finalizadores.has(f.reactionMove);
          const incomingX=f.vx;
          f.y=f.vy=f.vx=0;
          f.airHits=0;
          f.airTech=false;
          f.slipped=false;
          if (f.defesa)f.defesa.aereaUsada=false;
          if (f.rupturaDodge==='air') { f.remaining=Math.min(f.remaining,3); f.inv=0; }
          if (f.pursuit) f.pursuit=false;
          if (this.rebound(f,true,impactSpeed)) return;
          if (free.has(f.state) && !fimAereo) setState(f,'idle');
          else if (f.hp && (f.state==='hit' || fimAereo)) {
            derrubar(f,f.remaining+5);
            if(r?.kind==='hit'&&f.hp&&V.recursos?.fisica)
              V.ImpactoR2?.landing(f,impactSpeed,incomingX,this.frame);
          }
        }
      }
    }
    separate() {
      let a=this.active(0), b=this.active(1);
      const width=bodyLimit(a,b);
      if (!width) return;
      if (a.x>b.x) [a,b]=[b,a];
      const gap=width-(b.x-a.x);
      if (gap<=0) return;
      const min=rules.margin, max=rules.width-rules.margin;
      a.x=clamp(a.x-gap/2,min,max-width);
      b.x=a.x+width;
    }
    // As assistências são projeções temporárias. Não participam da colisão dos corpos.
    supportStep() {
      this.assists=this.assists.filter(f => {
        this.advance(f);
        if (!attacking(f)) return false;
        const m=f.move;
        // A investida não pode atravessar o alvo antes de abrir a janela de acerto.
        const target=this.active(1-f.side);
        const distance=(target.x-f.x)*f.dir;
        const step=target.y>200 ? m.drive : Math.min(m.drive,Math.max(0,distance-rules.body*0.7));
        f.vx=f.phase==='recovery'?-3*f.dir:step*f.dir;
        this.physics(f);
        return true;
      });
    }
    spawn(f,m) {
      const trap=m.type==='trap';
      this.projectiles.push({
        id:f.id,side:f.side,kind:m.type,move:m,dir:f.dir,r:m.r,
        primary:this.active(f.side)===f && specials.has(m.id),
        color:V.roster[lutador(f)].color,y:f.y+m.height,
        x:clamp(f.x+(trap?m.range:68)*f.dir,rules.margin,rules.width-rules.margin),
        speed:m.speed || 0, delay:m.delay || 0, arming:m.delay>0,
        life:m.life || Math.ceil(m.range/m.speed)
      });
    }
    // O primeiro impacto já resolveu dano, defesa, medidor e lançamento.
    // Só a apresentação recebe os próximos contatos. Não repetimos a
    // confirmação de combo nem o crédito de um nocaute.
    continuarContato(f){
      const c=f.contatoFisico;
      if(!c||f.t<c.proximo)return;
      f.contatoFisico=null;
      const d=this.active(1-f.side),m=f.move;
      if(!attacking(f)||f.phase!=='active'||!f.landed||!f.hp||f.dir!==c.dir||
         !d.hp||d.inv||lutador(d)!==c.alvo||d.state!=='hit'||d.reactionMove!==m.id||
         d.t!==c.perfil[0]*(c.indice-1)||this.stop)return;
      const box=volume(f,m,true,this.contactBox);
      if(!intersects(box,d))return;
      const force=c.perfil[c.indice],stop=pausaFisica(force);
      const e={type:'hit',id:f.id,side:f.side,move:m.id,dir:f.dir,x:d.x-f.dir*32,
        damage:force,forja:true,tecnica:m.tecnica,air:!!m.air,stop,
        hitIndex:c.indice,hitTotal:c.perfil.length-1,targetId:lutador(d)};
      if(f.endeavor){e.endeavor=true;e.lutador=6}
      placeContact(e,f,d,m,false,box);
      this.pulsoContato=e;
      this.stop=stop;
      if(++c.indice<c.perfil.length){
        c.proximo+=c.perfil[0];
        f.contatoFisico=c;
      }
    }
    melee(f,pending) {
      const ep=f.epicentre;
      if(ep){
        if(f.t===13)this.emit('fault',f,'titan','',{x:f.x+115*f.dir,y:0});
        if(ep.hitAt>=0 && f.t===ep.hitAt+13 && ep.burst<0){
          const d=this.active(1-f.side);
          if(d.hp && !d.inv && d.state==='hit' && d.reactionMove==='titan' &&
             d.chain===ep.chain && Math.abs(d.x-ep.x)<96 && d.y<110)
            pending.push({f,target:d,m:pillar,projectile:false});
          else {ep.crack=-1;ep.hitAt=-1;f.remaining=23}
          return;
        }
      }
      if (!attacking(f) || f.phase!=='active') return;
      const target=this.active(1-f.side);
      let m=f.move;
      if(!janela(f,target))return;
      if(m.partes){
        // Um acerto abre a próxima janela apenas contra o mesmo alvo
        // ainda em reação. Bloquear o primeiro pulso encerra a sequência.
        const i=f.salva?.hits||0;
        const final=i===m.partes.length-1,dupla=m.id==='team';
        m={...m,damage:m.partes[i],hitIndex:i+1,hitTotal:m.partes.length};
        if(!final){
          m.push=dupla?1.8:0;
          m.launch=dupla?19.5:0;
          m.stop=dupla?8:(i===2?5:4);
          m.stun=dupla?32:17;
        }
      }
      if (ranged.has(m.type)) { this.spawn(f,m); f.spent=true; return; }
      if (m.type==='shield') {
        this.active(f.side).shield=m.duration;
        f.spent=true;
        return;
      }
      if (m.type==='counter') return;
      const direct=this.active(f.side)===f && forjaStrike(m);
      const box=volume(f,m,direct,this.contactBox);
      if (!intersects(box,target)) return;
      if(f.convergence){
        pending.push({f,target,m,projectile:false,convergence:{...f.convergence}});
        return;
      }
      // Um golpe aéreo que tocou o chão antes de ficar ativo não atinge pelas costas ou na aterrissagem.
      if (direct && m.air && f.y===0) return;
      if (m.type==='throw' && (target.y>0 || target.state==='hit' || target.state==='block')) return;
      if (m.id==='grab'&&(target.vy||target.state==='enter'||target.state==='exit'))return;
      // Fixar a faixa que tocou o alvo antes de uma troca poder apagar a
      // pose, o agachamento ou a fase ativa de um dos dois lados.
      // contactBox é reutilizada pelo golpe seguinte.
      let toque;
      if(direct && box.pose){
        const tip=distal(box,target.x);
        toque={t:f.t,move:m,dir:f.dir,
          lo:Math.max(target.y,tip?box.lo:box.bottom),
          hi:Math.min(target.y+heightOf(target),tip?box.hi:box.top)};
      }
      pending.push({f,target,m,projectile:false,toque});
    }
    missiles(pending) {
      this.projectiles=this.projectiles.filter(p => {
        p.life--;
        p.x+=p.dir*p.speed;
        if (p.life<0 || p.x<0 || p.x>rules.width) return false;
        // No passo em que o contador chega a zero ainda não há colisão.
        // O aviso no piso e o inspetor usam a mesma fase da simulação.
        p.arming=p.delay>0;
        if (p.arming) {p.delay--; return true;}
        const target=this.active(1-p.side);
        if (!missileHit(p,target) || target.inv) return true;
        pending.push({f:p,target,m:p.move,projectile:true});
        return false;
      });
    }
    catchGrip(f,d){
      const orun=f.id===2&&!f.endeavor,dir=f.dir,s=f.side;
      const pivot=clamp(f.x,rules.margin+(dir===1?183:0),rules.width-rules.margin-(dir===-1?183:0));
      const release=orun?53:23;
      const q=this.grip={s,dir,orun,age:0,release,land:release+(orun?27:23),from:f.x,start:d.x,pivot};
      setState(d,'held',q.land);
      f.spent=true;f.phase='active';
      f.grip=d.grip=q;
      f.vx=d.vx=f.vy=d.vy=0;f.inv=d.inv=2;
      d.dir=-dir;d.shield=0;
      for(const team of this.teams)team.queued=null;
      this.stop=3;
      this.emit('catch',f,'grab','',{dir});
    }
    cancelGrip(){
      if(!this.grip)return;
      for(let i=0;i<2;i++){
        const a=this.active(i);
        if(a.grip!==this.grip)continue;
        a.grip=null;a.inv=0;a.y=a.vy=a.vx=0;
        setState(a,a.hp?'idle':'ko');
      }
      this.grip=null;
    }
    gripStep(){
      const q=this.grip,{dir,s,orun,release,land}=q,f=this.active(s),d=this.active(1-s);
      if(this.stop){this.stop--;return}
      if(f.move?.id!=='grab'||d.state!=='held'){this.cancelGrip();return}
      const t=++q.age,turn=release-14;
      f.t++;d.t++;d.remaining=land-t;
      for(let i=0;i<2;i++){
        const team=this.teams[i];
        if(team.tagCd)team.tagCd--;
        for(const a of team.members)if(a.cd)a.cd--;
        if(this.combo[i].timer&&!--this.combo[i].timer)this.combo[i]=blankCombo();
      }
      // O atacante dá espaço para a troca de lados mesmo encostado na parede.
      const entry=clamp(t/turn,0,1),reach=clamp(t/7,0,1);
      f.x=q.from+(q.pivot-q.from)*entry*entry*(3-2*entry);
      const distance=orun?66:91,top=orun?111:26;
      if(t<=turn){
        const lift=clamp((t-(orun?5:1))/(orun?16:8),0,1);
        const squeeze=orun?clamp((t-21)/9,0,1)*(1-clamp((t-33)/6,0,1)):0;
        d.x=f.x+(q.start-q.from)*(1-reach)+dir*(distance*reach-14*squeeze);
        d.y=top*lift*lift*(3-2*lift)-10*squeeze;
        if(orun&&t===8)this.emit('lift',f,'grab','',{dir});
        if(orun&&t===29){
          this.stop=6;
          this.emit('crush',f,'grab','',{dir,x:d.x,y:d.y+121});
        }
      }else if(t<=release){
        const u=(t-turn)/14;
        d.x=f.x+dir*(distance*Math.cos(Math.PI*u)-21*u);
        d.y=top+(orun?69:123)*u+87*Math.sin(Math.PI*u);
        if(t===release-4)f.dir=-dir;
        if(t===release)this.emit('toss',f,'grab','',{dir:-dir,x:d.x,y:d.y+96});
      }else{
        const u=(t-release)/(land-release),span=orun?476:388;
        d.x=clamp(f.x-dir*(distance+21+(span-distance-21)*u),rules.margin,rules.width-rules.margin);
        d.y=((orun?180:149)+184*u)*(1-u);
      }
      f.strideX=f.x;d.strideX=d.x;
      // Os projéteis e apoios seguem o próprio tempo. Não podem atingir a dupla presa.
      this.supportStep();
      if(this.projectiles.length)this.missiles([]);
      if(t===land){
        f.grip=d.grip=this.grip=null;
        f.inv=d.inv=0;d.y=0;d.dir=dir;
        this.impact({f,target:d,m:f.move,projectile:false,release:true});
        derrubar(d);
        d.vy=0;d.vx=-dir*(orun?6:4);
        f.remaining=13;f.phase='recovery';f.t=f.move.startup+f.move.active;
      }
      if(this.inspector)this.inspector.capture(this,[]);
      if(!this.practice)this.results();
    }
    // Retorna quem sofreu dano (pode ser o atacante), false se não houve
    // contato, ou undefined se a defesa/captura absorveu a tentativa.
    impact({f,target:d,m,projectile,convergence,initialVy=d.vy,initialVx=d.vx,sourceVx=f.vx,release=false,toque},riposte=false,touched=0) {
      const s=f.side;
      // A armadilha pode sobreviver à troca. Nunca dá confirmação de golpe ao substituto.
      const forja=projectile ? !!f.primary :
        this.active(s)===f && (forjaStrike(m) || riposte && m.type==='counter');
      const pickup=forja && d.state==='knockdown' && d.recoil?.kind==='floor' &&
        d.recoil.side===s && d.t<9 && !this.combo[s].otg && (m.id==='low'||m.id==='rush');
      const locked=m.id==='estopim'||m.id==='titan';
      // Guarda e esquiva não salvam quem está dentro da área do soco.
      // Preservar queda, limite de combo e proteção de entrada do reserva.
      const evading=locked&&(d.rupturaDodge||d.state==='dash'&&d.backstep||d.state==='parry'||d.defesa?.acao==='airTech');
      if (!d.hp || !pickup && ((d.inv&&!evading) || d.state==='knockdown')) return;
      if(m.id==='grab'&&!release){
        if(this.active(s)===f&&f.move===m&&f.state==='throw')this.catchGrip(f,d);
        return;
      }
      if (m.air && d.move?.anti && d.phase!=='recovery') return false;
      // Na troca simultânea os dois golpes valem. Se o atacante já sofreu
      // o outro golpe, preserve sua reação em vez de retomar a pose de ataque.
      const followThrough=!projectile && f.state!=='hit';
      if (followThrough) f.spent=true;
      if (d.convergence && d.id===4 && d.t<d.move.evade && !m.cost && m.type!=='throw') {
        if (!d.convergence.evaded) {
          d.convergence.evaded=true;
          this.emit('evade',d,'team',d.move.name,{dir:d.dir,convergence:{...d.convergence}});
        }
        return;
      }
      if (mirrorReady(d,m)) {
        const reply=mirrorReply(this,d);
        if(reply&&!(touched&(1<<reply.target.side)))return this.impact(reply,true,touched);
        return;
      }
      const point={
        x:d.x+(f.x<d.x?-32:32),
        y:d.y+(m.level==='low'?42:d.low?91:m.level==='high'?166:125)
      };
      if(m.tecnica){
        point.tecnica=m.tecnica;
        if(m.hitIndex){point.hitIndex=m.hitIndex;point.hitTotal=m.hitTotal}
        if(m.tecnica==='super')point.y=clamp(f.y+149,d.y,d.y+heightOf(d));
      }
      // Uma assistência já disparada conserva a direção ao trocar de lado.
      const dir=convergence?.dir ?? (projectile ? f.dir : this.active(s).x<d.x?1:-1);
      if(toque && !pickup && toque.dir===dir){
        point.toque=toque;
        point.dir=dir;
      }
      const physics=forja&&!projectile&&!pickup&&V.recursos?.fisica?V.ImpactoR2:null;
      const contact=physics?.contact(f,d,m,dir,sourceVx,initialVx);
      if(contact)point.contatoR2=contact;
      if (convergence) {
        point.convergence=convergence;
        point.dir=dir;
        point.x=d.x-(f.id===1?0:dir*32);
        point.y=clamp(convergence.contact,Math.max(d.y,convergence.bottom),
          Math.min(d.y+heightOf(d),convergence.top));
      }
      if (projectile) missileContact(point,f,d);
      else if (forja) point.y=pickup?36:clamp(m.tier?f.y+m.contact:point.y,Math.max(d.y,f.y+m.minY),Math.min(d.y+heightOf(d),f.y+m.maxY));
      if (!projectile && !convergence && !pickup) superposition(point,volume(f,m,forja,this.contactBox),d);
      const guarding=d.state==='guard' || d.state==='guardLow' || d.state==='block';
      const impact=V.recursos?.impacto?V.ImpactoR2:null;
      const match=m.level==='mid' || (m.level==='low')===d.low;
      if (!locked && m.type!=='throw' && !riposte && (d.shield && free.has(d.state) || guarding && match)) {
        const low=d.low, perfect=guarding && (!d.defesa||match) && d.backAge<rules.perfect && d.state!=='block';
        if(d.defesa)Defesa.proteger(d,m,point,perfect,d.shield);
        d.shield=0;
        this.addMeter(d.side,perfect?rules.perfectGain:rules.guardGain);
        this.addMeter(s,perfect?0:m.gain*.24);
        const hold=impact?.pause(f,m,point.quebra?'break':perfect?'perfect':'block');
        if(hold)point.stop=hold;
        this.stop=Math.max(this.stop,hold??(perfect?7:3));
        this.emit(perfect?'perfect':'block',f,m.id,perfect?'Defesa perfeita':'Defesa',point);
        d.vx=dir*(perfect?1.3:(m.blockPush??m.push)*0.7);
        setState(d,perfect?'parry':'block',perfect?5:m.block);
        d.low=low;
        if (perfect) d.inv=9;
        if(d.defesa)Defesa.bloquear(this,d,m,point,perfect);
        if(contact)physics.recoil(d,contact);
        return;
      }
      const resposta=!projectile&&this.active(s)===f&&m.resposta===true;
      if(resposta)point.resposta=true;
      const counter=resposta || riposte || convergence?.evaded || attacking(d) && d.phase==='startup';
      const punish=attacking(d) && d.phase==='recovery';
      // O contador exibido pode durar mais do que a janela real de combo.
      if (!pickup && (d.state!=='hit' || !d.chain)) this.combo[s]=blankCombo();
      const combo=this.combo[s];
      if (pickup) { d.inv=0; combo.otg=true; }
      combo.hits++;
      combo.timer=rules.comboDisplay;
      combo.moves.push(m.id);
      abertura(this,f,d,m,combo,point);
      const scale=escalaDano(combo,m);
      const baseDamage=m.damage+(convergence?.boost ? m.bonus : 0);
      const power=Math.round(baseDamage*scale*(point.repeticaoR7 ? .75 : 1)*(resposta?1.18:counter?rules.counterBonus:punish?rules.punishBonus:1));
      const damage=this.practice ? power : Math.min(d.hp,power);
      d.hp=Math.max(this.practice ? 1 : 0,d.hp-damage);
      d.lastDamage=damage;
      // O limite pertence ao alvo. Soltar o combo, usar outra família de
      // botões ou chamar uma assistência não renova o impulso durante o voo.
      const airHits=d.y>0 ? ++d.airHits : 0;
      const repeated=d.reactionMove===m.id;
      d.reactionMove=m.id;
      combo.damage+=damage;
      if (followThrough) f.landed=true;
      // Ação confirmada rende mais que absorver o golpe. Uma rajada de
      // vários acertos dá ao defensor crédito pelo dano, sem bônus por pulso.
      this.addMeter(s,m.gain*(point.repeticaoR7?.5:1)*Math.max(.55,1-.08*(combo.hits-1)));
      this.addMeter(d.side,(m.cost?0:.04)+damage/680);
      const hold=m.hitIndex&&m.hitIndex<m.hitTotal?m.stop:impact?.pause(f,m,counter?'counter':punish?'punish':'hit');
      const fisico=impact&&forja&&!projectile&&!pickup&&!convergence&&!riposte&&
        followThrough&&d.hp&&combo.hits<rules.maxHits&&specials.has(m.id)
        ?iniciarContato(f,d,m,point,hold??m.stop):undefined;
      const pause=fisico??hold??(m.stop+(counter&&m.id!=='estopim'?1:0));
      if(hold)point.stop=hold;
      this.stop=Math.max(this.stop,pause);
      if (forja) {
        placeContact(point,f,d,m,pickup,projectile||pickup||convergence?null:this.contactBox);
        Object.assign(point,{forja:true,dir,projectile:!!projectile,air:!!m.air,last:d.hp===0,stop:pause});
        if (!projectile) {
          if (m.ender) {
            point.ender=true;
            // Gatilho único no dano real, inclusive o golpe que encerra o duelo.
            // O alvo é capturado antes de uma eventual entrada das reservas.
            if (combo.hits>=5 && damage>0)
              Object.assign(point,{ascensao:true,ascensaoHits:combo.hits,targetId:d.id});
          }
          // O desenho do atacante solta antes da reação. O relógio lógico,
          // a física e as janelas de entrada permanecem os mesmos.
          if (followThrough)
            f.rupturaHit={at:this.frame,total:point.stop,hold:Math.max(2,Math.ceil(point.stop*V.ruptura[f.id].hold))};
        }
        // Na troca simultânea prevalece a maior pausa visual do passo.
        if (counter || punish) this.forjaSlow=Math.max(touched?this.forjaSlow:0,counter?6:4);
      }
      if(m.id==='grab'){point.dir=dir;point.x=d.x;point.y=28}
      if(m.tecnica==='special'||m.tecnica==='skill'){
        const v=volume(f,m,forja,this.contactBox);
        if(v.leque){
          const y=f.y+151,h=meiaAltura(v,d.x);
          point.y=clamp(y,Math.max(y-h,d.y),Math.min(y+h,d.y+heightOf(d)));
        }else superposition(point,v,d);
      }
      if(m.hitIndex){
        point.dir=dir;point.stop=pause;
        if(followThrough&&f.move?.partes){
          f.salva={hitAt:f.salva?.hitAt??f.t,hits:m.hitIndex,chain:combo.hits,alvo:lutador(d)};
          if(convergence&&f.convergence){
            convergence.hitAt=f.convergence.hitAt=f.salva.hitAt;
            if(m.hitIndex===2){f.vy=-2.5;f.vx=0}
          }
        }
      }
      if(m.id==='titan'){point.pillar=!!m.pillar;point.stop=this.stop;point.dir=dir}
      if(m.id==='estopim'){point.dir=dir;point.targetId=d.id;point.stop=m.stop}
      this.emit(counter?'counter':punish?'punish':'hit',f,m.id,
        counter?'Contra-ataque':punish?'Punição':'',{...point,damage});
      const breaker=combo.hits>=rules.maxHits;
      // Preserva fraco → calcanhar e as finalizações. Repetir a mesma força
      // já no segundo contato não volta a levantar a dupla.
      const drop=airHits>0 && (breaker || airHits>=rules.maxAirHits);
      let liftCap=Infinity;
      if (drop) liftCap=Math.min(-9,initialVy);
      else if (airHits>=3) liftCap=-1.5;
      else if (airHits===2) liftCap=repeated?0:6.2;
      const stun=breaker?12:Math.max(9,m.stun+(counter?4:0)-Math.max(0,combo.hits-4)*2);
      if (d.state==='exit') this.teams[d.side].next=null;
      if (d.state==='activation') this.cancelSuperFreeze();
      setState(d,'hit',stun);
      d.chain=combo.hits;
      d.vx=dir*(breaker?18:m.push);
      d.vy=breaker?9:m.launch || (d.y>0 ? Math.max(3.8,initialVy*0.52) : 0);
      if (forja && !breaker && d.hp) {
        // Duas entradas leves encurtam a reação e impedem novas repetições.
        const doubleJab=m.id==='light' && !m.air && combo.moves[combo.hits-2]==='light';
        // A trava de repetição vale também para P1/K1. Só a troca de
        // família habilita a folga seletiva de uma continuação distinta.
        const direct=followThrough&&this.active(s)===f&&!m.air&&!m.reversao;
        const mixed=doubleJab&&direct&&combo.lastLight&&m.labStrike&&combo.lastLight!==m.labStrike;
        combo.lastLight=direct&&m.id==='light'?m.labStrike:null;
        if (doubleJab)d.remaining=Math.min(14,d.remaining);
        // O forte agora permite ao Punho de brasa acertar um passo antes no
        // extremo do alcance. Conserva a mesma janela para confirmar o super.
        if (f.id===0 && m.id==='special' && !m.air && combo.moves[combo.hits-2]==='heavy') d.remaining++;
        const kind=m.air && m.id==='heavy' && !combo.floor?'slam':
          m.id===V.footwork[f.id].wall && !combo.wall?'wall':'hit';
        const drag=m.air ? .86 : (groundDrag[m.id]??.86);
        if (!m.air && !d.y && !d.vy && drag!==.86) d.vx=dir*groundSpeed(m,drag);
        d.recoil={kind,doubleJab,mixed,actor:lutador(f),direct,source:f.id,move:m.id,side:s,dir,weight:m.stop,age:0,zone:point.zone,tier:point.tier,
          duration:d.remaining,born:this.frame,hold:point.stop,drag,pickup};
        if (m.ender) {
          d.vy=m.air?-descent[f.id]:m.launch;
          if (followThrough && m.air) { f.vy=-16.6; f.vx=dir*1.2; }
          d.inv=Math.max(d.inv,d.remaining);
        } else if (kind==='slam') {
          d.vy=-20;
          if (followThrough) f.vy=-17.5;
          d.remaining=Math.max(30,d.remaining);
        } else if (m.id==='axe') {
          // O golpe mantém a dupla em um arco curto e deixa o rival
          // ao alcance do fraco. A gravidade continua a agir normalmente.
          d.vy=m.lift??3.2;
        } else if (m.air && m.id==='light') {
          d.vy=7.6;
        } else if (pickup && m.id==='low') d.vy=5.4;
        if (followThrough && m.air && (jumping[m.id]||m.id==='axe'))
          f.vx=dir*Math.min(3,Math.max(0,(d.x-f.x)*dir-rules.body)*0.048);
        if (kind==='wall') d.vx=dir*V.footwork[f.id].force;
        // O punho de Orun projeta para cima. Com o arrasto aéreo novo, igualar
        // a distância no primeiro instante em que o super pode alcançar o alvo.
        if (f.id===2 && !f.endeavor && m.id==='special')
          d.vx=dir*m.push*travel(.86,14)/travel(.97,14);
      }
      d.vy=Math.min(d.vy,liftCap);
      // Quem acompanha o golpe recebe a trajetória já limitada do alvo.
      if (forja && followThrough && m.air && !breaker && d.hp) {
        if (m.id==='axe') f.vy=clamp(d.vy+(d.y-f.y)*.065,-4,7);
        else if (m.id==='light')
          f.vy=clamp((d.y-f.y)*.058+d.vy-1.2,d.vy>0?1.4:-9,10);
      }
      if (drop) {
        // Até a queda mais alta termina em 21 passos com vy <= -9.
        // Mantém a reação e a proteção até o knockdown, sem outro ricochete.
        d.remaining=Math.max(d.remaining,28);
        d.inv=Math.max(d.inv,d.remaining);
        if (d.recoil) d.recoil.kind='hit';
      }
      if(m.id==='estopim'&&!drop&&!breaker){
        d.lancamento={x:d.x,y:d.y,dir,side:s,frame:this.frame,age:0,
          start:f.estopim?.origin??f.x,fist:f.x,id:d.id};
        d.dir=-dir;d.inv=d.remaining=124;d.vx=d.vy=0;d.recoil=null;
        if(followThrough)f.vx=0;
        combo.timer=Math.max(combo.timer,141);
      }
      if(m.id==='titan' && !breaker && !drop && f.epicentre){
        const ep=f.epicentre;
        if(m.pillar){
          ep.burst=this.frame;
          d.titanFall=true;d.inv=Math.max(d.inv,d.remaining);
        }else if(!airHits && d.hp>0){
          ep.x=d.x;ep.hitAt=f.t;ep.crack=this.frame;ep.chain=d.chain;
          f.remaining=71;
        }
      }
      if (d.recoil) d.recoil.duration=d.remaining;
      if(contact&&!breaker)physics.recoil(d,contact);
      if (breaker) {
        d.inv=36;
        this.emit('evade',d,'','Limite de combo');
      }
      return d;
    }
    resolve(solarMask=0) {
      const pending=[];
      if(!solarMask||solarMask&1)this.melee(this.active(0),pending);
      if(!solarMask||solarMask&2)this.melee(this.active(1),pending);
      if(!solarMask){
        for (const ally of this.assists) this.melee(ally,pending);
        this.missiles(pending);
      }
      // O treino conserva o instante anterior à reação, inclusive o projétil
      // que deixou a lista ao encostar. Nenhuma cópia na luta normal.
      // F8 também pode entrar no meio da pausa de um impacto já ocorrido.
      let monitor=this.inspector;
      if (!monitor && this.mode==='training' && pending.length && V.Inspector)
        monitor=this.lastImpact??=new V.Inspector(this);
      if(monitor)monitor.capture(this,pending);
      if (pending.length>=2 && pending[0].m.type==='throw' && pending[1].m.type==='throw') {
        for (const {f} of pending.splice(0,2)) {
          setState(f,'parry',12);
          f.vx=-f.dir*4; f.inv=12;
          this.emit('evade',f,'throw','Escape');
        }
      }
      // Um ataque que já alcançou o oponente interrompe a tentativa de pegar.
      if(pending.length>1)for(let i=pending.length-1;i>=0;i--){
        if(pending[i].m.id==='grab'&&pending.some(c=>c.target===pending[i].f))pending.splice(i,1);
      }
      // O primeiro acerto aéreo também move quem o aplica. Calcule a reação
      // do outro acerto a partir da trajetória anterior à troca.
      if (pending.length>1) for (const c of pending) {
        c.initialVy=c.target.vy;
        c.initialVx=c.target.vx;
        c.sourceVx=c.f.vx;
      }
      // Um impacto por alvo e por passo. A prioridade segue a coleta acima.
      // Em acerto do titular, a assistência que ainda está em campo pode
      // tentar novo contato após a pausa, como já acontece com golpes físicos.
      // Não prolongar a vida, garantir o segundo dano ou burlar uma defesa.
      let touched=0,confirmed=0;
      if(pending.length>1){
        // Manter o primeiro contato de cada alvo. Uma resposta do titular
        // tem precedência sobre o próprio apoio, inclusive se o projétil
        // dele entrou na lista antes do disparo que acionou o Espelho.
        const first=pending[0],i=pending.findIndex(c=>c.target!==first.target);
        const second=pending[i];
        if(second&&mirrorReady(second.target,second.m)){
          if(mirrorReady(first.target,first.m)){
            // Dois Espelhos ativos com contatos próprios. Reservar ambas
            // as defesas antes que uma reação interrompa a outra.
            pending.splice(i,1);pending.shift();
            if(!first.projectile)first.f.spent=true;
            if(!second.projectile)second.f.spent=true;
            const replies=[mirrorReply(this,first.target),mirrorReply(this,second.target)];
            touched=3;
            for(const reply of replies){
              if(!reply)continue;
              const victim=this.impact(reply,true);
              if(victim)confirmed|=1<<victim.side;
            }
          }else{
            pending.splice(i,1);
            pending.unshift(second);
          }
        }
      }
      for (const contact of pending) {
        const {target,f,m,projectile}=contact,bit=1<<target.side;
        if (touched&bit) {
          if ((confirmed&bit) && projectile && (m.id==='assist'||m.id==='alt'||m.id==='link') &&
              f.life>0 && target.hp && !target.inv) {
            this.projectiles.push(f);
            if(monitor)monitor.retained=true;
          }
          continue;
        }
        const victim=this.impact(contact,false,touched);
        if(victim===false)continue;
        touched|=bit;
        // Espelho vivo consome o ataque em Sael e, se alcançar o rival,
        // reserva também o alvo da resposta antes de avaliar assistências.
        if(victim){
          const hit=1<<victim.side;
          touched|=hit;
          if(victim!==target||(!projectile&&this.active(f.side)===f))confirmed|=hit;
        }
      }
      if(monitor){
        monitor.contacts(this);
        if(this.stop){
          monitor.until=this.frame+this.stop;
          this.lastImpact=monitor;
        }
      }
    }
    finish(winner,reason) {
      this.cancelSuperFreeze();
      this.cancelGrip();
      this.winner=winner;
      this.reason=reason;
      this.projectiles=[];
      this.assists=[];
      for (let s=0;s<2;s++) {
        let f=this.active(s);
        if (s===winner && !f.hp) {
          // Nocaute duplo em que só uma das equipes ainda tem reservas.
          const team=this.teams[s], previous=f;
          team.active=team.members.findIndex(member=>member.hp>0);
          f=this.active(s);
          f.x=previous.x;
          f.dir=previous.dir;
          f.y=f.vy=0;
        }
        setState(f,s===winner?'win':'ko');
        f.vx=0;
      }
    }
    results() {
      const a=this.active(0), b=this.active(1);
      if (!a.hp || !b.hp) {
        for (const f of [a,b]) if (!f.hp) {
          setState(f,'ko');
          this.emit('ko',f,'','Nocaute');
        }
        const alive=this.teams.map(team=>team.members.some(f=>f.hp>0));
        if (!alive[0] || !alive[1]) {
          this.finish(alive[0]===alive[1]?-1:alive[0]?0:1,'Nocaute');
          return;
        }
        this.transition=(a.lancamento||b.lancamento)?85:46;
        for (const f of [a,b]) f.vx=0;
        this.assists=[];
        this.projectiles=[];
        return;
      }
      if (this.clock>0) {
        this.time=Math.ceil(--this.clock/60);
        if (!this.clock) {
          const score=this.teams.map(t => t.members.reduce((sum,f)=>sum+f.hp/f.maxHp,0)/t.members.length);
          this.finish(Math.abs(score[0]-score[1])<1e-8?-1:score[0]>score[1]?0:1,'Tempo esgotado');
        }
      }
    }
    reinforcements() {
      this.cancelSuperFreeze();
      this.cancelGrip();
      this.forjaSlow=0;
      this.combo=[blankCombo(),blankCombo()];
      for (let s=0;s<2;s++) {
        const t=this.teams[s];
        t.entradaR7=null;
        const replaced=!this.active(s).hp;
        if (replaced) t.active=t.members.findIndex(f=>f.hp>0);
        const f=this.active(s);
        f.x=pos(s); f.y=f.vx=f.vy=0;
        f.dir=s?-1:1;
        f.slipped=false;f.rupturaCd=0;f.stride=0;
        f.inv=18; f.chain=f.airHits=0; f.wasBack=false; f.shield=0;
        t.queued=t.next=null;
        t.last=history();
        setState(f,'enter',16);
        if (replaced) this.emit('tag',f,'tag',V.roster[lutador(f)].name);
      }
    }
    startSuperFreeze(){
      let mask=0;
      for(let s=0;s<2;s++){
        const team=this.teams[s],q=team.queued;
        if(q?.id!=='titan')continue;
        const f=this.active(s),m=V.moves[lutador(f)].titan;
        if(!m||!f.hp||f.y||f.vy||f.move===m){team.queued=null;continue}
        if(!free.has(f.state)&&!(f.landed&&this.canCancel(f,'super')))continue;
        team.queued=null;
        if(team.energy<m.cost){this.error(f,'Exige '+m.cost+' níveis');continue}
        this.addMeter(s,-m.cost);
        if(free.has(f.state))f.dir=this.active(1-s).x>=f.x?1:-1;
        setState(f,'activation');
        team.classicLast={id:m.id,actor:f.id,frame:this.frame,front:f.dir>0?'right':'left',shortcut:!q.classic};
        this.emit('activation',f,m.id,m.name);
        mask|=1<<s;
      }
      if(!mask)return false;
      const cfg=rules.titan,seal=Math.max(0,cfg.freeze|0),m=V.moves[2].titan;
      const release=seal+m.startup,frames=release+m.active-1;
      this.superFreeze={mask,titan:true,age:0,seal,release,frames,flash:clamp(cfg.flash|0,0,seal),intensity:clamp(cfg.intensity,0,1)};
      if(!seal)for(let s=0;s<2;s++)if(mask&(1<<s))this.control(s);
      if(this.inspector)this.inspector.capture(this,[]);
      return true;
    }
    titanStep(q){
      this.events.length=0;
      const age=++q.age;
      if(age<q.seal)return;
      for(let s=0;s<2;s++)if(q.mask&(1<<s)){
        const a=this.active(s);
        if(age===q.seal)this.control(s);
        else{
          ++a.t;--a.remaining;
          if(age>=q.release)a.phase='active';
        }
      }
      // A frente da fissura conserva a área de cada quadro. Só a
      // colisão do martelo pode acontecer antes de o tempo voltar.
      if(age>=q.seal+13)this.resolve(q.mask);
      if(this.stop||age>=q.frames){
        this.superFreeze=null;
        if(!this.practice&&(!this.active(0).hp||!this.active(1).hp))this.results();
      }
    }
    cancelSuperFreeze(){
      if(!this.superFreeze)return;
      const q=this.superFreeze;
      this.superFreeze=null;
      if(q.prominence){
        for(let s=0;s<2;s++)if(q.mask&(1<<s)){
          const a=this.active(s);if(a.ignicao!=null)setState(a,a.hp?'idle':'ko');
        }
        return;
      }
      if(q.solar){
        for(let i=0;i<2;i++)if((q.mask&(1<<i))&&this.active(i).estopim)setState(this.active(i),'idle');
        return;
      }
      for(let s=0;s<2;s++){
        const f=this.active(s);
        if((q.mask&(1<<s))&&(f.state==='activation'||f.epicentre))setState(f,f.hp?'idle':'ko');
      }
    }
    startSolar(){
      // Antes de qualquer ação do rival, inclusive de quem estiver no J1.
      // Dois comandos válidos no mesmo passo dividem a mesma pausa.
      let mask=0;
      for(let s=0;s<2;s++){
        const team=this.teams[s],q=team.queued;
        if(q?.id!=='estopim')continue;
        const a=this.active(s);
        if(!free.has(a.state)&&!this.canCancel(a,q.id))continue;
        if(free.has(a.state))a.dir=this.active(1-s).x>=a.x?1:-1;
        if(!this.perform(a,q,this.inputs[s].held||{}))continue;
        team.queued=null;
        if(!a.estopim)continue;
        if(q.classic)team.classicLast={id:q.id,actor:a.id,frame:this.frame,front:q.front};
        mask|=1<<s;
      }
      if(!mask)return false;
      const {freeze,flash,intensity}=rules.estopim;
      const seal=Math.max(0,freeze|0),frames=V.moves[0].estopim.startup+seal;
      this.superFreeze={solar:true,mask,age:0,frames,seal,flash,intensity};
      if(this.inspector)this.inspector.capture(this,[]);
      return true;
    }
    solarStep(q){
      // Só o punho avança. Não simular hitstun, relógio, projéteis, IA,
      // assistências, defesa ou comandos do alvo até resolver a colisão.
      this.events.length=0;
      const r=rules.estopim,age=++q.age;
      const seal=age>12&&age<=12+q.seal;
      for(let s=0;s<2;s++)if(q.mask&(1<<s)){
        const a=this.active(s),e=a.estopim;
        if(age===13)this.emit('activation',a,'estopim','',{dir:a.dir});
        if(seal)continue;
        const t=++a.t;
        a.remaining--;
        if(t===13)this.emit('charge',a,'estopim','',{dir:a.dir});
        if(t===29)this.emit('cry',a,'estopim','',{dir:a.dir});
        if(t===r.dashAt-1)this.emit('ignition',a,'estopim','',{dir:a.dir});
        if(t>r.dashAt){
          const u=clamp((t-r.dashAt)/r.dash,0,1);
          const advance=.16*u+.84*u*u*(2.1-1.1*u);
          a.x=e.origin+a.dir*e.travel*advance*(q.mask===3?.5:1);
          a.strideX=a.x;
        }
        if(t===a.move.startup)a.phase='active';
      }
      if(age<q.frames)return;
      this.superFreeze=null;
      this.resolve(q.mask);
      if(!this.practice&&(!this.active(0).hp||!this.active(1).hp))this.results();
    }
    // A disputa já passou pelo Estopim e pelo Martelo. Dois Endeavors
    // simultâneos compartilham o mesmo relógio. Cada um paga sua barra uma vez.
    startProminence(){
      let mask=0;
      for(let s=0;s<2;s++){
        const team=this.teams[s],q=team.queued,a=this.active(s);
        if(!a.endeavor||q?.id!=='super'||q.variant||team.energy<V.moves[lutador(a)].super.cost)continue;
        if(free.has(a.state))a.dir=this.active(1-s).x>=a.x?1:-1;
        if(!this.perform(a,q,this.inputs[s]?.held||{}))continue;
        team.queued=q.after||null;
        if(a.move?.tecnica!=='super'||a.t!==0)continue;
        if(q.classic)team.classicLast={id:q.id,actor:lutador(a),frame:this.frame,front:q.front};
        mask|=1<<s;
      }
      if(!mask)return false;
      // Respeitar a guarda que entrou junto com a ativação. A leitura
      // posterior não modifica a posição do oponente durante a parada.
      for(let s=0;s<2;s++)if(!(mask&(1<<s))){
        const d=this.active(s),h=this.inputs[s]?.held||{};
        if(free.has(d.state)&&!d.y&&!d.vy&&Number(!!h.right)-Number(!!h.left)===-d.dir){
          d.backAge=d.wasBack?d.backAge+1:0;d.wasBack=true;
          setState(d,h.down?'guardLow':'guard');
        }
      }
      return this.freezeProminence(mask);
    }
    freezeProminence(mask){
      for(let s=0;s<2;s++)if(mask&(1<<s))this.active(s).ignicao=0;
      this.stop=0;
      this.superFreeze={prominence:true,mask,age:0,frames:84};
      if(this.inspector)this.inspector.capture(this,[]);
      return true;
    }
    prominenceStep(q){
      this.events.length=0;
      const age=++q.age;
      for(let s=0;s<2;s++)if(q.mask&(1<<s)){
        const hero=this.active(s),next=Math.floor(age*hero.move.startup/q.frames);
        hero.ignicao=age;
        hero.remaining-=next-hero.t;
        hero.t=next;
        if(next===hero.move.startup)hero.phase='active';
      }
      if(age<q.frames)return;
      this.superFreeze=null;
      this.resolve(q.mask);
      if(!this.practice&&(!this.active(0).hp||!this.active(1).hp))this.results();
    }
    step(inputs=emptyInputs) {
      this.pulsoContato=null;
      if(this.orbita37&&V.Orbita37.advance(this))return;
      const freeze=this.superFreeze;
      if(freeze){
        // A pausa de ativação não consome o relógio de combate nem o hitstop.
        let valid=this.winner===null&&!this.transition;
        for(let s=0;s<2&&valid;s++){
          const f=this.active(s);
          valid=f.hp>0 && (!(freeze.mask&(1<<s)) || (freeze.prominence?f.ignicao!=null&&f.move?.tecnica==='super':freeze.solar?!!f.estopim:f.state==='activation'||!!f.epicentre));
        }
        if(!valid)this.cancelSuperFreeze();
        else if(freeze.prominence)return this.prominenceStep(freeze);
        else if(freeze.solar)return this.solarStep(freeze);
        else return this.titanStep(freeze);
      }
      this.frame++;
      this.events=[];
      if (this.winner!==null || this.transition) {
        if (this.stop) {this.stop--; return;}
        for (let s=0;s<2;s++) {
          const f=this.active(s);
          f.t++; this.physics(f);
        }
        if (this.transition && --this.transition===0) this.reinforcements();
        return;
      }
      if(this.grip){this.gripStep();return}
      const external=this.mode==='versus'||this.practice&&(this.dummy==='replay'||this.dummy==='local');
      this.inputs=[inputs[0] || noInput(),external?inputs[1] || noInput():
        (this.stop ? {held:this.inputs[1].held,pressed:{}} : this.opponentInput())];
      for(let s=0;s<2;s++){
        const input=this.inputs[s];
        // Os sinais de alto nível são exclusivos da CPU e dos ensaios internos.
        // Bloqueie também entradas de fitas antigas antes de ler os comandos.
        if(this.options.classicOnly&&(!s||external)){
          const p=input.pressed||{},h=input.held||{};
          if(p.special||p.team||p.sol||p.end||h.special||h.team||h.sol||
             (p.a1||p.a2)&&!(p.down||h.down)&&!!(p.left||h.left)===!!(p.right||h.right)){
            const clean={...p},held={...h};
            for(const k of ['special','team','sol','end']){delete clean[k];delete held[k]}
            if(!(held.down||clean.down)&&!!(held.left||clean.left)===!!(held.right||clean.right)){
              delete clean.a1;delete clean.a2;
            }
            this.inputs[s]={...input,pressed:clean,held};
          }
        }
        this.read(s,this.inputs[s]);
      }
      if (this.stop) {
        this.stop--;
        if(!this.stop)for(let s=0;s<2;s++){
          const f=this.active(s),c=f.contatoFisico,q=this.teams[s].queued;
          // Se já há cancelamento confirmado, a segunda colisão não
          // ocorrerá. Conserve a pausa original até a saída do golpe.
          if(c&&c.indice===2&&q&&this.teams[s].energy>=(V.moves[lutador(f)][q.id]?.cost||0)&&this.canCancel(f,q.id)){
            this.stop=Math.max(this.stop,c.restante);
            f.contatoFisico=null;
          }
        }
        return;
      }
      if((this.teams[0].queued?.id==='estopim'||this.teams[1].queued?.id==='estopim')&&this.startSolar())return;
      if((this.teams[0].queued?.id==='titan'||this.teams[1].queued?.id==='titan')&&this.startSuperFreeze())return;
      if((this.teams[0].queued?.id==='super'&&this.active(0).endeavor||
          this.teams[1].queued?.id==='super'&&this.active(1).endeavor)&&this.startProminence())return;
      if (Defesa.pulso(this)){
        if(this.inspector)this.inspector.capture(this,[]);
        return;
      }
      if (this.forjaSlow) this.forjaSlow--;
      let prominenceMask=0;
      for (let s=0;s<2;s++) {
        const t=this.teams[s], combo=this.combo[s];
        if (t.tagCd) t.tagCd--;
        for (const f of t.members){
          if (f.cd) f.cd--;
          if (f.defesa) Defesa.passo(f);
        }
        if (combo.timer && --combo.timer===0) {
          if (this.practice) this.active(1-s).hp=this.active(1-s).maxHp;
          this.combo[s]=blankCombo();
        }
        // advance() pode liberar um Super enfileirado no último passo da
        // recuperação. control() já debitou a barra e processou a guarda.
        const bufferedSuper=t.queued?.id==='super';
        this.control(s);
        if(bufferedSuper){
          const f=this.active(s);
          if(f.endeavor&&f.t===0&&f.move?.tecnica==='super')prominenceMask|=1<<s;
        }
      }
      if(prominenceMask){this.freezeProminence(prominenceMask);return}
      if(this.stop&&this.events.some(e=>e.id===3&&e.type==='super'&&e.move==='super')&&V.Orbita37?.open(this))return;
      this.physics(this.active(0));
      this.physics(this.active(1));
      this.separate();
      // A passada é função do piso realmente percorrido, inclusive na parede.
      for (let side=0;side<2;side++) {
        const f=this.active(side);
        if (f.convergence && (!f.spent||f.salva?.hits===1) && f.phase!=='recovery')
          convergenceArea(f,this.active(1-side));
        const stride=f.rupturaRun?'run':f.state==='walk'||f.state==='guard'?'walk':'';
        if (f.strideKind!==stride) f.stride=0;
        if (stride && Number.isFinite(f.strideX))
          f.stride=(f.stride+clamp((f.x-f.strideX)*f.dir,-16,16)+1120)%1120;
        f.strideX=f.x;f.strideKind=stride;
      }
      this.supportStep();
      this.resolve();
      if(this.orbita37)V.Orbita37.after(this);
      this.continuarContato(this.active(0));
      this.continuarContato(this.active(1));
      if(V.Passos){
        V.Passos.update(this.active(0));
        V.Passos.update(this.active(1));
      }
      if (!this.practice && this.orbita37?.phase!=='combo') this.results();
    }
  }
  V.Fight=Fight;
})();
