// WebGL renderer (district LOD), ACES tone mapping, 1024px soft sun shadows, targeted PMREM car reflections & bevel-shaded instanced bricks.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.16,1750)
const canvas=document.querySelector('#track')
const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
gl.shadowMap.enabled=true
gl.shadowMap.type=T.PCFSoftShadowMap
gl.toneMapping=T.ACESFilmicToneMapping
gl.toneMappingExposure=.96
gl.outputColorSpace=T.SRGBColorSpace
const hemi=new T.HemisphereLight(0xf6f9ff,0x738ec4,1.52)
const sun=new T.DirectionalLight(0xffe0b2,2.75)
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:18,far:230})
sun.shadow.normalBias=.03
sun.shadow.bias=-.00024
scene.add(hemi,sun,sun.target)
scene.fog=new T.FogExp2(0xcde2ff,.00072)
function buildEnvMap(mode){
  const pmrem=new T.PMREMGenerator(gl)
  const boxScene=new T.Scene()
  const isNight=mode==='night'?1:0,isDusk=mode==='dusk'?1:0
  const dome=new T.Mesh(new T.SphereGeometry(24,24,16),new T.ShaderMaterial({
    side:T.BackSide,
    uniforms:{dark:{value:isNight},sunset:{value:isDusk}},
    vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform float dark,sunset;
    void main(){
      float h=clamp(v.y*.5+.5,0.,1.);
      vec3 day=mix(vec3(.12,.38,.72),vec3(.16,.56,1.),smoothstep(.48,.92,h));
      day=mix(vec3(1.,.90,.76),day,smoothstep(.42,.60,h));
      day+=vec3(2.1,1.65,1.05)*pow(max(dot(v,normalize(vec3(.62,.58,.46))),0.),22.);
      vec3 duskCol=mix(vec3(.96,.46,.22),vec3(.22,.28,.62),smoothstep(.44,.90,h));
      duskCol+=vec3(2.4,1.25,.55)*pow(max(dot(v,normalize(vec3(.65,.22,-.72))),0.),16.);
      vec3 nightCol=mix(vec3(.05,.08,.20),vec3(.03,.06,.18),smoothstep(.4,.95,h));
      nightCol=mix(vec3(.28,.18,.34),nightCol,smoothstep(.38,.60,h));
      nightCol+=vec3(.95,.55,.24)*pow(max(dot(v,normalize(vec3(-.4,.24,.85))),0.),10.);
      vec3 outC=mix(day,duskCol,sunset);
      gl_FragColor=vec4(mix(outC,nightCol,dark),1.);
    }`
  }))
  boxScene.add(dome)
  const panelMat=new T.MeshBasicMaterial({color:isNight?0xffb25e:isDusk?0xffba74:0xffffff})
  const hi=new T.Mesh(new T.PlaneGeometry(16,6),panelMat)
  hi.position.set(11,11,7);hi.lookAt(0,0,0);boxScene.add(hi)
  const rim=new T.Mesh(new T.PlaneGeometry(14,5),new T.MeshBasicMaterial({color:isNight?0x4b74c9:isDusk?0xa474d6:0x7fd2ff}))
  rim.position.set(-12,8,-8);rim.lookAt(0,0,0);boxScene.add(rim)
  const rt=pmrem.fromScene(boxScene,.03)
  dome.geometry.dispose();dome.material.dispose();hi.geometry.dispose();panelMat.dispose();rim.geometry.dispose();rim.material.dispose()
  pmrem.dispose()
  return rt.texture
}
const dayEnv=buildEnvMap('day'),duskEnv=buildEnvMap('dusk'),nightEnv=buildEnvMap('night')
const envMaterials=[]
const sky=new T.Mesh(new T.SphereGeometry(1420,32,17),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{dusk:{value:0},sunset:{value:0}},
 vertexShader:`varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v; uniform float dusk,sunset;
 void main(){
 vec3 n=normalize(v);
 float h=pow(clamp(n.y*2.05,0.,1.),.60);
 vec3 c=mix(vec3(1.,.935,.845),vec3(.16,.54,.98),h);
 float sunDot=max(dot(n,normalize(vec3(.56,.39,.44))),0.);
 c+=vec3(.32,.19,.09)*pow(sunDot,14.)+vec3(.65,.55,.38)*smoothstep(.996,.9995,sunDot);
 vec3 goldSky=mix(vec3(1.,.54,.24),vec3(.22,.28,.64),pow(clamp(n.y*1.85,0.,1.),.58));
 float lowSun=max(dot(n,normalize(vec3(.26,.19,-.94))),0.);
 goldSky+=vec3(.95,.54,.20)*pow(lowSun,10.)+vec3(1.,.86,.58)*smoothstep(.991,.9985,lowSun);
 vec3 deep=mix(vec3(.23,.18,.37),vec3(.020,.048,.148),h);
 deep+=vec3(.12,.08,.18)*pow(1.-clamp(abs(n.y)*3.2,0.,1.),2.2);
 vec2 grid=floor(n.xy*415.);float r=fract(sin(dot(grid,vec2(43.417,14.67)))*3181.19);
 if(r>.9976&&n.y>.05)deep+=.46*smoothstep(.05,.25,n.y);
 vec3 base=mix(c,goldSky,sunset);
 gl_FragColor=vec4(mix(base,deep,dusk),1.);
 }`
}))
scene.add(sky)
function bevelShadeTexture(){
  const s=128,cv=document.createElement('canvas'),g=cv.getContext('2d')
  cv.width=cv.height=s
  const img=g.createImageData(s,s)
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const u=x/(s-1),v=y/(s-1)
    const edge=Math.min(u,1-u,v,1-v)
    let shade=1
    if(edge<.035)shade=.86+edge/.035*.14
    else if(edge<.09){
      const ridge=1-Math.abs(edge-.062)/.028
      const lit=(u+v<1?1:-.55)*.065
      shade=1+ridge*lit
    }
    const val=Math.round(clamp(shade,0,1.08)*242)
    const idx=(y*s+x)*4
    img.data[idx]=img.data[idx+1]=img.data[idx+2]=Math.min(255,val)
    img.data[idx+3]=255
  }
  g.putImageData(img,0,0)
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
const tile=new T.BoxGeometry()
const bevelMap=bevelShadeTexture()
const matte=new T.MeshLambertMaterial({map:bevelMap})
const groundMat=new T.MeshLambertMaterial()
const paintMat=new T.MeshLambertMaterial()
const litMat=new T.MeshBasicMaterial()
const batches=new Map(),room=new T.Object3D(),parts=[],lights=[]
let cityGroup=scene,zone=0,lastEnvDark=null
function block(x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0,kind='plain'){
  const sector=Math.floor(x/145)+'/'+Math.floor(z/145)
  const key=sector+':'+kind+':'+zone
  if(!batches.has(key))batches.set(key,{data:[],kind,zone})
  room.position.set(x,y,z);room.rotation.set(pitch,yaw,roll,'YXZ')
  room.scale.set(w,h,d);room.updateMatrix()
  batches.get(key).data.push([room.matrix.clone(),new T.Color(color)])
}
function commitBlocks(group=cityGroup){
  for(const {data,kind,zone} of batches.values()){
    const mat=kind==='light'?litMat:kind==='glass'?new T.MeshLambertMaterial():kind==='asphalt'?asphalt:kind==='ground'?groundMat:kind==='paint'?paintMat:matte
    const mesh=new T.InstancedMesh(tile,mat,data.length)
    data.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.computeBoundingSphere()
    mesh.castShadow=kind==='plain'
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
// Slow cloud shadows on the tiled ground.
const drift={value:0}
groundMat.onBeforeCompile=s=>{
  s.uniforms.drift=drift
  s.vertexShader='uniform float drift;\n'+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
    vec2 p=(instanceMatrix*vec4(position,1.)).xz;
    vColor*=1.-.14*smoothstep(1.15,1.8,sin(.033*p.x+drift)+cos(p.y*.058+sin(p.x*.05+drift)));`)
}
function environment(q){
  drift.value=clock*.16
  const dark=night?1:0,sunset=dusk?1:0
  const envKey=night?'night':dusk?'dusk':'day'
  sky.position.copy(camera.position)
  sky.material.uniforms.dusk.value=dark
  sky.material.uniforms.sunset.value=sunset
  if(lastEnvDark!==envKey){
    const env=night?nightEnv:dusk?duskEnv:dayEnv
    for(const m of envMaterials){m.envMap=env;m.needsUpdate=true}
    lastEnvDark=envKey
  }
  gl.toneMappingExposure=night?1.16:dusk?1.04:.95
  sun.castShadow=!night
  hemi.intensity=night?.66:dusk?1.18:1.52
  hemi.color.setHex(night?0x82a2e8:dusk?0xffcba4:0xf6f9ff)
  hemi.groundColor.setHex(night?0x323c66:dusk?0x5c5384:0x738ec4)
  sun.intensity=night?.70:dusk?2.35:2.75
  sun.color.setHex(night?0xbcd2ff:dusk?0xff9d52:0xffe0b2)
  scene.fog.color.setHex(night?0x222952:dusk?0xe89974:0xcde2ff)
  scene.fog.density=night?.00128:dusk?.00086:.00070
  if(Math.hypot(sun.target.position.x-q.x,sun.target.position.z-q.z)>12||sun.position.y<10){
    sun.target.position.set(q.x,0,q.z)
    sun.position.set(q.x+(dusk?72:88),dusk?44:92,q.z+(dusk?-96:64))
  }
  const litWindows=night||dusk
  for(const l of lights)l.mat.emissive.setHex(litWindows&&save.lit[l.zone]?0xffad46:0)
  for(let b of parts){
    const range=b.kind==='detail'?180:b.kind==='paint'?220:b.kind==='asphalt'?350:b.kind==='ground'?820:b.kind==='ridge'?1600:535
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
    let v=182+Math.floor(rnd()*30)
    pix.data.set([v,v,v,255],i)
  }
  g.putImageData(pix,0,0)
  const map=new T.CanvasTexture(paper)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  return new T.MeshLambertMaterial({map})
}
const asphalt=roadMaterial()