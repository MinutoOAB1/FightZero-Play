// Rivals · R34. O início do ataque e cada contato usam trechos do mesmo
// master. O relógio de áudio não decide se houve colisão.
(() => {
  'use strict';
  const V=globalThis.V, banco=V.banco34;
  const nome=(id,move)=>'r34_'+id+'_'+move;
  const takes=Object.fromEntries(Object.entries(banco).map(([k,v])=>[k,[v.pcm]]));
  const contato=new Set(['hit','counter','punish']);


  // R43. Cada PCM pertence ao contexto em que foi decodificado. As versões
  // derivadas saem do cache junto com ele quando a equipe muda.
  const preparados=new WeakMap();

  // Sobrepor dois trechos correlacionados mantém o tom e a imagem estéreo
  // da prévia B. A leitura termina antes da segunda batida, mesmo no canto.
  function estender(ctx,src,offset,span,add){
    const rate=src.sampleRate,n=Math.round(span*rate),p0=Math.round(offset*rate),gap=Math.round(rate*add);
    const w=Math.floor(.024*rate),edge=Math.floor(.008*rate);
    if(gap+edge>=n-w-edge)return null;
    const result=ctx.createBuffer(src.numberOfChannels,n+gap,rate);
    let best=-Infinity,cut=0;
    for(let pos=gap+edge;pos<n-w-edge;pos+=8){
      let cross=0,full=1e-10;
      for(let ch=0;ch<src.numberOfChannels;ch++){
        const a=src.getChannelData(ch);
        for(let t=pos;t<pos+w;t+=4){
          const x=a[p0+t],y=a[p0+t-gap];cross+=2*x*y;full+=x*x+y*y;
        }
      }
      const score=cross/full;
      if(score>best){best=score;cut=pos}
    }
    for(let ch=0;ch<src.numberOfChannels;ch++){
      const a=src.getChannelData(ch).subarray(p0,p0+n),b=result.getChannelData(ch);
      b.set(a.subarray(0,cut));b.set(a.subarray(cut+w-gap),cut+w);
      for(let t=cut;t<cut+w;t++){
        const u=.5-.5*Math.cos(Math.PI*(t-cut)/w);
        const den=Math.sqrt((1-u)**2+u*u+2*Math.max(0,best)*u*(1-u));
        b[t]=((1-u)*a[t]+u*a[t-gap])/den;
      }
      for(let j=0;j<Math.floor(.0008*rate);j++)b[j]*=j/(.0008*rate);
    }
    return result;
  }

  // Ressonância curta, só com o material já ouvido. As linhas de atraso
  // decaem independentemente, sem reproduzir uma nova frente de ataque.
  function ressoar(ctx,src,end){
    const hz=src.sampleRate,stop=Math.round(end*hz),n=Math.round(.23*hz);
    const out=ctx.createBuffer(src.numberOfChannels,n,hz);
    for(let ch=0;ch<src.numberOfChannels;ch++){
      const a=src.getChannelData(ch),b=out.getChannelData(ch);
      for(const ms of [19,23,31,37,41,47]){
        const d=Math.round(hz*ms/1000),k=Math.exp(-ms/82);
        const line=a.slice(stop-d,stop);
        let low=0;
        for(let i=0;i<n;i++){
          const j=i%d;
          low+=.54*(line[j]-low);
          b[i]+=low*.245;
          line[j]=k*low;
        }
      }
      for(let i=0;i<n;i++)b[i]*=Math.min(1,i/(hz*.004),(n-1-i)/(hz*.04));
    }
    return out;
  }

  // O volume destes quatro contatos despencava logo após o ataque. Somar a
  // ressonância depois do ataque mantém o transiente seco e o fim original.
  // Início em segundos e polaridade da mistura. Na lança de Nyra a
  // reflexão em fase atenuava os graves entre 180 e 280 ms.
  const breves={
    r34_0_special:[.108,1],r34_1_rush:[.108,-1],
    r34_2_special:[.092,1],r34_2_rush:[.092,1]
  };
  function preparar(ctx,key,src){
    const {one,two}=banco[key];
    if(!two||preparados.has(src))return;
    const span=two-one,variantes={};
    if(key!=='r34_2_titan'){
      for(const extra of [1,2])variantes[extra]=estender(ctx,src,one,span,extra/60);
    }
    variantes.cauda=ressoar(ctx,src,two);
    if(breves[key]){
      const [tempo,sinal]=breves[key];
      const at=two+tempo,tail=ressoar(ctx,src,at),start=Math.round(at*src.sampleRate);
      for(let ch=0;ch<src.numberOfChannels;ch++){
        const out=src.getChannelData(ch),b=tail.getChannelData(ch);
        for(let i=0;i<b.length&&start+i<out.length;i++)out[start+i]+=b[i]*sinal;
      }
    }
    preparados.set(src,variantes);
  }

  class Sons34 {
    static preparar=preparar;
    static takes=takes;
    constructor(sound){
      this.sound=sound;
      this.preparos=new Map();
      this.pendentes=new Map();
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
      this.pendentes.clear();
    }
    corta(side,key){
      const atual=this.preparos.get(side);
      if(!atual || (key && atual.key!==key))return;
      atual.src.fadeOut();
      this.preparos.delete(side);
    }
    registrar(src,side,key,preparo=false){
      if(!src)return;
      this.fontes.add(src);
      if(preparo)this.preparos.set(side,{key,src});
      src.onended=()=>{
        this.fontes.delete(src);
        if(this.preparos.get(side)?.src===src)this.preparos.delete(side);
      };
    }
    soltar(p){
      const s=this.sound;
      const src=s.play(p.cauda,s.sfx,Math.max(p.fim-.004,s.ctx.currentTime),
        .91,1,p.pos,Infinity,.018,p.pos,0,{interruptible:true});
      this.registrar(src,p.side,p.key);
    }
    sync(fight){
      // Se o segundo contato foi cancelado ou perdeu alcance, terminar só
      // a ressonância do primeiro. O segundo ataque exige uma colisão real.
      for(const [side,p] of this.pendentes){
        if(fight.active(side).contatoFisico===p.contato)continue;
        this.pendentes.delete(side);
        this.soltar(p);
      }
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
        let buffer=s.lib.effect(key),span=fim-inicio;
        const partes=preparados.get(buffer),now=s.ctx.currentTime;
        if(partes&&inicio===one&&fim===two){
          const extra=e.proximoImpacto-Math.round(span*60);
          if(partes[extra]){
            buffer=partes[extra];inicio=0;span=buffer.duration;
          }
          const p={cauda:partes.cauda,side,key,pos,fim:now+span};
          const ator=V.game?.fight?.active?.(side);
          if(m==='titan')this.soltar(p);
          else if(ator?.contatoFisico){
            p.contato=ator.contatoFisico;
            this.pendentes.set(side,p);
          }
        }
        const src=s.play(buffer,s.sfx,now,ganho,1,pos,span,
          fim===Infinity?.018:.005,pos,inicio,{attack:.0008,interruptible:true});
        this.registrar(src,side,key,preparo);
      };
      if(hit){
        if(!(e.damage>0))return true;
        if(e.hitIndex===2&&this.pendentes.get(side)?.key===key)this.pendentes.delete(side);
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
