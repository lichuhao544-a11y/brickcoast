// Single dynamic instanced batch for 48 residents, 18 visiting drivers & 330+ promenade walkers across 8 districts with walk/dog/photo/sell/queue/fish/fix animations.
const crowd=new T.InstancedMesh(tile,matte,6144),doll=new T.Object3D(),tint=new T.Color(),walkers=[],visitors=[]
crowd.frustumCulled=false;crowd.instanceMatrix.setUsage(T.DynamicDrawUsage);crowd.castShadow=crowd.receiveShadow=true;scene.add(crowd)
function streets(){
 for(const a of locals){
  if(a!==angler)for(let i=0;i<16;i++){const b=point(a.at.x+10.7*Math.cos(i*2.4),a.at.z+10.7*Math.sin(i*2.4));if(ground(b,.8)&&!onRoad(b)){Object.assign(a,b);break}}
  a.yaw=a===angler?-2.4:Math.atan2(a.at.x-a.x,a.at.z-a.z)
 }
 for(const a of drivers){const b=locals[6+6*(a.i%7)+(a.i>=7?1:0)],v=a.i<2?point((a.i?1:-1)*7.95,448.6):point(b.x+2.2,b.z+2.2);visitors.push({...a,...v,d:a.i<2?0:b.d,act:a.i%3===0?'fix':a.i%2?'photo':'wave',yaw:0})}
 const stroll=(x,z,d,axis,span,act='walk')=>{const i=walkers.length+drivers.length+locals.length;walkers.push({x,z,d,i,age:i%8===0?0:i%7?1:2,axis,span,act,coat:drivers[i%drivers.length].coat})}
 for(const s of [-1,1]){
  for(let i=0;i<22;i++)stroll(s*10.6,447+i*5.6,0,'z',2.5,i%9===0?'dog':i%7===0?'photo':'walk')
  for(let j=0;j<14;j++)stroll(s*(16+j*5),429,0,'x',2.3,j%6===0?'fish':'walk')
  for(let j=0;j<15;j++)stroll(s*7.65,227+j*13.2,0,'z',5.4,j%5===0?'photo':'walk')
  for(let i=0;i<14;i++)stroll(s*(12+i*5.5),224.9,0,'x',2.4,i%5===0?'dog':'walk')
 }
 for(let d=1;d<districts.length;d++){
  const t=towns[d]
  for(let k=0;k<18;k++)stroll(t.a.x-10.8,t.a.z+10+k*4.5,d,'z',2,k%8===0?'dog':k%6===0?'photo':'walk')
  for(let k=0;k<8;k++)stroll(t.b.x+10.6,t.b.z+12+k*1.8,d,'z',.25,d===5?'queue':k%4===0?'fix':'walk')
 }
 for(let i=0;i<6;i++)stroll(-126+i*18,234,0,'x',.11,'sell')
 for(const x of [-24,25,-39,64])stroll(x,229.5,0,'x',.15,'fix')
 stroll(146,202,0,'x',.1,'watch')
 for(let k=0;k<8;k++)stroll(78+1.3*k,195,0,'x',.22,'queue')
}
function citizen(a,x,z,yaw,act,y=0,scale=1){
 const [skin,hair,hat]=lookOf(a),k=scale*(a.age===0?.84:a.age===2?.96:1),near=dist(actor(),{x,z})<46
 const t=(menu==='result'?performance.now()/1000:clock)+a.i,w=Math.sin(7*t),mv=act==='walk'||act==='dog'||act==='queue'
 const step=mv?w*.51:0,bob=mv?.045*Math.abs(w):.012*Math.sin(t*3),cs=Math.cos(yaw)*k,sn=Math.sin(yaw)*k,suit=a.coat
 const add=(u,v,h,b,l,g,col,rx=0,rz=0)=>{if(crowd.count>=6140)return;doll.position.set(x+cs*u+sn*h,y+v*k,z+cs*h-sn*u);doll.scale.set(b*k,l*k,g*k);doll.rotation.set(rx,yaw,rz,'YXZ');doll.updateMatrix();crowd.setMatrixAt(crowd.count,doll.matrix);crowd.setColorAt(crowd.count++,tint.set(col))}
 if(!near&&scale===1){add(0,.32,0,.37,.61,.25,ink);add(0,.82+bob,0,.66,.55,.35,suit);add(0,1.28+bob,0,.51,.48,.48,skin);add(0,1.55+bob,0,.56,.18,.56,hat?suit:hair);return}
 const ln=act==='fix'?.18:0
 add(0,.8+bob,0,.45,.55,.33,suit,ln);add(0,.6+bob,0,.46,.055,.34,ink);add(0,1.04+bob,0,.5,.105,.392,a.i%2?white:gold)
 add(0,1.32+bob,ln*.25,.5,.46,.47,skin);add(0,1.56+bob,-.02+ln*.25,.56,.17,.54,hair);add(0,1.38+bob,-.21+ln*.25,.54,.36,.12,hair);add(-.14,1.47+bob,.22+ln*.25,.13+a.i%4*.058,.12,.08,hair)
 if(hat){add(0,1.65+bob,ln*.25,.53,.16,.51,suit);add(0,1.57+bob,.11+ln*.25,.69,.05,.65,white)}else if(a.i%3===0)add(.16,1.64+bob,-.17,.25,.24,.23,hair)
 if(a.i%3===2)add(0,.82+bob,-.24,.37,.42,.21,'#88532f')
 for(const s of [-1,1]){
  add(.102*s,1.31+bob,.24+ln*.25,.054,.083,.022,ink);add(s*.115,.34+bob,step*s*.19,.18,.44,.22,'#303854',-step*s);add(s*.115,.104+bob,step*s*.39+.037,.2,.15,.3,ink)
  const wv=s>0&&act==='wave',ang=wv?2.55+.41*Math.sin(t*6):act==='fix'?1.38+(s>0?.45*Math.sin(t*5):0):act==='photo'?1.94+.24*Math.sin(t*2):act==='fish'||act==='watch'?1.34:act==='sell'?.8+s*.49*Math.sin(t*3):step*s,arm=wv?.46:.05
  for(const r of [.19,.42])add(s*(.313+arm*r),1+bob-r*Math.cos(ang),r*Math.sin(ang),.16,r>.3?.16:.37,.19,r>.3?skin:suit,-ang,s*arm)
 }
 add(0,1.18+bob,.24+ln*.25,.085,.023,.02,'#973436')
 if(act==='photo'||act==='watch'){add(0,1.21+bob,.43,.54,.19,.18,ink);add(0,1.21+bob,.54,.17,.15,.1,cyan)}
 if(act==='fix'){add(.36,1.05+bob+.08*Math.sin(t*5),.62,.1,.48,.1,'#cfd9e6',.45+.35*Math.sin(t*5));add(-.52,.22,.28,.46,.32,.28,'#d93829');add(-.52,.4,.28,.34,.08,.12,ink)}
 if(act==='fish'){add(.31,1.56,.98,.044,1.65,.045,ink,.85+.09*Math.sin(t*2));add(.31,1.27,1.62,.018,1.52,.018,white);add(.31,.49,1.62,.09,.17,.09,pink)}
 if(act==='dog'){add(.6,.44,.17,.74,.023,.03,ink,0,-.46);add(1,.27,.26,.27,.24,.53,gold);add(1,.46+bob,.54,.32,.29,.31,'#cd7334');add(1,.43,.72,.1,.08,.07,ink);for(const s of [-1,1])add(1,.11,.26+s*.16,.23,.18,.1,white,s*w*.6)}
}
let visibleWalkers=0
function people(){
 crowd.count=visibleWalkers=0;const q=actor()
 for(const a of walkers){
  if(dist(a,q)>132||a.i%10>=(night?save.lit[a.d]?7:2:save.lit[a.d]?10:9)||Math.abs(a.x)===7.65&&!passable(crossing))continue
  const t=clock*1.45/a.span+a.i,v=point(a.x,a.z);v[a.axis]+=a.span*Math.sin(t)
  const yaw=(a.axis==='x'?1:0)*1.571+Math.atan2(.12,Math.cos(t))
  citizen(a,v.x,v.z,a.act==='sell'||a.act==='fix'?0:yaw,a.act,a.act==='sell'?.41:Math.abs(a.x)===7.65?heightAt(onRoad(v)):0);visibleWalkers++
 }
 const ho=menu==='result'&&result.won&&!result.race&&!result.quest?recipient(result.job):null
 for(const a of [...locals,...visitors]){if(a===visitors[me().i]||dist(q,a)>145)continue;const tn=dist(q,a)<5||ho===a;citizen(a,a.x,a.z,tn&&!ho?Math.atan2(q.x-a.x,q.z-a.z):a.yaw,tn?'wave':a.act)}
 const job=active?.job||result?.job
 if(job?.outer&&job.to){const a=recipient(job);if(dist(q,a)<130)citizen(a,a.x,a.z,3,'wave')}
 harbourMotion();crowd.instanceMatrix.needsUpdate=crowd.instanceColor.needsUpdate=true
}