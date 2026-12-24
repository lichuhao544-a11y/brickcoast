// 40 additional marked buildings and landmarks, eight in each of five new districts.
// Positions are resolved once against road clearance so map pins and building centres coincide.
const gazetteer=[
 [1,'Ochre Hall',-148,-144,'tower'],
 [1,'Weaver Row',-286,-175,'house'],
 [1,'Bell Foundry',-192,-210,'house'],
 [1,'Forum House',-278,-281,'house'],
 [1,'Royal Mill',-180,-333,'mill'],
 [1,'Clock Annex',-117,-210,'clock'],
 [1,'Sunset Arcade',-53,-140,'house'],
 [1,'Civic Archive',-40,-311,'tower'],
 [2,'Cider Mill',-435,92,'mill'],
 [2,'Copper Farm',-355,91,'house'],
 [2,'Roaring Falls',-526,173,'falls'],
 [2,'Kiln Hall',-413,197,'house'],
 [2,'Pine Station',-336,203,'tower'],
 [2,'Maple Inn',-286,105,'house'],
 [2,'Amber Barn',-519,56,'house'],
 [2,'Harvest Sky',-366,302,'balloon'],
 [3,'Icefall',135,-292,'falls'],
 [3,'Winter Lodge',194,-394,'house'],
 [3,'Summit Station',86,-519,'tower'],
 [3,'Powder Mill',132,-398,'mill'],
 [3,'White Chapel',291,-478,'clock'],
 [3,'Crystal Inn',298,-282,'house'],
 [3,'Lift House',188,-291,'house'],
 [3,'Peak Balloon',206,-506,'balloon'],
 [4,'Cape Light',420,-207,'beacon'],
 [4,'Customs House',369,-301,'house'],
 [4,'Port Authority',441,-303,'tower'],
 [4,'Rope Makers',300,-275,'house'],
 [4,'Signal Hill',506,-318,'tower'],
 [4,'Wind Point',526,-170,'mill'],
 [4,'Mariners Club',345,-124,'house'],
 [4,'Sunken Steps',411,-404,'falls'],
 [5,'Festival Eye',365,153,'wheel'],
 [5,'Skybox',515,224,'tower'],
 [5,'Cloud Circus',320,369,'balloon'],
 [5,'Star Cinema',321,262,'house'],
 [5,'Prize Arcade',440,255,'house'],
 [5,'Carousel Mill',513,130,'mill'],
 [5,'Cake Palace',239,316,'house'],
 [5,'Watch Tower',403,364,'clock']
]
function districtArt(assets){
  for(const [id,name,xx,zz,kind] of gazetteer){
    zone=id
    let x=xx,z=zz
    const radius=kind==='wheel'?21:kind==='falls'?16:10
    for(let i=0;i<440;i++){
      const q=point(x,z)
      if(land(q)&&!holes.some(b=>inside(q,b,radius))&&!solids.some(b=>inside(q,b,radius))&&!edges.some(e=>project(q,e).d<radius+11))break
      x=xx+Math.cos(2.4*i)*Math.sqrt(i)*5;z=zz+Math.sin(2.4*i)*Math.sqrt(i)*5
    }
    landmarks.push({name,x,z,district:id})
    if(kind==='house')house(x,z,2+id%3,0,id,1.32)
    else if(kind==='mill')windmill(x,z,34)
    else if(kind==='balloon')balloon(x,62,z,11)
    else if(kind==='falls')waterfall(x,z)
    else if(kind==='tower'){
      house(x,z,5,0,id,1.25)
      block(x,36,z,5,12,5,0xfdd497)
      block(x,42,z,7,3,7,0xc9412d)
    }else{
      const prop=assets[kind].clone()
      place(prop,x,z,kind==='wheel'?.71:.81)
      if(kind==='wheel')extraRotors.push(prop.getObjectByName('Carousel'))
      obstacle(x,z,kind==='wheel'?34:13,12)
    }
    for(let s of [-1,1]){
      const q=point(x+s*(radius+3),z+8)
      if(!edges.some(e=>project(q,e).d<14))tree(q.x,q.z,1.29,id)
    }
  }
  zone=0
}
const extraRotors=[]
function waterfall(x,z){
  for(let i=-3;i<=3;i++){
    const h=28+7*Math.sin(i)
    block(x+i*4,h/2,z,4.2,h,14,0x7c7581)
    block(x+i*4,h,z,4.4,2,14,0x93bd58)
    if(Math.abs(i)<3){
      block(x+i*4,h*.46,z+7.3,4,h*.96,1.78,i%2?0x76e8ed:0xc5f6ff)
      block(x+i*4,1,z+9,4.4,2.5,4.7,0xeaffff)
    }
  }
  obstacle(x,z,29,22)
}