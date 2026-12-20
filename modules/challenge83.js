// Relative to the player's current target. Each distinct visit has equal influence.
export function challenge83(r,logs){
 const target=Number(r.target),visits=new Map();
 let excluded=0;
 const ordered=[...logs].sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
 for(const l of ordered){
  if(l.routineId!==r.id)continue;
  const score=Number(l.score),value=Number(l.normalizedScore??l.score);
  const attempts=Number(l.effectiveAttempts||l.attempts);
  if(!Number.isFinite(Date.parse(l.createdAt))||l.scoring!==r.scoring||l.measurement||l.pressureMode||
     !(target>0)||Number(l.targetAtLog)!==target||l.score==null||l.score===""||!Number.isFinite(score)||score<0||
     (!score&&l.resultStatus!=="Genuine zero")||!Number.isFinite(value)||value<0||
     (l.resultStatus&&!["Completed","Genuine zero"].includes(l.resultStatus))||
     (r.scoring==="success_rate"&&(!(attempts>0)||score>attempts||value>100))||
     (r.scoring==="progressive_completion"&&(!(r.totalUnits>0)||Number(l.totalUnitsAtLog??l.totalUnits)!==Number(r.totalUnits)||score>r.totalUnits||value>100))){
    excluded++;continue;
  }
  const id=l.sessionId||String(l.createdAt).slice(0,10);
  if(!visits.has(id)&&visits.size>=10)continue;
  if(!visits.has(id))visits.set(id,[]);
  visits.get(id).push(value>=target?1:0);
 }
 const n=visits.size,hits=[...visits.values()].reduce((s,v)=>s+v.reduce((a,b)=>a+b,0)/v.length,0);
 const rate=n?Math.round(100*hits/n):null;
 // One neutral visit dampens extremes in small samples.
 const adjusted=(hits+.5)/(n+1);
 const level=n<3?null:adjusted>=.85?1:adjusted>=.65?2:adjusted>=.4?3:adjusted>=.2?4:5;
 const suggestion=!level?target>0?'Log '+(3-n)+' more comparable '+(n===2?'visit':'visits')+' to estimate your level.':'Set a target to start tracking.':
 ['','Try a harder variation.','Add a small constraint.','Keep this challenge.','Rehearse the hardest shot separately.','Shorten the sequence and rebuild.'][level];
 return {level,rate,n,excluded,target:target||null,confidence:n<3?'Learning':n<6?'Early estimate':'Established sample',suggestion};
}
