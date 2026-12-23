// R19. Sincronizar cada exposição dos golpes da edição de combate a uma pose Cartum.
// Os números são passos completos do relógio da luta. O desenho fica parado
// durante a pausa de impacto. Não existe interpolação de uma célula na outra.
(()=>{
 'use strict';
 const V=globalThis.V,C=V.Cartum;
 const roteiro={0:{},3:{}};
 // Em cada entrada, anotar o início de cada exposição e a célula que deve
 // aparecer. As janelas de preparo, atividade e retorno são escaladas
 // separadamente caso uma variante da técnica mude a duração em combate.
 // Chaves repetidas sustentam a pose quando o original trocava só o arrasto.
 function ligar(id,nome,preparo,ativo,volta,seq){
   const fotos=[],celulas=[];
   let fim=preparo+ativo+volta;
   for(const par of seq.split(' ')){
     const [t,k]=par.split(':');
     fotos[+t]=k;
     celulas.push(k);
   }
   for(let i=1;i<fim;i++)fotos[i]??=fotos[i-1];
   roteiro[id][nome]={preparo,ativo,volta,fotos,celulas};
 }

 // Kairo. O cruzado e o gancho preparam com os ombros em oposição.
 // A bota recolhe pelo joelho antes de abrir a base. As entradas aéreas
 // separam o soco horizontal do martelo e o chute em arco descendente.
 ligar(0,'light',4,3,8,
   '0:ataque0 1:direto0 2:direto3 3:direto2 4:direto2 6:soltar0 8:soltar1 10:direto0 12:ataque0 14:folego0');
 ligar(0,'P1',4,3,8,
   '0:ataque0 1:direto0 2:direto3 3:direto2 4:direto2 6:soltar0 8:soltar1 10:direto0 11:ataque0 12:ligar0 14:folego0');
 ligar(0,'K1',4,3,9,
   '0:baixo1 1:baixo2 2:baixo4 3:encaixe0 4:perna3 9:baixo4 10:baixo2 11:baixo1 12:baixo0 14:ataque0');
 ligar(0,'ar/light',4,3,8,
   '0:arco1 1:voo1 2:salto2 3:perna5 4:perna5 6:remate2 7:remate2 8:salto2 10:voo2 11:arco1 12:voo4 14:voo5');
 ligar(0,'ar/P1',4,3,8,
   '0:arco1 1:voo1 2:salto2 3:perna5 4:perna5 6:remate2 7:remate2 8:salto2 10:voo2 11:arco1 12:voo4 14:voo5');
 ligar(0,'ar/K1',4,3,8,
   '0:voo2 2:arco1 3:encaixe4 4:perna4 6:remate3 7:golpe3 9:encaixe4 11:voo3 12:voo4 13:voo5');
 ligar(0,'medium',7,4,11,
   '0:ataque0 1:baixo0 3:ataque2 5:ataque4 6:ataque3 7:ataque3 9:cinema3 11:cinema3 12:cinema2 14:ataque4 16:baixo0 18:ataque0 20:ligar0 21:folego0');
 ligar(0,'P2',7,4,11,
   '0:ataque0 1:baixo0 3:ataque2 5:ataque4 6:cinema2 7:ataque3 9:cinema3 13:cinema2 14:ataque4 15:ataque2 16:baixo0 18:ataque0 20:folego0');
 ligar(0,'K2',7,4,13,
   '0:ataque0 1:passo3 3:perna0 5:tecnica1 6:encaixe3 7:golpe5 14:perna2 16:encaixe3 17:perna0 19:passo3 21:ataque0');
 ligar(0,'ar/medium',6,4,11,
   '0:voo1 1:voo2 2:arco1 4:encaixe4 5:encaixe4 6:perna4 8:golpe3 11:perna4 14:encaixe4 15:arco1 17:voo4 19:voo5');
 ligar(0,'ar/P2',6,4,11,
   '0:voo1 1:voo2 3:andar5 4:arco1 5:salto2 6:perna5 8:remate2 10:salto2 13:andar5 15:arco1 16:voo4 18:voo5');
 ligar(0,'ar/K2',6,4,11,
   '0:voo1 1:voo2 2:arco1 4:encaixe4 5:encaixe4 6:perna4 8:golpe3 11:perna4 14:encaixe4 15:arco1 17:voo4 19:voo5');
 ligar(0,'low',8,4,13,
   '0:ataque0 1:baixo0 2:baixo1 4:baixo2 6:baixo4 7:baixo4 8:perna3 11:remate1 13:baixo4 16:baixo2 18:baixo5 20:baixo0 23:folego0');
 ligar(0,'heavy',14,4,18,
   '0:ataque0 1:baixo0 3:ligar0 4:passo0 6:passo3 7:perna0 12:encaixe3 13:encaixe3 14:encaixe2 16:perna1 20:encaixe3 23:perna0 26:passo3 28:baixo0 30:ligar0 31:ataque0 33:baixo0 34:folego0');
 ligar(0,'P3',14,4,18,
   '0:ataque0 2:baixo0 4:ataque2 8:baixo0 10:ligar2 11:golpe0 13:ataque4 14:golpe1 16:encaixe1 21:golpe1 23:ataque4 26:golpe0 27:ataque2 28:baixo0 31:ataque0 33:folego0');
 ligar(0,'K3',14,4,20,
   '0:ataque0 1:baixo0 3:ligar0 4:passo0 6:passo3 7:perna0 12:encaixe3 13:encaixe3 14:encaixe2 16:perna1 19:encaixe3 20:tecnica1 24:perna0 29:passo3 34:baixo0 36:folego0 37:folego0');
 ligar(0,'ar/heavy',9,4,18,
   '0:voo2 1:salto3 3:cinema4 7:encaixe5 8:tecnica5 9:tecnica5 11:cinema5 15:tecnica5 18:salto2 19:arco1 22:voo4 25:voo5');
 ligar(0,'ar/P3',9,4,18,
   '0:voo2 1:salto3 3:cinema4 7:encaixe5 8:tecnica5 9:tecnica5 11:cinema5 15:tecnica5 16:salto2 18:andar5 19:arco1 22:voo4 25:voo5');
 ligar(0,'ar/K3',9,4,18,
   '0:voo2 2:arco1 3:encaixe4 7:tecnica2 8:perna4 9:golpe3 11:remate3 17:encaixe4 18:arco1 22:voo4 26:voo5');
 ligar(0,'launcher',9,5,22,
   '0:ataque0 1:baixo0 3:baixo1 4:arco3 7:golpe0 8:encaixe1 9:encaixe1 11:ataque5 15:tecnica3 18:encaixe1 22:golpe1 25:ataque2 28:baixo0 31:folego0 35:folego0');
 ligar(0,'anti',7,6,23,
   '0:ataque0 1:baixo0 2:baixo1 3:arco3 5:golpe1 6:golpe1 7:encaixe1 10:ataque5 15:encaixe1 18:golpe1 21:ataque4 24:ataque2 27:baixo0 29:ataque0 32:folego0 35:folego0');
 ligar(0,'super',11,9,30,
   '0:cinema0 3:cinema1 7:ataque2 11:cinema3 25:ataque4 33:ataque2 38:ataque0 46:folego0');
 ligar(0,'ar/super',11,9,30,
   '0:andar5 3:salto2 7:encaixe5 11:perna5 25:tecnica5 33:salto2 38:voo4 46:voo5');
 ligar(0,'team',14,9,34,
   '0:ataque0 3:ataque2 8:cinema1 12:cinema2 14:ataque3 19:cinema3 30:ataque4 43:ligar0');
 ligar(0,'ar/team',14,9,34,
   '0:encaixe4 3:andar5 8:salto2 12:encaixe5 14:perna5 19:tecnica5 30:voo4 43:voo5');
 ligar(0,'link',7,8,25,
   '0:cinema0 1:ataque0 2:canal1 3:canal2 4:canal3 5:canal4 6:canal5 7:ataque3 13:cinema3 15:cinema2 20:ataque4 24:salto5 28:baixo5 32:baixo0 36:folego0');
 ligar(0,'special',8,5,16,
   '0:ataque0 1:canal0 2:canal1 4:canal2 6:canal3 7:canal4 8:forja4 10:forja5 13:ataque3 15:ataque4 18:ligar3 20:baixo0 22:ataque0 24:ligar0 27:folego0');
 ligar(0,'ar/special',8,5,16,
   '0:salto2 2:andar5 4:salto3 7:salto2 8:perna5 10:tecnica5 13:salto2 16:andar5 18:salto3 21:voo4 24:voo5');
 ligar(0,'rush',11,7,22,
   '0:ataque0 1:baixo0 3:baixo1 5:pique0 6:arranque0 9:pique1 10:arranque3 11:cinema3 16:ataque3 18:cinema2 21:arranque2 23:arranque5 26:salto5 29:baixo5 32:baixo0 34:ataque0 37:folego0 39:folego0');
 ligar(0,'skill',8,7,24,
   '0:ataque0 1:baixo0 2:baixo1 4:ataque2 6:golpe0 7:golpe1 8:encaixe1 10:ataque5 13:tecnica3 15:cinema4 18:ataque5 21:encaixe1 24:golpe1 27:ataque2 30:baixo5 33:baixo0 36:folego0 38:folego0');
 ligar(0,'assist',13,7,16,
   '0:ligar0 2:baixo0 4:baixo1 6:arranque5 7:arranque0 9:arranque1 11:atitude4 13:ataque3 18:cinema3 20:cinema2 22:arranque2 24:arranque5 26:salto5 28:baixo5 30:baixo0 32:ataque0 34:folego0 35:folego0');
 ligar(0,'alt',13,7,16,
   '0:ataque0 2:baixo0 4:baixo1 6:arco3 9:ataque2 11:golpe1 13:encaixe1 15:ataque5 18:tecnica3 20:ataque5 22:encaixe1 24:golpe1 26:ataque2 28:baixo5 30:baixo0 32:ataque0 34:folego0 35:folego0');
 ligar(0,'ruin',10,4,24,
   '0:ataque0 2:canal1 6:canal3 10:canal5 20:canal4 26:canal2 32:ataque0 35:folego0');
 ligar(0,'ar/fallFinish',7,5,22,
   '0:salto3 2:cinema4 4:encaixe5 7:cinema5 23:voo4 29:voo5');
 ligar(0,'estopim',52,1,39,
   '0:cinema0 4:ataque0 7:ataque2 10:cinema1 32:canal0 48:arranque0 49:arranque3 50:cinema2 51:ataque3 52:cinema3 78:ataque4 86:ataque0');
 ligar(0,'chisel',5,3,11,
   '0:baixo0 1:baixo1 2:baixo2 3:remate0 4:tecnica0 5:tecnica0 8:remate0 9:baixo2 11:baixo1 13:baixo0 15:ataque0 17:folego0');
 ligar(0,'knee',8,4,15,
   '0:ataque0 1:baixo0 2:baixo1 4:passo3 6:perna0 7:perna0 8:tecnica1 10:encaixe3 13:perna0 16:passo3 19:baixo1 21:baixo0 24:ataque0 25:folego0 26:folego0');
 ligar(0,'ar/axe',6,4,14,
   '0:voo2 1:arco1 2:encaixe4 4:tecnica2 5:golpe3 6:golpe3 8:remate3 12:encaixe4 14:salto3 17:voo4 20:voo5');

 // Lume. A versão de combate usa a perna agachada no chisel e em K1.
 // Ela se abaixa pelo quadril antes de abrir e recolhe ainda no chão.
 ligar(3,'light',3,3,8,
   '0:direto0 1:direto3 2:direto1 3:direto2 5:soltar0 6:soltar0 7:soltar1 9:direto0 11:ligar0 13:folego0');
 ligar(3,'P1',3,3,8,
   '0:direto0 1:direto3 2:direto1 3:direto2 6:soltar0 9:soltar1 10:direto0 11:folego0');
 ligar(3,'K1',3,3,9,
   '0:baixo0 1:baixo1 2:baixo2 3:perna3 5:remate0 8:baixo2 9:baixo1 10:baixo0 13:folego0');
 ligar(3,'ar/light',3,3,8,
   '0:voo2 1:andar5 2:salto2 3:perna5 5:tecnica5 6:tecnica5 7:salto2 8:andar5 9:voo2 10:voo3 11:voo4 12:voo5 13:voo5');
 ligar(3,'ar/P1',3,3,8,
   '0:voo2 1:andar5 2:salto2 3:perna5 5:tecnica5 6:tecnica5 7:salto2 8:andar5 9:voo2 10:voo3 11:voo4 12:voo5 13:voo5');
 ligar(3,'ar/K1',3,3,8,
   '0:voo2 1:andar5 2:encaixe4 3:perna4 6:golpe3 9:encaixe4 10:voo3 11:voo4');
 ligar(3,'medium',6,4,10,
   '0:ataque0 1:passo3 3:perna0 5:encaixe3 6:perna1 8:golpe5 10:golpe5 11:encaixe3 13:perna0 17:passo3 19:folego0');
 ligar(3,'P2',6,4,10,
   '0:ataque0 1:ataque2 4:baixo0 5:ligar3 6:ataque3 8:atitude5 10:ataque1 12:ligar3 13:ataque4 14:baixo0 16:ligar0 18:folego0');
 ligar(3,'K2',6,4,12,
   '0:ataque0 1:passo3 3:perna0 5:encaixe3 6:perna1 8:golpe5 10:golpe5 11:tecnica4 12:encaixe3 14:perna0 18:passo3 21:folego0');
 ligar(3,'ar/medium',5,4,10,
   '0:voo2 1:andar5 2:arco1 4:encaixe4 5:perna4 7:golpe3 9:golpe3 10:encaixe4 12:andar5 14:voo3 16:voo4 17:voo5 18:voo5');
 ligar(3,'ar/P2',5,4,10,
   '0:voo2 2:salto2 3:andar5 4:andar4 5:golpe4 11:salto2 14:voo3 15:voo4 16:voo5');
 ligar(3,'ar/K2',5,4,10,
   '0:voo2 1:andar5 2:arco1 4:encaixe4 5:perna4 7:golpe3 9:golpe3 10:encaixe4 11:arco1 12:andar5 14:voo3 16:voo4 17:voo5 18:voo5');
 ligar(3,'low',7,4,12,
   '0:baixo0 2:baixo1 3:encaixe0 6:baixo4 7:perna3 10:remate0 11:remate0 12:baixo2 14:baixo1 20:baixo0 22:folego0');
 ligar(3,'heavy',12,4,15,
   '0:ligar0 3:ataque2 6:baixo1 8:perna0 10:encaixe3 11:encaixe2 12:perna1 14:perna2 16:perna2 17:encaixe3 19:perna0 25:passo3 27:ligar0 29:folego0');
 ligar(3,'P3',12,4,15,
   '0:ataque0 2:baixo0 4:ataque2 9:golpe0 11:ataque4 12:golpe1 14:encaixe1 18:golpe1 21:ataque4 23:golpe0 24:ataque2 26:ataque0 28:folego0');
 ligar(3,'K3',12,4,17,
   '0:ligar0 3:ataque2 6:baixo1 8:perna0 10:encaixe3 11:encaixe2 12:remate2 14:perna1 16:perna1 17:encaixe3 18:perna0 21:passo3 25:passo4 29:ligar0 31:folego0 32:folego0');
 ligar(3,'ar/heavy',8,4,15,
   '0:voo2 2:andar5 4:encaixe4 7:arco1 8:perna4 10:golpe3 12:golpe3 13:encaixe4 15:andar5 17:salto3 19:voo2 21:voo3 23:voo4 25:voo5 26:voo5');
 ligar(3,'ar/P3',8,4,15,
   '0:voo2 2:salto3 4:andar5 5:salto2 7:perna5 8:tecnica5 16:salto2 17:voo2 19:voo4 23:voo5');
 ligar(3,'ar/K3',8,4,15,
   '0:voo2 2:salto3 4:andar5 5:encaixe4 7:arco1 8:perna4 10:golpe3 16:encaixe4 17:voo3 19:voo4 23:voo5');
 ligar(3,'launcher',8,5,22,
   '0:ligar0 2:ataque2 4:baixo1 7:golpe1 8:encaixe1 10:ataque5 13:ataque5 14:encaixe1 18:ataque2 27:ataque0 31:ligar0 33:folego0 34:folego0');
 ligar(3,'anti',6,6,23,
   '0:ligar0 1:ataque2 3:baixo1 4:perna0 5:encaixe3 6:tecnica2 9:encaixe2 13:encaixe3 15:perna0 19:passo3 25:baixo0 29:ataque0 31:ligar0 33:folego0');
 ligar(3,'super',11,9,30,
   '0:ataque0 3:perna0 7:encaixe3 11:encaixe2 25:encaixe3 33:perna0 38:ataque0 46:folego0');
 ligar(3,'ar/super',11,9,30,
   '0:encaixe4 3:salto2 7:cinema4 11:perna4 25:golpe3 33:encaixe4 38:voo4 46:voo5');
 ligar(3,'team',12,11,28,
   '0:ligar0 3:cinema1 6:ataque2 9:cinema2 12:cinema3 18:tecnica2 26:encaixe4 41:salto5');
 ligar(3,'ar/team',12,11,28,
   '0:salto3 3:salto2 6:andar5 9:cinema4 12:perna4 18:cinema5 26:encaixe4');
 ligar(3,'link',7,8,25,
   '0:ataque0 1:baixo0 2:cinema1 3:arranque3 4:arranque0 5:andar4 6:encaixe4 7:perna4 9:golpe3 10:encaixe4 11:arco1 12:salto3 13:perna4 14:remate3 15:golpe3 20:encaixe4 24:salto5 28:baixo5 32:baixo0 36:folego0');
 ligar(3,'special',6,6,17,
   '0:ligar0 2:passo3 3:perna0 5:encaixe3 6:perna1 8:encaixe2 10:remate2 12:encaixe3 15:perna0 18:passo3 20:baixo0 23:ligar0 26:folego0 28:folego0');
 ligar(3,'ar/special',6,6,17,
   '0:andar5 2:salto3 3:salto2 5:cinema4 6:perna4 9:remate3 12:golpe3 15:encaixe4 18:voo3 20:voo4 23:voo5 28:voo5');
 ligar(3,'rush',9,7,19,
   '0:ligar0 2:arranque0 5:pique1 6:pique2 8:pique3 9:perna3 12:remate1 16:baixo4 19:encaixe0 21:baixo2 24:baixo1 27:baixo0 30:ligar0 32:folego0 34:folego0');
 ligar(3,'skill',7,8,23,
   '0:perna0 2:arranque0 4:encaixe3 6:tecnica1 7:cinema4 10:perna4 12:tecnica4 15:andar5 18:salto5 21:baixo4 24:baixo2 26:baixo1 29:baixo5 32:baixo0 35:folego0 36:folego0');
 ligar(3,'assist',13,7,16,
   '0:ataque0 3:arranque0 5:arranque1 8:arranque2 10:arranque5 13:perna3 16:remate1 20:arranque5 22:baixo4 25:baixo2 27:baixo1 29:baixo0 31:ataque0 34:folego0 35:folego0');
 ligar(3,'alt',13,7,16,
   '0:cinema2 3:arranque0 6:encaixe3 10:tecnica1 13:cinema4 15:perna4 18:tecnica4 20:salto5 22:baixo4 24:baixo2 26:baixo1 28:baixo5 30:baixo0 32:ligar0 34:folego0 35:folego0');
 ligar(3,'ruin',8,4,20,
   '0:ligar0 2:passo3 5:perna0 7:encaixe3 8:cinema3 12:encaixe2 16:encaixe3 20:perna0 24:passo3 28:folego0');
 ligar(3,'ar/fallFinish',5,5,18,
   '0:salto3 2:cinema4 5:cinema5 18:voo4 21:voo5');
 ligar(3,'chisel',4,3,9,
   '0:baixo0 1:baixo1 2:baixo2 3:baixo4 4:perna3 7:encaixe0 8:baixo2 10:baixo1 12:baixo0 14:ligar0 15:folego0');
 ligar(3,'knee',6,4,12,
   '0:ligar0 1:baixo0 3:baixo1 5:perna0 6:encaixe3 8:tecnica1 10:tecnica1 11:encaixe3 13:perna0 15:passo3 17:baixo0 19:ligar0 21:folego0');
 ligar(3,'ar/axe',5,4,11,
   '0:voo2 1:andar5 2:encaixe4 3:tecnica2 4:perna4 5:cinema5 7:golpe3 9:golpe3 10:encaixe4 12:salto3 14:voo2 16:voo4 18:voo5');

 // No Estopim que conectou, o braço começa a recolher aos 62 passos.
 // Se a investida passou no vazio, mantém a extensão até o passo 78.
 ligar(0,'estopimContato',52,1,39,
   '0:cinema0 4:ataque0 7:ataque2 10:cinema1 32:canal0 48:arranque0 49:arranque3 50:cinema2 51:ataque3 52:cinema3 62:cinema2 70:ataque4 76:ataque0 81:ligar0 86:folego0');
 C.equipe16=(id,index)=>roteiro[id]?.team?.celulas[index];

 // Coordenadas normalizadas da luva de Kairo nos desenhos complementares.
 // O emissor e o desenho usam a mesma escolha antes de aplicar o espelho.
 C.uv16={
   arco1:[.834,.325],arco3:[.838,.268],pique0:[.897,.340],pique1:[.873,.299],
   forja0:[.346,.461],forja1:[.550,.464],forja2:[.554,.454],
   forja3:[.534,.457],forja4:[.853,.281],forja5:[.846,.290],
   arranque0:[.947,.237],arranque1:[.936,.333],arranque2:[.925,.315],
   arranque3:[.945,.233],arranque5:[.620,.937],encaixe0:[.611,.903],
   encaixe1:[.946,.058],encaixe4:[.885,.328],encaixe5:[.803,.061],
   golpe0:[.895,.264],golpe1:[.941,.257],golpe4:[.939,.045],passo3:[.821,.233],
   baixo2:[.890,.374],baixo4:[.592,.920],base:[.826,.229],
   // Saída de especiais. A guarda regressa no tempo corrente da luta.
   folego0:[.764,.223],folego1:[.757,.269],folego2:[.743,.286],folego3:[.729,.340],
   folego4:[.726,.333],folego5:[.724,.343],folego6:[.719,.350],folego7:[.714,.357]
 };

 // A porcentagem na prancha é medida depois de aparar a transparência
 // e inverter as folhas de Lume para o sentido local positivo de ataque.
 // Nas luvas conta a falange da frente, nos chutes a ponta do calçado.
 const extremidade={
   0:{soltar0:[.906,.394],direto3:[.984,.309],remate0:[.985,.329],remate1:[.985,.936],remate2:[.985,.29],remate3:[.985,.936],direto2:[.988,.39],ataque1:[.989,.219],ataque3:[.989,.236],ataque5:[.829,.039],
      golpe0:[.918,.247],golpe1:[.986,.272],golpe2:[.985,.867],andar4:[.951,.442],
      golpe3:[.985,.779],golpe4:[.984,.045],golpe5:[.983,.340],
      encaixe1:[.983,.065],encaixe2:[.988,.163],perna1:[.984,.270],
      perna2:[.993,.455],perna3:[.985,.896],perna4:[.988,.343],
      perna5:[.989,.284],tecnica0:[.983,.378],tecnica1:[.943,.423],
      tecnica2:[.956,.133],tecnica3:[.770,.044],tecnica5:[.983,.532],
      cinema3:[.982,.307],cinema5:[.967,.948]},
   3:{soltar0:[.988,.415],direto1:[.976,.352],remate0:[.989,.937],remate1:[.985,.919],remate2:[.986,.311],remate3:[.977,.835],direto2:[.99,.39],ataque1:[.987,.225],ataque3:[.988,.261],ataque5:[.851,.058],
      golpe0:[.825,.281],golpe1:[.987,.274],golpe2:[.982,.842],
      golpe3:[.981,.831],golpe4:[.983,.048],golpe5:[.988,.349],
      encaixe1:[.897,.109],encaixe2:[.989,.194],perna1:[.985,.322],
      perna2:[.985,.503],perna3:[.984,.925],perna4:[.985,.369],
      perna5:[.985,.281],tecnica0:[.987,.356],tecnica1:[.937,.449],
      tecnica2:[.826,.109],tecnica3:[.852,.048],tecnica4:[.981,.559],
      tecnica5:[.987,.506],atitude5:[.983,.271],cinema3:[.988,.313],
      cinema5:[.982,.829]}
 };
 const normais=new Set(['light','medium','heavy','axe','launcher','anti','low','chisel','knee']);
 C.fisico=(id,move)=>C.on&&(id===0||id===3)&&normais.has(move);
 C.somenteMembro=f=>f.state==='attack'&&C.fisico(f.id,f.move?.id);
 // Os especiais que reutilizam a mesma pose conservam o desenho da R21.
 C.destinos=id=>{
   const fisicas=new Set(),outras=new Set();
   for(const [nome,r] of Object.entries(roteiro[id])){
     const m=nome.split('/').at(-1);
     (normais.has(m)||/^[PK][123]$/.test(m)?fisicas:outras).add(r.fotos[r.preparo]);
   }
   return {fisicas,outras};
 };
 C.Velocidade?.roteiroPronto();
 const pouso=C.pouso17;
 const passo=(i,total,n)=>Math.min(n-1,Math.floor(i*n/Math.max(total,1)));
 function desenho(f,track){
   const {preparo,ativo,volta,fotos}=track,m=f.move,t=f.t||0;
   const age=t-m.startup,tail=age-m.active;
   if(age<0)return fotos[passo(t,m.startup,preparo)];
   if(tail<0)return fotos[preparo+passo(age,m.active,ativo)];
   if(m.air&&f.y<=0){
     if(m.id==='fallFinish')return 'ligar0';
     // Os dois especiais longos conservam o trecho de volta da ficha
     // terrestre na aterrissagem. Os demais têm saída curta própria.
     if(m.id==='team'||m.id==='super'){
       const terrestre=roteiro[f.id][m.id];
       // A pose ativa não é interrompida pela troca de pista no ar.
       // Somente o próximo marco da recuperação usa o apoio no piso.
       const index=terrestre.preparo+terrestre.ativo;
       const offset=passo(tail,m.recovery,terrestre.volta);
       if(terrestre.fotos[index+offset]===terrestre.fotos[index-1])return fotos[preparo+ativo-1];
       return terrestre.fotos[index+offset];
     }
     return pouso[Math.min(f.passada?.impacto??tail,pouso.length-1)];
   }
   // Concluir a última exposição antes de retomar a respiração da guarda.
   return fotos[preparo+ativo+passo(tail,m.recovery,volta)];
 }
 C.ataque16=function(f,o,base){
   const m=f.move;
   if(!m||!roteiro[f.id]||f.grip||m.id==='grab'||m.id==='throw')return base;
   const nome=m.id==='estopim'&&f.landed?'estopimContato':m.labStrike||m.id;
   const track=roteiro[f.id][(m.air?'ar/':'')+nome]||roteiro[f.id][nome];
   if(!track)return base;
   let key=desenho(f,track);
   if(m.startup>=4&&f.t===m.startup-3&&C.somenteMembro(f)&&!V.movimentoReduzido()){
     const anterior=desenho({...f,t:f.t-1},track);
     if(key===anterior)key=desenho({...f,t:f.t+1},track);
   }
   if(!normais.has(m.id))return [key];
   // Em cancelamentos a mesma ficha já inclui a preparação do próximo golpe.
   // Não intercalar um único quadro do elo antigo entre duas poses idênticas.
   const primeiro=m.startup,ultimo=primeiro+m.active-1;
   const t=Math.max(primeiro,Math.min(ultimo,f.t));
   const folga=t-f.t;
   const janela=folga>0?Math.min(primeiro,7):Math.min(m.recovery,9);
   if(!janela||Math.abs(folga)>=janela||m.air&&!f.y&&folga<0)return [key];
   // Na edição de seis botões, P e K partilham duração, mas a ponta de
   // contato muda de lugar. Consultar o mesmo ramo usado pela simulação.
   const impacto=folga?{...f,t,phase:'active'}:f;
   const ponta=V.Corpo.tip?.(impacto,o.separation)??base?.[1];
   if(!ponta)return [key];
   // Preparar o deslocamento de alcance no desenho anterior e terminar
   // no recuo. O mesmo desenho não deve saltar de posição ao entrar ou
   // sair da janela ativa. Só muda a origem horizontal da célula inteira.
   const foto=folga?desenho(impacto,track):key;
   const origem=enquadrar(impacto,o,[foto]).x;
   const passo=p=>enquadrar(impacto,o,[foto,p]).x-origem;
   let dx=passo(ponta);
   const {fotos,preparo,ativo}=track;
   if(!folga&&m.active>1&&fotos[preparo]===fotos[preparo+ativo-1]){
     // O contato usa a mesma extensão enquanto o punho ou a bota
     // permanece no alvo. Distribuir o avanço das duas pontas de R10
     // pelo intervalo inteiro para que não haja um salto na segunda.
     const em=i=>i===t?ponta:V.Corpo.tip?.({...f,t:i},o.separation)??ponta;
     const inicio=passo(em(primeiro)),fim=passo(em(ultimo));
     dx=inicio+(fim-inicio)*(t-primeiro)/(m.active-1);
   }
   const u=1-Math.abs(folga)/janela;
   // O direto de Kairo começa a abrir no último quadro de preparo.
   // A luva só atinge o alcance completo no primeiro quadro ativo.
   if(key==='direto2'&&f.id===0&&folga===1)dx-=28;
   const maximo=Math.min(46,primeiro*8);
   const curva=janela<7?u:u*u*(3-2*u);
   return [key,{passo16:Math.min(maximo,dx)*curva}];
 };
 const enquadrar=C.enquadrar;
 C.enquadrar=function(f,o,choice){
   const caixa=enquadrar(f,o,choice);
   if(choice[1]?.passo16)caixa.x+=choice[1].passo16;
   return caixa;
 };

 // O cálculo do jogo resolve o acerto, a guarda e o dano primeiro. Para
 // uma centelha de golpe físico, localizar a mão ou o calçado no recorte
 // que o atacante realmente exibia, mesmo se já entrou em reação à troca.
 const antigo=V.ContatoVisual.alinhar;
 V.ContatoVisual.alinhar=function(e,f,d){
   const ok=antigo.call(this,e,f,d),q=e.toque;
   if(!ok||!C.on||!q||!normais.has(q.move.id)||!extremidade[f.id]||
      !V.Prisma.ligada()||!C.books?.[f.id]?.golpe0)return ok;
   const dist=(d.x-f.x)*q.dir,o={separation:dist};
   const atk={id:f.id,state:'attack',phase:'active',move:q.move,t:q.t,y:f.y};
   const choice=C.ataque16(atk,o,null),uv=extremidade[f.id][choice?.[0]];
   if(!uv)return ok;
   const r=C.enquadrar(atk,o,choice),x=r.x+r.w*uv[0],h=f.y-r.y-r.h*uv[1];
   const grau=e.move==='light'||e.move==='chisel'?0:e.move==='medium'||e.move==='knee'||e.move==='low'?1:2;
   const limite=dist-(e.damage>0?0:V.Caixas.half);
   const gap=limite-x;
   const dx=gap>6?Math.min(gap,58):Math.min(gap,0);
   const y=Math.min(q.hi,Math.max(q.lo,h));
   e.x=f.x+q.dir*(x+dx);
   e.y=y;
   delete e.ligacao;delete e.desvio;delete e.elo;
   if(dx>=0&&(dx||h!==y))e.ligacao={dx,dy:h-y,grau};
   else if(dx<0&&h!==y)e.desvio={dx:Math.min(-dx,V.Caixas.half),dy:h-y,grau};
   return ok;
 };
})();
