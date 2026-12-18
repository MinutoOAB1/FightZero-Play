
/* Ascensão. Nas sequências abaixo 0..99 são as quatro pranchas novas.
   Um índice negativo chama um desenho da Eclipse, contado de -1 a -32. */
(() => {
  'use strict';
  const V=globalThis.V;
  for(const id of [0,3])V.poses[id].push(...V.novaFrames[id]);
  V.closeups={};
  for(const id of [0,3]){
    const im=V.closeups[id]=new Image();
    im.src=V.asset('nova'+id);
  }
  const pick=(xs,u)=>xs[Math.min(xs.length-1,Math.max(0,Math.floor(u*xs.length)))];
  const frame=(xs,t,d)=>xs[Math.floor(t/d)%xs.length];
  const punch=[[25,26,27],[28,28,28],[27,29,25,0]];
  const cross=[[30,31,32],[33,33,33],[32,34,29,0]];
  const heel=[[35,36,37],[38,38,38],[39,36,35,0]];
  const sweep=[[40,41,42],[43],[42,41,44,22]];
  const rise=[[45,46,47],[48,48,-12],[49,-22,35,29]];
  const grab=[[60,-25],[61],[62,63,-26,64,54,4,0]];
  const forge=[[75,76,77,78],[79,79,-11],[33,32,34,75]];
  const rush=[[80,81,82],[83,83,83],[82,84,19,4,0]];
  const cyclone=[[75,76,77],[78,79,79],[78,39,35,29]];
  const slide=[[80,10,11],[42,-14,43],[42,84,44,4,0]];
  const spin=[[65,76,77],[82,79,83],[83,69,84,44,0]];
  const solar=[[85,86,87,88,89,90,91,92,93],[94,94,94,-31],[93,97,98,85,99,75]];
  const orbit=[[85,86,87,88,89,90,91,92],[93,94,95,96,92,93,94],[95,96,97,98,99,75]];
  const convergence=[[85,86,-29,87,88,89,90,91], [95,96,-30],[97,98,99,75]];
  const blades=[[85,86,87,88,89,90,91],[93,94,95,94,93],[96,97,98,99,75]];
  const sky=[[65,66,67],[68,69],[68,67,66,-7]];
  const flame={light:punch, medium:cross, heavy:heel, low:sweep, launcher:rise,anti:rise,
    special:forge, rush,skill:rise,throw:grab,super:solar,link:solar,team:convergence,assist:rush,alt:rise};
  const air={...flame,medium:[[30,31,32],[33,33,-10],[32,34,29]],heavy:cyclone,special:cyclone,
    rush:slide,skill:spin,anti:spin,assist:slide,alt:spin,super:orbit,link:orbit,team:blades};
  function motion(f,time){
    const {state,t,move:m}=f, swift=f.id===3;
    if(m&&(state==='attack'||state==='throw')){
      const anim=m.air&&!m.cost?sky:(swift?air:flame)[m.id]||punch;
      const age=t-m.startup;
      if(age<0)return pick(anim[0],t/m.startup);
      if(age<m.active)return pick(anim[1],age/m.active);
      return pick(anim[2],(age-m.active)/Math.max(1,m.recovery));
    }
    switch(state){
      case 'walk':return frame([5,6,7,8,9,-18,7,-19],t,swift?3:4);
      case 'guard':return f.vx?frame([20,5,8,7,6,5],t,5):frame([20,20,-6,20],t,9);
      case 'guardLow':return 23;
      case 'block':case 'parry':return f.low?(t<5?23:22):t<4?21:t<9?-21:20;
      case 'crouch':return t<3?22:t<6?40:frame([23,23,40,23],t,11);
      case 'jump':case 'fall':return t<2&&state==='jump'?15:f.vy>9?16:f.vy>3?17:f.vy>=-3?-7:f.y<48?19:18;
      case 'dash':return f.vx*f.dir<0?pick([21,24,24,18,19],t/12):pick([10,11,12,13,-20,14],t/12);
      case 'enter':return t<3?12:t<6?14:t<9?19:t<11?22:0;
      case 'exit':return t<3?10:t<6?11:13;
      case 'hit':
        if(f.y>10||f.vy>3)return t<3?52:t<7?55:f.vy>0?-27:56;
        if(f.remaining<=3)return 50;
        return f.lastDamage<74?(t<4?53:54):t<4?51:t<9?52:-8;
      case 'ko':case 'knockdown':
        if(f.y>0)return f.vy>0?55:56;
        if(state==='knockdown')return f.remaining<4?19:f.remaining<9?59:t<3?57:58;
        return t<4?51:t<8?52:t<13?55:t<17?56:t<21?57:58;
      case 'win':return pick([0,70,71,72,73,74,74],t/68);
      default:{
        const tired=f.hp<=f.maxHp*.28;
        const pace=(swift?1.27:.83)*(tired?1.36:1);
        return frame([0,1,2,2,1,0,3,4,4,3],time*pace+f.id*.3,.123);
      }
    }
  }
  V.novaPose=(f,time)=>{
    if(Number.isInteger(f.study))return f.study;
    const n=motion(f,time);
    return n<0?-1-n:32+n;
  };
  // Altura por pose em unidades da arena. O pé no chão é a referência,
  // mesmo quando um chute ou o tecido aumenta a largura da silhueta.
  const height=[
    244,249,253,244,239, 248,248,245,244,245, 214,209,207,208,192, 171,222,264,214,178, 230,226,198,175,218,
    244,244,243,244,244, 238,233,236,239,242, 248,248,245,245,243, 182,176,174,153,193, 182,224,250,278,242,
    241,244,232,216,195, 218,183,140,87,181, 226,226,232,268,205, 204,221,223,207,191, 261,259,266,265,278,
    246,245,240,226,221, 200,205,210,229,181, 249,246,254,259,268, 232,228,227,233,228, 216,211,215,187,252
  ];
  const windHeight={16:236,36:246,54:202,69:215,74:264,78:247,79:249,81:216,82:243,83:170,90:233,91:205,92:182,93:204,94:195,95:188,96:198,97:185,98:227,99:264};
  // Apoio manual para trajetórias aéreas e poses em ataque.
  const firePivots={10:.52,11:.50,12:.51,13:.49,14:.46,16:.51,17:.54,18:.52,24:.55,
    27:.49,28:.43,32:.49,33:.41,36:.43,37:.4,38:.29,39:.4,42:.38,43:.28,49:.48,
    55:.53,56:.5,57:.5,58:.54,60:.44,61:.4,64:.45,66:.54,67:.53,68:.37,69:.32,73:.54,
    78:.51,79:.43,81:.5,82:.49,83:.4,91:.47,92:.45,93:.42,94:.39,95:.47,96:.42,97:.46};
  const windPivots={...firePivots,10:.46,16:.45,17:.46,18:.52,24:.49,36:.42,37:.4,38:.22,39:.43,43:.21,49:.41,
    61:.38,66:.49,67:.52,68:.32,69:.5,73:.48,77:.44,78:.27,79:.32,80:.49,81:.4,82:.45,83:.39,84:.48,
    90:.43,91:.47,92:.5,93:.35,94:.31,95:.34,96:.51,97:.5,98:.5};
  const lift={12:10,13:6,24:13,49:9,55:18,56:24,66:8,67:11,68:22,69:25};
  const windLift={...lift,69:6,82:12,83:44,90:5,91:22,92:52,93:40,94:37,95:42,96:19};
  V.novaDraw=(c,f,n,im,opts)=>{
    const swift=f.id===3, [sx,sy,w,h,foot]=V.novaFrames[f.id][n];
    const hh=swift?(windHeight[n]||height[n])*.955:height[n];
    const sc=n===58?(swift?290:307)/w:Math.min(1.28,hh/h);
    const center=(swift?windPivots:firePivots)[n]??(foot/w);
    const advance=f.phase==='active'&&!f.move?.air?(n===28?14:n===33?17:n>=75?15:9):0;
    c.save();
    if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    if(n>=85&&V.prefs.effects){
      c.shadowBlur=8*V.prefs.effects;c.shadowColor=swift?'#aeff86':'#ff8b43';
    }
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
    c.drawImage(V.Prisma.fonte(im),sx,sy,w,h,advance-center*w*sc,2-h*sc-((swift?windLift:lift)[n]||0),w*sc,h*sc);
    c.restore();
  };
})();

