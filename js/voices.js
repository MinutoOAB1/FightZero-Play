
(() => {
  'use strict';
  const V=globalThis.V;
  const locutor=V.idLocutor=7;
  const identidade=f=>f?.endeavor?6:(V.idLutador?.(f)??f?.id);
  const provocacoes6=['taunt6','taunt6b','taunt6c'];
  const chamados6={special:'spec6',rush:'rush6',skill:'skill6',super:'super6',link:'super6',team:'team6',assist:'rush6',alt:'skill6',tag:'tag6'};
  // Cada perfil combina frequência de base, presença, cor, eco e dobra.
  const profiles=[
    [1.018,2700,3.6,.058,0], [.979,3540,2.8,.092,1.014],
    [.909,840,3,.082,.978], [1.047,3770,2.5,.055,0],
    [.97,1450,2.9,.125,.992], [1.009,2320,4,.042,1.029],
    [1,2010,0,0,0], [.929,2010,4,.103,.986]
  ];
  function getBuffer(a,id){
    const bytes=atob(V.lines[id][1]),buf=a.createBuffer(1,bytes.length,16000);
    const ch=buf.getChannelData(0);
    for(let i=0;i<ch.length;i++){
      const x=(bytes.charCodeAt(i)-128)/127;
      ch[i]=Math.sign(x)*(256**Math.abs(x)-1)/255;
    }
    return buf;
  }
  const extra=(a,b)=>a+(b-a)*Math.random();
  // Contornos em cents relativos à gravação, com ataque, apoio e resolução.
  const delivery={
    effort:[[-29,83,27,-136],[17,119,52,-88]],
    hurt:[[41,66,-58,-194],[76,132,-29,-146]],
    super:[[-38,39,75,-74],[-14,66,109,-28]],
    reply:[[12,23,0,-50],[0,39,-13,56]],
    line:[[-18,24,19,-47],[2,55,-7,-33]]
  };
  class Cast{
    constructor(sound){
      this.sound=sound;this.bank=new Map();this.active=new Set();this.variants={};this.provocacao6=[0,0];this.reset();
    }
    reset(){
      this.stop();this.last=-10;this.air=-10;this.speech=-1;this.effortEnd=-1;
      this.announced='';this.life=0;this.nextBreath=0;this.breathSide=0;
      this.comboCall=null;this.lastSpecialCall=[new Map(),new Map()];
    }
    stop(channel,speaker){
      const a=this.sound.ctx;
      if(!a)return;
      if(!channel||channel==='story')this.sound.dialogue?.();
      for(const clip of this.active){
        if(channel&&clip.channel!==channel)continue;
        // Um chamado do rival pode entrar durante a cauda da reação do outro lutador.
        if(channel==='effort'&&clip.recorded&&speaker!==undefined&&clip.side!==speaker){
          clip.out.gain.setTargetAtTime(.18,a.currentTime,.036);
          continue;
        }
        clip.out.gain.setTargetAtTime(0,a.currentTime,.012);
        for(const s of clip.sources)s.stop(a.currentTime+.06);
        this.active.delete(clip);
      }
    }
    recorded(key,takes,side,channel,volume,delay,short){
      const a=this.sound.ctx,start=a.currentTime+.002+delay;
      const index=this.variants[key]||0,cache='hd:'+key+':'+index;
      this.variants[key]=(index+1)%takes.length;
      if(!this.bank.has(cache))this.bank.set(cache,V.decodeHD(a,takes[index]));
      const src=a.createBufferSource(),pan=a.createStereoPanner(),out=a.createGain();
      src.buffer=this.bank.get(cache);
      // A interpretação já vem da gravação. Mantemos a altura e a duração originais.
      pan.pan.value=side<0?0:side===0?-.2:.2;
      out.gain.value=volume*(short?.76:1.08);
      src.connect(pan);pan.connect(out);out.connect(this.sound.voice);
      const clip={out,sources:[src],channel,side,key,recorded:true};
      this.active.add(clip);
      src.onended=()=>{out.disconnect();this.active.delete(clip)};
      src.start(start);
      this.last=a.currentTime;
      this.nextBreath=start+src.buffer.duration+.26;
      if(short)this.effortEnd=start+src.buffer.duration-.065;
      else{
        this.speech=start+src.buffer.duration;
        this.sound.duck?.(src.buffer.duration+delay,.30);
        this.sound.dialogue?.(src.buffer.duration+delay,key.startsWith('super')?.62:.79);
      }
      return src.buffer.duration;
    }
    play(key,id=locutor,side=-1,kind='phrase',volume=1,delay=0){
      const a=this.sound.ctx;
      if(!a||!V.lines[key]||!V.prefs.voice||V.prefs.mute||document.hidden)return;
      if(id===locutor?!V.prefs.announcer:!V.prefs.chatter)return;
      const cfg=profiles[id],short=kind==='grunt',ann=id===locutor;
      const featured=id===0||id===3,superMove=key.startsWith('super');
      const reading=short?(key.startsWith('hurt')?'hurt':'effort'):
        superMove?'super':key.startsWith('reply')?'reply':'line';
      if(featured)this.nextBreath=a.currentTime+.9;
      this.stop('breath');
      const channel=ann?'announcer':short?'effort':'story';
      if(short&&(a.currentTime<Math.max(this.speech,this.effortEnd)||a.currentTime-this.last<.41))return;
      if(!short){
        this.stop('effort',side);this.stop(channel);
      }
      const takes=V.kairoHD?.[key]??V.elencoHD?.[key];
      if(takes?.length){
        if(short)this.stop('effort');
        return this.recorded(key,takes,side,channel,volume,delay,short);
      }
      if(!this.bank.has(key))this.bank.set(key,getBuffer(a,key));
      const sample=this.bank.get(key);
      const rate=cfg[0]*(short?(featured?extra(1.01,1.15):extra(1.04,1.27)):1);
      const length=sample.duration/rate;
      this.last=a.currentTime;
      if(!short){
        this.speech=a.currentTime+length+delay;
        this.sound.duck?.(length+delay,ann?.38:.29);
      }
      const out=a.createGain(),start=a.currentTime+.002+delay;
      out.gain.value=volume*(short?.52:ann?.92:.81);
      const eq=a.createBiquadFilter();
      eq.type='peaking';eq.frequency.value=cfg[1];eq.Q.value=.8;eq.gain.value=cfg[2];
      const pan=a.createStereoPanner();pan.pan.value=side<0?0:side===0?-.26:.26;
      if(featured){
        const body=a.createBiquadFilter();
        body.type='peaking';body.frequency.value=id===0?240:1300;
        body.gain.value=id===0?1.8:1.25;body.Q.value=.87;
        eq.connect(body);body.connect(pan);
      }else eq.connect(pan);
      pan.connect(out);out.connect(this.sound.voice);
      const clip={out,sources:[],channel};
      this.active.add(clip);
      const layer=(pitch,gain,lag)=>{
        const src=a.createBufferSource(),vol=a.createGain();
        src.buffer=sample;src.playbackRate.value=pitch*rate;
        if(featured){
          const [from,up,focus,end]=delivery[reading][id===3?1:0];
          const d=src.detune,at=start+lag,duration=length/pitch;
          d.setValueAtTime(from,at);
          d.linearRampToValueAtTime(up,at+duration*(short?.2:.33));
          d.linearRampToValueAtTime(focus,at+duration*.68);
          d.linearRampToValueAtTime(end,at+duration);
        }else if(short)src.detune.linearRampToValueAtTime(-135,start+length);
        vol.gain.value=gain;src.connect(vol);vol.connect(eq);
        src.start(start+lag);clip.sources.push(src);
        src.onended=()=>{
          if(--clip.playing===0){out.disconnect();this.active.delete(clip)}
        };
      };
      layer(1,featured?.93:1,0);
      if(superMove&&featured)layer(id===0?.823:1.18,id===0?.177:.112,.027);
      if(cfg[4])layer(cfg[4],ann?.25:.16,.012);
      if(!short){
        layer(.997,ann?.16:.10,cfg[3]);
        layer(.994,.053,cfg[3]*2.1);
      }
      clip.playing=clip.sources.length;
      return length;
    }
    say(key,duration=60,delay=0){
      if(!V.prefs.announcer)return;
      const spoken=this.play(key,locutor,-1,'phrase',1,delay);
      this.announced=V.lines[key][0];this.life=duration;
      this.air=this.sound.ctx?.currentTime||0;
      return spoken;
    }
    opening(game,rivals){
      this.reset();
      if(rivals){[this.lead,this.reply]=rivals;return}
      this.lead=(game.round%2?'first':'alt')+identidade(game.fight.active(0));
      this.reply='reply'+identidade(game.fight.active(1));
    }
    intro(game){
      const t=game.intro, f=game.fight;
      if(t===V.dialogueLength)this.play(this.lead,identidade(f.active(0)),0);
      if(t===V.replyLength)this.play(this.reply,identidade(f.active(1)),1);
      if(t===75){this.stop('story');this.say('ready');this.sound.ui('ready')}
      if(t===18)this.say('start');
    }
    breathe(fight){
      const a=this.sound.ctx,p=V.prefs;
      if(!a||!p.voice||!p.chatter||p.mute||document.hidden||fight.stop||
        fight.transition||fight.winner!==null||a.currentTime<Math.max(this.nextBreath,this.speech+.25,this.last+.85))return;
      for(let i=0;i<2;i++){
        const s=i^this.breathSide;
        const f=fight.active(s),hp=f.hp/f.maxHp;
        if(f.endeavor||!(hp>0&&hp<=.28)||!['idle','guard','crouch','guardLow'].includes(f.state))continue;
        const src=a.createBufferSource(),pan=a.createStereoPanner(),out=a.createGain();
        src.buffer=this.sound.lib.effect(f.id?'breath'+f.id:'pant');
        src.playbackRate.value=[.98,1.02,.91,1.07,.94,1.03][f.id]*(1+.04*this.sound.random());
        pan.pan.value=f.x<fight.active(1-s).x?-.37:.37;
        out.gain.value=.13+(.28-hp)*.32;
        src.connect(pan);pan.connect(out);out.connect(this.sound.voice);
        const clip={out,sources:[src],channel:'breath'};
        this.active.add(clip);
        src.onended=()=>{out.disconnect();this.active.delete(clip)};
        src.start(a.currentTime);
        this.breathSide=1-s;
        this.nextBreath=a.currentTime+1.52+hp*3.5;
        break;
      }
    }
    // Este evento chega no contato. O processamento geral pode ocorrer
    // só após o retorno do filme, quando a fala já terminou.
    contact(e){
      // Corta só a frase da provocação atingida, inclusive antes de um filme.
      if(e.damage)for(const clip of this.active){
        if(clip.key?.startsWith('taunt') && clip.side===1-e.side){
          this.stop('story');this.speech=this.last=-1;
          break;
        }
      }
      if(e.move==='super'&&(e.id===0||e.id===3)&&e.damage>0&&['hit','counter','punish'].includes(e.type)){
        this.play('super'+e.id,e.id,e.side);
      }
    }
    process(game){
      const f=game.fight;
      if(this.life>0)this.life--;
      // Aguarda a janela de cancelamento para a contagem não disputar
      // a voz com um supergolpe ou uma Convergência em sequência.
      if(this.comboCall){
        const call=this.comboCall;
        if(f.winner!==null||f.events.some(e=>['team','super','ko','perfect'].includes(e.type)))this.comboCall=null;
        else if(--call.ticks<=0){
          this.comboCall=null;
          if((this.sound.ctx?.currentTime||0)>this.speech-.1&&f.combo[call.side].hits===call.hits)this.say(call.key,58);
        }
      }
      if(!f.events.length)this.breathe(f);
      for(const e of f.events){
        if(e.orbita37||e.type==='orbita')continue;
        const s=e.side,now=this.sound.ctx?.currentTime||0;
        // O evento de troca parte do lutador que sai. Deixe comigo é
        // a fala de entrada, inclusive quando o reserva assume após um KO.
        let i=identidade(e);
        if(e.type==='tag'&&e.text&&(i===6||e.text===V.roster[6]?.name)){
          i=V.roster.find(r=>r.name===e.text)?.id??i;
        }
        if(e.move==='estopim'&&e.damage&&e.targetId===2)continue;
        if(e.type==='taunt'){
          if(f.active(s).state!=='taunt'||!V.prefs.chatter)continue;
          const key=i===6?provocacoes6[this.provocacao6[s]++%provocacoes6.length]:'taunt'+i;
          if(!V.lines[key])continue;
          this.play(key,i,s,'phrase',1);
          if(game.hud)game.hud.captions[s]={id:i,text:'“'+V.lines[key][0]+'”',life:V.tauntFrames,taunt:true};
        }else if(e.type==='swing'){
          const forceful=['heavy','launcher','anti','throw'].includes(e.move);
          if(forceful||Math.random()<.33){
            const strongCry=(i===0||V.elencoHD?.['attackB'+i]?.length)?forceful:Math.random()>=.5;
            this.play((strongCry?'attackB':'attack')+i,i,s,'grunt',forceful?.94:.68);
          }
        }else if(i===6&&['special','tag','assist','super','team'].includes(e.type)){
          const key=chamados6[e.move];
          if(!key||!V.lines[key]||!V.prefs.chatter)continue;
          const forte=e.type==='super'||e.type==='team';
          const chamadas=this.lastSpecialCall[s];
          if(!forte&&(now<this.speech||now-(chamadas.get(key)??-10)<2.6))continue;
          chamadas.set(key,now);
          const duracao=this.play(key,i,s,'phrase',forte?1:e.type==='special'?.85:.7);
          const life=Math.max(59,Math.ceil((duracao||V.duracaoVoz6[key])*60)+6);
          if(game.hud)game.hud.captions[s]={id:i,text:'“'+V.lines[key][0]+'”',life};
        }else if(['special','tag','assist'].includes(e.type)||
          (e.type==='super'&&e.move==='link'&&(i===0||i===3))){
          if(now>this.speech+.25&&V.prefs.chatter){
            const special=e.type==='special',key=(special?'spec':'tag')+i;
            // O mesmo grito não disputa espaço com o fim do combo. O
            // efeito e a voz do super continuam nos eventos originais.
            if(special){
              const calls=this.lastSpecialCall[s];
              if(now-(calls.get(i)??-10)<2.6)continue;
              calls.set(i,now);
            }
            this.play(key,i,s,'phrase',special?.85:.67);
            const phrase='“'+V.lines[key][0]+'”';
            const label=e.type==='tag'?V.roster[i].name:e.text;
            if(game.hud)game.hud.captions[s]={id:i,text:phrase+'   ·   '+label,life:59};
          }
        }else if(e.type==='super'){
          if(e.move!=='super'||(i!==0&&i!==3))this.play('super'+i,i,s,'phrase',1);
        }else if(e.type==='team'){
          this.say('team',54);
        }else if(e.type==='perfect'&&now-this.air>2&&now>this.speech){
          this.say('perfect');
        }else if(e.damage){
          const hits=f.combo[s].hits,j=f.active(1-s)?.endeavor?6:(e.targetId??identidade(f.active(1-s)));
          if(f.winner!==null)continue;
          if(hits>=3&&now-this.air>1.36&&now>this.speech-.1&&[3,5,7,10].includes(hits)){
            const name=hits===3?'three':hits===5?'five':hits===7?'combo':'limit';
            if(i===0||i===3)this.comboCall={side:s,key:name,hits,ticks:15};
            else this.say(name,58);
          }else if(hits<3||Math.random()<.43){
            const strongReaction=j===0||V.elencoHD?.['hurtB'+j]?.length
              ? ['heavy','anti','throw','launcher','skill','super','team','link'].includes(e.move)||e.type==='punish'
              : Math.random()>=.76;
            this.play((strongReaction?'hurtB':'hurt')+j,j,1-s,'grunt',.84);
          }
        }else if(e.type==='ko'&&f.winner===null){
          this.stop('story');this.say('next',46,.21);
        }
      }
      if(f.winner!==null&&game.outro===0){
        this.stop();this.say(f.winner===-1?'tie':f.reason==='Nocaute'?'ko':'time',55,.31);
      }
    }
    result(game){
      const f=game.fight,s=f.winner;
      this.stop();
      if(s<0)return;
      const win=f.active(s);
      const message=game.mode==='versus'?'s'+(s+1):s?'defeat':game.mode==='arcade'&&game.round===3?'finish':'victory';
      const spoken=this.say(message)||0;
      const delay=V.prefs.announcer?Math.max(game.mode==='versus'?1.89:.91,spoken+.06):.03;
      const id=identidade(win);
      this.play('win'+id,id,s,'phrase',1,delay);
    }
  }
  V.dialogueLength=305;V.replyLength=191;
  V.Cast=Cast;
})();

