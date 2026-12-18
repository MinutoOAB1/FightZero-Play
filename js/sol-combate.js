// Sol Azul da sala Prisma. O relógio dos efeitos continua durante a pausa de
// impacto. O avanço da carga e dos projéteis usa o passo fixo da luta.
(() => {
  'use strict';
  const V=globalThis.V, peak=69, throwTicks=9;
  const cap=x=>Math.max(0,Math.min(x,1));
  const isSol=p=>p.move.id==='sol';
  const pulses=new Set(['launch','clash','hit','counter','punish','block','perfect',
    'guardBreak','groundBounce','wallBounce']);
  V.moves[0].sol={
    id:'sol',name:'Sol Azul',type:'shot',range:2048,height:143,minY:12,maxY:196,
    recovery:26,startup:peak+throwTicks,active:1,gain:0,cost:0,drive:0,level:'mid',
    speed:24,r:58,damage:208,launch:7,stun:34,stop:11,push:15,blockPush:9,block:16
  };

  V.Fight=class Fight extends V.Fight {
    reset(){
      super.reset();
      this.turn=0;this.pulses=[];this.last=null;
      this.serial=0;this.shots=0;this.clashes=0;
    }
    read(s,input){
      if(input.pressed?.sol && this.active(s).id===0){
        V.Classico?.limpar(this,s);
        const f=this.active(s);
        if(input.held?.down||input.pressed.down){
          if(!f.y&&!f.vy&&!f.estopim)this.teams[s].queued={id:'estopim',life:9};
        }else if(f.move?.id!=='sol'||f.spent)this.teams[s].queued={id:'sol',life:9};
        return;
      }
      super.read(s,input);
    }
    perform(f,q,h){
      if(q.id!=='sol')return super.perform(f,q,h);
      // Uma gravação de treino pode estar sendo reproduzida por outro lutador.
      if(f.id!==0||f.y>0)return true;
      if(this.projectiles.some(p=>p.side===f.side&&isSol(p)))return false;
      const ok=super.perform(f,q,h);
      if(ok&&f.move?.id==='sol'){
        // A ficha é compartilhada pelos dois lados. Cada carga precisa da sua cópia.
        f.move={...f.move,power:0,release:peak,token:++this.serial};
        this.last=null;
      }
      return ok;
    }
    advance(f){
      const m=f.move;
      if(m?.id==='sol'&&!f.spent){
        m.power=cap((f.t+1)/peak);
        if(f.t+1===peak)this.emit('fireReady',f,'sol');
      }
      super.advance(f);
    }
    spawn(f,m){
      super.spawn(f,m);
      if(m.id!=='sol')return;
      const p=this.projectiles.at(-1),dx=(this.active(1-f.side).x-f.x)*f.dir;
      const offset=dx>0?Math.min(153,Math.max(45,dx-23)):129;
      p.x=f.x+f.dir*(offset-p.speed);p.primary=true;p.born=this.turn;
      p.base=f.x+offset*f.dir;p.power=m.power;p.life=100;
      m.fired=true;
      ++this.shots;
      this.emit('launch',f,'sol',m.name,{dir:f.dir,power:m.power,x:p.base,y:p.y});
    }
    missiles(pending){
      // Os dois lançamentos já existem neste ponto. Antes de resolver qualquer
      // dano, ache a primeira tangência inclusive se as mãos se sobrepuserem.
      if(this.projectiles.length>=2){
        const a=this.projectiles.find(p=>p.side===0&&isSol(p));
        const b=this.projectiles.find(p=>p.side===1&&isSol(p));
        if(a&&b&&a.dir===-b.dir){
          const radius=a.r+b.r,dy=b.y-a.y;
          if(Math.abs(dy)<=radius){
            const dx=Math.sqrt(radius*radius-dy*dy),gap=(b.x-a.x)*a.dir;
            const entry=(gap-dx)/(a.speed+b.speed);
            const overlap=gap>=-dx||a.born===this.turn||b.born===this.turn;
            if(overlap&&entry<=1){
              const u=cap(entry),ax=a.x+u*a.dir*a.speed,bx=b.x+u*b.dir*b.speed;
              const x=ax+(bx-ax)*a.r/radius,y=a.y+dy*a.r/radius;
              this.projectiles=this.projectiles.filter(p=>p!==a&&p!==b);
              this.stop=Math.max(this.stop,10);
              ++this.clashes;
              this.emit('clash',a,'sol','Choque',{x,y,dir:1,power:1,damage:0});
            }
          }
        }
      }
      // A arena completa é mais larga que a sala. Usar os limites do jogo
      // também no Sol Azul para que ele alcance lutadores nos cantos.
      super.missiles(pending);
    }
    step(inputs){
      const a=this.active(0).move,b=this.active(1).move,freeze=this.stop>0;
      super.step(inputs);
      if(this.superFreeze)return;
      if(!freeze)++this.turn;
      for(const e of this.events){
        if(e.move!=='sol')continue;
        // Sem voz ou som de soco normal sobre a carga.
        if(e.type==='swing')e.type='charge';
        if(!pulses.has(e.type))continue;
        const v={...e,born:this.frame,dir:e.dir??this.active(e.side).dir,power:e.power??1};
        this.pulses.push(v);
        if(e.type!=='launch')this.last=v;
      }
      for(let s=0;s<2;s++){
        const m=s?b:a;
        if(m?.id==='sol'&&!m.fired&&this.active(s).move!==m&&this.active(s).state==='hit'){
          if(this.last?.born===this.frame)this.last.interrupted=s;
          else this.last={type:'interrupted',side:s,born:this.frame};
        }
      }
      while(this.pulses.length&&this.frame-this.pulses[0].born>=48)this.pulses.shift();
    }
  };
})();
