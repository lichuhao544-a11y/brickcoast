// Layered cliffs, sea walls and terraced orchards give the central vista depth.
function headlands(){
  for(let i=0;i<21;i++){
    const x=-153+i*15.3
    const h=2.1+rnd()*1.6
    block(x,-h/2,239.3,15.22,h,2.72,0xc0a090)
    block(x,-3.5,240,15.24,2.1,3,0x826c69)
    block(x,.21,239,15,.52,2,0xfff4d3)
    for(let k=0;k<4;k++)block(x-6+k*4,-3.99,242+rnd(),1+rnd()*2,.23,.67,0xb6ffff)
  }
  for(let i=0;i<104;i++){
    const x=rnd()*264-132,z=rnd()*7+229
    if(Math.abs(x)>14){
      block(x,.36,z,1.14+rnd()*2,.94+rnd()*1.36,1.7,choice([0x397951,0x609d38,0x96be35]))
      if(i%4===0)tree(x,z,.62+rnd()*.62,1)
    }
  }
  for(let i=0;i<88;i++){
    const j=i%2?1:-1
    let x=j*(151+rnd()*7),z=248+rnd()*158
    block(x,-2.89,z,rnd()*6+4,3+rnd()*3,3+rnd()*6,choice([0xc6a38a,0xbc8b69,0xb9a09b]))
  }
  // A distant stepped massif outside the drivable road, with snow-capped summits.
  for(let i=0;i<13;i++){
    const x=-519+i*39
    let height=74+Math.sin(i*.61)*22+Math.cos(i*2.55)*12
    for(let k=0;k<5;k++){
      let y=height-k*14
      const c=k===0&&height>84?0xf4f9ff:[0x7caa60,0x728391,0x738198,0x9090a1,0x588464][k]
      block(x,y-10,-676+k*9,40,21,38,c)
    }
    for(let j=0;j<4;j++)tree(x+9*j-18,-671,1.98,1,height)
  }
  // Harbourside bollards, stone coping and colourful pier banners for mid-ground depth.
  for(let i=-5;i<=5;i++){
    const x=i*24
    if(Math.abs(x)<16)continue
    block(x,.65,238.5,.75,1.25,.75,0x2b3c54)
    block(x,1.34,238.5,.95,.22,.95,0xffcb38)
    if(i%2===0){
      block(x,2.6,238.5,.18,2.8,.18,0xfff2d6)
      block(x+1.1,3.55,238.5,2.1,.85,.12,i%4===0?0xff5b54:0x45efe8)
    }
  }
  // Square blossoms and green leaves along the starting straight.
  for(let i=0;i<83;i++){
    const x=-13+rnd()*8.3,y=6+rnd()*3.24,z=442+rnd()*5
    block(x,y,z,.49+rnd()*.67,.42+rnd()*.7,.58+rnd()*.6,choice([0xffb2c9,0xff89a4,0xff6a96,0xffb2c9]))
  }
  for(let i=0;i<13;i++){
    const x=-8.6+rnd()*5.47,y=2+rnd()*4.34,z=436+rnd()*10.4
    block(x,y,z,.18,.079,.17,0xffb4c2,rnd(),rnd(),rnd(),'detail')
  }
}