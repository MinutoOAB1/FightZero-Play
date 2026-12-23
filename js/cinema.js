
(() => {
  'use strict';
  const V=globalThis.V,P=V.prefs;
  const cap=v=>Math.max(0,Math.min(1,v));
  const ease=n=>1-(1-cap(n))**3;
  function polygon(c,points,color){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();if(color){c.fillStyle=color;c.fill()}
  }
  function type(c,str,x,y,size,color,w=1500,alignment='left',heading=true){
    c.save();c.translate(x,y);
    if(heading)c.transform(1,0,-.16,1,0,0);
    c.textAlign=alignment;c.textBaseline='middle';
    c.font=heading?`${size}px Impact, "Arial Black", sans-serif`:`bold ${Math.round(size*(P.large?1.12:1))}px Bahnschrift, "Segoe UI", sans-serif`;
    c.fillStyle=color;
    if(heading){c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#060b19';c.strokeText(str,0,2,w)}
    c.fillText(str,0,0,w);
    c.restore();
  }
  function head(c,im,id,area,x,y,w,h,flipped){
    if(!im?.naturalWidth)return;
    const [sx,sy,sw,sh]=area;
    c.save();c.translate(x+(flipped?w:0),y);c.scale(flipped?-1:1,1);
    c.drawImage(im,(id%3)*512+sx,Math.floor(id/3)*512+sy,sw,sh,0,0,w,h);
    c.restore();
  }
  function wind(c,color,time,span=1600){
    c.save();c.globalAlpha*=P.effects;
    for(let j=0;j<33;j++){
      const px=((j*277+time*(15+j%7))%(span+500))-380;
      const py=(j*163+61)%530;
      polygon(c,[px,py,px+240+j%4*43,py-22,px+49,py+1],j%3?color+'65':'#fff7db70');
    }
    c.restore();
  }
  // O recorte e o tempo do diálogo são os mesmos dos seis lutadores.
  const portraits={};
  for(const id of [0,3]){
    const im=portraits[id]=new Image();
    im.src=V.asset('hero'+id);
  }
  function dialogue(c,game,atlas){
    const t=game.intro,side=Number(t<=V.replyLength),age=(side?V.replyLength:V.dialogueLength)-t;
    const id=V.idLutador(game.fight.active(side)),r=V.roster[id],left=side===0;
    const text=V.lines[left?game.cast.lead:game.cast.reply][0];
    const anim=P.cinema?ease(age/12):1;
    const rate=P.cinema?age:0;
    c.save();
    c.globalAlpha=cap((t-75)/9);
    c.fillStyle='#050b17';c.fillRect(0,0,1600,104);c.fillRect(0,794,1600,108);
    c.fillStyle='#0910258a';c.fillRect(0,104,1600,690);
    c.save();
    if(!left){c.translate(1600,0);c.scale(-1,1)}
    c.translate(-195*(1-anim),0);
    const accent=r.color;
    polygon(c,[0,94,936,94,622,806,0,806],accent);
    polygon(c,[0,101,921,101,609,799,0,799],'#080d1a');
    c.save();polygon(c,[0,111,902,111,601,790,0,790]);c.clip();
    const hero=portraits[id];
    if(V.Cartum?.filme?.ativo(id)||hero?.naturalWidth){
      const wind=id===3;
      const bg=c.createLinearGradient(30,700,720,100);
      bg.addColorStop(0,'#090f23');bg.addColorStop(.68,wind?'#106266':'#902329');
      bg.addColorStop(1,wind?'#53e3be':'#ff9a39');
      c.fillStyle=bg;c.fillRect(0,100,920,700);
      const w=760+rate*.31;
      if(!V.Cartum?.filme?.retrato(c,id,527,340-rate*.11,1000+rate))c.drawImage(hero,-60-rate*.16,94-rate*.12,w,w*hero.naturalHeight/hero.naturalWidth);
    }else head(c,atlas,id,[1,1,510,510],-6-rate*.18,9-rate*.21,922+rate*.7,922+rate*.7,true);
    const shade=c.createLinearGradient(0,548,0,803);
    shade.addColorStop(0,'transparent');shade.addColorStop(1,'#060916fb');
    c.fillStyle=shade;c.fillRect(0,548,944,255);
    c.translate(-230,502);wind(c,r.color,rate,800);c.restore();
    polygon(c,[934,140,1036,140,977,147,905,200],accent);
    polygon(c,[662,750,936,730,943,739,652,764],accent);
    c.restore();
    c.globalAlpha*=anim;
    const align=left?'left':'right';
    const edge=left?75:1525;
    if(hero?.naturalWidth){
      const under=c.createLinearGradient(edge,0,edge+(left?478:-478),0);
      under.addColorStop(0,'#060914e0');under.addColorStop(.58,'#060914bd');under.addColorStop(1,'transparent');
      c.fillStyle=under;c.fillRect(edge+(left?-17:17),595,left?490:-490,43);
    }
    type(c,game.sideLabel(side)+'   /   '+r.role.toUpperCase(),edge,617,26,accent,486,align,false);
    type(c,r.name.toUpperCase(),edge,698,112,'#fff9e9',487,align);
    if(P.subtitles)type(c,'“'+text+'”',800,849,35,'#fffbea',1200,'center',false);
    type(c,V.stages[game.stage].toUpperCase(),68,52,23,'#fff9ed',730,'left',false);
    type(c,game.device==='pad'?'A    PULAR':'ENTER    PULAR',1533,52,20,'#f1ebd9',270,'right',false);
    c.restore();
  }
  const eyes=[156,167,148,187,178,189];
  function slash(c,atlas,shot,g){
    const f=g.fight;
    const {age,id,side,type:move}=shot,r=V.roster[id],col=r.color;
    const t=cap(age/34),open=ease(t*6)*ease((1-t)*5);
    const height=140*open;
    const s=side?1:-1;
    const airborne=f.active(0).y>73||f.active(1).y>73;
    c.save();
    const compact=(f.practice&&g.info)||airborne||f.combo.some(combo=>combo.hits>1&&combo.timer);
    // No treino e durante sequências, os painéis laterais ficam livres.
    c.translate(800,compact?203:236);
    if(compact)c.scale(.46,.58);
    c.transform(1,.023*s,0,1,0,0);
    c.globalAlpha=cap(open*2);
    c.save();c.translate(s*(1-open)*580,0);
    const path=[-817,-height*.5,820,-height*.5-1,816,height*.5,-829,height*.5+1];
    polygon(c,path,'#070d1e');c.clip();
    const grad=c.createLinearGradient(-850,0,850,0);
    grad.addColorStop(.03,'#080d1e');grad.addColorStop(.49,col+'77');grad.addColorStop(.97,'#0b0e1f');
    c.fillStyle=grad;c.fillRect(-820,-90,1640,180);
    c.save();
    if(side)c.scale(-1,1);
    polygon(c,[-810,-91,-95,-91,-211,105,-810,105],col);
    polygon(c,[-810,-91,-108,-91,-223,105,-810,105]);c.clip();
    if(!V.Cartum?.filme?.retrato(c,id,-368-34*t,0,1430))head(c,atlas,id,[15,eyes[id]-70,462,167],-800-t*38,-123,740,265,true);
    c.restore();
    c.save();c.translate(-800,-216);wind(c,col,age);c.restore();
    const technique=move==='team'?'Convergência':r.superName;
    type(c,technique.toUpperCase(),285*-s+120*s*(1-open),11,73,'#fffaf0',740,'center');
    c.restore();
    polygon(c,[-860,-height*.5-5,380,-height*.5,-850,-height*.5+3],col);
    polygon(c,[860,height*.5+5,-280,height*.5,850,height*.5-3],col);
    c.restore();
  }

  class Cinema{
    constructor(atlas){this.atlas=atlas;this.reset()}
    reset(){this.shot=null;this.film=null;this.impact=null;this.finalBlow=null}
    capture(f){
      if(!P.cinema||f.winner!==null)return;
      return [0,1].map(s=>{
        const a=f.active(s);
        return a.move&&a.remaining>0?{...a}:null;
      });
    }
    consume(f,last){
      if(this.shot&&++this.shot.age>=34)this.shot=null;
      if(!P.cinema){this.shot=null;return}
      // O contato foi resolvido na simulação. Guarda, aparo, assistência
      // e golpe no vazio nunca interrompem o controle dos jogadores.
      const fin=f.events.find(e=>e.ascensao===true&&e.ascensaoHits>=5&&e.damage>0&&
        ['ruin','fallFinish'].includes(e.move)&&['hit','counter','punish'].includes(e.type));
      if(fin){
        this.impact={ascensao:true,air:fin.move==='fallFinish',age:0,left:3,id:fin.id,dir:fin.dir||f.active(fin.side).dir,
          side:fin.side,targetId:V.idLutador(f.active(1-fin.side)),hits:fin.ascensaoHits};
        this.shot=null;
      }
      // A Convergência termina no contato da arena. Só a finalização da Ascensão abre uma cena.
      if(f.winner!==null){
        this.shot=null;
        if(f.winner>=0&&last&&f.reason==='Nocaute'){
          const old=last[f.winner],now=f.active(f.winner);
          if(old?.id===now.id){
            this.finalBlow={...old,x:now.x,y:now.y,t:old.t+1,landed:now.landed||!!this.impact,phase:'active'};
          }
        }
        return;
      }
      for(const e of f.events)if(!this.impact&&e.type==='super'&&!e.endeavor)this.shot={...e,age:1};
    }
    view(g){
      const f=g.fight,last=this.finalBlow;
      if(!last||g.outro>23||!P.cinema)return f;
      const pose={...last,t:last.t+Math.floor(g.outro/6),y:f.active(f.winner).y};
      const view=Object.create(f);
      view.active=s=>s===f.winner?pose:f.active(s);
      return view;
    }
    draw(c,g){
      if(g.intro>75){if(!V.Entradas?.overlay(c,g,this.atlas))dialogue(c,g,this.atlas);return}
      if(this.shot&&P.cinema)slash(c,this.atlas,this.shot,g);
      if(g.outro>0&&g.outro<=32&&P.cinema&&g.fight.reason==='Nocaute'){
        c.save();c.fillStyle='#030711';c.globalAlpha=cap((33-g.outro)/11);
        c.fillRect(0,0,1600,15);c.fillRect(0,891,1600,9);c.restore();
      }
      if(!g.intro&&!g.outro&&g.cast.announced!==V.lines.start[0]&&g.cast.life>0&&P.subtitles&&!this.shot){
        c.save();c.globalAlpha=cap(g.cast.life/8);
        polygon(c,[631,166,982,166,970,203,619,203],'#060b1be6');
        type(c,g.cast.announced.toUpperCase(),800,186,21,'#ffe3a0',314,'center',false);
        c.restore();
      }
    }
  }
  V.Cinema=Cinema;
})();

