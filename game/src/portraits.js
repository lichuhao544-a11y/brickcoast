// Shared brick portraits, 18-driver garage selector, starting grid, podium figures & NPC speech/quest dialogue cards.
const skins=['#f1b47e','#ad6240','#f8cc99','#70402e','#d58759','#995439']
const lookOf=a=>[skins[a.i%6],a.age===2?'#e3d7bd':['#372234','#693523','#d67539','#242135','#904035'][a.i%5],a.i%4===1||a.act==='fish'||a.act==='fix']
function portrait(a,x,y,s,full=false){
 const [sk,hr,ht]=lookOf(a);c.save();c.translate(x,y);c.scale(s/20,s/20)
 if(!full)box(-10,-10,20,20,'#20334c')
 else{box(-5,3,10,8,a.coat);for(const i of [-5,1]){box(i,11,4,6,ink);box(i,17,4,2,a.coat)}}
 box(-8,2,16,7,a.coat);box(-5,-7,10,10,sk);box(-6,-8,12,3,hr);box(-6,-6,2,5,hr);box(-4,-6,3+a.i%4,2,hr)
 if(ht){box(-6,-9,12,3,a.coat);box(-6,-6,14,1,white)}
 for(const i of [-3,2])box(i,-2,1.4,2,ink)
 box(-1,1,3,.8,'#874339');box(-5,3,10,1.6,a.i?white:pink)
 if(full){box(-8,8,3,3,sk);box(5,8,3,3,sk)}
 c.restore()
}
function faceRow(a,x,y,w,sub){portrait(a,x+21,y,42);label(a.name,x+50,y-9,17,white,900,'left',false,w-51);label(sub,x+50,y+10,12,cyan,800,'left',false,w-51)}
function pilotPanel(){
 const x=W-300,a=me(),n=Math.min(drivers.length,4+Math.floor(islandCount(save.stars)/10))
 box(x,24,274,160,ink,8);label('DRIVER   '+(a.i+1)+' / '+drivers.length,x+15,44,13,lime);faceRow(a,x+15,83,244,a.tag)
 button(x+14,114,57,32,'Q  ‹',()=>choosePilot(-1));button(x+203,114,57,32,'›  E',()=>choosePilot(1))
 label(n<drivers.length?'Next at '+(n-3)*10+' stars':'All unlocked',x+137,131,13,gold,800,'center')
}
function lineup(job){
 const x=(W-380)/2-275,y=H*.5-97;box(x,y,550,194,'#0c182bef',10);label('STARTING GRID  ·  '+drivers.length+' DRIVERS',x+20,y+29,21,lime,900,'left',true)
 ;[me(),...grid(job)].forEach((a,i)=>{const u=x+73+i*135;portrait(a,u,y+85,66);label(a.name+(i?'':' • YOU'),u,y+140,18,i?white:lime,900,'center');label(a.tag,u,y+165,13,muted,800,'center')})
}
function speech(){
 const a=neighbour();if(!a)return
 const qI=typeof questForNpc==='function'?questForNpc(a):null,hint=a===chat&&clock<chat.until,x=shot?44:W/2-206,y=shot?218:H-236,bh=qI?118:98
 box(x,y,412,bh,'#0a182df5',9);box(x,y,6,bh,qI?gold:cyan,3);faceRow(a,x+17,y+31,218,a.role.toUpperCase())
 label(hint?'GPS  •  HINT':qI?'K  QUEST  ·  E  TALK':'E  /  TALK',x+392,y+29,14,qI?gold:lime,900,'right')
 label(hint?a.hint:a.line,x+19,y+72,18,white,800,'left',false,374)
 if(qI)label('QUEST: '+qI.title+'   ·   '+qI.rewardText,x+19,y+100,13,gold,900,'left',false,374)
 line([[x+124,y+bh-1],[x+152,y+bh-1],[x+149,y+bh+16]],ink,1,true,true)
}