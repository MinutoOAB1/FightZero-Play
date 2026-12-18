/* O oponente lê posições e animações passadas. Não consulta comandos do jogador. */
(() => {
  'use strict';
  const V = globalThis.V = globalThis.V || {};
  V.cpuTuning = [
    {delay:23,interval:24,guard:0.18,combo:0.08,mistake:0.28,assist:0.02,resources:0.07},
    {delay:13,interval:13,guard:0.46,combo:0.65,mistake:0.12,assist:0.15,resources:0.32},
    {delay:7,interval:8,guard:0.73,combo:0.88,mistake:0.045,assist:0.31,resources:0.64}
  ];
  const ready = new Set(['idle','walk','guard','guardLow','crouch','jump','fall']);
  const idle = () => ({held:{},pressed:{}});
  const action = (pressed,held={}) => ({pressed,held:{...held,...pressed}});
  const hold = k => ({[k]:true});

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
    }
    random() {
      this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
      return this.seed/4294967296;
    }
    look(game,s) {
      const foe=game.active(1-s), f=game.active(s);
      const missile=game.projectiles.find(p=>p.side!==s && Math.abs(p.x-f.x)<310);
      this.memory.push({x:foe.x,y:foe.y,state:foe.state,phase:foe.phase,
        move:foe.move,low:foe.low,danger:missile?.move,locked:foe.remaining});
      if (this.memory.length>this.plan.delay) return this.memory.shift();
    }
    chain(f,team,front,slot) {
      const m=f.move;
      if (!f.landed || !m || f.t < m.startup+[6,4,3][this.level] || this.lastMove===m) return;
      this.lastMove=m;
      const moves=V.moves[f.id];
      if (m.id==='super' && slot && team.energy>=moves.link.cost && this.random()<this.plan.resources)
        return action(hold(slot));
      if (!this.level && m.id!=='light' || this.random()>=this.plan.combo) return;
      if (m.id==='light') return f.id===3||f.id===1&&m.labStrike==='K1'?action({kickMedium:true}):action({medium:true});
      if (m.id==='medium') {
        if (!f.y && this.random()<0.32) return action({heavy:true},{down:true});
        return action({heavy:true});
      }
      if (m.id==='launcher') { this.pursuit=10; return action({up:true},hold(front)); }
      if (['heavy','special','rush','anti','low'].includes(m.id) && team.energy>=moves.super.cost && this.random()<this.plan.resources) {
        // Só usar três barras quando ainda há tempo para confirmar a técnica.
        const canFinish=m.stun-(f.t-m.startup)>moves.team.startup;
        return canFinish && team.energy>=moves.team.cost && this.random()<0.52 ? action({team:true}) : action({heavy:true,special:true});
      }
      if (m.id==='heavy') {
        const follow=V.roster[f.id].cancels.find(c=>c.startsWith('heavy>')).split('>')[1];
        return action({special:true},follow==='skill'?{down:true}:follow==='rush'?hold(front):{});
      }
    }
    think(game,s) {
      const foe=this.look(game,s);
      if (!foe) return idle();
      const f=game.active(s), team=game.teams[s], stats=this.plan;
      const reserve=game.reserves(s), slot=reserve.findIndex(a=>a.hp && !a.cd);
      const assist=slot<0?null:slot===0?'a1':'a2';
      const front=f.dir>0?'right':'left', back=f.dir>0?'left':'right';
      const distance=Math.abs(foe.x-f.x);
      const moves=V.moves[f.id];
      const chance=p=>this.random()<p;
      if (!ready.has(f.state)) {
        this.intent={};
        if (f.state==='attack') return this.chain(f,team,front,assist) || idle();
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
      if (--this.next>0) return {held:this.intent,pressed:{}};
      this.next=stats.interval+Math.floor(this.random()*stats.interval/2);
      const sustain=(held) => { this.intent=held; return {held,pressed:{}}; };
      this.intent={};
      if (chance(stats.mistake)) return chance(0.58)?idle():sustain(hold(back));
      if (f.y>0) {
        if (f.airTech && this.level) return action({up:true},hold(back));
        if (distance<moves.heavy.range+38 && f.vy<3) return f.id===2?action({medium:true}):action({kickMedium:true});
        return sustain(hold(front));
      }
      const threat=foe.danger || (foe.phase!=='recovery' && distance<(foe.move?.range||0)+88 ? foe.move:null);
      const convergence=moves.team, charged=team.energy>=convergence.cost;
      if (charged && f.id===4 && threat && !threat.cost && threat.type!=='throw' &&
          distance<convergence.reach && chance(stats.resources)) return action({team:true});
      if (threat && chance(stats.guard)) {
        if (threat.type==='throw') return action({up:true},hold(back));
        if (f.id===4 && this.level && chance(0.35)) return action({special:true},{down:true});
        return sustain({[back]:true,down:threat.level==='low'});
      }
      if (this.level && foe.phase==='recovery' && distance<=moves.medium.range && chance(0.36*this.level+0.12)) {
        return action(hold(distance<=moves.light.range && foe.locked<13?'light':'medium'));
      }
      if (charged && convergence.anti && foe.y>80 &&
          distance<convergence.range-32 && chance(stats.resources)) return action({team:true});
      if (this.level && foe.y>55 && distance<=moves.anti.range+72 && chance(0.66)) return action({heavy:true},hold(front));
      if (this.level && !team.tagCd && f.hp<f.maxHp*0.28 && distance>215 && chance(0.35)) {
        const next=reserve.findIndex(g=>g.hp>g.maxHp*0.5);
        if (next!==-1) return action({tag:true},{down:next===1});
      }
      if (assist && distance<548 && !game.assists.some(a=>a.side===s) && chance(stats.assist)) {
        return action(hold(assist),{down:chance(0.4)});
      }
      if (charged && foe.y<=convergence.maxY) {
        const boost=f.id===5 && game.projectiles.some(p=>p.side===s && p.primary && p.kind==='trap');
        const reach=convergence.range+(boost?convergence.extension:0);
        if (distance<reach-48 && chance(stats.resources*(boost?.85:.54))) return action({team:true});
      }
      if (team.energy>=moves.super.cost && distance<moves.super.range+36 && chance(stats.resources*0.38)) {
        return action({special:true,heavy:true});
      }
      if (distance>moves.medium.range-7) {
        if ([1,5].includes(f.id) && distance<845 && chance(0.37)) {
          if (f.id===5 && distance<390 && chance(0.45)) return action({special:true},hold(front));
          return action({special:true});
        }
        if (distance<337 && chance(0.31)) return action({special:true},hold(front));
        if (distance>215 && distance<430 && chance(0.13)) {
          this.intent=hold(front);
          return action({up:true},this.intent);
        }
        return sustain(hold(front));
      }
      if (distance<moves.throw.range && chance(foe.state.startsWith('guard')?0.72:0.15))
        return action({light:true,medium:true});
      if (foe.state==='guardLow' || chance(0.14))
        return f.id===0||f.id===3||f.id===2&&foe.phase==='recovery'?action({kickHeavy:true}):action({heavy:true});
      if(foe.state==='guard'&&distance<moves.light.range)return action({kickLight:true});
      if (foe.state==='guard' || chance(0.18)) return action({medium:true},{down:true});
      if (chance(0.16)) return action({special:true});
      if(distance<moves.light.range&&chance(0.77))return action({light:true});
      const long=distance>moves.light.range;
      if(f.id===3||long&&(f.id===1||f.id===5)||f.id===4&&foe.phase==='recovery')return action({kickMedium:true});
      return action({medium:true});
    }
  }
  V.Brain=Brain;
})();
