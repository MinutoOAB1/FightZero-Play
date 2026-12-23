/* O oponente lê posições e animações passadas. Não consulta comandos do jogador. */
(() => {
  'use strict';
  const V = globalThis.V = globalThis.V || {};
  V.cpuTuning = [
    {delay:16,interval:16,guard:.41,combo:.39,mistake:.16,assist:.07,resources:.22},
    {delay:14,interval:14,guard:.54,combo:.54,mistake:.13,assist:.15,resources:.40},
    {delay:11,interval:12,guard:.68,combo:.74,mistake:.085,assist:.24,resources:.62}
  ];
  const ready = new Set(['idle','walk','guard','guardLow','crouch','jump','fall']);
  const idle = () => ({held:{},pressed:{}});
  const action = (pressed,held={}) => ({pressed,held:{...held,...pressed}});
  const hold = k => ({[k]:true});
  const technique=(move,front)=>action({special:true},move==='skill'?{down:true}:move==='rush'?hold(front):{});
  // Guarde só sinais visíveis. O objeto do golpe original pode continuar
  // mudando após entrar na memória.
  const tell=m=>m&&({range:m.range,type:m.type,level:m.level,cost:m.cost,id:m.id,drive:m.drive});
  const guarding=foe=>foe.state==='guard'||foe.state==='guardLow';

  class Brain {
    constructor(level=1,seed) {
      this.level=level;
      this.plan=V.cpuTuning[level];
      this.seed=seed ?? Math.floor(Math.random()*0xffffffff);
      this.memory=[];
      this.next=0;
      this.intent={};
      this.lastMove=null;
      this.pursuit=0;
      this.actor=null;
      this.exclusiveCd=0;
    }
    random() {
      this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
      return this.seed/4294967296;
    }
    look(game,s) {
      const foe=game.active(1-s), f=game.active(s);
      const missile=game.projectiles.find(p=>p.side!==s &&
        (p.kind==='trap'?Math.abs(p.x-f.x)<p.r+65:(f.x-p.x)*p.dir>=0&&Math.abs(p.x-f.x)<310));
      this.memory.push({x:foe.x,y:foe.y,state:foe.state,phase:foe.phase,
        move:tell(foe.move),low:foe.low,danger:tell(missile?.move),locked:foe.remaining,vx:foe.vx,hp:foe.hp});
      if (this.memory.length>this.plan.delay) return this.memory.shift();
    }
    exclusive(f,team,distance,grounded,multiplier) {
      if(this.exclusiveCd||!grounded||f.y||f.vy)return;
      const moves=V.moves[V.idLutador(f)],m=moves.estopim||moves.titan;
      if(!m||team.energy<m.cost)return;
      const reach=m.range+(moves.estopim?619/V.rules.estopim.scale:0);
      if(distance>reach-10||this.random()>=this.plan.resources*multiplier)return;
      // Respeita o mesmo atalho e a arbitragem simultânea dos jogadores.
      this.exclusiveCd=240;
      return action({sol:true},moves.estopim?{down:true}:{});
    }
    chain(f,team,front,slot,combo,distance,foe,projectiles=[]) {
      const m=f.move;
      if (!f.landed || !m || m.ender || m.reversao || f.t < m.startup+[6,4,3][this.level] || this.lastMove===m) return;
      this.lastMove=m;
      const moves=V.moves[V.idLutador(f)];
      if(f.endeavor){
        if(m.id==='super'&&slot&&team.energy>=moves.link.cost&&this.random()<this.plan.resources)
          return action(hold(slot));
        if(this.random()>=this.plan.combo)return;
        if(['special','rush','heavy','low','knee'].includes(m.id)&&
           m.stun-(f.t-m.startup)>moves.super.startup&&this.random()<this.plan.resources){
          if(!foe.y&&team.energy>=moves.team.cost&&distance<moves.team.range-48&&
             m.stun-(f.t-m.startup)>moves.team.startup)return action({team:true});
          if(team.energy>=moves.super.cost&&distance<moves.super.range-32)return action({special:true,heavy:true});
        }
        if(m.id==='light'||m.id==='chisel')return m.air?action({heavy:true}):action({kickLight:true},hold(front));
        if(!m.air&&(m.id==='knee'||m.id==='heavy')&&this.random()<.54)
          return technique(distance>220||this.random()<.38?'special':'rush',front);
        if(m.id==='knee')return m.air||this.random()<.62?
          action({kickHeavy:true}):action({heavy:true},{down:true});
        if(m.id==='heavy')return technique('rush',front);
        if(m.id==='launcher'||m.id==='skill'){this.pursuit=10;return action({up:true},hold(front))}
        return;
      }
      if (m.id==='super' && slot && team.energy>=moves.link.cost && this.random()<this.plan.resources)
        return action(hold(slot));
      if ((!this.level && combo.hits>=3) || this.random()>=this.plan.combo) return;
      if (!m.air && (m.id==='light'||m.id==='knee')) {
        const power=this.exclusive(f,team,distance,!foe.y,.48);
        if(power)return power;
      }
      if((m.id==='knee'||m.id==='axe')&&combo.hits>=2&&this.random()<(m.air?.8:.30))
        return action({end:true});
      if(m.air){
        if(m.id==='light'&&combo.hits>=2&&this.random()<.48)return action({end:true});
        if(m.id==='light'||m.id==='axe')return action(this.random()<.5?{heavy:true}:{kickHeavy:true});
        return;
      }
      if(m.id==='light'||m.id==='chisel'){
        if(m.id==='light'&&this.random()<.25)return action({heavy:true});
        return action({kickLight:true},hold(front));
      }
      if(m.id==='knee'){
        if(this.random()<.32)return action({heavy:true},{down:true});
        if((f.id===0||f.id===3)&&this.random()<.35)return technique('skill',front);
        return action({heavy:true});
      }
      if (m.id==='launcher'||m.id==='skill'&&m.anti&&m.launch>=13) {
        this.pursuit=10;
        return action({up:true},hold(front));
      }
      if (['heavy','special','rush','anti','low'].includes(m.id) && team.energy>=moves.super.cost &&
          m.stun-(f.t-m.startup)>moves.super.startup && distance<Math.max(moves.super.range,moves.team.range)-25 &&
          this.random()<this.plan.resources) {
        // Só usar três barras quando ainda há tempo para confirmar a técnica.
        const canFinish=m.stun-(f.t-m.startup)>moves.team.startup && distance<moves.team.range-25;
        const canSuper=distance<moves.super.range-15;
        if(canFinish&&team.energy>=moves.team.cost&&(!canSuper||this.random()<.56))return action({team:true});
        if(canSuper)return action({heavy:true,special:true});
      }
      if (m.id==='heavy') {
        const routes=V.roster[V.idLutador(f)].cancels.filter(c=>c.startsWith('heavy>')&&
          !projectiles.some(p=>p.side===f.side&&p.move.id===c.slice(6)));
        if(routes.length)return technique(routes[Math.floor(this.random()*routes.length)].slice(6),front);
      }
    }
    style(game,s,f,foe,distance,front,back,sustain,commandFront=front) {
      const team=game.teams[s],moves=V.moves[V.idLutador(f)],grounded=!foe.y;
      const chance=p=>this.random()<p, cast=key=>technique(key,commandFront);
      const occupied=id=>game.projectiles.some(p=>p.side===s&&p.move.id===id);
      const guard=guarding(foe), close=distance<=moves.grab.range;
      const pinned=f.dir>0?f.x<V.rules.margin+140:f.x>V.rules.width-V.rules.margin-140;
      if(close&&grounded&&(guard||pinned||f.id===2)&&chance(f.id===2?.54:pinned?.48:.29))
        return action({grab:true});
      const punish=guard||foe.phase==='recovery';
      if(punish||f.id===2&&distance>moves.knee.range){
        const power=this.exclusive(f,team,distance,grounded,punish?.74:.36);
        if(power)return power;
      }
      switch(f.id){
        case 0: // Kairo fecha o espaço com o arranque.
          if(grounded&&distance>moves.knee.range&&distance<342&&chance(.34))return cast('rush');
          break;
        case 1: // Nyra. Alterna alturas e mantém espaço para a lança.
          if(grounded&&distance>260&&distance<660&&!occupied('skill')&&chance(guard?.64:.28))return cast('skill');
          if(distance>239&&distance<moves.rush.range&&chance(.39))return cast('rush');
          if(distance>=moves.rush.range&&distance<moves.special.range&&!occupied('special')&&chance(.63))return cast('special');
          if(!pinned&&distance<moves.light.range&&chance(.19))return sustain(hold(back));
          break;
        case 2: // Orun. A onda obriga a saltar e o ombro encurta a distância.
          if(grounded&&distance>340&&distance<moves.skill.range&&!occupied('skill')&&chance(.30))return cast('skill');
          if(distance>200&&distance<=345&&chance(.41))return cast('rush');
          if(distance<=moves.special.range-14&&!guard&&chance(.29))return cast('special');
          if(foe.state==='guardLow'&&distance<=moves.special.range)return cast('special');
          break;
        case 3: // Lume. Passagem rasteira ou aproximação pelo alto.
          if(grounded&&distance>142&&distance<345&&foe.state!=='guardLow'&&chance(.49))return cast('rush');
          if(distance>255&&distance<408&&chance(.135)){
            this.intent=hold(front);
            return action({up:true},this.intent);
          }
          break;
        case 4: // Sael. Procura a recuperação depois de ceder espaço.
          if(foe.phase==='recovery'&&distance>moves.knee.range&&distance<342)return cast('rush');
          if(!pinned&&!guard&&distance<moves.knee.range&&chance(.22))return sustain(hold(back));
          break;
        case 5: { // Íon. Conserva a bobina para barrar o chão ou carregar a Convergência.
          const node=occupied('rush');
          if(!node&&distance>220&&distance<490&&chance(.57))return cast('rush');
          if(distance<moves.skill.range&&chance(node?.54:.29))return cast('skill');
          if(distance>moves.rush.range&&distance<moves.special.range&&!occupied('special')&&chance(.48))return cast('special');
          break;
        }
      }
    }
    think(game,s) {
      const foe=this.look(game,s);
      if (!foe) return idle();
      const f=game.active(s), team=game.teams[s], stats=this.plan;
      if(this.actor!==f){
        this.actor=f;
        this.next=this.pursuit=this.exclusiveCd=0;
        this.intent={};this.lastMove=null;this.menace=null;this.ultimoAvanco=-999;
      }
      if(this.exclusiveCd)this.exclusiveCd--;
      const reserve=game.reserves(s),busy=game.assists.some(a=>a.side===s);
      const slot=busy?-1:reserve.findIndex(a=>a.hp && !a.cd);
      const assist=slot<0?null:slot===0?'a1':'a2';
      const front=f.dir>0?'right':'left', back=f.dir>0?'left':'right';
      // O sentido do atalho acompanha a leitura do motor na virada. A decisão
      // de atacar, avançar ou defender usa a mesma percepção atrasada de antes.
      const commandFront=ready.has(f.state)||f.remaining===1?
        (game.active(1-s).x>=f.x?'right':'left'):front;
      const distance=Math.abs(foe.x-f.x);
      const moves=V.moves[V.idLutador(f)];
      const chance=p=>this.random()<p;
      if (!ready.has(f.state)) {
        this.intent={};
        if (f.state==='attack') return this.chain(f,team,commandFront,assist,game.combo[s],distance,foe,game.projectiles) || idle();
        this.pursuit=0;
        if (f.state==='block') return {pressed:{},held:{[back]:true,down:foe.move?.level==='low'}};
        this.next=Math.min(this.next,3);
        return idle();
      }
      this.lastMove=null;
      if (this.pursuit) {
        if (--this.pursuit>6) return {held:hold(front),pressed:{}};
        this.pursuit=0;
        return action({light:true});
      }
      // Uma ameaça visível pode interromper a caminhada, nunca um golpe.
      // Só uma reavaliação por ameaça, com o mesmo atraso visual.
      const danger=foe.danger||(foe.phase!=='recovery'&&foe.move&&
        distance<foe.move.range+Math.min(170,60+Math.abs(foe.move.drive||0)*8)?foe.move:null);
      const novaAmeaca=danger&&this.menace!==danger.id;
      this.menace=danger?.id;
      if(--this.next>0){
        if(novaAmeaca&&!f.y&&danger.type!=='throw'&&chance(stats.guard*.8)){
          if(f.id===4&&this.level&&distance<moves.skill.range&&danger.id!=='team'&&chance(.55))return technique('skill',front);
          this.next=Math.max(5,Math.min(12,this.next+4));
          this.intent={[back]:true,down:danger.level==='low'};
        }
        return {held:this.intent,pressed:{}};
      }
      this.next=stats.interval+Math.floor(this.random()*stats.interval/2);
      const sustain=(held) => { this.intent=held; return {held,pressed:{}}; };
      this.intent={};
      if (chance(stats.mistake)) return chance(0.58)?idle():sustain(hold(back));
      if (f.y>0) {
        if (f.airTech && this.level) return action({up:true},hold(back));
        if (distance<moves.heavy.range+38 && f.vy<3) return f.id===2?action({heavy:true}):action({kickLight:true});
        return sustain(hold(front));
      }
      const threat=danger;
      const convergence=moves.team, charged=team.energy>=convergence.cost;
      if (charged && f.id===4 && threat && !threat.cost && threat.type!=='throw' &&
          distance<convergence.reach && chance(stats.resources)) return action({team:true});
      if (threat && chance(stats.guard)) {
        if (threat.type==='throw') return action({up:true},hold(back));
        if (f.id===4 && this.level && threat.id!=='team' && chance(distance<=moves.skill.range?.65:.31))
          return technique('skill',front);
        return sustain({[back]:true,down:threat.level==='low'});
      }
      if (foe.phase==='recovery' && distance<=moves.knee.range && chance(.36+.17*this.level)) {
        return distance<=moves.light.range&&foe.locked<13?action({light:true}):action({kickLight:true},hold(front));
      }
      if (charged && convergence.anti && foe.y>80 &&
          distance<convergence.range-32 && chance(stats.resources)) return action({team:true});
      if (foe.y>55 && distance<=moves.anti.range+52 && chance(.31+.17*this.level))
        return moves.skill.anti&&chance(.75)?technique('skill',commandFront):action({heavy:true},hold(commandFront));
      if (this.level && !busy && !team.tagCd && f.hp<f.maxHp*0.28 && distance>215 && chance(0.35)) {
        const next=reserve.findIndex(g=>g.hp>g.maxHp*0.5);
        if (next!==-1) return action({tag:true},{down:next===1});
      }
      if (assist && distance<548 && chance(stats.assist)) {
        const alt=V.moves[V.idLutador(reserve[slot])].alt;
        return action(hold(assist),{down:foe.y>55&&alt.anti||foe.state==='guard'&&alt.level==='low'||chance(.4)});
      }
      if(foe.state==='knockdown'&&distance<moves.knee.range)return sustain(hold(back));
      // Recuo curto ao ler uma aproximação. Variar a distância antes de
      // se comprometer com outro avanço, sem consultar os botões do rival.
      if(!foe.y&&!guarding(foe)&&!threat&&foe.phase!=='recovery'&&distance<300&&
         distance>moves.light.range-18&&chance((foe.vx*f.dir<0?.26:.13)*(.8+.18*this.level))){
        this.next=6+Math.floor(this.random()*6);
        return sustain({[back]:true,down:chance(.33)});
      }
      if(f.id===4&&this.level&&distance<moves.skill.range-42&&foe.state==='walk'&&chance(.17))return technique('skill',front);
      if(f.endeavor){
        // A mesma fila de percepção e o mesmo orçamento dos demais. Evite
        // um ataque longo contra a guarda e não persiga um alvo fora do leque.
        if(foe.y>38&&distance<moves.skill.range&&chance(.72))return technique('skill',commandFront);
        if(!foe.y&&!guarding(foe)){
          const punish=foe.phase==='recovery';
          if(charged&&distance<moves.team.range-44&&chance(stats.resources*(punish?.81:.23)))
            return action({team:true});
          if(team.energy>=moves.super.cost&&distance<moves.super.range-45&&chance(stats.resources*(punish?.54:.12)))
            return action({heavy:true,special:true});
          if(distance>215&&distance<moves.special.range-26&&chance(punish?.56:.25))
            return technique('special',commandFront);
          if(distance>175&&distance<385&&chance(punish?.48:.22))return technique('rush',commandFront);
        }
        if(distance>moves.heavy.range-8){
          if(distance<420&&chance(.14)){this.intent=hold(front);return action({up:true},this.intent)}
          return sustain(hold(front));
        }
        if(distance<moves.grab.range-4&&chance(guarding(foe)?.60:.13))return action({grab:true});
        if(distance>moves.knee.range-7||foe.state==='guardLow')return action(chance(.58)?{kickHeavy:true}:{heavy:true});
        if(foe.state==='guard'||chance(.15))return action({kickHeavy:true},{down:true});
        if(distance<moves.light.range&&chance(.6))return action(chance(.7)?{light:true}:{kickLight:true});
        return chance(.48)?action({heavy:true}):action({kickLight:true},hold(front));
      }
      if (charged && !guarding(foe) && foe.y<=convergence.maxY) {
        const boost=f.id===5 && game.projectiles.some(p=>p.side===s && p.primary && p.kind==='trap');
        const reach=convergence.range+(boost?convergence.extension:0);
        if (distance<reach-(boost?8:48) && chance(stats.resources*(boost?.95:.54))) return action({team:true});
      }
      const tactic=this.style(game,s,f,foe,distance,front,back,sustain,commandFront);
      if(tactic)return tactic;
      if (!guarding(foe) && team.energy>=moves.super.cost && distance<moves.super.range-14 && chance(stats.resources*.31)) {
        return action({special:true,heavy:true});
      }
      if (distance>moves.knee.range-7) {
        if (f.id!==5&&distance<328&&chance(f.id===0?.11:.15))return technique('rush',commandFront);
        if (distance>215 && distance<430 && chance(0.13)) {
          this.intent=hold(front);
          return action({up:true},this.intent);
        }
        return sustain(hold(front));
      }
      if (distance<moves.throw.range && chance(foe.state.startsWith('guard')?0.72:0.15))
        return action({light:true,kickLight:true});
      if (foe.state==='guardLow' || chance(0.14))
        return f.id===0||f.id===3||f.id===2&&foe.phase==='recovery'?action({kickHeavy:true}):action({heavy:true});
      if(foe.state==='guard'&&distance<moves.light.range)return action({kickLight:true});
      if (foe.state==='guard' || chance(0.18)) return action({kickHeavy:true},{down:true});
      if (chance(0.16)&&!game.projectiles.some(p=>p.side===s&&p.move.id==='special')) return action({special:true});
      if(distance<moves.light.range&&chance(0.77))return action({light:true});
      const long=distance>moves.light.range;
      if(f.id===3||long&&(f.id===1||f.id===5)||f.id===4&&foe.phase==='recovery')return action({kickLight:true},hold(front));
      return action({heavy:true});
    }
  }
  V.Brain=Brain;
})();
