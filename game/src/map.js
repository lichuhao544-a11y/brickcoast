// Both maps draw the navigable geometry and actual persisted discoveries.
let chart,hoverPin
addEventListener('pointermove',e=>{
  if(menu!=='map'||!chart)return
  const m=screenPoint(e),p=point(chart.center.x+(m.x-chart.x)/chart.scale,chart.center.z+(m.y-chart.y)/chart.scale)
  const pin=closest(p,landmarks)
  hoverPin=dist(pin,p)<21?pin:null
})
function relief(xy){
  for(const b of solids){
    const [u,v]=xy(b)
    if(b.w<2){
      circle(u,v,3.6,'#3374589c')
      circle(u-1,v-1.7,2.8,'#bade76a8')
    }else{
      box(u-b.w*.52,v-b.d*.44,b.w*1.08,b.d*.99,'#38515698',1)
      box(u-b.w*.52,v-b.d*.53-1,b.w*1.02,b.d*.94,'#f6dda7c0',1)
    }
  }
  for(let j=0;j<11;j++){
    let [a,b]=xy(point(-266+j*53,-526+Math.sin(j*1.75)*30))
    line([[a-22,b+14],[a,b-21],[a+22,b+14]],'#7499b8',1,true,true)
    line([[a-10,b-4],[a,b-21],[a+10,b-4],[a+2,b-9],[a-3,b-4]],white,1,true,true)
  }
}
function cartography(x,y,r,full){
  const q=actor(),center=full&&!nearWorld()?point(0,0):q,scale=full?r/696:r/152
  const xy=o=>[x+(o.x-center.x)*scale,y+(o.z-center.z)*scale]
  if(full)chart={x,y,scale,center}
  c.save()
  if(full){c.beginPath();c.rect(x-r,y-r,2*r,2*r);c.clip()}
  if(!full){
    circle(x,y,r+3,ink);circle(x,y,r+1,white,1.5)
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
  }
  box(x-r,y-r,2*r,2*r,full?'#146585':'#14253fed')
  let outline=[[440,620],[620,440],[620,-440],[440,-620],[-440,-620],[-620,-440],[-620,440],[-440,620]].map(([a,b])=>xy(point(a,b)))
  if(full){
    line(outline,'#237b94',40,true)
    line(outline,'#48a8aa',21,true)
  }
  line(outline,full?'#77b680':'#355263',1,true,true)
  if(full){
    line(outline,'#f5e5ae',7,true)
    for(let i=0;i<districts.length;i++){
      const d=districts[i]
      const [u,v]=xy(d.center)
      circle(u,v,91,d.color+'7b')
      circle(u,v,85,d.color+'60')
    }
    relief(xy)
    c.globalAlpha=.16
    for(let i=-6;i<=6;i++){
      line([[x+i*r/6,y-r],[x+i*r/6,y+r]],white,1)
      line([[x-r,y+i*r/6],[x+r,y+i*r/6]],white,1)
    }
    c.globalAlpha=1
  }
  for(let cell of fringe.values()){
    const [u,v]=xy(cell)
    box(u-160*scale,v-160*scale,320*scale,320*scale,'#417b68')
  }
  for(const b of holes){
    const [u,v]=xy(b)
    box(u-b.w*scale,v-b.d*scale,b.w*scale*2,b.d*scale*2,full?'#166784':'#14253f')
  }
  c.lineCap='round';c.lineJoin='round'
  for(let pass of [0,1])for(const e of edges){
    if(e.key&&!passable(e))continue
    line([xy(e.a),xy(e.b)],pass?e.key?lime:e.type==='dirt'?'#dfa561':full?'#fff9db':'#b6c8ce':ink,pass?full?4:5:full?7:8)
  }
  for(let e of [...sites,...frontierSites()])if(!passable(e)&&visible(e)){
    c.setLineDash([4,6]);line([xy(e.a),xy(e.b)],'#ff8038',4);c.setLineDash([])
    for(let n of [e.a,e.b])brick(...xy(n),full?7:6)
  }
  if(route.length){
    const pts=[q,...route].map(xy)
    line(pts,ink,full?11:7);line(pts,cyan,full?6:4)
    circle(...pts.at(-1),10,ink);circle(...pts.at(-1),7,lime)
  }
  for(let it of pickups){
    if(it.hidden&&!save.lit[it.district]||save.stars[it.id])continue
    if(it.kind==='star')star(...xy(it),full?3:6,gold)
    else if(!full&&!(it.until>clock))brick(...xy(it),4)
  }
  if(full){
    for(let l of landmarks){
      const [u,v]=xy(l)
      circle(u,v,6,ink);circle(u,v,3.5,white)
      if(l===hoverPin)circle(u,v,10,gold,3)
    }
    for(const d of districts){
      const [u,w0]=xy(d.center),i=districts.indexOf(d),v=w0+(i===0?0:24)
      const w=152
      box(u-w/2,v-15,w,30,ink,5)
      circle(u-w/2+12,v,5,save.lit[i]?lime:d.color)
      label(d.name,u+6,v+1,16,white,900,'center',false,w-31)
    }
  }
  if(full&&hoverPin){
    const [u,v]=xy(hoverPin)
    box(u-79,v-52,158,31,gold,5);label(hoverPin.name,u,v-36,16,ink,900,'center',false,146)
  }
  if(carPark)circle(...xy(p),5,pink)
  c.translate(...xy(q));c.rotate(-q.yaw)
  const arrow=[[0,-13],[10,10],[0,6],[-10,10]]
  line(arrow,ink,5,true);line(arrow,lime,1,true,true)
  c.restore()
  if(!full)label('N',x,y-r+15,13,white,800,'center')
}
function worldMap(){
  box(0,0,W,H,ink)
  const r=Math.min((W-396)/2,(H-88)/2)
  const cx=(W-390)/2,cy=H/2
  box(0,0,W-390,H,'#146585')
  cartography(cx,cy,r,true)
  label('N ↑',42,40,19)
  label(nearWorld()?'F    HOME PORT':'EAST  →  ENDLESS COAST',W-424,40,15,cyan,800,'right')
  label(nearWorld()?'OUTPOST   /   '+chunkAt(actor()).join('  ·  '):'BRICKCOAST     /     ISLAND ATLAS',34,H-26,14,white)
  const x=W-360
  label('ROUTE MAP',x,56,40,white,900,'left',true)
  label(islandCount(save.lit)+' / '+districts.length+'  DISTRICTS LIT',x,104,18,lime)
  districts.forEach((d,i)=>{
    let y=146+i*48
    box(x,y-15,322,38,'#20324a',4)
    box(x,y-15,6,38,d.color)
    label(d.name,x+18,y+4,17)
    label(save.lit[i]?'LIT':'DARK',x+305,y+4,13,save.lit[i]?lime:muted,900,'right')
    clicks.push({x,y:y-15,w:322,h:38,action:()=>setDestination(d.home)})
  })
  const y=Math.max(278,149+districts.length*48)
  label('●  '+landmarks.length+' LANDMARKS',x,y+18,17)
  label('◆  '+islandCount(save.built)+' / '+sites.length+' CROSSINGS OPEN',x,y+53,17,'#ff9c55')
  label('★  '+islandCount(save.stars)+' / '+starTotal()+' STARS',x,y+88,17,gold)
  label('GPS   /   '+(route.length?'ROUTE ACTIVE':'CHOOSE A ROAD'),x,y+132,16,cyan)
  label(hoverPin?hoverPin.name:'Hover a pin • click to set GPS',x,y+161,16,muted,600)
  button(x,H-76,317,46,'M    RETURN TO COAST',()=>menu='')
}
function setDestination(n){
  if(active)return tell('Finish the event or press X to cancel')
  queued=null;focus=n;menu='';navigate()
}
function mapClick(x,y){
  if(x>W-390)return
  const v=point(chart.center.x+(x-chart.x)/chart.scale,chart.center.z+(y-chart.y)/chart.scale)
  setDestination(closest(v,nodes))
}