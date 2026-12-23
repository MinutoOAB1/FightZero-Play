// Rotas por escola, bloqueio e Freio. As fichas globais permanecem intactas.
(()=>{
  'use strict';
  const V=globalThis.V;
  const enabled=key=>!!V.recursos?.[key];
  const schools=[
    ['low','rush'],      // Kairo avança depois da rasteira.
    ['heavy','rush'],    // Nyra mantém o adversário na ponta da lança.
    ['heavy','rush'],    // Orun transfere a força do soco ao ombro.
    ['low','skill'],     // Lume converte a rasteira em perseguição.
    ['low','special'],   // Sael afasta com o eco.
    ['heavy','skill']    // Íon abre espaço com Campo de fuga.
  ];
  function blockTime(id,m){
    if(m.air||m.reversao||m.type!=='strike')return m.block;
    // Só o bloqueio comum muda. Mantém o primeiro quadro ativo, a defesa
    // perfeita, o acerto e a recuperação no vazio de cada soco e chute.
    const foot=m.labStrike?.startsWith('K');
    if(id===3&&m.id==='light')return m.block-(foot?1:2);
    if(id===3&&m.id==='heavy')return m.block-(foot?1:3);
    if(id===2&&m.id==='light')return m.block+2;
    return m.block;
  }
  function schoolCancel(g,f,id){
    const m=f.move,route=schools[f.id];
    if(f.endeavor||!route||m?.id!==route[0]||id!==route[1]||f.state!=='attack'||!f.landed||
       m.air||m.ender||m.reversao||f.y||f.t<m.startup||f.t>m.startup+m.active+3)return false;
    const d=g.active(1-f.side);
    return d.hp>0&&d.state==='hit'&&!d.inv&&!d.y&&d.chain>0&&
      d.recoil?.side===f.side&&d.recoil.source===f.id&&d.recoil.move===m.id;
  }
  const brake=[
    ['special','launcher'], ['rush','special'], ['rush','special'],
    ['rush','skill'], ['rush','knee'], ['skill','special']
  ];
  const brakeChord=p=>p?.kickLight&&p.kickHeavy&&
    !Object.keys(p).some(k=>p[k]&&!['kickLight','kickHeavy','left','right','down'].includes(k));
  V.RotasR2={schools,brake,blockTime,schoolCancel};
  V.Fight=class RotasR2 extends V.Fight {
    read(s,input){
      const p=input.pressed;
      if(enabled('freio')&&brakeChord(p)){
        const f=this.active(s),m=f.move;
        if(!f.endeavor&&f.state==='attack'&&m?.id===brake[f.id][0]&&!m.air&&!m.reversao&&!f.y){
          // O leitor clássico recusa dois ataques simultâneos. Limpar o
          // movimento parcial impede reutilizar uma diagonal na saída.
          V.Classico?.limpar(this,s);
          this.teams[s].queued={id:'freioR2',life:1,actor:f.id,source:m,paid:!!f.landed};
          return;
        }
      }
      return super.read(s,input);
    }
    perform(f,cmd,held){
      if(cmd.id!=='freioR2')return super.perform(f,cmd,held);
      const s=f.side,team=this.teams[s],c=this.combo[s],m=f.move;
      if(f.endeavor||!enabled('freio')||f.id!==cmd.actor||f.state!=='attack'||m!==cmd.source||f.y||m.air||m.reversao)return true;
      const [origin,target]=brake[f.id];
      let cost=0,text;
      if(!cmd.paid){
        // control() avança antes de perform(). No primeiro ativo a colisão
        // ainda não ocorreu. O corpo entra na própria recuperação do golpe.
        if(team.freioR2||f.spent||f.t>m.startup)return true;
        team.freioR2=true;
        f.t=m.startup+m.active;f.remaining=Math.min(9,m.recovery);
        f.phase='recovery';f.vx=0;f.spent=true;
        text='Freio · '+m.name;
      }else{
        const d=this.active(1-s),next=V.moves[f.id][target];
        if(!f.landed||c.saidaR2||!d.hp||d.inv||d.state!=='hit'||!d.chain||
           d.recoil?.source!==f.id||d.recoil.side!==s||d.recoil.move!==origin||
           f.t>m.startup+m.active+3||c.hits>=V.rules.maxHits||team.energy<1||
           this.projectiles.some(p=>p.side===s&&p.move.id===target))return true;
        // A autorização só existe nesta chamada síncrona e para esta dupla.
        this.saidaR2=f;
        try{super.perform(f,{id:target},held)}
        finally{this.saidaR2=null}
        if(f.move?.id!==target)return true;
        c.saidaR2=true;cost=1;this.addMeter(s,-1);
        text='Saída · '+next.name;
      }
      this.emit('freioR2',f,origin,text,{energia:team.energy,custo:cost,origem:origin,destino:cost?target:null});
      return true;
    }
    canCancel(f,id){
      if(this.saidaR2===f&&id===brake[f.id][1]&&f.move?.id===brake[f.id][0])return true;
      return super.canCancel(f,id)||enabled('equilibrio')&&schoolCancel(this,f,id);
    }
    impact(packet,...rest){
      const {f,m,target:d}=packet;
      if(enabled('equilibrio')){
        const block=blockTime(f.id,m);
        if(block!==m.block)packet={...packet,m:{...m,block}};
      }
      const before=d.airHits,repeat=d.reactionMove===m.id,vy=packet.initialVy??d.vy;
      const result=super.impact(packet,...rest);
      // Só considerar acertos aceitos. Um contato repetido em queda não
      // deve fazer o alvo parar no ar. Preservar finalizações e rebotes.
      if(enabled('aereo')&&result===d&&d.hp&&d.airHits===before+1&&d.y>0&&
         !m.ender&&!d.inv&&d.recoil?.kind==='hit'&&
         repeat&&(d.airHits===2||d.airHits===3)){
        const ceiling=Math.min(d.airHits===2?-.8:-2.8,vy*.65);
        const delta=Math.min(0,ceiling-d.vy);
        d.vy+=delta;
        if(m.air&&f.landed&&f.move===m&&['light','medium','axe'].includes(m.id))
          f.vy=Math.max(-9,f.vy+delta);
      }
      return result;
    }
    gripStep(){
      const q=this.grip;
      super.gripStep();
      if(!enabled('aereo')||!q||this.grip!==q||q.age<=q.release)return;
      const f=this.active(q.s),d=this.active(1-q.s),r=V.rules;
      const wall=q.dir===1?r.margin:r.width-r.margin;
      const available=(f.x-wall)*q.dir;
      if(available>=(q.orun?476:388))return;
      // O ponto de soltura e o pouso originais são mantidos. Distribuir a
      // distância que resta evita ficar colado ao limite ainda no alto.
      const start=q.orun?87:112, u=(q.age-q.release)/(q.land-q.release);
      d.x=f.x-q.dir*(start+(available-start)*u);
      d.strideX=d.x;
    }
  };
})();
