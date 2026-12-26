// Modular seaside houses, 6 district tree palettes, rotating windmills, terraced gardens & Sakura Harbour skyline assembly.
function tree(x,z,k=1,style=0,y=0){
  if(x>680&&style===5){
    for(let i=0;i<4;i++)rnd() // preserve the original tree palette draws
    block(x,y+2.4*k,z,k,4.8*k,k,0x429268)
    for(let s of [-1,1]){
      block(x+s*k,y+2*k,z,k,.7*k,k,0x61a350)
      block(x+s*k,y+(2.8+.35*s)*k,z,.65*k,1.6*k,.7*k,0x429268)
    }
    if(!y)obstacle(x,z,k*.9,k*.9)
    return
  }
  const leaves=[
    [0xf06085,0xff99b2,0xffb9ca,0xef6b9a,0xff91ac],
    [0x4f9a50,0x70ad42,0x2f7454,0x93bd35],
    [0xe6601c,0xf4ad21,0xfac12c,0xc53516],
    [0xf2faff,0xd4e6f1,0x548883,0x317574],
    [0x27745b,0x43a06a,0x97c133],
    [0x509c68,0x319480,0x93c349]
  ][style]
  block(x,y+k*2.3,z,k*.96,k*4.8,k*.93,0x74402c)
  if(style===0||style===2){
    for(let s of [-1,1])block(x+s*k,y+k*3.66,z,k*.7,k*3.32,k*.8,0x82432a,0,0,-s*.77)
    for(let j=0;j<31;j++){
      const u=rnd()*7-3.5,v=rnd()*5-2.5,h=6.6-0.52*Math.abs(u)+rnd()*1.61
      block(x+u*k,y+k*h,z+v*k,k*(1.4+rnd()),k*(1.08+rnd()),k*(1.2+rnd()),choice(leaves))
    }
  }else{
    for(let i=0;i<4;i++){
      let w=(4.34-.85*i)*k
      block(x,y+k*(3.21+1.24*i),z,w,k*1.71,w,style===3&&i%2?0xfdfaff:choice(leaves))
    }
  }
  if(!y)obstacle(x,z,k*.9,k*.9)
}
function house(x,z,floors=2,a=0,theme=0,k=1){
  const h=1+floors*4.3
  const facade=choice([0xf6c58b,0xffe7b1,0xffc39d,0xffe9ce,0xe7955a])
  const roof=[0xc53a25,0xaf3020,0x7f3e30,0x335478,0x287393,0xdf483b][theme]
  function piece(u,v,w,b,t,d,c,type='plain'){
    block(x+k*(u*Math.cos(a)+w*Math.sin(a)),v*k,z+k*(w*Math.cos(a)-u*Math.sin(a)),k*b,k*t,k*d,c,a,0,0,type)
  }
  piece(0,h/2,0,12,h,10,facade)
  piece(0,.5,0,12.5,1.2,10.5,0xc4977b)
  for(let j=0;j<floors;j++){
    const v=2.69+j*4.3
    for(let s of [-1,1]){
      for(let i=-1;i<=1;i++){
        piece(i*3.65,v,s*5.07,1.81,2.33,.19,0x554051,'detail')
        piece(i*3.65,v,s*5.19,1.22,1.85,.13,0x2b5872,'glass')
        piece(i*3.65,v-1.18,s*5.28,2.16,.24,.61,0xfff1cf,'detail')
      }
      piece(s*6.03,v,0,.18,2.24,1.88,0x36506a,'glass')
    }
    piece(0,v+1.83,0,12.28,.27,10.27,0xffedd9)
  }
  piece(0,1.72,5.33,2.21,3.41,.36,0x654134)
  for(let j=-4;j<=4;j++)piece(j*1.31,3.74,5.97,1.312,.47,1.99,j%2?0xfff6d2:roof,'detail')
  for(let i=0;i<5;i++)piece(0,h+i*.805,0,13.31,.85,11.5-i*2.29,theme===3&&i>1?0xffffff:roof)
  piece(3.86,h+2.8,1.87,1.47,4.83,1.57,0xb56543)
  piece(3.86,h+5.3,1.87,1.88,.57,2,0xffedc8)
  obstacle(x,z,k*(Math.abs(Math.cos(a))*12+Math.abs(Math.sin(a))*10),k*(Math.abs(Math.sin(a))*12+Math.abs(Math.cos(a))*10))
}
function garden(x,z,r,style){
  for(let i=0;i<47;i++){
    let u=x+(rnd()-.5)*r,v=z+(rnd()-.5)*r
    block(u,.156,v,.602,.51+rnd()*.43,.573,choice([0x8ac223,0x4da93d,0x649e33]),0,0,0,'detail')
    if(i%3===0)block(u,.62,v,.341,.427,.33,choice([0xffb20c,0xf74629,0xffe9b4,0xff6594]),0,0,0,'detail')
  }
}
const millRotors=[]
function windmill(x,z,h){
  block(x,h/2,z,3,h,3,0xfff2d7)
  block(x,h*.12,z,4.2,h*.24,4.2,0xc59a7d)
  const hub=new T.Group()
  hub.position.set(x,h,z+2.15)
  const bladeMat=new T.MeshStandardMaterial({color:0xfff9ed,roughness:.45,metalness:.05})
  const capMat=new T.MeshStandardMaterial({color:0xe44322,roughness:.32,metalness:.08})
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3+.26
    const b=new T.Mesh(tile,bladeMat)
    b.position.set(Math.sin(a)*h*.32,Math.cos(a)*h*.32,0)
    b.scale.set(1.72,h*.66,.95);b.rotation.z=-a
    b.castShadow=b.receiveShadow=true;hub.add(b)
  }
  const cap=new T.Mesh(tile,capMat)
  cap.position.set(0,0,.35);cap.scale.set(2.8,2.8,1.8)
  cap.castShadow=true;hub.add(cap)
  scene.add(hub);millRotors.push(hub)
  obstacle(x,z,3.4,3.4)
}
function harbourArt(){
  island()
  ridge(-117,-659,331,286);ridge(189,-754,346,227);ridge(-603,-567,226,144,false)
  airship(36,60,131,9);airship(-105,53,157,7);airship(256,133,-178,14)
  windmill(-133,155,37);windmill(-166,152,29)
  sail(44,298,5.1);sail(-79,343,4.6)
  for(let s of [-1,1]){
    for(let i=0;i<8;i++){
      const x=s*(19+i*18.4)
      if(i!==2&&i!==4&&i!==7)house(x,192,2+Math.floor(rnd()*2),0,0,1.14)
      tree(x-5,204,.83+rnd()*.5,i%4?1:0)
      if(i<7)house(x+3,161,2+i%3,0,0,1.31)
    }
    for(let j=0;j<6;j++){
      zone=0
      tree(s*14,465+20*j,1+j%3*.24,j%2?0:1)
      house(s*30,460+19.4*j,1+j%3,-s*Math.PI/2,0,1.24)
      zone=1
      tree(s*14,16+j*31,.87+j%3*.21,1)
      house(s*31,13+j*27,2+j%2,-s*Math.PI/2,1,1.18)
    }
    zone=0
    for(let j=0;j<7;j++)tree(-218+s*17,246+j*25,1.14,j%2?2:1)
    for(let j=0;j<6;j++){
      if(s>0)house(-49-27*j,467,2+j%2,Math.PI,0,1.2)
      if(s>0)tree(-56-27*j,454,1.01,j%3?1:0)
    }
    for(let j=0;j<9;j++)if(j>1)tree(s*(14+j*14),422,.82,j%3?1:0)
  }
  for(let s of [-1,1]){
    if(s<0)tree(s*15.5,434,1.49,0)
    garden(s*13,433,7,0)
  }
  tree(-11,445,1.46,0)
  for(let j=0;j<12;j++){
    const x=-45-j*14
    house(x,103,2+j%4,0,1,1.01)
  }
}
function place(asset,x,z,scale=1,angle=0){
  asset.position.set(x,0,z);asset.scale.setScalar(scale);asset.rotation.y=angle;scene.add(asset)
  return asset
}