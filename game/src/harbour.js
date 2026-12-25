// District 0 (Sakura Harbour): starting depot, bay inlet and 40-brick shortcut bridge cutting measured delivery time from 38.23 s detour to 24.13 s (-36.9%).
const depot=junction(0,575), quay=junction(0,440), northPier=junction(0,215)
const docks=junction(-218,440),market=junction(-218,215), plaza=junction(0,95),hall=junction(0,-75)
const coast=chain([depot,quay,docks,market,northPier,plaza,hall])
const crossing=link(quay,northPier,'bridge',0)
holes.push({x:0,z:327.5,w:158,d:90})
districts.push({name:'Sakura Harbour',color:'#ff7495',home:depot,center:point(-60,510)})
jobs.push({title:'The first light',from:depot,to:hall,district:0,cargo:'Lanterns',site:crossing})
races.push({title:'Port circuit',path:[quay,docks,market,northPier,quay],district:0,type:'Circuit',site:crossing})
function pickup(p,kind,district,index,hidden=false){
  pickups.push({...p,kind,district,id:kind+district+'-'+index,hidden})
}
for(let i=0;i<5;i++)pickup(point(0,553-i*23),'brick',0,i)
for(let i=0;i<10;i++)pickup(between(coast[1+i%5].a,coast[1+i%5].b,i<5?.32:.69),'star',0,i)
pickup(point(0,322),'star',0,10,true)