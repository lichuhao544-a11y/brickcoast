// Tidal market, sandy cove, six crewed balloons, cargo quay and a low fishing launch under the shortcut.
const balloons=[]
function airship(x,y,z,k){
 const body=new T.InstancedMesh(tile,matte,99)
 let n=0
 function piece(u,v,w,a,b,d,col,r=0){
  room.position.set(u-x,v-y,w-z);room.scale.set(a,b,d)
  room.rotation.set(0,r,0);room.updateMatrix()
  body.setMatrixAt(n,room.matrix);body.setColorAt(n++,tint.set(col))
 }
 balloon(x,y,z,k,piece)
 balloons.push({x,y,z,k,body})
 scene.add(body)
}
function dressTown(){
 for(let i=0;i<10;i++){
  const x=-126+i*10
  block(x,.2,235,9.8,.4,8,0xbb7242)
  for(let s of [-1,1])block(x+s*2,.72,235,.28,1.5,.28,0x473129)
  if(i%2)continue
  for(let j=-4;j<=4;j++)block(x+j*.54,3,235,.55,.33,3,j%2?0xff5242:0xffecbd)
  block(x,1,236,4,.8,.8,0xbb8132)
  for(let j=-4;j<=4;j++)block(x+j*.37,1.56,236,.33,.37,.33,j%2?0xffac00:0xc3e23e)
 }
 for(let i=0;i<9;i++){
  const z=-356+i*16
  block(623,-2,z,17,3.4,16,0xffda82)
  block(619,3,z,.68,7,.72,0x84523b)
  for(let j=0;j<7;j++){
   const r=j*.9
   block(619+Math.sin(r)*2,6.7,z+Math.cos(r)*2,1.3,.56,5,j%2?0x318947:0x79b334,r,.32)
  }
 }
 for(let i=0;i<6;i++){
  block(-115+i*10,1.7,616,9,3.5,5,[0xd74928,0x20a8ad,0xd79a27][i%3])
  for(let s of [-1,1])block(-115+i*10+s*4.4,1.7,616,.2,3.6,5.1,0x494454)
 }
 block(-81,10,610,2,21,2,0xff9020)
 block(-81,21,610,3,2,42,0xffbb22)
 block(-81,15,629,.21,10,.21,0x272c44)
}
function harbourMotion(){
 for(const {body,x,y,z,k} of balloons){
  const u=x+9*Math.sin(clock*.14+x),v=y+1.7*Math.sin(clock*.45+z)
  body.position.set(u,v,z)
  citizen({...drivers[k%12],i:50+k},u,z,0,'wave',v-k*.62,1.4)
 }
 const x=124*Math.sin(clock*.052),y=-3.67+.08*Math.sin(clock*2),z=347
 function plank(dx,h,w,l,d,col){
  doll.position.set(x+dx,y+h,z);doll.scale.set(w,l,d);doll.rotation.set(0,0,0);doll.updateMatrix()
  crowd.setMatrixAt(crowd.count,doll.matrix);crowd.setColorAt(crowd.count++,tint.set(col))
 }
 plank(0,0,9,1,3,pink);plank(0,.61,10,.34,3.1,white)
 plank(1,1.6,3,1.7,2.4,cyan);plank(1,2.6,3.4,.4,3,ink)
 citizen(locals[8],x-2,z,1.5,'fish',y+.8)
}
function walkPilot(q){
 citizen(me(),q.x,q.z,q.visualYaw+Math.PI,q.blend>.1?'walk':'wave',heightAt(onRoad(q)))
 crowd.instanceMatrix.needsUpdate=crowd.instanceColor.needsUpdate=true
}
