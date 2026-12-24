// Daylight, pin lights, instanced spatial batches and static part batching.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.16,1750)
const canvas=document.querySelector('#track')
const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
gl.shadowMap.enabled=true
gl.shadowMap.type=T.PCFSoftShadowMap
const hemi=new T.HemisphereLight(0xfff4fc,0xa6bcf8,1.82)
const sun=new T.DirectionalLight(0xffe0b8,2.43)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-74,right:74,top:74,bottom:-74,near:1,far:320})
sun.shadow.normalBias=.036
sun.shadow.bias=-.00027
scene.add(hemi,sun,sun.target)
scene.fog=new T.FogExp2(0xffebda,.00143)
const sky=new T.Mesh(new T.SphereGeometry(1420,32,17),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{dusk:{value:0}},
 vertexShader:`varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v; uniform float dusk;
 void main(){
 vec3 n=normalize(v);
 float h=pow(clamp(n.y*2.15,0.,1.),.62);
 vec3 c=mix(vec3(1.,.934,.856),vec3(.261,.598,1.),h);
 c+=vec3(.22,.12,.08)*pow(max(dot(n,normalize(vec3(.6,.34,-1.))),0.),18.);
 vec3 deep=mix(vec3(.29,.234,.424),vec3(.026,.061,.18),h);
 vec2 grid=floor(n.xy*415.);float r=fract(sin(dot(grid,vec2(43.417,14.67)))*3181.19);
 if(r>.998)deep+=.38;
 gl_FragColor=vec4(mix(c,deep,dusk),1.);
 }`
}))
scene.add(sky)
const tile=new T.BoxGeometry(),matte=new T.MeshLambertMaterial(),litMat=new T.MeshBasicMaterial()
const batches=new Map(),room=new T.Object3D(),parts=[],lights=[]
let cityGroup=scene,zone=0
function block(x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0,kind='plain'){
  const sector=Math.floor(x/105)+'/'+Math.floor(z/105)
  const key=sector+':'+kind+':'+zone
  if(!batches.has(key))batches.set(key,{data:[],kind,zone})
  room.position.set(x,y,z);room.rotation.set(pitch,yaw,roll,'YXZ')
  room.scale.set(w,h,d);room.updateMatrix()
  batches.get(key).data.push([room.matrix.clone(),new T.Color(color)])
}
function commitBlocks(group=cityGroup){
  for(const {data,kind,zone} of batches.values()){
    const mat=kind==='light'?litMat:kind==='glass'?new T.MeshLambertMaterial():kind==='asphalt'?asphalt:matte
    const mesh=new T.InstancedMesh(tile,mat,data.length)
    data.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.computeBoundingSphere()
    mesh.castShadow=kind==='plain'||kind==='detail'
    mesh.receiveShadow=kind!=='light'
    if(kind==='glass')lights.push({mat,zone})
    group.add(mesh)
    if(group===scene)parts.push({mesh,kind,center:mesh.boundingSphere.center})
  }
  batches.clear()
}
// Collapse rigid siblings into vertex-coloured geometry while retaining all articulated nodes.
function bake(root){
  const pools=new Map()
  for(const o of [...root.children]){
    if(!o.isMesh){bake(o);continue}
    const m=o.material
    if(m.emissive?.getHex()&&m.name!=='Heart')continue
    if(!pools.has(m))pools.set(m,[])
    pools.get(m).push(o)
  }
  for(const [m,list] of pools){
    if(list.length<2)continue
    const pos=[],norm=[],idx=[]
    for(const o of list){
      o.updateMatrix()
      const g=o.geometry.clone().applyMatrix4(o.matrix),offset=pos.length/3
      pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array)
      for(const i of g.index.array)idx.push(i+offset)
      root.remove(o);g.dispose()
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(idx)
    const obj=new T.Mesh(g,m);obj.castShadow=obj.receiveShadow=true;root.add(obj)
  }
  return root
}
function environment(q){
  const dark=night?1:0
  sky.position.copy(camera.position);sky.material.uniforms.dusk.value=dark
  hemi.intensity=night?.49:1.78
  sun.intensity=night?.52:2.7
  sun.color.setHex(night?0xb0bfff:0xffdfb2)
  scene.fog.color.setHex(night?0x232449:0xd0e4ff)
  scene.fog.density=night?.0018:.00086
  if(Math.hypot(sun.target.position.x-q.x,sun.target.position.z-q.z)>16||sun.position.y<10){
    sun.target.position.set(q.x,0,q.z)
    sun.position.set(q.x+107,95,q.z+76)
  }
  for(const l of lights)l.mat.emissive.setHex(night&&save.lit[l.zone]?0xffac48:0)
  for(let b of parts){
    const range=b.kind==='detail'?235:b.kind==='paint'?410:1010
    b.mesh.visible=dist(q,b.center)<range+b.mesh.boundingSphere.radius
  }
}
function rng(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
let rnd=rng(427)
function choice(a){return a[Math.floor(rnd()*a.length)]}
function roadMaterial(){
  const paper=document.createElement('canvas'),g=paper.getContext('2d')
  paper.width=paper.height=256
  let pix=g.createImageData(256,256)
  for(let i=0;i<pix.data.length;i+=4){
    let v=221+Math.floor(rnd()*34)
    pix.data.set([v,v,v,255],i)
  }
  g.putImageData(pix,0,0)
  const map=new T.CanvasTexture(paper)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness:.76})
}
const asphalt=roadMaterial()