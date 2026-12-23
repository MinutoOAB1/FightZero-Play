// Rivals · R34. O início do ataque e cada contato usam trechos do mesmo
// master. O relógio de áudio não decide se houve colisão.
(() => {
  'use strict';
  const V=globalThis.V, banco=V.banco34;
  const nome=(id,move)=>'r34_'+id+'_'+move;
  const takes=Object.fromEntries(Object.entries(banco).map(([k,v])=>[k,[v.pcm]]));
  const contato=new Set(['hit','counter','punish']);

  class Sons34 {
    static takes=takes;
    constructor(sound){
      this.sound=sound;
      this.preparos=new Map();
      this.fontes=new Set();
    }
    has(f,m){
      // Dentro da luta Endeavor compartilha o índice físico de Orun.
      return !f.endeavor && !!banco[nome(f.id,m)];
    }
    clear(){
      for(const src of this.fontes)src.fadeOut();
      this.fontes.clear();
      this.preparos.clear();
    }
    corta(side,key){
      const atual=this.preparos.get(side);
      if(!atual || (key && atual.key!==key))return;
      atual.src.fadeOut();
      this.preparos.delete(side);
    }
    sync(fight){
      // Uma interrupção pode cancelar a preparação. Não interromper a
      // cauda de um contato nem uma bobina que já foi colocada no chão.
      for(const [side,p] of this.preparos){
        const f=fight.active(side);
        if(p.key==='r34_5_rush'&&fight.projectiles.some(b=>b.primary&&b.kind==='trap'&&b.side===side))continue;
        if(!this.has(f,f.move?.id)||p.key!==nome(f.id,f.move.id))this.corta(side);
      }
    }
    event(e,pan){
      const m=e.move,t=e.type,s=this.sound,side=e.side;
      if(!this.has(e,m))return false;
      const key=nome(e.id,m),clip=banco[key],{one,two}=clip;
      const big=m==='estopim'||m==='titan'||m==='super'||m==='team';
      const hit=contato.has(t);
      // Panorâmica suave. Cada master já contém dois canais independentes.
      const pos=pan*.62;
      const trecho=(inicio,fim,ganho,preparo=false)=>{
        if(preparo)this.corta(side);
        const buffer=s.lib.effect(key);
        const src=s.play(buffer,s.sfx,s.ctx.currentTime,ganho,1,pos,fim-inicio,
          fim===Infinity?.018:.005,pos,inicio,{attack:.0008,interruptible:true});
        if(!src)return;
        this.fontes.add(src);
        if(preparo)this.preparos.set(side,{key,src});
        src.onended=()=>{
          this.fontes.delete(src);
          if(this.preparos.get(side)?.src===src)this.preparos.delete(side);
        };
      };
      if(hit){
        if(!(e.damage>0))return true;
        this.corta(side,key);
        // A R32 pode cancelar o segundo contato na parede, no KO ou por
        // perda de alcance. Só o segundo evento libera o segundo ataque.
        // Em acerto único, usar o golpe final, sem a batida preliminar.
        const primeiro=two && (m==='titan'?!e.pillar:e.hitIndex===1);
        trecho(primeiro?one:(two??one),primeiro?two:Infinity,big?1:.96);
        s.duck(big?.54:.22,big?.31:.46);
        return true;
      }
      if(t==='block'||t==='perfect'||t==='parry'){
        this.corta(side,key);
        return false; // conserva a resposta específica da defesa
      }
      if(m==='estopim'){
        // O selo congela por 36 quadros. A carga só prossegue ao sair dele.
        const selo=13/60, disparo=46/60;
        if(t==='windup')trecho(0,selo,.92,true);
        else if(t==='activation')s.duck(.64,.34);
        else if(t==='charge')trecho(selo,disparo,.91,true);
        else if(t==='ignition')trecho(disparo,one,.96,true);
        else return false;
        return true;
      }
      if(m==='titan'){
        // O martelo e a coluna são contatos distintos. A aterrissagem
        // conserva o próprio som de queda, mesmo quando não há coluna.
        // Durante o selo só se ouve a vibração grave inicial. Ao sair,
        // a preparação completa desemboca na fissura do quadro 13.
        if(t==='activation'){trecho(0,.19,1.8,true);s.duck(.58,.36)}
        else if(t==='special')trecho(0,.22,.96,true);
        else if(t==='fault')trecho(.22,one,.96,true);
        else return false;
        return true;
      }
      if(t!=='special'&&t!=='super'&&t!=='team')return false;
      trecho(0,one,.92,true);
      s.duck(big?.40:.155,big?.43:.73);
      return true;
    }
  }
  V.Sons34=Sons34;
})();
