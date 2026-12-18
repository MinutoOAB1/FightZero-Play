/* Maestria · monitor de colisões. Só existe com o visualizador do treino ligado. */
(()=>{
  'use strict';
  const V=globalThis.V,C=V.Caixas;
  const hit='#ff6042',body='#50edff',solid='#ffdb75',immune='#c694ff',text='#fff8ed';
  const impacts=new Set(['hit','punish','counter','block','perfect']);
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
  class Inspector {
    constructor(fight){
      this.hold=false;this.steps=0;this.time=0;
      this.strikes=[];this.bolts=[];this.points=[];this.bodies=[];
      this.capture(fight,[]);this.contacts(fight);
    }
    capture(f,pending){
      this.strikes.length=this.bolts.length=this.points.length=0;
      const a=f.active(0),b=f.active(1);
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
      if(!m||f.phase!=='active'||f.spent||m.air&&!f.y||
        !(m.type==='strike'||m.type==='throw'))return;
      this.strikes.push(C.volume(f,m,main&&C.forjaStrike(m),{}));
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
        c.beginPath();c.moveTo(q.start,-q.bottom);c.lineTo(q.seam,-q.bottom);
        if(q.pose){
          c.lineTo(q.seam,-q.lo);c.lineTo(q.end,-q.lo);c.lineTo(q.end,-q.hi);
          c.lineTo(q.seam,-q.hi);
        }
        c.lineTo(q.seam,-q.top);c.lineTo(q.start,-q.top);c.closePath();
        c.fillStyle=hit+'44';c.fill();c.strokeStyle=hit;c.lineWidth=2.7/cam.z;c.stroke();
      }
      for(const p of this.bolts)
        box(c,p.x-p.r,p.y-p.r,p.r*2,p.r*2,p.delay||p.arming?solid:hit,!!(p.delay||p.arming));
      for(const p of this.points){
        c.beginPath();c.arc(p.x,-p.y,10/cam.z,0,Math.PI*2);
        c.fillStyle='#0b1025';c.fill();c.strokeStyle=text;c.stroke();
        edge(c,p.x-6,p.y,p.x+6,p.y,solid);edge(c,p.x,p.y-6,p.x,p.y+6,solid);
      }
      c.restore();
    }
    panel(c,f){
      const pad=V.game?.device==='pad';
      const a=f.active(0),b=f.active(1);
      const space=Math.round(Math.abs(a.x-b.x));
      c.save();
      c.fillStyle='#070c1bf2';c.fillRect(414,159,772,91);
      c.fillStyle=this.hold?solid:body;c.fillRect(414,159,4,91);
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
      c.restore();
    }
  }
  V.Inspector=Inspector;
})();
