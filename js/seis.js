// Auxiliar opcional do modo treinamento.
(()=>{
 'use strict';
 const V=globalThis.V,panel=document.getElementById('lab-six');
 const keys=['light','medium','heavy','kickLight','kickMedium','kickHeavy'];
 const names=['Soco fraco','Soco médio','Soco forte','Chute fraco','Chute médio','Chute forte'];
 const sets=['keys','keys'],timers=[0,0],selection=[null,null];
 const label=(dev,side,key)=>V.label(V.prefs[dev][side][key][0]);
 const rows=(s,dev)=>keys.map((k,i)=>'<button type="button" data-player="'+s+'" data-strike="'+i+'" title="'+names[i]+'" aria-label="J'+(s+1)+' '+names[i]+'">'+label(dev,s,k)+'</button>');
 function painel(g){
   panel.hidden=g.mode!=='training'||g.page!=='play'||!g.info||!!g.fight?.inspector;
   if(panel.hidden)return;
   const local=g.dummy==='local';
   panel.classList.toggle('local',local);
   const lines=[];
   for(let s=0;s<=(local?1:0);s++){
     sets[s]=g.devices[s]||'keys';
     const v=rows(s,sets[s]);
     lines.push('<div><b>J'+(s+1)+'</b><span>Socos</span>'+v.slice(0,3).join('')+'<span>Chutes</span>'+v.slice(3).join('')+'</div>');
     timers[s]=0;selection[s]=null;
   }
   panel.innerHTML='<div class="six-keys">'+lines.join('')+'</div><button class="six-help" data-quick="guide">Comandos<br>e combos</button><div id="dica-classica"></div>';
   V.GuiaClassico.atualizar(g,true);
 }
 panel.addEventListener('click',ev=>{
   const b=ev.target.closest('button'),g=V.game;
   if(!b||g.page!=='play'||g.cinema.film)return;
   g.sound.unlock();
   if(b.dataset.quick==='guide'){V.GuiaClassico.abrir(g);return}
   const side=+b.dataset.player;
   g.input.edges[side][keys[+b.dataset.strike]]=true;
   b.blur();
 });
 function registrar(g){
   if(panel.hidden)return;
   const local=g.dummy==='local';
   if(sets[0]!==g.devices[0]||local&&sets[1]!==g.devices[1])painel(g);
   V.GuiaClassico.atualizar(g);
   for(let s=0;s<=(local?1:0);s++){
     if(timers[s]>0&&!--timers[s])selection[s]?.classList.remove('on');
     const pressed=g.fight.inputs[s]?.pressed;
     if(!pressed)continue;
     for(let i=0;i<6;i++)if(pressed[keys[i]]){
       selection[s]?.classList.remove('on');
       selection[s]=panel.querySelector('[data-player="'+s+'"][data-strike="'+i+'"]');
       selection[s]?.classList.add('on');timers[s]=9;
     }
   }
 }
 V.Seis={painel,registrar};
})();
