export const FORMAT="snooker-coach/1";
export function readProgramme(input,routines){
 const require=(ok,msg)=>{if(!ok)throw Error(msg)};
 function field(v,label,max=300){
  require(typeof v==="string"&&v.trim().length>0&&v.length<=max,label+" needs 1–"+max+" characters.");
  return v.trim();
 }
 const list=new Map(routines.filter(r=>!r.isDeleted).map(r=>[String(r.id),r]));
 require(input?.format===FORMAT,"Choose a snooker-coach/1 plan file. Backups and reports cannot be imported here.");
 require(Array.isArray(input.sessions)&&input.sessions.length>=1&&input.sessions.length<=12,"Include 1–12 sessions.");
 return {format:FORMAT,objective:field(input.objective,"Objective"),sessions:input.sessions.map((s,i)=>{
  const label="Session "+(i+1);
  require(Array.isArray(s?.drills)&&s.drills.length>=1&&s.drills.length<=20,label+" needs 1–20 drills.");
  const drills=s.drills.map((d,j)=>{
   const where=label+", drill "+(j+1);
   const r=list.get(d?.routineId);
   require(r,where+" is missing or archived. Use an active routineId from this Library.");
   require(d.scoring===r.scoring,where+" scoring has changed. Check the exercise.");
   require(Number.isInteger(d.minutes)&&d.minutes>=1&&d.minutes<=120,where+" needs 1–120 whole minutes.");
   return {routineId:r.id,scoring:r.scoring,minutes:d.minutes,instruction:field(d.instruction,where+" instruction"),target:field(d.target,where+" target",120)};
  });
  require(drills.reduce((n,d)=>n+d.minutes,0)<=360,label+" exceeds six hours.");
  return {name:field(s.name,label+" name",90),experiment:field(s.experiment,label+" experiment"),followUp:field(s.followUp,label+" follow-up"),drills};
 })};
}
export function frequency(logs){
 const counts=new Map();
 for(const l of logs){
  const k=l.routineId;
  if(!counts.has(k))counts.set(k,new Set());
  counts.get(k).add(l.sessionId||l.createdAt?.slice(0,10)||l.id);
 }
 return counts;
}
export function coachingTemplate(r){
 return {format:FORMAT,objective:"Build repeatable results",sessions:[{name:"Benchmark check",experiment:"Use the same starting positions throughout.",followUp:"What changed on the second set?",drills:[{routineId:String(r.id),scoring:r.scoring,minutes:10,instruction:"Repeat two sets from the same setup.",target:"Record both results for comparison."}]}]};
}
export function recommendBenchmarks(pool,counts){
 const sorted=[...pool].sort((a,b)=>(counts.get(b.id)?.size||0)-(counts.get(a.id)?.size||0));
 const out=[];
 for(const test of [/15 reds long/i,/10 reds long/i,/rest pots/i,/back of the black/i,/figure 8/i,/shot to nothing/i,/3 reds around/i,/30\+ break/i,/50\+ break/i,/pink clockwise/i]){
  const r=sorted.find(r=>test.test(r.name)&&!out.includes(r));if(r)out.push(r);
 }
 for(const r of sorted)if(!out.includes(r)&&counts.has(r.id)&&out.length<10)out.push(r);
 return out.map(r=>r.id);
}
