/* Véspera — modelos de luta. Malhas trianguladas, iluminação em faixas e
   contornos de profundidade em software, inclusive sem aceleração gráfica.
   A simulação fornece o esqueleto, a renderização não altera o combate. */
(() => {
  'use strict';
  const V=globalThis.V;
  const {sin,cos,PI,floor,ceil,abs,min,max,sqrt,atan2}=Math;
  const clamp=(a,l=0,h=1)=>max(l,min(h,a));
  const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const unit=a=>mul(a,1/(sqrt(a[0]**2+a[1]**2+a[2]**2)||1));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  function frame(o,yaw=0,roll=0) {
    const u=sin(yaw),v=cos(yaw),s=sin(roll),c=cos(roll);
    return {o,x:[v*c,v*s,-u],y:[-s,c,0],z:[u*c,u*s,v]};
  }
  function point(f,x,y,z) {
    return [f.o[0]+f.x[0]*x+f.y[0]*y+f.z[0]*z,
            f.o[1]+f.x[1]*x+f.y[1]*y+f.z[1]*z,
            f.o[2]+f.x[2]*x+f.y[2]*y+f.z[2]*z];
  }
  function at(f,x,y,z) {return {o:point(f,x,y,z),x:f.x,y:f.y,z:f.z};}
  function scale(f,x,y=x,z=x) {return {o:f.o,x:mul(f.x,x),y:mul(f.y,y),z:mul(f.z,z)};}
  function axis(a,b,ref=[0,0,1]) {
    const y=unit(minus(b,a));
    let x=cross(y,ref);
    if(abs(x[0])+abs(x[1])+abs(x[2])<.01) x=cross(y,[1,0,0]);
    x=unit(x);
    return {o:a,x,y,z:cross(x,y)};
  }
  function between(a,b,length=1,width=1) {
    const f=axis(a,b);
    return {o:a,x:mul(f.x,width),y:mul(minus(b,a),1/length),z:mul(f.z,width)};
  }

  // O plano da luta é a referência da projeção ortográfica. O eixo Z
  // tridimensional serve à rotação das juntas, normais e oclusão.
  const S=1.6, W=660, H=550, X=356, Y=472;
  const depth=new Float32Array(W*H), colors=new Uint32Array(W*H);
  const left=new Int16Array(H),right=new Int16Array(H);
  let top,bottom,buffer,ctx,img,pixels,dx,dy,cs,sn;
  function begin(x,y,angle) {
    depth.fill(-512);left.fill(W);right.fill(0);
    top=H;bottom=0;
    cs=cos(angle)*S; sn=sin(angle)*S;
    dx=X+(S-cs)*x+sn*y;
    dy=Y+(S-cs)*y-sn*x;
  }
  function project(p) {
    return [dx+cs*p[0]-sn*p[1],dy+sn*p[0]+cs*p[1],p[2]];
  }
  function raster(a,b,c,color) {
    if(a[1]>b[1]){const temp=a;a=b;b=temp;}
    if(a[1]>c[1]){const temp=a;a=c;c=temp;}
    if(b[1]>c[1]){const temp=b;b=c;c=temp;}
    const ax=a[0],ay=a[1],az=a[2], bx=b[0]-ax,by=b[1]-ay,bz=b[2]-az;
    const cx=c[0]-ax,cy=c[1]-ay,cz=c[2]-az;
    const area=bx*cy-by*cx;
    if(abs(area)<.01) return;
    const lo=max(5,ceil(ay)),hi=min(H-5,ceil(c[1]));
    if(hi<=lo) return;
    const dzx=(bz*cy-by*cz)/area,dzy=(bx*cz-bz*cx)/area;
    const ac=cx/cy,ab=bx/(by||1),bc=(cx-bx)/(cy-by||1);
    if(lo<top) top=lo;
    if(hi>bottom) bottom=hi;
    for(let y=lo;y<hi;y++) {
      const u=ax+ac*(y-ay);
      const v=y<b[1] ? ax+ab*(y-ay) : b[0]+bc*(y-b[1]);
      const start=max(5,ceil(min(u,v))),end=min(W-5,ceil(max(u,v)));
      if(start>=end) continue;
      if(start<left[y]) left[y]=start;
      if(end>right[y]) right[y]=end;
      let z=az+(start-ax)*dzx+(y-ay)*dzy;
      for(let q=y*W+start, stop=y*W+end;q<stop;q++,z+=dzx) {
        if(z>=depth[q]) {depth[q]=z;colors[q]=color;}
      }
    }
  }
  const RGB=(r,g,b)=>(255<<24)|(clamp(b,0,255)<<16)|(clamp(g,0,255)<<8)|(clamp(r,0,255)|0);
  const accent=0x1000000, metal=0x2000000;
  const ink=0x131326,black=0x231f36,blue=0x323453,steel=0x626c98;
  const porcelain=0xe9edff,white=0xfff9ed,gold=0xffc250|metal;
  const lit=color=>color|accent;
  const shadeCache=new Map();
  function shades(color) {
    let swatch=shadeCache.get(color);
    if(swatch)return swatch;
    const r=(color>>16)&255,g=(color>>8)&255,b=color&255;
    const t=(color&metal) ? 1 : .4;
    const full=RGB(r,g,b);
    swatch=color&accent ? Array(8).fill(full) : [
      RGB(r*.37+9,g*.32+6,b*.52+17),
      RGB(r*.52+10,g*.46+6,b*.67+13),
      RGB(r*.74+3,g*.69,b*.86+9),
      full,
      RGB(r*1.08+13,g*1.1+10,b*1.07+7),
      RGB(r*(1-t*.53)+143*t,g*(1-t*.53)+136*t,b*(1-t*.53)+119*t),
      RGB(r*.66+75,g*.76+89,b*.91+104),
      RGB(r*.7+114,g*.73+94,b*.68+73)
    ];
    shadeCache.set(color,swatch);
    return swatch;
  }
  function light(a,b,c,pal) {
    const ux=(b[0]-a[0])/S,uy=(b[1]-a[1])/S,uz=b[2]-a[2];
    const vx=(c[0]-a[0])/S,vy=(c[1]-a[1])/S,vz=c[2]-a[2];
    const x=uy*vz-uz*vy, y=uz*vx-ux*vz, z=ux*vy-uy*vx;
    const s=(z<0?-1:1)/(sqrt(x*x+y*y+z*z)||1);
    const dot=(.47*x-.74*y+.42*z)*s;
    if(z*s<.24 && y*s<.35) return pal[x*s<0?6:7];
    return pal[dot<-.23?0:dot<.04?1:dot<.34?2:dot<.73?3:dot<.94?4:5];
  }
  function finish(out) {
    let xmin=W,xmax=0;
    const edge=RGB(10,11,31),r=3,step=W*r;
    if(bottom<=top) return;
    const lo=top-r,hi=bottom+r;
    pixels.fill(0,(lo-2)*W,(hi+2)*W);
    for(let y=lo;y<hi;y++) {
      const x0=min(left[y-r]??W,left[y],left[y+r]??W)-r;
      const x1=max(right[y-r]??0,right[y],right[y+r]??0)+r;
      xmin=min(xmin,x0);xmax=max(xmax,x1);
      for(let q=y*W+x0, e=y*W+x1;q<e;q++) {
        const d=depth[q];
        if(d===-512) {
          if(depth[q-r]>-512 || depth[q+r]>-512 || depth[q-step]>-512 ||
            depth[q+step]>-512) pixels[q]=edge;
        } else {
          // Conservar os traços pequenos, marcando apenas as descontinuidades de profundidade.
          const cut=d+13;
          pixels[q]=(depth[q-2]>cut || depth[q+2]>cut || depth[q-2*W]>cut || depth[q+2*W]>cut) ? edge : colors[q];
        }
      }
    }
    if(xmin>=xmax)return;
    const w=xmax-xmin,h=hi-lo;
    ctx.putImageData(img,0,0,xmin-2,lo-2,w+4,h+4);
    const bounds=[xmin,lo,w,h,(xmin-X)/S,(lo-Y)/S,w/S,h/S];
    out.drawImage(buffer,...bounds);
    return bounds;
  }

  // Corpos de revolução por segmentos. Cada linha contém altura, raios,
  // material, deslocamentos laterais e frontais opcionais.
  const rings=new Map();
  function segments(n) {
    let loop=rings.get(n);
    if(!loop) {
      loop=Array.from({length:n},(_,i)=>[sin(i*PI*2/n),cos(i*PI*2/n)]);
      rings.set(n,loop);
    }
    return loop;
  }
  // As duas seções adjacentes são suficientes para triangular cada faixa.
  // A área de trabalho é reutilizada entre as peças e os personagens.
  const ringA=Array.from({length:16},()=>[.1,.1,.1]);
  const ringB=Array.from({length:16},()=>[.1,.1,.1]);
  function surface(f,rows,n=9) {
    const loop=segments(n);
    const xx=f.x[0]*cs-f.x[1]*sn, xy=f.x[0]*sn+f.x[1]*cs, xz=f.x[2];
    const zx=f.z[0]*cs-f.z[1]*sn, zy=f.z[0]*sn+f.z[1]*cs, zz=f.z[2];
    let prev=ringA,ring=ringB;
    for(let j=0;j<rows.length;j++) {
      const row=rows[j], rx=row[1],rz=row[2],cx=row[4]||0,cz=row[5]||0;
      const pal=shades(row[3]),o=project(point(f,cx,row[0],cz));
      for(let i=0;i<n;i++) {
        const u=rx*loop[i][0],v=rz*loop[i][1],pt=ring[i];
        pt[0]=o[0]+xx*u+zx*v;
        pt[1]=o[1]+xy*u+zy*v;
        pt[2]=o[2]+xz*u+zz*v;
      }
      if(j) {
        for(let i=0;i<n;i++) {
          const k=i===n-1?0:i+1;
          const a=prev[i],b=prev[k],c=ring[k],d=ring[i];
          const orient=(c[0]-a[0])*(d[1]-b[1])-(d[0]-b[0])*(c[1]-a[1]);
          if(orient<=0)continue;
          const shade=light(a,b,d,pal);
          raster(a,b,c,shade);
          raster(c,d,a,shade);
        }
      }
      if(((j===0&&f.y[2]<0)||(j===rows.length-1&&f.y[2]>0))&&rx*rz>.3) {
        const color=light(ring[0],ring[1],ring[2],pal);
        for(let i=2;i<n;i++)raster(ring[0],ring[i-1],ring[i],color);
      }
      const old=prev;
      prev=ring;
      ring=old;
    }
  }
  function facet(f,color,...pts) {
    const a=project(point(f,...pts[0]));
    let b=project(point(f,...pts[1]));
    const pal=shades(color);
    for(let i=2;i<pts.length;i++) {
      const d=project(point(f,...pts[i]));
      raster(a,b,d,light(a,b,d,pal));b=d;
    }
  }
  function orb(f,x,y,z,w,h,d,color,n=7) {
    if(w<=5) {
      surface(at(f,x,y,z),[[-h,.35*w,.35*d,color],[0,w,d,color],[h,.35*w,.35*d,color]],min(6,n));
      return;
    }
    surface(at(f,x,y,z),[[-h,.22*w,.22*d,color],[-.65*h,.83*w,.83*d,color],
      [0,w,d,color],[.7*h,.77*w,.77*d,color],[h,.21*w,.21*d,color]],n);
  }
  function spike(f,start,tip,r,color,d=r*.68,n=5) {
    const m=between(point(f,...start),point(f,...tip));
    surface(m,[[0,r,d,color],[.48,r*.71,d*.73,color],[1,.05,.05,color]],n);
  }
  function gem(f,x,y,z,w,h,d,color,shine=white) {
    const o=[x,y,z+d], a=[x,y-h,z], b=[x-w,y,z], c=[x,y+h,z], e=[x+w,y,z];
    facet(f,color,o,a,b);
    facet(f,lit(shine),o,a,e);
    facet(f,color,o,c,e);
    facet(f,color,o,b,c);
  }
  // Pelos materiais, a mesma geometria pode receber uma libré alternativa.
  const base=[
    [0xf2a15f,0x202038,0xff3729,0x991431,0xffca57,0xffb31d],
    [0xb9745d,0xddeaff,0x32dcff,0x1656a4,0xc5ffff,0x51eeff],
    [0x97503a,0x221a35,0xffb438|metal,0xa44b20|metal,0xffed93,0xffc747],
    [0xffbf91,0x77fbbc,0x3af6a4,0x118376,0xeaff57,0xffcd30],
    [0xf7b899,0xc699ff,0xab5aff,0x542a93,0xffd5ed,0xd993ff],
    [0xda8657,0x38213f,0xff3286,0xa11867,0xffedfd,0xff58ba]
  ];
  const mirror=[
    [0x48d9ff,0x184cae],[0xff5e79,0xa92163],[0x74ebf9|metal,0x2d6a95|metal],
    [0xff882c,0xac3728],[0x58ffaf,0x166666],[0x5ba0ff,0x3a36b8]
  ];
  const cast=base.map((p,id)=>[false,true].map(alt=>{
    const [skin,hair,primary,dark,light,eye]=p;
    return {id,skin,hair,a:alt?mirror[id][0]:primary,b:alt?mirror[id][1]:dark,
      glow:lit(light),eye:lit(eye),wide:id===2,female:id===1||id===3||id===5};
  }));

  function face(m,p,hurt,yell,beat) {
    const {id,skin,hair,a,b,eye}=p;
    surface(m,[
      [-20,7,8,skin],[-12,16,15,skin],[-4,17.8,17.3,skin],
      [3,17.6,16.7,skin,0,.4],[9,15.1,14,skin,0,2.9],
      [15,11,10.6,skin,0,5],[20,5,5.9,skin,0,8.2],[21.5,1,1.6,skin,0,11]
    ],14);
    // Planos do nariz e da boca.
    facet(m,skin,[0,-4,17],[-3,6,16.8],[0,6,20.8],[2,5,17]);
    facet(m,0x9c4943,[-3,6,16.8],[0,6,20.8],[1,7,16.9]);
    const mask=id===4;
    if(mask) {
      surface(m,[[2,18,18.8,ink],[6,17.4,17.9,black,0,2.9],
        [13,15,14,ink,0,5],[21,8.8,8,black,0,9.8],[24,4,4,ink,0,11]],12);
      facet(m,lit(steel),[-14,3,11.9],[-5,9,21],[-2,18,19],[-8,11,17.8]);
      facet(m,lit(a),[-14,5,13],[-8,15,17.4],[-12,14,14.2]);
    } else if(id===2) {
      surface(m,[[6,17,17,black,0,1],[10,17.3,17.5,hair,0,2],[18,15,14,hair,0,5],
        [24,12,9,ink,0,8],[29,4,6,black,0,11]],11);
      for(let i=-2;i<=2;i++)spike(m,[i*5,17,15-abs(i)*1.4],[i*4,31-abs(i)*2.5,19-abs(i)],4,hair);
    }
    if(!mask) {
      const z=id===2?21.5:17.5;
      const gap=yell?6:id===3?3.5:1.2;
      const up=id===3||id===5?-1.3:1.1;
      facet(m,lit(ink),[-7,11+up,z-1],[0,10,z],[5,11+up,z-1],[1,11+gap,z],[-5,11+gap*.56,z-.8]);
      if(yell||id===3||id===2)facet(m,lit(white),[-6,11+up,z-.55],[0,10.5,z+.3],[4,10+up,z],[1,12.5,z+.35],[-5,12+up,z]);
      if(id===0||id===2) {
        facet(m,lit(0x922f35),[-15,4,11],[-10,7,15],[-5,12,16],[-10,8.5,14.9]);
        facet(m,lit(0x922f35),[-11,5,14],[-10,7,15],[-13,9,12]);
      }
    }
    for (const s of [-1,1]) {
      orb(m,s*17,4,.4,3.3,6.5,4.8,skin,7);
      orb(m,s*19,4,1.3,1.7,3.5,3.1,0xb96561,6);
      if(id===1||id===3||id===5) {
        orb(m,s*18,9,2,2.1,2.2,2,gold);
        if(id===1)gem(m,s*19,15,2,3.8,7,4.5,a,white);
      }
      // Cílios e íris são malhas presas à superfície do rosto.
      if(s>0 && -m.x[2]>.67) continue;
      const o=scale(m,s,1,1);
      const curve=(x,y,t=0)=>[x,y,18.05*sqrt(max(.03,1-(x/17.95)**2))+t];
      if(id===5) {
        facet(o,lit(0x65173c),curve(0,-4,1.5),curve(17,-10,3),curve(17,3,3),curve(5,7,4),curve(0,4,4));
        facet(o,lit(a),curve(0,-3,2.1),curve(17,-8,4),curve(16,2.1,4),curve(5,6,5),curve(0,4,5));
        facet(o,lit(white),curve(2,0,4),curve(12,-4,7),curve(9,.3,8),curve(6,2.2,7));
        continue;
      }
      const tip=curve(2.5,.2,.9),corner=curve(14.2,-3.7,1.5);
      if(!hurt) {
        facet(o,lit(ink),tip,corner,curve(12,4.1,1.5),curve(5,4.8,1.1));
        facet(o,lit(white),curve(3,.9,1.35),curve(13.6,-2.9,1.8),curve(11.8,3.7,1.95),curve(5,3.85,1.5));
        const iris=at(o,6.65,1.1,18.1);
        orb(iris,0,0,0,3.4,3.25,1,lit(ink),9);
        orb(iris,0,.25,.7,2.65,2.8,1,eye,8);
        orb(iris,0,-.37,1.5,1.6,2.3,.5,lit(ink),7);
        orb(iris,.7,-.65,2.1,.76,.81,.5,lit(white),5);
        facet(o,lit(ink),curve(1.5,-1,2.7),curve(15.2,-5,2.5),curve(12,-1.3,3),curve(2,.7,2.65));
      } else facet(o,lit(ink),curve(2,1,1),curve(12,-.8,2),curve(14,1.7,2),curve(5,2.2,2));
      const col=id===1||id===4?0x362751:ink;
      facet(o,lit(col),curve(1,-2.3,1),curve(10,-8,1),curve(15,-8.7,.5),curve(11,-6,2),curve(3,-1.6,1.5));
    }
  }
  function coiffure(m,p,beat,wind) {
    const {id,hair,a,b,glow}=p;
    const swing=sin(beat)*2+wind*3;
    if(id===2) {
      surface(m,[[-28,4,8,hair],[-23,9,17,hair],[-18,12,19,hair],[-11,14,16,hair,0,-2]],10);
      for(let i=0;i<6;i++) {
        spike(m,[0,-19,14-i*5],[-1,-33+i*.83,9-i*6],7,hair,5);
      }
      for(const s of [-1,1]) {
        const f=scale(m,s,1,1);
        facet(f,lit(0x663344),[16,-5,8],[16,-6,8],[14,-10,-7]);
        facet(f,lit(0x653933),[16,-2,12],[17,-1,7],[17,-2,-5]);
      }
      return;
    }
    surface(m,[[-25,7,8,hair,0,-3],[-20,17,15,hair,0,-4],[-12,21,20,hair,0,-3],
      [-5,20,17,hair,0,-4],[5,16,11,hair,0,-9],[14,13,6,hair,0,-10]],11);
    if(id===0 || id===3) {
      // Mechas divergentes com raiz comum, pontas em movimento.
      const short=id===3;
      for(let i=0;i<10;i++) {
        const t=i*PI/5;
        spike(m,[14*sin(t),-14,13*cos(t)-5],
          [sin(t)*(short?28:31),-23+6*sin(i*5.2)+swing*.36,cos(t)*(short?22:26)-(short?11:14)],8,hair,5);
      }
      for(let i=0;i<7;i++) {
        const t=i*PI/6+PI/2;
        spike(m,[16*sin(t),-2,16*cos(t)],
          [sin(t)*27,short?11+6*cos(i*4):-3+4*sin(i*4),cos(t)*32-7-swing],8,hair,5);
      }
      spike(m,[1,-20,-1],[-2,-35,short?-2:-13],12,hair,8);
      if(short) {
        spike(m,[-4,-19,13],[-7,-4,19],7,hair,6);
        spike(m,[-14,-17,10],[-19,8,9],6,hair,5);
        spike(m,[13,-14,10],[17,6,9],8,hair,5);
        for(const i of [-1,1])spike(m,[i*15,0,-6],[i*20,18,-19],7,hair);
        facet(m,glow,[-18,-15,11],[-19,-14,8],[-19,-10,10],[-17,-12,14]);
      } else {
        spike(m,[-3,-16,16],[-6,-3,18],8,hair,6);
        spike(m,[-13,-12,12],[-13,0,14],6,hair);
        spike(m,[-17,-11,5],[-19,4,2],6,hair);
        spike(m,[10,-19,14],[4,-3,19],6,hair);
        spike(m,[-8,-24,8],[-6,-18,24],7,a,6);
        spike(m,[-6,-18,21],[-1,0,22],6,a,4.4);
        spike(m,[-10,-21,12],[-16,-8,17],5,a,4);
        spike(m,[-12,-21,14],[-7,-14,25],1.6,glow);
      }
    } else if(id===5) {
      for(const s of [-1,1]) {
        orb(m,s*15,-16,-8,14,13,13,hair,10);
        orb(m,s*17,-18,-12,11,11,12,hair,10);
        surface(at(m,s*15,-15,-8),[[-1,14.5,14.5,gold],[2,14.7,14.7,gold]],10);
        spike(m,[s*19,-11,2],[s*27,-31,5],6,porcelain|metal,5);
        spike(m,[s*14,-7,10],[s*16,26,5+swing*.45],3.3,hair,3);
      }
      spike(m,[-8,-16,14],[1,-10,19],8,hair,4);
    } else {
      const icy=id===1;
      for(const s of [-1,1]) {
        // Franja arqueada, dividida com uma mecha longa em cada têmpora.
        const f=scale(m,s,1,1);
        surface(m,[[-22,4,6,hair,4*s,13],[-19,8,6,hair,10*s,14],[-9,6,5,hair,15*s,10],
          [1,4,3,hair,18*s,9],[14,2.4,2.5,hair,17*s,10],[icy?24:32,.1,.1,hair,15*s,6-swing]],7);
        facet(f,lit(white),[1,-23,12],[8,-24,16],[13,-21,19],[6,-21,17]);
        spike(m,[s*8,-18,9],[s*21,-4,-4],8,hair,6);
      }
      if(!icy) spike(m,[-2,-18,15],[-1,-.4,22],6,hair,4);
      else {
        orb(m,0,-17,-19,13,10,11,gold);
        spike(m,[-7,-19,-17],[-11,-34,-20],6,a);
        spike(m,[7,-19,-17],[11,-35,-23],6,a);
      }
    }
  }
  function collar(t,p) {
    const {id,a,b}=p;
    if(id===0) {
      surface(t,[[-86,14,14,a],[-82,20,18,a],[-76,24,19,b],[-72,23,20,a],[-68,17,17,a]],11);
      facet(t,a,[-13,-79,14],[-4,-62,22],[17,-75,14],[5,-81,19]);
      facet(t,b,[-15,-74,13],[-5,-62,21],[8,-70,18]);
      orb(t,-11,-74,-11,11,10,10,a);
    }
    if(id===1||id===5||id===3||id===4) {
      const col=id===1||id===5?porcelain:id===4?b:black;
      const stripe=id===4?gold:id===3?p.glow:a;
      surface(t,[[-82,17.5,15,col,0,-5],[-80,17.5,15,stripe,0,-5],
        [-73,16,14,col,0,-3],[-65,22,18,col]],12);
    }
    if(id===2)surface(t,[[-80,21,16,a],[-76,26,18,a],[-71,27,20,ink],[-68,27,21,a]],8);
  }
  function body(t,p) {
    const {id,a,b,skin,hair,glow,female}=p;
    const suit=[blue,porcelain,black,black,b,porcelain][id];
    const waist=id===3?skin:black;
    // Tronco, ombros, cintura e quadril com perfis independentes.
    surface(t,[[-76,13,11,suit],[-68,26,15,suit],[-60,29,17,suit],
      [-49,28,20,suit,0,2],[-38,23,16,suit],[-30,21,15,suit],
      [-28,20,15,ink],[-21,18,14,waist],[-11,19,15,waist],
      [1,22,17,black],[11,16,13,black],[14,12,8,ink]],12);
    if(id===0||id===4) {
      facet(t,skin,[-11,-72,16],[11,-72,16],[7,-48,22.8],[0,-32,17],[-8,-47,22.6]);
      for(const s of [-1,1]) {
        const side=scale(t,s,1,1);
        facet(side,suit,[7,-72,17],[23,-68,9],[21,-41,12],[1,-27,17],[9,-48,22]);
        facet(side,id===0?steel:a,[10,-72,16],[19,-65,15],[16,-49,19],[2,-29,17]);
        facet(side,id===0?a:gold,[9,-67,18],[13,-67,18],[12,-49,21],[.5,-30,17]);
        facet(side,ink,[21,-42,12],[19,-28,9],[5,-19,14],[9,-31,15]);
      }
      if(id===4)gem(t,0,-37,18,5,8,4,a,white);
      else {
        for(let i=0;i<3;i++) {
          facet(t,lit(steel),[-12,-35+i*5,13],[-3,-30+i*5,17],[5,-31+i*5,16],[-3,-32+i*5,17]);
        }
      }
    } else if(id===1 || id===5) {
      // Plastrão articulado e acabamento das lapelas.
      for(const s of [-1,1]) {
        const q=scale(t,s,1,1);
        facet(q,id===1?blue:b,[1,-68,18],[22,-66,10],[16,-48,17],[8,-31,16],[0,-23,17]);
        facet(q,porcelain,[19,-69,14],[25,-62,11],[21,-48,15],[10,-38,20],[7,-47,23]);
        facet(q,id===1?gold:a,[4,-38,20],[14,-52,19],[17,-63,17],[19,-61,17],[11,-49,22]);
        facet(q,a,[2,-17,16],[18,-30,9],[12,-30,14],[0,-22,17]);
      }
      gem(t,0,-51,23,9,13,3,ink);
      gem(t,0,-51,26,7,10,5,a,white);
    } else if(id===2) {
      surface(t,[[-70,25,15,a],[-61,30,19,a],[-48,29,22,a],[-41,26,21,b],
        [-39,24,18,ink],[-35,24,18,a],[-30,23,19,b],[-27,20,15,ink],[-23,21,15,a],
        [-19,21,16,b],[-14,18,15,ink]],9);
      for(const s of [-1,1]) {
        const q=scale(t,s,1,1);
        facet(q,ink,[3,-57,23],[25,-65,14],[21,-57,17],[0,-48,23]);
        facet(q,glow,[4,-53,24],[25,-61,15],[13,-53,21]);
      }
      gem(t,0,-49,23,9,12,7,b);
      gem(t,0,-49,28,5,8,5,glow);
    } else {
      surface(t,[[-70,21,14,black],[-65,28,18,blue],[-56,31,21,black],[-42,28,21,black],
        [-34,23,18,blue],[-31,23,18,a],[-28,21,16,ink]],10);
      for(const s of [-1,1]) {
        const q=scale(t,s,1,1);
        facet(q,glow,[18,-70,12],[25,-66,9],[21,-46,17],[15,-39,19],[12,-48,20]);
        facet(q,a,[3,-43,22],[18,-58,19],[12,-47,22],[2,-39,22]);
      }
    }
    const belt=id===3?glow:id===2?ink:a;
    surface(t,[[-15,20,15,ink],[-13,21.5,17,b],[-7,22,17,belt],[-3,22,17,ink]],12);
    gem(t,0,-9,17,8,7,3,id===2?a:ink,white);
    gem(t,0,-9,20,4,4,3,glow);
    if(id===2||id===4||id===1) {
      const col=id===2?b:id===4?b:porcelain;
      for(const s of [-1,1]) {
        const q=scale(t,s,1,1);
        facet(q,col,[5,-3,16],[21,-5,9],[31,23,17],[8,30,25]);
        facet(q,id===2?a:id===4?gold:a,[7,25,25],[31,18,18],[30,22,18],[9,30,25]);
        facet(q,ink,[18,-5,12],[24,-2,2],[34,18,10],[27,21,19]);
      }
    }
    collar(t,p);
  }
  function legs(hip,foot,angle,near,p,ground) {
    const {id,a,b,skin,glow,wide}=p;
    const width=[1,.78,1.24,1.05,.97,.83][id];
    if(ground&&angle<0&&foot[1]>=-25) {
      angle=-angle;
      foot[1]=min(foot[1],-10*cos(angle)-26*sin(angle));
    }
    const knee=joint(hip,foot,63,-1,near?9:-7);
    if(ground) knee[1]=min(knee[1],wide?-21:-17);
    const thigh=between(hip,knee,60,width);
    const shin=between(knee,foot,60,width);
    const puffy=id===0||id===3||id===4;
    const cloth=id===3||id===5?porcelain:id===4?0x381f68:blue;
    const cuff=id===3?glow:a;
    if(puffy) {
      surface(thigh,[[-8,11,12,cloth],[0,16,16,cloth],[9,18,18,cloth],
        [18,21,20,cloth,-2],[28,18,18,cloth,1],[34,22,19,cloth],
        [40,18,18,cloth,-1],[48,20,18,cloth,2],[56,15,14,cloth],
        [60,13,12,cloth],[65,9,10,ink]],10);
      facet(thigh,id===3?steel:ink,[-13,7,12],[-3,14,20],[-11,23,18],[-16,32,13],[-12,17,14]);
      facet(thigh,id===3?glow:b,[-11,3,15],[-8,8,17],[-13,29,16],[-18,32,11]);
      facet(thigh,id===3?0xaba7cf:steel,[17,21,9],[16,34,14],[8,38,18],[15,29,14]);
      facet(thigh,id===3?0xa095ba:ink,[-14,37,15],[-1,42,18],[11,37,17],[-3,47,19]);
    } else {
      surface(thigh,[[-7,10,12,ink],[3,17,17,cloth],[15,16.5,17,cloth],
        [24,16,16,cloth],[30,15.5,16,cuff],[45,12,14,cloth],[52,12,11,cloth],
        [61,10,10,ink],[65,7,8,ink]],10);
      if(id===2||id===5) {
        const col=wide?a:porcelain;
        surface(thigh,[[8,15,16,col],[13,19,19,col],[29,17,18,col],[39,16,15,wide?b:steel],
          [43,14,13,ink]],8);
        facet(thigh,wide?glow:a,[-8,19,17],[13,12,15],[9,19,18],[-6,24,19]);
        gem(thigh,1,27,18,4,7,2,wide?b:a);
      }
    }
    const plated=id===1||id===2||id===5;
    const armor=wide?a:plated?porcelain:blue;
    const stripe=wide?b:plated?steel:cuff;
    surface(shin,[[-10,9,8,ink],[-3,14,13,armor],[8,16,16,armor],
      [12,16,15,cuff],[24,15,14,armor],[32,13,12,armor],
      [44,10,11,stripe],[51,9,9,ink],[54,10,10,cuff],[61,9,10,ink]],9);
    if(plated) {
      facet(shin,armor,[-15,-5,8],[5,-11,12],[14,1,12],[10,26,14],[1,37,15],[-10,22,14]);
      facet(shin,stripe,[-11,15,13],[2,25,18],[10,16,16],[1,34,17]);
      gem(shin,1,6,16,8,10,4,ink,white);
      gem(shin,1,6,18,6,8,5,wide?glow:a);
    } else if(id===3) {
      facet(shin,a,[-11,15,11],[12,17,10],[-7,37,14],[1,24,15]);
      facet(shin,glow,[-5,16,15],[8,20,15],[3,24,16]);
    } else {
      const wraps=[];
      for(let i=0;i<6;i++) {
        const r=16.6-i*.94;
        wraps.push([14+i*5,r,r,steel],[18.2+i*5,r-.77,r-.77,porcelain]);
      }
      surface(shin,wraps,8);
    }
    // Sola, calcanhar, biqueira e fivela.
    const boot=frame(foot,near?1.24:1.06,angle);
    const shoe=scale(boot,wide?1.2:1,1,wide?1.12:1);
    surface(shoe,[[-12,9,9,ink,0,-1],[-6,10,11,cuff],[-1,12,17,armor,0,4],
      [2,12,22,armor,0,9],[5,12,22,cuff,0,9],[7,12,22,lit(white),0,9],
      [10,12,22,ink,0,9]],10);
    facet(shoe,lit(a),[-11,-4,3],[-13,3,14],[-9,2,24],[-11,-1,12]);
    gem(shoe,0,-3,17,5,4,3,glow);
  }
  function glove(origin,angle,p,opened,near) {
    const {id,a,b,glow,skin,wide}=p;
    const size=wide?1.57:id===0?1.16:.96;
    const m=scale(frame(origin,near?.31:-.34,-angle),size);
    const plate=id===5||wide;
    const wrap=wide?a:id===5?porcelain:id===4?black:id===1?porcelain:a;
    const fingers=plate?wrap:id===1||id===3||id===4?skin:black;
    surface(m,[[-8,7,7,ink],[-3,10.5,8,b],[4,10,7.5,wrap],[9,9,6.5,wrap]],8);
    if(opened==='point') {
      for(let i=0;i<3;i++) {
        const x=(i-1.4)*4.9;
        surface(at(m,x,9,1),[[-4,2.4,6,wrap],[1,2.6,5,wrap],[4,2,4,ink]],6);
      }
      surface(at(m,6,8,.6),[[0,3.4,3.9,wrap],[8,3,3.2,wrap],[9,3,3.2,b],[10,3,3.2,wrap],[20,2.5,2.8,wrap],[22,1.2,1.7,glow]],7);
      orb(m,9,2,1,4.1,6.4,5,wrap);
    } else if(opened) {
      for(let i=0;i<4;i++) {
        const x=(i-1.5)*4.65;
        const f=between(point(m,x,6,0),point(m,x*1.43,22-abs(i-1)*2.6,2.6),12,size);
        surface(f,[[0,2.4,2.6,fingers],[8,2,2,fingers],[12,1.5,1.7,fingers]],5);
      }
      spike(m,[8,-1,0],[17,8,2],4.5,fingers);
    } else {
      for(let i=0;i<4;i++) {
        const x=(i-1.5)*4.7;
        const col=id===2?b:ink;
        surface(at(m,x,9,.4),[[-4,2.5,6,wrap],[1,2.6,5.8,wrap],[4,2.2,4.8,col]],6);
      }
      orb(m,8,1,-1,4.2,6.4,5,wrap);
    }
    gem(m,0,1,8,5,4,1.8,glow);
  }
  function arms(shoulder,hand,angle,near,p,opened) {
    const {id,a,b,glow,skin,wide}=p;
    const elbow=joint(shoulder,hand,wide?45:42,1,near?13:-9);
    const width=[1.13,.85,1.56,.94,1,.94][id];
    const arm=between(shoulder,elbow,40,width);
    const fore=between(elbow,hand,42,width);
    if(id===0||wide) {
      // Deltoide, bíceps, tríceps e marca da forja.
      surface(arm,[[-10,7,8,skin],[-7,12,13,skin],[2,14,14,skin],[10,12,13,skin],
        [15,10,11,skin],[22,12,13,skin,1,0],[31,10,10,skin],[39,8,8,skin]],10);
      facet(arm,lit(0x8f4537),[-9,12,9],[3,13,13],[6,10,11],[-1,17,12]);
      facet(arm,lit(b),[-6,22,14],[6,15,12],[2,22,14],[8,20,12],[-4,29,14],[-1,23,15]);
      surface(arm,[[29,11,11,ink],[33,11,11,ink],[35,10,10,a]],9);
    } else {
      const coat=id===4?b:id===3?blue:black;
      surface(arm,[[-11,8,7,coat],[-5,13,13,coat],[6,15,15,coat],
        [18,13,13,coat],[25,14,14,coat],[27,14,14,id===3?glow:a],[34,10,11,coat],[41,10,10,ink]]);
    }
    if(id===1||id===2||id===5) {
      const col=wide?a:porcelain;
      surface(arm,[[-14,9,10,col],[-10,16,16,col],[-4,19,17,col],
        [8,18,18,col],[13,17,16,wide?b:a],[16,16,14,ink]],8);
      gem(arm,0,1,18,10,11,4,wide?b:a);
      gem(arm,0,1,21,6,7,3,wide?a:glow);
      if(id===1)spike(arm,[-2,-6,10],[-15,-28,13],8,a,4);
      if(id===5)spike(arm,[-7,-6,6],[-23,-23,8],7,porcelain,6);
    }
    if(id===4||id===3) {
      const col=id===4?a:glow;
      facet(arm,col,[-8,-4,13],[10,7,12],[-4,23,15],[2,8,16]);
      facet(arm,id===4?gold:a,[-12,3,11],[-1,14,17],[-8,13,16]);
    }
    if(wide||id===5) {
      const col=wide?a:porcelain;
      surface(fore,[[-6,10,10,ink],[0,16,16,col],[5,19,18,col],[25,18,17,col],
        [28,19,18,wide?glow:a],[35,17,16,wide?b:steel],[41,13,13,ink]],8);
      facet(fore,ink,[-11,9,17],[11,6,17],[12,19,18],[-9,23,18]);
      facet(fore,wide?glow:lit(a),[-8,13,19],[7,10,19],[4,14,19],[-7,18,19]);
      gem(fore,-13,14,13,5,6,3,wide?a:lit(a));
    } else if(id===4) {
      surface(fore,[[-8,10,10,b],[0,14,13,b],[18,17,17,b,-2],[29,18,19,b,-4],[32,19,19,a,-4],
        [35,19,19,gold,-4],[36,19,19,ink,-4],[38,11,8,ink],[43,7,8,black]],9);
      facet(fore,a,[-13,6,11],[11,15,15],[-5,14,17],[7,28,17],[-12,22,18]);
    } else {
      const cloth=id===0?porcelain:id===1?blue:ink;
      surface(fore,[[-5,9,9,cloth],[1,12,12,cloth],[10,14,13,cloth],[22,12,11,cloth],
        [31,11,10,id===1?porcelain:a],[42,7,8,ink]],9);
      if(id===0) {
        for(let i=0;i<4;i++) {
          const y=i*5;
          facet(fore,steel,[-10,y+4,9],[10,y,11],[-5,y+6,13]);
        }
      }
      const co=id===1?porcelain:a;
      surface(fore,[[15,13,13,ink],[18,14,14,ink],[24,14,14,co],[34,13,13,co],
        [37,13,13,b],[40,10,10,ink]],8);
      facet(fore,lit(a),[-10,20,12],[12,12,8],[7,27,14],[-4,31,14]);
      facet(fore,glow,[-6,24,15],[7,20,15],[1,26,15],[-3,29,15]);
    }
    glove(hand,angle,p,opened,near);
  }
  function trail(root,distance,width,depthRadius,material,light,phase,drop,wind,fold,hair=false) {
    const frameWind=frame(root,0,PI*.5);
    const rows=[],edge=[],n=hair?9:7;
    for(let i=0;i<=n;i++) {
      const t=i/n;
      const breathing=sin(phase-t*5.7)*t;
      const wave=breathing*width*.88+sin(t*PI)*width*.69;
      const x=t*distance*(1+.06*wind)*(1-.93*fold);
      const y=min(-root[1]-width-3,drop*t*t+wave-sin(t*PI*.5)*wind*27);
      const z=cos(phase-t*4.1)*width*.46*t;
      const w=width*(hair?.6+sin(t*2.6)*.7:1+sin(phase+t*4.6)*.1)*(i===n?.02:i===n-1?.54:1);
      const r=(1-.9*t)*depthRadius;
      rows.push([x,w,r,material,y,z]);edge.push([y-w,x,z+r*.23]);
    }
    surface(frameWind,rows,7);
    if(light) {
      for(let i=1;i<=n;i++) {
        const u=edge[i-1],v=edge[i];
        facet(frameWind,light,u,v,plus(v,[2,0,1]),plus(u,[2,0,1]));
      }
    }
  }
  function garment(t,h,p,phase,wind,fold) {
    const {id,a,b,glow,hair}=p;
    const neck=point(t,0,-77,-10), hip=point(t,0,-9,-13);
    if(id===0) {
      trail(plus(neck,[0,0,-6]),109,7,4,b,a,phase+.6,50,wind,fold);
      trail(neck,135,12,5,a,lit(0xffa977),phase,3,wind,fold);
      trail(hip,50,4,4,a,null,phase+2,36,wind,fold);
    } else if(id===1) {
      const tie=point(h,0,-15,-22);
      trail(plus(tie,[-2,0,-3]),119,9,9,0x749cdc,null,phase,65,wind,fold,true);
      trail(tie,139,16,11,hair,lit(white),phase+.6,36,wind,fold,true);
      trail(plus(tie,[0,0,5]),110,6,7,0xc3edff,lit(white),phase-1,27,wind,fold,true);
      trail(hip,103,12,9,b,a,phase+2,85,wind,fold);
      trail(plus(hip,[0,3,5]),78,11,8,porcelain,gold,phase+1.4,99,wind,fold);
    } else if(id===2) {
      const pack=at(t,0,-51,-18);
      surface(pack,[[-24,13,11,a],[-15,23,17,a],[-12,23,17,b],
        [17,22,17,a],[22,16,14,b],[26,8,11,a]],7);
      gem(pack,-20,0,-7,8,9,3,a);
    } else if(id===3) {
      trail(hip,98,4.6,3,glow,a,phase,39,wind,fold);
      trail(plus(hip,[0,0,-2]),78,4,4,a,null,phase+2,59,wind,fold);
    } else if(id===4) {
      const tie=point(h,0,-7,-14);
      trail(tie,97,18,9,hair,lit(0xffe8ff),phase+.6,58,wind,fold,true);
      trail(plus(tie,[0,12,-5]),82,17,14,0x7f60c5,null,phase,76,wind,fold,true);
      trail(plus(tie,[0,7,4]),79,7,8,hair,null,phase+1,57,wind,fold,true);
      trail(hip,108,18,8,b,a,phase+1,79,wind,fold);
      trail(plus(hip,[0,0,4]),74,15,10,0x732da5,gold,phase+2,94,wind,fold);
    } else {
      const pack=at(t,0,-51,-39+fold*21);
      surface(pack,[[-7,18,11,blue],[5,21,23,ink],[14,17,10,blue]],7);
      for(const s of [-1,1]) {
        const pos=at(pack,s*13,0,-5);
        spike(pos,[0,2,0],[s*17,-39,-10],11,porcelain,9);
        spike(pos,[-2,-2,2],[s*12,-30,-5],5,a,5);
        spike(pos,[0,5,0],[s*4,43,-12],11,blue);
        orb(pos,0,0,0,13,12,14,steel|metal);
        orb(pos,s*7,0,5,9,8,9,a);
        orb(pos,s*10,-1,7,6,5,5,glow);
      }
    }
  }

  function joint(a,b,length,bend,zBias) {
    const mid=mix(a,b,.5), ray=unit(minus(b,a));
    const normal=unit(cross(ray,[0,0,1]));
    const len2=(b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2;
    const r=sqrt(max(0,length*length-len2*.25));
    const shift=clamp(zBias,-r*.8,r*.8);
    return plus(plus(mid,mul(normal,-bend*sqrt(max(0,r*r-shift*shift)))),mul(cross(normal,ray),shift));
  }

  // O intervalo entre desenhos de repouso pode ser maior que o passo de
  // simulação. Mudanças de estado e quadros ativos têm prioridade imediata.
  const snapshots=new Array(4);
  function allocation() {
    const canvas=typeof OffscreenCanvas!=='undefined' ? new OffscreenCanvas(W,H) : document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    return {canvas,context:canvas.getContext('2d',{willReadFrequently:true})};
  }
  function drawModel(out,f,time=0,opts={}) {
    const i=(f.side||0)+(['assist','alt','link'].includes(f.move?.id)?2:0);
    const snap=snapshots[i] ||= allocation();
    const held=['idle','crouch','guard','guardLow'].includes(f.state);
    const sustained=['walk','jump','fall','hit','block','win','ko','knockdown'].includes(f.state);
    const dir=Math.sign((f.vx||0)*(f.dir||1));
    const air=f.y>0;
    // A locomoção avança em todos os passos. Os desenhos intermediários
    // usam exposição de dois quadros, alternada entre os dois lados.
    const step=f.t??floor(time*60);
    const tick=f.passada?.move?step:held?floor(time*23+i*.5):sustained?floor((step+(i&1))*.5):step;
    const yawKey=opts.yaw||0;
    if(snap.bounds && snap.id===f.id && snap.alt===!!opts.mirrorSkin &&
        snap.state===f.state && snap.tick===tick && snap.yaw===yawKey &&
        snap.move===f.move && (f.state!=='hit'||snap.reaction===f.reactionMove) && snap.air===air && snap.dir===dir && snap.low===f.low) {
      out.drawImage(snap.canvas,...snap.bounds);
      return;
    }
    buffer=snap.canvas;ctx=snap.context;
    if(!img) {
      img=ctx.createImageData(W,H);
      pixels=new Uint32Array(img.data.buffer);
    }
    const p=cast[f.id][opts.mirrorSkin?1:0];
    const {id,wide,skin}=p;
    const {k,rotation,fold,open,leadOpen,charge,contact}=V.fighterPose(f,time);
    const [x,y,tilt,mx,my,mrot,fx,fy,frot,bx,by,brot,tx,ty,trot,nod,wind]=k;
    const beat=time*4.7+id, scaleX=[1,.85,1.4,.86,.97,.86][id];
    const turn=(opts.yaw||0)+sin(beat*.64)*.055;
    const yaw=.76+turn+clamp((mx-fx+53)*.003,-.32,.67);
    const trunk=scale(frame([x,y,0],yaw,tilt),scaleX,1,wide?1.3:.97);
    const far=point(trunk,24,-62,0),near=point(trunk,-24,-62,0);
    const skull=scale(frame(point(trunk,1,-103,3),.91+turn+.06*wind,nod),wide?1.09:.985);
    const hurt=['ko','hit','knockdown'].includes(f.state);
    const yell=id===5&&f.state==='taunt'&&f.t>=23&&f.t<=64&&sin((f.t-22)*.48)>-.42||
      f.state==='attack'&&f.move&&f.t>=f.move.startup&&f.t<=f.move.startup+f.move.active;
    const ground=!rotation&&!(f.y>0);
    begin(x,y,rotation);
    garment(trunk,skull,p,beat,wind,fold);
    surface(trunk,[[-93,9,10,skin,1,1],[-86,10,10,skin],[-74,13,12,skin],[-69,17,16,skin]]);
    body(trunk,p);
    const pelvis=frame([x,y,0],.75+turn*.75,tilt*.29);
    legs(point(pelvis,13*scaleX,0,0),[tx,ty,-15],trot,false,p,ground);
    legs(point(pelvis,-13*scaleX,0,0),[bx,by,15],brot,true,p,ground);
    arms(far,[fx,fy,-20],frot,false,p,leadOpen);
    const spread=wide&&held?18:0;
    arms(near,[mx+spread,my-spread*.5,wide?42:31],mrot,true,p,open);
    face(skull,p,hurt,yell,beat);
    coiffure(skull,p,beat,wind);
    Object.assign(snap,{id:f.id,alt:!!opts.mirrorSkin,state:f.state,tick,move:f.move,reaction:f.reactionMove,
      air,dir,low:f.low,yaw:yawKey,bounds:finish(out)});
  }
  V.drawModel=drawModel;
  V.drawFighter=drawModel;
})();
