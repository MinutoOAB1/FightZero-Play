/* Maestria · monitor de colisões. Só existe com o visualizador do treino ligado. */
(()=>{
  'use strict';
  const V=globalThis.V,C=V.Caixas;
  const hit='#ff6042',body='#50edff',solid='#ffdb75',immune='#c694ff',text='#fff8ed';
  const impacts=new Set(['hit','punish','counter','block','perfect']);
  const tinta='#98ff96';
  const phases={startup:'Preparo',active:'Ativo',recovery:'Retorno'};
  const box=(c,x,y,w,h,color,dashed=false)=>{
    c.fillStyle=color+'22';c.strokeStyle=color;
    if(dashed)c.setLineDash([5,4]);
    c.fillRect(x,-y-h,w,h);c.strokeRect(x,-y-h,w,h);
    if(dashed)c.setLineDash([]);
  };
  function edge(c,x,y,u,v,color,dash=false){
    if(dash)c.setLineDash([5,4]);
    c.strokeStyle=color;c.beginPath();c.moveTo(x,-y);c.lineTo(u,-v);c.stroke();
    if(dash)c.setLineDash([]);
  }
  function caption(c,str,x,y,px,color,max=300){
    c.fillStyle=color;c.font='bold '+px+'px Bahnschrift, Segoe UI, Arial';
    c.fillText(str,x,y,max);
  }
  function anatomy(f){
    return {x:f.x,y:f.y,h:C.heightOf(f),inv:!!f.inv||!f.hp||f.state==='knockdown',
      guard:['guard','guardLow','block'].includes(f.state)};
  }
  function describe(f){
    if(!f.move||!phases[f.phase])return '';
    const m=f.move,age=f.t-m.startup;
    const [n,cap]=age<0?[f.t,m.startup]:age<m.active?[age,m.active]:[age-m.active,m.recovery];
    return m.name+'   /   '+phases[f.phase]+' '+(n+1)+' de '+cap;
  }
  const labels={jump:'Salto',dash:'Avanço',tag:'Troca',call:'Assistência',step:'Passo',end:'Finalização',
    slip:'Esquiva',burst:'Interrupção',reversal:'Reversão',taunt:'Provocação'};
  function command(a,q){
    const id=q.variant||q.id;
    const tier={light:1,medium:2,heavy:3}[id];
    if(q.family&&tier)return V.labNames[V.idLutador(a)]?.[q.family+tier]||id;
    return labels[id]||V.moves[V.idLutador(a)][id]?.name||id;
  }
  class Inspector {
    constructor(fight){
      this.atores=[fight.active(0),fight.active(1)];
      this.hold=false;this.steps=0;this.time=0;
      this.strikes=[];this.bolts=[];this.points=[];this.bodies=[];
      this.diretos=[null,null];this.medidas=[];
      this.expiry=[null,null];
      this.capture(fight,[]);this.contacts(fight);
    }
    expired(s,q,frame){
      this.expiry[s]={q,actor:this.atores[s],until:frame+18};
    }
    status(f,s){
      const a=f.active(s),q=f.teams[s].queued,last=this.expiry[s];
      // Ler a fila ao desenhar. Durante a pausa ela recebe entradas sem
      // consumir os passos restantes nem recapturar as caixas do contato.
      if(q)return 'Fila · '+command(a,q)+' · '+q.life+' q';
      if(a.state==='hit'||a.state==='block'){
        const speed=a.recoil?.beforeCancel;
        return (a.state==='hit'?'Reação':'Guarda')+' · '+a.remaining+' q · Vx '+
          (speed===undefined?'':speed.toFixed(1)+' → ')+a.vx.toFixed(1);
      }
      const left=f.superWindow(a);
      if(left)return (f.teams[s].energy<V.moves[V.idLutador(a)].super.cost?'Super exige 3 barras':'Cancelar em super')+' · '+left+' q';
      if(last&&last.actor===a&&last.until>f.frame)return command(a,last.q)+' · prazo encerrado';
      return a.remaining?'Ação · '+a.remaining+' q':'Fila vazia';
    }
    capture(f,pending){
      this.strikes.length=this.bolts.length=this.points.length=0;
      this.diretos.fill(null);this.medidas.length=0;
      this.retained=false;
      const a=f.active(0),b=f.active(1);
      this.atores[0]=a;this.atores[1]=b;
      this.bodies[0]=anatomy(a);this.bodies[1]=anatomy(b);
      this.push=C.bodyLimit(a,b);
      this.action=describe(a)||describe(b);
      this.strike(a,true);this.strike(b,true);
      for(const p of f.assists)this.strike(p,false);
      for(const p of f.projectiles)this.bolts.push(p);
      for(const q of pending)if(q.projectile)this.bolts.push(q.f);
      const p=this.bolts[0];
      if(!this.action&&p)this.action=p.move.name+'   /   '+(p.delay||p.arming?'Preparo':'Em campo');
    }
    strike(f,main){
      const m=f.move;
      if(!m||f.phase!=='active'||!C.janela(f,this.atores[1-f.side])||!(m.type==='strike'||m.type==='throw'))return;
      const direct=main&&C.forjaStrike(m);
      // Como em Fight.melee, o pouso encerra a caixa do golpe aéreo
      // direto, mas a Convergência conserva sua própria área.
      if(direct&&m.air&&!f.y&&!f.convergence)return;
      const volume=C.volume(f,m,direct,{});
      this.strikes.push(volume);
      if(direct&&!f.convergence)this.diretos[f.side]=volume;
    }
    // O volume alcança o eixo do rival. A face próxima do retângulo
    // serve como referência visual e não substitui o teste de dano.
    // Ler a silhueta apenas no passo fixado. Traços e faíscas ficam fora.
    medir(actors,layers,time,events=[]){
      this.medidas.length=0;
      if(!this.hold)return;
      for(let side=0;side<2;side++){
        const v=this.diretos[side],f=actors[side];
        if(!v||v.dir!==f.dir)continue;
        const layer=layers?.[side];
        if(layer&&!layer.active)continue;
        if(!this.amostra){
          const canvas=document.createElement('canvas');canvas.width=600;canvas.height=435;
          this.amostra=canvas.getContext('2d',{willReadFrequently:true});
        }
        const b=this.amostra;
        b.clearRect(0,0,600,435);
        if(layer)b.drawImage(layer.body.canvas,0,0,600,435);
        else{
          b.save();b.translate(300,355);
          V.drawFighter(b,f,time,{mirrorSkin:side===1&&V.idLutador(f)===V.idLutador(actors[0]),separation:Math.abs(f.x-actors[1-side].x)});
          b.restore();
        }
        const top=Math.max(0,Math.floor(355+f.y-v.hi)),bottom=Math.min(435,Math.ceil(355+f.y-v.lo));
        if(bottom<=top)continue;
        let data;
        try{data=b.getImageData(0,top,600,bottom-top).data}
        catch(err){
          if(err.name!=='SecurityError')throw err;
          this.amostra=null;continue;
        }
        // Buscar do limite externo para dentro. Ignorar pixels isolados
        // e franjas translúcidas nas bordas do recorte.
        let u=-1,r=-1;
        externo:for(let x=599;x>=1;x--)for(let y=0;y<bottom-top;y++){
          const p=(y*600+x)*4+3;
          if(data[p]>=128&&data[p-4]>=128){u=x;r=y;break externo}
        }
        if(u<0)continue;
        const alcance=u+1-300,altura=355-top-r-.5;
        const x=f.x+v.dir*alcance,y=f.y+altura,limite=v.end-v.dir*C.half;
        const m={side,x,y,folga:(limite-x)*v.dir,alcance,altura,limite};
        // Separar o impacto desenhado do ponto branco da simulação.
        // Um efeito remanescente de outro passo não vale como novo acerto.
        const fx=events.find(e=>e.age===0&&(e.pincel||e.toque)&&e.side===side&&e.id===f.id&&e.move===f.move?.id);
        if(fx)m.faisca={x:fx.x,y:fx.y};
        this.medidas.push(m);
      }
    }
    contacts(f){
      for(const e of f.events){
        if(impacts.has(e.type)){
          this.points.push({x:e.x,y:e.y});
          // Uma retomada válida no chão supera a proteção da queda.
          this.bodies[1-e.side].inv=false;
        }
        if(e.type==='counter'&&e.id===4&&e.move==='skill'){
          const a=f.active(e.side),m=V.moves[4].skill;
          this.strikes.push({start:a.x-m.range,end:a.x+m.range,seam:a.x+m.range,
            bottom:a.y+m.minY,top:a.y+m.maxY,pose:0});
        }
      }
    }
    world(c,f,cam,actors){
      c.save();c.lineJoin='round';c.lineWidth=2.1/cam.z;
      for(let i=0;i<2;i++){
        const q=this.bodies[i],color=q.inv?immune:body;
        // Os dois lados do retângulo são usados pelos projéteis. Para
        // ataques de contato, a referência horizontal é o eixo tracejado.
        box(c,q.x-C.half,q.y,C.half*2,q.h,color,q.inv);
        edge(c,q.x,q.y,q.x,q.y+q.h,color,true);
        if(q.guard)edge(c,q.x-C.half,q.y+q.h+4,q.x+C.half,q.y+q.h+4,text);
        if(this.push)box(c,q.x-this.push/2,q.y,this.push,Math.min(q.h,48),solid,true);
        edge(c,q.x-7,q.y,q.x+7,q.y,text);
        edge(c,q.x,q.y-6,q.x,q.y+6,text);
        if(Math.abs(actors[i].x-q.x)>3)edge(c,q.x,q.y,actors[i].x,q.y,text,true);
      }
      for(const q of this.strikes){
        c.beginPath();
        if(q.leque){
          const y=(q.bottom+q.top)*.5,mao=q.start+q.dir*98;
          const x=mao+(q.end-mao)*52/(q.top-q.bottom);
          c.moveTo(q.start,26-y);c.lineTo(x,26-y);c.lineTo(q.end,-q.bottom);
          c.lineTo(q.end,-q.top);c.lineTo(x,-y-26);c.lineTo(q.start,-y-26);
        }else{
          c.moveTo(q.start,-q.bottom);c.lineTo(q.seam,-q.bottom);
          if(q.pose){
            c.lineTo(q.seam,-q.lo);c.lineTo(q.end,-q.lo);c.lineTo(q.end,-q.hi);
            c.lineTo(q.seam,-q.hi);
          }
          c.lineTo(q.seam,-q.top);c.lineTo(q.start,-q.top);
        }
        c.closePath();
        c.fillStyle=hit+'44';c.fill();c.strokeStyle=hit;c.lineWidth=2.7/cam.z;c.stroke();
      }
      for(const p of this.bolts)
        box(c,p.x-p.r,p.y-p.r,p.r*2,p.r*2,p.delay||p.arming?solid:hit,!!(p.delay||p.arming));
      for(const p of this.points){
        c.beginPath();c.arc(p.x,-p.y,10/cam.z,0,Math.PI*2);
        c.fillStyle='#0b1025';c.fill();c.strokeStyle=text;c.stroke();
        edge(c,p.x-6,p.y,p.x+6,p.y,solid);edge(c,p.x,p.y-6,p.x,p.y+6,solid);
      }
      if(this.hold)for(const m of this.medidas){
        const {x,y,limite}=m;
        c.lineWidth=4/cam.z;edge(c,x,y,limite,y,'#081420');
        c.lineWidth=2/cam.z;edge(c,x,y,limite,y,tinta);
        edge(c,limite,y-10/cam.z,limite,y+10/cam.z,tinta);
        c.beginPath();c.arc(x,-y,5/cam.z,0,Math.PI*2);
        c.fillStyle=tinta;c.fill();c.strokeStyle='#071328';c.stroke();
        if(m.faisca){
          const p=m.faisca,s=14/cam.z;
          c.beginPath();c.moveTo(p.x,-p.y-s);c.lineTo(p.x+s,-p.y);
          c.lineTo(p.x,-p.y+s);c.lineTo(p.x-s,-p.y);c.closePath();
          c.strokeStyle='#161227';c.lineWidth=4/cam.z;c.stroke();
          c.strokeStyle='#ffda83';c.lineWidth=2/cam.z;c.stroke();
        }
      }
      c.restore();
    }
    panel(c,f){
      const pad=V.game?.device==='pad';
      const a=f.active(0),b=f.active(1);
      const space=Math.round(Math.abs(a.x-b.x));
      c.save();
      c.fillStyle='#070c1bf2';c.fillRect(414,159,772,125);
      c.fillStyle=this.hold?solid:body;c.fillRect(414,159,4,125);
      c.fillStyle='#61718a77';c.fillRect(430,200,738,1);
      c.textAlign='left';c.textBaseline='middle';
      caption(c,this.hold?'QUADRO '+f.frame:'AO VIVO',435,181,19,this.hold?solid:body,140);
      c.textAlign='center';
      caption(c,this.action||'Distância  '+space,781,181,19,text,380);
      c.textAlign='right';
      caption(c,'Pausa  '+f.stop+' q',1164,181,19,f.stop?solid:'#becfe5',156);
      c.textAlign='left';
      let x=435;
      const help=[[hit,'Ataque',90],[body,'Alvo',73],[solid,'Corpo',79],[immune,'Invuln.',91]];
      for(const [color,label,w] of help){
        c.fillStyle=color;c.fillRect(x,221,10,10);caption(c,label,x+16,227,16,text,w-20);x+=w;
      }
      c.textAlign='right';
      const keys=pad?(this.hold?'L3   Retomar':'L3   Fixar')+'    R3   +1    Pausa   Opções':
        'F7  Sair     F8  '+(this.hold?'Retomar':'Fixar')+'     F9  +1 quadro';
      caption(c,keys,1164,227,17,'#ffe1a7',376);
      c.fillStyle='#61718a77';c.fillRect(430,247,738,1);
      caption(c,'J2   '+this.status(f,1),1164,265,16,text,278);
      c.textAlign='left';
      caption(c,'J1   '+this.status(f,0),435,265,16,text,278);
      c.textAlign='center';
      caption(c,this.retained?'Apoio em campo':'Distância  '+space,800,265,16,solid,160);
      if(this.hold)for(const [i,m] of this.medidas.entries()){
        const y=286+34*i;
        c.fillStyle='#071321f5';c.fillRect(414,y,772,33);
        c.fillStyle=tinta;c.fillRect(414,y,4,33);
        const d=Math.round(m.folga),nota=d===0?'alinhado':d>0?'faltam '+d+' un.':'passa '+(-d)+' un.';
        c.textAlign='left';
        caption(c,'J'+(m.side+1)+'   Contorno '+Math.round(m.alcance)+'   ·   Altura '+Math.round(m.altura),435,y+17,16,tinta,245);
        if(m.faisca)caption(c,'◇  Faísca',702,y+17,16,'#ffda83',82);
        c.textAlign='right';
        caption(c,'Até a face do alvo no alcance máximo   ·   '+nota,1164,y+17,16,text,363);
      }
      c.restore();
    }
  }
  V.Inspector=Inspector;
})();
