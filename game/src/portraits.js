// Shared brick portraits, race grid, garage selection, 3 podium figures and conversation cards.
const skins=['#f1b47e','#ad6240','#f8cc99','#70402e','#d58759','#995439']
function lookOf(a){
 const i=a.i
 return [skins[i%6],a.age===2?'#e3d7bd':['#372234','#693523','#d67539','#242135','#904035'][i%5],i%4===1||a.act==='fish']
}
function portrait(a,x,y,s,full=false){
 const [skin,hair,hat]=lookOf(a)
 c.save();c.translate(x,y);c.scale(s/20,s/20)
 const b=(u,v,w,h,col)=>box(u,v,w,h,col)
 if(!full)b(-10,-10,20,20,'#20334c')
 else{
  b(-5,3,10,8,a.coat)
  for(let i of [-5,1]){b(i,11,4,6,ink);b(i,17,4,2,a.coat)}
 }
 b(-8,2,16,7,a.coat);b(-5,-7,10,10,skin)
 b(-6,-8,12,3,hair);b(-6,-6,2,5,hair)
 b(-4,-6,3+a.i%4,2,hair)
 if(hat){b(-6,-9,12,3,a.coat);b(-6,-6,14,1,white)}
 for(let i of [-3,2])b(i,-2,1.4,2,ink)
 b(-1,1,3,.8,'#874339');b(-5,3,10,1.6,a.i?white:pink)
 if(full){b(-8,8,3,3,skin);b(5,8,3,3,skin)}
 c.restore()
}
function faceRow(a,x,y,w,sub){
 portrait(a,x+21,y,42)
 label(a.name,x+50,y-9,17,white,900,'left',false,w-51)
 label(sub,x+50,y+10,12,cyan,800,'left',false,w-51)
}
function pilotPanel(){
 const x=W-300,a=me(),n=Math.min(12,4+Math.floor(islandCount(save.stars)/10))
 box(x,24,274,160,ink,8)
 label('DRIVER   '+(a.i+1)+' / 12',x+15,44,13,lime)
 faceRow(a,x+15,83,244,a.tag)
 button(x+14,114,57,32,'Q  ‹',()=>choosePilot(-1))
 button(x+203,114,57,32,'›  E',()=>choosePilot(1))
 label(n<12?'Next at '+(n-3)*10+' stars':'All unlocked',x+137,131,13,gold,800,'center')
}
function lineup(job){
 const x=(W-380)/2-275,y=H*.5-97
 box(x,y,550,194,'#0c182bef',10)
 label('STARTING GRID',x+20,y+29,21,lime,900,'left',true)
 ;[me(),...grid(job)].forEach((a,i)=>{
  const u=x+73+i*135
  portrait(a,u,y+85,66)
  label(a.name+(i?'':' • YOU'),u,y+140,18,i?white:lime,900,'center')
  label(a.tag,u,y+165,13,muted,800,'center')
 })
}
function speech(){
 const a=neighbour()
 if(!a)return
 const hint=a===chat&&clock<chat.until
 const x=shot?52:W/2-196,y=shot?236:H-230
 box(x,y,392,98,'#0a182df5',9)
 box(x,y,6,98,cyan,3)
 faceRow(a,x+17,y+31,208,a.role.toUpperCase())
 label(hint?'GPS  •  HINT':'E  /  TALK',x+369,y+29,15,lime,900,'right')
 label(hint?a.hint:a.line,x+19,y+73,19,white,800,'left',false,354)
 line([[x+124,y+97],[x+152,y+97],[x+149,y+114]],ink,1,true,true)
}
