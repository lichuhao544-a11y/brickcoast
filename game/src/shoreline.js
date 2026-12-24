// The shoreline grid also cuts the playable inlets. Foam and ripples are GPU animated.
const sea=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.ShaderMaterial({
 uniforms:{time:{value:0},dark:{value:0}},
 vertexShader:`varying vec3 v;
 void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 v;uniform float time,dark;
 void main(){
 vec2 p=v.xz;
 float a=sin(p.y*2.+time+.4*sin(p.x*1.1))+sin(p.x*1.6-p.y+time*.6)+sin(p.y*3.45+time*1.12);
 float far=smoothstep(8.,460.,distance(cameraPosition,v));
 vec3 c=mix(vec3(.055,.798,.836),vec3(.07,.41,.774),far);
 c+=.049*a+smoothstep(2.51,2.89,a)*.59;
 gl_FragColor=vec4(mix(c,c*vec3(.22,.23,.34),dark),1.);
 }`
}))
sea.rotation.x=-Math.PI/2;sea.position.y=-4.1;scene.add(sea)
function island(){
  for(let x=-610;x<=610;x+=20)for(let z=-610;z<=610;z+=20){
    if(!land({x,z})||holes.some(b=>inside({x,z},b)))continue
    let c=z< -310&&Math.abs(x)<365?choice([0xe4f4ff,0xf3f9ff,0xd7edff]):choice([0x8bbb4a,0x9bc552,0xa6cc58,0x91c255])
    block(x,-.623,z,20,1.04,20,c,0,0,0,'ground')
    block(x,-4,z,19.99,6,19.99,choice([0xc49a79,0xdba77c,0x928383]),0,0,0,'ground')
  }
  for(let i=0;i<230;i++){
    const x=rnd()*315-158,z=243+rnd()*168
    block(x,-4.043,z,.71+rnd()*3,.09,.26,0x9ef8f4,0,0,0,'light')
  }
  for(let i=0;i<36;i++){
    const x=rnd()*1700-850,z=rnd()*1500-750,y=123+rnd()*106
    for(let j=0;j<5;j++)block(x+j*11,y+rnd()*7,z+rnd()*9,22+rnd()*32,8+(j===2?19:5)*rnd(),18,0xfffbfd,0,0,0,'light')
  }
}
function ridge(x,z,w,h,snow=true){
  for(let u=-w;u<=w;u+=15){
    let peak=(1-Math.abs(u)/w)*h*(.83+rnd()*.25)
    for(let j=0;j<peak;j+=13){
      const c=snow&&j>h*.53+rnd()*19?choice([0xfdffff,0xdceaff,0xe2ecff]):j<42?choice([0x59915c,0x74a64e,0x598558]):choice([0x687392,0x7f86a0,0x64768b])
      block(x+u,j+3,z+(.44-j/h)*w*.66,15.4,14,w*.59+13*rnd(),c)
    }
  }
}
function balloon(x,y,z,k){
  const paints=[0xeb452a,0xffc734,0xf46f32,0xffec9b]
  for(let j=0;j<8;j++){
    let r=[.29,.49,.68,.87,1,1,.82,.53][j]*k
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      block(x+r*.83*Math.sin(a),y+j*k*.242,z+r*.83*Math.cos(a),r*.5,k*.26,r*.26,paints[i%4],a)
    }
  }
  block(x,y-k*.84,z,k*.56,k*.442,k*.54,0x995531)
  for(let s of [-1,1])block(x+s*k*.199,y-k*.37,z,.31,k*.821,.31,0x53332b)
}
function sail(x,z,r){
  block(x,-3.7,z,r,.93,r*2.8,0xa33928)
  block(x,-3.05,z,r*.85,.4,r*2.5,0xfff5d8)
  block(x,-3+r*1.39,z,.19,r*3,.19,0x4d4150)
  for(let i=0;i<8;i++)block(x+(8-i)*r*.071,-2+r*.301*i,z,.145*(8-i)*r,.313*r,.27,i===4?0xef4d28:0xfff6eb)
}