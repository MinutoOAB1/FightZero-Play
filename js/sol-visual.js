// Sol Azul • a simulação usa o espaço da Ignição. As trilhas, âncoras e
// partículas usam os pixels do plano original 1920 × 1080 da sala Prisma.
(()=>{
'use strict';
const V=globalThis.V,{min,max,abs,cos,sin}=Math;
const cap=x=>min(1,max(0,x)),smooth=x=>(x=cap(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
const sol=f=>f?.move?.id==='sol';
const images={};
for(const k of ['sol_novo','sol_recuo','sol_carga','reflexo_sol_novo','reflexo_sol_recuo','reflexo_sol_carga',
                'plasma0','plasma1','plasma2','cauda0','cauda1'])
  images[k]=V.prancha(k,0);
let engine,preparing;
// A matriz de cor do espelho é constante. Aplicá-la a cada quadro também
// na reflexão do piso custa duas superfícies intermediárias por jogador.
const mirrors=new WeakMap();
function mirror(sheet){
  let result=mirrors.get(sheet);
  if(!result){
    result=document.createElement('canvas');
    result.width=sheet.width;result.height=sheet.height;
    const ctx=result.getContext('2d');
    ctx.filter='hue-rotate(144deg) saturate(1.2)';
    ctx.drawImage(sheet,0,0);
    mirrors.set(sheet,result);
  }
  return result;
}
// Recriar a paleta depois da seleção final das pranchas. O espelho
// também pode ter sido escolhido após um combate com outro adversário.
function espelho(){
  for(const name of ['novo','recuo','carga']){
    const folha=V.Prisma.fonte(images['sol_'+name]);
    if(folha?.width)mirror(folha);
  }
}
function prepare(){
  if(!preparing)preparing=Promise.all(Object.values(images).map(im=>im.decode())).then(()=>{
    engine=V.criarPlasma(images);
    // Aquece os recortes e os caminhos de plasma antes da primeira carga.
    const c=document.createElement('canvas').getContext('2d');
    c.canvas.width=512;c.canvas.height=384;
    for(const [name,im] of Object.entries(images)){
      const sheet=V.Prisma.fonte(im);
      c.drawImage(sheet,0,0,512,384);
    }
    const h={x:252,y:190,frame:5,d:1,q:1,r:72,t:65,fade:1};
    engine.Flux.charge(c,h,false);engine.Flux.charge(c,h,true);
    engine.Flux.fly(c,{...h,age:9},75);
    engine.Choque.draw(c,{X:252,Y:190,x:1000,y:143,born:0,power:1},9);
    c.canvas.width=1;
  }).catch(e=>{preparing=null;throw e});
  return preparing;
}
const previous=V.drawFighter;
V.drawFighter=function(c,f,t,opts={}){
  if(!sol(f)||!engine)return previous(c,f,t,opts);
  const h=engine.gather(f);
  if(!h)return previous(c,{...f,state:'idle',move:null},t,opts);
  const {im,i,b,dx,scale,stretch}=h;
  const sheet=V.Prisma.fonte(images['sol_'+im]);
  c.save();
  const sx=(i%2)*627,sy=Math.floor(i/2)*627,x=dx-307*scale,y=-b*scale*stretch,w=627*scale;
  c.drawImage(opts.mirrorSkin?mirror(sheet):sheet,sx,sy,627,627,x,y,w,w*stretch);
  if(h.fade>.001&&V.Prisma.ligada()&&V.prefs.effects){
    // O tom do plasma independe da paleta do segundo jogador.
    c.globalCompositeOperation='lighter';
    c.globalAlpha*=h.fade*(.74+.73*h.q)/1.47*V.prefs.effects;
    c.drawImage(V.Prisma.fonte(images['reflexo_sol_'+im]),sx,sy,627,627,x,y,w,w*stretch);
  }
  c.restore();
};

// A visão normal continua sendo calculada em paralelo. Ao fim do golpe
// retomamos a posição atual dos dois jogadores, inclusive nos cantos.
function follow(arena,g){
  const a=g.active(0),b=g.active(1);
  if(!engine||!g.pulses||(!sol(a)&&!sol(b)&&!g.pulses.length&&!g.projectiles.some(sol)&&!arena.solView))return;
  const actors=[a,b],charging=g.transition||g.winner!=null?[]:actors.filter(f=>sol(f)&&!f.spent);
  const shots=g.projectiles.filter(sol),e=g.pulses.at(-1);
  const {world,S}=engine,base=arena.camera;
  const zoom=arena.cinema!==false&&V.prefs.cinema!==false;
  const wide=abs(a.x-b.x),near=smooth((wide-190)/270);
  const active=charging.length||shots.length||e&&g.frame-e.born<33;
  if(!active&&(!arena.solView||arena.solView.weight<.01)){
    arena.solView=null;return;
  }
  const home=world(base.x);
  const Z=arena.solView??={x:home,y:540,z:1,r:0,dark:0,focus:null,cut:-100,weight:0};
  const goal={x:home,y:540,z:1,r:0,dark:0};
  let focus=null,blend=.31;
  if(zoom&&charging.length&&!shots.length){
    const first=charging.length===1?charging[0]:a.t===b.t?actors[g.clashes%2]:a.t>b.t?a:b;
    const next=charging.length===2?actors[1-first.side]:null;
    const left=first.move.startup-first.t;
    const hero=next&&first.t>=32&&first.t-next.t<=45&&next.t>=6?next:first;
    const w=smooth((first.t-1)/18)*smooth((left-10)/14)*(.52+.48*near);
    if(w>.03)focus=hero.side;
    const cut=focus!==null&&Z.focus!==null&&focus!==Z.focus;
    if(cut)Z.cut=g.frame;
    const aim=world(hero.x)+hero.dir*32;
    Object.assign(goal,{x:mix(home,aim,w),y:mix(540,631,w),
      z:1+w*(.79+.25*hero.move.power),r:-hero.dir*w*(.052-.018*hero.move.power),dark:.8*w});
    blend=cut?1:left<24?.68:.38;
  }
  if(shots.length){
    goal.dark=.36;
    if(zoom&&shots.length===1){
      goal.z=1.055;goal.x+=max(-48,min(48,(world(shots[0].x)-home)*.13));
    }
    blend=.7;
  }
  if(e&&e.type!=='launch'){
    const age=g.frame-e.born,clash=e.type==='clash';
    if(age<(clash?29:14)){
      const v=1-smooth((age-(clash?7:0))/(clash?22:14));
      goal.dark=max(goal.dark,v*(clash?.58:.38));
      if(zoom){
        goal.z+=v*(clash?.21:.15);
        goal.x=mix(goal.x,world(e.x),v*(clash?.52:.19));goal.y+=v*(clash?59:32);
      }
    }
  }
  Z.focus=focus;
  Z.weight=active?min(1,Z.weight+.10):Z.weight*.69;
  for(const k of ['x','y','z','r','dark'])Z[k]+=(goal[k]-Z[k])*blend;
  // A arena inteira admite distâncias e saltos maiores que a sala.
  // No plano aberto os dois lutadores precisam caber dentro da margem.
  const q=smooth((Z.z-1.06)/.48);
  const fit=min(S/1.2,1310/max(wide,1),(base.y-(g.practice?233:176))/(max(a.y,b.y)+269));
  const scale=mix(fit,S/1.2,q);
  Z.camera={x:1000+(Z.x-960)/S,y:450+(891-Z.y)*Z.z/1.2,z:Z.z*scale};
}

function plan(arena,g,base,actors,fx,flash){
  const Z=arena.solView;
  if(!engine||!Z)return;
  const {gather,orb}=engine;
  const cam={...base,r:0},e=g.pulses.at(-1),clash=e?.type==='clash';
  const weight=arena.cinema?smooth(Z.weight):0;
  if(weight){
    for(const k of ['x','y','z'])cam[k]=mix(base[k],Z.camera[k],weight);
    cam.r=Z.r*weight;
    if(e&&arena.motion){
      const age=g.frame-e.born,shock=clash?max(0,age-7):age;
      const shake=(clash?(age<7?4:22):e.type==='launch'?10:16)*cap(1-shock/18)**2*arena.motion*weight;
      cam.x+=shake*cos(age*2.36)/engine.S;cam.y-=.61*shake*sin(age*3.85)*cam.z/engine.S;
    }
  }
  const hands=actors.map(gather),shots=g.projectiles.filter(sol).map(p=>orb(p,g));
  const dt=clash?g.frame-e.born-7:e?g.frame-e.born:99;
  const alpha=dt>=0&&dt<3?(1-dt/3)*(e.type==='launch'?.09:clash?.15:.21):0;
  const cut=weight*cap(1-(g.frame-Z.cut)/3)*.097;
  return {cam,hands,shots,clash,fx,flash,dark:Z.dark*fx,blink:max(cut,alpha)*flash*fx};
}
function lights(scene,g,list){
  const {S}=engine;
  const add=(x,y,power)=>list.push({x,y,power,sol:true,col:'#42baff'});
  for(const h of scene.hands)if(h?.fade>.01)add(1000+(h.x-960)/S,(891-h.y)/S,h.fade*(.74+h.q*.73));
  for(const p of g.projectiles)if(sol(p))add(p.x,p.y,1.22);
  for(const p of g.pulses){
    const dt=g.frame-p.born;
    if(p.type==='clash'&&dt<24)add(p.x,p.y,2.35*cap((24-dt)/15));
    else if(p.type!=='launch'&&dt<15)add(p.x,p.y,1.58*(1-dt/15));
  }
}
function tilt(c,cam,sky){
  if(!cam.r)return;
  c.translate(800,450);c.rotate(cam.r);
  if(sky){const pad=1+1.8*abs(cam.r);c.scale(pad,pad)}
  c.translate(-800,-450);
}
function paint(c,g,scene,front){
  const {S,Flux,Choque,ground,world,Y}=engine;
  const {hands,shots,clash,fx}=scene;
  c.save();c.translate(1000-960/S,-ground/S);c.scale(1/S,1/S);
  if(front&&fx&&V.Eclipse?.solar(c,g,scene)){c.restore();return}
  for(let i=0;i<hands.length;i++){
    const h=hands[i];if(!h||h.fade<=.001)continue;
    if(fx)Flux.charge(c,h,front);
    else if(front)Flux.glow(c,h.x,h.y,h.r*1.6,h.r*1.6,h.fade);
    if(fx&&!front&&h.fade>.06)Flux.ground(c,world(g.active(i).x),ground,230*h.fade+87*h.q,g.frame);
  }
  for(const p of shots){
    if(front)Flux.fly(c,p,g.turn);
    else if(fx)Flux.ground(c,p.x,ground,p.r*2.9,g.frame);
  }
  if(front&&fx)for(const p of g.pulses){
    const dt=g.frame-p.born,event={...p,X:world(p.x),Y:Y(p.y)};
    if(p.type==='clash')Choque.draw(c,event,dt);
    else if(dt<38&&!(clash&&p.type==='launch'))Flux.pulse(c,event,dt);
  }
  c.restore();
}
V.Sol={get elements(){return {engine,images}},prepare,espelho,follow,plan,lights,tilt,paint};
})();
