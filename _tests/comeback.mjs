import assert from "node:assert/strict";
import {assessment,recovery,returnWindow} from "../modules/comeback.js";
const now=Date.parse("2026-12-18T12:00Z"),day=86400000;
const r={id:"a",name:"Long red",scoring:"success_rate"};
const log=(days,score=8,attempts=10)=>({createdAt:new Date(now-days*day).toISOString(),sessionId:String(days),routineId:r.id,scoring:r.scoring,score,attempts});
const state=logs=>returnWindow(logs,now,60,t=>Math.floor(t/day));
assert.equal(state([]),null);
assert.equal(state([log(59)]),null);
assert.equal(state([log(60)]).gap,60);
const old=[log(210)],cut=state(old).cut;
assert.equal(recovery(r,old,cut).target,68);
const logs=[...old,log(0,1,1),log(0,0,3),{...log(0),source:"pressure"}];
assert.equal(state(logs).days,1);
assert.equal(recovery(r,logs,cut).current,25);
const fresh=[0,1,2,3,4].map(d=>log(d,6));
assert.equal(state([...old,...fresh]).active,false);
assert.equal(recovery(r,[...old,...fresh],cut).target,60);
for(const minutes of [30,60,90,120]){
 const plan=assessment([r],old,minutes,cut);
 assert.equal(plan.reduce((a,x)=>a+x.duration,0),minutes);
 assert.equal(plan.filter(x=>!x.create).length,1);
 assert.equal(plan.length,minutes===30?7:9);
}
console.log("OK comeback window, weighted shots, temporary aims and four session lengths");
