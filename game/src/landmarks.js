// 64 outer-district landmarks + 8 Sakura Harbour landmarks = 72 named places across 8 districts, with onsen pools, torii gates, desert pyramids, wheels, clocks & falls.
const gazetteer=[
 [1,'Ochre Hall',-148,-144,'tower'],[1,'Weaver Row',-286,-175,'house'],[1,'Bell Foundry',-192,-210,'house'],[1,'Forum House',-278,-281,'house'],
 [1,'Royal Mill',-180,-333,'mill'],[1,'Clock Annex',-117,-210,'clock'],[1,'Sunset Arcade',-53,-140,'house'],[1,'Civic Archive',-40,-311,'tower'],
 [2,'Cider Mill',-435,92,'mill'],[2,'Copper Farm',-355,91,'house'],[2,'Roaring Falls',-526,173,'falls'],[2,'Kiln Hall',-413,197,'house'],
 [2,'Pine Station',-336,203,'tower'],[2,'Maple Inn',-286,105,'house'],[2,'Amber Barn',-519,56,'house'],[2,'Harvest Sky',-366,302,'balloon'],
 [3,'Icefall',135,-292,'falls'],[3,'Winter Lodge',194,-394,'house'],[3,'Summit Station',86,-519,'tower'],[3,'Powder Mill',132,-398,'mill'],
 [3,'White Chapel',291,-478,'clock'],[3,'Crystal Inn',298,-282,'house'],[3,'Lift House',188,-291,'house'],[3,'Peak Balloon',206,-506,'balloon'],
 [4,'Cape Light',420,-207,'beacon'],[4,'Customs House',369,-301,'house'],[4,'Port Authority',441,-303,'tower'],[4,'Rope Makers',300,-275,'house'],
 [4,'Signal Hill',506,-318,'tower'],[4,'Wind Point',526,-170,'mill'],[4,'Mariners Club',345,-124,'house'],[4,'Sunken Steps',411,-404,'falls'],
 [5,'Festival Eye',365,153,'wheel'],[5,'Skybox',515,224,'tower'],[5,'Cloud Circus',320,369,'balloon'],[5,'Star Cinema',321,262,'house'],
 [5,'Prize Arcade',440,255,'house'],[5,'Carousel Mill',513,130,'mill'],[5,'Cake Palace',239,316,'house'],[5,'Watch Tower',403,364,'clock'],
 [6,'Steam Basin',-470,-888,'onsen'],[6,'Red Torii',-596,-880,'torii'],[6,'Cedar Bathhouse',-350,-892,'house'],[6,'Frost Geyser',-472,-788,'onsen'],
 [6,'Snow Lanterns',-612,-760,'tower'],[6,'Koi Terrace',-338,-776,'house'],[6,'Hot Spring Mill',-602,-942,'mill'],[6,'Yuki Shrine',-350,-958,'torii'],
 [6,'Alpine Steam',-526,-708,'onsen'],[6,'Icicle Falls',-624,-830,'falls'],[6,'Onsen Sky',-462,-968,'balloon'],[6,'Pine Tea House',-332,-718,'house'],
 [7,'Sun Pyramid',-840,-116,'pyramid'],[7,'Emerald Oasis',-840,-8,'oasis'],[7,'Sandstone Arch',-972,-124,'tower'],[7,'Caravan Souk',-712,-112,'house'],
 [7,'Date Palms',-974,4,'oasis'],[7,'Mirage Mill',-718,44,'mill'],[7,'Golden Steppe',-846,88,'pyramid'],[7,'Canyon Beacon',-966,86,'beacon'],
 [7,'Saffron Inn',-712,-24,'house'],[7,'Desert Wind',-968,-210,'mill'],[7,'Oasis Sky',-840,-212,'balloon'],[7,'Nomad Pavilion',-724,-204,'house']
]
const extraRotors=[]
function districtArt(assets){
 for(const [id,name,xx,zz,k] of gazetteer){
  zone=id;let x=xx,z=zz
  const rad=k==='wheel'?21:k==='falls'||k==='pyramid'||k==='onsen'||k==='oasis'?16:10
  for(let i=0;i<440;i++){const q=point(x,z);if(land(q)&&!holes.some(b=>inside(q,b,rad))&&!solids.some(b=>inside(q,b,rad))&&!edges.some(e=>project(q,e).d<rad+11))break;x=xx+Math.cos(2.4*i)*Math.sqrt(i)*5;z=zz+Math.sin(2.4*i)*Math.sqrt(i)*5}
  landmarks.push({name,x,z,district:id})
  if(k==='house')house(x,z,2+id%3,0,id,1.32)
  else if(k==='mill')windmill(x,z,34)
  else if(k==='balloon')airship(x,62,z,11)
  else if(k==='falls')waterfall(x,z)
  else if(k==='onsen')onsenPool(x,z)
  else if(k==='torii')toriiGate(x,z)
  else if(k==='pyramid')desertPyramid(x,z)
  else if(k==='oasis')oasisPond(x,z)
  else if(k==='tower'){house(x,z,5,0,id,1.25);block(x,36,z,5,12,5,0xfdd497);block(x,42,z,7,3,7,0xc9412d)}
  else{const pr=assets[k].clone();place(pr,x,z,k==='wheel'?.71:.81);if(k==='wheel')extraRotors.push(pr.getObjectByName('Carousel'));obstacle(x,z,k==='wheel'?34:13,12)}
  for(const s of [-1,1]){const q=point(x+s*(rad+3),z+8);if(land(q)&&!edges.some(e=>project(q,e).d<14))tree(q.x,q.z,1.29,id)}
 }
 zone=0
}
function waterfall(x,z){for(let i=-3;i<=3;i++){const h=28+7*Math.sin(i);block(x+i*4,h/2,z,4.2,h,14,0x7c7581);block(x+i*4,h,z,4.4,2,14,0x93bd58);if(Math.abs(i)<3){block(x+i*4,h*.46,z+7.3,4,h*.96,1.78,i%2?0x76e8ed:0xc5f6ff);block(x+i*4,1,z+9,4.4,2.5,4.7,0xeaffff)}}obstacle(x,z,29,22)}
function onsenPool(x,z){block(x,.5,z,22,1.2,16,0x7d8a9a);block(x,.9,z,18,.7,12,0x5be3f0,0,0,0,'light');for(let i=0;i<5;i++)block(x-6+i*3,3.8+i%2*2.2,z+(i%3-1)*3,3.2,2.2,3.2,0xf6fcff,0,0,0,'light');obstacle(x,z,22,16)}
function toriiGate(x,z){for(const s of [-1,1])block(x+s*5,6,z,1.5,12,1.5,0xd93829);block(x,12.2,z,15,1.4,2,0xd93829);block(x,13.4,z,16.5,.9,2.4,0x252d3d);block(x,9.8,z,12,.9,1.2,0xd93829);obstacle(x,z,13,4)}
function desertPyramid(x,z){for(let l=0;l<6;l++){const w=26-l*3.8;block(x,l*3.2+1.6,z,w,3.4,w,l%2?0xe5b265:0xd69b4e)}block(x,21,z,4,3,4,0xffd75e);obstacle(x,z,26,26)}
function oasisPond(x,z){block(x,.2,z,24,.7,18,0x49a667);block(x,.4,z,17,.6,12,0x23c9d9,0,0,0,'light');for(const s of [-1,1]){block(x+s*10,3.5,z,1,7,1,0x8b5a3c);for(let j=0;j<5;j++){const r=j*1.25;block(x+s*10+Math.sin(r)*2.2,7.2,z+Math.cos(r)*2.2,1.5,.6,4.8,0x4ca84c,r,.28)}}obstacle(x,z,24,18)}