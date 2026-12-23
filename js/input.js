(() => {
  'use strict';
  const V = globalThis.V;
  const actions = V.actions = {
    up:'Pular',down:'Agachar',left:'Esquerda',right:'Direita',light:'Soco fraco',
    heavy:'Soco forte',kickLight:'Chute fraco',kickHeavy:'Chute forte',
    pause:'Pausar',taunt:'Provocar',
    a1:'Direção + apoio 1',a2:'Direção + apoio 2',tag:'Trocar lutador',grab:'Agarrar para trás'
  };
  const ids = Object.keys(actions);
  const map = (base,alt=[])=>Object.fromEntries(ids.map((k,i)=>[k,[base[i],alt[i]??null]]));
  // R3 agarra. Com o inspetor de colisões aberto, R3 continua avançando um quadro.
  const padMap = ()=>map([12,13,14,15,2,3,0,1,9,8,4,6,21,11],[16,17,18,19]);
  V.defaults = () => ({
    keys:[
      map(['KeyW','KeyS','KeyA','KeyD','KeyG','KeyY','KeyH','KeyJ','Escape','KeyC','KeyQ','KeyE','KeyR','KeyX']),
      map(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyK','KeyL','Comma','Period','Backspace','KeyP','KeyU','KeyO','ShiftRight','Semicolon'],
        [null,null,null,null,'Numpad1','Numpad2','Numpad7','Numpad8','Numpad0',null,'NumpadDivide','NumpadMultiply','Numpad5','NumpadAdd'])
    ],pad:[padMap(),padMap()],firstPad:0,
    music:30,sfx:70,voice:55,mute:false,contrast:false,filter:0,shake:0.6,flash:0.6,effects:1,
    large:false,subtitles:true,layoutVersion:44,size:3,difficulty:1,time:99,stage:0,
    arcade:null,clears:0,record:0,survival:null,challenges:{},assistHints:true,
    style:0,cel:true,eclipse:true,adaptive:true,announcer:true,chatter:true,intros:true,cinema:true,apresentacao:'on'
  });
  const storageKey = 'fightzero.eclipse.v4';
  const defaults=V.defaults();
  V.persistent=true;
  try {
    // Importe a Eclipse 4 anterior apenas na primeira execução, sem escrever no perfil de origem.
    const saved=localStorage.getItem(storageKey)??localStorage.getItem('vespera.rc.prisma.eclipse.v4');
    const data=JSON.parse(saved??localStorage.getItem('vespera.rc.prisma.eclipse.v3')??'{}');
    // O importador de perfis antigos precisa primeiro reconstruir a R41.
    // Migrar K para L, J para K e G para Y nessa ordem evita sobrepor os comandos do outro lado.
    const antigos=[[1,'heavy','KeyK'],[1,'light','KeyJ'],[0,'kickHeavy','KeyB'],
      [0,'heavy','KeyG'],[0,'light','KeyF'],[0,'kickLight','KeyV']];
    if(!(data.layoutVersion>=44)){
      for(const [side,action,code] of antigos)defaults.keys[side][action][0]=code;
    }
    if(!saved){
      // Mantém progresso e remapeamentos compatíveis. Reserva os novos chutes e comandos de equipe.
      const changed=['kickLight','kickHeavy','tag','a1','a2'];
      for(const device of ['pad','keys']){
        const edited=data[device];delete data[device];
        if(!edited)continue;
        for(let side=0;side<2;side++)for(const key of ids){
          if(changed.includes(key))continue;
          const pair=edited[side]?.[key];
          if(!Array.isArray(pair))continue;
          const dest=defaults[device][side];
          const all=device==='pad'?[dest]:defaults[device];
          for(let i=0;i<2;i++){
            const code=pair[i];
            if(code==null||code===dest[key][i])continue;
            let owner;
            for(const b of all)for(const act of ids){
              const pos=b[act].indexOf(code);
              if(pos>=0)owner=[b,act,pos];
            }
            if(owner){
              const [b,act,pos]=owner;
              if(changed.includes(act)||!pos&&dest[key][i]==null)continue;
              b[act][pos]=dest[key][i];
            }
            dest[key][i]=code;
          }
        }
      }
    }
    // R41. Os quatro botões principais formam duas fileiras. Libere os
    // espaços removidos antes de migrar os fortes, sem deslocar remapeamentos.
    delete data.simple;
    for(const device of ['pad','keys']){
      const maps=data[device];
      if(!maps)continue;
      for(const b of maps)for(const k of Object.keys(b))if(!ids.includes(k))delete b[k];
      if(data.layoutVersion>=41)continue;
      const keyboard=device==='keys';
      for(const [s,b] of maps.entries()){
        const base=defaults[device][s],all=keyboard?maps:[b];
        const free=code=>!all.some(other=>Object.values(other).some(pair=>pair.includes(code)));
        const prior={light:0,heavy:1,kickLight:4,kickHeavy:6,a1:22,a2:23};
        if(!keyboard&&!(data.layoutVersion>=40)&&Object.keys(prior).every(k=>b[k]?.[0]===prior[k])){
          if(free(3))for(const k of Object.keys(prior))b[k][0]=base[k][0];
          continue;
        }
        const old=keyboard?(s?{heavy:['KeyL','Numpad3'],kickHeavy:['Slash','Numpad9']}:
          {heavy:['KeyH'],kickHeavy:['KeyN']}):{heavy:[5],kickHeavy:[7]};
        for(const k of Object.keys(old))old[k].forEach((v,i)=>{
          if(b[k]?.[i]===v&&free(base[k][i]))b[k][i]=base[k][i];
        });
      }
    }

    V.prefs=Object.assign(defaults,data);
    if(!(data.layoutVersion>=44)){
      const atual=V.defaults().keys,maps=V.prefs.keys;
      for(const [side,action,old] of antigos){
        const code=atual[side][action][0];
        // Só migrar o padrão. Não tomar atalhos principais ou alternativos.
        if(maps[side][action]?.[0]!==old)continue;
        if(!maps.some(m=>Object.values(m).some(pair=>pair.includes(code))))
          maps[side][action][0]=code;
      }
    }
    V.prefs.layoutVersion=44;
  } catch { V.prefs=V.defaults(); V.persistent=false; }
  // As teclas pertencem a ambos os jogadores. Cada controle é independente.
  // Ao importar perfis antigos, reserve um botão livre sem trocar atalhos existentes.
  for(const device of ['keys','pad']) {
    const maps=V.prefs[device];
    for(const [side,bindings] of maps.entries()) {
      if(bindings.taunt&&bindings.grab)continue;
      const keyboard=device==='keys';
      const used=new Set((keyboard?maps:[bindings]).flatMap(m=>Object.values(m).flat()));
      const spare=[...(side?'PVBXZC':'CXZVBP')].map(k=>'Key'+k).concat(Array.from({length:10},(_,i)=>'Digit'+i));
      if(!bindings.taunt){
        const choices=keyboard?spare:[8,10,11,0,1,2,3,4,5,6,7,9,12,13,14,15];
        bindings.taunt=[choices.find(code=>!used.has(code))??null,null];
        used.add(bindings.taunt[0]);
      }
      if(!bindings.grab){
        const choices=keyboard?[side?'Semicolon':'KeyX',...(side?['NumpadAdd']:[]),...spare]:[11,10];
        const main=choices.find(k=>!used.has(k))??null;
        bindings.grab=[main,keyboard&&side&&main!=='NumpadAdd'&&!used.has('NumpadAdd')?'NumpadAdd':null];
      }
    }
  }
  V.save=()=> {
    try { localStorage.setItem(storageKey,JSON.stringify(V.prefs)); }
    catch { V.persistent=false; }
  };
  V.save();
  const keyNames={ArrowRight:'→',ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓',Escape:'Esc',Backspace:'⌫',Space:'Espaço',Enter:'Enter',Comma:',',Period:'.',Semicolon:'Ç / ;',NumpadAdd:'Num +',Slash:'/',Minus:'-',Equal:'=',Quote:"'",BracketLeft:'[',BracketRight:']',Backquote:'~',Backslash:'\\',ShiftLeft:'Shift E',ShiftRight:'Shift D',ControlLeft:'Ctrl E',ControlRight:'Ctrl D',AltLeft:'Alt E',AltRight:'Alt D',CapsLock:'Caps'};
  const pads=['A','B','X','Y','LB','RB','LT','RT','View','Start','L3','R3','↑','↓','←','→','L ↑','L ↓','L ←','L →','R ↑','R ↓','R ←','R →'];
  Object.assign(keyNames,{ShiftRight:'Shift dir.',ShiftLeft:'Shift esq.',NumpadDivide:'Num /',NumpadMultiply:'Num *'});
  V.label = code=>code==null?'—':typeof code==='number'?(pads[code]||'B'+code):keyNames[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ');
  V.rebind=(device,side,action,index,code)=>{
    if(!ids.includes(action))return 'Use a sequência do guia de comandos.';
    const bindings=V.prefs[device], old=bindings[side][action][index];
    if(code===old) return;
    // A key used by the other local player is swapped, never silently duplicated.
    for(const s of device==='keys'?[0,1]:[side]){
      for(const key of ids){
        const i=bindings[s][key].indexOf(code);
        if(i>=0){
          if(old===null && i===0) return 'Tecla principal em uso. Troque pelo comando principal.';
          bindings[s][key][i]=old;
        }
      }
    }
    bindings[side][action][index]=code;
    V.save();
  };
  class Input{
    constructor(callback){
      this.callback=callback;
      this.down=new Set();this.ignored=new Set();
      this.saltoMantido=false;
      this.roll=[null,null];this.edges=[{},{}];this.turns=[[],[]];this.padCount=0;this.padSides=[];
      addEventListener('keydown',e=>{
        if(e.metaKey||e.altKey&&e.code!=='AltLeft'&&e.code!=='AltRight'||e.ctrlKey&&/^(Key[RLWTN]|Tab)$/.test(e.code))return;
        if(['F5','F11','F12'].includes(e.code))return;
        e.preventDefault();
        if(!e.repeat) this.press(e.code==='IntlRo'?'Slash':e.code);
      });
      addEventListener('keyup',e=>this.release(e.code==='IntlRo'?'Slash':e.code));
      addEventListener('blur',()=>{this.down.clear();this.flush()});
    }
    token(code,side){return typeof code==='number'?side+':'+code:code}
    press(code,side){
      const token=this.token(code,side);
      if(this.down.has(token))return;
      this.down.add(token);
      const found=[];
      for(const s of (side===undefined?[0,1]:[side])){
        const binds=V.prefs[side===undefined?'keys':'pad'][s];
        for(const key of ids) if(binds[key].includes(code)){
          if(key==='grab'&&code===11&&V.game?.fight?.inspector)continue;
          if(key==='down'||key==='left'||key==='right'){
            const list=this.turns[s];
            if(list.length>=8)list.shift();
            list.push(key);
          }
          // Dois toques já soltos no mesmo passo não formam uma projeção.
          if(key==='light'||key==='kickLight'){
            const other=key==='light'?'kickLight':'light';
            if(this.edges[s][other]){
              const held=(c,pad)=>c!=null&&this.down.has(this.token(c,pad))&&!this.ignored.has(this.token(c,pad));
              if(!V.prefs.keys[s][other].some(c=>held(c))&&!V.prefs.pad[s][other].some(c=>held(c,s)))
                this.roll[s]=other;
            }
          }
          this.edges[s][key]=true; found.push([s,key]);
        }
      }
      this.callback(code,side,found);
    }
    release(code,side){
      const token=this.token(code,side);
      this.down.delete(token); this.ignored.delete(token);
      if(token==='KeyW')this.saltoMantido=false;
    }
    poll(){
      const pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean).slice(0,2);
      this.padCount=pads.length;
      this.padSides=[];
      this.polling=true;
      for(let s=0;s<2;s++){
        const p=pads[s^V.prefs.firstPad]; if(p)this.padSides.push(s);
        // Só permite outra chamada após voltar ao centro do analógico direito.
        this.stick??=[-1,-1];
        const x=p?.axes[2]||0,y=p?.axes[3]||0,magnitude=Math.max(Math.abs(x),Math.abs(y));
        if(magnitude<.38)this.stick[s]=-1;
        else if(magnitude>.56&&this.stick[s]<0)this.stick[s]=Math.abs(x)>Math.abs(y)?(x<0?22:23):(y<0?20:21);
        for(let n=0;n<24;n++){
          const a=n-16;
          // Histerese por eixo evita um segundo toque ao oscilar no limiar.
          const on=p&&(n>=20?this.stick[s]===n:n<16?p.buttons[n]?.pressed:
            (p.axes[a<2?1:0]||0)*(a%2?1:-1)>(this.down.has(this.token(n,s))?.38:.56));
          if(on)this.press(n,s);else this.release(n,s);
        }
      }
      this.polling=false;
      // O botão de pular a cena pode ser o primeiro da mesma leitura do controle.
      if(this.resumeAfterPoll)this.flush({keepDirections:true});
    }
    flush({keepDirections=false}={}){
      this.saltoMantido=false;
      this.resumeAfterPoll=this.polling&&keepDirections;
      this.roll=[null,null];this.edges=[{},{}];this.ignored=new Set(this.down);
      this.turns=[[],[]];
      if(!keepDirections)return;
      // Recupere apenas o estado físico, sem gerar salto ou duplo toque.
      for(const device of ['keys','pad'])for(const [side,bindings] of V.prefs[device].entries())
        for(const direction of ['up','down','left','right'])for(const code of bindings[direction])
          if(code!=null)this.ignored.delete(this.token(code,side));
    }
    read(){
      const both=[0,1].map(s=>{
        const held={};
        for(const action of ids){
          let active=!!this.edges[s][action];
          if(!active&&this.down.size){
            const keys=V.prefs.keys[s][action],buttons=V.prefs.pad[s][action];
            for(let i=0;i<4;i++){
              const code=i<2?keys[i]:buttons[i-2];
              if(code==null)continue;
              const token=this.token(code,s);
              if(this.down.has(token)&&!this.ignored.has(token)){active=true;break}
            }
          }
          held[action]=active;
        }
        // Só o W vinculado a Pular repete. A gravação leva a intenção, sem
        // produzir uma nova borda de comando no ar, na pausa ou no controle.
        if(held.up&&V.prefs.keys[s].up.includes('KeyW')&&this.down.has('KeyW')&&!this.ignored.has('KeyW')){
          if(this.edges[s].up)this.saltoMantido=true;
          if(this.saltoMantido)held.saltoMantido=true;
        }
        // A reserva exige lateral + apoio, ou baixo + apoio para a variação.
        // Descartar a borda aqui também protege gravações e a ligação de Supers.
        const pressed=this.edges[s];
        if((pressed.a1||pressed.a2)&&!held.down&&held.left===held.right){
          delete pressed.a1;delete pressed.a2;
        }
        const frame={held,pressed};
        if(this.roll[s]){frame.roll=this.roll[s];this.roll[s]=null}
        if(this.turns[s].length){frame.turns=this.turns[s];this.turns[s]=[]}
        return frame;
      });
      this.edges=[{},{}];
      return both;
    }
  }
  V.Input=Input;
  // O treino armazena comandos lógicos. O rival interpreta frente e trás
  // de acordo com a posição dele, inclusive após saltar para o outro lado.
  class Tape {
    constructor(){this.frames=[];this.position=0;this.recording=false}
    record(frame,dir){
      this.frames.push({frame,dir});
      return this.frames.length>=360;
    }
    play(dir){
      const entry=this.frames[this.position];
      this.position=(this.position+1)%this.frames.length;
      if(!entry || entry.dir===dir)return entry?.frame;
      const mirror=o=>({...o,left:!!o.right,right:!!o.left});
      const frame={held:mirror(entry.frame.held),pressed:mirror(entry.frame.pressed)};
      if(entry.frame.roll)frame.roll=entry.frame.roll;
      if(entry.frame.turns)frame.turns=entry.frame.turns.map(k=>k==='left'?'right':k==='right'?'left':k);
      return frame;
    }
  }
  V.Tape=Tape;
})();
