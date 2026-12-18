// Separate return estimates from lifetime records and saved target profiles.
const DAY=86400000;
export function returnWindow(logs,now,gapDays,localDay){
 const dates=[...new Set(logs.map(l=>Date.parse(l.createdAt)).filter(t=>Number.isFinite(t)&&t<=now))].sort((a,b)=>b-a);
 let previous=now;
 const days=new Set();
 for(const t of dates){
   if(previous-t>=gapDays*DAY)return {cut:t,gap:Math.floor((previous-t)/DAY),days:days.size,active:days.size<5};
   days.add(localDay(t));previous=t;
 }
 return null;
}
function value(l){
 if(l.scoring==="success_rate"){
   const attempts=Number(l.effectiveAttempts||l.attempts);
   if(attempts>0&&l.score!=null&&l.score!=="")return 100*Number(l.score)/attempts;
 }
 return Number(l.normalizedScore??l.score);
}
function visits(rows){
 const groups=new Map();
 for(const l of rows){
   const v=value(l);
   if(!Number.isFinite(v)||v<0)continue;
   const key=l.sessionId||l.id;
   const row=groups.get(key)||{sum:0,w:0,at:0};
   const w=l.scoring==="success_rate"?Math.max(1,Number(l.effectiveAttempts||l.attempts)||1):l.scoring==="score_per_minute"?Number(l.timeMinutes)||1:1;
   row.sum+=v*w;row.w+=w;row.at=Math.max(row.at,Date.parse(l.createdAt));groups.set(key,row);
 }
 return [...groups.values()].sort((a,b)=>b.at-a.at).map(x=>x.sum/x.w);
}
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
export function recovery(r,logs,cut){
 const same=logs.filter(l=>String(l.routineId)===String(r.id)&&l.scoring===r.scoring&&Number.isFinite(Date.parse(l.createdAt))&&l.source!=="pressure"&&!l.pressureMode);
 const before=visits(same.filter(l=>Date.parse(l.createdAt)<=cut)).slice(0,10);
 const after=visits(same.filter(l=>Date.parse(l.createdAt)>cut)).slice(0,5);
 const old=avg(before),current=avg(after),ratio=old>0&&current!=null?current/old:null;
 // One old visit of influence at most, declining to zero over five new visits.
 const prior=old==null?0:Math.max(0,1-after.length/5);
 const estimate=after.length?((current*after.length+(old||0)*prior)/(after.length+prior)):old;
 const target=estimate>0?Math.round(estimate*(after.length?1:.85)*10)/10:null;
 return {old,current,ratio,target,n:after.length,base:before.length,best:after.length?Math.max(...after):null};
}
const drills=[
 ["Warm-up and cueing",/warm.?up|cueing|cue action/i,"Play 10 straight shots at a comfortable pace. Count smooth deliveries that finish on line."],
 ["Straight potting",/straight|short pot/i,"Repeat the same straight red 10 times. Count pots."],
 ["Stun, screw and follow",/stun|screw|follow|draw shot/i,"Set a straight pot. Play 4 stun, 3 screw and 3 follow shots. Count pots finishing in your chosen zone."],
 ["Long potting",/long pot|long red|distance pot/i,"Choose one long red. Mark both starting positions and count pots from 10 tries."],
 ["Positional play",/position|cue.ball control/i,"Choose an object ball and a landing zone for the next shot. Count 10 attempts that finish in the zone with a pot."],
 ["Colours clearance",/colour.*clear|clear.*colour|yellow to black/i,"Play yellow to black in order. Record the highest points in one visit, up to 27."],
 ["Line-up",/line.?up|break.?build/i,"Use your usual line-up setup. Record your highest break."],
 ["Safety",/safety|escape/i,"Repeat a safety 10 times. Count finishes in baulk that leave no direct pot."],
 ["Free practice and reflection",/free practice|free play/i,"Choose a familiar finish. Record your best break, then reflect on the session."]
];
const durations={30:[4,5,0,5,4,0,6,4,2],60:[7,7,6,7,7,6,9,7,4],90:[10,10,10,10,10,10,15,10,5],120:[15,15,12,15,15,12,18,12,6]};
export function assessment(pool,logs,minutes,cut){
 const used=new Set(),mapped=new Map();
 for(const l of logs){const k=String(l.routineId);if(!mapped.has(k))mapped.set(k,[]);mapped.get(k).push(l)}
 const plans=[];
 drills.forEach(([name,pattern,description],i)=>{
  const duration=durations[minutes]?.[i];if(!duration)return;
  const candidates=pool.filter(r=>!used.has(r.id)&&!r.isDeleted&&pattern.test(r.name)).map(r=>{
   const stats=recovery(r,mapped.get(String(r.id))||[],cut);
   return {r,priority:(stats.base?2:0)+(stats.ratio!=null?Math.max(-1,1-stats.ratio):0)+Math.min(.4,stats.base*.04)};
  }).sort((a,b)=>b.priority-a.priority);
  const match=candidates[0]?.r;
  const breaks=[5,6,8].includes(i);
  const r=match||{name,description,folder:"Return assessment",subfolder:"Baseline",scoring:breaks?"raw":"success_rate",attempts:breaks?1:10,attemptsPerSession:breaks?1:10,category:["cueing","potting","position","potting","position","break building","break building","safety","break building"][i],duration};
  if(match)used.add(r.id);
  plans.push({r,duration,topic:name,create:!match});
 });
 return plans;
}

