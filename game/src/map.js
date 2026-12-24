// Both maps draw the navigable geometry and actual persisted discoveries.
let chart
function cartography(x,y,r,full){
  const q=actor(),center=full?point(0,0):q,scale=full?r/696:r/152
  const xy=o=>[x+(o.x-center.x)*scale,y+(o.z-center.z)*scale]
  if(full)chart={x,y,scale}
  c.save()
  if(!full){
    circle(x,y,r+3,ink);circle(x,y,r+1,white,1.5)
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
  }
  box(x-r,y-r,2*r,2*r,full?'#146585':'#14253fed')
  let outline=[[440,620],[620,440],[620,-440],[440,-620],[-440,-620],[-620,-440],[-620,440],[-440,620]].map(([a,b])=>xy(point(a,b)))
  line(outline,full?'#87ba71':'#355263',1,true,true)
  if(full){
    line(outline,'#f5e5ae',7,true)
    for(let i=0;i<districts.length;i++){
      const d=districts[i]
      const [u,v]=xy(d.center)
      circle(u,v,91,d.color+'7b')
      circle(u,v,85,d.color+'60')
    }
    c.globalAlpha=.21
    for(let i=-6;i<=6;i++){
      line([[x+i*r/6,y-r],[x+i*r/6,y+r]],white,1)
      line([[x-r,y+i*r/6],[x+r,y+i*r/6]],white,1)
    }
    c.globalAlpha=1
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
  for(let e of sites)if(!passable(e)&&visible(e)){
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
      circle(u,v,5,ink);circle(u,v,2.5,white)
    }
    for(const d of districts){
      const [u,v]=xy(d.center),i=districts.indexOf(d)
      const w=152
      box(u-w/2,v-15,w,30,ink,5)
      circle(u-w/2+12,v,5,save.lit[i]?lime:d.color)
      label(d.name,u+6,v+1,16,white,900,'center',false,w-31)
    }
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
  label('BRICKCOAST     /     ISLAND ATLAS',34,H-26,14,white)
  const x=W-360
  label('ROUTE MAP',x,56,40,white,900,'left',true)
  label(count(save.lit)+' / '+districts.length+'  DISTRICTS LIT',x,104,18,lime)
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
  label('◆  '+count(save.built)+' / '+sites.length+' CROSSINGS OPEN',x,y+53,17,'#ff9c55')
  label('★  '+count(save.stars)+' / '+starTotal()+' STARS',x,y+88,17,gold)
  label('GPS   /   '+(route.length?'ROUTE ACTIVE':'CHOOSE A ROAD'),x,y+132,16,cyan)
  label('Click the map or select a district',x,y+161,16,muted,600)
  button(x,H-76,317,46,'M    RETURN TO COAST',()=>menu='')
}
function setDestination(n){
  if(active)return tell('Finish the event or press X to cancel')
  focus=n;menu='';navigate()
}
function mapClick(x,y){
  if(x>W-390)return
  const v=point((x-chart.x)/chart.scale,(y-chart.y)/chart.scale)
  setDestination(closest(v,nodes))
}