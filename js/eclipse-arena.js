/* Prisma Eclipse • profundidade em quatro planos e luz refletida.
   A colisão e o ponto de apoio do personagem vivem só na simulação. */
(()=>{
  'use strict';
  const V=globalThis.V, {sin,cos,sqrt,abs,max,min,PI}=Math, tau=2*PI;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const rand=i=>{const u=sin(28.5341*i+55)*35412.331;return u-Math.floor(u)};
  const scenes=[
    {dark:'#17152a',mid:'#623440',edge:'#e49550',lit:'#fff4b6',lamp:'#ff9a42',mote:'#feab48',sheen:.13},
    {dark:'#12132f',mid:'#4f2b67',edge:'#ffaacc',lit:'#ffebf2',lamp:'#ef5aac',mote:'#76cfff',sheen:.22},
    {dark:'#432035',mid:'#9f543e',edge:'#f8bd6d',lit:'#fff0ac',lamp:'#ffc06b',mote:'#ffe089',sheen:.09},
    {dark:'#181736',mid:'#603049',edge:'#e49847',lit:'#ffd68c',lamp:'#ff8d45',mote:'#8cdbff',sheen:.11}
  ];
  const wheel=new Map(),glows=new Map();
  function bitmap(w,h,draw,scale=1.5){
    const img=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
    img.width=Math.round(w*scale);img.height=Math.round(h*scale);
    const c=img.getContext('2d');c.scale(scale,scale);draw(c);
    return img.transferToImageBitmap?img.transferToImageBitmap():img;
  }
  const line=(c,col,w,...p)=>{
    c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
  };
  const poly=(c,col,...p)=>{
    c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();
  };
  const oval=(c,col,x,y,w,h,a=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill();
  };
  const ring=(c,col,w,x,y,r)=>{
    c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
  };
  const bar=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function lightMap(col){
    let img=glows.get(col);
    if(!img){
      img=bitmap(136,136,b=>{
        const g=b.createRadialGradient(68,68,0,68,68,68);
        g.addColorStop(0,col+'ff');g.addColorStop(.28,col+'84');g.addColorStop(.61,col+'22');g.addColorStop(1,col+'00');
        bar(b,g,0,0,136,136);
      },1);
      if(glows.size>=32){const k=glows.keys().next().value;glows.get(k).close?.();glows.delete(k)}
      glows.set(col,img);
    }
    return img;
  }
  function beam(c,col,x,y,w,h,alpha){
    if(alpha<=.003||!c.globalAlpha)return;
    const a=c.globalAlpha;c.globalAlpha=a*clamp(alpha);c.drawImage(lightMap(col),x-w,y-h,w*2,h*2);c.globalAlpha=a;
  }
  function lantern(c,p,id){
    c.translate(45,48);
    const {dark,mid,edge,lit,lamp}=p;
    const wide=id===1,w=wide?19:id===3?15:12;
    const end=wide?29:24;
    line(c,dark,3,0,-48,0,-21);
    if(wide){
      oval(c,dark,0,1,21,27);oval(c,'#c62963',0,0,19,25);
      oval(c,lamp,0,0,15,24);oval(c,edge,0,0,10,24);oval(c,lit,0,0,6,21);
      for(let j=-17;j<19;j+=6)line(c,'#92245582',1,-Math.sqrt(400-j*j),j,Math.sqrt(400-j*j),j);
    }else{
      poly(c,dark,-w,-19,w,-19,w-3,22,-w+3,22);
      poly(c,mid,-w+2,-17,w-2,-17,w-5,19,-w+5,19);
      poly(c,lamp,-w+4,-16,w-4,-16,w-6,17,-w+6,17);
      oval(c,lit,-2,-1,4,15);
      for(let j=-9;j<=12;j+=12)line(c,dark,1.4,-w+2,j,w-2,j);
      line(c,dark,1.6,1,-18,1,20);
      poly(c,dark,-w-6,-16,0,-32,w+6,-16);
      line(c,edge,1.5,1,-31,w+6,-16,-w-6,-16);
    }
    for(const a of [-1,1]){
      bar(c,dark,-w+3,a*(end-7)-2,w*2-6,6);bar(c,edge,-w+3,a*(end-7)+2,w*2-6,1.5);
    }
    if(id!==0){
      line(c,mid,1.5,0,end-2,0,39);oval(c,lit,0,34,2,2);
      poly(c,id===1?'#da2160':'#a93825',0,37,-4,52,1,47,3,55,5,51);
    }else poly(c,dark,-6,23,6,23,0,34);
  }
  // Contornos de primeiro plano em recortes pequenos. Permanecem fora
  // do centro e usam uma profundidade independente do piso e da montanha.
  function corners(c,p,id){
    const {dark,mid,edge,lit}=p;
    if(id===0){
      // Viga treliçada do cais, cobre rebitado e cabos do guindaste.
      for(const [w,tone,off] of [[5,dark,0],[1,edge,-2]]){
        c.strokeStyle=tone;c.lineWidth=w;c.beginPath();c.moveTo(0,102+off);
        c.quadraticCurveTo(138,229+off,259,0);c.stroke();
        c.beginPath();c.moveTo(0,114+off);c.quadraticCurveTo(131,277+off,283,0);c.stroke();
      }
      for(let i=0;i<4;i++){
        const y=i*74+23;
        line(c,dark,8,3,y,95,y+70,5,y+144);
        line(c,mid,1.7,3,y-5,90,y+70,5,y+138);
      }
      for(const x of [5,84]){
        bar(c,dark,x,0,17,315);bar(c,mid,x+10,0,5,313);bar(c,edge,x+16,0,1.5,310);
        for(let j=0;j<5;j++){
          bar(c,dark,x-5,j*72+15,27,20);bar(c,mid,x-5,j*72+15,25,1.5);
          oval(c,edge,x+12,j*72+26,1.7,2);
        }
      }
      poly(c,dark,0,268,91,297,119,309,109,325,0,326);
      line(c,edge,2,12,271,91,299,116,309);
      bar(c,dark,83,106,103,8);bar(c,edge,90,107,98,1);
      line(c,dark,5,94,158,157,111);
    }else if(id===1){
      // Tronco cortado à mão e três massas de pétalas em tons de cerejeira.
      poly(c,dark,0,0,38,0,95,102,178,115,256,57,218,119,169,142,94,132,80,174,27,221,0,320);
      line(c,mid,6,20,0,73,99,151,129,218,115);
      for(let i=0;i<17;i++){
        const x=rand(i)*259+6,y=95+90*rand(i+18)-x*.23;
        line(c,dark,4,80,82,x-16,y-21,x,y);
        for(let j=0;j<26;j++){
          const a=14*i+j,s=rand(a),px=x+(rand(a*5)-.5)*65,py=y+(rand(a*7)-.5)*52;
          const color=s<.4?'#452b63':s<.69?'#9c427d':s<.86?'#db5ca1':'#ffadd8';
          oval(c,color,px,py,6+rand(a*13)*9,3+rand(a*17)*4,s*4);
          if(j%5===0)oval(c,lit,px-2,py-2,1.4,1.5);
        }
      }
      line(c,dark,5,96,111,195,120,236,102);
    }else if(id===2){
      // Estandarte de Roma bordado, com barra de tecido irregular.
      poly(c,dark,0,0,214,0,154,95,133,205,123,201,119,237,109,226,57,302,0,271);
      poly(c,'#a52335',0,0,200,0,146,97,137,151,117,218,108,208,56,290,0,250);
      poly(c,'#dc4237',88,0,145,0,97,116,81,230,55,273,63,146);
      poly(c,'#680d2d',99,129,142,31,116,142,91,221);
      for(let i=0;i<2;i++)line(c,edge,2+i,199-7*i,0,141-5*i,102,119-5*i,207,108-6*i,201,56,282-7*i,9,250-7*i);
      c.translate(78,167);c.rotate(.24);
      for(const d of [-1,1])for(let j=0;j<7;j++){
        const a=j*.36-.94;oval(c,edge,22*cos(a)*d,30*sin(a),3.8,8,d*(a-.45));
      }
      poly(c,lit,0,-24,3,-3,13,0,4,4,0,27,-4,4,-13,0,-3,-3);
    }else{
      // Beiral com neve, vigas sobrepostas e gelo pontudo.
      poly(c,dark,0,0,293,0,237,120,224,139,45,171,0,227);
      for(let x=8;x<228;x+=28){
        const y=163-x*.207;
        bar(c,'#992f2a',x,y-44,16,51);
        bar(c,edge,x,y+4,17,2);
      }
      poly(c,mid,0,107,212,92,283,47,249,91,222,112,0,140);
      line(c,edge,3,0,140,222,112,246,95);
      line(c,'#91b1df',14,0,106,220,93,262,71);
      line(c,'#e8ffff',6,0,99,218,86,261,66);
      for(let i=0;i<16;i++){
        const x=rand(i+9)*221,y=108-.094*x,h=8+rand(i+19)*43;
        poly(c,'#80b5edab',x,y,x+6,y,x+2,y+h);
        line(c,'#dafeffaf',1.3,x+4,y,x+2,y+h-1);
      }
      line(c,dark,7,32,135,72,221,142,132);
      line(c,'#9e322c',3,32,136,72,217,142,134);
    }
  }
  function badge(c,p,id){
    const {dark,mid,edge,lit}=p;c.translate(99,52);
    if(id===0){
      for(let i=0;i<16;i++){
        c.rotate(PI/8);bar(c,dark,-4,27,8,10);bar(c,edge,-3,32,6,2);
      }
      oval(c,dark,0,0,33,33);ring(c,edge,3,0,0,29);ring(c,lit,1,0,0,23);
      for(let i=0;i<8;i++){
        c.rotate(PI/4);const r=i%2?28:15;
        poly(c,mid,0,0,7,6,0,r);poly(c,edge,0,0,-6,6,0,r);
      }
      oval(c,lit,0,0,10,10);oval(c,'#f77732',0,0,6,6);
    }else if(id===1){
      for(let i=-3;i<=3;i++){
        c.save();c.translate(0,18);c.rotate(i*.43);
        const span=65-abs(i)*5;
        poly(c,dark,-16,-27,-14,-40,0,-span,14,-40,16,-27,0,4);
        poly(c,'#d64c99',-13,-27,-11,-39,0,-span+5,11,-39,13,-27,0,-3);
        poly(c,edge,0,-span+4,13,-29,0,-3);
        line(c,lit,1.7,-11,-33,0,-span+6,10,-33);
        c.restore();
      }
      poly(c,dark,-27,-5,0,-35,27,-5,0,27);
      poly(c,'#50feff',-10,-5,0,-23,10,-5,0,14);line(c,'#ffffff',2,0,-19,0,4);
    }else if(id===2){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        for(let i=0;i<5;i++){
          const y=i*9-25,w=83-i*10;
          poly(c,dark,0,y+3,w,y-11,w-14,y+6,11,y+17);
          poly(c,i%2?mid:edge,14,y+5,w-4,y-9,w-15,y+4,12,y+14);
          line(c,lit,1.5,14,y+5,w-5,y-8);
        }
        c.restore();
      }
      oval(c,dark,0,0,30,31);ring(c,edge,2,0,0,27);
      for(const d of [-1,1])for(let j=0;j<7;j++){
        const a=j*.34-.92;oval(c,edge,19*cos(a)*d,19*sin(a),2.8,5,d*(a-.5));
      }
      poly(c,lit,0,-18,4,-4,12,0,4,4,0,19,-4,4,-12,0,-4,-4);
    }else{
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        bar(c,dark,31,-27,14,54);bar(c,'#ce4236',33,-29,8,55);bar(c,edge,34,-16,1.6,40);
        bar(c,dark,0,-18,53,6);
        poly(c,dark,0,-35,44,-35,73,-43,61,-25,0,-24);
        line(c,edge,2,0,-24,60,-25,70,-36);
        line(c,'#c9e1ff',6,0,-36,43,-36,70,-42);
        line(c,'#e58151',2.8,34,-11,8,-3);
        for(let i=0;i<3;i++){
          const x=7+i*9;poly(c,'#effbff',x,-x*.3,x+5,-x*.3-2,x+2,14-x*.3,x-2,11-x*.3);
        }
        c.restore();
      }
      line(c,dark,2,0,-19,0,-3);oval(c,'#d04c34',0,5,9,13);oval(c,lit,0,5,5,10);
    }
  }
  function prepare(id){
    if(!scenes[id]||wheel.has(id))return;
    const p=scenes[id];
    const set={
      edge:bitmap(310,335,c=>corners(c,p,id)),
      lamp:id===2?null:bitmap(90,108,c=>lantern(c,p,id)),
      badge:bitmap(198,94,c=>badge(c,p,id),2)
    };
    wheel.set(id,set);
    // Os halos são preparados durante a seleção de arena, fora do combate.
    lightMap(p.lamp);lightMap(p.mote);
  }
  function crest(c,env,p,age,amp,time,flash){
    const id=env.id,ink=scenes[id];prepare(id);
    const img=wheel.get(id).badge;
    bar(c,ink.dark,-37,-15,74,15);
    bar(c,ink.mid,-34,-13,68,10);
    bar(c,ink.edge,-36,-15,72,2);bar(c,ink.lit,-36,-2,72,1);
    if(age<0){
      c.drawImage(img,-99,-90,198,94);
      const pulse=.79+.09*sin(time*2)+env.heat*.12;
      beam(c,ink.lamp,0,-38,71,65,pulse*(.22+.18*amp*flash));
      if(p.hp<p.life){
        line(c,ink.dark,4,-5,-72,6,-53,-3,-43,7,-32,3,-12);
        line(c,ink.lit,1,-4,-72,7,-53,-2,-43,8,-32,4,-12);
      }
      return;
    }
    // Os quatro segmentos se desprendem individualmente e assentam
    // no parapeito, mantendo os detritos até o fim da rodada.
    for(let i=0;i<4;i++){
      const d=i<2?-1:1,x=(i-1.5)*49.5,s=i===0||i===3?.31:.66;
      const t=min(20,max(0,age-i*.7)),u=1-(1-t/20)**2;
      const bounce=age>16&&age<27?sin((age-16)/11*PI)*8:0;
      c.save();c.translate(x+u*42*d,-43+u*20+(.5*t*t-7.7*t)*.42-bounce);
      c.rotate(d*(p.dir===d?1.5:1.9)*u);c.scale(1-(1-s)*u,1-.26*u);
      c.drawImage(img,i*img.width/4,0,img.width/4,img.height,-24.75,-47,49.5,94);
      c.restore();
    }
  }

  // Impulso curto, na direção do golpe. Não reinicia a mesma curva em
  // contatos sucessivos. Eventos leves e defesa comum não entram aqui.
  const decisive=new Set(['guardBreak','groundBounce','wallBounce','ko']);
  function impact(env,e,heavy,strong){
    if(!heavy||e.move==='sol'||e.type==='clash'||env.reduzido())return;
    const force=strong?1:decisive.has(e.type)?.92:e.damage>=100?.82:.58;
    if(env.jolt&&env.clock-env.jolt.born<5&&force<=env.jolt.force)return;
    const vertical=e.type==='groundBounce'||e.move==='launcher'||e.move==='anti'||e.move==='fallFinish';
    env.jolt={born:env.clock,force,dir:e.dir||1,vertical};
  }
  function camera(arena,base){
    const env=arena.ambiente,hit=env?.jolt;
    if(!hit||!arena.motion||arena.cinema===false||env.reduzido())return base;
    const dt=env.clock-hit.born;
    if(dt<0||dt>=9)return base;
    // Em uma câmara ampliada, o mesmo tremor em unidades de mundo
    // teria força excessiva. A amplitude aqui é em pixels da arena.
    const s=hit.force*arena.motion*(1-dt/9)**2;
    const dx=s*(hit.vertical?.84:3.4)*cos(1.69*dt)*hit.dir;
    const dy=s*(hit.vertical?3.8:1.55)*cos(1.84*dt+.4);
    return {...base,x:base.x-dx/base.z,y:base.y+dy};
  }
  function planes(c,arena,cam,emitters,fx,flash,time,contrast){
    const env=arena.ambiente,id=arena.stage,p=scenes[id];
    if(!env||!p||!fx)return;
    prepare(id);
    const items=wheel.get(id),calm=env.reduzido(),t=calm?0:time;
    const k=sqrt(cam.z),drift=clamp((1000-cam.x)*.41,-148,148);
    const light=fx*flash*(contrast?.45:1);
    c.save();
    // O primeiro plano acompanha a câmera mais depressa que o horizonte.
    for(let side=0;side<2;side++){
      const sign=side?-1:1;
      const scale=(side?.85:1)*(.83+.12*k);
      const offset=clamp(-74-(k-1)*95+sign*drift,-252,-3);
      const ceiling=-14+(cam.y-722)*.21-(side?29:0);
      c.save();c.translate((side?1600:0)+sign*offset,ceiling);
      c.scale(sign*scale,scale);
      c.globalAlpha=(contrast?.46:.84)*fx;
      c.drawImage(items.edge,0,0,310,335);
      if(items.lamp){
        const x=id===3?184:id===1?191:169,y=id===3?154:id===1?114:109;
        const sway=(sin(t*1.65+side*1.9)*.041+env.heat*.19*sign*(env.direction||1))*(calm?0:1)*arena.motion;
        c.translate(x,y);c.rotate(sway);
        line(c,p.dark,2,0,-2,0,46);
        c.drawImage(items.lamp,-45,22,90,108);
        beam(c,p.lamp,0,70,58,61,light*(.55+.045*sin(3.5*t+side)));
      }
      c.restore();
    }
    const floorY=cam.y,top=floorY-59*k;
    c.globalCompositeOperation='lighter';
    c.globalAlpha=light;
    // Refletor raso no material do piso. O brilho muda de perspectiva
    // conforme a câmera passa pelo ponto de fuga das tábuas.
    const lens=800+(1000-cam.x)*.18+(id===3?-310:id===1?226:0);
    beam(c,p.mote,lens,top+5,446,117,.13);
    const reach=contrast?.38:1;
    if(!calm)for(let n=0;n<2;n++){
      const anchor=800+(1000-cam.x)*.78+(n?534:-534);
      beam(c,p.lamp,anchor,top,176,58,(.12+.023*sin(1.2*t+n))*reach);
    }
    // As duas primeiras fontes visíveis ganham um reflexo no chão.
    let count=0;
    for(const src of emitters){
      if(!src||!src.col||src.power<.12)continue;
      const x=800+(src.x-cam.x)*cam.z;
      if(abs(x-800)>1120)continue;
      const energy=clamp(src.power)*clamp(1-src.y/550);
      if(energy<.08)continue;
      const w=min(1.6,k);
      beam(c,src.col,x,top-14,173*w,64*w,.24*energy);
      beam(c,src.col,x,top+22,93*w,68*w,.19*energy);
      c.globalAlpha=light*energy*.23;
      c.fillStyle=src.col;c.beginPath();
      for(let j=0;j<9;j++){
        const v=(j+1)/10,y=floorY+(145*v-8)*k;
        const width=(9+(1-v)*42)*w;
        const ref=x+(x-800)*v*.157+27*sin(j*9.5+t*1.4);
        c.rect(ref-width,y,width*2,1.4+.9*sin(1.618*j));
      }
      c.fill();c.globalAlpha=light;
      if(++count===2)break;
    }
    // O respingo no jardim e os estilhaços da neve recebem a luz
    // do impacto mesmo depois de a fonte deixar o palco.
    if(!calm)for(const burst of env.blasts){
      if(burst.force<.5||burst.age>18)continue;
      const u=burst.age/19,x=800+(burst.x-cam.x)*cam.z;
      if(abs(x-800)>1100)continue;
      const half=(27+355*(1-(1-u)**3))*burst.force*k;
      c.globalAlpha=light*burst.force*(1-u);
      if(id===1||id===3){
        c.strokeStyle=p.mote;c.lineWidth=1.7;c.beginPath();
        c.ellipse(x,floorY+1,half,half*.135,0,.24,2.56);
        c.stroke();
      }
      beam(c,burst.color,x-half,floorY+4,67,13,.58);
      beam(c,burst.color,x+half,floorY+4,67,13,.58);
    }
    c.restore();
  }
  // Reaproveita a máscara reduzida da pose e a deita no plano de luta.
  // Pixels abaixo dos pés não participam da extrusão. Nenhuma leitura da GPU.
  const masks=new WeakMap();
  function cast(c,arena,layer,f,body,light,power,fx){
    const high=clamp(f.y/380);
    if(high>=1)return;
    let shadow=masks.get(layer);
    if(!shadow){
      const img=document.createElement('canvas');img.width=216;img.height=128;
      shadow=img.getContext('2d');masks.set(layer,shadow);
    }
    shadow.globalCompositeOperation='copy';
    shadow.drawImage(body,0,0,body.width,355*body.width/600,0,0,216,128);
    shadow.globalCompositeOperation='source-in';
    shadow.fillStyle='#070b23';shadow.fillRect(0,0,216,128);
    const key=arena.stage%2?-.42:.42;
    const offset=light?clamp((f.x-light.x)*.0064,-.95,.95):key;
    const shift=key+(offset-key)*power;
    const dy=.16+abs(shift)*.083;
    c.save();
    c.globalAlpha=fx*(.35+power*.13)*(1-high);
    c.transform(f.dir,0,-shift,-dy,f.x+f.y*shift,2+f.y*dy);
    c.drawImage(shadow.canvas,-300,-355,600,355);
    c.restore();
  }
  function reflect(c,arena,actors,layers,fx,rim,flash){
    const p=scenes[arena.stage],env=arena.ambiente;
    if(!fx||!p||!env)return;
    for(let i=0;i<2;i++){
      const f=actors[i],layer=layers[i],l=rim[i];
      if(!layer?.active||!layer.body||f.state==='exit')continue;
      const body=layer.body.canvas;
      cast(c,arena,layer,f,body,l,env.reduzido()?0:clamp(l?.power||0)*flash,fx);
    }
  }
  V.EclipseArena={prepare,impact,camera,planes,reflect,crest};
})();
