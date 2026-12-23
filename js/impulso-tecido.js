/* Impulso • dobras do lenço original. Cada par é o limite de tecido livre
   no recorte (grade de referência de 191 × 165), antes do cabelo, ombro e
   faixa da cintura. Os atlas permanecem inteiros e em resolução nativa. */
(()=>{
  'use strict';
  const V=globalThis.V;
  const pontos={
    light:[[59,76],[60,80],[62,79],[46,78],,,[44,74],[63,74],[56,74]],
    medium:[[47,85],[49,82],[46,82],[44,78],,[65,82],[64,88],[44,84],[35,84]],
    heavy:[[31,82],[43,86],[49,80],[43,84],,,[30,84],[44,80],[35,81]],
    knee:[[60,75],[34,81],[49,81],[45,84],,,[58,87],[56,80],[58,76]],
    low:[[24,79],[27,88],[41,103],[29,108],,,[35,98],[29,89],[28,78]],
    chisel:[[40,73],[49,81],[39,92],[57,96],,,[66,90],[48,82],[35,83]],
    anti:[[25,79],[26,83],[38,87],,,,[33,99],,[24,83]],
    launcher:[[32,77],[43,84],[32,97],[60,82],,,[64,86],[47,82],[33,80]],
    airLight:[[42,86],[44,82],[53,78],[33,76],,[29,77],[28,78],[35,83],[29,84]],
    airMedium:[[48,87],[42,86],[49,90],[33,101],,,[43,92],[47,95],[46,92]],
    airHeavy:[[33,94],[50,96],[49,115],[56,108],,,[32,89],[40,85],[29,91]],
    axe:[[27,91],[62,82],[43,78],[37,78],,,[24,79],[28,93],[44,93]],
    elo:[,[44,84],[31,93],[34,86],[40,84],[32,89],[31,84],[26,93],[56,87]],
    passagem:[[57,73],[56,77],[49,88],[56,77],[43,76],[42,82],[50,79],[43,77],[24,74]],
    salto:[[42,85],[58,72],[57,70],[44,82],[61,87],[44,67],[45,73],[41,100],[37,83]],
    curva:[[38,75],[49,81],[37,82],[41,80],[49,72],[49,69],[52,72],[31,98],[35,93]],
    ar:[[31,71],[31,90],[41,118],[47,90]],
    encaixe:[[31,88],[35,87],[29,91],[38,94]],
    gancho:[[41,97],[38,92],[36,100],[43,99]],
    ascendente:[[41,86],[34,90],[47,97],[35,94]],
    impulso:[[51,72],[38,59],[38,66],[41,75]],
    passos:[,,[44,82],[27,95]]
  };
  const atlas=Object.create(null);
  for(const tipo in pontos)pontos[tipo].forEach((p,i)=>{atlas[tipo+i]=p});
  // Amplitude e sinal do impulso no fim do golpe. Ao subir, a seda
  // demora a acompanhar o ombro. No golpe descendente a ponta sobe.
  const peso={light:-.11,medium:-.165,heavy:-.215,knee:-.16,low:-.19,
    chisel:-.14,anti:.16,launcher:.2,axe:-.22,special:-.18,rush:-.22,
    skill:.205,throw:-.17,assist:-.14,alt:.14};
  const {sin,PI,abs}=Math;
  const pouso=[-.145,-.212,-.13,-.014,.088,.055,.015];
  const freio=[-.11,-.245,-.19,-.05,.09,.048];
  function draw(c,f,o,name,b,img){
    const p=atlas[name];
    if(!p||f.id!==0||!f.move)return false;
    const m=f.move,t=f.t,a=f.passada?.impacto;
    let ponta,meio;
    if(a!=null&&a>=0&&a<7&&!f.y){
      ponta=pouso[a];
      meio=pouso[a+1]||0;
    }else if(f.state==='idle'&&f.rupturaBrake>0&&f.rupturaBrake<=6){
      ponta=freio[6-f.rupturaBrake];
      meio=freio[7-f.rupturaBrake]||0;
    }else if(m&&peso[m.id]){
      const carga=m.air&&m.id==='heavy'?-.218:peso[m.id];
      if(t<m.startup){
        if(m.startup<5)return false;
        const u=(t+.5)/m.startup;
        ponta=-.36*carga*sin(PI*u);
        meio=-.29*carga*sin(PI*(u+.15));
      }else{
        const r=t-m.startup-m.active;
        if(r<0||r>=m.recovery)return false;
        const u=(r+.5)/m.recovery;
        // Pulso de retorno amortecido. Um pouco de atraso na extremidade
        // conserva o movimento depois que o apoio dos pés se estabiliza.
        const amp=carga*(1-u*u);
        ponta=amp*sin(PI*u*2.24);
        meio=amp*.77*sin(PI*(u*2.24+.27));
      }
    }else return false;
    if(abs(ponta)+abs(meio)<.014)return false;
    const sx=b[0],sy=b[1],sw=b[2],sh=b[3],x=b[4],y=b[5],w=b[6],h=b[7];
    const u=p[0]/191,v=p[1]/165;
    const cut=u*sw,root=u*w,mid=root*.5,top=sh*v,hTop=h*v;
    // A raiz fica fixa. Dois segmentos unidos, cada qual com a mesma
    // coordenada na emenda. A margem de um pixel cobre o antialiasing.
    const bleed=.85*sw/w;
    const k=-meio, j=meio-2*ponta;
    c.drawImage.eclipseFold?.(c,img,b,false,u,0,v,ponta,meio);
    c.save();
    c.transform(1,j,0,1,0,meio*mid-j*(x+mid));
    c.drawImage(img,sx,sy,cut*.5+bleed,top,x,y,mid+.85,hTop);
    c.restore();
    c.save();
    c.transform(1,k,0,1,0,-k*(x+root));
    c.drawImage(img,sx+cut*.5,sy,cut*.5+bleed,top,x+mid,y,mid+.85,hTop);
    c.restore();
    c.drawImage(img,sx,sy+top,cut+bleed,sh-top,x,y+hTop,root+.85,h-hTop);
    c.drawImage(img,sx+cut,sy,sw-cut,sh,x+root,y,w-root,h);
    return true;
  }
  V.ImpulsoTecido={draw};
})();
