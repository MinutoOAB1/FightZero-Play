/* Ignição · luz de contato. O recorte é a pose já desenhada pela arena,
   no espaço local do lutador. Nenhum pixel da cena entra nesta composição. */
(()=>{
  'use strict';
  const V=globalThis.V,{sin,min,max}=Math;
  const ramp=(t,a,b)=>{
    const q=max(0,min(1,(t-a)/(b-a)));
    return q*q*(3-2*q);
  };
  const poderes=new Set(['special','rush','skill']);
  const ativa=f=>f.id===0&&(f.state==='taunt'?f.t>4&&f.t<78:
    f.state==='attack'&&poderes.has(f.move?.id)&&V.Poderes?.ativo!==false);
  // Pontos da luva em relação ao pé de apoio durante os dois gestos.
  const ergue=[72,-187],abre=[105,-195],chama=[85,-201],segura=[90,-201];
  function luva(t){
    if(t<11||t>=70)return ergue;
    if(t<25||t>=39&&t<49)return abre;
    if(t<31||t>=49&&t<53)return chama;
    return segura;
  }
  const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
  let mask,ember;

  // Diferença de duas cópias vizinhas para destacar as dobras e mechas.
  // A contribuição da cor original mantém escuras as linhas de tinta.
  // O último recorte descarta a silhueta deslocada, inclusive entre os dedos.
  function reflexo(c,body,x,y,r,dx,dy,power){
    const m=mask||=surface(351,279);
    m.save();
    m.setTransform(.9,0,0,.9,162,270);
    m.globalCompositeOperation='copy';
    m.drawImage(body,-300,-355,600,435);
    m.globalCompositeOperation='difference';
    m.globalAlpha=.53;
    m.drawImage(body,-300+dx,-355+dy,600,435);
    m.globalCompositeOperation='source-over';
    m.globalAlpha=.14;
    m.fillStyle='#ffcc73';m.fillRect(-180,-300,390,310);
    m.globalAlpha=1;
    m.globalCompositeOperation='multiply';
    const g=m.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffe07c');g.addColorStop(.24,'#ff9228');
    g.addColorStop(.62,'#c63208');g.addColorStop(1,'#000000');
    m.fillStyle=g;m.fillRect(-180,-300,390,310);
    m.globalCompositeOperation='destination-out';
    m.globalAlpha=.64;
    m.drawImage(body,-300+dx*2,-355+dy*2,600,435);
    m.globalCompositeOperation='destination-in';
    m.globalAlpha=1;
    m.drawImage(body,-300,-355,600,435);
    m.restore();
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=power;
    c.drawImage(m.canvas,-180,-300,390,310);
    c.restore();
  }
  function luzKairo(c,f,body,fx,flash,light,gpu=false){
    if(!fx||!flash||!ativa(f))return;
    const t=f.t,taunt=f.state==='taunt';
    const rush=f.move?.id==='rush',skill=f.move?.id==='skill';
    let x,y,r,dx,dy,q;
    if(taunt){
      q=ramp(t,4,18)*(1-ramp(t,61,78));
      [x,y]=V.Cartum?.maoGesto(f)??luva(t);r=179;dx=-2.2;dy=1.2;
    }else{
      const m=f.move,age=t-m.startup;
      q=ramp(t,0,m.startup)*(1-ramp(age,m.active,m.active+10));
      if(rush){
        // Arranque solar também recebe luz rasante da esteira nas costas.
        x=-69;y=-99;r=235;dx=4;dy=-1;
      }else{
        const front=ramp(age,skill?-6:-4,0);
        x=skill?54:37+(m.air?89:70)*front;
        y=skill?-69-163*front:-116;
        r=skill?273:216;dx=-3;dy=skill?3*front:0;
      }
    }
    if(q<=0)return;
    const power=q*fx*flash*(.94+.06*sin(t*.47));
    const rim=light?.power||0;
    if(gpu)V.Eclipse.skin.aura(f.side,x,y,r,power*(1-.27*min(1,rim)),'#ff9228');
    else reflexo(c,body,x,y,r,dx,dy,power*(1-.27*min(1,rim)));
  }
  V.luzKairo=Object.assign(luzKairo,{ativa});
})();
