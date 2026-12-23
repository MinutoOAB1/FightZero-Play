// A leitura do rival continua na fila de percepção do Brain original.
(()=>{
  'use strict';
  const V=globalThis.V;
  const active=()=>!!V.recursos?.ia;
  const press=(key,dir)=>({pressed:{[key]:true},held:dir?{[key]:true,[dir]:true}:{[key]:true}});
  const brake=()=>({held:{kickLight:true,kickHeavy:true},pressed:{kickLight:true,kickHeavy:true}});
  const cast=(id,front)=>press('special',id==='rush'?front:id==='skill'?'down':null);
  const busy=(list,s,id)=>list.some(p=>p.side===s&&p.move.id===id);
  const memory=()=>({count:0,guard:0,low:0,jump:0,shot:0,pressure:0});
  const Base=V.Brain;
  V.Brain=class EstrategiaR2 extends Base {
    constructor(...args){
      super(...args);
      this.habits=new Map();
      this.decisions=Object.create(null);
      this.budget={...this.plan};
    }
    choice(name,keys){
      this.decisions[name]=(this.decisions[name]||0)+1;
      return keys;
    }
    look(g,s){
      const seen=super.look(g,s);
      if(!active())return seen;
      // A identidade entra na mesma fila da posição, inclusive numa troca.
      const queued=this.memory.at(-1);
      if(queued)queued.actor=V.idLutador(g.active(1-s));
      this.lastSeen=seen;
      if(!seen||seen.actor==null){this.opponent=null;return seen}
      let h=this.habits.get(seen.actor);
      if(!h){h=memory();this.habits.set(seen.actor,h)}
      const distance=Math.abs(seen.x-g.active(s).x);
      // Janela exponencial de aproximadamente 90 observações por rival.
      const decay=.989;
      h.count=h.count*decay+1;
      h.guard=h.guard*decay+Number(seen.state==='guard'||seen.state==='guardLow');
      h.low=h.low*decay+Number(seen.state==='guardLow');
      h.jump=h.jump*decay+Number(seen.y>55&&seen.state!=='hit');
      h.shot=h.shot*decay+Number(!!seen.danger||['shot','pulse','trap'].includes(seen.move?.type));
      h.pressure=h.pressure*decay+Number(distance<250&&seen.state==='attack');
      this.opponent=h;
      return seen;
    }
    think(g,s){
      const base=V.cpuTuning[this.level];
      if(!active()){
        this.plan=base;
        return super.think(g,s);
      }
      const f=g.active(s),energy=g.teams[s].energy;
      // Defesa de emergência exige duas barras. Em risco, a CPU poupa
      // para essa opção. Com a barra quase cheia volta a gastar.
      this.saving=this.level>0&&energy<V.rules.specialCost&&f.hp<=f.maxHp*.34;
      const factor=this.saving?.22:energy>=4?1.25:1;
      this.plan=this.budget;
      this.plan.resources=Math.min(.88,base.resources*factor);
      const keys=super.think(g,s);
      // Não encadear investidas em neutro só porque o mesmo alvo
      // continua no alcance. Manter cancelamentos confirmados e armadilhas.
      const frente=f.dir>0?'right':'left';
      if(f.id!==5&&!f.move&&keys.pressed.special&&keys.held[frente]&&!keys.pressed.heavy){
        if(g.frame-this.ultimoAvanco<125&&this.random()<.76){
          this.next=6;
          this.intent={[frente]:true};
          return this.choice('Reaproximar',{held:this.intent,pressed:{}});
        }
        this.ultimoAvanco=g.frame;
      }
      if(f.id===3&&V.recursos?.escola&&f.escolaR2?.vento===f.move&&f.move&&
         !f.escolaR2.corrigiu&&this.level&&this.lastSeen&&this.random()<this.plan.combo){
        const delta=this.lastSeen.x-f.x;
        const axis=Math.abs(delta)<118?-f.dir:Math.sign(delta);
        const held={...keys.held,[axis>0?'right':'left']:true};
        return this.choice('Lume · vento',{pressed:keys.pressed,held});
      }
      return keys;
    }
    chain(f,team,front,slot,combo,distance,foe,shots){
      if(!f.endeavor&&active()&&this.level&&f.landed&&!f.y&&f.move&&!f.move.air&&!f.move.reversao&&
         this.lastMove!==f.move&&f.t>=f.move.startup+[6,4,3][this.level]&&combo.hits<V.rules.maxHits){
        const id=f.move.id,[source,next]=V.RotasR2.brake[f.id];
        if(V.recursos?.freio&&!this.saving&&id===source&&!combo.saidaR2&&team.energy>=1&&
           distance<Math.min(300,V.moves[f.id][next].range+65)&&!busy(shots,f.side,next)&&
           this.random()<this.plan.resources*.75){
          this.lastMove=f.move;
          return this.choice('Saída paga',brake());
        }
        const [from,to]=V.RotasR2.schools[f.id];
        if(V.recursos?.equilibrio&&from===id&&!foe.y&&!busy(shots,f.side,to)&&
           this.random()<this.plan.combo*.7){
          this.lastMove=f.move;
          return this.choice('Rota da escola',cast(to,front));
        }
      }
      return super.chain(f,team,front,slot,combo,distance,foe,shots);
    }
    style(g,s,f,foe,distance,front,back,sustain,commandFront=front){
      if(active()&&this.level){
        const h=this.opponent,m=V.moves[f.id],q=V.recursos?.escola?f.escolaR2:null;
        const can=id=>!busy(g.projectiles,s,id);
        const chance=p=>this.random()<p*(this.level===2?1:.68);
        const ground=!foe.y&&foe.state!=='knockdown';
        const skill=(text,id)=>this.choice(text,cast(id,commandFront));
        // Leitura por adversário só depois de uma amostra mínima. Nunca
        // altera o atraso, a taxa de decisão ou os erros da dificuldade.
        if(h&&h.count>17){
          if(h.jump>h.count*.27&&foe.y>45&&distance<m.anti.range+35&&chance(.74))
            return this.choice('Interceptar salto',m.skill.anti?cast('skill',front):press('heavy',front));
          if(h.guard>h.count*.36&&ground&&distance<m.grab.range&&chance(.51))
            return this.choice('Abrir guarda',press('grab'));
          if(h.low>h.count*.25&&ground&&distance<m.heavy.range&&chance(.40))
            return this.choice('Quebrar defesa baixa',press('heavy'));
          if(h.shot>h.count*.23&&distance>310&&distance<725&&chance(.44)){
            this.intent={[front]:true};
            return this.choice('Saltar o controle de espaço',press('up',front));
          }
          if(h.pressure>h.count*.26&&distance<m.knee.range&&chance(.40)){
            if(f.id===4)return skill('Sael · antecipar pressão','skill');
            if(f.id===2)return skill('Orun · base firme','special');
            if(f.id===5)return skill('Íon · afastar','skill');
            return this.choice('Interromper pressão',press('light'));
          }
        }
        switch(f.id){
          case 0:
            if(q?.calor>=2&&ground&&distance<320&&chance(.63))
              return skill('Kairo · manter calor','rush');
            if(ground&&distance<205&&foe.phase==='recovery'&&chance(.53))
              return skill('Kairo · punho','special');
            break;
          case 1:
            if(q?.gelo&&Math.abs(foe.x-q.x)<=64&&distance<m.rush.range+100&&chance(.92))
              return skill('Nyra · cristal','rush');
            if(!q?.gelo&&ground&&distance>375&&distance<620&&can('skill')&&chance(.47))
              return skill('Nyra · preparar zona','skill');
            break;
          case 2:
            if(ground&&distance<m.grab.range&&foe.state==='guard'&&chance(.55))
              return this.choice('Orun · abraço',press('grab'));
            if(ground&&distance<m.special.range&&foe.move?.id==='light'&&chance(.61))
              return skill('Orun · base firme','special');
            break;
          case 3:
            if(ground&&foe.state==='guard'&&distance<335&&chance(.62))
              return skill('Lume · passagem baixa','rush');
            if(distance<205&&foe.y>42&&chance(.65))return skill('Lume · roda','skill');
            break;
          case 4:
            if(q?.eco&&distance<m.knee.range&&chance(.93))
              return this.choice('Sael · eco',press('kickLight',front));
            if(ground&&foe.phase==='recovery'&&distance<m.special.range&&chance(.58))
              return skill('Sael · punir','special');
            break;
          case 5:
            if(can('special')&&distance>420&&g.projectiles.some(p=>p.side===s&&p.id===5&&p.primary&&
                p.kind==='trap'&&!p.arming&&p.delay===0&&(p.x-f.x)*f.dir>68)&&chance(.86))
              return skill('Íon · conduzir','special');
            if(can('rush')&&distance>330&&distance<530&&chance(.44))
              return skill('Íon · preparar bobina','rush');
        }
      }
      return super.style(g,s,f,foe,distance,front,back,sustain,commandFront);
    }
  };
})();
