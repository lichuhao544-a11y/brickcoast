// One dynamic instanced batch for residents, 12 visiting drivers, promenade walkers, dogs and fishing tackle.
const crowd=new T.InstancedMesh(tile,matte,4096),doll=new T.Object3D(),tint=new T.Color()
crowd.frustumCulled=false
crowd.instanceMatrix.setUsage(T.DynamicDrawUsage)
crowd.castShadow=crowd.receiveShadow=true
scene.add(crowd)
const walkers=[],visitors=[]
function streets(){
 for(const a of locals){
  if(a!==angler){
   for(let i=0;i<16;i++){
    const b=point(a.at.x+10.7*Math.cos(i*2.4),a.at.z+10.7*Math.sin(i*2.4))
    if(ground(b,.8)&&!onRoad(b)){Object.assign(a,b);break}
   }
  }
  a.yaw=a===angler?-2.4:Math.atan2(a.at.x-a.x,a.at.z-a.z)
 }
 for(const a of drivers){
  const b=locals[6+4*(a.i%5)+(a.i>5?1:0)]
  const v=a.i<2?point((a.i?1:-1)*7.95,448.6):point(b.x+2,b.z+2)
  visitors.push({...a,...v,d:a.i<2?0:b.d,act:a.i%2?'photo':'wave',yaw:0})
 }
 function stroll(x,z,d,axis,span,act='walk'){
  const i=walkers.length+38
  walkers.push({x,z,d,i,age:i%8===0?0:i%7?1:2,axis,span,act,coat:drivers[i%12].coat})
 }
 for(let s of [-1,1]){
  for(let i=0;i<18;i++)stroll(s*10.6,448+i*6.7,0,'z',2.7,i%8?'walk':'dog')
  for(let j=0;j<12;j++)stroll(s*(16+j*5.5),429,0,'x',2.5)
  for(let j=0;j<13;j++)stroll(s*7.65,229+j*15,0,'z',6)
  for(let i=0;i<12;i++)stroll(s*(12+i*6),224.9,0,'x',2.6)
 }
 for(let d=1;d<6;d++){
  const t=towns[d]
  for(let k=0;k<16;k++)stroll(t.a.x-10.8,t.a.z+12+k*4.8,d,'z',2)
  for(let k=0;k<6;k++)stroll(t.b.x+10.6,t.b.z+14+k*1.5,d,'z',.25,d===5?'queue':'walk')
 }
 for(let i=0;i<5;i++)stroll(-126+i*20,234,0,'x',.11,'sell')
 stroll(146,202,0,'x',.1,'watch')
 for(let k=0;k<7;k++)stroll(78+1.3*k,195,0,'x',.22,'queue')
}
function citizen(a,x,z,yaw,act,y=0,scale=1){
 const [skin,hair,hat]=lookOf(a),k=scale*(a.age===0?.84:a.age===2?.96:1)
 const near=dist(actor(),{x,z})<46
 const t=(menu==='result'?performance.now()/1000:clock)+a.i,w=Math.sin(7*t),move=act==='walk'||act==='dog'||act==='queue'
 const step=move?w*.51:0,bob=move?.045*Math.abs(w):.012*Math.sin(t*3)
 const cs=Math.cos(yaw)*k,sn=Math.sin(yaw)*k
 const add=(u,v,h,b,l,g,col,rx=0,rz=0)=>{
  doll.position.set(x+cs*u+sn*h,y+v*k,z+cs*h-sn*u)
  doll.scale.set(b*k,l*k,g*k);doll.rotation.set(rx,yaw,rz,'YXZ');doll.updateMatrix()
  crowd.setMatrixAt(crowd.count,doll.matrix)
  crowd.setColorAt(crowd.count++,tint.set(col))
 }
 const suit=a.coat
 if(!near&&scale===1){
  add(0,.32,0,.37,.61,.25,ink)
  add(0,.82+bob,0,.66,.55,.35,suit)
  add(0,1.28+bob,0,.51,.48,.48,skin)
  add(0,1.55+bob,0,.56,.18,.56,hat?suit:hair)
  return
 }
 add(0,.8+bob,0,.45,.55,.33,suit)
 add(0,.6+bob,0,.46,.055,.34,ink)
 add(0,1.04+bob,0,.5,.105,.392,a.i%2?white:gold)
 add(0,1.32+bob,0,.5,.46,.47,skin)
 add(0,1.56+bob,-.02,.56,.17,.54,hair)
 add(0,1.38+bob,-.21,.54,.36,.12,hair)
 add(-.14,1.47+bob,.22,.13+a.i%4*.058,.12,.08,hair)
 if(hat){
  add(0,1.65+bob,0,.53,.16,.51,suit)
  add(0,1.57+bob,.11,.69,.05,.65,white)
 }else if(a.i%3===0)add(.16,1.64+bob,-.17,.25,.24,.23,hair)
 if(a.i%3===2)add(0,.82+bob,-.24,.37,.42,.21,'#88532f')
 for(let s of [-1,1]){
  add(.102*s,1.31+bob,.24,.054,.083,.022,ink)
  add(s*.115,.34+bob,step*s*.19,.18,.44,.22,'#303854',-step*s)
  add(s*.115,.104+bob,step*s*.39+.037,.2,.15,.3,ink)
  const wave=s>0&&act==='wave'
  const angle=wave?2.55+.41*Math.sin(t*6):act==='photo'?1.94+.24*Math.sin(t*2):act==='fish'||act==='watch'?1.34:act==='sell'?.8+s*.49*Math.sin(t*3):step*s
  const arm=wave?.46:.05
  for(let r of [.19,.42])add(s*(.313+arm*r),1+bob-r*Math.cos(angle),r*Math.sin(angle),.16,r>.3?.16:.37,.19,r>.3?skin:suit,-angle,s*arm)
 }
 add(0,1.18+bob,.24,.085,.023,.02,'#973436')
 if(act==='photo'||act==='watch'){
  add(0,1.21+bob,.43,.54,.19,.18,ink)
  add(0,1.21+bob,.54,.17,.15,.1,cyan)
 }
 if(act==='fish'){
  add(.31,1.56,.98,.044,1.65,.045,ink,.85+.09*Math.sin(t*2))
  add(.31,1.27,1.62,.018,1.52,.018,white)
  add(.31,.49,1.62,.09,.17,.09,pink)
 }
 if(act==='dog'){
  add(.6,.44,.17,.74,.023,.03,ink,0,-.46)
  add(1,.27,.26,.27,.24,.53,gold)
  add(1,.46+bob,.54,.32,.29,.31,'#cd7334')
  add(1,.43,.72,.1,.08,.07,ink)
  for(let s of [-1,1])add(1,.11,.26+s*.16,.23,.18,.1,white,s*w*.6)
 }
}
let visibleWalkers=0
function people(){
 crowd.count=visibleWalkers=0
 const q=actor()
 for(const a of walkers){
  if(dist(a,q)>132||a.i%10>=(night?save.lit[a.d]?7:2:save.lit[a.d]?10:9))continue
  if(Math.abs(a.x)===7.65&&!passable(crossing))continue
  const t=clock*1.45/a.span+a.i
  const v=point(a.x,a.z)
  v[a.axis]+=a.span*Math.sin(t)
  const yaw=(a.axis==='x'?1:0)*1.571+Math.atan2(.12,Math.cos(t))
  citizen(a,v.x,v.z,a.act==='sell'?0:yaw,a.act,a.act==='sell'?.41:Math.abs(a.x)===7.65?heightAt(onRoad(v)):0)
  visibleWalkers++
 }
 const handoff=menu==='result'&&result.won&&!result.race?recipient(result.job):null
 for(const a of [...locals,...visitors]){
  if(a===visitors[me().i]||dist(q,a)>145)continue
  const turn=dist(q,a)<5||handoff===a
  citizen(a,a.x,a.z,turn&&!handoff?Math.atan2(q.x-a.x,q.z-a.z):a.yaw,turn?'wave':a.act)
 }
 const job=active?.job||result?.job
 if(job?.outer&&job.to){
  const a=recipient(job)
  if(dist(q,a)<130)citizen(a,a.x,a.z,3,'wave')
 }
 harbourMotion()
 crowd.instanceMatrix.needsUpdate=crowd.instanceColor.needsUpdate=true
}
