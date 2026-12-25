// Smooth continuous asphalt roads (non-voxelized) over voxel terrain, 12 dynamic player-built brick bridges & ramps with rise animation and unbuilt barriers.
const spans=[]
function localBlock(e,t,offset,y,w,h,d,c,kind='plain',tilt=0){
  const v=between(e.a,e.b,t),a=e.angle
  block(v.x+offset*Math.cos(a),y,v.z-offset*Math.sin(a),w,h,d,c,a,tilt,0,kind)
}
function pave(e){
  const l=e.length,w=e.width,dirt=e.type==='dirt'
  if(e.key)return makeSpan(e)
  zone=typeof e.district==='number'?districts.indexOf(closestDistrict(between(e.a,e.b,.5))):e.district
  const n=Math.ceil(l/16)
  for(let i=0;i<n;i++)localBlock(e,(i+.5)/n,0,-.096,w,.192,l/n+.015,dirt?0xc89258:0x54576b,'asphalt')
  for(const end of [e.a,e.b]){
    if(!end.paved){block(end.x,-.1,end.z,w,.19,w,0x54576b,0,0,0,'asphalt');end.paved=true}
  }
  if(dirt)return
  for(let i=12;i<l-11;i+=8)localBlock(e,i/l,0,.023,.215,.019,3.72,0xffdf85,'paint')
  if(l<24)return
  for(const s of [-1,1]){
    localBlock(e,.5,s*(w/2-1.02),.018,.175,.019,l-20,0xfff9df,'paint')
    for(let i=12;i<l-11;i+=3){
      localBlock(e,i/l,s*(w/2+.16),.093,.61,.31,2.94,Math.round(i/3)%4?0xffedda:0xef5446,'plain')
    }
    for(let i=26;i<l-15;i+=52){
      localBlock(e,i/l,s*(w/2+1.72),3,.135,6,.135,0x294055)
      localBlock(e,i/l,s*(w/2+.92),6,1.74,.18,.24,0x283c54)
      localBlock(e,i/l,s*(w/2+.21),5.884,.884,.17,.39,0xffe49b,'glass')
      localBlock(e,i/l,s*(w/2+1.72),.47,.49,1.07,.49,0x2e4652)
    }
  }
}
function makeSpan(e){
  const deck=new T.Group(),barrier=new T.Group()
  const n=Math.ceil(e.length/4),step=e.length/n
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,y=heightAt({e,t}),slope=-Math.atan((heightAt({e,t:t+.5/n})-heightAt({e,t:t-.5/n}))/step)
    localBlock(e,t,0,y-.49,18,1,step+.046,0x53596b,'asphalt',slope)
    if(i%2===0)localBlock(e,t,0,y+.039,.21,.028,step*.71,0xffd473,'paint',slope)
    for(let s of [-1,1]){
      localBlock(e,t,s*7.86,y+.032,.207,.024,step+.026,0xfff2cb,'paint',slope)
      localBlock(e,t,s*9,y-.66,1.35,2.4,step-.05,i%3===0?0xe05234:0xffb739,'plain',slope)
      localBlock(e,t,s*9,y+.975,.56,.431,step+.04,0xffe4bd,'plain',slope)
      localBlock(e,t,s*9,y+.71,.89,1.181,1.13,0xec5531)
      localBlock(e,t,s*9,y+1.391,.57,.202,.71,0xffbc36)
      if(i%6===1)localBlock(e,t,s*8,y-5.7,2.5,10.5,3.1,0xb34734)
    }
  }
  commitBlocks(deck)
  for(let t of [.045,.955]){
    for(let s=-4;s<=4;s++){
      localBlock(e,t,s*1.88,.8,1.86,.83,.51,s%2?0xffb420:0x202539)
      localBlock(e,t,s*1.88,.259,1.86,.37,.53,0x31354a)
    }
  }
  commitBlocks(barrier);scene.add(deck,barrier);spans.push({e,deck,barrier})
}
function updateSpans(){
  for(const {e,deck,barrier} of spans){
    deck.visible=passable(e)
    if(buildEvent?.e===e){
      const age=clamp((clock-buildEvent.at)*2.6,0,1)
      deck.position.y=-4.7*(1-age)**4
      if(age===1)buildEvent=null
    }
    barrier.visible=!deck.visible&&!!visible(e)
  }
}