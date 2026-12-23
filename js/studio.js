
/* Galeria interativa. Cada amostra usa os mesmos desenhos, movimentos, 
   instrumentos e níveis do jogo. Os testes não alteram uma luta salva. */
(() => {
  'use strict';
  const V=globalThis.V,P=V.prefs;
  const samples=['light','medium','heavy','low','anti','launcher','throw','special','rush','skill','super','team'];
  const spoken=['first','alt','reply','spec','tag','super','attack','attackB','hurt','hurtB','win'];
  const names=['Abertura','Provocação','Resposta','Especial','Apoio','Supergolpe','Esforço 1','Esforço 2','Reação 1','Reação 2','Vitória'];
  const soundTypes=['hit','block','perfect','counter','punish','tag','ko'];
  const soundNames=['Acerto','Bloqueio','Defesa perfeita','Contra-ataque','Punição','Troca','Nocaute'];
  const music=['Menu','Seleção','Combate','Final de luta'];
  const lineNames=['ready','start','three','five','combo','limit','perfect','team','next','ko','time','tie','victory','defeat','s1','s2','finish','challenge'];
  const clean={side:0,dir:1,x:900,y:0,vx:0,vy:0,t:0,move:null,state:'idle',phase:'',hp:999,remaining:0};
  const mod=(k,n)=>(k+n)%n;
  const sections=[0,16,32,48,73,98,123,148,180];
  const groups=['Postura, passos e guarda','Punhos, chutes e elevação','Transformação e retorno','Movimento e guarda','Ataques','Reações e vitória','Poderes e transformação','Poses da edição Eclipse'];
  class Studio{
    constructor(g){
      this.g=g;this.id=0;this.move=10;this.voice=0;this.ann=1;this.fx=0;this.music=0;
      this.frame=0;this.reset();
    }
    reset(){
      this.performance=null;
      this.message='';this.impact=0;this.end=0;
    }
    close(){
      this.reset();this.g.cast.reset();this.music=0;
      this.g.sound.scene='menu';this.g.sound.urgent=false;
    }
    effect(type,move){
      this.g.sound.event({type,id:this.id,move:move.id,damage:move.damage,side:0,x:this.g.sound.center,dir:1});
    }
    speak(key,ann=false){
      const {cast}=this.g;
      cast.reset();
      if(P.mute||!P.voice||!(ann?P.announcer:P.chatter))this.g.notice('Voz desativada nas opções de áudio.');
      const token=ann?key:key+this.id;
      const reaction=['attack','attackB','hurt','hurtB'].includes(key);
      const duration=cast.play(token,ann?V.idLocutor:this.id,-1,reaction?'grunt':'phrase');
      this.message=V.lines[token][0];
      this.end=performance.now()+Math.max(1900,(duration||0)*1000+440);
    }
    test(){
      const move=V.moves[this.id][samples[this.move]],m=move.id;
      this.reset();
      this.g.cast.reset();
      this.performance={start:performance.now(),struck:false,move};
      const big=['team','super'].includes(m);
      const type=big?m:['special','skill','rush'].includes(m)?'special':'swing';
      this.effect(type,move);
      if(type==='team')this.speak('team',true);
      else if(type==='super')this.speak('super');
      else if(type==='special')this.speak('spec');
      else this.speak('attack');
    }
    markup(heading,menuButtons,footer){
      const g=this.g, r=V.roster[this.id], m=V.moves[this.id][samples[this.move]];
      const menu=[];
      const choice=(label,attr,list,play,display=x=>x)=>{
        const change=d=>{
          this[attr]=mod(this[attr]+d,list.length);
          g.render();if(play)play();
        };
        menu.push({label,value:display(list[this[attr]]),change,go:play});
      };
      choice('Lutador','id',V.roster,null,o=>o.name);
      menu[0].change=d=>{this.id=mod(this.id+d,6);this.reset();g.cast.reset();g.render()};
      menu.push({label:'Visual',value:V.Prisma.rotulo(),change:d=>{
        V.Prisma.alternar(d,g);g.render();
      }});
      choice('Golpe','move',samples,()=>this.test(),id=>V.moves[this.id][id].name);
      choice('Efeito','fx',soundNames,()=>{
        this.reset();const type=soundTypes[this.fx];this.effect(type,m);
        this.impact=performance.now();
      });
      choice('Voz','voice',names,()=>this.speak(spoken[this.voice]));
      choice('Locução','ann',lineNames,()=>this.speak(lineNames[this.ann],true),k=>({s1:'Vitória de J1',s2:'Vitória de J2'})[k]||V.lines[k][0]);
      choice('Música','music',music,()=>{
        const s=g.sound;s.scene=this.music>=2?'battle':this.music===1?'select':'menu';s.urgent=this.music===3;
      });
      const book=P.style===0&&!!V.novaFrames[this.id];
      if(book){
        const turn=d=>{this.reset();this.frame=mod(this.frame+d,180);g.render()};
        menu.push({label:'Caderno de poses',value:(this.frame+1)+' / 180',change:turn,
          go:()=>turn(sections.find(n=>n>this.frame)-this.frame)});
      }
      menu.push({label:m.id==='team'?'Ver Convergência':'Demonstrar golpe',primary:true,icon:'play',go:()=>this.test()});
      g.items=menu;
      return `${heading('Estúdio','Rivals · Eclipse 4')}
        <section class="studioMenu${book?' book':''}">${menuButtons(menu)}<p>O visual escolhido também vale nas partidas.</p></section>
        <div class="stageCard" style="--hero:${r.color}">
        <div class="studioNum">0${this.id+1}</div>
        <div class="studioHero"><small>${r.role}</small><h2>${r.name}</h2></div>
        <canvas id="demo" width="850" height="783"></canvas>
        <div class="studioQuote"></div>
        </div>${footer(g,g.device==='pad'?'← → Escolher   •   A reproduzir':'← → Escolher   •   Enter reproduzir')}`;
    }
    draw(now){
      const canvas=document.getElementById('demo');
      if(!canvas)return;
      const c=canvas.getContext('2d'),r=V.roster[this.id],color=r.color;
      const f={...clean,id:this.id,t:Math.floor(now*.06)};
      const book=this.g.focus===7&&P.style===0&&V.novaFrames[this.id];
      if(book)f.study=this.frame<48?132+this.frame:this.frame<148?this.frame-16:this.frame-148;
      let powering=false;
      if(this.performance&&!book){
        const p=this.performance,m=p.move,big=['team','super'].includes(m.id);
        const elapsed=(now-p.start)*.031;
        const freeze=big?10:3;
        const age=elapsed>m.startup?Math.max(m.startup,elapsed-freeze):elapsed;
        if(age>=m.startup&&!p.struck){
          p.struck=true;this.impact=now;this.effect('hit',m);
        }
        if(age<m.startup+m.active+m.recovery){
          f.state=m.id==='throw'?'throw':'attack';f.move=m;f.t=Math.floor(age);
          f.phase=age<m.startup?'startup':age<m.startup+m.active?'active':'recovery';
          f.remaining=m.startup+m.active+m.recovery-f.t;
          powering=big;
        }else this.performance=null;
      }
      const x=422,y=694,tempo=now*.001;
      c.clearRect(0,0,850,783);
      const intensity=this.impact?Math.max(0,1-(now-this.impact)/340)*P.effects:0;
      c.save();c.translate(x,y);
      const shade=c.createRadialGradient(0,-245,20,0,-245,399);
      shade.addColorStop(0,color+'77');shade.addColorStop(1,color+'00');c.fillStyle=shade;c.fillRect(-407,-675,814,746);
      c.lineWidth=1.2;
      for(let i=0;i<3;i++){
        c.strokeStyle=color+['48','20','4a'][i];
        c.beginPath();c.ellipse(0,0,220+i*61,16+i*6,0,0,Math.PI*2);c.stroke();
      }
      c.fillStyle='#060b1bc9';c.beginPath();c.ellipse(0,0,190,16,0,0,Math.PI*2);c.fill();
      c.save();c.translate(0,-247);
      c.globalAlpha=.62*P.effects;
      for(let j=0;j<3;j++){
        c.rotate(tempo*.11*(j===1?-3:1));c.strokeStyle=color;
        c.lineWidth=[1,.8,4][j];c.setLineDash(j===2?[145,480]:j===1?[4,11]:[]);
        c.beginPath();c.arc(0,0,278+j*10,0,Math.PI*2);c.stroke();
      }
      c.restore();
      for(let j=0;j<53*P.effects;j++){
        const a=tempo*(j%5+1)*.08+j*2.4;
        const px=Math.sin(a)*(240+j%6*17);
        const h=(tempo*(powering?270:58)+j*111)%580;
        c.globalAlpha=Math.sin(h/580*Math.PI)*.79;
        c.fillStyle=j%3?color:'#fff8d6';c.fillRect(px,-h,2+j%4,3+j%3+(powering?11:0));
      }
      c.globalAlpha=1;
      const elemental=P.effects&&V.Poderes.aplica(f);
      if(intensity&&!elemental){
        c.strokeStyle=color;c.globalAlpha=intensity;c.lineWidth=4*intensity;
        c.beginPath();c.arc(80,-281,153+(1-intensity)*270,0,Math.PI*2);c.stroke();
      }
      c.globalAlpha=1;
      const sc=this.id===2?1.89:2.02;
      if(P.style===2&&this.id===1)c.translate(-44,0);
      c.scale(sc,sc);
      const efeito=frente=>{
        if(!elemental)return;
        const tick=Math.floor((now-this.performance.start)*.031);
        V.Poderes.draw(c,{...f,x:0,y:0},tick,P.effects,frente,P.flash);
      };
      efeito(false);
      V.drawFighter(c,f,tempo,{yaw:.18*Math.sin(tempo*.7)});
      efeito(true);
      c.restore();
      const el=document.querySelector('.studioQuote');
      const caption=book?groups[sections.findIndex(n=>n>this.frame)-1]+'   /   '+(this.g.device==='pad'?'A':'Enter')+' avança o grupo':
        this.end>now&&P.subtitles?'“'+this.message+'”':
        this.music>=2?'Gravidade inversa'+(this.music===3?'   /   Clímax':''):this.music===1?'Pulso da arena':'Farol sem sol';
      if(el.textContent!==caption)el.textContent=caption;
    }
  }
  V.Studio=Studio;
})();

