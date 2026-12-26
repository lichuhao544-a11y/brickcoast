// Layered harbour cliffs, sea walls, pier bollards, animated coastal flags, soaring seabirds, parked static brick cars and snow-capped distant massif.
const PARKED=[[-26,231.5,-.52,0x34a8d8,0xfff3d4],[27,231.5,.58,0xffb830,0x1e3554],[-41,203.5,1.18,0x49c96d,0xfff9ec],[66,203.5,-.78,0xff5d5a,0xfff9ec],[135,203.5,.46,0x7c8cff,0xfff3d4],[23,451.5,-1.15,0xf26e3d,0x1e3554],[-195,205,.25,0x38c9b8,0xfff9ec],[265,205,-.32,0xffc93c,0x1e3554]]
function headlands(){
 for(let i=0;i<21;i++){
  const x=-153+i*15.3,h=2.1+rnd()*1.6
  block(x,-h/2,239.3,15.22,h,2.72,0xc0a090);block(x,-3.5,240,15.24,2.1,3,0x826c69);block(x,.21,239,15,.52,2,0xfff4d3)
  for(let k=0;k<4;k++)block(x-6+k*4,-3.99,242+rnd(),1+rnd()*2,.23,.67,0xb6ffff)
 }
 for(let i=0;i<104;i++){const x=rnd()*264-132,z=rnd()*7+229;if(Math.abs(x)>14){block(x,.36,z,1.14+rnd()*2,.94+rnd()*1.36,1.7,choice([0x397951,0x609d38,0x96be35]));if(i%4===0)tree(x,z,.62+rnd()*.62,1)}}
 for(let i=0;i<88;i++)block((i%2?1:-1)*(151+rnd()*7),-2.89,248+rnd()*158,rnd()*6+4,3+rnd()*3,3+rnd()*6,choice([0xc6a38a,0xbc8b69,0xb9a09b]))
 for(let i=0;i<13;i++){
  const x=-519+i*39,h=74+Math.sin(i*.61)*22+Math.cos(i*2.55)*12
  for(let k=0;k<5;k++)block(x,h-k*14-10,-676+k*9,40,21,38,k===0&&h>84?0xf4f9ff:[0x7caa60,0x728391,0x738198,0x9090a1,0x588464][k])
  for(let j=0;j<4;j++)tree(x+9*j-18,-671,1.98,1,h)
 }
 for(let i=-5;i<=5;i++)if(Math.abs(i*24)>=16){block(i*24,.65,238.5,.75,1.25,.75,0x2b3c54);block(i*24,1.34,238.5,.95,.22,.95,0xffcb38)}
 for(const [px,pz,yaw,bc,tc] of PARKED){
  const c=Math.cos(yaw),s=Math.sin(yaw),ap=(lx,ly,lz,w,h,d,col)=>block(px+lx*c+lz*s,ly,pz-lx*s+lz*c,w,h,d,col,0,yaw)
  ap(0,.56,0,2.15,.62,4.3,bc);ap(0,1.08,.18,1.86,.52,2.15,tc);ap(0,1.08,.18,1.92,.36,1.45,0x8ec8e8)
  for(const sx of [-1.02,1.02])for(const sz of [-1.28,1.28])ap(sx,.38,sz,.36,.72,.76,0x1f2836)
  for(const sx of [-.68,.68]){ap(sx,.62,-2.16,.44,.22,.12,0xfff6cf);ap(sx,.62,2.16,.46,.22,.12,0xff4838)}
 }
 for(let i=0;i<83;i++)block(-13+rnd()*8.3,6+rnd()*3.24,442+rnd()*5,.49+rnd()*.67,.42+rnd()*.7,.58+rnd()*.6,choice([0xffb2c9,0xff89a4,0xff6a96,0xffb2c9]))
}
const birds=[],parkedCars=[]
function installAmbientLife(){
 const pMat=new T.MeshStandardMaterial({color:0xf7eed8,roughness:.45,metalness:.18})
 const fMats=[0xff5b54,0x45efe8,0xffcb38].map(c=>new T.MeshStandardMaterial({color:c,roughness:.52,metalness:.04}))
 ;[[-96,238.5,0],[-48,238.5,1],[-24,238.5,2],[24,238.5,0],[48,238.5,1],[96,238.5,2],[-12.6,247.5,2],[12.6,247.5,0]].forEach(([fx,fz,ci],idx)=>{
  const root=new T.Group();root.position.set(fx,0,fz)
  const pole=new T.Mesh(tile,pMat);pole.scale.set(.18,4.6,.18);pole.position.y=2.3;root.add(pole)
  const fin=new T.Mesh(tile,fMats[2]);fin.scale.set(.34,.34,.34);fin.position.y=4.68;root.add(fin)
  const segs=[];let par=root
  for(let s=0;s<3;s++){const pv=new T.Group();pv.position.set(s?.72:.12,s?0:4.08,0);const pn=new T.Mesh(tile,fMats[ci]);pn.scale.set(.74,.96-s*.12,.1);pn.position.x=.37;pv.add(pn);par.add(pv);segs.push(pv);par=pv}
  scene.add(root);flags.push({root,segs,phase:idx*.85})
 })
 const bMat=new T.MeshStandardMaterial({color:0xfffaf0,roughness:.52}),tMat=new T.MeshStandardMaterial({color:0x536985,roughness:.48})
 ;[[-14,320,34,18,24,.17,.5],[28,285,42,22,29,-.15,1.8],[-36,275,44,22,31,.16,3.2],[62,258,48,24,27,-.18,4.4],[-74,242,56,28,36,.14,.1],[96,246,54,28,32,-.17,2.6],[8,215,62,30,38,.13,1.3],[-48,370,38,20,24,-.19,5],[48,348,42,22,26,.18,2.1]].forEach(([cx,cz,rx,rz,y,spd,ang],idx)=>{
  const g=new T.Group(),bd=new T.Mesh(tile,bMat);bd.scale.set(.48,.3,1.45);g.add(bd)
  const wL=new T.Group(),wR=new T.Group()
  for(const [w,s] of [[wL,-1],[wR,1]]){const inn=new T.Mesh(tile,bMat);inn.scale.set(1.38,.12,.54);inn.position.x=s*.69;const out=new T.Mesh(tile,tMat);out.scale.set(.7,.09,.42);out.position.set(s*1.64,0,.06);w.add(inn,out);g.add(w)}
  scene.add(g);birds.push({g,wingL:wL,wingR:wR,cx,cz,rx,rz,y,spd,ang,phase:idx*1.15})
 })
 for(const [px,pz,yaw] of PARKED){const sh=shadowStamp(3.8,6.2);sh.position.set(px,.085,pz);sh.rotation.set(-Math.PI/2,yaw,0,'YXZ');parkedCars.push({x:px,z:pz,shade:sh})}
}
function animateAmbientLife(){
 for(const f of flags)f.segs.forEach((pv,s)=>pv.rotation.y=Math.sin(clock*4.4+f.phase-s*.9)*(.16+s*.08))
 for(const b of birds){
  const a=b.ang+clock*b.spd,vx=-Math.sin(a)*b.rx*b.spd,vz=Math.cos(a)*b.rz*b.spd,fl=Math.sin(clock*5.4+b.phase)
  b.g.position.set(b.cx+Math.cos(a)*b.rx,b.y+Math.sin(clock*1.3+b.phase)*1.3,b.cz+Math.sin(a)*b.rz)
  b.g.rotation.set(0,Math.atan2(-vx,-vz),clamp(-b.spd*1.4,-.24,.24),'YXZ');b.wingL.rotation.z=fl*.42+.08;b.wingR.rotation.z=-fl*.42-.08
 }
}