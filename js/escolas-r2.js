// R2 · regras de escola. O HUD lê o estado vigente sem avançar relógios.
(()=>{
  'use strict';
  const V=globalThis.V;
  const enabled=()=>!!V.recursos?.escola;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const crystalLife=150,radius=64,heatMax=4,answerBonus=6;
  const state=f=>f.escolaR2??={};
  const coil=(g,f)=>g.projectiles.find(p=>p.primary&&p.kind==='trap'&&p.id===5&&p.side===f.side&&p.life>0);
  const stance=f=>f.id===2&&!f.endeavor&&f.state==='attack'&&f.phase==='startup'&&f.move?.id==='special'&&
    !f.y&&!f.move.air&&!f.move.reversao&&f.t>=5&&f.t<=10&&!f.escolaR2?.resistiu;
  function signal(g,f,text,x=f.x,y=f.y+125){
    g.emit('escolaR2',f,f.move?.id||'',text,{x,y});
  }
  function info(g,f){
    if(!enabled()||!f?.hp||g.active(f.side)!==f||g.winner!=null||g.transition)return null;
    const q=f.escolaR2;
    switch(f.id){
      case 0:
        if(q?.calor)return {text:'Calor '+q.calor+'/'+heatMax,progress:q.calor/heatMax};
        break;
      case 1:
        if(q?.gelo)return {text:'Cristal',progress:q.gelo/crystalLife,x:q.x,raio:radius};
        break;
      case 2:
        if(stance(f))return {text:'Base firme',progress:(11-f.t)/6};
        break;
      case 3:
        if(q?.vento&&f.y>0&&f.move===q.vento)return {text:'Corrigir voo',progress:1};
        break;
      case 4:
        if(q?.eco&&f.defesa?.resposta>0)return {text:'Resposta',progress:Math.min(1,f.defesa.resposta/(17+answerBonus))};
        break;
      case 5:{
        const p=coil(g,f);
        if(p)return {text:p.arming||p.delay?'Preparando':'Condução',progress:clamp(p.life/p.move.life,0,1),x:p.x,raio:p.r};
      }
    }
    return null;
  }
  V.EscolasR2={info};
  V.Fight=class EscolasR2 extends V.Fight {
    // control só avança nos passos úteis. A pausa de impacto preserva a
    // oportunidade de correção sem alterar a fila de comandos.
    control(side){
      super.control(side);
      const f=this.active(side),q=f.escolaR2;
      if(!q)return;
      if(!enabled()||f.state==='exit'||!f.hp){
        if(q.eco&&f.defesa)f.defesa.resposta=Math.max(0,f.defesa.resposta-answerBonus);
        f.escolaR2=null;
        return;
      }
      if(q.calor&&!--q.prazo)q.calor=0;
      if(q.gelo)q.gelo--;
      if(q.resistiu&&(f.move?.id!=='special'||f.t===0))q.resistiu=false;
      if(q.eco&&!f.defesa.resposta)q.eco=false;
      if(f.id!==3)return;
      if(!f.y)q.corrigiu=false;
      if(!q.vento)return;
      if(!f.y||f.move!==q.vento){q.vento=null;return}
      const h=this.inputs[side].held||{},axis=Number(!!h.right)-Number(!!h.left);
      if(axis){
        f.vx=clamp(f.vx+axis*2.25,-8,8);
        q.vento=null;q.corrigiu=true;
        signal(this,f,'Desvio de vento');
      }
    }
    spawn(f,m){
      super.spawn(f,m);
      if(!enabled()||f.id!==1||m.id!=='skill'||this.active(f.side)!==f)return;
      const q=state(f),r=V.rules;
      q.gelo=crystalLife;
      q.x=clamp(f.x+450*f.dir,r.margin,r.width-r.margin);
      signal(this,f,'Cristal preparado',q.x,0);
    }
    melee(f,pending){
      // A zona só estende a caixa da Lança de geada enquanto o alvo está
      // dentro dela. O inspetor vê a mesma ficha local que a colisão.
      const m=f.move;
      if(f.id===1&&m?.id==='rush'&&!m.reversao&&f.phase==='active'&&!f.spent){
        const q=f.escolaR2,d=this.active(1-f.side);
        const extend=!!(enabled()&&q?.gelo&&Math.abs(d.x-q.x)<=radius);
        if(extend!==!!m.cristalR2)
          f.move={...m,range:m.range+(extend?radius:-radius),cristalR2:extend};
      }
      super.melee(f,pending);
    }
    missiles(pending){
      for(const p of this.projectiles){
        if(!p.primary||p.id!==5||p.move.id!=='special'||p.life<=0)continue;
        if(p.restanteR2==null){
          const f=this.active(p.side);
          if(f.id!==5||!enabled())continue;
          const node=coil(this,f);
          if(!node||node.delay>0)continue;
          const gap=(node.x-p.x)*p.dir;
          if(gap<0||gap>p.speed)continue;
          // A Bobina continua disponível para a Convergência. Só o Pulso
          // ganha velocidade, sem ganhar alcance ou um segundo impacto.
          p.restanteR2=p.life*p.speed;
          p.speed*=1.5;
          p.life=Math.ceil(p.restanteR2/p.speed);
          signal(this,f,'Pulso conduzido',node.x,p.y);
        }
        p.speed=Math.min(p.speed,p.restanteR2);
        p.restanteR2-=p.speed;
      }
      super.missiles(pending);
    }
    impact(packet,...rest){
      if(!enabled())return super.impact(packet,...rest);
      const {f,target:d,m,projectile}=packet;
      const direct=!projectile&&this.active(f.side)===f;
      // Um único soco leve de frente durante seis passos de preparo.
      // Baixos, arremessos, poderes, assistência e ataques aéreos passam.
      if(direct&&stance(d)&&!d.inv&&d.hp&&m.id==='light'&&m.level==='mid'&&
         !m.air&&!m.reversao&&!m.cost&&(f.x-d.x)*d.dir>0){
        state(d).resistiu=true;
        f.spent=true;
        this.stop=Math.max(this.stop,3);
        signal(this,d,'Base firme');
        return;
      }
      const first=this.events.length;
      const result=super.impact(packet,...rest);
      if(d.id===4&&this.events[first]?.type==='perfect'&&d.defesa?.acao==='perfect'){
        d.defesa.resposta+=answerBonus;
        state(d).eco=true;
        signal(this,d,'Janela de resposta');
      }
      if(result===d&&d.escolaR2?.calor){
        d.escolaR2.calor=0;
        // Em uma troca o primeiro impacto pode gerar calor e o segundo
        // já o apagar. O aviso do mesmo passo não deve depender do lado.
        const i=this.events.findIndex(e=>e.type==='escolaR2'&&e.side===d.side&&e.id===0);
        if(i>=0)this.events.splice(i,1);
      }
      if(!direct)return result;
      if(f.id===1&&m.cristalR2&&Math.abs(f.x-d.x)>m.range-radius&&
         (result===d||['block','perfect'].includes(this.events[first]?.type))){
        state(f).gelo=0;
        signal(this,f,'Lança de cristal',d.x,d.y+100);
      }
      if(result!==d||!f.landed||m.type!=='strike')return result;
      if(f.id===0){
        const q=state(f),combo=this.combo[f.side];
        q.calor=Math.min(heatMax,1+(q.combo===combo?q.calor:0));
        q.combo=combo;q.prazo=45;
        signal(this,f,'Calor '+q.calor+'/'+heatMax);
      }else if(f.id===3&&m.air&&m.labStrike==='K1'&&f.y>0&&!d.inv&&
               d.airHits<V.rules.maxAirHits&&!f.escolaR2?.corrigiu){
        state(f).vento=f.move;
      }
      return result;
    }
  };
})();
