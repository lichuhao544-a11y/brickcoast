// Look-ahead circular minimap & pan/zoom atlas showing 8 districts (6 core + Onsen Ridge + Dune Oasis), 72 landmarks, 24 quests, 66 characters & 6-biome streaming east coast.
let chart,hoverPin,mapZoom=1,mapPanX=0,mapPanZ=0,mapDrag=null
function resetMapView(){mapZoom=1;mapPanX=0;mapPanZ=0;mapDrag=null}
const screenToWorld=m=>point(chart.center.x+(m.x-chart.x)/chart.scale,chart.center.z+(m.y-chart.y)/chart.scale)
addEventListener('pointermove',e=>{
 if(menu!=='map'||!chart)return
 const m=screenPoint(e)
 if(mapDrag){
  const dx=m.x-mapDrag.x,dy=m.y-mapDrag.y
  if(Math.hypot(dx,dy)>5)mapDrag.moved=true
  if(mapDrag.moved){mapPanX=clamp(mapDrag.panX-dx/chart.scale,-1200,1600);mapPanZ=clamp(mapDrag.panZ-dy/chart.scale,-1100,1000)}
  return
 }
 if(m.x>W-382)return void(hoverPin=null)
 const wp=screenToWorld(m),pin=closest(wp,[...locals,...visitors,...landmarks])
 hoverPin=dist(pin,wp)<28/mapZoom?pin:null
})
addEventListener('wheel',e=>{
 if(menu!=='map'||!chart)return
 const m=screenPoint(e);if(m.x>W-382)return
 e.preventDefault()
 const b=screenToWorld(m);mapZoom=clamp(mapZoom*(e.deltaY<0?1.18:1/1.18),.6,3.4)
 const ns=chart.baseScale*mapZoom
 mapPanX=clamp(b.x-(m.x-chart.x)/ns-chart.baseCenter.x,-1200,1600)
 mapPanZ=clamp(b.z-(m.y-chart.y)/ns-chart.baseCenter.z,-1100,1000)
},{passive:false})
function relief(xy,scale){
 for(const b of solids){
  const [u,v]=xy(b)
  if(b.w<2){circle(u,v,Math.max(1.8,6.08*scale),'#3374589c');circle(u-.7,v-1.2,Math.max(1.4,4.56*scale),'#bade76a8')}
  else{const bw=Math.max(2.2,b.w*2*scale),bd=Math.max(2.2,b.d*2*scale);box(u-bw*.52,v-bd*.44,bw*1.06,bd*.98,'#38515698',1);box(u-bw*.52,v-bd*.53-1,bw,bd*.92,'#f6dda7c8',1)}
 }
 for(let j=0;j<11;j++){
  const [a,b]=xy(point(-266+j*53,-526+Math.sin(j*1.75)*30)),mk=clamp(scale*1.85,.6,1.8)
  line([[a-22*mk,b+14*mk],[a,b-21*mk],[a+22*mk,b+14*mk]],'#7499b8',1,true,true)
  line([[a-10*mk,b-4*mk],[a,b-21*mk],[a+10*mk,b-4*mk],[a+2*mk,b-9*mk],[a-3*mk,b-4*mk]],white,1,true,true)
 }
}
function cartography(x,y,r,full,viewW,viewH){
 const q=actor(),mf=full&&!nearWorld()&&fringe.size>1,wf=mf&&fringe.size>=7
 const bc=wf?point(365,-185):mf?point(180,-125):full&&!nearWorld()?point(-95,-115):point(q.x-Math.sin(q.yaw||0)*72,q.z-Math.cos(q.yaw||0)*72)
 const bs=wf?Math.min(viewW/2960,viewH/1840):mf?Math.min(viewW/2520,viewH/1720):full?r/960:r/285
 const sc=full?bs*mapZoom:bs,ctr=full?point(bc.x+mapPanX,bc.z+mapPanZ):bc,xy=o=>[x+(o.x-ctr.x)*sc,y+(o.z-ctr.z)*sc]
 if(full)chart={x,y,scale:sc,baseScale:bs,center:ctr,baseCenter:bc}
 const cw=full?viewW:2*r,ch=full?viewH:2*r,left=full?x-viewW/2:x-r,top=full?y-viewH/2:y-r
 c.save()
 if(full){c.beginPath();c.rect(left,top,cw,ch);c.clip()}
 else{circle(x,y,r+3.5,'#0b1629');circle(x,y,r+1.2,'#d9ebff',1.8);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()}
 box(left,top,cw,ch,full?'#115c7d':'#0e3b5c')
 const outline=[[440,620],[620,440],[620,-440],[440,-620],[-440,-620],[-620,-440],[-620,440],[-440,620]].map(([a,b])=>xy(point(a,b)))
 const zm=Math.max(.75,full?mapZoom:1)
 line(outline,full?'#1e7894':'#1c6885',(full?34:24)*zm,true);line(outline,full?'#43a7aa':'#3da5a6',(full?18:12)*zm,true)
 line(outline,full?'#78b882':'#579668',1,true,true);line(outline,'#f4e3a8',full?4.8:4,true)
 for(const o of outIsles){
  const [ox,oy]=xy(o),ow=o.w*2*sc,od=o.d*2*sc
  box(ox-ow/2-9,oy-od/2-9,ow+18,od+18,'#2c8c9c99',12);box(ox-ow/2-4,oy-od/2-4,ow+8,od+8,'#f4e3a8cc',9)
  box(ox-ow/2,oy-od/2,ow,od,o.theme===6?'#c9e4f5':'#ebc373',7)
 }
 districts.forEach((d,i)=>{
  const [u,v]=xy(d.center),rad=(full?142:168)*sc
  if(save.lit[i]){circle(u,v,rad,d.color+(full?'60':'66'));circle(u,v,rad*.78,d.color+(full?'40':'44'));if(!full)circle(u,v,rad,d.color+'dd',1.4)}
  else{circle(u,v,rad,'#5e6d8058');c.save();c.setLineDash([4,4]);circle(u,v,rad,'#8fa0b599',1.3);c.restore()}
 })
 const bf=['#64ae74','#468e5c','#df9cb8','#b4d7eb','#e5be6a','#6b6778']
 for(const cell of fringe.values()){
  const [u,v]=xy(cell),sz=320*sc
  box(u-sz/2-4,v-sz/2-4,sz+8,sz+8,'#3ca3a499',5);box(u-sz/2,v-sz/2,sz,sz,full?bf[cell.style%6]:'#4c8a66',2)
  c.save();c.strokeStyle='#d6f2e855';c.lineWidth=1;c.setLineDash([4,4]);c.strokeRect(u-sz/2,v-sz/2,sz,sz);c.restore()
 }
 for(const b of holes){
  const [u,v]=xy(b),hw=b.w*sc,hd=b.d*sc
  box(u-hw-3,v-hd-3,hw*2+6,hd*2+6,'#f0dfa4cc',2);box(u-hw-1.5,v-hd-1.5,hw*2+3,hd*2+3,'#3aa2a6',1.5);box(u-hw,v-hd,hw*2,hd*2,full?'#135f7e':'#12476b',1)
 }
 if(full){
  relief(xy,sc);c.globalAlpha=.12;const step=160*sc
  for(let gx=((x-left)%step)-step;gx<cw+step;gx+=step)line([[left+gx,top],[left+gx,top+ch]],white,1)
  for(let gy=((y-top)%step)-step;gy<ch+step;gy+=step)line([[left,top+gy],[left+cw,top+gy]],white,1)
  c.globalAlpha=1
 }else for(const b of solids){
  if(Math.abs(b.x-ctr.x)>340||Math.abs(b.z-ctr.z)>340)continue
  const [u,v]=xy(b)
  if(b.w<2)circle(u,v,2.1,'#376c4a')
  else{const bw=Math.max(2.6,b.w*2*sc),bd=Math.max(2.6,b.d*2*sc);box(u-bw/2,v-bd/2,bw,bd,'#edd9aa',1)}
 }
 c.lineCap='round';c.lineJoin='round'
 for(const pass of [0,1])for(const e of edges){
  if(e.key&&!passable(e))continue
  const w=pass?(full?Math.max(2.2,3.1*Math.sqrt(mapZoom)):3.6):(full?Math.max(4.4,5.4*Math.sqrt(mapZoom)):6)
  line([xy(e.a),xy(e.b)],pass?e.key?lime:e.type==='dirt'?'#dfa561':full?'#fff9db':'#e5f0ee':ink,w)
 }
 for(const e of [...sites,...frontierSites()])if(!passable(e)&&visible(e)){
  c.setLineDash([4,4]);line([xy(e.a),xy(e.b)],'#ff8a34',full?3.2:3.4);c.setLineDash([])
  brick(...xy(e.a),full?4.5:4.6);brick(...xy(e.b),full?4.5:4.6)
 }
 if(full&&fringe.size>1){
  const maxI=Math.max(...[...fringe.values()].map(v=>v.i))
  const ray=(pt,dx,dy,lw)=>{c.save();c.setLineDash([5,4]);line([pt,[pt[0]+dx,pt[1]+dy]],cyan,lw);c.restore();const ex=pt[0]+dx,ey=pt[1]+dy,s=Math.sign(dx||dy),h=dx?[[ex+7*s,ey],[ex-4*s,ey-6],[ex-1*s,ey],[ex-4*s,ey+6]]:[[ex,ey+6*s],[ex-5,ey-3*s],[ex,ey-1*s],[ex+5,ey-3*s]];line(h,cyan,1,true,true)}
  for(const cell of fringe.values()){
   if(cell.i===maxI){const ep=xy(cell.east);ray(ep,36,0,3);if(cell.j===0)label('∞',ep[0]+20,ep[1]-15,19,cyan,900,'center')}
   if(cell.j===-1)ray(xy(cell.north),0,-17,2.4)
   if(cell.j===1)ray(xy(cell.south),0,22,2.4)
  }
 }
 if(route.length){
  const pts=[q,...route].map(xy),[tx,ty]=pts.at(-1)
  line(pts,ink,full?8.5:7.5);line(pts,'#36f5ff',full?4.5:4.2)
  if(!full&&Math.hypot(tx-x,ty-y)>r-10){const a=Math.atan2(ty-y,tx-x),ex=x+Math.cos(a)*(r-8),ey=y+Math.sin(a)*(r-8);circle(ex,ey,7.5,ink);circle(ex,ey,4.8,lime)}
  else{circle(tx,ty,full?9:7.5,ink);circle(tx,ty,full?6:4.8,lime);circle(tx,ty,full?12.5:10.5,'#d2fa4077',2)}
 }
 for(const it of pickups){
  if(it.hidden&&!save.lit[it.district]||save.stars[it.id])continue
  if(!full&&(Math.abs(it.x-ctr.x)>310||Math.abs(it.z-ctr.z)>310))continue
  const [ux,uy]=xy(it)
  if(it.kind==='star'){if(!full)circle(ux,uy,4.4,'#0c182baa');star(ux,uy,full?2.8:4.2,gold)}
  else if(!full&&!(it.until>clock)){circle(ux,uy,4,'#0c182b99');brick(ux,uy,3.3)}
 }
 if(!full)for(const l of landmarks){if(Math.abs(l.x-ctr.x)<=300&&Math.abs(l.z-ctr.z)<=300){const [u,v]=xy(l);circle(u,v,3.4,ink);circle(u,v,1.9,white)}}
 else{
  const dia=(u,v,s,col,w)=>{line([[u,v-s-1],[u+s+1,v],[u,v+s+1],[u-s-1,v]],ink,w,true);line([[u,v-s],[u+s,v],[u,v+s],[u-s,v]],col,1,true,true)}
  for(const tr of tracks)dia(...xy(trackPin(tr)),3.6,'#ff6a5e',2)
  if(typeof quests!=='undefined')for(const qm of quests)if(!save.quests?.[qm.id]){const [qu,qv]=xy(questNpc(qm));circle(qu-9,qv-7,5.2,ink);circle(qu-9,qv-7,3.6,gold)}
  for(const l of landmarks){const [u,v]=xy(l);circle(u,v,4,ink);circle(u,v,2.3,white);if(l===hoverPin)circle(u,v,8.5,gold,2.5)}
  for(const a of [...locals,...visitors])if(a!==visitors[me().i]){let [u,v]=xy(a),col=a.tag?pink:cyan;if(a.tag)u+=10;circle(u,v,5.4,ink);circle(u,v-1.6,2,col);box(u-3,v+.8,6,2.4,col,1.5)}
  districts.forEach((d,i)=>{const [u,w0]=xy(d.center),v=w0+(i===0?0:i>=6?-16:18),w=wf?114:128;box(u-w/2,v-12,w,24,ink,5);circle(u-w/2+10,v,4,save.lit[i]?lime:'#8091a8');label(d.name,u+5,v+1,wf?11.5:13,save.lit[i]?white:muted,900,'center',false,w-22)})
  for(const cell of fringe.values()){
   const [ox,oy]=xy(cell.mid);dia(ox,oy,4.5,cyan,2.8)
   if(cell.j===0||cell.i===1&&cell.j===-1){box(ox-42,oy-22,84,17,'#0a172ce6',4);label('OUTPOST '+cell.i+'/'+cell.j,ox,oy-13,9.5,cyan,900,'center')}
  }
  if(fringe.size>1){const [fx,fy]=xy(point(1120,-710));box(fx-176,fy-30,352,60,'#0a172cf5',8);box(fx-176,fy-30,352,4,cyan,3);label('ENDLESS COAST  →  ∞',fx,fy-8,22,cyan,900,'center',true);label('6 STREAMING BIOMES • INFINITE ROADS CONNECT',fx,fy+16,10.2,white,800,'center',false,336)}
  else{const [ex,ey]=xy(point(840,-265));box(ex-64,ey-13,128,26,'#0c192ee8',5);label('ENDLESS COAST →',ex,ey+1,11,cyan,900,'center')}
  if(hoverPin){const [u,v]=xy(hoverPin);box(u-79,v-52,158,31,gold,5);label(hoverPin.name,u,v-36,16,ink,900,'center',false,146)}
 }
 if(!full&&active?.race)for(const rv of rivals){const [rx,ry]=xy(rv.state);circle(rx,ry,5.2,ink);circle(rx,ry,3.4,pink)}
 if(carPark){const [cx0,cy0]=xy(p);circle(cx0,cy0,6.5,ink);circle(cx0,cy0,4.5,pink)}
 c.translate(...xy(q));c.rotate(-q.yaw);const ar=[[0,-11],[8,8],[0,4.5],[-8,8]];line(ar,ink,4,true);line(ar,lime,1,true,true);c.restore()
 if(!full){box(x+r-24,y-r+6,20,17,'#0b1629dd',8);label('N',x+r-14,y-r+15,10.5,white,900,'center')}
}
function worldMap(){
 box(0,0,W,H,ink);const mw=W-382;box(0,0,mw,H,'#115c7d');cartography(mw/2,H/2,Math.min(mw/2-20,H/2-24),true,mw,H)
 box(20,20,50,30,'#0c182bcc',6);label('N ↑',45,35,15,white,900,'center')
 label(nearWorld()?'F    HOME PORT':'2 OFFSHORE ISLES  +  EAST ENDLESS COAST',mw-20,35,13,cyan,900,'right')
 label(nearWorld()?'OUTPOST   /   '+chunkAt(actor()).join('  ·  '):'BRICKCOAST   /   8-DISTRICT ARCHIPELAGO ATLAS',24,H-22,12.5,white,800)
 label('Drag pan • Scroll zoom ('+Math.round(mapZoom*100)+'%)',mw-20,H-22,12.5,'#d7eef7',800,'right')
 const x=W-356;label('ROUTE MAP',x,44,34,white,900,'left',true);label(islandCount(save.lit)+' / '+districts.length+'  DISTRICTS LIT',x,80,16,lime)
 districts.forEach((d,i)=>{
  const y=114+i*38;box(x,y-14,324,31,save.lit[i]?'#203550':'#182538',4);box(x,y-14,6,31,save.lit[i]?d.color:'#65758a')
  label(d.name,x+16,y+2,15.5,save.lit[i]?white:muted);label(save.lit[i]?'LIT':'DARK',x+310,y+2,12,save.lit[i]?lime:'#7a8ea6',900,'right')
  clicks.push({x,y:y-14,w:324,h:31,action:()=>setDestination(d.home)})
 })
 const y=130+districts.length*38
 label('●  '+landmarks.length+' LANDMARKS   •   '+jobs.length+' DELIVERIES',x,y,14.5,white)
 label('▲  '+islandCount(save.built)+' / '+sites.length+' CROSSINGS   •   ★ '+islandCount(save.stars)+'/'+starTotal(),x,y+30,14.5,'#ff9c55')
 label('◆  '+tracks.length+' TRACKS  •  '+races.length+' RACES  •  '+fleet.length+' CARS',x,y+60,14,'#ff776b')
 label('●  '+quests.length+' QUESTS  •  '+locals.length+' LOCALS  •  '+drivers.length+' DRIVERS',x,y+90,14,gold)
 label('∞  INFINITE COAST  /  6 STREAMING BIOMES',x,y+120,14,cyan,900)
 if(mapZoom!==1||mapPanX!==0||mapPanZ!==0)button(x,H-114,324,32,'RESET MAP VIEW',resetMapView,'#263c57',white)
 button(x,H-72,324,44,'M    RETURN TO COAST',()=>menu='')
}
function setDestination(n){if(active)return tell('Finish the event or press X to cancel');queued=null;focus=n;menu='';navigate()}
function mapClick(x,y){if(x<=W-382&&chart)setDestination(closest(screenToWorld({x,y}),nodes))}