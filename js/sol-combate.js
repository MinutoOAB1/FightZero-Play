// R20. Atalho de Estopim Solar no chão.
(()=>{
  'use strict';
  const V=globalThis.V;
  V.Fight=class Fight extends V.Fight {
    read(s,input){
      if(input.pressed?.sol&&this.active(s).id===0&&(input.held?.down||input.pressed.down)){
        V.Classico?.limpar(this,s);
        const f=this.active(s);
        if(!f.y&&!f.vy&&!f.estopim)this.teams[s].queued={id:'estopim',life:9};
        return;
      }
      super.read(s,input);
    }
    perform(f,q,h){
      if(q.id==='sol')return true; // descartar filas antigas sem consumir barra
      return super.perform(f,q,h);
    }
  };
})();
