// Loader for 11 original Blender 4.5 GLB assets (7 chassis: Sprint, Parcel, Rover, Roadster, Interceptor, Snowcat, Buggy + Courier & 3 harbour landmarks).
const T=THREE
async function model(name){const g=new T.GLTFLoader(),a=window.localModels?.[name],f=a?await g.parseAsync(Uint8Array.from(atob(a),c=>c.charCodeAt(0)).buffer,''):await g.loadAsync('models/'+name+'.glb');f.scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return f.scene}
const chassis=r=>(r.wheels=['FrontL','FrontR','RearL','RearR'].map(s=>r.getObjectByName('Wheel_'+s)),r)
function pose(r,p,h=0){r.position.set(p.x,h,p.z);r.rotation.set(0,p.yaw,-p.steer*p.speed*.0015,'YXZ');r.wheels.forEach((w,i)=>w.rotation.set(p.spin,i<2?p.steer*.39:0,0,'YXZ'))}
