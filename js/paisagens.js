/* Maestria • os cenários recebem uma cópia visual do contato, nunca alteram a luta. */
(()=>{
  'use strict';
  const V=globalThis.V, P=V.prefs, {sin,cos,min,max,abs,PI}=Math, TAU=2*PI;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>P.apresentacao==='off'||(P.apresentacao==='auto'&&media.matches);
  const ruido=i=>{const n=sin(i*128.113+73.7)*9714.882;return n-Math.floor(n)};
  const banco=new Map(),fontes=['cais','jardim','roma','neve'];
  function load(key){
    let asset=banco.get(key);
    if(!asset){
      const img=new Image();
      img.decoding='async';img.src=V.asset(key);
      asset={img};
      asset.work=img.decode().then(()=>true,()=>{
        if(!img.naturalWidth)banco.delete(key);
        return !!img.naturalWidth;
      });
      banco.set(key,asset);
    }
    return asset;
  }
  const bg=id=>load(fontes[id]).img;
  function surface(w,h){
    const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d',{willReadFrequently:true});
  }
  function raster(c){
    return c.canvas.transferToImageBitmap?c.canvas.transferToImageBitmap():c.canvas;
  }
  const grad=(c,y,h,...colors)=>{
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,n)=>g.addColorStop(n/(colors.length-1),v));return g;
  };
  function rect(c,fill,x,y,w,h){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function line(c,color,size,...pts){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.strokeStyle=color;c.lineWidth=size;c.stroke();
  }
  function poly(c,fill,...pts){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
  }
  function ellipse(c,fill,x,y,w,h,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=fill;c.fill();
  }
  function halo(color){
    const c=surface(192,192),g=c.createRadialGradient(96,96,0,96,96,96);
    g.addColorStop(0,color+'ff');g.addColorStop(.18,color+'ad');g.addColorStop(.53,color+'44');g.addColorStop(1,color+'00');
    rect(c,g,0,0,192,192);return raster(c);
  }
  const lightMaps=new Map();
  function glow(c,col,x,y,w,h,opacity){
    if(opacity<=.004)return;
    if(!lightMaps.has(col))lightMaps.set(col,halo(col));
    const a=c.globalAlpha;c.globalAlpha*=clamp(opacity);
    c.drawImage(lightMaps.get(col),x-w,y-h,2*w,2*h);c.globalAlpha=a;
  }
  // Piso artesanal em coordenadas de mundo. A textura é feita uma vez por
  // arena, e ancorada no centro da arena, acompanhando a distância da câmera.
  function floorArt(snow){
    const c=surface(3600,400),w=3600;
    rect(c,grad(c,0,400,...(snow?['#779bce','#384670','#222541','#141630']:['#ffe6b7','#ac7a66','#755667','#302944'])),0,0,w,400);
    const gold=snow?'#ffb550':'#f8cf84';
    for(let j=0;j<(snow?18:6);j++){
      const y=j*(snow?23:72),h=snow?23:72;
      for(let i=0;i<=(snow?7:14);i++){
        const x=i*(snow?630:270)-(j%2?128:12),n=i*983+j*79,span=snow?630:270;
        rect(c,ruido(n)>.52?'#f9dbe415':'#3022421c',x,y,span,h-1);
        line(c,snow?'#0a183dcc':'#422f478c',2,x,y,x,y+h,x+span,y+h);
        line(c,snow?'#cde5ff85':'#ffedc89a',1,x+2,y,x+2,y+h-2,x+span,y+h-2);
        if(snow){
          for(let k=0;k<9;k++){
            const a=x+span*ruido(n+k*3),b=y+ruido(n+k*3+1)*h;
            ellipse(c,k%2?'#b0caff25':'#11153b32',a,b,18+ruido(n+k)*63,.58);
          }
          for(const u of [7,span-7])ellipse(c,'#101931c0',x+u,y+11,2.1,1.2);
        }else{
          for(let k=0;k<10;k++){
            const a=x+span*ruido(n+k*15),b=y+ruido(n+k*19)*h;
            poly(c,k%2?'#ffe5b71c':'#321e4421',a,b,a+30,b+2,a+20,b+2,a-32,b+9);
          }
        }
      }
    }
    // Friso contínuo no limite posterior e faixas no primeiro plano.
    for(const y of [3,160]){
      rect(c,snow?'#1f2549':'#64363a',0,y,w,20);
      for(let i=0;i<w;i+=30){
        if(snow){
          line(c,'#69b8c683',2,i-13,y+17,i,y+3,i+13,y+17);
          line(c,'#e4b573ab',1.4,i-8,y+17,i,y+8,i+8,y+17);
        }else line(c,'#ebc27dbf',2.6,i,y+16,i+22,y+16,i+22,y+5,i+8,y+5,i+8,y+11,i+14,y+11);
      }
      rect(c,gold,0,y,w,1.5);rect(c,gold,0,y+19,w,1.5);
    }
    // Brasão incrustado no piso. O centro visual coincide com x = 1000.
    c.save();c.translate(1800,77);c.scale(1,.266);c.globalAlpha=.77;
    for(const r of [246,239,204,194,125,113]){
      c.strokeStyle=r===204||r===239?'#2a1e3e95':gold;c.lineWidth=r===239?8:3;
      c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    }
    for(let i=0;i<36;i++){
      c.rotate(TAU/36);
      poly(c,gold,-8,210,0,230,8,210,0,215);
      if(i%3===0)poly(c,gold,0,33,-13,106,0,i%6?142:179,13,106);
    }
    c.restore();
    for(let i=0;i<1100;i++){
      const x=ruido(i*17)*w,y=ruido(i*61)*256;
      rect(c,i%3?'#ffe4c35a':'#130c284d',x,y,1+ruido(i)*5,.7);
    }
    return raster(c);
  }
  function railing(snow){
    const c=surface(3200,150);
    const shadow=snow?'#1a1941':'#684251',mid=snow?'#b22b28':'#d6976d',lit=snow?'#ff6238':'#ffdb99';
    for(let i=0;i<3200;i+=snow?62:45){
      if(snow){
        rect(c,'#2a1428',i,65,13,85);rect(c,'#91333b',i+1,65,8,85);
        rect(c,'#f57340',i+2,70,1,69);
      }else{
        const x=i+20;
        for(const d of [-1,1]){
          poly(c,d<0?mid:shadow,x,66,x+18*d,66,x+8*d,79,x+13*d,90,x+6*d,117,x+13*d,133,x,133);
          rect(c,d<0?lit:mid,x+14*d,67,2,7);
        }
        line(c,lit,2,x-7,77,x-9,86,x-4,108);
        rect(c,shadow,x-13,91,26,3);
      }
    }
    for(const y of snow?[51,105,136]:[56,130]){
      rect(c,grad(c,y,16,lit,mid,shadow),0,y,3200,16);
      rect(c,shadow,0,y+14,3200,5);rect(c,lit,0,y,3200,2);
    }
    for(let x=40;x<3200;x+=snow?248:315){
      const h=snow?18:42;
      rect(c,shadow,x-15,h,30,150-h);rect(c,mid,x-13,h,16,148-h);
      rect(c,lit,x-13,h,3,144-h);
      for(const y of [h,h+15,123]){rect(c,shadow,x-19,y,38,9);rect(c,lit,x-18,y,36,2)}
      if(snow){
        ellipse(c,'#becfea',x,h,21,7);ellipse(c,'#fff',x-3,h-2,16,4);
      }
    }
    if(snow)for(let i=0;i<230;i++){
      const x=ruido(i+465)*3200,y=i%3?51:143;
      ellipse(c,i%3?'#abc4ea':'#7895d5',x,y,ruido(i)*72+15,4+ruido(i*28)*4);
      ellipse(c,'#e4f5ff',x-3,y-2,ruido(i)*71+12,3+ruido(i*28)*3);
    }
    return raster(c);
  }
  const art=new Map();
  function environment(id){
    if(!art.has(id))art.set(id,{floor:floorArt(id===3),rail:railing(id===3)});
    return art.get(id);
  }
  const preparations=new Map();
  function prepare(id){
    if(preparations.has(id))return preparations.get(id);
    const works=[load(fontes[id]).work];
    if(id>=2)works.push(load('porticos').work);
    const work=Promise.all(works).then(ok=>{
      if(!ok.every(Boolean)){preparations.delete(id);return false}
      if(id>=2)environment(id);
      V.EclipseArena?.prepare(id);
      V.AmbienteVivo?.preparar(id);
      return true;
    }).catch(err=>{
      preparations.delete(id);
      console.warn('Falha ao preparar a arena',err);
      return false;
    });
    preparations.set(id,work);
    return work;
  }
  const specs=[
    // x do recorte, altura em pixels, largura visível e planos de quebra
    [0,1241,512,[40,267,574,966,1074,1270]],
    [512,538,512,[728,820,957,1080,1270]],
    [1024,872,512,[394,658,892,1072,1270]],
    [1536,1264,512,[0,240,638,1040,1270]]
  ];
  const major=new Set(['heavy','throw','launcher','anti','rush','skill','ruin','fallFinish','special','link','super','team']);
  const valid=new Set(['hit','counter','punish','groundBounce','wallBounce','guardBreak','ko','perfect','block','clash']);
  const soft=new Set(['perfect','block']);
  const pulseColors=['#ff6b39','#4bdcff','#ffb441','#63ffd1','#c792ff','#ff568d'];
  const shardColors=['#f19e58','#f597d9','#ffd89d','#c1ebff'];
  function makePiece(x,k,h,life){return {x,k,h,life,hp:life,age:-1,shake:0,dir:1,delay:0}}
  function build(id){
    if(id<2)return [makePiece(494,4,131,1),makePiece(1506,4,131,1)];
    const snow=id===3,tower=snow?3:0,fire=snow?2:1;
    return [makePiece(200,tower,493,2),makePiece(1800,tower,493,2),
      makePiece(590,fire,snow?188:116,1),makePiece(1410,fire,snow?188:116,1)];
  }
  class Ambiente{
    constructor(id){
      this.id=id;this.snow=id===3;this.clock=0;this.lastHit=-20;this.heat=0;
      this.objects=build(id);this.blasts=[];this.chips=[];
      this.vento=0;
      // O medalhão pertence à grade central. Um golpe decisivo o quebra
      // de uma vez ou dois contatos pesados podem abrir suas juntas.
      if(V.EclipseArena)this.objects.push(makePiece(1000,5,86,2));
      if(id>1){this.sky=bg(id);this.propsImg=load('porticos').img;this.art=environment(id)}
    }
    reduzido(){return still()}
    impact(e){
      if(!valid.has(e.type)||!Number.isFinite(e.x))return;
      const guard=soft.has(e.type),strong=e.type==='ko'||e.type==='wallBounce'||e.type==='groundBounce'||e.type==='clash'||e.move==='team'||e.move==='super';
      const heavy=strong||major.has(e.move)||e.damage>=90||e.type==='guardBreak';
      const force=guard?(e.type==='perfect'?.64:.22):strong?1:heavy?.77:e.type==='counter'||e.type==='punish'?.52:.33;
      const color=guard?'#8ef6ff':e.move==='sol'?'#50c4ff':pulseColors[e.id]||'#ffdf88';
      if(this.blasts.length===4)this.blasts.shift();
      this.blasts.push({x:e.x,y:e.y||0,age:0,force,color,dir:e.dir||1});
      this.heat=max(this.heat,force);this.direction=e.dir||1;
      if(guard)return;
      V.EclipseArena?.impact(this,e,heavy,strong);
      // O sopro se propaga na direção do golpe. Só o objeto mais próximo
      // recebe dano, mesmo quando há vários contatos no mesmo quadro.
      let obj=null,best=Infinity;
      for(const p of this.objects){
        const d=(p.x-e.x)*(e.dir||1),dist=abs(d);
        if(p.hp<=0||p.delay)continue;
        if(dist<430)p.shake=max(p.shake,force*(1-dist/700));
        if(p.k===5&&(!heavy||dist>258))continue;
        const score=dist+(d<0?140:0);
        if(score<best&&score<=(strong?790:heavy?515:210)){best=score;obj=p}
      }
      if(!obj||this.clock-this.lastHit<7)return;
      this.lastHit=this.clock;
      obj.dir=obj.x>=e.x?1:-1;
      obj.delay=1+Math.floor(best/118);obj.damage=strong?2:heavy?1:.34;
      obj.color=color;
    }
    shatter(p){
      p.age=0;
      const dir=p.dir;
      for(let j=0;j<16&&this.chips.length<44;j++){
        const r=ruido(j+2),vy=-2-ruido(j*19)*7;
        this.chips.push({p,dx:0,dy:-p.h*(.35+r*.56),vy,vx:dir*(ruido(j+22)*11-3),rot:ruido(j)*5,
          size:1.8+ruido(j*38)*5,color:j%3?p.k===5?shardColors[this.id]:p.k===4?'#6cbbdc':this.snow?'#b3ccff':'#ffc177':'#442538',age:0});
      }
      // Reutiliza o banco de som existente e mantém a mixagem abaixo das vozes.
      const sound=V.game?.sound,pan=clamp((p.x-1000)/760,-.86,.86);
      if(sound?.ctx&&!P.mute&&P.effects){
        sound.fx('stone',.21,this.snow?1.31:.89,pan,.008);
        sound.fx(p.k===1||p.k===5&&!this.snow?'clang':'breakFx',.12,p.k===1?1.22:.87,pan,.047);
      }
    }
    advance(){
      this.clock++;this.heat*=.865;
      // A rajada acompanha a direção do contato e cede gradualmente.
      this.vento+=.068*(this.heat*(this.direction||0)-this.vento);
      for(const p of this.objects){
        p.shake*=.80;
        if(p.age>=0&&p.age<70)p.age++;
        if(p.delay>0&&--p.delay===0){
          p.shake=1;p.hp=max(0,p.hp-p.damage);
          if(!p.hp)this.shatter(p);
        }
      }
      for(let j=this.blasts.length-1;j>=0;j--)if(++this.blasts[j].age>23)this.blasts.splice(j,1);
      for(let j=this.chips.length-1;j>=0;j--){
        const q=this.chips[j];q.dx+=q.vx;q.dy+=q.vy;q.vy+=.82;q.rot+=q.vx*.054;
        if(q.dy>0){q.dy=0;q.vy*=-.31;q.vx*=.63}
        if(++q.age>48)this.chips.splice(j,1);
      }
    }
    // A perspectiva é inteiramente visual. A câmera da luta continua
    // controlando a posição dos pés e a área disponível para saltar.
    panorama(c,cam,contrast,sx,sy,w,h,top,sunx,k){
      const snow=this.snow,z=cam.z;
      if(this.sky.naturalWidth)c.drawImage(this.sky,sx,sy,w,h);
      else rect(c,snow?'#17336c':'#bd7a71',0,0,1600,top+1);
      if(!this.veil){
        this.veil=grad(c,0,685,'#07092467','#11204700','#2424480c',snow?'#12294964':'#4f254951');
      }
      rect(c,this.veil,0,0,1600,top);
      if(contrast)rect(c,'#050c2e60',0,0,1600,top);
      const s=.60+.28*z,rx=(1000-cam.x)*(.17+.39*z);
      c.drawImage(this.art.rail,800+rx-1600*s,top-126*s,3200*s,129*s);
      const floor=this.art.floor;
      // Um único plano para a incrustação. As juntas e os reflexos abaixo
      // acompanham a profundidade sem degraus de amostragem no brasão.
      const scale=clamp(z,.71,2.15),floorX=800+(1000-cam.x)*scale;
      c.drawImage(floor,floorX-1800*scale,top,3600*scale,400*k);
      const ref=(cam.x-1000)/220;
      if(!snow){
        for(let i=Math.floor(ref)-6;i<=Math.ceil(ref)+6;i++){
          const x=(1000+220*i-cam.x)*scale;
          if(abs(x)<1070&&i!==0&&abs(i)>1)
            line(c,'#3c253439',1,800+x*.88,top+23*k,800+x*1.35,top+330*k);
        }
      }
      if(!contrast){
        glow(c,snow?'#acc8ff':'#fff1ad',sunx,top+28,361,134,.27);
        if(snow)glow(c,'#fa713d',sx+.79*w,top+5,191,71,.23);
      }
    }
    draw(c,cam,fx,time,contrast){
      if(this.id<2)return false;
      const snow=this.snow,calm=still(),power=calm?0:fx,t=calm?0:time;
      const z=cam.z,k=Math.sqrt(z),y=cam.y,top=y-69*k;
      const w=max(1770,2.35*(top+16))+clamp(z-.7,0,1.8)*52;
      const h=w*818/1922,dx=clamp((1000-cam.x)*.131,-(w-1600)*.495,(w-1600)*.495);
      const sx=800-w/2+dx,sy=Math.min(0,top-h+68);
      const toX=u=>sx+u*w,toY=v=>sy+v*h;
      const sunx=toX(snow?.344:.509),suny=toY(snow?.29:.466);
      // Uma única placa Full HD por luta. Não reconstrua a placa em travellings,
      // tremores ou zoom. As camadas de ação não entram nesta imagem.
      const key=[Math.round(cam.x*4),Math.round(cam.y*4),Math.round(z*2500),+!!contrast,this.sky.naturalWidth].join('/');
      if(key!==this.lastView){this.lastView=key;this.rest=0}
      if(this.plateKey!==key&&(this.prepararPlaca||++this.rest>=4)){
        if(!this.plate){
          const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
          this.plate=canvas.getContext('2d',{alpha:false});
          this.plate.scale(1.2,1.2);
        }
        this.panorama(this.plate,cam,contrast,sx,sy,w,h,top,sunx,k);
        this.plateKey=key;
      }
      if(this.plateKey===key)c.drawImage(this.plate.canvas,0,0,1600,900);
      else this.panorama(c,cam,contrast,sx,sy,w,h,top,sunx,k);
      if(power){
        if(this.sky.naturalWidth)V.AmbienteVivo?.montanha(c,this,sx,sy,w,h,top,cam.z,power,contrast);
        const reaction=this.heat*(P.flash??1);
        glow(c,snow?'#72ffe6':'#ffdc94',sunx,suny,284,136,(.18+.035*sin(t*1.4)+reaction*.27)*power);
        if(snow){
          for(let j=0;j<18;j++){
            const x=toX(.03+.93*ruido(j*372)),v=(.25+.75*sin(.84*t+j*12)**6);
            rect(c,'#edffff',x,toY(.08+ruido(j*41)*.25),1.9*v,2.1*v);
          }
          // Luzes da aurora em uma camada separada da neve.
          for(let j=0;j<3;j++)glow(c,j===1?'#37ffbf':'#6ccafd',552+360*j+89*sin(.24*t+j),139+46*cos(.4*t+j*3.2),
            347,119,(.085+.037*cos(.83*t+j))*power);
          for(let j=0;j<4;j++){
            const x=toX(.778),v=toY(.245+j*.067);
            glow(c,'#ff9432',x,v,103,19,(.14+.055*sin(3*t+j))*power);
          }
        }else{
          // Bandos com asas articuladas. O susto dos impactos abre a formação.
          const offset=t*30-390+this.vento*17;
          c.save();c.strokeStyle='#43273a';c.lineWidth=1.8;c.lineCap='round';c.globalAlpha=.66*power;
          c.beginPath();
          for(let i=0;i<10;i++){
            const x=sx+(offset+705+1990*ruido(i*11))%2080;
            const yy=toY(.28+ruido(i*3)*.19)+sin(.7*t+i)*13-reaction*9;
            const r=4+ruido(i+12)*6,f=sin(6.2*t+i*3.7)*r*.56-1;
            c.moveTo(x-r,yy+f);c.quadraticCurveTo(x-r*.45,yy+f-1.7,x,yy+2);
            c.quadraticCurveTo(x+r*.5,yy+f-1.7,x+r,yy+f);
          }
          c.stroke();c.restore();
          for(let i=0;i<24;i++){
            const y=toY(.881+.085*ruido(i*23));
            if(y>top)continue;
            const x=sunx+(ruido(i)-.5)*272+16*sin(.6*t+i);
            rect(c,'#ffe493a6',x,y,(5+26*ruido(i*31))*(.7+.5*cos(1.97*t+i)),1.4);
          }
        }
      }
      this.props(c,cam,fx,t,contrast);
      if(power)this.weather(c,cam,power,t,false);
      return true;
    }
    weather(c,cam,fx,t,near){
      const n=Math.round((near?9:36)*fx),snow=this.snow,dx=(1000-cam.x)*(near?1.62:.48);
      const wind=36*this.heat*this.direction||0;
      c.save();
      c.fillStyle=snow?'#effaff':'#ffefa5';
      c.globalAlpha=near?.5:.63;
      c.beginPath();
      for(let j=0;j<n;j++){
        const r=ruido(j+137),q=ruido(j+531),speed=snow?39:18;
        const y=(q*1070+t*(.43+r)*speed*(near?1.85:1))%1070-85;
        const x=((r*1940+(snow?-17:14)*t+dx+wind*(q-.5)+14800+sin(t*1.19+j)*34)%1820)-110;
        const size=(near?2.7:1.6)*(.36+r);
        if(snow){
          c.moveTo(x+size,y);c.arc(x,y,size,0,TAU);
        }else{
          const d=sin(t*3+j)*2*size;
          c.moveTo(x-2*size,y-d);c.quadraticCurveTo(x-1,y+size,x+2*size,y+d);c.lineTo(x,y-size);
        }
      }
      c.fill();c.restore();
    }
    front(c,cam,fx,time){
      if(!still()&&fx)this.weather(c,cam,fx,time,true);
    }
    props(c,cam,fx,time,contrast){
      const calm=still(),t=calm?0:time,amp=calm?0:fx,flash=P.flash??1,k=Math.sqrt(cam.z);
      const surface=cam.y-(this.id>=2?64:71)*k;
      // Gera o volume em camadas entre o parapeito e os lutadores.
      for(const p of this.objects){
        const tall=p.k===0||p.k===3;
        const scale=tall?.59+.27*cam.z:.56+.32*cam.z;
        const x=800+(p.x-cam.x)*(tall?.43+.26*cam.z:.26+.62*cam.z);
        const y=surface+(tall?-2:22)*k,h=p.h*scale;
        if(x< -200||x>1800)continue;
        c.save();c.translate(x,y);c.scale(scale,scale);
        if(contrast)c.globalAlpha=.66;
        ellipse(c,'#0d133457',0,0,p.h*(tall?.21:.5),11);
        const age=amp?p.age:p.hp>0?-1:70;
        const rock=p.shake*amp*sin(this.clock*1.8)*.036;
        c.rotate(rock);
        if(p.k===5)V.EclipseArena?.crest(c,this,p,age,amp,t,flash);
        else if(p.k===4)this.crystal(c,p,age,amp,t);
        else if(this.propsImg?.naturalWidth){
          if(tall&&p.hp>0)this.flag(c,p,amp,t);
          this.model(c,p,age);
          if(p.hp>0&&p.hp<p.life){
            const y=-p.h*.5;
            line(c,'#281b2ed6',2,-22,y-44,4,y-20,-8,y-12,22,y+10,7,y+16,16,y+50);
            line(c,'#f6ba765e',1,-21,y-42,3,y-19,-10,y-12,21,y+11,7,y+17,15,y+51);
          }
          if(p.hp>0&&p.k===1)this.flame(c,p,amp,t);
          if(p.hp>0&&p.k===2){
            const spark=amp*(.024*sin(4*t)+.055*sin(t*1.3)+this.heat*.3*flash);
            glow(c,'#ff7e22',0,-109,95,81,.46+spark);
            glow(c,'#ffeca1',0,-109,38,33,.52+spark);
            glow(c,'#f47e50',0,4,92,22,.36+spark);
          }
        }
        if(age>=0&&age<36&&amp){
          const u=age/36;
          glow(c,p.color||'#ffe9ac',0,-p.h*.46,142,102,amp*flash*max(0,1-4*u));
          for(let i=0;i<5;i++){
            const q=ruido(i)*2-1,r=36+u*72;
            glow(c,this.snow?'#d2edff':'#edb191',q*u*149,-u*(38+58*ruido(i+7)),r,r*.67,amp*(1-u)*.38);
          }
        }
        if(age>=0&&age<50&&amp){
          for(const q of this.chips){
            if(q.p!==p)continue;
            const r=q.size,v=sin(q.rot)*r,w=cos(q.rot)*r;
            poly(c,q.color,q.dx-w,q.dy-v,q.dx+v,q.dy-w,q.dx+w*1.75,q.dy+v*1.75,q.dx-v*.68,q.dy+w*.68);
          }
        }
        c.restore();
      }
      if(amp)for(const e of this.blasts){
        const x=800+(e.x-cam.x)*cam.z,y=cam.y;
        if(x< -490||x>2090)continue;
        const u=e.age/24,energy=(1-u)*amp*e.force;
        glow(c,e.color,x,y-42,206+295*u,55+39*u,energy*flash*.61);
        if(e.force<.50)continue;
        c.save();c.globalAlpha=energy*.84;
        const radius=(25+u*(2-u)*291)*e.force;
        for(let j=0;j<10;j++){
          const d=j%2?1:-1;
          const dx=d*radius*(.62+ruido(j)*.47),v=y-(13+80*ruido(18+j))*sin(u*PI);
          const size=2.8+ruido(j+2)*4;
          poly(c,this.snow?'#cbeaff':'#f7daa5',x+dx,v-size,x+dx+d*(size+10*u),v,x+dx-size*d,v+size);
        }
        c.restore();
      }
    }
    model(c,p,age){
      const [x,total,w,cuts]=specs[p.k],s=p.h/total;
      const draw=(a,b)=>c.drawImage(this.propsImg,x,a,w,b-a,-256*s,(a-1270)*s,w*s,(b-a)*s);
      if(age<0){draw(cuts[0],1270);return}
      // As peças saem pelas juntas do modelo, conservando a base partida.
      const last=cuts.length-2;
      draw(cuts[last],1270);
      for(let i=0;i<last;i++){
        const a=cuts[i],b=cuts[i+1],cy=((a+b)*.5-1270)*s;
        const half=(b-a)*s*.5;
        const dt=max(0,age-i*1.8),fall=max(0,-cy-half-3);
        const end=(4+Math.sqrt(16+2*fall*.98))/.98;
        const travel=min(dt,end),rest=max(0,dt-end);
        const turn=p.dir*(i%2?-1:1)*(1+ruido(i+33)*1.65);
        const angle=turn*(travel/end);
        const dx=p.dir*(i%2?-1:1)*travel*(2+ruido(i+13)*3.9);
        const bounce=rest<9?sin(rest*PI/9)*12:0;
        const h=abs(sin(angle))*w*s*.33+abs(cos(angle))*half;
        const dy=min(-h,cy-4*travel+.49*travel*travel)-bounce;
        c.save();c.translate(dx,dy);c.rotate(angle);c.translate(0,-cy);draw(a,b);c.restore();
      }
    }
    flame(c,p,amp,t){
      const hot=amp*this.heat;
      glow(c,'#ff7023',0,-141,79,81,.52+hot*.33);
      for(let j=0;j<5;j++){
        const x=9*(j-2),y=-109;
        const d=amp*(8*sin(t*5+j)+5*cos(t*12+j*2))+hot*(this.direction||1)*23;
        const h=27+35*ruido(j+4)+11*amp*sin(9*t+j*2)+hot*23;
        c.fillStyle=['#e93617','#ff8516','#ffd743','#ffbc36','#fff6ac'][j];
        c.beginPath();c.moveTo(x-11,y);
        c.bezierCurveTo(x-18,y-16,x+d,y-26,x+d-4,y-h);
        c.bezierCurveTo(x+d+19,y-h*.44,x+13,y-8,x+8,y);
        c.closePath();c.fill();
      }
      glow(c,'#fff298',0,-113,39,23,.73);
      if(amp)for(let i=0;i<6;i++){
        const v=(t*(.56+.4*ruido(i*12))+ruido(i))%1;
        rect(c,'#ffdf87',(ruido(i*33)-.5)*43+sin(t+i)*18*v,-140-v*86,1.9,4*(1-v));
      }
    }
    flag(c,p,amp,t){
      const d=p.x<1000?1:-1;
      c.save();c.scale(d,1);
      const y=-p.h*.84;
      if(p.k===0){
        // Estandarte de seda carmesim com borda e coroa de louros.
        rect(c,'#592227',0,y,146,5);rect(c,'#e7ac51',0,y,148,2);
        ellipse(c,'#ffcc76',147,y+2,7,4);
        const warp=u=>(6*sin(3.3*t+u*5)+10*sin(1.2*t-u*3)+this.heat*16)*u*amp;
        const l=55,w=79;
        for(let n=0;n<9;n++){
          const a=n/9,b=a+1/9,v=l+warp(a),q=l+warp(b),h=y+3+a*145;
          poly(c,'#9f1934',v,h,v+w,h,q+w,h+17,q,h+17);
          poly(c,'#5f102e78',v+8,h,v+21,h,q+22,h+17,q+9,h+17);
          for(const off of [3,w-5])line(c,'#e9b667',2,v+off,h,q+off,h+17);
        }
        const x=l+warp(1);poly(c,'#9f1934',x,y+147,x+w,y+147,x+w/2,y+185);
        line(c,'#f5c477',3,x+1,y+147,x+w/2,y+184,x+w-1,y+147);
        const mid=l+w/2+warp(.51);
        for(const sign of [-1,1])for(let j=0;j<8;j++){
          const a=j*.34-.97;ellipse(c,'#ffd186',mid+sign*21*cos(a),y+77+sin(a)*25,2.9,6,sign*(a-.52));
        }
        poly(c,'#ffd880',mid,y+51,mid+4,y+69,mid+12,y+74,mid+4,y+80,mid,y+92,mid-4,y+80,mid-12,y+74,mid-4,y+69);
      }else{
        // Viga de madeira com mísula e ponteira de bronze para a corda votiva.
        poly(c,'#45162c',18,y-15,329,y-24,310,y-4,24,y+5);
        line(c,'#b63820',6,23,y-7,319,y-16);
        line(c,'#ffd575',2,54,y-2,310,y-10);
        line(c,'#daecff',5,51,y-16,292,y-23,316,y-26);
        line(c,'#3e1323',12,33,y+54,114,y-4);
        line(c,'#c95527',4,33,y+53,114,y-5);
        rect(c,'#b47737',294,y-21,9,20);
        c.lineWidth=5;c.strokeStyle='#371e35';c.beginPath();c.moveTo(22,y);c.quadraticCurveTo(163,y+103,302,y-6);c.stroke();
        c.lineWidth=2;c.strokeStyle='#e1ad6c';c.stroke();
        for(let j=0;j<5;j++){
          const x=66+j*47,yy=y+48-.0027*(x-161)**2;
          c.save();c.translate(x,yy);c.rotate(.11+.12*sin(2.1*t+j)*amp+this.heat*amp*.17);
          if(j%2){
            line(c,'#301730',2,0,0,0,28);
            glow(c,'#ff8234',0,42,47,54,.45);
            ellipse(c,'#ba2a24',0,43,16,23);ellipse(c,'#ff9949',0,43,12,20);
            ellipse(c,'#ffda78',-2,42,6,20);
            for(const v of [20,61])rect(c,'#251629',-9,v,18,5);
            rect(c,'#d33232',-2,66,5,18);
          }else poly(c,'#ebe5dc',-5,0,5,0,9,13,1,13,6,26,-2,26,1,34,-10,32,-13,20,-6,20,-11,8,-3,8);
          c.restore();
        }
      }
      c.restore();
    }
    crystal(c,p,age,amp,t){
      const night=this.id===1;
      const color=night?'#63e5ff':'#ffad5e';
      const h=age<0?-61:-23;
      for(const a of [-1,1])poly(c,a===1?'#151731':'#384369',0,h-21,28*a,-28,39*a,0,0,0);
      line(c,color,2,-38,-1,0,h-17,38,-1);
      if(age>=0)return;
      const y=-126+sin(2*t)*5*amp;
      glow(c,color,0,y,75,96,.28);
      poly(c,color,0,y-59,24,y,0,y+48,-24,y);
      poly(c,night?'#3075b9':'#9e3842',0,y-53,17,y-2,0,y+40,-18,y-2);
      poly(c,'#fffac9',0,y-51,0,y+9,-17,y-3);
      line(c,'#13192f',5,-29,y-14,-33,y+5,0,y+54,33,y+5,29,y-14);
    }
  }
  V.Paisagens={create:id=>new Ambiente(id),bg,prepare};
})();
