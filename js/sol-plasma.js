// Gerado por work/sol-prisma/importar.cjs com os efeitos e âncoras da sala Prisma.
globalThis.V.criarPlasma=function(images){
'use strict';
// Malhas de fita do Blender, em coordenadas locais.
const Orbitas=[[2,0.19,[1.3,0.0,-0.35,0.0,1.29326,0.08328,-0.34206,0.00256,1.28118,0.16569,-0.33228,0.00471,1.26384,0.24688,-0.32154,0.00686,1.24132,0.32652,-0.31014,0.00894,1.21373,0.40427,-0.29824,0.01084,1.1812,0.47979,-0.28593,0.01244,1.14391,0.55276,-0.27332,0.01368,1.10202,0.62286,-0.26046,0.01456,1.05573,0.68978,-0.24741,0.01515,1.00529,0.75325,-0.23422,0.01557,0.95093,0.81298,-0.22092,0.01596,0.89292,0.86871,-0.20757,0.01646,0.83156,0.9202,-0.19418,0.01717,0.76714,0.96724,-0.18079,0.01814,0.69999,1.00962,-0.16743,0.01934,0.63045,1.04718,-0.15411,0.0207,0.55887,1.07976,-0.14085,0.02208,0.48562,1.10725,-0.12767,0.02336,0.41105,1.12954,-0.11458,0.02444,0.33555,1.14658,-0.1016,0.0253,0.25951,1.15832,-0.08873,0.02597,0.18331,1.16476,-0.07597,0.02659,0.10733,1.16592,-0.06334,0.02737,0.03195,1.16186,-0.05083,0.02852,-0.04245,1.15265,-0.03844,0.03024,-0.11551,1.13841,-0.02616,0.03265,-0.18686,1.11928,-0.014,0.03575,-0.25617,1.09541,-0.00194,0.03941,-0.3231,1.06702,0.01002,0.04335,-0.38735,1.0343,0.02189,0.04718,-0.44862,0.9975,0.03369,0.05047,-0.50665,0.95689,0.04544,0.0528,-0.56118,0.91274,0.05714,0.05384,-0.612,0.86536,0.06881,0.05343,-0.65891,0.81505,0.08048,0.05157,-0.70174,0.76213,0.09215,0.04849,-0.74035,0.70696,0.10386,0.04457,-0.77463,0.64985,0.11561,0.04032,-0.8045,0.59117,0.12744,0.03628,-0.8299,0.53125,0.13935,0.03295,-0.85081,0.47046,0.15139,0.03069,-0.86723,0.40913,0.16355,0.0297,-0.87919,0.34759,0.17588,0.02996,-0.88674,0.2862,0.18838,0.03127,-0.88998,0.22525,0.20109,0.03328,-0.88901,0.16507,0.21401,0.03556,-0.88395,0.10594,0.22718,0.03769,-0.87497,0.04815,0.24061,0.0393,-0.86222,-0.00804,0.25432,0.04017,-0.8459,-0.0624,0.26832,0.04022,-0.82622,-0.11469,0.28264,0.03948,-0.80338,-0.16473,0.29728,0.03814,-0.77762,-0.21232,0.31227,0.0364,-0.74916,-0.25732,0.32761,0.03447,-0.71826,-0.29958,0.34332,0.03251,-0.68516,-0.339,0.3594,0.03055,-0.65011,-0.37548,0.37586,0.02856,-0.61335,-0.40896,0.39271,0.0264,-0.57515,-0.43939,0.40995,0.02389,-0.53573,-0.46673,0.42759,0.02087,-0.49535,-0.49099,0.44562,0.01719,-0.45423,-0.51217,0.46404,0.01281,-0.4126,-0.5303,0.48285,0.0076,-0.37067,-0.54542,0.50205,0.0]],[2,0.18,[1.07001,0.74785,-0.23793,0.0,1.01949,0.80751,-0.23209,0.00069,0.96554,0.86368,-0.22473,0.00126,0.90838,0.91616,-0.21671,0.00184,0.84828,0.96474,-0.20826,0.0024,0.78549,1.00925,-0.19954,0.00291,0.72029,1.04952,-0.19063,0.00334,0.65297,1.08541,-0.18159,0.00367,0.58383,1.11678,-0.17247,0.00391,0.51317,1.14354,-0.1633,0.00407,0.44131,1.16561,-0.15411,0.00418,0.36857,1.18293,-0.14492,0.00428,0.29529,1.19547,-0.13574,0.00442,0.22177,1.2032,-0.12658,0.00461,0.14836,1.20616,-0.11744,0.00487,0.07537,1.20436,-0.10833,0.00519,0.00313,1.19789,-0.09925,0.00555,-0.06805,1.18681,-0.09019,0.00592,-0.13786,1.17124,-0.08114,0.00627,-0.206,1.15131,-0.0721,0.00656,-0.27218,1.12717,-0.06305,0.00679,-0.33614,1.09899,-0.05399,0.00697,-0.39761,1.06697,-0.04489,0.00713,-0.45635,1.03131,-0.03575,0.00734,-0.51214,0.99224,-0.02654,0.00765,-0.56478,0.95,-0.01724,0.00811,-0.61408,0.90485,-0.00785,0.00876,-0.65988,0.85705,0.00166,0.00959,-0.70203,0.80687,0.01131,0.01057,-0.74042,0.7546,0.02113,0.01163,-0.77496,0.70052,0.03112,0.01266,-0.80556,0.64494,0.04132,0.01354,-0.83219,0.58813,0.05173,0.01417,-0.85481,0.53039,0.06238,0.01445,-0.87343,0.47201,0.0733,0.01433,-0.88805,0.41327,0.08449,0.01384,-0.89873,0.35446,0.09597,0.01301,-0.90551,0.29585,0.10777,0.01196,-0.90848,0.23769,0.1199,0.01082,-0.90773,0.18024,0.13237,0.00973,-0.90339,0.12374,0.14519,0.00884,-0.89558,0.06841,0.15839,0.00823,-0.88444,0.01447,0.17196,0.00797,-0.87013,-0.0379,0.18591,0.00804,-0.85282,-0.08851,0.20027,0.00839,-0.83268,-0.1372,0.21502,0.00893,-0.8099,-0.18383,0.23017,0.00954,-0.78468,-0.22825,0.24574,0.01011,-0.75719,-0.27038,0.2617,0.01054,-0.72765,-0.31009,0.27808,0.01078,-0.69625,-0.34733,0.29485,0.01079,-0.66319,-0.38203,0.31202,0.01059,-0.62866,-0.41414,0.32958,0.01023,-0.59287,-0.44363,0.34753,0.00977,-0.556,-0.47048,0.36584,0.00925,-0.51823,-0.4947,0.38451,0.00872,-0.47976,-0.51629,0.40353,0.0082,-0.44074,-0.53527,0.42288,0.00766,-0.40136,-0.55167,0.44254,0.00708,-0.36175,-0.56553,0.4625,0.00641,-0.32209,-0.57691,0.48274,0.0056,-0.2825,-0.58586,0.50323,0.00461,-0.24312,-0.59243,0.52396,0.00344,-0.20408,-0.59671,0.5449,0.00204,-0.16548,-0.59876,0.56603,0.0]],[3,0.28,[-0.88496,0.53239,0.62546,0.0,-0.91159,0.46297,0.61881,0.00181,-0.93277,0.39245,0.60963,0.00333,-0.94849,0.32127,0.59899,0.00485,-0.95878,0.24985,0.58721,0.00633,-0.96369,0.1786,0.57448,0.00767,-0.96332,0.10794,0.56093,0.0088,-0.95779,0.03825,0.54663,0.00967,-0.94726,-0.03008,0.53168,0.0103,-0.9319,-0.09672,0.51613,0.01072,-0.91193,-0.16132,0.50004,0.01102,-0.88756,-0.22356,0.48346,0.01129,-0.85905,-0.28317,0.46645,0.01164,-0.82665,-0.33988,0.44903,0.01215,-0.79066,-0.39346,0.43126,0.01283,-0.75135,-0.44369,0.41317,0.01368,-0.70903,-0.49039,0.39481,0.01464,-0.664,-0.5334,0.3762,0.01562,-0.61659,-0.5726,0.35739,0.01652,-0.5671,-0.60788,0.33841,0.01729,-0.51585,-0.63916,0.31928,0.01789,-0.46315,-0.6664,0.30005,0.01837,-0.40932,-0.68955,0.28073,0.01881,-0.35465,-0.70861,0.26137,0.01936,-0.29945,-0.72361,0.24197,0.02017,-0.244,-0.73456,0.22258,0.02139,-0.18858,-0.74154,0.2032,0.02309,-0.13347,-0.7446,0.18387,0.02529,-0.07892,-0.74384,0.1646,0.02788,-0.02517,-0.73936,0.14541,0.03066,0.02754,-0.73127,0.12631,0.03337,0.07898,-0.7197,0.10732,0.0357,0.12896,-0.70479,0.08845,0.03735,0.17727,-0.68669,0.0697,0.03809,0.22374,-0.66555,0.0511,0.03779,0.2682,-0.64153,0.03264,0.03648,0.31049,-0.61482,0.01433,0.0343,0.35046,-0.58557,-0.00384,0.03152,0.388,-0.55398,-0.02186,0.02852,0.42297,-0.52023,-0.03973,0.02566,0.45528,-0.4845,-0.05746,0.02331,0.48482,-0.44699,-0.07506,0.02171,0.51152,-0.40788,-0.09253,0.02101,0.53531,-0.36739,-0.10988,0.02119,0.55611,-0.32569,-0.12712,0.02212,0.57389,-0.28301,-0.14427,0.02354,0.5886,-0.23952,-0.16135,0.02515,0.60021,-0.19545,-0.17836,0.02666,0.60872,-0.15099,-0.19532,0.0278,0.61411,-0.10635,-0.21225,0.02842,0.61638,-0.06172,-0.22918,0.02844,0.61557,-0.01733,-0.24612,0.02793,0.6117,0.02664,-0.26309,0.02698,0.60481,0.06998,-0.28011,0.02575,0.59496,0.11249,-0.29721,0.02438,0.58221,0.15396,-0.3144,0.02299,0.56664,0.19422,-0.33171,0.02161,0.54836,0.23305,-0.34917,0.0202,0.52747,0.27029,-0.36679,0.01867,0.50408,0.30574,-0.3846,0.0169,0.47834,0.33924,-0.40261,0.01476,0.45039,0.37062,-0.42085,0.01216,0.4204,0.39973,-0.43934,0.00906,0.38852,0.42642,-0.4581,0.00538,0.35496,0.45057,-0.47715,0.0]],[3,0.25,[-0.96381,0.05944,0.57706,0.0,-0.95513,0.01476,0.56828,0.0005,-0.94439,-0.02899,0.55722,0.00092,-0.93169,-0.07173,0.54497,0.00134,-0.91711,-0.11335,0.53184,0.00175,-0.90073,-0.1538,0.51804,0.00211,-0.88266,-0.19299,0.5037,0.00243,-0.86298,-0.23087,0.48891,0.00267,-0.84178,-0.26737,0.47375,0.00284,-0.81916,-0.30245,0.45828,0.00296,-0.79523,-0.33606,0.44257,0.00304,-0.77007,-0.36817,0.42665,0.00311,-0.74377,-0.39874,0.41059,0.00321,-0.71644,-0.42776,0.3944,0.00335,-0.68817,-0.4552,0.37813,0.00354,-0.65904,-0.48106,0.36181,0.00377,-0.62914,-0.50532,0.34547,0.00404,-0.59856,-0.52798,0.32912,0.00431,-0.56739,-0.54904,0.31279,0.00456,-0.5357,-0.56852,0.29651,0.00477,-0.50357,-0.5864,0.28027,0.00494,-0.47107,-0.60272,0.26411,0.00507,-0.43828,-0.61748,0.24802,0.00519,-0.40526,-0.6307,0.23202,0.00534,-0.37207,-0.6424,0.2161,0.00556,-0.33878,-0.65259,0.20029,0.0059,-0.30545,-0.66131,0.18457,0.00637,-0.27212,-0.66856,0.16894,0.00698,-0.23886,-0.67438,0.15341,0.00769,-0.20572,-0.67879,0.13796,0.00846,-0.17273,-0.68181,0.12259,0.00921,-0.13996,-0.68346,0.10729,0.00985,-0.10743,-0.68377,0.09205,0.0103,-0.0752,-0.68276,0.07685,0.01051,-0.04331,-0.68045,0.06169,0.01043,-0.01179,-0.67687,0.04654,0.01006,0.01931,-0.67203,0.0314,0.00946,0.04995,-0.66597,0.01624,0.0087,0.0801,-0.6587,0.00104,0.00787,0.10971,-0.65024,-0.01421,0.00708,0.13875,-0.64061,-0.02953,0.00643,0.16717,-0.62985,-0.04496,0.00599,0.19494,-0.61796,-0.0605,0.0058,0.22202,-0.60499,-0.07618,0.00585,0.24836,-0.59094,-0.09202,0.0061,0.27392,-0.57584,-0.10804,0.00649,0.29866,-0.55973,-0.12426,0.00694,0.32254,-0.54264,-0.14071,0.00735,0.34552,-0.52459,-0.1574,0.00767,0.36755,-0.50562,-0.17436,0.00784,0.38859,-0.48576,-0.1916,0.00785,0.40859,-0.46506,-0.20914,0.0077,0.42752,-0.44355,-0.227,0.00744,0.44533,-0.42128,-0.2452,0.0071,0.46199,-0.39831,-0.26374,0.00673,0.47744,-0.37467,-0.28265,0.00634,0.49166,-0.35043,-0.30193,0.00596,0.50461,-0.32564,-0.32159,0.00557,0.51625,-0.30036,-0.34165,0.00515,0.52656,-0.27467,-0.36211,0.00466,0.53551,-0.24862,-0.38297,0.00407,0.54307,-0.22229,-0.40425,0.00335,0.54922,-0.19575,-0.42593,0.0025,0.55395,-0.16907,-0.44803,0.00148,0.55724,-0.14234,-0.47053,0.0]],[-2,-0.45,[0.80619,0.3504,-0.80784,0.0,0.78534,0.3882,-0.80512,0.00144,0.76265,0.42477,-0.79976,0.00264,0.73817,0.45999,-0.79287,0.00385,0.71199,0.49376,-0.78477,0.00502,0.68418,0.52601,-0.77562,0.00608,0.65482,0.55663,-0.76553,0.00698,0.624,0.58554,-0.75456,0.00767,0.59183,0.61267,-0.74278,0.00817,0.55839,0.63793,-0.73022,0.0085,0.52381,0.66126,-0.71692,0.00874,0.48818,0.6826,-0.70292,0.00895,0.45162,0.70189,-0.68824,0.00923,0.41426,0.71908,-0.67291,0.00963,0.37622,0.73413,-0.65696,0.01018,0.33762,0.74702,-0.6404,0.01085,0.2986,0.7577,-0.62327,0.01161,0.25928,0.76618,-0.60558,0.01239,0.2198,0.77244,-0.58738,0.0131,0.18028,0.77648,-0.56867,0.01371,0.14087,0.77832,-0.54948,0.01419,0.10168,0.77797,-0.52985,0.01457,0.06285,0.77546,-0.50979,0.01492,0.02451,0.77083,-0.48934,0.01535,-0.01322,0.76413,-0.46853,0.016,-0.05022,0.7554,-0.44737,0.01696,-0.08638,0.74471,-0.42591,0.01831,-0.12158,0.73212,-0.40416,0.02006,-0.15572,0.71772,-0.38216,0.02211,-0.1887,0.70159,-0.35994,0.02432,-0.22042,0.68381,-0.33751,0.02647,-0.25081,0.66448,-0.31493,0.02831,-0.27977,0.6437,-0.2922,0.02962,-0.30725,0.62158,-0.26936,0.03021,-0.33318,0.59821,-0.24643,0.02997,-0.35751,0.57372,-0.22345,0.02893,-0.38018,0.5482,-0.20043,0.0272,-0.40116,0.52179,-0.1774,0.025,-0.42043,0.4946,-0.15439,0.02262,-0.43796,0.46673,-0.13141,0.02035,-0.45374,0.43831,-0.10848,0.01848,-0.46777,0.40945,-0.08563,0.01722,-0.48005,0.38026,-0.06288,0.01666,-0.49058,0.35085,-0.04023,0.01681,-0.4994,0.32134,-0.01771,0.01754,-0.50653,0.29181,0.00468,0.01867,-0.512,0.26238,0.02692,0.01995,-0.51585,0.23314,0.049,0.02114,-0.51812,0.20418,0.07091,0.02205,-0.51886,0.17559,0.09266,0.02254,-0.51813,0.14743,0.11424,0.02256,-0.51598,0.1198,0.13564,0.02215,-0.51249,0.09275,0.15686,0.0214,-0.5077,0.06636,0.17792,0.02042,-0.50169,0.04066,0.19881,0.01934,-0.49453,0.01572,0.21953,0.01824,-0.48628,-0.00841,0.2401,0.01714,-0.47702,-0.03172,0.26053,0.01602,-0.46682,-0.05415,0.28082,0.01481,-0.45574,-0.07568,0.301,0.0134,-0.44385,-0.0963,0.32107,0.0117,-0.43123,-0.11598,0.34104,0.00964,-0.41794,-0.13472,0.36095,0.00718,-0.40403,-0.1525,0.38079,0.00427,-0.38959,-0.16933,0.40061,0.0]],[4,0.75,[-0.64774,0.40754,-0.15795,0.0,-0.67131,0.35126,-0.1579,0.00087,-0.69,0.2938,-0.15814,0.00161,-0.70378,0.23559,-0.15839,0.00234,-0.71265,0.17705,-0.15861,0.00305,-0.71667,0.11859,-0.15875,0.0037,-0.7159,0.06061,-0.15881,0.00425,-0.71048,0.00351,-0.15878,0.00467,-0.70053,-0.05234,-0.15867,0.00497,-0.68624,-0.1066,-0.15848,0.00517,-0.66781,-0.15892,-0.15823,0.00532,-0.64546,-0.209,-0.15792,0.00545,-0.61944,-0.25656,-0.15758,0.00562,-0.59003,-0.30134,-0.15722,0.00586,-0.5575,-0.34312,-0.15685,0.00619,-0.52214,-0.38169,-0.1565,0.0066,-0.48427,-0.41688,-0.15619,0.00707,-0.44421,-0.44856,-0.15594,0.00754,-0.40225,-0.4766,-0.15576,0.00798,-0.35874,-0.50093,-0.15569,0.00835,-0.31399,-0.52149,-0.15574,0.00864,-0.26831,-0.53824,-0.15592,0.00887,-0.22202,-0.55119,-0.15628,0.00908,-0.17542,-0.56035,-0.15681,0.00935,-0.12882,-0.56576,-0.15755,0.00974,-0.08249,-0.5675,-0.15851,0.01032,-0.03672,-0.56565,-0.1597,0.01115,0.00823,-0.56031,-0.16116,0.01221,0.05212,-0.5516,-0.16288,0.01346,0.09471,-0.53966,-0.16489,0.0148,0.13579,-0.52465,-0.1672,0.01611,0.17514,-0.50672,-0.16982,0.01723,0.21258,-0.48604,-0.17275,0.01803,0.24794,-0.46281,-0.17602,0.01839,0.28107,-0.43722,-0.17962,0.01824,0.31183,-0.40945,-0.18356,0.01761,0.34009,-0.37972,-0.18784,0.01656,0.36574,-0.34824,-0.19247,0.01522,0.3887,-0.31521,-0.19743,0.01377,0.40889,-0.28084,-0.20274,0.01239,0.42624,-0.24537,-0.20838,0.01125,0.44072,-0.20899,-0.21435,0.01048,0.45229,-0.17194,-0.22065,0.01014,0.46093,-0.13442,-0.22726,0.01023,0.46663,-0.09665,-0.23416,0.01068,0.46942,-0.05885,-0.24136,0.01136,0.46931,-0.02122,-0.24883,0.01214,0.46634,0.01601,-0.25655,0.01287,0.46056,0.05266,-0.26452,0.01342,0.45204,0.08852,-0.27271,0.01372,0.44086,0.12339,-0.2811,0.01373,0.4271,0.15707,-0.28967,0.01348,0.41087,0.1894,-0.29841,0.01302,0.39229,0.22018,-0.30728,0.01243,0.37148,0.24926,-0.31626,0.01177,0.3486,0.27646,-0.32534,0.0111,0.32378,0.30165,-0.33449,0.01043,0.29721,0.32468,-0.34367,0.00975,0.26904,0.34542,-0.35288,0.00901,0.23948,0.36376,-0.36208,0.00816,0.20871,0.37961,-0.37126,0.00712,0.17694,0.39287,-0.38038,0.00587,0.14438,0.40347,-0.38942,0.00437,0.11125,0.41137,-0.39837,0.0026,0.07778,0.41654,-0.4072,0.0]],[-3,0.65,[0.25402,0.65338,0.28603,0.0,0.21851,0.66213,0.28645,0.00194,0.18275,0.66881,0.28538,0.00356,0.14685,0.67343,0.28352,0.00519,0.11094,0.67597,0.28106,0.00676,0.07515,0.67646,0.27809,0.0082,0.0396,0.67491,0.27466,0.0094,0.00441,0.67134,0.2708,0.01034,-0.03029,0.6658,0.26652,0.01101,-0.06439,0.65831,0.26183,0.01146,-0.09777,0.64895,0.25674,0.01178,-0.13032,0.63775,0.25124,0.01207,-0.16193,0.6248,0.24532,0.01245,-0.19251,0.61015,0.23899,0.01298,-0.22196,0.5939,0.23224,0.01372,-0.25019,0.57611,0.22506,0.01463,-0.27711,0.5569,0.21745,0.01565,-0.30266,0.53635,0.2094,0.01669,-0.32677,0.51455,0.2009,0.01766,-0.34936,0.49163,0.19195,0.01848,-0.3704,0.46767,0.18256,0.01913,-0.38984,0.44279,0.1727,0.01963,-0.40764,0.4171,0.1624,0.02011,-0.42377,0.39072,0.15164,0.02069,-0.43821,0.36375,0.14043,0.02156,-0.45096,0.3363,0.12878,0.02286,-0.462,0.3085,0.11668,0.02468,-0.47135,0.28044,0.10415,0.02703,-0.47901,0.25223,0.09119,0.0298,-0.48499,0.22398,0.07782,0.03278,-0.48934,0.1958,0.06404,0.03567,-0.49208,0.16777,0.04987,0.03816,-0.49324,0.13999,0.03533,0.03992,-0.49287,0.11255,0.02043,0.04071,-0.49102,0.08554,0.00518,0.0404,-0.48774,0.05903,-0.01039,0.03899,-0.4831,0.0331,-0.02626,0.03666,-0.47714,0.00782,-0.04241,0.0337,-0.46994,-0.01676,-0.05882,0.03049,-0.46155,-0.04057,-0.07547,0.02743,-0.45206,-0.06357,-0.09234,0.02491,-0.44152,-0.08571,-0.10939,0.02321,-0.43002,-0.10696,-0.12661,0.02246,-0.41761,-0.12727,-0.14397,0.02265,-0.40437,-0.14662,-0.16144,0.02364,-0.39037,-0.16499,-0.179,0.02516,-0.37568,-0.18236,-0.19662,0.02688,-0.36037,-0.19872,-0.21429,0.02849,-0.3445,-0.21406,-0.23197,0.02972,-0.32814,-0.22837,-0.24963,0.03038,-0.31135,-0.24166,-0.26727,0.03041,-0.29419,-0.25392,-0.28484,0.02985,-0.27671,-0.26517,-0.30234,0.02884,-0.25898,-0.27541,-0.31974,0.02752,-0.24104,-0.28466,-0.33702,0.02607,-0.22295,-0.29291,-0.35417,0.02458,-0.20475,-0.3002,-0.37116,0.0231,-0.18648,-0.30654,-0.38798,0.02159,-0.16819,-0.31194,-0.40461,0.01996,-0.14992,-0.31642,-0.42105,0.01806,-0.1317,-0.31999,-0.43729,0.01578,-0.11357,-0.32269,-0.45331,0.013,-0.09556,-0.32452,-0.4691,0.00968,-0.0777,-0.32551,-0.48467,0.00575,-0.06004,-0.32567,-0.5,0.0]]];
// Sol Azul • O campo de plasma, os arcos de descarga e os estilhaços vivem no espaço da luta.
const Flux=(()=>{
'use strict';
const {sin,cos,sqrt,floor,abs,min,max,PI,pow}=Math,T=2*PI;
const clip=x=>min(1,max(x,0)),fract=x=>x-floor(x);
const hash=i=>fract(sin(i*93.7331+30.3)*7255.582);
function surface(n){const c=document.createElement('canvas');c.width=c.height=n;return c}
function glowMap(stops){
 const q=surface(320),c=q.getContext('2d'),g=c.createRadialGradient(160,160,0,160,160,160);
 for(const [i,color] of stops)g.addColorStop(i,color);c.fillStyle=g;c.fillRect(0,0,320,320);return q;
}
const frost=glowMap([[0,'#ffffff'],[.075,'#bef6ffff'],[.16,'#51d9fff1'],[.27,'#228cffe1'],[.45,'#1952fa72'],[.69,'#251fff1c'],[1,'#0e1aff00']]);
const white=glowMap([[0,'#fffffff8'],[.095,'#fff'],[.18,'#c5f8ffc9'],[.46,'#94deff48'],[1,'#53baff00']]);
const warm=glowMap([[0,'#ffffea'],[.08,'#ffefa6'],[.23,'#ff9e35'],[.5,'#e628164c'],[1,'#ce0f0000']]);
function glow(c,x,y,rx,ry,a,img=frost){
 if(a<=0||rx<1||ry<1)return;
 c.save();c.globalAlpha*=clip(a);c.globalCompositeOperation='lighter';c.drawImage(img,x-rx,y-ry,2*rx,2*ry);c.restore();
}
function tile(c,key,t,x,y,w,h,n){
 const i=(floor(t)%n+n)%n,img=globalThis.V.Prisma.fonte(images[key+floor(i/12)]),d=img.width/4;
 c.drawImage(img,(i%4)*d,floor((i%12)/4)*d,d,d,x,y,w,h);
}
function core(c,x,y,r,t,angle){
 if(r<1)return;c.save();c.translate(x,y);c.rotate(angle);
 glow(c,0,0,r*3.3,r*3.3,.96);c.rotate(t*.041);
 tile(c,'plasma',t*.76,-r*1.61,-r*1.61,r*3.22,r*3.22,36);
 c.rotate(-t*.071);c.globalCompositeOperation='lighter';c.globalAlpha*=.42;
 tile(c,'plasma',t*.62+6,-r*1.26,-r*1.26,r*2.52,r*2.52,36);
 c.restore();
 glow(c,x,y,r*2.6,r*.093,.8,white);
}
// Os ramos do raio acompanham a origem e o sentido do golpe.
function desenharRaio(c,x,y,a,len,t,key,w=2){
 const p=key*318+floor(t/2)*29;
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);
 const n=13+floor(len/17);
 for(let i=1;i<=n;i++){
   const u=i/n,px=len*(u+.027*hash(i+p*2)),py=len*(.084*sin(u*8+key+t*.38)+.085*(hash(p+i)-.5)+.13*(hash(p+18)-.5))*sin(PI*u*.78);
   c.lineTo(px,py);
   if((i+key)%8===0){c.lineTo(px+len*.068,py+len*.03);c.lineTo(px+len*.13,py+len*.01);c.lineTo(px+len*.20,py+len*.09);c.moveTo(px,py)}
 }
 c.lineJoin='round';c.globalCompositeOperation='lighter';
 c.lineWidth=w*6.7;c.strokeStyle='#164bff32';c.stroke();c.lineWidth=w*2.4;c.strokeStyle='#1689ffc7';c.stroke();c.lineWidth=w;c.strokeStyle='#d6fbff';c.stroke();c.restore();
}
// A topologia é gerada uma vez. Só a escolha do ramo e a transformação variam por quadro.
const raios=document.createElement('canvas');raios.width=4*512;raios.height=6*224;
const linhas=raios.getContext('2d');
for(let k=0;k<24;k++){
 linhas.save();linhas.translate(512*(k%4)+20,224*floor(k/4)+112);linhas.scale(2,2);
 desenharRaio(linhas,0,0,0,196,k*2,k,2.25);linhas.restore();
}
function discharge(c,x,y,a,len,t,key,w=2){
 const k=(key*7+floor(t/2))%24,scale=len/196;
 c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='lighter';
 c.scale(scale,(k%2?1:-1)*sqrt(scale*w/2.25));c.drawImage(raios,k%4*512,floor(k/4)*224,512,224,-10,-56,256,112);c.restore();
}
function glint(c,x,y,r,angle,color){
 const dx=cos(angle)*r,dy=sin(angle)*r;
 c.fillStyle=color;c.beginPath();c.moveTo(x+dx,y+dy);c.lineTo(x-dy*.17,y+dx*.17);c.lineTo(x-dx*.91,y-dy*.91);c.lineTo(x+dy*.17,y-dx*.17);c.fill();
}
// Seção da fita projetada diante/atrás do lutador, com perspectiva.
const px=new Float32Array(65),py=new Float32Array(65),width=new Float32Array(65),depth=new Float32Array(65);
// As seções de cada fita são iguais para os dois Kairos no mesmo instante.
// Guardar apenas os caminhos locais. A câmera, a intensidade, a ordem e as
// colisões continuam sendo calculadas ao vivo. Limite fixo por sala.
const paths=new Array(96);
function project(t,scale,tilt,focus){
 const sections=[[],[]];
 const fx=150*cos(tilt)-124*sin(tilt),fy=-150*sin(tilt)-124*cos(tilt);
 let k=0;
 for(const [speed,pitch,points] of Orbitas){
   const phase=T*speed*t/120,ca=cos(phase),sa=sin(phase),inc=pitch+.19*sin(t*.025+k),cp=cos(inc),sp=sin(inc);
   for(let i=0;i<65;i++){
     const j=i*4,u=points[j]*ca-points[j+1]*sa,v=points[j]*sa+points[j+1]*ca,w=points[j+2];
     const z=v*cp-w*sp,d=scale/(1-z*.23);
     px[i]=u*d;py[i]=-(v*sp+w*cp)*d;width[i]=d*points[j+3]*(1+.15*sin(i*.23+t*.13));depth[i]=z;
     // A corrente passa atrás do perfil de Kairo durante a concentração.
     if(focus&&z>0){
       const dx=(px[i]-fx)/102,dy=(py[i]-fy)/88;
       width[i]*=clip((dx*dx+dy*dy-.18)*1.5);
       if(dx*dx+dy*dy<.18)depth[i]=0;
     }
   }
   for(let i=0;i<64;){
     const start=i;let visible=depth[i]>0;
     while(i<64&&(depth[i]>0)===visible)i++;
     if(i-start<2)continue;
     const end=i;
     for(let layer=0;layer<2;layer++){
     const path=new Path2D();
     for(let side=0;side<2;side++){
       for(let j=start;j<=end;j++){
         const l=side?end+start-j:j,b=max(0,l-1),a=min(64,l+1),dx=px[a]-px[b],dy=py[a]-py[b];
         const h=(layer?width[l]+(side?.72:-.55):width[l]*(side?1:-1))/sqrt(dx*dx+dy*dy+.01);
         path.lineTo(px[l]+dy*h,py[l]-dx*h);
       }
     }
     path.closePath();
     sections[+visible].push({path,color:layer?(visible?'#e2ffff':'#528cff'):(visible?'#a3dfff':'#587cff'),
       opacity:layer?.66:k%2?.62:visible?.43:.29});
     }
   }
   ++k;
 }
 return sections;
}
// As fitas compartilhadas por duas cargas são compostas uma vez por plano.
// Guardamos só duas superfícies. O passo da luta continua dirigindo os arcos.
const layers=[null,null];
function winds(c,t,scale,fade,front,tilt,focus=false,flight=false){
 const slot=flight?80+floor(t*2)%16:t%80;
 let item=paths[slot];
 if(!item||item.t!==t||item.scale!==scale||item.tilt!==tilt||item.focus!==focus){
   item=paths[slot]={t,scale,tilt,focus,ribbons:project(t,scale,tilt,focus)};
 }
 // As fitas só são compostas e transferidas para outra superfície de
 // desenho. Não há leitura de pixels que justifique forçar o modo CPU.
 const buf=layers[+front]??=surface(1080).getContext('2d');
 const r=Math.ceil(scale*1.46+5),n=min(540,Math.ceil(r*1.22));
 if(buf.key!==item||buf.fade!==fade){
   buf.setTransform(1,0,0,1,0,0);buf.clearRect(0,0,n*2,n*2);
   buf.setTransform(n/r,0,0,n/r,n,n);buf.globalCompositeOperation='lighter';
   for(const strip of item.ribbons[+front]){
     buf.fillStyle=strip.color;buf.globalAlpha=clip(fade*strip.opacity);buf.fill(strip.path);
   }
   buf.key=item;buf.fade=fade;
 }
 c.save();c.rotate(tilt);c.globalCompositeOperation='lighter';
 c.drawImage(buf.canvas,0,0,n*2,n*2,-r,-r,2*r,2*r);
 c.restore();
}

function charge(c,h,front){
 if(!h||h.fade<=0)return;
 const {x,y,r,t,q,d,fade}=h;c.save();c.translate(x,y);c.scale(d,1);
 if(!front)glow(c,0,0,360+160*q,360+160*q,.92*fade);
 winds(c,t,(146+q*214)*(.7+.3*fade),fade,front,.12*sin(t*.051)-.17,h.frame>=4&&h.frame<9);
 c.globalCompositeOperation='lighter';
 for(let i=front?0:1;i<70;i+=2){
   const a=hash(i)*T+1.3*fract(i*.323+t*.010),u=fract(hash(i+78)-t*(.017+.014*hash(i+645)));
   const r0=r*.34+pow(u,1.6)*(150+280*hash(i+21)),x0=r0*cos(a),y0=r0*sin(a)*.9;
   c.globalAlpha=clip(fade*sin(u*PI)*1.4);
   glint(c,x0,y0,(.9+hash(i+54)*3.1)*(1.8+u*2.4),a+.40,i%7===0?'#ffe892':'#7ee8ff');
 }
 c.restore();
 if(!front)return;
 c.save();c.globalAlpha*=fade;
 const sparks=q>.46?4:2;
 for(let i=0;i<sparks;i++){
   const seed=floor(t/5)+i*41;
   if(hash(seed+3)<.24)continue;
   const a=i*2.38+sin(seed)*.94;
   if(cos(a)*d>.32&&sin(a)<-.34)continue;
   discharge(c,x+cos(a)*r*.62,y+sin(a)*r*.62,a,r*(.6+hash(seed)*1.38)+28,t,i,1.4+q*.83);
 }
 core(c,x,y,r*(1+.055*sin(t*.4)),t,-.04*t);
 if(q>.88)glow(c,x,y,r*4.4,r*.065,.66,white);
 c.restore();
}
function fly(c,p,t){
 const {x,y,d,q,r}=p;const rr=r*1.21;
 c.save();c.translate(x,y);c.scale(d,1);
 const tail=min(620,rr*1.24+p.age*39);
 c.save(); c.globalCompositeOperation='lighter';c.globalAlpha=.79;
 for(let i=0;i<2;i++){
   c.save();c.rotate(sin(t*.87+i)*.052);
   const L=tail*(i?.83:1.22),K=rr*(i?1.6:2.51);
   if(i)c.scale(1,-1);
   tile(c,'cauda',t+8*i,-L+rr*.39,-K/2,L,K,24);
   c.restore();
 }
 c.restore();
 for(let k=0;k<4;k++){
   let s=hash(k+floor(t/3)*4),angle=PI+(s-.5)*.49;
   discharge(c,0,(hash(k+5)-.5)*rr,angle,tail*(.48+s*.48),t,k,1.26+q*.58);
 }
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<56;i++){
   const a=fract(hash(i)+t*(.012+hash(3*i)*.032)),z=(hash(257+i)-.5)*2.2,yy=z*rr*(.5+.8*a);
   c.globalAlpha=sin(a*PI);
   glint(c,rr*.26-a*tail,yy,3+34*hash(15*i)*(.9-a*.56),-z*.12,i%5===0?'#ffdeb3':'#88c8ff');
 }
 c.restore();
 c.save();c.rotate(PI/2);c.scale(1,.77);winds(c,t*2.5,rr*1.34,.85,true,.1,false,true);c.restore();
 core(c,0,0,rr,t,.18*t);glow(c,rr*.47,0,rr*.31,rr*2.63,.83,white);
 c.restore();
}
function ground(c,x,y,r,t,heat=0){
 glow(c,x,y,r*1.6,r*.18,.78,heat?warm:frost);
 c.save();c.translate(x,y);c.scale(1,.15);c.globalCompositeOperation='lighter';
 for(let i=0;i<5;i++){
  const a=i*4+t*.075,v=fract(i*.22+t*.023);
  c.globalAlpha=sin(PI*v)*.54;c.strokeStyle=heat?'#ffbb65':'#89cffc';c.lineWidth=1+5*v;
  c.beginPath();c.arc(0,0,r*(.54+.65*v),a,a+PI*1.6);c.stroke()
 }
 c.restore();
}
function pulse(c,e,a){
 const big=e.move==='sol',release=e.type==='launch',def=e.type==='block'||e.type==='perfect',q=e.power||0,D=e.dir||1;
 const ice=big||def,m=big?(release?.64:1)*(1+q*.38):.46;
 const age=a/(release?13:big?38:23);
 if(age>=1)return;
 const p=1-pow(1-age,4),r=m*(62+135*p),fade=pow(1-age,1.8);
 c.save();c.translate(e.X,e.Y);c.scale(D,1);
 c.save();c.globalAlpha=fade;
 if(big&&def){
   c.save();c.scale(.42,1);c.globalCompositeOperation='lighter';
   const a1=-PI*.5,a2=PI*.5,R=114+m*48*p;
   const g=c.createRadialGradient(0,0,0,0,0,R);
   g.addColorStop(0,'#06babe11');g.addColorStop(.74,'#2ddfff24');g.addColorStop(1,'#66ffefb8');
   c.fillStyle=g;c.beginPath();c.arc(0,0,R,a1,a2,true);c.closePath();c.fill();
   c.strokeStyle='#bbfff4';c.lineWidth=7;c.beginPath();c.arc(0,0,R,a1,a2,true);c.stroke();c.restore();
 }
 if(big&&!def&&!release&&age<.7){
   for(let i=0;i<6;i++){
     const h=3.14159*i/3+e.born*.1;
     discharge(c,0,0,h,(.68+hash(i))*(r+.14*p),floor(a/1.45),i,1.5+2*fade);
   }
 }
 glow(c,0,0,r*2.7,r*2.7,release?.37:def?.49:.93,ice?frost:warm);
 c.globalCompositeOperation='lighter';
 for(let j=0;j<3;j++){
   c.save();c.scale(release?.38:def?.48:.92,1);c.rotate(-.08);
   let R=r*(1.1+j*.42)*(.2+.86*p);
   c.lineWidth=(9-j*3)*fade+1;
   c.strokeStyle=ice?['#daffff','#37a7fe','#2c50ad'][j]:['#fff4af','#ff8823','#cd360b'][j];
   if(!def||j===0){c.beginPath();c.ellipse(0,0,R,R,0,-PI,PI);c.stroke()}
   if(def){c.lineWidth=10*fade+2;c.beginPath();c.arc(0,0,R*.90,PI*.59,PI*1.43);c.stroke()}
   c.restore()
 }
 const n=def?30:release?44:big?96:45;
 for(let i=0;i<n;i++){
   const seed=i*31+e.born,angle=def?PI*(.55+.9*hash(seed)):T*hash(seed),reach=m*(74+388*hash(seed+224)),L=(release?.68:1)*reach*(p*.74+age*.67);
   const streak=(release?.52:1)*(i%3!==0?8+68*hash(seed+23):3+hash(i)*10)*m*fade;
   const x=L*cos(angle),y=L*sin(angle)+(i%3===0?a*a*.27:0);
   c.globalAlpha=clip((1-age*1.29)*1.37);
   if(y>891-e.Y+44)continue;
   glint(c,x,y,streak,angle,i%4===1?'#ffc574':ice?(i%2?'#fff':'#5bd2ff'):'#ff9f48')
 }
 c.restore();
 if(age<.39){
   c.save();c.globalAlpha=clip(1-age*2.56);
   if(big&&!release&&!def)core(c,0,0,r*.78,a+5,.12*a);
   glow(c,0,0,r*3.7,r*.18,1,ice?white:warm);
   glow(c,0,0,r*1.5,r*1.5,def?.45:1,white);c.restore()
 }
 c.restore()
}
return {raios,charge,fly,glow,ground,pulse,frost,white,warm};
})();

// Sol Azul contra Sol Azul. O relógio do efeito continua durante a pausa do choque.
const Choque=(()=>{
'use strict';
const {PI,cos,sin,min,max,sqrt,floor}=Math,tau=2*PI;
const clamp=v=>min(1,max(0,v));
function ease(v){v=clamp(v);return v*v*(3-2*v)}
function out(v){return 1-(1-clamp(v))**3}
const blue='#277aff',ice='#7ce6ff',gold='#ffbd63';

// Geometria estável para a pausa, o avanço quadro a quadro e a repetição.
let seed=57341;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const sparks=Array.from({length:72},(_,i)=>{
  const a=tau*(i+random()*.85)/72;
  return {dx:cos(a),dy:sin(a),delay:random()*5,v:13+random()*36,
    width:1+random()*2.4,life:14+random()*17,col:i%7===0?gold:i%3===0?blue:ice};
});
const blades=Array.from({length:22},(_,i)=>{
  const a=tau*(i+.23+random()*.58)/22;
  return {x:cos(a),y:sin(a),l:115+random()*191,w:3+random()*14,b:random()*40-20};
});

// Cunha curva com ponta fina. A curvatura acompanha a rotação do plasma.
function arc(c,r,a,span,w){
  const b=a+span,m=a+span*.5;
  c.moveTo(r*cos(a),r*sin(a));
  c.arc(0,0,r,a,b);
  c.quadraticCurveTo((r*cos(span*.5)-w)*cos(m),(r*cos(span*.5)-w)*sin(m),r*cos(a),r*sin(a));
}
function ring(c,r,scaleY,angle,fade,thick){
  if(fade<=0||r<2)return;
  c.save();c.scale(1,scaleY);
  c.strokeStyle=blue;c.globalAlpha=.36*fade;c.lineWidth=thick*2.2;
  c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
  c.fillStyle=ice;c.globalAlpha=.83*fade;c.beginPath();
  for(let i=0;i<8;i++)arc(c,r,angle+i*PI/4,i%2?.37:.61,thick*(i%2?.65:1.35));
  c.fill();c.restore();
}

// Cada núcleo mantém sua própria rotação. A face de contato fica plana
// enquanto a massa se alonga para cima e para baixo, sem cruzar o eixo.
function compress(c,t,s,k,fade){
  const q=ease(t/6),rx=107-48*q,ry=106+30*q,x=98-55*q;
  c.save();c.scale(s*k,k);
  c.globalAlpha=fade;
  Flux.glow(c,x,0,rx*2.5,ry*1.83,.52);
  c.beginPath();c.rect(-1,-235,325,470);c.clip();
  c.translate(x,0);c.scale(rx/108,ry/108);c.rotate(t*.24+s*.57);
  const i=(floor(t*1.48)+(s===1?13:2))%36;
  const img=globalThis.V.Prisma.fonte(images['plasma'+floor(i/12)]),d=img.width/4;
  c.drawImage(img,i%4*d,floor(i%12/4)*d,d,d,-169,-169,338,338);
  c.globalCompositeOperation='lighter';
  c.fillStyle=ice;c.globalAlpha=.75*fade;c.beginPath();
  for(let j=0;j<5;j++)arc(c,104+6*sin(j*3+t*.6),j*1.257+t*.14,.63,4+j);
  c.fill();
  c.globalAlpha=.82*fade;c.fillStyle=gold;c.beginPath();
  arc(c,119,t*.38, .57,3);arc(c,114,PI+t*.38,.42,2);c.fill();
  c.restore();
}

// Leque azul em duas camadas. Os raios verticais são mais longos que os
// laterais para preservar a leitura dos dois lutadores na linha de ataque.
function rupture(c,t,k){
  if(t<0||t>=14)return;
  const spread=out((t+1)/10),fade=1-ease((t-1)/13);
  const hole=ease((t-2)/12)*147;
  c.save();c.scale(k,k*1.13);c.rotate(.022*t);
  for(let j=0;j<2;j++){
    c.beginPath();
    for(const p of blades){
      const x=p.x,y=p.y,l=(p.l*(.78+.29*y*y)*spread)*(j?.91:1);
      if(l<hole+2)continue;
      const w=p.w*fade*(j?.3:1),b=p.b*fade,m=(hole+l)*.5;
      c.moveTo(x*hole-y*w,y*hole+x*w);
      c.quadraticCurveTo(m*x-b*y,m*y+b*x,x*l,y*l);
      c.quadraticCurveTo(m*x-(b-w)*y,m*y+(b-w)*x,x*hole+y*w,y*hole-x*w);
      c.closePath();
    }
    c.globalAlpha=fade*(j?.82:.58);c.fillStyle=j?ice:blue;c.fill();
  }
  c.restore();
}
function spray(c,t,k,floorY){
  if(t<0)return;
  c.save();
  for(const p of sparks){
    const dt=t-p.delay;
    if(dt<0||dt>=p.life)continue;
    const a=dt/p.life,fade=1-ease(a),vx=p.dx*p.v*k,vy=p.dy*p.v*k;
    const travel=dt*(1-.46*a),x=vx*travel,y=vy*travel+.36*dt*dt;
    if(y>floorY+4)continue;
    const dx=vx*(1-.92*a),dy=vy*(1-.92*a)+.72*dt;
    const w=p.width*fade/sqrt(dx*dx+dy*dy+.01),trail=.29+1.55*fade;
    c.globalAlpha=fade*.92;c.fillStyle=p.col;
    c.beginPath();c.moveTo(x+dx*.18,y+dy*.18);
    c.lineTo(x-dy*w,y+dx*w);c.lineTo(x-dx*trail,y-dy*trail);
    c.lineTo(x+dy*w,y-dx*w);c.fill();
  }
  c.restore();
}
function floorWave(c,t,y,k){
  const dt=t-max(1,y/57);
  c.save();c.translate(0,y);
  const bounce=ease(dt/3)*(1-ease((dt-3)/15));
  Flux.glow(c,0,0,k*(251+193*bounce),30+41*bounce,
    .35*(1-ease(t/14))+.46*bounce);
  if(dt>0){
    const r=k*(45+523*out(dt/31)),fade=1-ease(dt/28);
    ring(c,r,.126,-dt*.048,fade,10*fade+2);
    if(dt>4)ring(c,r*.69,.126,dt*.061,fade*.7,6);
    for(const s of [-1,1]){
      Flux.glow(c,s*r,0,134,21,.64*fade);
      c.save();c.scale(s,1);c.globalAlpha=fade*.83;
      c.beginPath();
      for(let i=0;i<12;i++){
        const p=sparks[i],x=r*(.61+.37*p.v/49),h=fade*(7+21*p.width);
        c.moveTo(x,2);c.lineTo(x-h*.63,-h*(.52+.4*p.dy));c.lineTo(x-10,1);
      }
      c.fillStyle='#439af2';c.fill();c.restore();
    }
  }
  c.restore();
}
function draw(c,e,age){
  if(age<0||age>=42)return;
  const k=.84+.16*clamp(e.power??1),t=age-6,y=891-e.Y;
  c.save();c.translate(e.X,e.Y);
  c.globalCompositeOperation='lighter';
  floorWave(c,t,y,k);
  if(age<9){
    const fade=1-ease(t/3);
    c.globalCompositeOperation='source-over';
    compress(c,age,-1,k,fade);compress(c,age,1,k,fade);
    c.globalCompositeOperation='lighter';
  }
  if(t<12){
    const pinch=ease(age/6),fade=1-ease(t/12);
    Flux.glow(c,0,0,47+26*pinch,172+271*pinch,fade*.82);
    Flux.glow(c,0,0,10+8*pinch,122+218*pinch,fade*.85,Flux.white);
  }
  if(t>=0){
    const r=k*(64+303*out(t/16)),fade=1-ease(t/24);
    Flux.glow(c,0,0,r*1.36,r*1.11,.79*(1-ease(t/17)));
    Flux.glow(c,0,0,r*2.07,14*(1-ease(t/15)),.63*fade);
    ring(c,r,.90,.032*t,fade,2+10*fade);
    if(t>3)ring(c,k*(40+265*out((t-3)/19)),1.11,-.052*t,fade*.78,7);
    rupture(c,t,k);
    spray(c,t,k,y);
  }
  c.restore();
}
return {draw};
})();

const {sin,floor,min,max}=Math,S=1.85,ground=891,world=x=>960+(x-1000)*S,Y=y=>ground-y*S;
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const poses=[
 ['novo',0,461,233],['recuo',0,421,267],['recuo',1,236,344],['recuo',2,215,303],['novo',1,184,330],
 ['carga',0,198,332],['carga',1,188,332],['carga',2,195,325],['carga',3,199,331],
 ['recuo',3,478,221],['novo',2,553,220],['novo',3,556,196]
];
const standby=[4,5,6,5,7,8,6,5],atFull=[6,8,7,7,6,8,7,5];
function gather(f){
 const m=f.move;if(m?.id!=='sol')return;
 const t=f.t,age=t-m.startup,q=m.power,n=age<0?0:age;
 let frame=t<3?0:t<6?1:t<9?2:t<12?3:t<16?4:(q>.82?atFull:standby)[floor((t-16)/4)%8];
 if(m.release!=null&&age>=-8)frame=age<-6?3:age<-4?2:age<-3?1:age<-1?9:age<0?10:
   n<10?11:n<14?10:n<17?9:n<20?0:null;
 if(frame==null)return;
 const [im,i,px,py]=poses[frame],b=im==='carga'?612:606;
 const breath=sin(t*.203)*1.1*sin(t*.08);
 const dx=frame>=9?9:0,stretch=1+breath*.0032;
 const scale=.396;
 const x=world(f.x)+f.dir*S*(dx+(px-307)*scale),y=Y(f.y)+(py-b)*scale*S*stretch;
 const fade=smooth((t-1)/7)*smooth(-age/2);
 const r=(19+q*48+min(1,t/11)*7)*(1+smooth((age+8)/7)*.16);
 return {frame,im,i,dx,b,scale,stretch,x,y,r,t,q,d:f.dir,fade,age};
}
function orb(p,f){
 const x=world(p.x),y=Y(p.y),r=p.r*S,age=f.turn-p.born;
 return {x,y,d:p.dir,r,age,q:p.power};
}

return {Flux,Choque,gather,orb,ground,S,world,Y};
};
