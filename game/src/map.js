// Both maps draw the navigable geometry and actual persisted discoveries.
let chart,hoverPin,mapZoom=1,mapPanX=0,mapPanZ=0,mapDrag=null
function resetMapView(){mapZoom=1;mapPanX=0;mapPanZ=0;mapDrag=null}
function screenToWorld(m){
  return point(chart.center.x+(m.x-chart.x)/chart.scale,chart.center.z+(m.y-chart.y)/chart.scale)
}
addEventListener('pointermove',e=>{
  if(menu!=='map'||!chart)return
  const m=screenPoint(e)
  if(mapDrag){
    const dx=m.x-mapDrag.x,dy=m.y-mapDrag.y
    if(Math.hypot(dx,dy)>5)mapDrag.moved=true
    if(mapDrag.moved){
      mapPanX=clamp(mapDrag.panX-dx/chart.scale,-900,1400)
      mapPanZ=clamp(mapDrag.panZ-dy/chart.scale,-900,900)
    }
    return
  }
  if(m.x>W-390){hoverPin=null;return}
  const wp=screenToWorld(m),pin=closest(wp,landmarks)
  hoverPin=dist(pin,wp)<24/mapZoom?pin:null
})
addEventListener('wheel',e=>{
  if(menu!=='map'||!chart)return
  const m=screenPoint(e)
  if(m.x>W-390)return
  e.preventDefault()
  const before=screenToWorld(m)
  const factor=e.deltaY<0?1.18:1/1.18
  mapZoom=clamp(mapZoom*factor,.62,3.4)
  const newScale=chart.baseScale*mapZoom
  mapPanX=clamp(before.x-(m.x-chart.x)/newScale-chart.baseCenter.x,-900,1400)
  mapPanZ=clamp(before.z-(m.y-chart.y)/newScale-chart.baseCenter.z,-900,900)
},{passive:false})
function relief(xy,scale){
  for(const b of solids){
    const [u,v]=xy(b)
    if(b.w<2){
      circle(u,v,Math.max(2,3.4*scale*1.9),'#3374589c')
      circle(u-.8,v-1.4,Math.max(1.5,2.6*scale*1.9),'#bade76a8')
    }else{
      const bw=Math.max(2.5,b.w*2*scale),bd=Math.max(2.5,b.d*2*scale)
      box(u-bw*.52,v-bd*.44,bw*1.06,bd*.98,'#38515698',1)
      box(u-bw*.52,v-bd*.53-1,bw*1.0,bd*.92,'#f6dda7c8',1)
    }
  }
  for(let j=0;j<11;j++){
    let [a,b]=xy(point(-266+j*53,-526+Math.sin(j*1.75)*30))
    const mk=clamp(scale*1.85,.65,1.8)
    line([[a-22*mk,b+14*mk],[a,b-21*mk],[a+22*mk,b+14*mk]],'#7499b8',1,true,true)
    line([[a-10*mk,b-4*mk],[a,b-21*mk],[a+10*mk,b-4*mk],[a+2*mk,b-9*mk],[a-3*mk,b-4*mk]],white,1,true,true)
  }
}
function cartography(x,y,r,full,viewW,viewH){
  const q=actor()
  const baseCenter=full&&!nearWorld()?point(115,0):q
  const baseScale=full?r/790:r/192
  const scale=full?baseScale*mapZoom:baseScale
  const center=full?point(baseCenter.x+mapPanX,baseCenter.z+mapPanZ):q
  const xy=o=>[x+(o.x-center.x)*scale,y+(o.z-center.z)*scale]
  if(full)chart={x,y,scale,baseScale,center,baseCenter}
  const clipW=full?viewW:2*r,clipH=full?viewH:2*r
  const left=full?x-viewW/2:x-r,top=full?y-viewH/2:y-r
  c.save()
  if(full){c.beginPath();c.rect(left,top,clipW,clipH);c.clip()}
  if(!full){
    circle(x,y,r+3.5,'#0b1629');circle(x,y,r+1.2,'#d9ebff',1.8)
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
  }
  // Ocean backdrop + coastal shallows
  box(left,top,clipW,clipH,full?'#115c7d':'#0e3b5c')
  let outline=[[440,620],[620,440],[620,-440],[440,-620],[-440,-620],[-620,-440],[-620,440],[-440,620]].map(([a,b])=>xy(point(a,b)))
  line(outline,full?'#1e7894':'#1c6885',(full?42:28)*Math.max(.75,full?mapZoom:1),true)
  line(outline,full?'#43a7aa':'#3da5a6',(full?22:14)*Math.max(.75,full?mapZoom:1),true)
  line(outline,full?'#78b882':'#579668',1,true,true)
  line(outline,'#f4e3a8',full?6:4.5,true)
  // District zones: lit in vibrant colour, dark in muted grey
  for(let i=0;i<districts.length;i++){
    const d=districts[i],isLit=!!save.lit[i]
    const [u,v]=xy(d.center)
    const rad=(full?156:152)*scale
    if(isLit){
      circle(u,v,rad,d.color+(full?'68':'5a'))
      circle(u,v,rad*.82,d.color+(full?'48':'38'))
      if(!full)circle(u,v,rad,d.color+'cc',1.5)
    }else{
      circle(u,v,rad,full?'#5e6d8058':'#5a697b55')
      c.save();c.setLineDash([4,4]);circle(u,v,rad,'#8fa0b588',1.4);c.restore()
    }
  }
  // Frontier endless coast cells with shallow edges
  for(let cell of fringe.values()){
    const [u,v]=xy(cell),sz=320*scale
    box(u-sz/2-6,v-sz/2-6,sz+12,sz+12,'#3ca3a4aa',6)
    box(u-sz/2,v-sz/2,sz,sz,full?'#5ca678':'#4c8a66',3)
  }
  // Harbour & district inlets with coastal shallows rim
  for(const b of holes){
    const [u,v]=xy(b),hw=b.w*scale,hd=b.d*scale
    box(u-hw-4,v-hd-4,hw*2+8,hd*2+8,'#f0dfa4cc',3)
    box(u-hw-2,v-hd-2,hw*2+4,hd*2+4,'#3aa2a6',2)
    box(u-hw,v-hd,hw*2,hd*2,full?'#135f7e':'#12476b',2)
  }
  if(full){
    relief(xy,scale)
    c.globalAlpha=.14
    const step=160*scale
    for(let gx=((x-left)%step)-step;gx<clipW+step;gx+=step)line([[left+gx,top],[left+gx,top+clipH]],white,1)
    for(let gy=((y-top)%step)-step;gy<clipH+step;gy+=step)line([[left,top+gy],[left+clipW,top+gy]],white,1)
    c.globalAlpha=1
  }else{
    // Minimap local buildings & trees for higher spatial density
    for(const b of solids){
      if(Math.abs(b.x-center.x)>230||Math.abs(b.z-center.z)>230)continue
      const [u,v]=xy(b)
      if(b.w<2)circle(u,v,2.6,'#376c4a')
      else{
        const bw=Math.max(3,b.w*2*scale),bd=Math.max(3,b.d*2*scale)
        box(u-bw/2,v-bd/2,bw,bd,'#e8d4a6bb',1)
      }
    }
  }
  c.lineCap='round';c.lineJoin='round'
  for(let pass of [0,1])for(const e of edges){
    if(e.key&&!passable(e))continue
    const w=pass?(full?Math.max(3,4*Math.sqrt(mapZoom)):4.2):(full?Math.max(5.5,7*Math.sqrt(mapZoom)):6.8)
    line([xy(e.a),xy(e.b)],pass?e.key?lime:e.type==='dirt'?'#dfa561':full?'#fff9db':'#e5f0ee':ink,w)
  }
  for(let e of [...sites,...frontierSites()])if(!passable(e)&&visible(e)){
    c.setLineDash([4,5]);line([xy(e.a),xy(e.b)],'#ff8a34',full?4.2:3.8);c.setLineDash([])
    for(let n of [e.a,e.b])brick(...xy(n),full?6.5:5.2)
  }
  if(route.length){
    const pts=[q,...route].map(xy)
    line(pts,ink,full?11:8.5)
    line(pts,'#36f5ff',full?6:4.8)
    const [tx,ty]=pts.at(-1)
    circle(tx,ty,full?11:8.5,ink);circle(tx,ty,full?7.5:5.5,lime)
    circle(tx,ty,full?14:11,'#d2fa4066',2)
  }
  for(let it of pickups){
    if(it.hidden&&!save.lit[it.district]||save.stars[it.id])continue
    if(!full&&(Math.abs(it.x-center.x)>210||Math.abs(it.z-center.z)>210))continue
    const [ux,uy]=xy(it)
    if(it.kind==='star'){
      if(!full)circle(ux,uy,5.2,'#0c182baa')
      star(ux,uy,full?3.4:5,gold)
    }else if(!full&&!(it.until>clock)){
      circle(ux,uy,4.6,'#0c182b99')
      brick(ux,uy,3.8)
    }
  }
  if(full){
    for(let l of landmarks){
      const [u,v]=xy(l)
      circle(u,v,5.5,ink);circle(u,v,3.2,white)
      if(l===hoverPin)circle(u,v,10,gold,3)
    }
    for(const d of districts){
      const [u,w0]=xy(d.center),i=districts.indexOf(d),v=w0+(i===0?0:24)
      const w=146
      box(u-w/2,v-14,w,28,ink,5)
      circle(u-w/2+12,v,4.8,save.lit[i]?lime:'#8091a8')
      label(d.name,u+6,v+1,15,save.lit[i]?white:muted,900,'center',false,w-30)
    }
    // Clear indicator above the east endless-coast outpost without clipping the right edge
    const [ex,ey]=xy(point(840,-265))
    box(ex-64,ey-13,128,26,'#0c192ee8',5)
    label('ENDLESS COAST →',ex,ey+1,11,cyan,900,'center')
  }
  if(full&&hoverPin){
    const [u,v]=xy(hoverPin)
    box(u-79,v-52,158,31,gold,5);label(hoverPin.name,u,v-36,16,ink,900,'center',false,146)
  }
  if(carPark){
    const [cx0,cy0]=xy(p)
    circle(cx0,cy0,6.5,ink);circle(cx0,cy0,4.5,pink)
  }
  c.translate(...xy(q));c.rotate(-q.yaw)
  const arrow=full?[[0,-13],[10,10],[0,6],[-10,10]]:[[0,-12],[9,9],[0,5],[-9,9]]
  line(arrow,ink,4.5,true);line(arrow,lime,1,true,true)
  c.restore()
  if(!full){
    box(x-11,y-r+4,22,18,'#0b1629dd',9)
    label('N',x,y-r+13.5,11,white,900,'center')
  }
}
function worldMap(){
  box(0,0,W,H,ink)
  const mapW=W-390,mapH=H
  const r=Math.min(mapW/2-22,mapH/2-28)
  const cx=mapW/2,cy=mapH/2
  box(0,0,mapW,mapH,'#115c7d')
  cartography(cx,cy,r,true,mapW,mapH)
  box(22,22,52,32,'#0c182bcc',6);label('N ↑',48,38,16,white,900,'center')
  label(nearWorld()?'F    HOME PORT':'EAST  →  ENDLESS COAST',mapW-24,38,14,cyan,900,'right')
  label(nearWorld()?'OUTPOST   /   '+chunkAt(actor()).join('  ·  '):'BRICKCOAST   /   ISLAND ATLAS',26,H-24,13,white,800)
  label('Drag pan • Scroll zoom ('+Math.round(mapZoom*100)+'%)',mapW-24,H-24,13,'#d7eef7',800,'right')
  const x=W-360
  label('ROUTE MAP',x,54,38,white,900,'left',true)
  label(islandCount(save.lit)+' / '+districts.length+'  DISTRICTS LIT',x,98,17,lime)
  districts.forEach((d,i)=>{
    let y=140+i*46
    box(x,y-15,322,37,save.lit[i]?'#203550':'#182538',4)
    box(x,y-15,6,37,save.lit[i]?d.color:'#65758a')
    label(d.name,x+18,y+4,17,save.lit[i]?white:muted)
    label(save.lit[i]?'LIT':'DARK',x+305,y+4,13,save.lit[i]?lime:'#7a8ea6',900,'right')
    clicks.push({x,y:y-15,w:322,h:37,action:()=>setDestination(d.home)})
  })
  const y=Math.max(272,143+districts.length*46)
  label('●  '+landmarks.length+' LANDMARKS',x,y+16,16)
  label('◆  '+islandCount(save.built)+' / '+sites.length+' CROSSINGS OPEN',x,y+49,16,'#ff9c55')
  label('★  '+islandCount(save.stars)+' / '+starTotal()+' STARS',x,y+82,16,gold)
  label('GPS   /   '+(route.length?'ROUTE ACTIVE':'CHOOSE A ROAD'),x,y+122,15,cyan)
  label(hoverPin?hoverPin.name:'Hover pin • Drag/scroll • Click GPS',x,y+150,15,muted,600)
  if(mapZoom!==1||mapPanX!==0||mapPanZ!==0){
    button(x,H-132,317,38,'RESET MAP VIEW',resetMapView,'#263c57',white)
  }
  button(x,H-76,317,46,'M    RETURN TO COAST',()=>menu='')
}
function setDestination(n){
  if(active)return tell('Finish the event or press X to cancel')
  queued=null;focus=n;menu='';navigate()
}
function mapClick(x,y){
  if(x>W-390||!chart)return
  const v=screenToWorld({x,y})
  setDestination(closest(v,nodes))
}