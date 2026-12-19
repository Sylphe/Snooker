// Review historical results against their own scoring rules and target snapshots.
export function health(d){
 const routines=new Map(d.routines.map(r=>[r.id,r])),sessions=new Set(d.sessions.map(s=>s.id));
 const missing=new Map(),names=new Map(),duplicates=[],configs=[],review=[],changed=[],flags=new Map();
 for(const r of d.routines){

  const key=r.name.toLowerCase().replace(/[^a-z0-9]/g,"");
  if(key&&names.has(key))duplicates.push([names.get(key),r]);else names.set(key,r);
  if(!r.isDeleted&&r.scoring==="success_rate"&&!r.shotsPerSet&&+r.attempts>0&&+r.attemptsPerSession>0&&+r.attempts!==+r.attemptsPerSession)configs.push(r);
 }
 for(const l of d.logs){
  const issues=[],r=routines.get(l.routineId);
  if(l.sessionId&&!sessions.has(l.sessionId)){
   if(!missing.has(l.sessionId))missing.set(l.sessionId,[]);
   missing.get(l.sessionId).push(l);
  }
  if(!r)issues.push("Missing exercise");
  else if(!l.measurement&&l.scoring!==r.scoring)changed.push(l);
  const score=Number(l.score),n=Number(l.effectiveAttempts||l.attempts);
  if(l.score==null||l.score===""||!Number.isFinite(score)||score<0)issues.push("Check score");
  if(l.scoring==="success_rate"&&(!Number.isInteger(n)||n<1||score>n||!Number.isInteger(score)))issues.push("Invalid shot count");
  if(!score&&!l.resultStatus)issues.push("Unclassified zero");
  if(!score&&+l.targetAtLog>0&&["On Target","Above Target"].includes(l.performance))issues.push("Conflicting rating");
  if(issues.length)review.push({l,issues});
  if(l.sessionId&&!sessions.has(l.sessionId))issues.push("Missing session");
  if(!l.sessionId)issues.push("No session ID");
  if(r&&!l.measurement&&l.scoring!==r.scoring)issues.push("Different scoring method");
  if(issues.length)flags.set(l.id,issues);
 }
 return {missing,duplicates,configs,review,changed,flags};
}
export function recoverSession(rows){
 const sorted=[...rows].sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)),l=sorted[0];
 return {id:l.sessionId,name:l.sessionName||"Recovered practice",type:l.sessionType||"free",startedAt:l.createdAt,endedAt:sorted.at(-1).createdAt,reconstructed:true,timeBasis:"First and last recorded result",logIds:sorted.map(x=>x.id),routineIds:[...new Set(sorted.map(x=>x.routineId))]};
}
export function trackerType(r){
 if(r.scoring==="success_rate")return /safety|escape/i.test(r.name+" "+r.category)?"Safety":"Potting";
 if(r.scoring==="progressive_completion")return "Clearance";
 if(r.scoring==="highest_break"||r.scoring==="break_target_consistency")return "Breaks";
 return "";
}
export function summarizeSet(kind,events,total){
 if(!events.length)return null;
 if(kind==="Breaks"){
  const average=events.reduce((a,b)=>a+b,0)/events.length;
  return {score:events.reduce((a,b)=>Math.max(a,b),0),averageBreak:Math.round(average*100)/100,attempts:events.length};
 }
 return {score:events.filter(e=>e==="Made"||e==="Safe").length,attempts:events.length,partial:events.length<total};
}