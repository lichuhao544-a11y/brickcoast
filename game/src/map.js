// Look-ahead circular minimap (shallows, lit/dark district zones, landmarks, GPS) & interactive pan/zoom atlas showing the 6-district island + streaming east coast.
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
  const multiFrontier=full&&!nearWorld()&&fringe.size>1
  const baseCenter=multiFrontier?point(365,-18):full&&!nearWorld()?point(115,0):point(q.x-Math.sin(q.yaw||0)*72,q.z-Math.cos(q.yaw||0)*72)
  const baseScale=multiFrontier?Math.min(viewW/2160,viewH/1380):full?r/790:r/285
  const scale=full?baseScale*mapZoom:baseScale
  const center=full?point(baseCenter.x+mapPanX,baseCenter.z+mapPanZ):baseCenter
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
  line(outline,full?'#1e7894':'#1c6885',(full?38:24)*Math.max(.75,full?mapZoom:1),true)
  line(outline,full?'#43a7aa':'#3da5a6',(full?20:12)*Math.max(.75,full?mapZoom:1),true)
  line(outline,full?'#78b882':'#579668',1,true,true)
  line(outline,'#f4e3a8',full?5.5:4,true)
  // District zones: lit in vibrant colour, dark in muted grey
  for(let i=0;i<districts.length;i++){
    const d=districts[i],isLit=!!save.lit[i]
    const [u,v]=xy(d.center)
    const rad=(full?156:168)*scale
    if(isLit){
      circle(u,v,rad,d.color+(full?'68':'66'))
      circle(u,v,rad*.80,d.color+(full?'48':'44'))
      if(!full)circle(u,v,rad,d.color+'dd',1.4)
    }else{
      circle(u,v,rad,full?'#5e6d8058':'#5a697b58')
      c.save();c.setLineDash([4,4]);circle(u,v,rad,'#8fa0b599',1.3);c.restore()
    }
  }
  // Frontier endless coast cells with shallow rims and open-east biome tint
  const biomeFill=['#64ae74','#5da472','#82ab66','#a9c7d8','#4aa282','#62ac7d']
  for(let cell of fringe.values()){
    const [u,v]=xy(cell),sz=320*scale
    box(u-sz/2-5,v-sz/2-5,sz+10,sz+10,'#3ca3a499',5)
    box(u-sz/2,v-sz/2,sz,sz,full?biomeFill[cell.style%6]:'#4c8a66',2)
    c.save();c.strokeStyle='#d6f2e855';c.lineWidth=1;c.setLineDash([4,4]);c.strokeRect(u-sz/2,v-sz/2,sz,sz);c.restore()
  }
  // Harbour & district inlets with coastal shallows rim
  for(const b of holes){
    const [u,v]=xy(b),hw=b.w*scale,hd=b.d*scale
    box(u-hw-3.5,v-hd-3.5,hw*2+7,hd*2+7,'#f0dfa4cc',2.5)
    box(u-hw-1.8,v-hd-1.8,hw*2+3.6,hd*2+3.6,'#3aa2a6',2)
    box(u-hw,v-hd,hw*2,hd*2,full?'#135f7e':'#12476b',1.5)
  }
  if(full){
    relief(xy,scale)
    c.globalAlpha=.13
    const step=160*scale
    for(let gx=((x-left)%step)-step;gx<clipW+step;gx+=step)line([[left+gx,top],[left+gx,top+clipH]],white,1)
    for(let gy=((y-top)%step)-step;gy<clipH+step;gy+=step)line([[left,top+gy],[left+clipW,top+gy]],white,1)
    c.globalAlpha=1
  }else{
    // Minimap local buildings & trees for higher spatial density
    for(const b of solids){
      if(Math.abs(b.x-center.x)>340||Math.abs(b.z-center.z)>340)continue
      const [u,v]=xy(b)
      if(b.w<2)circle(u,v,2.1,'#376c4a')
      else{
        const bw=Math.max(2.6,b.w*2*scale),bd=Math.max(2.6,b.d*2*scale)
        box(u-bw/2,v-bd/2,bw,bd,'#edd9aa',1)
      }
    }
  }
  c.lineCap='round';c.lineJoin='round'
  for(let pass of [0,1])for(const e of edges){
    if(e.key&&!passable(e))continue
    const w=pass?(full?Math.max(2.5,3.4*Math.sqrt(mapZoom)):3.6):(full?Math.max(4.8,6*Math.sqrt(mapZoom)):6)
    line([xy(e.a),xy(e.b)],pass?e.key?lime:e.type==='dirt'?'#dfa561':full?'#fff9db':'#e5f0ee':ink,w)
  }
  for(let e of [...sites,...frontierSites()])if(!passable(e)&&visible(e)){
    c.setLineDash([4,4]);line([xy(e.a),xy(e.b)],'#ff8a34',full?3.6:3.4);c.setLineDash([])
    for(let n of [e.a,e.b])brick(...xy(n),full?5.2:4.6)
  }
  // Open-world streaming exit arrows on the frontier boundary
  if(full&&fringe.size>1){
    const maxI=Math.max(...[...fringe.values()].map(v=>v.i))
    for(const cell of fringe.values()){
      if(cell.i===maxI){
        const [ex,ey]=xy(cell.east)
        c.save();c.setLineDash([5,4]);line([[ex,ey],[ex+36,ey]],cyan,3);c.restore()
        line([[ex+42,ey],[ex+32,ey-6],[ex+34,ey],[ex+32,ey+6]],cyan,1,true,true)
      }
      if(cell.j===-1){
        const [nx,ny]=xy(cell.north)
        c.save();c.setLineDash([4,4]);line([[nx,ny],[nx,ny-17]],cyan,2.5);c.restore()
        line([[nx,ny-23],[nx-5,ny-14],[nx,ny-16],[nx+5,ny-14]],cyan,1,true,true)
      }
      if(cell.j===1){
        const [sx,sy]=xy(cell.south)
        c.save();c.setLineDash([4,4]);line([[sx,sy],[sx,sy+24]],cyan,2.5);c.restore()
        line([[sx,sy+30],[sx-5,sy+21],[sx,sy+23],[sx+5,sy+21]],cyan,1,true,true)
      }
    }
  }
  if(route.length){
    const pts=[q,...route].map(xy)
    line(pts,ink,full?9.5:7.5)
    line(pts,'#36f5ff',full?5:4.2)
    const [tx,ty]=pts.at(-1)
    if(!full&&Math.hypot(tx-x,ty-y)>r-10){
      const ang=Math.atan2(ty-y,tx-x)
      const ex=x+Math.cos(ang)*(r-8),ey=y+Math.sin(ang)*(r-8)
      circle(ex,ey,7.5,ink);circle(ex,ey,4.8,lime)
    }else{
      circle(tx,ty,full?10:7.5,ink);circle(tx,ty,full?6.5:4.8,lime)
      circle(tx,ty,full?13.5:10.5,'#d2fa4077',2)
    }
  }
  for(let it of pickups){
    if(it.hidden&&!save.lit[it.district]||save.stars[it.id])continue
    if(!full&&(Math.abs(it.x-center.x)>310||Math.abs(it.z-center.z)>310))continue
    const [ux,uy]=xy(it)
    if(it.kind==='star'){
      if(!full)circle(ux,uy,4.4,'#0c182baa')
      star(ux,uy,full?3.0:4.2,gold)
    }else if(!full&&!(it.until>clock)){
      circle(ux,uy,4.0,'#0c182b99')
      brick(ux,uy,3.3)
    }
  }
  if(!full){
    for(let l of landmarks){
      if(Math.abs(l.x-center.x)>300||Math.abs(l.z-center.z)>300)continue
      const [u,v]=xy(l)
      circle(u,v,3.4,ink);circle(u,v,1.9,white)
    }
  }
  if(full){
    // 24 named track start/circuit markers distributed across island & endless coast
    for(const tr of tracks){
      const [tu,tv]=xy(trackPin(tr))
      line([[tu,tv-6.5],[tu+6.5,tv],[tu,tv+6.5],[tu-6.5,tv]],ink,2.5,true)
      line([[tu,tv-5],[tu+5,tv],[tu,tv+5],[tu-5,tv]],'#ff5d5a',1,true,true)
    }
    for(let l of landmarks){
      const [u,v]=xy(l)
      circle(u,v,4.6,ink);circle(u,v,2.6,white)
      if(l===hoverPin)circle(u,v,9,gold,2.5)
    }
    for(const d of districts){
      const [u,w0]=xy(d.center),i=districts.indexOf(d),v=w0+(i===0?0:20)
      const w=multiFrontier?126:146
      box(u-w/2,v-13,w,26,ink,5)
      circle(u-w/2+11,v,4.4,save.lit[i]?lime:'#8091a8')
      label(d.name,u+6,v+1,multiFrontier?13:15,save.lit[i]?white:muted,900,'center',false,w-26)
    }
    // Frontier outpost markers showing streaming procedural cells
    for(const cell of fringe.values()){
      const [ox,oy]=xy(cell.mid)
      line([[ox,oy-6],[ox+6,oy],[ox,oy+6],[ox-6,oy]],ink,3,true)
      line([[ox,oy-5],[ox+5,oy],[ox,oy+5],[ox-5,oy]],cyan,1,true,true)
      if(cell.j===0||cell.i===1&&cell.j===-1){
        box(ox-46,oy-24,92,18,'#0a172ce6',4)
        label('OUTPOST '+cell.i+'/'+cell.j,ox,oy-14.5,10,cyan,900,'center')
      }
    }
    if(fringe.size>1){
      const [fx,fy]=xy(point(990,-695))
      box(fx-168,fy-30,336,60,'#0a172cf5',8)
      box(fx-168,fy-30,336,4,cyan,3)
      label('ENDLESS COAST  →',fx,fy-8,22,cyan,900,'center',true)
      label('FRONTIER CHUNKS STREAM IN  •  24 TRACKS',fx,fy+16,11.5,white,800,'center')
    }else{
      const [ex,ey]=xy(point(840,-265))
      box(ex-64,ey-13,128,26,'#0c192ee8',5)
      label('ENDLESS COAST →',ex,ey+1,11,cyan,900,'center')
    }
  }
  if(full&&hoverPin){
    const [u,v]=xy(hoverPin)
    box(u-79,v-52,158,31,gold,5);label(hoverPin.name,u,v-36,16,ink,900,'center',false,146)
  }
  if(!full&&active&&active.race){
    for(const rv of rivals){
      const [rx,ry]=xy(rv.state)
      circle(rx,ry,5.2,ink);circle(rx,ry,3.4,pink)
    }
  }
  if(carPark){
    const [cx0,cy0]=xy(p)
    circle(cx0,cy0,6.5,ink);circle(cx0,cy0,4.5,pink)
  }
  c.translate(...xy(q));c.rotate(-q.yaw)
  const arrow=full?[[0,-12],[9,9],[0,5],[-9,9]]:[[0,-11],[8,8],[0,4.5],[-8,8]]
  line(arrow,ink,4,true);line(arrow,lime,1,true,true)
  c.restore()
  if(!full){
    box(x+r-24,y-r+6,20,17,'#0b1629dd',8)
    label('N',x+r-14,y-r+15,10.5,white,900,'center')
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
  label('◆  '+tracks.length+' TRACKS   •   '+races.length+' RACES',x,y+14,16,'#ff776b')
  label('●  '+landmarks.length+' LANDMARKS   •   '+fleet.length+' CARS',x,y+44,16,white)
  label('▲  '+islandCount(save.built)+' / '+sites.length+' CROSSINGS OPEN',x,y+74,16,'#ff9c55')
  label('★  '+islandCount(save.stars)+' / '+starTotal()+' STARS',x,y+104,16,gold)
  // Compact 16-car garage preview card inside map sidebar
  box(x,y+126,322,68,'#15243b',6)
  label('GARAGE  ·  '+fleet.length+' CARS / 7 CHASSIS',x+12,y+144,12,cyan,900)
  fleet.forEach((f,i)=>{
    const cx0=x+18+(i%8)*38,cy0=y+164+Math.floor(i/8)*19
    circle(cx0,cy0,6.5,'#'+f.color.toString(16).padStart(6,'0'))
    circle(cx0,cy0,2.8,'#'+f.trim.toString(16).padStart(6,'0'))
  })
  label(hoverPin?hoverPin.name:'Hover pin • Drag/scroll • Click GPS',x,y+214,14,muted,600)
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