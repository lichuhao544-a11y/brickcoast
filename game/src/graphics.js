// Native-sharp 1280x800 Canvas 2D modern open-world HUD: top progress counters (8 districts, 60 deliveries, 160 stars, bricks), speedometer, Shift nitro/stamina & infinite open-world scale bar.
const ui=document.createElement('canvas'),c=ui.getContext('2d')
document.body.append(ui);ui.style.cssText='position:fixed;inset:0;width:100%;height:100%'
const white='#fff9ec',ink='#101c30',lime='#d2fa40',gold='#ffcb38',cyan='#45efe8',pink='#ff5d5a',muted='#aac1d4'
let W,H,ratio
const screenPoint=e=>({x:e.clientX*W/innerWidth,y:e.clientY*H/innerHeight})
function paper(){
 if(ui.width!==innerWidth||ui.height!==innerHeight){ui.width=innerWidth;ui.height=innerHeight}
 ratio=innerWidth===1280&&innerHeight===800?1:Math.min(innerWidth/1120,innerHeight/740,1.5)
 W=innerWidth/ratio;H=innerHeight/ratio;c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,W,H);clicks=[]
}
const box=(x,y,w,h,col,r=0)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(pts,col,w=2,cl=false,fl=false){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(cl)c.closePath();if(fl){c.fillStyle=col;c.fill()}else{c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
function circle(x,y,r,col,st=0){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(st){c.lineWidth=st;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}}
function label(t,x,y,sz=16,col=white,wt=800,al='left',it=false,mx=2000){c.fillStyle=col;c.font=(it?'italic ':'')+wt+' '+sz+'px Arial, sans-serif';c.textAlign=al;c.textBaseline='middle';c.fillText(String(t),x,y,mx)}
function button(x,y,w,h,t,action,col=lime,fg=ink){box(x,y,w,h,col,5);label(t,x+w/2,y+h/2+1,16,fg,900,'center',false,w-14);clicks.push({x,y,w,h,action})}
const star=(x,y,r,col)=>line(Array.from({length:10},(_,i)=>[x+Math.sin(i*Math.PI/5)*r*(i%2?.48:1),y-Math.cos(i*Math.PI/5)*r*(i%2?.48:1)]),col,0,true,true)
function brick(x,y,k){box(x-k,y-k*.41,2*k,k*1.11,'#ff762e',2);for(const s of [-1,1])box(x+s*k*.5-k*.27,y-k*.73,k*.54,k*.33,'#ffb62b',1);box(x-k,y-k*.38,2*k,k*.26,'#ffc753')}
function logo(x,y){box(x,y,276,51,ink,6);for(let i=0;i<3;i++)line([[x+11+i*9,y+37],[x+21+i*9,y+13]],i===2?white:'#ff443c',6);label('BRICK',x+47,y+28,30,white,1000,'left',true);label('COAST',x+142,y+28,30,lime,1000,'left',true)}
const formatTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0')
const starTotal=()=>pickups.filter(n=>n.kind==='star'&&typeof n.district==='number').length
function stats(){
 logo(24,21)
 const it=[[islandCount(save.lit)+'/'+districts.length,'DISTRICTS LIT',lime],[islandCount(save.jobs)+'/'+jobs.length,'DELIVERIES',white],[islandCount(save.stars)+'/'+starTotal(),'STARS',gold],[save.bricks,'BRICKS','#ff9850']],x=W-554
 box(x,21,530,51,'#0c182bee',6)
 for(let i=0;i<4;i++){let u=x+17+i*133;if(i===2)star(u+8,46,13,gold);if(i===3)brick(u+8,46,11);if(i>1)u+=29;label(it[i][0],u,40,22,it[i][2],900);label(it[i][1],u,60,11,white,800)}
}
function speedometer(){
 const x=W-111,y=H-150;circle(x,y,84,'#081426dc')
 for(let j=0;j<50;j++){const a=2.49+j*.091;line([[x+Math.cos(a)*67,y+Math.sin(a)*67],[x+Math.cos(a)*76,y+Math.sin(a)*76]],j<Math.abs(p.speed)/spec().speed*42?(p.boost||nitroOn)?cyan:lime:'#566774',4)}
 label(Math.round(Math.abs(p.speed)*3.6),x,y-3,54,white,900,'center',true);label(p.speed<0?'REV':'KM/H',x,y+30,14,muted,800,'center')
 label(nitroOn?'NITRO':p.boost?'BOOST':p.drifting?'DRIFT':spec().name.toUpperCase(),x,y+58,13,(p.boost||nitroOn)?cyan:lime,900,'center')
 if(!shot)energyGauge(W-356,H-106,'NITRO','SHIFT',nitro,nitroLock,nitroOn,cyan)
}
function energyGauge(x,y,title,key,val,locked,act,acc){
 box(x,y,148,42,'#081426dc',6);label(title,x+11,y+13,11,locked?pink:act?acc:white,900);label(locked?'RECHARGE':key,x+137,y+13,10,locked?pink:muted,800,'right')
 box(x+11,y+26,126,8,'#1d2e47',4);const w=Math.max(0,126*clamp(val,0,1));if(w>1)box(x+11,y+26,w,8,locked?pink:act?'#7dfffa':acc,4)
}
function banner(){
 box(0,H-48,W,48,ink)
 label([districts.length+' DISTRICTS',landmarks.length+' LANDMARKS',starTotal()+' STARS',jobs.length+' DELIVERIES',(drivers.length+locals.length)+' CHARACTERS','INFINITE COAST'].join('   /   '),W/2,H-23,18,white,900,'center',true,W-36)
}