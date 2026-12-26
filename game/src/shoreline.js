// GPU GLSL animated ocean (multi-wave normals, Fresnel sky reflection, coastal shallows, shoreline foam & night bridge glow), voxel island terrain, ridges, balloons & sails.
const sea=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.ShaderMaterial({
 uniforms:{time:{value:0},dark:{value:0},sunset:{value:0}},
 vertexShader:`varying vec3 v;
 void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 v;uniform float time,dark,sunset;
 void main(){
 vec2 p=v.xz;
 float w1=sin(p.y*.58+p.x*.18+time*1.35);
 float w2=sin(p.x*.48-p.y*.32+time*.95);
 float w3=sin(p.y*1.35-p.x*.74+time*1.85);
 vec3 N=normalize(vec3((w2*.26-w3*.16)*.10,1.,(w1*.30+w3*.20)*.10));
 vec3 V=normalize(cameraPosition-v);
 vec3 L=normalize(mix(vec3(.56,.58,.44),vec3(.26,.22,-.94),sunset));
 float ndv=1.-max(dot(N,V),0.);
 float fresnel=ndv*ndv*ndv;
 float inletX=158.-abs(p.x),inletZ=90.-abs(p.y-327.5);
 float inletEdge=max(0.,min(inletX,inletZ));
 float inInlet=step(0.,inletX)*step(0.,inletZ);
 float octDist=max(max(abs(p.x),abs(p.y))-620.,(abs(p.x)+abs(p.y)-1060.)*.707);
 float coastEdge=mix(max(0.,octDist),inletEdge,inInlet);
 float shallow=1.-smoothstep(0.,42.,coastEdge);
 float far=smoothstep(24.,520.,distance(cameraPosition,v));
 vec3 deepDay=mix(vec3(.02,.55,.83),vec3(.03,.32,.74),far);
 vec3 shallowDay=vec3(.06,.88,.84);
 vec3 base=mix(deepDay,shallowDay,shallow*.88);
 base=mix(base,mix(vec3(.12,.30,.52),vec3(.68,.40,.34),shallow*.55),sunset*.72);
 vec3 skyRef=mix(mix(vec3(.54,.84,1.),vec3(.98,.58,.30),sunset),vec3(.09,.13,.28),dark);
 vec3 col=mix(base,mix(base*vec3(.14,.21,.38),vec3(.03,.09,.22),.42),dark);
 col=mix(col,skyRef,fresnel*(dark>.5?.44:sunset>.5?.62:.48));
 vec3 H=normalize(L+V);
 float ndh=max(dot(N,H),0.);
 float spec=pow(ndh,sunset>.5?42.:64.)*(1.-dark*.72);
 float crest=smoothstep(1.65,2.55,w1+w2+w3)*.28*(1.-dark*.52);
 float foamWave=sin(coastEdge*.72-time*2.5+w2*1.4);
 float foam=smoothstep(7.8,1.2,coastEdge)*smoothstep(.08,.68,foamWave)*(.72-.36*dark);
 float gx=clamp(1.-abs(p.x)*.014,0.,1.),gy=clamp(1.-abs(p.y-327.)*.007,0.,1.);
 float harborGlow=max(dark,sunset*.65)*gx*gx*gy*(.30+.22*sin(p.y*.9+time*2.2+w3*2.4));
 vec3 specCol=mix(vec3(1.,.95,.80),vec3(1.,.72,.36),sunset);
 col+=specCol*spec*1.35+vec3(.82,.98,1.)*(crest+foam)+vec3(1.,.64,.24)*harborGlow;
 col*=.96+.04*sin(p.x*.016+time*.16+sin(p.y*.023));
 gl_FragColor=vec4(col,1.);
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
      block(x+u,j+3,z+(.44-j/h)*w*.66,15.4,14,w*.59+13*rnd(),c,0,0,0,'ridge')
    }
  }
}
function balloon(x,y,z,k,block){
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