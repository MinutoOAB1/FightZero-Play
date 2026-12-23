// R36 • A esteira pertence à arena. A posição vem do combate, sem o movimento da câmera.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 const jet=f=>f.endeavor&&f.move?.tecnica==='rush';
 const avanco=f=>f.state==='attack'&&!C.somenteMembro(f)&&
    (f.move?.id==='rush'||f.move?.id==='super'&&f.id===0||f.estopim);
 const janela=f=>f.state==='attack'&&!!f.move&&f.move.startup-f.t>=1&&f.move.startup-f.t<=2;
 const limpa=f=>janela(f)||f.state==='attack'&&C.somenteMembro(f);
 const {abs,min,max}=Math;
 const noise=i=>{const n=Math.sin(i*227.137+1.015)*872.9;return n-Math.floor(n)};
 const flecha=(c,x,y,l,h,curva,cor)=>{
   c.fillStyle=cor;c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(x-l*.39,y-h+curva,x-l,y+curva);
   c.quadraticCurveTo(x-l*.28,y+h+curva,x,y);c.fill();
 };
 function desenhar(c,r,fx){
   const {x,dir,len,age,jet,forca}=r;
   const quente=jet||r.forja;
   const luz=quente?'#ffce81':'#bbddff',ceu=quente?'#ff7635':'#87c4ff';
   c.save();c.translate(x,0);c.scale(dir,1);
   // Mesmo com o corpo espelhado nenhuma curva pode cruzar o peito.
   c.beginPath();c.rect(-580,-300,543,310);c.clip();
   const k=fx*forca*min(1,.3+len/58),w=min(70+len*1.58,286);
   const faixa=c.createLinearGradient(-w-76,0,-32,0);
   faixa.addColorStop(0,ceu+'00');faixa.addColorStop(.75,luz+'8b');faixa.addColorStop(1,'#faffff0f');
   c.globalAlpha=.62*k;
   for(let j=-1;j<=1;j++)flecha(c,-25,-112+j*45,w+86,31,j*26,faixa);
   for(let i=0;i<23;i++){
     const y=-15-184*noise(i),t=(noise(i+3)+age*.065)%1;
     const X=-51-t*w*.75,L=w*(.34+.69*noise(i+6));
     c.globalAlpha=(.9-.62*t)*(.46+noise(i+8)*.53)*k;
     flecha(c,X,y,L,1.25+4.6*noise(i+29),(y+107)*.052,i%4?'#f7ffff':luz);
   }
   for(let j=0;j<4;j++){
     const sign=j%2?1:-1;
     c.globalAlpha=k*(.37+.095*j);
     flecha(c,-41,-113+sign*(47+12*j),w*(1.12+.28*noise(j+21)),4.6+j,sign*(19+2*j),j%3?'#f2ffff':luz);
   }
   // O sopro nasce no ponto de apoio e fica no chão enquanto o corpo avança.
   const origem=-len-54;
   for(let i=0;i<17;i++){
     const u=(age-noise(i+2)*2)/(11+15*noise(i+9));
     if(u<0||u>=1)continue;
     const X=origem-(20+102*noise(i+4))*(1-(1-u)**3),h=4*u*(1-u);
     const Y=-(5+noise(i+17)*47)*h;
     c.globalAlpha=k*(1-u)*.75;
     flecha(c,X+14,Y,(6+noise(i+11)*24)*(1-u*.4),1+noise(i+8)*3,5,i%3?luz:'#ffffff');
     if(i%2)continue;
     c.globalAlpha=k*(1-u)*.27;
     flecha(c,X+43,Y*.46,61+u*42,8+14*h,3,luz);
   }
   c.restore();
 }
 // Sem rastro residual na troca de equipe, no hitstop ou na primeira pose de ataque.
 class Esteira {
   constructor(){
     this.lados=[{},{}];
   }
   atualizar(fight){
     const bloqueio=fight.stop||fight.superFreeze||fight.transition||!V.prefs.effects||
         V.movimentoReduzido()||limpa(fight.active(0))||limpa(fight.active(1));
     for(let i=0;i<2;i++){
       const f=fight.active(i),lado=this.lados[i],prev=lado.rastro;
       const dx=lado.ator===f?f.x-lado.x:0,d=Math.sign(dx),v=abs(dx);
       lado.ator=f;lado.x=f.x;
       const avancando=!!(avanco(f)&&!f.landed&&!f.spent&&d===f.dir);
       const corrida=f.state==='dash'||f.rupturaRun&&f.state==='walk';
       if(bloqueio||f.y>0||v<2||v>65||!(corrida||avancando)){
         lado.rastro=null;continue;
       }
       const r=lado.rastro=prev&&prev.dir===d&&prev.ataque===avancando?prev:
         {len:0,age:0,dir:d,ataque:avancando,jet:jet(f),forja:f.id===0&&avancando};
       r.x=f.x;r.age++;r.len=min(r.len+v,268);
       r.forca=min(1,.36+v*.043+(avancando?.27:0));
     }
   }
   desenhar(c,fight,actors,fx){
     if(fight.stop||fight.superFreeze||fight.transition||actors.some(limpa)||V.movimentoReduzido())return;
     for(const f of actors){
       const r=this.lados[f.side].rastro;
       if(r)desenhar(c,r,fx);
     }
   }
   // Se dois ou mais passos forem consumidos de uma vez, apresentar pelo
   // menos o último smear e a primeira imagem de contato antes de prosseguir.
   static apresentar(fight){
     if(fight.stop&&fight.events.some(e=>['hit','counter','punish','block'].includes(e.type)))return true;
     for(let i=0;i<2;i++){
       const f=fight.active(i);
       if(f.state==='attack'&&f.move&&f.t===f.move.startup-1&&
          (C.somenteMembro(f)||jet(f)||f.id===0&&f.move.id==='super'))return true;
     }
     return false;
   }
 }
 V.Esteira36=Esteira;
})();
