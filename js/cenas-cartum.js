// O mesmo acervo de luta alimenta retratos, abertura, ecos e resultado.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum,F=C.filme,{usa,caixa}=C.Atlas23;
 const antes={...F};
 const equipe=[48,52,37,38,53,50,54,53,48,50,53,55];
 const cel=(id,i)=>C.books[id]['q'+i];
 const face={1:[.76,.365],2:[.71,.35],4:[.71,.35],5:[.66,.40]};
 function tinta(c,alt){c.save();if(alt)c.filter='hue-rotate(144deg) saturate(1.2)';c.imageSmoothingQuality='high'}
 function desenhar(c,id,i,x,y,z,alt){
  const b=caixa(id,i);tinta(c,alt);
  c.drawImage(b.im,x+b.x*z,y+b.y*z,b.w*z,b.h*z);c.restore();
 }
 F.ativo=id=>!!usa(id)||antes.ativo(id);
 F.retrato=function(c,id,x,y,h,mirror){
  if(!usa(id))return antes.retrato(...arguments);
  const im=C.books[id].retrato0.im,[u,v]=face[id],w=im.width*h/im.height;
  c.save();c.translate(x,y);if(mirror)c.scale(-1,1);
  c.drawImage(im,-w*u,-h*v,w,h);c.restore();return true;
 };
 F.icone=function(c,id,x,y,size){
  if(!usa(id))return antes.icone(...arguments);
  c.save();c.beginPath();c.rect(x,y,size,size);c.clip();
  F.retrato(c,id,x+.60*size,y+.4*size,1.34*size);c.restore();return true;
 };
 F.placa=function(el,id){
  if(!usa(id))return antes.placa(...arguments);
  const img=new Image();img.src=C.rostos23[id];img.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
  el.style.background='none';el.replaceChildren(img);
 };
 F.rival=function(c,m,b,team){
  const id=m.targetId;if(!usa(id))return antes.rival(...arguments);
  const i=b<(team?-29:0)?60:b<7?26:b<17?28:29;
  desenhar(c,id,i,b<0?0:14,m.air?-30:0,.94,m.side===0&&m.id===id);return true;
 };
 F.eco=function(c,id,index,alt){
  if(!usa(id))return antes.eco(...arguments);
  desenhar(c,id,equipe[index]??60,0,0,1,alt);return true;
 };
 F.ponta=function(id,index){
  if(!usa(id))return antes.ponta(...arguments);
  const i=equipe[index]??60,r=cel(id,i),b=caixa(id,i),[x,y]=r.uv||[.76,.33];
  return {x:b.x+x*b.w,y:-b.y-y*b.h};
 };
 F.entrada=function(c,id,pose,o){
  if(!usa(id))return antes.entrada(...arguments);
  if(pose>=0)return F.eco(c,id,pose,o?.mirrorSkin);
  const seq={1:[56,56,48,50,57,60],2:[56,56,52,58,36,60],4:[56,56,48,57,36,60],5:[56,56,57,48,57,60]};
  desenhar(c,id,seq[id][-pose]??60,0,0,.95,o?.mirrorSkin);return true;
 };
 F.palma=function(id,pose){
  if(!usa(id))return antes.palma(...arguments);
  const pt=F.ponta(id,pose<0?1:pose);return [pt.x,-pt.y];
 };
 F.vitoria=function(c,id,t,dst){
  if(!usa(id))return antes.vitoria(...arguments);
  const [x,y,w,h]=dst,i=t<.16?60:t<.35?56:t<.56?57:t<.7?52:58;
  const r=cel(id,i),width=h*r.w/r.h;
  c.drawImage(r.im,x+(w-width)*.5,y,width,h);return true;
 };
 const local=C.emissao.local,arena=C.emissao.arena;
 C.emissao.local=function(f){
  if(!usa(f.id))return local(f);
  if(!f.move||f.state!=='attack'||C.somenteMembro(f))return;
  const key=C.select(f,{})[0],r=C.books[f.id][key];
  if(!r.uv)return;
  const b=caixa(f.id,r.i);return {key,x:b.x+b.w*r.uv[0],y:b.y+b.h*r.uv[1]};
 };
 C.emissao.arena=function(f){
  if(!usa(f.id))return arena(f);
  const a=C.emissao.local(f);if(!a)return;
  const aux=f.move.id==='assist'||f.move.id==='alt',z=aux?.92:1;
  return {x:f.x+f.dir*a.x*z,y:-f.y+a.y*z-(aux?9:0)};
 };
})();