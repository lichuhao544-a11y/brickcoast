// Loader for 11 original Blender 4.5 GLB assets (7 chassis: Sprint, Parcel, Rover, Roadster, Interceptor, Snowcat, Buggy + Courier & 3 harbour landmarks).
const T=THREE
async function model(name){
  const g=new T.GLTFLoader()
  const asset=window.localModels?.[name]
  const file=asset?await g.parseAsync(Uint8Array.from(atob(asset),c=>c.charCodeAt(0)).buffer,''):await g.loadAsync('models/'+name+'.glb')
  const root=file.scene
  root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  return root
}
function chassis(root){
  root.wheels=['FrontL','FrontR','RearL','RearR'].map(s=>root.getObjectByName('Wheel_'+s))
  return root
}
function pose(root,p,height=0){
  root.position.set(p.x,height,p.z)
  root.rotation.set(0,p.yaw,-p.steer*p.speed*.0015,'YXZ')
  root.wheels.forEach((w,i)=>w.rotation.set(p.spin,i<2?p.steer*.39:0,0,'YXZ'))
}