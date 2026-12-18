/* Arte vetorial do elenco. Os ossos terminam nas mãos e nos tornozelos,
   preservando os apoios enquanto a postura e a antecipação mudam. */
(() => {
  'use strict';
  const V = globalThis.V ||= {};
  const ink = '#100f23', night = '#212037', steel = '#464e6c', snow = '#fff5de';
  const {sin, cos, PI, hypot, atan2, sqrt} = Math;
  const lerp = (a, b, t) => a + (b-a)*t;
  const sat = t => Math.max(0, Math.min(t, 1));
  const ease = t => sat(t)**2*(3-2*sat(t));
  const mix = (a, b, t) => a.map((x, i) => lerp(x,b[i],t));
  const curves = new Map();
  let c;
  function art(d, color, width = 0, edge = ink) {
    if (!curves.has(d)) curves.set(d, new Path2D(d));
    const path = curves.get(d);
    if (color) { c.fillStyle=color; c.fill(path); }
    if (width) { c.strokeStyle=edge; c.lineWidth=width; c.stroke(path); }
  }
  function poly(color, w, ...points) {
    c.beginPath();
    c.moveTo(points[0],points[1]);
    for (let i=2; i<points.length; i+=2) c.lineTo(points[i],points[i+1]);
    c.closePath(); c.fillStyle=color; c.fill();
    if (w) {c.lineWidth=w; c.strokeStyle=ink; c.stroke();}
  }
  function disk(x,y,r, color, edge, width=2) {
    c.beginPath(); c.arc(x,y,r,0,PI*2); c.fillStyle=color; c.fill();
    if (edge) { c.lineWidth=width; c.strokeStyle=edge; c.stroke(); }
  }
  function at(x,y,angle=0,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy);
  }
  const end = () => c.restore();
  function joint([ax,ay], [bx,by], length, bend) {
    const dx=bx-ax, dy=by-ay, d=hypot(dx,dy)||1;
    const offset=bend*sqrt(Math.max(0,length*length-d*d*.25))/d;
    return [ax+dx*.5-dy*offset,ay+dy*.5+dx*offset];
  }
  function bone([x,y], [tx,ty], size, width=1) {
    const dx=tx-x, dy=ty-y;
    at(x,y,atan2(-dx,dy),width,hypot(dx,dy)/size);
  }
  const palettes = [
    // Pele e sombra, cabelo e sombra, luz, cor da equipe, sombra da cor.
    ['#fda45d','#a74839','#2d2945','#100e23','#ffc755','#ff392a','#a1112b'],
    ['#be755f','#683c4e','#edfaff','#71aecf','#a6ffff','#21ddff','#1766ab'],
    ['#a7563e','#592a38','#342036','#160e22','#fff489','#ffb52b','#a34d22'],
    ['#ffc791','#d97057','#82ffbf','#139c85','#efff56','#2af89d','#106a6c'],
    ['#ffd6b6','#bb686b','#d5adff','#7151ac','#ffe3ff','#aa59f7','#4e2687'],
    ['#d28450','#814042','#523356','#21172d','#ffffe3','#ff3781','#b22063']
  ];
  const alt = [['#43dfff','#265baf'],['#ff697f','#923659'],['#93ebea','#336ba2'],['#ff7d2c','#a3361a'],['#54ffae','#137670'],['#64b9ff','#4135cd']];
  function head(id, p, hurt, yell, sway) {
    const [skin,dark,hair,shade,light,a,b]=p;
    if(id===5) {
      for(const side of [-1,1]) {
        at(side<0?-17:12,-17,side*.35,side,1);
        disk(0,-4,13,shade,ink,2.6);
        art('M-9-11Q3-22 10-7L5-10L7-4Q3-10-9-11Z', hair);
        art('M-12-3L-9 2L9 4L12-2L9 8L-9 7Z',a,1.6);
        art('M11 0L18-20L18 1L13 9Z',snow,2);
        end();
      }
    }
    art('M-16 14L-22-3Q-24-23-4-24Q18-25 19-8L16 4L20 12L6 14L-4 24L-9 18L-18 20Z',shade,2.5);
    art('M-15-10Q-1-27 15-14L17-6L16 0L21 6L17 7L16 14L11 21L-1 17L-10 10L-15 9Z',skin,2.6);
    art('M-13-6L16-11L17-6L10-5L6-1L4-4L-3-3L-7 5L5 17L12 19L10 21L-3 17L-13 6ZM15 4L19 6L14 8Z',dark);
    art('M2 6L8 8L4 9Z',snow);
    art('M-8 1Q-16-5-15 3Q-14 10-8 10',skin,1.7);
    art('M-12 2L-9 4L-11 7',null,1.6,dark);
    if(id===1 || id===3 || id===5) {
      disk(-11,10,2.8,id===5?'#ffcb68':a,ink,1.2); disk(-11,10,1.3,light);
    }
    if(id===5) {
      art('M-9-6L15-8L22-6L21 3L15 8L1 8L-10 3Z',ink,1.8);
      art('M-4-4L20-5L17 3L10 6L1 4Z',a);
      art('M-2-2L8-2L3 3ZM10-2L18-2L12 3L14 0Z',light);
      disk(-10,-1,5,'#abbce2',ink,1.8); disk(-10,-1,2.5,a);
    } else {
      if(hurt) art('M2-1L14 3L4 3',ink,1);
      else {
        art('M0-3L15 0L13 5L6 5Z',snow,1.3);
        disk(11.2,1.9,3.1,id===0||id===2||id===3?'#ffcf5c':a,ink,1.3); disk(12.2,1.8,1.3,ink); disk(10,1.5,1,snow);
        art('M-2-4L15-1L14 1L5 0L7 3Z',ink);
      }
      art('M0-7L15-3L13-1L2-4Z',ink);
    }
    if(id===0) {
      art('M5 3L1 9L2 9L-3 15L0 10L-1 10Z','#9f2633');
    }
    if(id===2) {
      art('M-8-1L1 9L12 7L20 9L19 18L13 28L9 24L8 28L-3 23L-10 11Z',shade,2);
      art('M-4 12L2 16L2 14L11 23L6 22Z',hair);
      art('M1 1L4 4L11 5L5 6L1 10L2 6L-2 4L2 4Z','#762031');
    }
    if(id===4) {
      art('M-11 2L16 6L20 8L17 17L9 23L-5 19Z',ink,2);
      art('M-5 7L10 10L17 8L13 13Z',steel);
      art('M-4 10L7 16L9 20Z',a);
    } else if(yell) {
      art('M6 11L17 10L15 16L7 15Z',ink,1); art('M7 12L15 11L13 13Z',snow);
    } else if(id===3) art('M4 10Q11 12 16 9Q10 18 4 10Z',snow,1.4);
    else art(id===5?'M6 9L11 11L15 10':'M7 12L12 10L16 11',null,1.45,id===2?snow:ink);
    const haircuts = [
      ['M-14 3L-25 2L-20-2L-32-8L-21-10L-36-23L-16-19L-21-31L-4-25L-6-35L4-28L14-33L13-26L26-24L20-18L29-16L20-12L20-4L12-11L8-6L3-13L-3-4L-3-10L-7 4L-10-2Z',
       'M-28-20L-13-16L-16-24L-3-19L0-26L7-21L18-24L11-19L19-19L11-14L-6-13L-16-6L-15-11Z',
       'M-18-26L-2-21L-4-30L10-22L16-15L10-17L9-9L4-17L3-14L-3-18Z'],
      ['M-15 8L-21 8L-19 2L-25-1Q-29-30-4-29Q18-30 25-16L19-18L23-5L16-10L17-3L7-16Q1-5-1 13L-6 8L-4 21L-14 14L-8 15L-10 0L-7-7L-13-1L-15-4Z',
       'M-22-5Q-24-25-5-26L-13-19Q0-29 14-22L6-22L18-11L7-19L-1-9L-7 7L-5-14L-19 0L-15-10Z',
       'M-4-23L-11-12L3-22L-2-14L9-22Z'],
      ['M-17-4L-22-15L-19-19L-21-27L-12-26L-10-31L-6-28L1-32L2-28L13-29L12-26L19-27L15-21L19-19L13-13L0-13L-7-5L-7 1L-13-10Z',
       'M-16-22L-5-25L-5-20L1-26L11-24L5-19L-9-15L-9-10L-16-12Z',
       'M-15-12L-4-17L-13-7L-13-10Z'],
      ['M-12 14L-22 12L-17 8L-31 10L-25 0L-32 0L-24-8L-33-12L-26-14L-26-23L-17-21L-18-30L-10-26L0-37L0-28L12-31L10-26L23-26L19-20L28-13L20-13L22-6L15-11L13-6L6-12L5-8L0-5L-2 8L-8 1L-7-5L-13 1L-10 9L-15 8Z',
       'M-23-17L-12-15L-15-24L-9-21L-3-30L-3-23L5-26L3-22L17-24L14-19L21-15L8-17L9-11L1-14L-4-3L-6-10L-19 0L-15-9L-26-6Z',
       'M-16-11L-13-17L-8-17L-11-11ZM-10-12L-7-17L-4-17L-6-12Z'],
      ['M-17 3L-23 10L-24-6Q-25-27-7-25Q9-33 22-17L29-15L21-13L24-1L16-10L16-6L9-14L1-3L4 9L-6-1L-7 13L-13 31L-14 7L-10-5Z',
       'M-21 0Q-22-20-7-22L-12-15Q3-32 19-17L12-20L18-11L8-19L-1-9L0-1L-5-11L-12 19L-8-16Z',
       'M-13-18L-7-21L-11-14L2-20L-6-12Z'],
      ['M-14-1L-21-9Q-17-29 1-25L4-29L7-23L14-25L21-11L13-14L15-9L5-11L1-15L-7-6L-6-13Z',
       'M-17-11Q-12-24-1-22L-4-17L4-21L13-20L16-14L6-17L8-14L3-15L3-19L-9-12L-7-17Z',
       'M-7-11L2-23L-2-13L-3-17Z']
    ][id];
    art(haircuts[0],shade,2.7); art(haircuts[1],hair); art(haircuts[2],id===3||id===4?light:a);
    if(id===0) {
      art('M-20-15Q-24-10-33-14L-22-7Q-24-3-33-3Q-25 2-20-1L-23 7L-16 5L-16 13L-10 1L-14 2Z',shade,1.5);
      art('M5-21Q16-22 20-15L22-7L15-13L18-7Q10-9 6-14Q9-9 8-6L1-12Q-1-3-6 1Q-3-5-3-13Z',shade);
      art('M9-20Q20-21 22-9L18-13Q19-7 22-5Q13-7 11-15L7-16L10-10Z',a);
      art('M14-18L19-15L14-16L17-10L12-16Z','#ffac72');
      art('M-18-28L-9-24L-13-25L-7-18L-13-21ZM-31-20L-17-17L-25-17Z','#956175');
    } else if(id===1) {
      art('M-8-21Q2-31 17-23Q8-23 5-14ZM-20-15Q-15-21-6-21L-13-19Z',ice);
      art('M4-20Q-5-19-6-4L-11-3Q-9-20 4-20Z',hair);
      at(-11,12,sway*.22);
      crest(0,5,5,a,light); end();
      art('M-18-26L-22-20L-23-11L-16-18Z','#ffcb61',1.3);
    } else if(id===2) {
      art('M-15-2L-11-11Q-3-16 8-12L-1-9L-7 0L-9-4Z',dark);
      art('M-15-6L-1-13L-7-9Z',skin);
      art('M-2-7L6-6L16-2L10-1L3-2Z',ink);
    } else if(id===3) {
      art('M-23-13Q-32-4-35 7L-27 2L-28 12L-20 8L-22 16L-15 14L-13 19L-10 7L-17 5L-13-6Z',shade,1.8);
      art('M-23-15Q-22-20-11-20Q-17-13-11-7Q-23-8-25 8L-26-1L-31 1ZM6-18Q-5-16-3 0Q-4-9 8-9Z',hair);
      art('M-19-7L-19 3L-16 8L-21 6L-23 14Q-27 2-19-7Z',hair);
      art('M-18-22L-7-23L-16-18ZM4-25L14-24L4-22L8-23ZM-24-11L-17-13L-24-8Z',ice);
    } else if(id===4) {
      at(-3,-12,sway*.15);
      art('M0-9Q-14-5-10 18Q-6 32-16 41Q-1 35-5 17Q-9 0 0-9Z',hair,1.4);
      art('M-8 10Q-11-3-1-9L-6-1Z',light);
      end();
      art('M7-19L21-4L21-9L25-4Q21-18 8-24Z',hair,1.6);
      art('M11-21Q19-19 21-9Z',light);
    } else {
      art('M-9 3L-8-5L7-3L19-9L21-6L17-4L-7-1Z',a);
      art('M-7-9Q-4 1-9 16Q-10 22-9 31L-7 17Q-1 2-7-9Z',shade,1.6);
      art('M-10 1L-6 7L-9 5Z',hair);
    }
  }
  const ice='#d7f5ff', slate='#7e85a9', silk='#f8f5ff', plum='#702878';
  function crest(x,y,size,color,light) {
    at(x,y,0,size/10);
    art('M0-11L9-1L0 12L-9-1Z',color,2.1);
    art('M0-8L5-1L0 6L2-1L-5-1Z',light);
    end();
  }
  function tail(x,y,t,n,length,width,base,shadow,rim,bend) {
    // Bordas de tecido com defasagem ao longo da ponta livre.
    const top=[], middle=[], bottom=[];
    for(let i=0; i<=n; i++) {
      const k=i/n, wave=sin(t-k*5), r=width*(1.05-k*.28+k*.24*wave);
      const u=x-length*k, v=y+(sin(t-k*5)*.85*width+5)*k+bend*k*k;
      top.push(u,v-r); middle.push(u,v+r*(i%2?-.15:.4));
      bottom.unshift(u,v+r);
    }
    const cut=[x-length*.81,y+bend*.78+width*.15+sin(t-4)*width*.7];
    poly(base,2.7,...top,...cut,...bottom);
    poly(shadow,0,...middle.slice(0,-2),...cut,...bottom.slice(2));
    poly(rim,0,top[0],top[1],...top.slice(2,-2),top[4]+5,top[5]+3);
  }
  function cape(id,p,t,wind,tilt,height) {
    const [, ,hair,shade,light,a,b]=p;
    // O tecido acompanha o tronco, com folga para escoar sobre o piso.
    const hem = Math.max(0, 1.8 - (height+Math.sin(tilt)*92)/56);
    switch(id) {
      case 0:
        tail(-6,-76,t+.6,7,105+15*wind,7,b,'#65182e',a,42-45*wind);
        tail(-5,-82,t,9,131+17*wind,11,a,b,'#ff9344',12-32*wind);
        break;
      case 1:
        at(-15,-112,-.15+.067*sin(t*.67)+.12*wind);
        art('M1 6Q-22-7-46 20Q-68 48-87 49L-78 47Q-93 62-110 62L-83 68L-103 75Q-64 77-44 55L-48 68L-19 31L-13 39L-10 13Z',shade,2.4);
        art('M-6 2Q-35-23-66 6Q-95 33-127 33Q-100 39-92 33Q-106 44-119 42Q-83 53-52 27L-63 38L-30 17L-22 21L-13 10Z',hair,2.6);
        art('M-8 3Q-40-8-69 21L-66 14L-89 28Q-65 23-57 17L-68 31L-37 11Z',ice);
        art('M-28 21Q-71 67-95 66Q-65 72-32 48L-36 50Z',hair);
        art('M-18-1L-12-17L-2-8L-4 11L-15 13Z',a,2.5);
        end();
        tail(-9,-7,t+1,9,103,13,b,night,ice,87-66*wind-41*hem);
        tail(-6,-4,t,8,76,11,silk,slate,a,95-45*wind-41*hem);
        break;
      case 2:
        at(-31,-49,.3);
        art('M-32-31L4-34L16 15L-11 35L-25 29L-40 6Z',b,3);
        art('M-32-28L-6-31L-14-16L-18 18L-24 22L-37 5Z',a);
        art('M-27-30L-13-32L-30-24L-35 3L-31 10L-37 5Z',light);
        art('M-31 3L-16-7L-16-2L-26 5L-20 17L-24 14Z',ink);
        end();
        break;
      case 3:
        tail(-10,-5,t,8,96,4,light,b,snow,49-48*wind-15*hem);
        tail(-9,-6,t+2,8,72,4,a,b,snow,37-47*wind-15*hem);
        break;
      case 4:
        tail(-7,-64,t,8,74,19,hair,shade,light,67-65*wind);
        tail(-10,-96,t+1,9,91,17,hair,shade,light,51-56*wind);
        tail(-4,-95,t+.4,7,59,8,shade,b,light,66-68*wind);
        tail(-8,-7,t,8,107,15,plum,b,a,87-70*wind-42*hem);
        tail(-7,-5,t+1,8,88,13,b,night,light,95-64*wind-42*hem);
        break;
      case 5:
        at(-47,-54,-.2);
        art('M9-5L-4 48L-14 31L-8-16Z',night,3);
        art('M0-15L-22-46L-17-7L-24-8L-10 17L-4 16L10 8L10-14Z',slate,3);
        art('M0-13L-19-37L-14-2L-20-5L-13 8L1 3Z',silk);
        art('M-2-11L-13-25L-10-7L-7-4L-8-11Z',a);
        art('M-8 4L-11 23L0 6Z',a);
        disk(6,-5,10,steel,ink,2.3);disk(6,-5,6,a);disk(6,-5,3,light);
        end();
        break;
    }
  }
  function body(id,p) {
    const [skin,dark,,,light,a,b]=p;
    art('M-11-89L12-89L11-74L24-70L3-44L-20-69L-12-73Z',dark,2.5);
    art('M6-86L9-84L10-72L18-67L12-54L9-64Z',skin);
    const suit='M-8-77L-27-73L-34-58L-30-41L-26-38L-20-16L-24 1L-6 12L17 6L20-8L18-26L28-48L25-68L8-74Z';
    art(suit,night,3);
    art('M-24-48L-2-36L-6-22L-2-14L-20-19L-17-25L-21-37Z',ink);
    switch(id) {
      case 0:
        art('M-28-68L-16-74L-13-45L-4-31L-23-42L-23-50L-31-48Z',steel);
        art('M-4-69L8-30L26-64L17-72Z',dark,2.4);
        art('M2-65L18-67L22-62L16-48L9-43Z',skin);
        art('M-17-58L-4-71L6-38L7-27L-9-53L-11-42Z',steel);
        art('M26-62L12-29L18-35L17-22L24-38Z',steel);
        art('M-14-64L7-26L-5-56ZM24-63L9-26L17-37Z',a);
        art('M-17-31L1-20L13-23L-4-15Z',steel);
        art('M-24-74L-21-88L-10-86L6-81L21-80L21-72L12-63L14-57L-9-65L-27-64Z',a,2.6);
        art('M-22-75L8-70L21-78L12-65L11-60L-5-67L-22-66L-14-71Z',b);
        art('M-20-85L3-80L17-79L-2-74Z','#ff955b');
        break;
      case 1:
        art('M-13-75L-18-96L-6-91L5-83L18-85L26-67L31-48L20-37L11-15L18 3L5 18L-14 10L-12-8L-15-24L-26-64Z',silk,2.4);
        art('M-14-84L-1-73L11-52L22-76L13-79L9-71L6-81L-13-91Z',slate);
        art('M-26-67L-6-53L2-32L12-27L26-43L14-36L12-19L17 1L8 11L-2-2L-21-9L-17-27Z',night,2);
        art('M-16-61L10-31L-4-54ZM13-19L24-43L15-38Z',a);
        art('M-16-26L5-19L-5-17L0-12L-20-18Z',steel);
        crest(11,-52,8,b,light);
        break;
      case 2:
        art('M-34-70L-14-78L-4-71L13-71L21-75L35-63L38-43L27-20L19-12L-23-15L-33-37L-42-48Z',b,3);
        art('M-31-68L-12-73L-7-65L17-62L23-69L31-61L35-46L22-34L10-39L-6-35L-29-46Z',a,2.3);
        art('M-25-66L-13-69L-4-62L17-60L25-65L19-56L-9-58L-14-64Z',light);
        art('M-29-46L-4-35L14-38L26-32L16-26L5-29L-3-24L-20-29Z',ink);
        art('M-23-38L-7-32L6-34L-3-28L-17-31ZM12-33L28-31L30-37L24-35Z',light);
        art('M-18-26L-6-23L19-24L25-20L17-16L-13-17Z',a);
        crest(10,-48,11,b,light);
        break;
      case 3:
        art('M-20-31L22-35L16-23L18-6L-20-5L-16-22Z',dark,2.2);
        art('M-10-26L21-31L14-21L17-8L-3-8L-11-13L3-16Z',skin);
        art('M-22-82L-7-85L4-72L18-83L27-66L34-49L25-38L28-26L11-30L8-40L8-28L-18-25L-32-33L-25-41L-35-61Z',night,2.8);
        art('M-21-76L-4-81L2-75L-3-60L4-45L-17-55L-27-44L-24-52Z',steel);
        art('M-22-83L6-65L16-74L9-51L-1-60L-7-72Z',a);
        art('M-15-69L-12-65L-14-37L-22-40ZM19-76L24-74L31-48L27-42Z',light);
        art('M-20-37L7-34L10-30L-18-28L-27-33Z',a);
        break;
      case 4:
        art('M-23-75L-11-83L8-64L22-79L29-61L20-27L20-3L30 31L13 27L4 7L-9 41L-34 51L-32 42L-40 43L-20-9L-36-69Z',b,3);
        art('M-14-80L12-65L22-73L9-15L3-8L-19-58Z',ink,2);
        art('M3-66L14-62L15-53L7-32L0-43L3-50L-11-71Z',dark);
        art('M2-60L12-60L13-52L8-43Z',skin);
        art('M-31-66L-27-78L0-36L-15-47L-8-25L-25-42L-19-40ZM25-70L12-19L23-44L21-48L27-56Z',a);
        art('M-27-78L-18-68L7-20L-19-56ZM23-77L27-70L16-45Z',p[2]);
        art('M-16 6L2 4L-11 30L-24 40ZM18 5L23 25L16 22Z',a);
        crest(8,-34,5,a,light);
        break;
      case 5:
        art('M-27-71L-11-76L6-67L20-73L31-57L33-43L21-34L13-18L-12-21L-26-33L-34-59Z',slate,2.6);
        art('M-24-71L-10-73L8-62L19-70L29-53L30-46L12-40L-15-51L-20-45Z',silk);
        art('M-21-56L-9-60L9-47L23-58L28-57L13-45L-8-54L-8-46Z',a);
        art('M-26-45L7-34L26-40L20-31L13-20L-8-22L-20-31Z',night,2);
        art('M12-29L17-15L20-9L-18-12L-16-20Z',steel);
        disk(9,-38,8,a,ink,2.1);disk(9,-38,4,light);
        break;
    }
    art('M-23-14L1-8L20-14L22-3L1 3L-24-3Z',id===3?light:id===2?night:a,2.2);
    art('M-23-9L0-5L19-10L18-5L3 0L-22-4Z',id===3?a:b);
    crest(6,-6,6,ink,light);
    if(id===0 || id===2) {
      art('M-10-7L-21 24L-31 26L-19-6Z',id===2?a:b,2.1);
      art('M-14-7L-11 19L-22 31L-21 18Z',a,2.1);
    }
  }
  function leg(id,p,hip,foot,angle,far,ground) {
    const [,,,,light,a,b]=p;
    const broad=id===2, white=id===3||id===5, loose=id===3||id===0||id===4;
    const cut = [1,.8,1.23,.95,.96,.85][id];
    if (ground && foot[1]>=-24 && angle<0) {
      angle=-angle;
      foot=[foot[0],Math.min(foot[1],-10*cos(angle)-27*sin(angle))];
    }
    const knee=joint(hip,foot,broad?62:61,-1);
    if(ground) knee[1]=Math.min(knee[1],broad?-21:-18);
    const ankle=foot.slice(0,2);
    const cloth=white?(far?slate:silk):(far?ink:night);
    const bright = white?ice:id===4?b:steel;
    bone(hip,knee,60,cut);
    if(loose) {
      art('M-17-6L11-9L19-1L19 15L22 19L20 28L24 36L22 51L16 48L20 57L10 63L-12 66L-20 57L-17 54L-24 51L-20 40L-22 22Z',cloth,3.2);
      art('M20 31L16 18L18 11L16-1L10-6L3 13L-8 40L9 26L6 34L21 19L15 35L7 43L12 42L20 47L8 46L-5 53L7 54L17 50L21 38Z',white?slate:bright);
      art('M-18 10L-12 26L-4 16L-14 40L-21 46L-10 45L-17 51L-7 58L-16 57L-13 62L-18 58L-14 54L-20 49Z',white?steel:ink);
      art('M-15 0L-22 37L-15 32L-10 17L-8 24L-3 12L-5-1Z',id===3?steel:ink);
      if(id===3) {
        art('M-14 0L-8 1L-18 29ZM-13 31L-8 22L-9 34L-19 40Z',light);
        art('M-19 47L-7 36L-11 48L-6 52L-15 54Z',a);
      }
      if(id===0) art('M-13 4L-16 22L-8 9L-10 21L-3 4Z',b);
    } else {
      art('M-14-6Q-21 20-11 44L-13 56L-8 67L10 65L15 50L14 36Q22 16 14 1L6-8Z',broad?night:cloth,3.1);
      art('M4 0L13 6L14 28L6 45L4 29L-5 34L6 16Z',white?slate:steel);
      art('M-14 11L12 6L17 10L14 15L-10 23L-15 19Z',a,2);
      art('M-14 12L11 8L-10 18L-14 18Z',b);
      if(broad || white) {
        art('M-17 6L5-5L19-2L23 29L12 49L-7 50L-14 40Z',broad?b:slate,2.5);
        art('M-14 8L4-2L16 0L20 25L13 35L-2 38L-9 34Z',broad?a:silk);
        art('M-10 12L14 3L13 6L-6 15L-2 27Z',broad?light:a);
        art('M-8 38L10 39L15 35L9 44L-5 45Z',ink);
      }
    }
    end();
    bone(knee,ankle,59,cut);
    art('M-11-3L10-4L14 8L13 28L10 35L9 57L-9 61L-16 22Z',id===1?slate:night,3);
    art('M-10 6L2 10L0 46L-11 29Z',steel);
    if(id===0 || id===4 || id===3) {
      art('M-17 0L15-5L17 10L7 17L-13 12Z',id===3?light:a,2.6);
      art('M-15 2L8 2L11 6L-13 9Z',b);
      if(id===0 || id===4) {
        art('M-12 13L14 18L8 44L-12 48Z',slate,2.3);
        art('M-9 14L13 21L1 23L-5 21L9 26L2 30L-2 31L9 32L9 36L-2 37L9 39L8 42L-3 44L-8 35L-3 29Z',silk);
      } else {
        art('M-11 18L12 14L5 30L6 25L-3 37L-8 36Z',a);
        art('M-10 14L4 22L-6 20L-2 26L-12 20Z',light);
      }
    } else {
      art('M-15-5L10-13L18-6L17 21L9 36L9 49L-12 45L-18 21Z',broad?b:slate,2.9);
      art('M-15-1L10-10L15-4L14 19L7 33L-3 26L-12 21Z',broad?a:silk);
      art('M-9 0L8-7L11-4L-3 4L-1 15L4 19L-3 17Z',broad?light:a);
      art('M-14 21L-2 28L8 35L-7 31Z',ink);
      crest(7,9,6,b,light);
    }
    end();
    at(...ankle,angle,broad?1.2:id===1?.92:1,1);
    art('M-10-11L9-12L13-3L25 1L29 5L28 10L-14 10L-14 1Z',ink,2.3);
    art('M-10-9L6-9L11-2L22 1L26 5L15 5L7 0L-8 2L-11-1Z',white||id===1?silk:broad?a:steel);
    art('M-11-4L-2-3L6-7L12-3L5-2L-1 1L-9 1Z',a);
    art('M-12 5L2 7L24 5L27 8L-12 8Z',id===3?light:broad?b:snow);
    end();
  }

  function fist(id,p,open) {
    const [skin,dark,,,light,a,b]=p;
    if(open==='point') {
      art('M-9-8L-10 6L-6 12L1 13L3 29L7 31L10 27L10 6L14 5L14 1L8-4L7-9Z',steel,2.4);
      art('M-8-5L5-6L8-2L1 8L-7 6Z',a);
      art('M5 11L7 9L8 27L5 26ZM-6-3L4-4L-6 0Z',light);
      art('M2 11L8 8M4 19L9 18M-7 5L2 7',null,1.6);
      return;
    }
    if(open) {
      art('M-9-9L-9 2L-7 6L-7 20L-4 22L-1 18L1 23L5 21L6 15L9 18L11 15L9 8L14 10L17 7L12-1L6-6L7-10Z',id===5?steel:dark,2.4);
      art('M-7-6L-6 2L-5 18L-3 14L-3 3L1 8L3 20L5 12L4 1L9 13L8 3L14 8L10 0L5-5Z',id===5?ice:skin);
      art('M-9-8L6-8L8 0L-4 5L-9 3Z',id===4?ink:a,1.7);
      return;
    }
    art('M-9-5L-12 1L-11 10L-6 14L5 14L11 9L13-1L6-8L-5-8Z',id===2?b:ink,2.6);
    art('M-8-2L-10 5L-6 10L7 9L10 2L7-2L1-5Z',id===5?ice:a);
    art('M-8 1L-6 7L-1 4L6 7L9 3L6 9L-5 11L-9 6Z',b);
    art('M-8 0L-4-4L7-2L1 0L-6 0Z',light);
    art('M-11 6L-7 10L-4 9L-4 13L-2 13L0 9L3 13L5 12L5 8L8 8L10 4',null,1.8);
  }
  function arm(id,p,s,h,handAngle,bend,open,far) {
    const [skin,dark,,,light,a,b]=p;
    const wide=id===2, robe=id===4, mech=id===5;
    const width=[1.13,.87,1.44,.96,1.04,.9][id];
    const elbow=joint(s,h,wide?46:42,bend);
    bone(s,elbow,41,width);
    art('M-11-6L6-9L12-1L11 12L14 21L10 36L5 45L-9 44L-12 27L-11 17Z',id===0||wide?dark:night,2.8);
    if(id===0 || wide) {
      art('M-12-7Q8-16 13 1L11 13L7 12L10 16L7 25L-3 34L-8 26L-6 19L-12 14Z',far?dark:skin);
      art('M-10 4L-6 0L1-1L9 5L5 4L0 6L-4 13Z',far?skin:'#ffda8a');
      art('M-10 14L-4 15L3 11L-1 17L-4 22L-7 21L-9 28L-12 25Z',dark);
      art('M-9 27L-2 28L11 19L9 25L1 32L-11 33Z',id===0?ink:b);
      if(id===0) art('M-6 19L-2 19L6 13L-1 24L-4 25L-1 21L-8 22Z',b);
    }
    if(id===1 || wide || mech) {
      art('M-15-9L-6-17L10-13L16-6L18 6L7 18L-6 19L-17 8Z',wide?b:slate,2.8);
      art('M-12-8L-5-13L8-11L14-4L16 4L3 11L-10 8Z',wide?a:silk);
      art('M-11-8L-4-12L6-9L-3-7L-6 0L-8 8Z',wide?light:a);
      if(id===1) {
        art('M-13 6L-23-16L-7-9L2 0L-3 6Z',a,2.5);
        art('M-20-12L-8-6L-3 2Z',light);
      } else crest(4,0,7,wide?b:a,light);
    }
    if(robe || id===3) {
      art('M-14-10L-1-14L10-8L14 11L17 17L13 25L17 32L10 40L-13 42L-19 32L-16 29L-19 19Z',robe?b:night,3);
      art('M-12-2L-4-10L9-6L6 6L-2 19L6 17L-2 30L-15 34L-9 25L-15 20Z',robe?a:steel);
      art('M-16 23L-3 29L15 22L15 28L-1 33L-16 29Z',robe?p[2]:light);
    }
    end();
    bone(elbow,h,44,width);
    if(robe) {
      art('M-10-5L14-4L19 11L28 40L6 39L-12 36L-20 4Z',b,2.8);
      art('M-15 3L-4 2L11 29L-12 31Z',a);
      art('M-13 29L25 34L28 40L-12 36Z',p[2],2.2);
      art('M-10 37L9 38L8 48L-8 49Z',night,2.5);
    } else {
      const plate = wide||mech;
      art('M-8-6L8-5L13 10L9 42L-9 45L-14 13Z',id===0?slate:night,2.7);
      if(plate) {
        art('M-19-2L-1-8L16-2L20 6L17 38L9 47L-12 46L-21 38Z',wide?b:slate,2.6);
        art('M-16 0L1-5L14 2L14 28L9 35L-17 32Z',wide?a:silk);
        art('M-14 3L1-2L10 3L-8 5L-14 28Z',wide?light:a);
        art('M-12 15L6 11L14 17L12 25L-8 26Z',ink,1.3);
        art('M-8 18L6 15L11 18L-9 22Z',wide?light:a);
        art('M-18 33L11 36L16 30L10 41L-8 42L-11 38Z',ink);
      } else if(id===0) {
        art('M-9-1L7-2L-5 4L10 4L-7 13L10 8L5 13L-2 17L10 15L9 19L-9 22L-4 17L-11 16L-8 9L-12 7Z',silk);
        art('M-14 21L4 17L13 10L12 33L8 43L-10 44L-15 36Z',b,2.6);
        art('M-11 23L2 20L10 16L8 30L-8 35Z',a);
        art('M-7 26L5 22L-5 32L-3 27Z',light);
        art('M-11 38L11 32L10 36L-8 41Z',ink);
      } else {
        art('M-15 1L2 0L13 5L10 35L-6 41L-13 28Z',id===1?silk:a,2.6);
        art('M-12 6L6 12L-7 26L2 23L-5 34L-10 24Z',id===1?slate:b);
        art('M-12 15L9 4L6 14L-8 20Z',id===1?a:light);
      }
    }
    end();
    at(h[0],h[1],-handAngle,width*(wide?1.27:1),width);
    fist(id,p,open); end();
  }
  // Cada postura descreve o quadril, inclinação, mãos e pés em coordenadas
  // locais. As mesmas juntas resolvem os contatos entre quadros-chave.
  const stances = [
    // x, y, coluna, mão próxima, mão distante, pé de trás, pé da frente
    [-6,-105,.24, 24,-137, 79,-178, -65,55],
    [-8,-115,.04, 19,-128, 92,-146, -48,44],
    [-7,-99,.21, 7,-124, 95,-168, -69,69],
    [-12,-100,.32, 9,-147, 82,-158, -74,50],
    [-4,-111,.08, 23,-152, 83,-174, -56,54],
    [-3,-104,.14, 18,-140, 90,-144, -61,58]
  ];
  function pose(f,time) {
    const id=f.id, s=f.state, t=f.t||0;
    const beat=time*[4.1,2.4,2.9,5.4,2.3,3.4][id]+id*1.3;
    const w=sin(beat), bounce=(id===3?4:2.5)*w;
    const [x,y,angle,u,v,r,q,L,R]=stances[id];
    const hand=[2.85,1.41,2.2,2.95,2.94,2.45][id];
    const reach=[3.16,2.43,3.22,2.46,3.02,2.14][id];
    // h, shoulder tilt, rear wrist, lead wrist, rear foot, lead foot, nod, wind
    let k=[x+1.7*cos(beat),y+bounce,angle+w*.019,u+1.6*w,v+bounce,hand,r+2*w,q+bounce*1.5,reach,L,-10,0,R,-10,0,.13+w*.024,0];
    let rotation=0, fold=0, charge=0, contact=3;
    let open=id===1||id===4||id===5;
    let leadOpen=open||id===3;
    const toward=(target,weight=1)=>{ k=mix(k,target,weight); };
    const crouch=[-17,-54,.56,20,-84,2.63,86,-111,3.02,-73,-9,-.23,55,-10,0,.03,.2];
    const air=(f.y>0||s==='jump'||s==='fall');
    if(air) {
      const tuck=sat(.57+(f.vy||0)/34);
      toward([-6,-100,.24,4,-149,2.48,80,-179,3.39,-62,-40,-.8,47,-91,.39,.18,.54],
        .99);
      toward([0,-94,.1,-18,-126,1.2,87,-163,2.88,-47,-24,-.44,43,-39,-.39,.02,.72],1-tuck);
    }
    if((s==='walk'||s==='guard'&&f.passada?.move)&&!air) {
      const step=f.passada;
      const a=step?.move&&V.Passos?-step.phase*2*Math.PI/V.Passos.cycles[id].period:t*.245;
      const stride=sin(a);
      if(s==='guard')toward([-8,-92,.1,37,-164,3.09,53,-141,3.2,-76,-10,-.08,67,-10,0,.24,0],.88);
      const dir=step?.move?1:(f.vx||1)*(f.dir||1)>0?1:-1;
      k[1]+=4*cos(2*a);
      k[2]+=.078*dir;
      k[9]+=stride*34*dir; k[10]-=17*Math.max(0,cos(a));
      k[12]-=stride*34*dir; k[13]-=17*Math.max(0,-cos(a));
      k[3]+=8*stride*dir; k[6]-=7*stride*dir;
      k[11]=-.3*sat(cos(a)); k[14]=-.29*sat(-cos(a));
      k[16]=dir*.35;
    } else if(s==='dash'||s==='enter'||s==='exit') {
      if(s==='exit'||(f.vx||1)*(f.dir||1)<0) {
        toward([-17,-89,-.23,-19,-142,2.24,51,-167,2,-66,-27,-.9,70,-11,-.04,.08,-.72]);
      } else {
        const stride=sin(t*.34);
        toward([-2,-81,.83,-34,-108,.85,114,-115,2.92,-101+13*stride,-16-8*stride,-.74,52+16*stride,-16+6*stride,-.18,.18,1]);
      }
    } else if(id===0 && s==='taunt') {
      // Queixo erguido, mão na cintura e dois chamados com o pulso.
      const weight=ease(t/16)*ease((83-t)/17);
      const beckon=a=>ease((t-a)/7)*ease((a+17-t)/10);
      const pull=beckon(22)+beckon(43);
      toward([-9,-109+bounce*.45,.03,-21,-113,1.14,91-23*pull,-149-21*pull,
        2.07+1.5*pull,L,-10,0,R,-10,0,-.15+.09*pull,.26+.26*pull],weight);
      leadOpen=weight>.42;
    } else if(s==='taunt') {
      // A base continua apoiada. As mãos antecipam o gesto e voltam à guarda.
      const weight=ease(t/15)*ease((83-t)/17);
      const pulse=(a,up,down)=>ease((t-a)/up)*ease((a+up+down-t)/down);
      const rest=bounce*.36;
      if(id===1) {
        // Nyra ergue a palma e vira o pulso para dispensar o rival.
        const flick=pulse(16,10,18)+.66*pulse(42,8,15);
        toward([-10,-116+rest,-.08,-20,-120,1.02,55+15*flick,-201+7*flick,
          3.32-.92*flick,L,-10,0,R,-10,0,-.2-.07*flick,.14+.24*flick],weight);
      } else if(id===2) {
        // Orun fecha o punho e bate contra a outra palma.
        const close=ease((t-18)/7)-.3*pulse(31,9,7),shock=pulse(24,2,9)+.7*pulse(46,2,9);
        toward([-4+5*close,-103+7*shock,.05+.12*close,-13+59*close,-147-6*close,1.57,
          70-3*close+2*shock,-152+2*shock,3.3,L,-10,0,R,-10,0,-.07+.18*shock,.13+.48*shock],weight);
        leadOpen=weight>.4;
      } else if(id===3) {
        // Lume chama duas vezes, trazendo o pulso em direção ao rosto.
        const pull=pulse(18,8,12)+pulse(40,8,14);
        toward([-8+5*pull,-106+rest-4*pull,.17-.1*pull,-21,-120,1.2,94-32*pull,
          -167-22*pull,2.2+1.47*pull,L,-10,0,R,-10,0,-.06+.17*pull,.3+.42*pull],weight);
      } else if(id===4) {
        // Sael sustenta a mão junto à máscara e interpõe a outra palma.
        const press=ease((t-16)/14)*ease((70-t)/13);
        toward([-6,-116+rest,.025,23,-185-3*press,3.51,68+21*press,-154-15*press,
          3.12-.15*press,L,-10,0,R,-10,0,.08-.21*press,.19+.2*press],weight);
      } else if(id===5) {
        // Íon aponta. O riso percorre o tronco, a mão e o queixo.
        const laugh=ease((t-20)/8)*ease((68-t)/11)*sin((t-22)*.48);
        toward([-4,-107+3*laugh,.16+.06*laugh,7,-137+4*laugh,2.25,98-2*laugh,
          -177+5*laugh,1.69-.08*laugh,L,-10,0,R,-10,0,-.17-.11*laugh,.23+.15*laugh],weight);
        if(weight>.44)leadOpen='point';
      }
    } else if(s==='crouch') {
      toward(crouch); k[1]+=bounce*.52;
    } else if(['guard','guardLow','block','parry'].includes(s)) {
      const low=s==='guardLow'||f.low;
      const block=s==='block'?1-sat(t/12):0;
      const push=12*block;
      if(low) toward([-15-push,-51,.31,47-push,-125,3,58-push,-96,2.7,-73,-10,-.31,59,-10,0,.23,block]);
      else if(air) toward([-6,-89,-.12,28,-160,3,42,-137,2.9,-48,-21,-.7,47,-57,.3,.26,.62]);
      else toward([-10-push,-92,.1,40-push,-164,3.09,49-push,-141,3.2,-76,-10,-.08,67,-10,0,.24,block]);
      open=leadOpen=s==='parry';
      if(open) { k[6]+=27; k[7]+=10; k[8]=2.14; k[2]+=.05; }
    } else if(s==='hit') {
      const hit=1-ease(t/25)*.55;
      if(air) {
        rotation=-.46+.18*sin(t*.22);
        toward([0,-109,-.13,-54,-153,.8,75,-117,1.15,-28,-14,-.52,67,-39,-.09,-.41,.7]);
      } else {
        if(id!==0 && f.reactionMove) {
          // O impacto só altera a pose. A recuperação coincide com o fim da reação.
          const blow=f.reactionMove,body=['low','medium','rush','special','throw'].includes(blow);
          const strong=f.lastDamage>=95||['heavy','launcher','skill','super','anti'].includes(blow);
          const recoil=(1-ease(t/(strong?14:10))*.28)*ease((f.remaining||1)/5);
          const force=recoil*(id===2?.78:1);
          if(strong)toward([-17,-91,-.46,-59,-123,.68,42,-123,1.12,L,-10,-.1,R,-10,0,-.52,.64],force);
          else if(body)toward([-19,-87,.45,19,-111,1.31,42,-118,2.55,L,-10,0,R,-10,0,.43,.32],force);
          else toward([-13,-103,-.14,-27,-134,1.66,53,-149,2.51,L,-10,0,R,-10,0,-.34,.25],force);
        } else toward([-17,-92,-.35,-59,-122,.58,54,-111,.96,-73,-10,-.11,66,-10,0,-.43,.4],hit);
      }
      open=leadOpen=true;
    } else if(s==='ko'||s==='knockdown') {
      fold=air?.53:ease((t+1)/(s==='ko'?19:10));
      rotation=fold*-1.51;
      toward([0,id===2?-46:-34,-.06,16,-11,.3,14,-53,.27,11,89,-.26,2,66,-.2,-.18,-.2],fold);
      k[1]-=32*sin(PI*fold);
      open=leadOpen=true;
    } else if(s==='win') {
      const t0=ease(t/25);
      toward([
        [-3,-114,.04,-42,-267,3.13,70,-128,1.22,-56,-10,0,48,-10,0,-.27,.5],
        [-4,-115,-.04,12,-122,1.34,78,-203,2.31,-32,-10,0,27,-10,0,-.16,.32],
        [0,-106,0,49,-157,1.93,-33,-171,4.1,-62,-10,0,67,-10,0,-.22,.17],
        [-2,-108,.03,25,-123,2.22,57,-247,2.96,-41,-10,0,64,-10,0,-.1,.77],
        [0,-116,.01,20,-132,1.9,53,-195,3.1,-37,-10,0,40,-10,0,.24,.8],
        [-3,-115,-.11,15,-126,2.2,32,-207,3.15,-48,-10,0,38,-10,0,-.04,.39]
      ][id],t0);
      k[7]+=bounce;
    } else if((s==='attack'||s==='throw')&&f.move) {
      const m=f.move, name=m.id;
      const a=m.startup, d=m.active, rec=m.recovery;
      const low=m.level==='low'||name==='low';
      const rising=m.anti||name==='launcher';
      const big=['team','super','link'].includes(name);
      const basic=name==='light'||name==='medium';
      const thrown=name==='throw';
      const ranged=['shot','pulse','trap'].includes(m.type);
      const kick=(low&&!ranged)||(id===3&&name!=='light'&&!thrown)||(m.air&&name!=='light')||(id===4&&name==='medium');
      const heave=name==='heavy'||(id===2&&!basic);
      const rearHand=name==='medium'||name==='rush'||name==='special'||heave||rising;
      const windup=ease((t+1)/Math.max(1,a*.62));
      const swing=ease((t-a*.52+.3)/Math.max(1,a*.48));
      const recover=ease((t-a-d+.5)/Math.max(1,rec-1));
      const fire=swing*(1-recover);
      const across=Math.min(159,m.range-30);
      let prepare=[-21,-97,-.11,-28,-142,2.51,62,-152,2.25,-75,-10,0,58,-10,0,.2,-.34];
      let pose=[18,-101,.47,27,-141,2.53,across,-147,1.61,-70,-11,-.46,70,-10,0,.21,.8];
      if(rearHand) {
        pose=[32,-89,.7,141,-130,1.54,65,-109,1.9,-68,-10,-.65,81,-10,0,.19,.98];
        if(heave) {
          prepare=[-9,-104,-.32,-54,-218,3,45,-139,1.46,-71,-10,0,75,-10,0,-.08,-.54];
          pose=[41,-86,.69,153,-118,1.24,51,-100,1.6,-60,-9,-.68,91,-10,0,.34,.98];
        }
      }
      if(big) {
        prepare=[-17,-77,-.15,-35,-137,2.46,23,-107,1.6,-73,-10,0,78,-10,0,.29,-.56];
        pose=[29,-84,.49,139,-116,1.7,153,-142,1.67,-72,-10,-.48,94,-10,0,.1,1.15];
        open=leadOpen=true;
      }
      if(kick) {
        prepare=[-16,-91,.3,2,-149,3.01,93,-136,1.98,-69,-10,0,19,-99,.24,.23,-.19];
        pose=[28,-112,-.51,-59,-135,.87,80,-164,2.28,-19,-10,0,144,-133,1.35,.04,.98];
        if(heave||big) {
          pose=[32,-101,-.59,-75,-125,1.04,44,-156,2.6,-32,-10,0,131,-182,1.58,.11,1.14];
        }
        if(low) {
          prepare=crouch;
          pose=[14,-45,-.49,-74,-26,-.42,68,-83,2.68,-36,-9,-.35,138,-27,.98,.02,.87];
        }
        if(rising) {
          pose=[19,-103,-.69,-87,-146,1,24,-143,2.24,-37,-10,0,76,-223,2.32,.01,1.07];
        }
      } else if(rising) {
        prepare=[-10,-68,.47,-3,-84,1.93,80,-137,2.93,-76,-9,-.09,65,-10,0,.15,-.12];
        pose=[29,-110,.35,90,-249,2.85,26,-136,1.5,-41,-13,-.75,74,-10,0,-.29,1];
      }
      if(ranged) {
        prepare=[-11,-92,-.17,-11,-153,2.92,28,-119,1.65,-71,-10,0,63,-10,0,.26,-.29];
        pose=low?[13,-51,.75,96,-36,.44,128,-54,1.1,-88,-9,-.48,72,-10,0,.26,.97]:
          [15,-99,.42,15,-127,2.2,139,-123,1.4,-74,-10,-.43,73,-10,0,.16,.9];
        open=leadOpen=true;
      }
      if(m.type==='shield'||m.type==='counter') {
        prepare=[-3,-103,.23,37,-135,2.6,57,-141,2.24,-65,-10,0,71,-10,0,.13,.12];
        pose=[-8,-103,.12,56,-177,3.02,78,-116,2.72,-63,-10,-.05,65,-10,0,.11,.4];
        open=leadOpen=true;
      } else if(thrown) {
        pose=[23,-85,.64,91,-102,2.25,115,-147,1.95,-72,-10,-.63,79,-10,0,.2,.8];
        open=leadOpen=t<a+d;
        const toss=ease((t-a-d)/8);
        pose=mix(pose,[10,-110,-.21,15,-223,2.8,69,-219,2.7,-67,-10,-.3,58,-10,0,-.19,.63],toss);
      }
      if(!thrown && !m.air && !low && !rising) {
        // Leitura antecipada pelas silhuetas próprias de cada escola.
        if(id===0 && name==='rush') {
          prepare=[-6,-72,.84,-15,-115,2.8,68,-88,2.22,-75,-10,0,67,-10,0,.25,-.08];
          pose=[29,-74,.8,153,-108,1.6,58,-86,1.26,-76,-10,-.35,73,-10,0,.15,1.06];
        } else if(id===1 && (name==='heavy'||name==='rush'||big)) {
          prepare=[-8,-117,-.12,10,-175,3.1,55,-231,2.69,-51,-10,0,33,-10,0,-.12,.5];
          pose=[19,-109,.27,-68,-139,-.84,135,-149,1.63,-60,-10,-.39,73,-10,0,.09,.89];
          open=leadOpen=true;
        } else if(id===2 && (big||name==='special')) {
          prepare=[-4,-108,-.08,-7,-243,3.09,49,-234,2.75,-71,-10,0,74,-10,0,-.24,-.3];
          pose=[29,-75,.7,131,-82,.89,137,-116,1.21,-76,-10,-.53,83,-10,0,.16,.9];
          open=leadOpen=false;
        } else if(id===4 && (name==='rush'||name==='special'||big)) {
          prepare=[-12,-110,.13,28,-174,3.06,48,-161,3.13,-64,-10,0,48,-10,0,.13,-.1];
          pose=[12,-95,.38,119,-146,2.72,90,-122,1.8,-68,-10,-.49,76,-10,0,.07,.74];
        } else if(id===5 && (name==='heavy'||name==='skill'||big)) {
          prepare=[-12,-91,.12,10,-116,1.8,70,-188,2.56,-64,-10,0,50,-10,0,.24,-.12];
          pose=[7,-109,-.15,49,-202,2.52,103,-138,1.83,-58,-10,0,58,-10,0,.14,.59];
        }
      }
      if(air) {
        for(const stage of [prepare,pose]) {
          stage[9]=-58; stage[10]=-34; stage[11]=-.62;
          if(!kick) {stage[12]=51;stage[13]=-72;stage[14]=.36;}
        }
        if(kick) {
          pose=[26,-101,-.11,-63,-144,.74,52,-164,2.4,-72,-31,-.5,129,-61,.41,.5,.8];
        }
      }
      toward(prepare,windup*(1-swing));
      toward(pose,fire);
      if(!thrown && !basic && !low && m.type!=='shield' && m.type!=='counter') {
        charge=windup*(1-ease((t-a-d)/Math.min(8,rec*.5)))*(big?1.15:name==='heavy'?.57:.83);
        contact=kick?12:(ranged||id===1||id===5)?6:3;
      }
    }
    return {k,rotation,fold,open,leadOpen,charge,contact};
  }

  V.fighterPose = pose;

  function focus(id,p,time) {
    const [,,,,lit,a,b]=p;
    if(id===0) {
      for (let i=0;i<3;i++) {
        at(0,0,-.9+i*.84+.14*sin(time*11+i*2),1+.13*sin(time*19+i*2));
        art('M14-9L-11-18L-42-15L-20-10L-29-9L-15-6L0-13Z',a);
        art('M12-9L-15-15L-32-15L-15-12L-20-10L-11-10L-2-13Z',lit);
        end();
      }
    } else if(id===1) {
      for (let i=-1;i<=1;i++) {
        at(17,0,-1.56+i*.67,.83,i===0?2.5:1.3);
        crest(0,12,10,a,lit); end();
      }
    } else if(id===2) {
      at(10,0,-.22);
      art('M-3-32L17-21L23 5L11 26L-13 33L8 21L17 2L13-17Z',a);
      art('M1-29L15-20L20 4L8 23L17 3L13-17Z',lit);
      art('M10 27L23 12L35 13L26 21ZM14-28L35-19L23-11Z',a,2,b);
      end();
    } else if(id===3) {
      at(8,0,time*14);
      art('M-38 6Q2-50 28-5Q6-31-38 6ZM-27 7Q-8 49 33-5Q-8 32-27 7Z',a);
      art('M-23-5Q-2-29 17-13Q-7-22-23-5Z',lit); end();
    } else if(id===4) {
      at(17,0,time*6);
      for(let i=0;i<4;i++) {
        c.rotate(PI/2);
        art('M21 0L32 6L24 17L25 8Z',lit);
        art('M16 0L24 6L20 16L20 8Z',a);
      }
      end();
    } else {
      at(19,0,-.28,.52,1); c.rotate(time*8);
      for(let j=0;j<3;j++) {
        c.rotate(PI*2/3);
        art('M0-31L23-17L29 3L25 8L19-15L0-24Z',a,1.2,b);
        art('M2-29L21-17L21-15L2-25Z',lit);
      }
      end();
    }
  }

  V.drawFighter = function drawFighter(ctx, fighter, timeSeconds=0, opts={}) {
    c=ctx;
    const id=fighter.id;
    const p=opts.mirrorSkin?[...palettes[id].slice(0,5),...alt[id]]:palettes[id];
    const {k,rotation,fold,open,leadOpen,charge,contact}=pose(fighter,timeSeconds);
    const [x,y,tilt,mx,my,mrot,fx,fy,frot,bx,by,brot,tx,ty,trot,nod,wind]=k;
    const broad=id===2, scale=[1,.87,1.34,.88,1,.87][id];
    const hurt=['ko','hit','knockdown'].includes(fighter.state);
    const yell=id===5&&fighter.state==='taunt'&&fighter.t>=23&&fighter.t<=64&&sin((fighter.t-22)*.48)>-.42||
      fighter.state==='attack'&&fighter.move&&fighter.t<=fighter.move.startup+fighter.move.active;
    const shoulder=(a,b)=>[x+a*scale*cos(tilt)-b*sin(tilt),y+a*scale*sin(tilt)+b*cos(tilt)];
    const headCenter=shoulder(2,-103);
    const far=shoulder(19,-62), near=shoulder(-18,-62);
    c.save(); c.lineJoin='round'; c.lineCap='round';
    if(rotation) { c.translate(x,y); c.rotate(rotation); c.translate(-x,-y); }
    at(x,y,tilt,1-.84*fold,1);
    cape(id,p,timeSeconds*5.2+id,wind,tilt,-y);
    end();
    const ground=!rotation&&!(fighter.y>0);
    leg(id,p,[x+11*scale,y],[tx,ty],trot,true,ground);
    leg(id,p,[x-11*scale,y],[bx,by],brot,false,ground);
    arm(id,p,far,[fx,fy],frot,1,leadOpen,true);
    at(x,y,tilt,scale,1); body(id,p); end();
    at(...headCenter,nod,broad?1.13:1); head(id,p,hurt,yell,sin(timeSeconds*4.9)+wind); end();
    arm(id,p,near,[mx,my],mrot,1,open,false);
    if(charge>0) {
      at(k[contact],k[contact+1],0,charge);
      focus(id,p,timeSeconds); end();
    }
    c.restore();
  };
})();
