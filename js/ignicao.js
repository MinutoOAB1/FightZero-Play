
/* Ignição. As 48 poses novas usam o mesmo relógio das técnicas. */
(() => {
  'use strict';
  const V=globalThis.V,old=V.novaPose;
  const sheets=V.inkSheets=V.poses.map((bank,id)=>{
    const boxes=V.inkBoxes[id];
    if(boxes?.length!==48)return [];
    bank.push(...boxes);
    return [0,1,2].map(n=>V.prancha('an'+id+n,id));
  });
  const phase=(seq,p)=>seq[Math.min(seq.length-1,Math.max(0,Math.floor(p*seq.length)))];
  const cycle=(seq,t)=>seq[Math.floor(t)%seq.length];
  const rise=[[28,29],[30,31],[31,30,29,16]];
  const strikes={
    light:[[16,17],[18],[18,19,19,16]],
    medium:[[20,20,21],[22],[22,23,19,16]],
    heavy:[[16,24,25],[26],[26,25,27,24,16]],launcher:rise,anti:rise,
    super:[[32,33,34,35,36,37,38,39,40,41],[42,42,43],[43,43,44,45,45,46,47]]
  };
  const windStrikes={...strikes,
    heavy:[[24,25,26],[27],[27,26,25,24,16]],
    super:[[32,33,34,35,36,37,38,39,40,41],[42,42,42,43],[43,44,44,45,46,47,47]]
  };
  function ink(f,time){
    const {move:m,state:s,t}=f, wind=f.id===3;
    if(m&&s==='attack'&&(!m.air||m.cost)){
      const a=(wind?windStrikes:strikes)[m.id];
      if(a){
        const d=t-m.startup;
        if(d<0)return phase(a[0],t/m.startup);
        if(d<m.active)return phase(a[1],d/m.active);
        return phase(a[2],(d-m.active)/Math.max(1,m.recovery));
      }
    }
    switch(s){
      case 'idle':{
        const tired=f.hp<=f.maxHp*.28;
        return cycle(tired?[4,5,6,6,5,7,4,4]:[0,1,2,2,3,3,2,1,0,0],time*(wind?8:6.8)*(tired?1.4:1));
      }
      case 'walk':return cycle([8,9,10,11],t/(wind?4:5));
      case 'guard':return f.vx?cycle([11,10,9,8],t/5):cycle([12,13,13,12],t/10);
      case 'guardLow':return 15;
      case 'parry':case 'block':return f.low?15:t<6?14:13;
      case 'crouch':return t<2?5:t<5?6:15;
    }
  }
  V.novaPose=(f,time)=>{
    if(sheets[f.id]?.length&&!Number.isInteger(f.study)){
      const n=ink(f,time);
      if(n!==undefined)return 132+n;
    }
    return old(f,time);
  };
  const heights=[245,248,251,249,240,224,211,241,246,243,245,247,244,242,237,183,
    244,243,242,242,232,236,232,237,252,248,249,251,189,222,246,266,
    246,251,256,261,225,238,239,225,232,237,237,236,207,196,243,247];
  const pivots={8:.53,9:.54,10:.55,11:.55,18:.45,22:.43,24:.49,25:.42,26:.33,27:.47,37:.49,38:.47,41:.44,42:.44,43:.44};
  const windSize={24:235,25:232,26:234,27:234,32:249,33:247,34:251,35:256,36:181,37:197,38:194,39:206,40:245,41:227,42:178,43:220,44:171,45:205,46:234,47:240};
  const windAnchor={18:.43,22:.42,25:.45,26:.27,27:.27,39:.44,40:.41,41:.41,42:.29,43:.4};
  const jump={40:8,41:34,42:59,43:27};
  V.drawInk=(c,f,n,opts)=>{
    const im=sheets[f.id][n>>4];
    if(!im?.naturalWidth)return false;
    const wind=f.id===3,[sx,sy,w,h,foot]=V.inkBoxes[f.id][n];
    const anchor=(wind?windAnchor:pivots)[n]??foot/w;
    const scale=(wind?windSize[n]??heights[n]*.955:heights[n])/h;
    const x=-anchor*w*scale;
    c.save();
    if(opts.mirrorSkin)c.filter='hue-rotate(144deg) saturate(1.2)';
    if(n>=32&&n<46&&V.prefs.effects){
      c.shadowColor=wind?'#baff83':'#ff7434';c.shadowBlur=10*V.prefs.effects;
    }
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(V.Prisma.fonte(im),sx,sy,w,h,x,2-h*scale-(wind?jump[n]||0:0),w*scale,h*scale);
    c.restore();
    return true;
  };
})();

