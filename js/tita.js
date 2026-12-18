// Martelo do Titã. O corpo usa a mesma captura de atlas do Eclipse e o
// primeiro plano da arena recebe a trilha e as lascas, inclusive sem WebGL.
(()=>{
  'use strict';
  const V=globalThis.V,base=V.drawFighter;
  const art=name=>V.prancha('impulso_tita_'+name,2);
  const prep=art('preparo'),blow=art('impacto'),back=art('retorno');
  const arc=art('arco'),wave=art('abalo');
  const windup=[0,0,1,2,2,3,3,4,4,5,5,6,6,7,8,9];
  const clamp=x=>Math.min(1,Math.max(0,x));
  function tile(c,im,n,cols,w,h,x,y,dw,dh){
    c.drawImage(V.Prisma.fonte(im),n%cols*w,Math.floor(n/cols)*h,w,h,x,y,dw,dh);
  }
  V.drawFighter=function(c,f,time,o){
    if(f.id!==2 || (f.state!=='activation' && f.move?.id!=='titan'))
      return base(c,f,time,o);
    let im=prep,n=0,cols=5;
    if(f.move){
      const m=f.move,age=f.t-13,ep=f.epicentre;
      if(ep?.hitAt>=0 && f.t-ep.hitAt>=6 && V.Epicentro.pose(c,f,o))return;
      if(age<0)n=windup[Math.floor(f.t*windup.length/13)];
      else if(age<m.active){
        im=blow;cols=3;n=Math.floor(age*3/m.active);
      }else{
        im=back;cols=3;n=Math.min(8,Math.floor((age-m.active)*9/m.recovery));
      }
    }
    if(!im.naturalWidth)return base(c,f,time,o);
    c.save();
    if(o?.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    tile(c,im,n,cols,576,576,-138,-310,320,320);
    c.restore();
  };
  function effect(c,f,fx){
    const t=f.t-13;
    if(f.epicentre && t>=0)return;
    if(!fx||t < -10||t>=30)return;
    c.save();c.translate(f.x,-f.y);c.scale(f.dir,1);c.globalAlpha*=fx;
    if(t<0 && arc.naturalWidth){
      c.globalAlpha*=clamp((t+11)/4);
      tile(c,arc,t+10,5,576,540,-120,-350,384,360);
    }else if(t>=0 && wave.naturalWidth){
      tile(c,wave,Math.floor(t/2),5,560,368,-22,-277,448,294.4);
    }
    c.restore();
  }
  function aquecer(tile){
    for(const [sheet,cols,n] of [[blow,3,3],[prep,5,10]]){
      const im=V.Prisma.atual(sheet)?.lamina;
      if(!im)continue;
      for(let i=0;i<n;i++)tile(im,(i%cols)*576,Math.floor(i/cols)*576,576,576);
    }
  }
  V.Tita={effect,aquecer};
})();
