// WebGL renderer (district LOD), ACES tone mapping, 1024px soft sun shadows, PMREM car reflections & bevel-shaded instanced bricks.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.16,1750),gl=new T.WebGLRenderer({canvas:document.querySelector('#track'),antialias:true,powerPreference:'high-performance'})
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.96;gl.outputColorSpace=T.SRGBColorSpace
const hemi=new T.HemisphereLight(0xf6f9ff,0x738ec4,1.52),sun=new T.DirectionalLight(0xffe0b2,2.75)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:18,far:230})
sun.shadow.normalBias=.03;sun.shadow.bias=-.00024;scene.add(hemi,sun,sun.target);scene.fog=new T.FogExp2(0xcde2ff,.00072)
function buildEnvMap(mode){
 const pmrem=new T.PMREMGenerator(gl),bs=new T.Scene(),n=mode==='night'?1:0,u=mode==='dusk'?1:0
 const dome=new T.Mesh(new T.SphereGeometry(24,24,16),new T.ShaderMaterial({
  side:T.BackSide,uniforms:{dark:{value:n},sunset:{value:u}},
  vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;uniform float dark,sunset;void main(){float h=clamp(v.y*.5+.5,0.,1.);
  vec3 day=mix(vec3(1.,.9,.76),mix(vec3(.12,.38,.72),vec3(.16,.56,1.),smoothstep(.48,.92,h)),smoothstep(.42,.6,h))+vec3(2.1,1.65,1.05)*pow(max(dot(v,normalize(vec3(.62,.58,.46))),0.),22.);
  vec3 du=mix(vec3(.96,.46,.22),vec3(.22,.28,.62),smoothstep(.44,.9,h))+vec3(2.4,1.25,.55)*pow(max(dot(v,normalize(vec3(.65,.22,-.72))),0.),16.);
  vec3 ni=mix(vec3(.28,.18,.34),mix(vec3(.05,.08,.2),vec3(.03,.06,.18),smoothstep(.4,.95,h)),smoothstep(.38,.6,h))+vec3(.95,.55,.24)*pow(max(dot(v,normalize(vec3(-.4,.24,.85))),0.),10.);
  gl_FragColor=vec4(mix(mix(day,du,sunset),ni,dark),1.);}`
 }))
 const hi=new T.Mesh(new T.PlaneGeometry(16,6),new T.MeshBasicMaterial({color:n?0xffb25e:u?0xffba74:0xffffff})),rim=new T.Mesh(new T.PlaneGeometry(14,5),new T.MeshBasicMaterial({color:n?0x4b74c9:u?0xa474d6:0x7fd2ff}))
 hi.position.set(11,11,7);hi.lookAt(0,0,0);rim.position.set(-12,8,-8);rim.lookAt(0,0,0);bs.add(dome,hi,rim)
 const rt=pmrem.fromScene(bs,.03);for(const o of [dome,hi,rim]){o.geometry.dispose();o.material.dispose()};pmrem.dispose();return rt.texture
}
const dayEnv=buildEnvMap('day'),duskEnv=buildEnvMap('dusk'),nightEnv=buildEnvMap('night'),envMaterials=[]
const sky=new T.Mesh(new T.SphereGeometry(1420,32,17),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{dusk:{value:0},sunset:{value:0}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform float dusk,sunset;void main(){vec3 n=normalize(v);float h=pow(clamp(n.y*2.05,0.,1.),.6);
 vec3 c=mix(vec3(1.,.935,.845),vec3(.16,.54,.98),h);float sd=max(dot(n,normalize(vec3(.56,.39,.44))),0.);c+=vec3(.32,.19,.09)*pow(sd,14.)+vec3(.65,.55,.38)*smoothstep(.996,.9995,sd);
 vec3 gs=mix(vec3(1.,.54,.24),vec3(.22,.28,.64),pow(clamp(n.y*1.85,0.,1.),.58));float ls=max(dot(n,normalize(vec3(.26,.19,-.94))),0.);gs+=vec3(.95,.54,.2)*pow(ls,10.)+vec3(1.,.86,.58)*smoothstep(.991,.9985,ls);
 vec3 dp=mix(vec3(.23,.18,.37),vec3(.02,.048,.148),h)+vec3(.12,.08,.18)*pow(1.-clamp(abs(n.y)*3.2,0.,1.),2.2);
 vec2 g=floor(n.xy*415.);if(fract(sin(dot(g,vec2(43.417,14.67)))*3181.19)>.9976&&n.y>.05)dp+=.46*smoothstep(.05,.25,n.y);
 gl_FragColor=vec4(mix(mix(c,gs,sunset),dp,dusk),1.);}`
}))
scene.add(sky)
function bevelShadeTexture(){
 const s=128,cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=cv.height=s;const img=g.createImageData(s,s)
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  const u=x/(s-1),v=y/(s-1),e=Math.min(u,1-u,v,1-v),sh=e<.035?.86+e/.035*.14:e<.09?1+(1-Math.abs(e-.062)/.028)*(u+v<1?1:-.55)*.065:1
  const val=Math.min(255,Math.round(clamp(sh,0,1.08)*242)),i=(y*s+x)*4;img.data[i]=img.data[i+1]=img.data[i+2]=val;img.data[i+3]=255
 }
 g.putImageData(img,0,0);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const tile=new T.BoxGeometry(),matte=new T.MeshLambertMaterial({map:bevelShadeTexture()}),groundMat=new T.MeshLambertMaterial(),paintMat=new T.MeshLambertMaterial(),litMat=new T.MeshBasicMaterial()
const batches=new Map(),room=new T.Object3D(),parts=[],lights=[]
let cityGroup=scene,zone=0,lastEnvDark=null
function block(x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0,kind='plain'){
 const k=Math.floor(x/145)+'/'+Math.floor(z/145)+':'+kind+':'+zone;if(!batches.has(k))batches.set(k,{data:[],kind,zone})
 room.position.set(x,y,z);room.rotation.set(pitch,yaw,roll,'YXZ');room.scale.set(w,h,d);room.updateMatrix();batches.get(k).data.push([room.matrix.clone(),new T.Color(color)])
}
function commitBlocks(group=cityGroup){
 for(const {data,kind,zone} of batches.values()){
  const mat=kind==='light'?litMat:kind==='glass'?new T.MeshLambertMaterial():kind==='asphalt'?asphalt:kind==='ground'?groundMat:kind==='paint'?paintMat:matte
  const mesh=new T.InstancedMesh(tile,mat,data.length);data.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere();mesh.castShadow=kind==='plain';mesh.receiveShadow=kind!=='light'
  if(kind==='glass')lights.push({mat,zone});group.add(mesh);if(group===scene)parts.push({mesh,kind,center:mesh.boundingSphere.center})
 }
 batches.clear()
}
function bake(root){
 const pools=new Map()
 for(const o of [...root.children]){if(!o.isMesh){bake(o);continue};const m=o.material;if(m.emissive?.getHex()&&m.name!=='Heart')continue;if(!pools.has(m))pools.set(m,[]);pools.get(m).push(o)}
 for(const [m,list] of pools){
  if(list.length<2)continue;const pos=[],norm=[],idx=[]
  for(const o of list){o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),off=pos.length/3;pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);for(const i of g.index.array)idx.push(i+off);root.remove(o);g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setIndex(idx)
  const obj=new T.Mesh(g,m);obj.castShadow=obj.receiveShadow=true;root.add(obj)
 }
 return root
}
const drift={value:0}
groundMat.onBeforeCompile=s=>{s.uniforms.drift=drift;s.vertexShader='uniform float drift;\n'+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>\nvec2 p=(instanceMatrix*vec4(position,1.)).xz;vColor*=1.-.14*smoothstep(1.15,1.8,sin(.033*p.x+drift)+cos(p.y*.058+sin(p.x*.05+drift)));`)}
function environment(q){
 drift.value=clock*.16;const ek=night?'night':dusk?'dusk':'day'
 sky.position.copy(camera.position);sky.material.uniforms.dusk.value=night?1:0;sky.material.uniforms.sunset.value=dusk?1:0
 if(lastEnvDark!==ek){const env=night?nightEnv:dusk?duskEnv:dayEnv;for(const m of envMaterials){m.envMap=env;m.needsUpdate=true};lastEnvDark=ek}
 gl.toneMappingExposure=night?1.16:dusk?1.04:.95;sun.castShadow=!night
 hemi.intensity=night?.66:dusk?1.18:1.52;hemi.color.setHex(night?0x82a2e8:dusk?0xffcba4:0xf6f9ff);hemi.groundColor.setHex(night?0x323c66:dusk?0x5c5384:0x738ec4)
 sun.intensity=night?.7:dusk?2.35:2.75;sun.color.setHex(night?0xbcd2ff:dusk?0xff9d52:0xffe0b2)
 scene.fog.color.setHex(night?0x222952:dusk?0xe89974:0xcde2ff);scene.fog.density=night?.00128:dusk?.00086:.0007
 if(Math.hypot(sun.target.position.x-q.x,sun.target.position.z-q.z)>12||sun.position.y<10){sun.target.position.set(q.x,0,q.z);sun.position.set(q.x+(dusk?72:88),dusk?44:92,q.z+(dusk?-96:64))}
 for(const l of lights)l.mat.emissive.setHex((night||dusk)&&save.lit[l.zone]?0xffad46:0)
 for(const b of parts){const r=b.kind==='detail'?180:b.kind==='paint'?220:b.kind==='asphalt'?350:b.kind==='ground'?820:b.kind==='ridge'?1600:535;b.mesh.visible=dist(q,b.center)<r+b.mesh.boundingSphere.radius}
}
const rng=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);let rnd=rng(427)
const choice=a=>a[Math.floor(rnd()*a.length)]
const asphalt=(()=>{const p=document.createElement('canvas'),g=p.getContext('2d');p.width=p.height=256;const pix=g.createImageData(256,256);for(let i=0;i<pix.data.length;i+=4){const v=182+Math.floor(rnd()*30);pix.data.set([v,v,v,255],i)};g.putImageData(pix,0,0);const m=new T.CanvasTexture(p);m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;return new T.MeshLambertMaterial({map:m})})()