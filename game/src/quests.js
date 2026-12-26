// 24 open-world quests (8 NPC errands, 8 timed landmark photo challenges, 8 NPC-funded bridge commissions) + 3-race Coast Cup championship mode.
const quests=[],lm=name=>landmarks.find(l=>l.name===name)||hall
const addQuest=(id,kind,npcIdx,title,desc,targetFn,rewardBricks,o={})=>quests.push({id,kind,npcIdx,title,desc,targetFn,rewardBricks,rewardText:'+'+rewardBricks+' BRICKS'+(o.grant?' (+'+o.grant+' START)':''),grant:o.grant||0,site:o.site||null,limit:o.limit||75})
addQuest('q0','errand',3,'Pier Star Note',"Bring Pip's fishing note to Yumi at City Hall.",()=>hall,20)
addQuest('q1','errand',7,'Lost Clock Gear',"Deliver Otto's spare brass gear to Paz's café.",()=>towns[1].a,20)
addQuest('q2','errand',12,'Maple Seed Swap',"Carry Birch's rare seeds over to Nina's orchard.",()=>towns[2].b,20)
addQuest('q3','errand',18,'Summit Rescue Rope',"Bring Luca's rope coil up to Rosa's lodge.",()=>towns[3].d,20)
addQuest('q4','errand',24,'Tide Chart Relay',"Hand Bo's tide chart to Ira by the bay.",()=>towns[4].d,20)
addQuest('q5','errand',30,'Carousel Oil Can',"Deliver Tam's grease can to Kit at the wheel.",()=>towns[5].b,20)
addQuest('q6','errand',36,'Onsen Matcha Cup',"Bring Kana's warm tea over to Suki's pavilion.",()=>towns[6].c,25)
addQuest('q7','errand',42,'Caravan Compass',"Carry Zara's compass to Nadia's desert camp.",()=>towns[7].c,25)
addQuest('q8','photo',5,'Snap Port Clock','Reach Port Clock before the timer ends for a skyline photo.',()=>lm('Port Clock'),25,{limit:60})
addQuest('q9','photo',11,'Old Town Archive','Photograph Civic Archive under the bell tower.',()=>lm('Civic Archive'),25,{limit:65})
addQuest('q10','photo',15,'Roaring Falls Shot','Reach Roaring Falls in Ember Valley for a waterfall snap.',()=>lm('Roaring Falls'),25,{limit:65})
addQuest('q11','photo',20,'Summit Icefall',"Snap Snowpeak's frozen Icefall before sundown.",()=>lm('Icefall'),25,{limit:70})
addQuest('q12','photo',27,'Cape Light Lens','Check in at Cape Light lighthouse on the east headland.',()=>lm('Cape Light'),25,{limit:70})
addQuest('q13','photo',34,'Festival Eye View','Photograph the giant Festival Eye in Wheel Park.',()=>lm('Festival Eye'),25,{limit:70})
addQuest('q14','photo',41,'Red Torii Steam','Reach Red Torii in Onsen Ridge for a snow-spring snap.',()=>lm('Red Torii'),30,{limit:85})
addQuest('q15','photo',44,'Sun Pyramid Gold','Reach the Sun Pyramid in Dune Oasis for a desert photo.',()=>lm('Sun Pyramid'),30,{limit:85})
addQuest('q16','bridge',0,'Fund Harbour Span','Yumi sponsors 20 bricks — build the Sakura Harbour bridge.',()=>crossing.a,30,{grant:20,site:crossing})
addQuest('q17','bridge',6,'Old Town Bridge','Paz sponsors 20 bricks — open the Old Town stone bridge.',()=>towns[1].bridge.a,30,{grant:20,site:towns[1].bridge})
addQuest('q18','bridge',13,'Orchard Ramp Fund',"Nina sponsors 10 bricks — build Ember Valley's timber ramp.",()=>towns[2].ramp.a,25,{grant:10,site:towns[2].ramp})
addQuest('q19','bridge',19,'Alpine Crossing','Elle sponsors 20 bricks — build the Snowpeak chasm bridge.',()=>towns[3].bridge.a,30,{grant:20,site:towns[3].bridge})
addQuest('q20','bridge',25,'Bay Bridge Grant','Mina sponsors 20 bricks — span the Beacon Bay channel.',()=>towns[4].bridge.a,30,{grant:20,site:towns[4].bridge})
addQuest('q21','bridge',31,'Midway Bridge',"Kit sponsors 20 bricks — link Wheel Park's midway gap.",()=>towns[5].bridge.a,30,{grant:20,site:towns[5].bridge})
addQuest('q22','bridge',37,'Onsen Thermal Span','Ren sponsors 20 bricks — build the Onsen Ridge bridge.',()=>towns[6].bridge.a,35,{grant:20,site:towns[6].bridge})
addQuest('q23','bridge',45,'Oasis Bridge Fund','Samir sponsors 20 bricks — build the Dune Oasis bridge.',()=>towns[7].bridge.a,35,{grant:20,site:towns[7].bridge})
const questNpc=q=>locals[q.npcIdx]||locals[0]
const questForNpc=npc=>{const i=locals.indexOf(npc);return quests.find(q=>q.npcIdx===i&&!save.quests?.[q.id])||null}
function startQuest(q){
 if(active){menu='';return tell('X   Cancel current event first')}
 if(q.kind==='bridge'&&q.grant&&!save.grants?.[q.id]){save.grants[q.id]=true;save.bricks+=q.grant;persist();tell(questNpc(q).name+' funded +'+q.grant+' bricks!')}
 active={job:{title:q.title,district:questNpc(q).d,quest:q},race:false,quest:q,to:q.targetFn(),time:0,limit:q.kind==='bridge'?999:q.limit}
 if(q.kind==='bridge'&&q.site&&save.built[q.site.key])return finishQuest(true)
 menu='';queued=null;focus=0;result=null;navigate()
}
function finishQuest(won){
 const q=active.quest,npc=questNpc(q),time=active.time
 if(won){save.quests[q.id]=true;save.bricks+=q.rewardBricks;if(q.kind==='photo')tell('SNAP!  '+q.title+'  +'+q.rewardBricks+' BRICKS',2.6);persist()}
 result={won,time,quest:q,npc,job:{title:q.title,district:npc.d},race:false,rank:1,total:1,standings:[],reward:won?q.rewardText:''}
 menu='result';active=null;route=[]
}
let cup=null
function startCup(si){const list=[0,1,2].map(k=>races[(si+k)%races.length]);cup={round:0,races:list,pts:{}};start(list[0],true)}
function recordCup(st){
 if(!cup)return null
 st.forEach((s,i)=>{const k=s.you?'YOU':s.name;cup.pts[k]=(cup.pts[k]||0)+([10,6,4,2][i]||1)})
 const table=Object.entries(cup.pts).map(([name,pts])=>({name,pts,you:name==='YOU'})).sort((a,b)=>b.pts-a.pts),done=cup.round>=cup.races.length-1
 const snap={round:cup.round+1,total:cup.races.length,table,done}
 if(done){if(table[0]?.you){save.cups=(save.cups||0)+1;persist()}cup=null}else cup.round++
 return snap
}
const nextCupRound=()=>cup?(start(cup.races[cup.round],true),true):false