export const measurements={
 shots:"Successful shots",runs:"Consecutive successes",breaks:"Break points",clear:"Units cleared",visits:"Visit count",errors:"Errors",time:"Time (seconds)",distance:"Distance from target (cm)",points:"Points"
};
export const rules={sum:"Total",max:"Highest",mean:"Average",min:"Lowest",accuracy:"Success percentage",completion:"Completion percentage",gap:"Left/right difference"};
export function calculate(def,rows){
 if(!Object.hasOwn(measurements,def.metric)||!Object.hasOwn(rules,def.rule)||!rows.length)throw Error("Add at least one valid observation.");
 const values=rows.map(x=>x.value);
 if(values.some(v=>!Number.isFinite(v)||v<0||v>1000000||(!["distance","time"].includes(def.metric)&&!Number.isInteger(v))))throw Error("Check the values. Counts must be whole numbers.");
 const sum=values.reduce((a,b)=>a+b,0),mean=sum/rows.length,max=Math.max(...values),min=Math.min(...values);
 const sides=["Left","Right"].map(side=>rows.filter(r=>r.side===side).map(r=>r.value));
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const gap=sides.every(s=>s.length)?Math.abs(avg(sides[0])-avg(sides[1])):null;
 const percent=["accuracy","completion"].includes(def.rule);
 if(percent&&rows.some(r=>!Number.isInteger(r.total)||r.total<1||r.value>r.total))throw Error("Enter a positive total for each row, at least as large as its score.");
 if(def.rule==="gap"&&gap==null)throw Error("Record at least one observation on each side.");
 const total=rows.reduce((n,r)=>n+(r.total||0),0);
 const score=percent?100*sum/total:{sum,max,min,mean,gap}[def.rule];
 return {score:Math.round(score*100)/100,sum,max,min,mean,gap,total,lower:["min","gap"].includes(def.rule)||["time","errors","distance"].includes(def.metric)};
}
export function itinerary(data,s){
 const logs=data.logs.filter(l=>l.sessionId===s.id);
 const plan=data.plans.find(p=>p.id===(s.planId||logs.find(l=>l.planId)?.planId));
 const stored=s.originalIds?.length?s.originalIds:s.plannedRoutineIds;
 const base=stored?.length?stored:plan?.routineIds?.length?plan.routineIds:s.routineIds||[];
 const ids=[...base];
 for(const l of [...logs,...(data.unscored||[]).filter(l=>l.sessionId===s.id)])if(l.routineId&&!ids.includes(l.routineId))ids.push(l.routineId);
 const done=new Set(),legacy=new Set();
 for(const l of [...logs,...(data.unscored||[]).filter(l=>l.sessionId===s.id&&l.resultStatus==="Practice only")]){
  if(l.exerciseOrder&&ids[l.exerciseOrder-1]===l.routineId)done.add(l.exerciseOrder-1);
  else legacy.add(l.routineId);
 }
 for(const id of legacy){const i=ids.indexOf(id);if(i>=0)done.add(i)}
 const pending=ids.map((id,i)=>({id,i})).filter(x=>!done.has(x.i));
 return {ids,pending,inferred:!stored?.length,done:done.size};
}
export function proposal(l,r){
 const m=String(l.notes||"").trim().match(/^(\d+)\s+(?:reds?|balls?|units?)\s+(?:left|remaining)[.!]?$/i);
 const total=Number(l.totalUnitsAtLog||l.totalUnits||r?.totalUnits);
 if(!m||+l.score!==0||!Number.isSafeInteger(total)||total<=0||Number(m[1])>total)return null;
 return {score:total-Number(m[1]),total,remaining:Number(m[1])};
}
export function compareHistory(a,b){
 return ["logs","sessions","routines","plans"].map(key=>{
  const A=new Map(a[key].map(x=>[x.id,x])),B=new Map(b[key].map(x=>[x.id,x]));
  let add=0,edit=0,remove=0;
  for(const [id,x] of B)if(!A.has(id))add++;else if(JSON.stringify(A.get(id))!==JSON.stringify(x))edit++;
  for(const id of A.keys())if(!B.has(id))remove++;
  return {key,add,edit,remove};
 });
}
// Recovery copies are isolated from the main history stores and app upgrades.
export async function snapshots(op="list",payload=null){
 const db=await new Promise((ok,fail)=>{
  const req=indexedDB.open("snooker.local.recovery.v1",1);
  req.onupgradeneeded=()=>req.result.createObjectStore("copies",{keyPath:"key",autoIncrement:true});
  req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);
 });
 try{return await new Promise((ok,fail)=>{
  const tx=db.transaction("copies",op==="save"?"readwrite":"readonly"),store=tx.objectStore("copies");
  let result;
  tx.oncomplete=()=>ok(result);tx.onabort=()=>fail(tx.error);
  if(op==="save"){
   store.add(payload);
   const request=store.getAllKeys();
   request.onsuccess=()=>request.result.slice(0,-6).forEach(k=>store.delete(k));
  }else{
   const request=op==="get"?store.get(payload):store.getAll();
   request.onsuccess=()=>{result=request.result};
  }
 })}finally{db.close()}
}