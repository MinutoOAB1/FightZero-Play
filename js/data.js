/* Véspera · Parâmetros a 60 passos por segundo. Distância em unidades da arena. */
(() => {
  'use strict';
  const V = globalThis.V = globalThis.V || {};
  V.asset = name => V.images?.[name] || 'assets/'+name+'.webp';
  // Uma instância por prancha. O registro é barato. Os bytes são buscados
  // só ao escolher a equipe ou ao pedir uma imagem no Estúdio.
  const banco=new Map();
  // No executável, file: não autoriza transferir uma imagem vizinha ao WebGL.
  // Cada recurso de textura entrega só os seus bytes ao documento que o pediu.
  const local=typeof location!=='undefined'&&location.protocol==='file:'&&!V.images;
  const pendentes=new Map(),prontas=new Map();
  V.texturaLocal=(id,s)=>{
    if(!pendentes.has(id))return;
    const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
    prontas.set(id,url);pendentes.get(id)(url);pendentes.delete(id);
  };
  function atribuir(im,id){
    if(!local||!/^(?:prisma_|an[03]|ai_|hd|cel|corpo|astro|rito\d+(?:ataque|climax|preparo)|uniao|impulso|kairo_impulso|apice|brasa|ruptura|tempera|afin|arco|cauda|sol_|reflexo|jato|labareda|tufao|plasma|cva_)/.test(id)){im.src=V.asset(id);return}
    if(prontas.has(id)){im.src=prontas.get(id);return}
    const prior=pendentes.get(id);
    pendentes.set(id,url=>{prior?.(url);im.src=url});
    if(prior)return;
    const script=document.createElement('script');
    script.src='js/textura-'+id+'.js';
    script.onload=script.onerror=()=>{
      script.remove();
      if(pendentes.has(id)){pendentes.get(id)(V.asset(id));pendentes.delete(id)}
    };
    document.head.appendChild(script);
  }
  function iniciar(ficha){
    // A primeira escolha é a única textura baixada no fluxo normal.
    // A segunda só é pedida se o usuário alternar o acabamento.
    const cel=ficha.variavel&&V.Prisma.ligada();
    let im=ficha.img;
    if(im.prisma===undefined)im.prisma=cel;
    if(im.prisma!==cel){
      im=im.alternativa||=new Image();
      im.prisma=cel;
    }
    if(im.pronta)return im.pronta;
    im.pronta=new Promise((resolve,reject)=>{
      function fim(){
        im.removeEventListener('load',fim);im.removeEventListener('error',fim);
        if(im.naturalWidth){resolve(im);return}
        if(im.prisma){
          im.prisma=false;
          atribuir(im,ficha.nome);
          im.addEventListener('load',fim);im.addEventListener('error',fim);
          return;
        }
        im.pronta=null;
        reject(new Error('Não foi possível abrir '+ficha.nome));
      }
      im.addEventListener('load',fim);im.addEventListener('error',fim);
      atribuir(im,(cel?'prisma_':'')+ficha.nome);
    });
    return im.pronta;
  }
  V.prancha=function(nome,id){
    let ficha=banco.get(nome);
    if(!ficha){
      const img=new Image(),decodificar=img.decode.bind(img);
      ficha={nome,img,ids:new Set(),variavel:V.Prisma.personagem(nome)>=0};
      banco.set(nome,ficha);
      img.decode=()=>iniciar(ficha).then(tex=>tex===img?decodificar():tex.decode());
    }
    ficha.ids.add(id);
    return ficha.img;
  };
  const precisa=(item,ids)=>item.ids.has(-1)||ids.some(id=>item.ids.has(id));
  // Só os titulares têm cópias já rasterizadas. O restante continua por demanda.
  // O evento load da WebP por si só não evita a primeira descompressão no Canvas.
  const quentes=new Set();
  const aquecidas=new WeakSet();
  const liberar=im=>{
    if(V.recursos?.otimizar){
      V.Eclipse?.skin?.forget(im);
      if(im.lamina)V.Eclipse?.skin?.forget(im.lamina);
    }
    im.lamina?.close();im.lamina=null;quentes.delete(im);
  };
  function planos(id){
    const hd=id===0||id===3;
    return [...(hd?['hd'+id+'_0','an'+id+'0']:['cel'+id+'a','astro'+id+'step']),
      'corpo_'+(id?id+'_':'')+'heavy',...(id?['ai_tinta'+id,'ai_reacao'+id]:
      ['apice_arco','apice_faisca','apice_soco','apice_alto','apice_meio'])];
  }
  // As mesmas folhas de efeito cruzam os dois planos da luta. Filtrar a
  // prancha inteira durante o golpe custa caro mesmo ao exibir uma só célula.
  // Preparar níveis de detalhe dos titulares durante a tela de confronto.
  const niveis=new Map();
  function soltarNiveis(im){
    for(const n of niveis.get(im))n.bitmap.close();
    niveis.delete(im);
  }
  async function prepararEfeitos(ids,continua,memoria){
    const folhas=new Set();
    if(V.prefs.adaptive&&V.prefs.effects!==0&&typeof createImageBitmap==='function'){
      for(const id of ids){
        const atlas=id?V.Afinidades:V.Fornalha;
        if(!atlas)continue;
        for(const [key,folha] of Object.entries(atlas.sheets)){
          if(id&&!key.startsWith('afin'+id))continue;
          const im=V.Prisma.atual(folha);
          if(im?.naturalWidth)folhas.add(im);
        }
      }
    }
    // Uma luta em espelho compartilha os níveis. O teto inclui as duas
    // escolas e é descontado do orçamento das texturas da partida.
    let saldo=cotaEfeitos(memoria);
    const fila=[];
    for(const im of folhas){
      const bytes=4*im.naturalWidth*im.naturalHeight/3;
      if(bytes>saldo){folhas.delete(im);continue}
      saldo-=bytes;
      if(!niveis.has(im))fila.push(im);
    }
    for(const im of niveis.keys())if(!folhas.has(im))soltarNiveis(im);
    const preparar=async()=>{
      while(fila.length&&continua()){
        const im=fila.shift(),lista=[];
        try{
          const w=im.naturalWidth,h=im.naturalHeight;
          for(const passo of [2,4,8]){
            const bitmap=await createImageBitmap(im.lamina||im,{
              resizeWidth:Math.ceil(w/passo),resizeHeight:Math.ceil(h/passo),resizeQuality:'high'
            });
            lista.push({bitmap,x:bitmap.width/w,y:bitmap.height/h});
            if(!continua())break;
          }
          if(continua()&&!niveis.has(im)){niveis.set(im,lista);continue}
        }catch{} // O atlas original permanece válido se o navegador recusar a cópia.
        for(const n of lista)n.bitmap.close();
      }
    };
    await Promise.all([preparar(),preparar()]);
  }
  function cotaEfeitos(memoria){
    return V.prefs.adaptive&&V.prefs.effects!==0?(memoria<=2?0:memoria<=4?6:26)*1048576:0;
  }
  function efeito(c,im,sx,sy,w,h,x,y,dw,dh){
    const lista=V.prefs.adaptive&&niveis.get(V.Prisma.atual(im));
    if(lista){
      const m=c.getTransform();
      // A escala inclui zoom, densidade do canvas, rotação e espelhamento.
      // Um nível reduzido nunca é ampliado além da sua resolução nativa.
      const escala2=Math.max((m.a*m.a+m.b*m.b)*dw*dw/(w*w),(m.c*m.c+m.d*m.d)*dh*dh/(h*h));
      const n=lista[escala2<=1/64?2:escala2<=1/16?1:escala2<=1/4?0:-1];
      if(n){
        c.imageSmoothingQuality='low'; // interpolação bilinear entre texels já filtrados
        c.drawImage(n.bitmap,sx*n.x,sy*n.y,w*n.x,h*n.y,x,y,dw,dh);
        return;
      }
      if(escala2<=1)c.imageSmoothingQuality='low';
    }
    c.drawImage(V.Prisma.fonte(im),sx,sy,w,h,x,y,dw,dh);
  }
  async function antecipar(ids,continua){
    if(typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.transferToImageBitmap)return;
    if(!continua())return;
    const nomes=[],pares=ids.map(planos);
    for(let p=0;p<Math.max(...pares.map(v=>v.length));p++)
      for(const lista of pares)if(lista[p])nomes.push(lista[p]);
    // Priorizar os ataques aéreos dos dois titulares na memória de
    // texturas já reservada. As reservas continuam sob demanda.
    const pulso=V.Prisma.ligada()&&!!V.Pulso;
    const golpes=pulso?['light','medium','airLight','airMedium','airHeavy','launcher','chisel','knee','axe','elo','low','anti']:['light','medium'];
    for(const k of golpes)for(const i of ids)nomes.push('corpo_'+(i?i+'_':'')+k);
    if(pulso)for(const k of ['salto','curva','passagem','guarda','retomada'])for(const i of ids)nomes.push('ai_'+k+i);
    // Impulso: a primeira utilização de uma WebP ainda pode bloquear o
    // Canvas apesar de a transferência do arquivo já ter terminado. Use a
    // cota das duas vagas para Kairo, as reações do oponente e os efeitos
    // que entram na tela já nos primeiros passos, sem duplicar no espelho.
    const impulso=pulso&&!!V.Impulso&&ids.length>0;
    let extras=[];
    if(impulso&&ids.includes(0)){
      const outro=ids.find(i=>i!==0)??0;
      const alvo=outro?['ai_reacao'+outro,'astro'+outro+'counter','cel'+outro+'e','ai_retomada'+outro]:['brasa_counter','cel0e','ai_reacao0'];
      const ataques=['light','elo','chisel','knee','launcher','medium','heavy','airLight','axe','airMedium','airHeavy','anti','low'].map(k=>'corpo_'+k);
      const ar=['ai_salto0','ai_curva0','ai_passagem0','ruptura_ar','temperadupla','brasa_guard'];
      const trilhas=['apice_soco','apice_faisca','apice_arco'];
      // A folha de velocidade ocupa 4,85 MiB. Ela entra dentro da mesma
      // cota. Mantenha os recursos principais do adversário na fila.
      const base=outro===0?[]:[...planos(outro),'corpo_'+outro+'_light','corpo_'+outro+'_medium'];
      extras=['kairo_impulso','corpo_light','corpo_medium','corpo_heavy',...base,...ataques,...alvo,...ar,...trilhas,'hd0_0'];
      // Mantenha as texturas de contato no mesmo caminho de amostragem
      // da Pulso. No espelho, as duas vagas compartilham os mesmos recortes.
      if(outro===0 || globalThis.navigator?.deviceMemory<=4)nomes.unshift(...extras);
      else nomes.push(...extras);
    }
    if(impulso){
      // Titulares apenas. Alternar a ordem impede que a primeira seleção
      // monopolize a cota em partidas com duas pranchas grandes.
      const titulares=[...new Set(ids.filter(i=>i>0))];
      const tinta=titulares.map(i=>'impulso_'+i);
      const golpes=['light','medium','heavy','launcher','airMedium','airHeavy','airLight','low','chisel','knee','anti','axe','elo'];
      const comuns=golpes.flatMap(k=>titulares.map(i=>'corpo_'+i+'_'+k));
      const caudas=['ai_reacao','ai_passagem','ai_salto','ai_curva','ai_retomada'].flatMap(k=>titulares.map(i=>k+i));
      extras.push(...tinta,...comuns,...caudas,...titulares.map(i=>'rito'+i+'preparo'));
      nomes.push(...tinta,...caudas);
      if(!ids.includes(0))nomes.unshift(...tinta);
    }
    const fila=new Set(),elementos=new Map();
    const memoria=globalThis.navigator?.deviceMemory;
    // O reflexo e as cópias dos rastros forçam o navegador a rasterizar
    // a pose inteira. Manter as pranchas de ataque dos dois titulares
    // já descomprimidas evita pagar esse custo no quadro do contato.
    const ampla=impulso&&memoria>=8&&V.prefs.adaptive;
    // No perfil de maior memória, transferir a reserva de decodificação
    // para bitmaps retidos. decode() por si só permite descarte antes
    // do primeiro envio ao Pixi. O teto inclui 32 MiB a mais para a
    // segunda escola e dispensa a reserva temporária de 64 MiB.
    const reter=ampla&&V.recursos?.otimizar&&V.prefs.eclipse&&V.prefs.effects;
    const max=(memoria<=2?48:impulso&&memoria<=4?80:reter?384:ampla?288:108)*1024*1024;
    if(impulso&&memoria>=8&&ids.includes(0)&&ids.some(i=>i!==0)){
      const ataques=[...new Set(ids)].map(i=>i===0
        ? ['cel0f','cel0d','ruptura_encaixe','ruptura_gancho','ruptura_ascendente','corpo_launcher','corpo_elo']
        : ['astro'+i+'attack','astro'+i+'strike','astro'+i+'counter','uniao'+i+'gancho','uniao'+i+'leves']);
      const poderes=['temperasalto','corpo_light','apice_meio'];
      for(let n=0;n<Math.max(0,...ataques.map(a=>a.length));n++)
        for(const grupo of ataques)if(grupo[n])poderes.push(grupo[n]);
      nomes.unshift(...poderes);
    }
    if(impulso){
      // Preparar na tela de confronto as duas posturas e os efeitos de
      // contato. As folhas transitórias ficam a cargo do cache do navegador.
      const opening=[],fast=[];
      for(const i of new Set(ids)){
        if(i===2)fast.push('impulso_tita_preparo','impulso_tita_impacto','impulso_tita_retorno',
          'impulso_tita_selo','impulso_tita_arco','impulso_tita_abalo',
          'impulso_titan_choque','impulso_titan_feixe','impulso_titan_ruptura',
          'impulso_titan_pedras','impulso_titan_po','impulso_titan_onda');
        opening.push(i?'astro'+i+'guard':'brasa_guard',i&&i!==3?'astro'+i+'step':'an'+i+'0',
          'ai_passagem'+i,'ai_reacao'+i,'ai_salto'+i);
        fast.push('ai_curva'+i,'ai_retomada'+i,'ai_ligacao'+i,'ai_guarda'+i,'ai_passos'+i);
        if(i){
          fast.push('astro'+i+'attack','astro'+i+'counter','astro'+i+'strike',
            'uniao'+i+'leves','uniao'+i+'gancho','uniao'+i+'fortes',
            'rito'+i+'ataque','rito'+i+'preparo','rito'+i+'climax');
          for(let j=0;j<=4;j++)fast.push('afin'+i+j);
        }else{
          fast.push('cel0d','cel0f','ruptura_encaixe','ruptura_gancho','ruptura_ascendente',
            'apice_meio','labareda_punho','labareda_passo','labareda_impacto','labareda_chamine','labareda_solar');
        }
        if(i===3)fast.push('cel3c','cel3d','cel3e','cel3f');
        if(i===0||i===3){
          for(let j=0;j<36;j++){
            const nome=j<20?(i?'tufao':'brasa')+j:(i?'arco':'jato')+(j-20);
            const im=banco.get(nome)?.img;
            if(im?.naturalWidth&&V.prefs.adaptive&&memoria>=8){
              const k=j<20?.58:.5;
              elementos.set(im,{resizeWidth:Math.ceil(im.naturalWidth*k),resizeHeight:Math.ceil(im.naturalHeight*k),resizeQuality:'high'});
            }else fast.push(nome);
          }
        }
      }
      if(!ids.every(i=>i===0)){
        const frequentes=[];
        for(const i of new Set(ids)){
          if(i)frequentes.push('astro'+i+'attack','astro'+i+'strike','astro'+i+'counter',
            'uniao'+i+'leves','uniao'+i+'gancho','afin'+i+'0','afin'+i+'4','rito'+i+'ataque');
          if(i===3)frequentes.push('cel3c','cel3d','cel3f');
          if(!i)frequentes.push('cel0f','cel0d','corpo_medium','labareda_punho','labareda_chamine','labareda_impacto');
        }
        nomes.unshift(...opening,'temperasalto',...frequentes);
      }
      const comuns=['temperapasso','temperatronco','temperadupla','temperasalto',...fast,...opening];
      if(ampla){
        nomes.unshift(...comuns);
        // Conservar somente a dupla ativa. Liberar a dupla anterior
        // antes de começar a preparar as folhas do novo confronto.
        for(const ficha of banco.values()){
          if(ficha.variavel&&precisa(ficha,ids))nomes.push(ficha.nome);
        }
      }
      extras.push(...comuns);
      // Um recorte por gesto. Aquecer apenas a dupla em cena, dentro da cota da luta.
      if(V.Arrasto){
        const ativos=[...new Set(ids)];
        const folhas=ativos.flatMap(i=>['impulso_seis'+i,'impulso_arrasto'+i]);
        if(V.fichasFluxo&&V.prefs.effects!==0)for(const i of ativos)folhas.push('impulso_fluxo'+i);
        if(ampla)nomes.splice(10,0,...folhas);
        extras.unshift(...folhas);
      }
    }
    // Preparar as folhas grandes antes do primeiro chute e do Martelo.
    // Mantém o orçamento global, sem decodificar o especial de um reserva.
    if(ids.includes(2)&&impulso&&max>=80*1024*1024){
      nomes.unshift('impulso_seis2','impulso_tita_preparo','impulso_tita_arco','impulso_tita_impacto');
      if(ampla)nomes.splice(4,0,'impulso_titan_ruptura','impulso_titan_feixe','impulso_titan_choque',
        'impulso_tita_selo','impulso_titan_onda','impulso_titan_po','impulso_titan_pedras');
    }
    // Não deixe uma escola ocupar todas as vagas de ação da outra.
    if(ampla){
      const titulares=[...new Set(ids)];
      const pares=['impulso_seis','impulso_fluxo','impulso_arrasto','ai_reacao','ai_salto',
        'ai_curva','ai_desvio','ai_retomada','ai_resposta'];
      // As folhas de transição são lidas por várias sequências. Manter
      // a fonte inteira quando preparar só a primeira célula não basta.
      const sequencias=['temperadupla'];
      // A faísca também ocupa a cota das folhas. Evitar a primeira
      // descompressão justamente no contato, antes dos golpes tardios.
      if(V.prefs.effects){
        for(const id of titulares){
          if(id===0)sequencias.push('apice_faisca','apice_soco','apice_arco');
          else sequencias.push('ai_tinta'+id);
        }
      }
      const fimContato=sequencias.length;
      // A primeira corrida, a aterrissagem e o golpe de resposta podem
      // acontecer no mesmo segundo. Dar a cada líder uma vez por etapa.
      const entrada=titulares.map(i=>!i
        ? ['cel0c','ruptura_encaixe','ruptura_impulso','ruptura_passos','corpo_light','corpo_airHeavy','rito0preparo','rito0ataque','an00']
        : [i===3?'cel3c':'astro'+i+'move',i===3?'cel3d':'astro'+i+'strike','uniao'+i+'fortes','uniao'+i+'gancho',
          'ai_ligacao'+i,'uniao'+i+'leves',i===3?'an30':'astro'+i+'attack','uniao'+i+'corrida','corpo_'+i+'_medium']);
      for(let n=0;n<entrada[0].length;n++)for(const lista of entrada)sequencias.push(lista[n]);
      for(const golpe of ['airHeavy','light','low','medium','chisel','axe','airLight','airMedium'])
        for(const i of titulares)sequencias.push('corpo_'+(i?i+'_':'')+golpe);
      for(const i of titulares)sequencias.push('rito'+i+'preparo','rito'+i+'ataque','ai_passagem'+i);
      const inicio=pares.flatMap(prefix=>titulares.map(i=>prefix+i));
      if(reter){
        // O braço e o rastro usam a origem inteira, mesmo com a pose
        // já recortada no Pixi. Intercalar as duas escolas por fase.
        const tecnicas=titulares.map(i=>i===0
          ? ['ruptura_encaixe','apice_alto','apice_meio','cel0f','cel0e','corpo_medium','corpo_elo',
             'labareda_punho','labareda_impacto','corpo_light','corpo_heavy','corpo_axe','kairo_impulso']
          : [i===3?'cel3f':'astro'+i+'strike','uniao'+i+'leves','uniao'+i+'gancho','astro'+i+'counter',
             'afin'+i+'0','afin'+i+'4',i===3?'cel3d':'uniao'+i+'fortes',
             ...['light','airLight','airHeavy','heavy','axe','medium'].map(g=>'corpo_'+i+'_'+g)]);
        const primarias=['temperasalto',...titulares.map(i=>'ai_passagem'+i)],retorno=[];
        for(let p=0;p<Math.max(...tecnicas.map(f=>f.length));p++)
          for(const fila of tecnicas)if(fila[p])(p<7?primarias:retorno).push(fila[p]);
        inicio.unshift(...primarias);
        sequencias.splice(fimContato,0,...retorno);
      }
      nomes.unshift(...inicio,...sequencias);
    }
    // Quando as duas coleções Cartum já estão prontas, o desenho do
    // corpo não consulta as antigas folhas. Manter os efeitos, inclusive
    // os de Titã, e a carga normal sob demanda do modo de compatibilidade.
    const cartum=V.Cartum?.on&&V.Prisma.ligada()&&ids.every(i=>V.Cartum.books?.[i]?.base);
    const corpoAntigo=nome=>/^(?:corpo_|impulso_(?:seis|arrasto|fluxo|tita_(?:preparo|impacto|retorno)|[0-5]$)|ai_(?:reacao|salto|curva|desvio|retomada|resposta|passagem|passos|ligacao|guarda)|astro[1-5](?:attack|strike|counter|guard|step)|uniao[1-5](?:gancho|leves)|tempera(?:passo|tronco|dupla|salto)$)/.test(nome);
    let bytes=0;
    const limite=max-cotaEfeitos(memoria);
    // As células de fogo e vento são imagens independentes. Se a fila de
    // posturas consumir a cota antes delas, cada quadro do poder pode exigir
    // uma nova descompressão. As duas séries filtradas cabem em até 46 MiB.
    const reserva=Math.min(limite*.18,46*1048576);
    if(V.prefs.effects)for(const [im,opts] of elementos){
      const peso=opts.resizeWidth*opts.resizeHeight*4;
      if(bytes+peso<=reserva){bytes+=peso;fila.add(im)}
    }
    const efeitos=bytes;
    for(const nome of nomes){
      if(cartum&&corpoAntigo(nome))continue;
      const im=V.Prisma.atual(banco.get(nome)?.img);
      if(!im?.naturalWidth||fila.has(im))continue;
      const peso=im.naturalWidth*im.naturalHeight*4;
      if(bytes+peso<=limite){bytes+=peso;fila.add(im)}
    }
    V.Pranchas.orcamento={bytes,limite,efeitos};
    for(const im of quentes)if(!fila.has(im))liberar(im);
    // Acima da cota persistente, só solicitar a descompressão assíncrona.
    const ordem=new Set(fila);
    let temporarios=reter?0:ampla?64*1048576:16*1048576;
    if(impulso&&max>48*1024*1024)for(const nome of extras){
      if(cartum&&corpoAntigo(nome))continue;
      const im=V.Prisma.atual(banco.get(nome)?.img);
      if(!im?.naturalWidth||ordem.has(im)||aquecidas.has(im))continue;
      const peso=im.naturalWidth*im.naturalHeight*4;
      if(peso<=temporarios){temporarios-=peso;ordem.add(im)}
    }
    const lista=[...ordem],jobs=memoria<=4?2:Math.min(4,Math.max(2,(globalThis.navigator?.hardwareConcurrency||4)>>1));
    let index=0;
    const decode=async()=>{
      while(index<lista.length&&continua()){
        const im=lista[index++];
        if(im.lamina)continue;
        try{
          if(fila.has(im)){
            // Decodificação assíncrona dos bytes locais. Um ImageBitmap
            // criado do blob retém os pixels, sem copiar a folha toda por pose.
            let bitmap;
            if(im.src.startsWith('blob:')&&typeof createImageBitmap==='function'){
              const file=await fetch(im.src);
              bitmap=await createImageBitmap(await file.blob(),elementos.get(im)||{});
            }else if(typeof createImageBitmap==='function'){
              // No navegador, obter a textura diretamente da imagem já
              // carregada, evitando uma superfície WebGL por folha.
              bitmap=await createImageBitmap(im,elementos.get(im)||{});
            }else{
              if(im.decode)await im.decode();
              const c=new OffscreenCanvas(im.naturalWidth,im.naturalHeight);
              c.getContext('2d').drawImage(im,0,0);
              bitmap=c.transferToImageBitmap();
            }
            if(!continua()||im.lamina){bitmap.close();continue}
            // Uma reserva promovida a titular pode ter recortes da imagem
            // original. A partir daqui, fonte() fornece apenas o bitmap.
            if(V.recursos?.otimizar)V.Eclipse?.skin?.forget?.(im);
            im.lamina=bitmap;quentes.add(im);
          }else if(im.decode)await im.decode();
          if(impulso)aquecidas.add(im);
        }catch{} // A imagem original continua disponível.
      }
    };
    await Promise.all(Array.from({length:jobs},decode));
    if(continua()){
      await prepararEfeitos(ids,continua,memoria);
    }
    if(impulso&&continua()&&!cartum){
      if(V.recursos?.otimizar){
        try{await V.Eclipse?.skin?.prepararBases?.(ids,continua)}
        catch(err){console.warn('Preparação das poses iniciais interrompida',err)}
        if(!continua())return;
      }
      V.seisArte?.aquecer?.(ids);
      V.Fluxo?.aquecer?.(ids);
      try{await V.Eclipse?.skin?.antecipar?.(ids,continua)}
      catch(err){console.warn('Preparação antecipada interrompida',err)}
    }
    if(impulso&&continua()&&V.recursos?.otimizar&&V.Eclipse?.ready&&V.prefs.eclipse){
      await V.game?.prepararCena?.(ids,continua);
    }
  }
  V.Pranchas={
    antecipar,efeito,
    comparar(){
      const tarefas=[];
      for(const ficha of banco.values())if(ficha.variavel&&ficha.img.pronta)
        tarefas.push(iniciar(ficha));
      return Promise.all(tarefas);
    },
    async preparar(ids){
      const trabalhos=[];
      for(const ficha of banco.values()){
        if(!precisa(ficha,ids))continue;
        trabalhos.push(iniciar(ficha));
        // Na grade, limitar o tráfego de texturas de cada escolha, inclusive
        // os scripts locais do executável. Ao confirmar, liberar o restante.
        if(V.game?.page==='pick'&&trabalhos.length%6===0){
          await Promise.all(trabalhos.slice(-6));
        }
      }
      return Promise.all(trabalhos);
    },
    prontas(ids){
      for(const ficha of banco.values())if(precisa(ficha,ids)&&!ficha.img.naturalWidth)return false;
      return true;
    }
  };

  V.rules = {
    width:2000, margin:70, body:92, gravity:0.78, jump:21, maxY:350,
    energyMax:6, energyStart:1, specialCost:3, tagCost:1, tagCd:240, assistCd:330,
    perfect:4, buffer:7, chord:4, doubleTap:12, dash:12, airTech:12,
    // Passos úteis. A fila não envelhece na pausa de impacto.
    attackBuffer:9, landingBuffer:12, cancelRecovery:9, branchRecovery:8,
    maxHits:10, maxAirHits:4, scaling:0.86, minScaling:0.26, specialFloor:0.55, comboDisplay:90,
    // Martelo do Titã. Pausa e clarão em passos de 60 Hz, intensidade de 0 a 1.
    titan:{freeze:32,flash:8,intensity:.84},
    // Selo dentro da pausa total, início da corrida e duração da travessia em passos de 60 Hz.
    estopim:{freeze:36,dashAt:47,dash:5,flash:6,intensity:.83,scale:1.66,flight:804,skip:123,slide:53},
    guardGain:0.10, perfectGain:0.36, bigFreeze:10, teamFreeze:14, counterBonus:1.09, punishBonus:1.12
  };
  // O limite de vida permanece igual nos duelos, nas equipes e no treino.
  // Os golpes básicos mantêm os pontos do treino e consomem menos da barra.
  // Orun e Endeavor acompanham a passada de Sael sem alterar seus impulsos.
  const passoSael={speed:5.75,tap:.96};
  V.roster = [
    {
      id:0, name:'Kairo', color:'#ff5034', role:'Pressão', hp:1360,
      mobility:4, range:2, difficulty:1, speed:6.6,
      bio:'Mensageiro das forjas suspensas, Kairo converte calor em impulso. Impaciente, entrou no torneio para recuperar o núcleo que aquece seu bairro.',
      quote:'A forja ainda respira.',
      specials:['Punho de brasa','Arranque solar','Chaminé rubra'],
      superName:'Coração da forja', assists:['Investida ígnea','Faísca ascendente'],
      cancels:['light>heavy','light>special','medium>launcher','heavy>rush','heavy>special','heavy>skill','low>skill']
    },
    {
      id:1, name:'Nyra', color:'#52e6ff', role:'Longo alcance', hp:1340,
      mobility:3, range:5, difficulty:2, speed:5.5,
      bio:'Cartógrafa dos glaciares de vidro, desenha cristais no ar. Calculista, busca a rota para um observatório preso na noite eterna.',
      quote:'Já conheço o seu próximo passo.',
      specials:['Prisma polar','Lança de geada','Maré de vidro'],
      superName:'Horizonte de cristal', assists:['Agulha boreal','Rastro de gelo'],
      cancels:['light>special','medium>launcher','low>special','heavy>skill','heavy>special']
    },
    {
      id:2, name:'Orun', color:'#ffb83c', role:'Peso pesado', hp:1450,
      mobility:1, range:3, difficulty:2, speed:passoSael.speed, impulseSpeed:4.15,
      bio:'Guardião das pedreiras flutuantes, sustenta um povoado sobre as costas da montanha. Fala pouco e luta para impedir a queda das ilhas.',
      quote:'A terra sabe esperar.',
      specials:['Punho de falha','Ombro de basalto','Tremor profundo'],
      superName:'Queda do maciço', assists:['Muralha móvel','Onda sísmica'],
      cancels:['light>launcher','medium>rush','medium>launcher','heavy>skill','heavy>special']
    },
    {
      id:3, name:'Lume', color:'#5affb0', role:'Velocidade', hp:1340,
      mobility:5, range:1, difficulty:3, speed:7.75,
      bio:'Dançarina das correntes altas, usa o vento para mudar de direção. Ri do perigo, mas quer libertar a trupe que ficou do outro lado da tormenta.',
      quote:'Tente acompanhar o vento!',
      specials:['Arco de vento','Passo da brisa','Roda de tufão'],
      superName:'Órbita do vendaval', assists:['Rasante','Ciclone vertical'],
      cancels:['light>launcher','light>heavy','medium>launcher','heavy>rush','heavy>skill','low>rush']
    },
    {
      id:4, name:'Sael', color:'#bd8bff', role:'Contra-ataque', hp:1400,
      mobility:3, range:3, difficulty:4, speed:passoSael.speed,
      bio:'Vigia do arquivo de ecos, ouve nos reflexos a memória de cada golpe. Sereno e metódico, procura a voz que sumiu de sua própria lembrança.',
      quote:'Ouça o silêncio entre os golpes.',
      specials:['Eco inverso','Passo espectral','Espelho vivo'],
      superName:'Câmara dos ecos', assists:['Eco rasante','Véu protetor'],
      cancels:['light>anti','medium>launcher','medium>special','heavy>rush','heavy>special']
    },
    {
      id:5, name:'Íon', color:'#ff5898', role:'Armadilhas', hp:1370,
      mobility:3, range:4, difficulty:5, speed:5.65,
      bio:'Inventora do cinturão orbital, improvisa redes elétricas com sucata. Curiosa, quer provar que a energia da cidade pode ser de todos.',
      quote:'Circuito fechado. Hora de brilhar.',
      specials:['Pulso em série','Bobina remota','Campo de fuga'],
      superName:'Anel de tempestade', assists:['Pulso lento','Nó de contenção'],
      cancels:['light>special','medium>launcher','low>rush','heavy>special','heavy>rush']
    }
  ];

  // As partidas de Sobrevivência anteriores à R27 salvavam apenas a vida
  // restante. Retomar com a mesma fração de barra, inclusive após troca de ordem.
  const vidaR26=[1020,950,1100,925,1025,980];
  V.vidaRetomada=(id,hp,maxHp=vidaR26[id]??V.roster[id].hp)=>{
    const atual=V.roster[id].hp;
    return Math.min(atual,Math.max(0,Math.round(hp*atual/maxHp)));
  };

  // Os tempos indicam preparação, janela ativa e recuperação. Alcance de centro a centro.
  function move(id, name, startup, active, recovery, range, damage, opts={}) {
    return {
      id, name, startup, active, recovery, range, damage, type:'strike', cost:0,
      level:'mid', stun:19, block:12, push:4, stop:5, launch:0, drive:0,
      gain:0.24, minY:12, maxY:196, ...opts
    };
  }
  const normals = [
    // nome, preparação, atividade, recuperação, alcance, dano
    [['Estalo',4,3,8,159,44],['Cotovelo ardente',7,4,11,189,72],['Martelo solar',14,4,18,217,109]],
    [['Fio de neve',6,3,10,194,38],['Ponta de quartzo',9,5,13,246,65],['Gume do inverno',16,6,21,295,101]],
    [['Dorso de rocha',8,4,11,165,50],['Aperto tectônico',11,5,15,204,82],['Colapso',18,6,23,234,129]],
    [['Toque de ar',3,3,8,153,42],['Giro leve',6,4,10,184,67],['Calcanhar de vento',12,4,15,215,106]],
    [['Palma vazia',5,3,9,173,44],['Dobra do eco',8,5,12,208,74],['Sino violeta',15,5,19,246,115]],
    [['Chispa',5,3,10,179,43],['Arco voltaico',9,5,12,222,72],['Rotor de plasma',15,6,19,260,107]]
  ];
  const specials = [
    [
      [8,5,16,216,93,{drive:4.5, push:8}],
      [11,7,22,189,94,{drive:13, push:12, launch:6}],
      [8,7,24,178,103,{maxY:365, launch:14, anti:true}]
    ],
    [
      [14,1,22,1100,78,{type:'shot',speed:15,r:28,height:105}],
      [13,6,21,380,98,{drive:3, push:11}],
      [17,1,24,730,83,{type:'pulse',speed:11,r:40,height:35,level:'low',launch:7}]
    ],
    [
      [15,7,21,267,125,{push:15,launch:7,level:'high'}],
      [16,8,26,183,118,{drive:9,push:15}],
      [20,1,23,620,96,{type:'pulse',speed:14,height:25,r:47,level:'low',launch:8}]
    ],
    [
      [6,6,17,206,87,{drive:6,push:6}],
      [9,7,19,166,98,{drive:15,push:7,level:'low',minY:0,maxY:82}],
      [7,8,23,185,96,{anti:true,maxY:351,launch:13,drive:3}]
    ],
    [
      [10,6,17,250,103,{push:8,launch:4}],
      [13,5,18,201,100,{drive:10,push:10,level:'high'}],
      [3,14,27,320,146,{type:'counter',launch:7,push:10,stun:26}]
    ],
    [
      [12,1,23,1030,80,{type:'shot',speed:13,height:99,r:32}],
      [16,1,25,330,103,{type:'trap',delay:17,life:104,height:34,r:46,level:'low',launch:12}],
      [11,6,18,257,93,{push:17,maxY:270}]
    ]
  ];
  const support = [
    [{drive:11}, {maxY:340,launch:12,anti:true}],
    [{type:'shot',speed:16,r:27,height:112,range:930}, {type:'pulse',speed:12,r:38,height:37,range:660,level:'low'}],
    [{drive:7,damage:84,push:14,range:237}, {type:'pulse',speed:13,r:46,height:31,range:515,launch:8,level:'low'}],
    [{drive:15,level:'low',maxY:90}, {maxY:350,launch:14,anti:true,drive:4}],
    [{drive:6,range:299,launch:6}, {type:'shield',damage:0,duration:56}],
    [{type:'shot',speed:8,r:40,height:114,range:850}, {type:'trap',delay:12,life:98,height:34,r:46,range:264,launch:9,level:'low'}]
  ];
  // A reversão usa uma técnica de contato que o lutador já domina. Os impulsos
  // horizontais e verticais a seguir só valem durante as duas saídas defensivas.
  V.perfilDefensivo = [
    {golpe:'skill',   vooX:8.6, vooY:6.4, recuo:4,   repulsao:10},  // Kairo
    {golpe:'rush',    vooX:9.2, vooY:6.3, recuo:5,   repulsao:9},   // Nyra
    {golpe:'special', vooX:6.7, vooY:5.5, recuo:3,   repulsao:11},  // Orun
    {golpe:'skill',   vooX:10.8,vooY:7.7, recuo:6,   repulsao:8},   // Lume
    {golpe:'special', vooX:8.1, vooY:6.8, recuo:4.5, repulsao:9.5}, // Sael
    {golpe:'skill',   vooX:9.5, vooY:7.1, recuo:5.5, repulsao:8.5}  // Íon
  ];
  // Sintonia. A velocidade de caminhada, alcance, custo e dano vêm da ficha original.
  // Cada impulso tem uma curva própria e uma janela para passar do avanço ao golpe.
  V.footwork=[
    {accel:2.7,brake:3.9,turn:5.4,steer:.83,cut:1.25,fall:.14,burst:1,retreat:1,cancel:3,back:7,carry:.87,chase:12,wall:'rush',force:14.5},
    {accel:2.1,brake:3.1,turn:4.6,steer:.62,cut:1.05,fall:.11,burst:.85,retreat:1.12,cancel:4,back:6,carry:.84,chase:11,wall:'rush',force:12.4},
    {accel:1.4,brake:2.45,turn:3.4,steer:.45,cut:1.7,fall:.24,burst:.82,retreat:.68,cancel:5,back:8,carry:.78,chase:9,wall:'rush',force:16},
    {accel:3.85,brake:5.2,turn:7.2,steer:1.18,cut:1,fall:.08,burst:1.16,retreat:1.17,cancel:2,back:6,carry:.90,chase:14,wall:'rush',force:11.9},
    {accel:2.6,brake:4.5,turn:5.8,steer:.75,cut:1.45,fall:.16,burst:.92,retreat:1.08,cancel:3,back:6,carry:.85,chase:11,wall:'rush',force:13.7},
    {accel:2.9,brake:4.8,turn:5.5,steer:.79,cut:1.32,fall:.13,burst:.9,retreat:1.03,cancel:3,back:7,carry:.84,chase:11,wall:'skill',force:17}
  ];
  // A corrida segue o arranque enquanto a direção continua pressionada.
  // O avanço pago tem cinco amostras, e a esquiva usa a mesma janela de
  // invulnerabilidade para todos. Só variam a distância e a distribuição do peso.
  V.ruptura=[
    {step:'Passo de brasa',   stride:[12,19,20,16,9], run:1.94,entry:8.6,carry:11,brake:2.55,tap:1,   slip:[1,1],      hold:.62},
    {step:'Passo de geada',   stride:[12,16,18,17,9], run:1.90,entry:7.6,carry:9, brake:2.05,tap:.94, slip:[.97,.95],  hold:.60},
    {step:'Passo de pedra',   stride:[ 9,15,24,21,8], run:1.84,entry:6.3,carry:8, brake:1.58,tap:passoSael.tap, slip:[.79,.76],  hold:.68},
    {step:'Passo de vento',   stride:[19,23,21,15,9], run:2.02,entry:9.8,carry:13,brake:3.35,tap:1.10,slip:[1.14,1.19],hold:.54},
    {step:'Passo de eco',     stride:[11,17,23,17,9], run:1.91,entry:8.2,carry:10,brake:2.65,tap:passoSael.tap, slip:[1.09,.96], hold:.65},
    {step:'Passo de faísca',  stride:[17,23,17,13,8], run:1.95,entry:8.5,carry:10,brake:2.71,tap:1.02,slip:[.96,1.06], hold:.58}
  ];
  // Somente golpes diretos e confirmados abrem estas saídas.
  // Nome, preparação, atividade, recuperação, alcance, dano, particularidades.
  const finishers=[
    [
      ['Palma da forja',10,4,24,224,132,{drive:5.3,stop:12,stun:31,push:12.2,launch:7.7,contact:146}],
      ['Queda solar',7,5,22,205,122,{stop:11,stun:33,push:2.9}]
    ],[
      ['Corte glacial',11,5,25,290,123,{drive:3.5,stop:11,stun:30,push:13.6,launch:6.5,contact:161}],
      ['Queda boreal',8,5,23,251,114,{stop:10,stun:31,push:3.4,contact:84}]
    ],[
      ['Golpe de falha',14,5,28,240,150,{drive:5.4,stop:14,stun:34,push:15.3,launch:8.8,contact:146}],
      ['Queda de basalto',10,6,26,222,141,{stop:13,stun:35,push:2.2,contact:61}]
    ],[
      ['Corte de rajada',8,4,20,207,121,{drive:7.6,stop:10,stun:28,push:9.4,launch:7.8,contact:185}],
      ['Espiral celeste',5,5,18,198,123,{stop:9,stun:30,push:3.1,contact:85}]
    ],[
      ['Palma do silêncio',10,4,24,247,139,{drive:4.6,stop:12,stun:30,push:11.3,launch:7.3,contact:171}],
      ['Queda do reflexo',7,5,22,228,127,{stop:11,stun:33,push:2.7,contact:80}]
    ],[
      ['Descarga axial',9,5,25,266,131,{drive:4.4,stop:11,stun:31,push:13.7,launch:6.6,contact:152}],
      ['Raio descendente',7,5,21,235,122,{stop:10,stun:32,push:3.7,contact:70}]
    ]
  ];
  // Posição vertical no desenho, pausa, reação e recuo de cada normal.
  // Os dois últimos valores de cada perfil são a pausa do poder e sua reação.
  const rhythm=[
    null, // A ficha validada do Kairo está logo abaixo.
    [[182,3,19,2.1],[150,6,25,3.45],[196,9,28,7.2],[7,22],[9,27],[8,23]],
    [[200,5,21,2.1],[173,8,27,3.6],[116,12,31,8.1],[10,25],[11,30],[10,26]],
    [[176,3,17,1.65],[166,5,20,2.8],[193,9,24,6],[7,20],[8,26],[8,32]],
    [[196,4,19,1.95],[177,6,24,3.2],[215,10,27,7],[8,22],[9,28],[10,28]],
    [[167,4,19,2],[151,6,24,3.3],[162,10,26,7.1],[7,22],[9,26],[9,27]]
  ];
  // Direcionais. A altura de contato parte da base dos pés. O impulso do
  // terceiro golpe é vertical e só entra quando ele acerta durante o salto.
  const directional=[
    null, // Kairo conserva os dados da Ascensão original.
    {
      chisel:['Agulha de gelo',6,4,12,211,43,{contact:96,drive:1.6,stop:4,stun:21,push:2.2}],
      knee:['Gume polar',10,5,16,246,69,{contact:155,drive:3.6,stop:6,stun:26,push:3.6}],
      axe:['Arco de cristal',7,5,15,234,66,{contact:75,stop:7,stun:26,push:2.8,lift:3.6}]
    },
    {
      chisel:['Punho de pedra',8,4,14,184,57,{contact:103,drive:1.7,stop:6,stun:23,push:2.45}],
      knee:['Carga de granito',12,5,18,204,92,{contact:154,drive:4.2,stop:9,stun:29,push:3.85}],
      axe:['Martelo de rocha',9,5,18,202,88,{contact:61,stop:10,stun:29,push:2.15,lift:2.7}]
    },
    {
      chisel:['Fio de brisa',4,3,9,166,43,{contact:84,drive:2.2,stop:4,stun:18,push:1.7}],
      knee:['Joelho de rajada',6,4,12,184,67,{contact:153,drive:6.2,stop:5,stun:23,push:2.55}],
      axe:['Hélice de vento',5,4,11,181,65,{contact:66,stop:6,stun:23,push:2.15,lift:4.55}]
    },
    {
      chisel:['Toque de eco',6,4,10,188,49,{contact:100,drive:1.15,stop:5,stun:20,push:1.95}],
      knee:['Cotovelo espectral',9,5,14,208,78,{contact:163,drive:4.1,stop:7,stun:25,push:3.25}],
      axe:['Selo do espelho',7,4,13,205,75,{contact:80,stop:8,stun:25,push:2.45,lift:3.55}]
    },
    {
      chisel:['Ponto de carga',6,3,11,196,47,{contact:91,drive:1.55,stop:5,stun:20,push:2.15}],
      knee:['Pulso magnético',9,5,15,222,75,{contact:147,drive:4.05,stop:7,stun:25,push:3.4}],
      axe:['Chute de arco',7,4,15,219,72,{contact:65,stop:7,stun:25,push:2.55,lift:3.8}]
    }
  ];
  // A Convergência conserva o mesmo comando e custo para todo o elenco.
  // range é a distância total, já considerando o avanço ou a propagação.
  function convergence(name,startup,active,recovery,range,damage,opts) {
    return move('team',name,startup,active,recovery,range,damage,
      {cost:V.rules.specialCost,gain:0,stop:10,stun:38,block:23,minY:0,...opts});
  }
  // Em um contato limpo, sem bônus, cada técnica retira cerca de 20 a 24% de
  // uma barra cheia. A armadilha de Íon e a resposta de Sael mantêm o bônus.
  const convergences = [
    convergence('Sol de ruptura',14,9,34,580,305,
      {reach:221,contact:157,maxY:265,push:16,launch:11,stop:12}),
    convergence('Meridiano zero',17,8,32,875,283,
      {radius:100,lockAt:4,level:'high',contact:185,maxY:350,push:8,launch:6}),
    convergence('Falha ancestral',16,16,34,701,318,
      {front:161,band:182,level:'low',contact:48,maxY:78,push:12,launch:16,stop:13}),
    convergence('Coroa dos ventos',12,11,28,498,296,
      {reach:218,anti:true,contact:176,maxY:365,push:9,launch:17,stun:43}),
    convergence('Duplo espectral',14,11,34,568,295,
      {reach:268,evade:8,contact:173,maxY:255,push:13,launch:12}),
    convergence('Colapso orbital',16,10,32,616,286,
      {bonus:36,extension:136,contact:146,maxY:274,push:10,launch:14})
  ];
  V.moves = V.roster.map((c,i) => {
    const [l,m,h] = normals[i];
    const power = h[5];
    const out = {
      light:move('light',...l,{stun:15,block:9,stop:3,push:2,gain:0.16}),
      medium:move('medium',...m,{stun:20,block:12,drive:1.3,push:3}),
      low:move('low','Rasteira',m[1]+1,4,m[3]+2,m[4]+10,m[5]-4,
        {level:'low',stun:18,maxY:75,minY:0,push:5}),
      heavy:move('heavy',...h,{level:'high',stun:24,block:16,drive:1.5,stop:7,push:6,gain:0.36}),
      launcher:move('launcher','Ascensão',m[1]+2,5,22,m[4]+3,power-23,
        {stun:27,block:13,stop:6,push:2.4,launch:16,maxY:263,drive:2}),
      anti:move('anti','Interceptação',l[1]+3,6,23,l[4]+24,power-16,
        {anti:true,maxY:365,launch:12,push:8,stun:20,block:12}),
      grab:move('grab',i===2?'Abraço sísmico':'Arremesso para trás',6,3,25,i===2?154:131,i===2?145:118,
        {type:'throw',stun:29,stop:7,push:0,gain:.25}),
      throw:move('throw','Projeção',5,3,27,i===2?154:131,i===2?145:118,
        {type:'throw',stun:29,stop:7,launch:9,push:12,gain:0.25}),
      super:move('super',c.superName,i===2?13:11,9,30,[280,715,278,250,379,552][i], [278,260,298,271,281,267][i],
        {cost:V.rules.specialCost,drive:[8,0,3,16,5,0][i],gain:0,stop:9,stun:36,block:20,launch:8,push:7,maxY:310}),
      team:convergences[i],
      link:move('link',c.superName,7,8,25,580,242,
        {cost:V.rules.specialCost,gain:0,stop:8,stun:26,block:17,launch:10,push:12,maxY:340})
    };
    if(i===2)out.titan=move('titan','Martelo do Titã',16,7,30,436,105,
      {cost:V.rules.specialCost,gain:0,level:'mid',drive:0,stop:8,stun:30,block:17,launch:5.7,push:1.4,minY:0,maxY:62});
    ['special','rush','skill'].forEach((id,j) => {
      out[id] = move(id,c.specials[j],...specials[i][j]);
    });
    ['assist','alt'].forEach((id,j) => {
      out[id] = move(id,c.assists[j],13,7,16,193,66,
        {stun:20,stop:4,push:5,gain:0.08,...support[i][j]});
    });
    out.ruin=move('ruin',...finishers[i][0]);
    out.fallFinish=move('fallFinish',...finishers[i][1]);
    Object.assign(out.ruin,{gain:.08,ender:true});
    Object.assign(out.fallFinish,{level:'high',air:true,minY:-90,maxY:184,gain:.08,ender:true});
    if (i===0) {
      // Ascensão. A ponta de cada ataque é registrada em relação à base dos pés.
      out.estopim=move('estopim','Estopim Solar',V.rules.estopim.dashAt+V.rules.estopim.dash,1,39,202,290,
        {cost:V.rules.specialCost,gain:0,stop:16,stun:124,block:20,push:9,minY:12,maxY:194});
      out.chisel=move('chisel','Cinzel rubro',5,3,11,171,49,
        {contact:93,tier:'light',minY:48,maxY:129,drive:1.8,stop:5,stun:19,block:9,push:1.95,gain:.16});
      out.knee=move('knee','Joelho de brasa',8,4,15,189,77,
        {contact:145,tier:'medium',minY:61,maxY:173,drive:4.8,stop:7,stun:24,block:12,push:2.85,gain:.21});
      out.axe=move('axe','Calcanhar solar',6,4,14,189,71,
        {contact:56,tier:'heavy',air:true,level:'high',minY:-36,maxY:134,stop:7,stun:25,block:12,push:2.3,gain:.17});
      // Preserva a ficha da Têmpera.
      Object.assign(out.light, {minY:78,maxY:156,push:1.9,stun:18});
      Object.assign(out.medium,{minY:61,maxY:162,stop:6,push:3.2,stun:24});
      Object.assign(out.heavy, {minY:71,maxY:184,stop:10,push:6.8,stun:25});
      Object.assign(out.low,   {stop:6});
      Object.assign(out.anti,  {stop:7});
      Object.assign(out.launcher,{stop:8,stun:31});
      Object.assign(out.skill, {stop:8,stun:32,launch:15,push:2.5,drive:3.8});
      Object.assign(out.special,{stop:8});
      Object.assign(out.rush,  {stop:9,stun:27});
    } else {
      const profile=directional[i];
      out.chisel=move('chisel',...profile.chisel);
      out.knee=move('knee',...profile.knee);
      out.axe=move('axe',...profile.axe);
      Object.assign(out.chisel,{tier:'light',minY:42,maxY:128,block:9,gain:.16});
      Object.assign(out.knee,{tier:'medium',minY:60,maxY:185,block:12,gain:.21});
      Object.assign(out.axe,{tier:'heavy',air:true,level:'high',minY:-36,maxY:134,block:12,gain:.17});
      const beats=rhythm[i];
      for (const id of ['light','medium','heavy','skill']) out[id].blockPush=out[id].push;
      ['light','medium','heavy'].forEach((id,j)=>{
        const [contact,stop,stun,push]=beats[j];
        Object.assign(out[id],{contact,stop,stun,push,minY:[70,56,64][j],maxY:Math.max(contact,[167,172,188][j])});
      });
      Object.assign(out.low,{stop:beats[1][1],stun:i===2?23:21});
      Object.assign(out.anti,{stop:beats[1][1]+1});
      Object.assign(out.launcher,{stop:beats[1][1]+2,stun:i===2?34:31});
      ['special','rush','skill'].forEach((id,j)=>{
        const [stop,stun]=beats[j+3];
        Object.assign(out[id],{stop,stun});
      });
      if(i===3) Object.assign(out.skill,{launch:14.8,push:2.35});
    }
    return out;
  });
  // A escala original é cadastrada durante a carga dos seis atlas base.
  // O convidado entra no menu ao iniciar o jogo e também pode ser usado
  // diretamente em simulações sem DOM. Nunca substitui a ficha de Orun.
  V.idLutador=item=>typeof item==='number'?item:item?.lutador??item?.id;
  V.impulseSpeed=f=>{
    const fighter=V.roster[V.idLutador(f)];
    return fighter.impulseSpeed??fighter.speed;
  };
  V.registrarEndeavor=()=>{
    if(V.roster[6])return V.roster[6];
    const c=V.roster[6]={
      id:6,name:'Endeavor',color:'#ff6837',role:'Pressão e alcance',hp:1400,
      mobility:2,range:4,difficulty:2,speed:passoSael.speed,impulseSpeed:4.65,endeavor:true,
      bio:'Abre espaço com fios de fogo e avança com um direto explosivo. Se o rival saltar, erga uma cortina de chamas.',
      quote:'Ainda não cheguei ao meu limite.',
      specials:['Hell Spider','Jet Burn','Hell Curtain'],superName:'Prominence Burn',
      assists:['Jet Burn','Hell Curtain'],cancels:['light>heavy','medium>launcher','low>heavy','heavy>special','heavy>rush','low>rush']
    };
    // Geometria compatível com o perfil pesado. Cada ataque e cada ficha
    // de movimento pertencem ao convidado e têm nomes e valores próprios.
    const m=V.moves[6]={},base=V.moves[2];
    const registrar=(key,name,damage,extra)=>m[key]={...base[key],name,damage,...extra};
    // Os pés e as versões aéreas conservam os tempos anteriores. Em pé,
    // os dois socos mantêm a janela ativa e aceleram a saída e o retorno.
    registrar('light','Jab curto',44,{startup:4,recovery:8,stop:4,
      ritmoChuteOuAr:{startup:6,recovery:10,stop:5}});
    // Quatro passos a menos de ação também reduzem a reação em quatro.
    // Evita que repetir apenas o médio prenda o rival na parede.
    registrar('medium','Direto de avanço',73,{startup:7,recovery:11,stop:7,stun:23,
      ritmoChuteOuAr:{startup:9,recovery:13,stop:8,stun:27}});
    registrar('heavy','Cruzado de direita',114,{startup:16,recovery:20});
    registrar('low','Rasteira curta',70,{startup:10,recovery:15});
    registrar('anti','Interceptação alta',96,{startup:9});
    registrar('launcher','Gancho ascendente',93,{startup:11});
    registrar('grab','Projeção de ombro',132,{range:141});
    registrar('throw','Projeção frontal',132,{range:141});
    registrar('chisel','Jab agachado',48,{startup:7});
    registrar('knee','Joelhada de avanço',79,{startup:10});
    registrar('axe','Calcanhar alto',76,{startup:8});
    m.special=move('special',c.specials[0],14,7,24,438,87,
      {tecnica:'special',minY:27,maxY:275,contact:151,push:8,stop:8,stun:24,block:13,gain:.2});
    m.rush=move('rush',c.specials[1],12,6,22,195,102,
      {tecnica:'rush',contact:145,maxY:218,stop:9,stun:25,block:14,push:12,launch:8.4,gain:.19});
    m.skill=move('skill',c.specials[2],8,9,25,184,99,
      {tecnica:'skill',anti:true,minY:0,maxY:392,contact:174,launch:14.1,push:5,stop:8,stun:27,block:13,gain:.18});
    // A ficha apresenta o total real contra um alvo parado. Cada contato
    // usa a escala do combo em andamento e pode ser interrompido.
    const total=partes=>partes.reduce((n,p,i)=>n+Math.round(p*V.rules.scaling**i),0);
    const raios=[53,56,65,192],dupla=[90,244];
    m.super=move('super',c.superName,13,18,27,520,total(raios),
      {tecnica:'super',cost:V.rules.specialCost,gain:0,minY:46,maxY:252,contact:149,stop:11,stun:31,block:21,
       push:10,launch:7,partes:raios,intervalo:5,janela:3});
    m.team=convergence('Plus Ultra Prominence Burn',15,24,24,480,total(dupla),
      {tecnica:'team',contact:125,maxY:291,reach:480,stop:13,stun:32,block:25,push:10,launch:-20.5,
       partes:dupla,intervalo:15,janela:7});
    m.assist=move('assist',c.assists[0],13,6,18,205,72,
      {tecnica:'rush',drive:7,stun:20,push:6,gain:.08});
    m.alt=move('alt',c.assists[1],11,7,21,185,66,
      {tecnica:'skill',drive:3,anti:true,stun:22,launch:10,push:5,gain:.08,minY:0,maxY:316});
    m.link=move('link',c.superName,8,7,22,520,235,
      {tecnica:'super',cost:V.rules.specialCost,gain:0,stop:8,stun:25,block:17,launch:9,push:12,maxY:325});
    V.perfilDefensivo[6]={...V.perfilDefensivo[2],golpe:'heavy'};
    V.footwork[6]={...V.footwork[2]};
    V.ruptura[6]={...V.ruptura[2],stride:[...V.ruptura[2].stride],step:'Deslocamento'};
    return c;
  };
})();
