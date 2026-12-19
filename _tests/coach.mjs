import assert from "node:assert/strict";
import {readProgramme,frequency,coachingTemplate,recommendBenchmarks} from "../modules/coach.js";
const r={id:"one",scoring:"highest_break",name:"Break training"};
const plan=coachingTemplate(r);
const accepted=readProgramme(plan,[r]);
assert.deepEqual(accepted,plan);
assert.notEqual(accepted.sessions[0].drills,plan.sessions[0].drills);
for(const [field,value] of [["minutes",-1],["minutes",1.5],["minutes",121],["routineId","missing"],["scoring","raw"],["instruction",""],["target",42]]){
 const p=structuredClone(plan);
 p.sessions[0].drills[0][field]=value;
 assert.throws(()=>readProgramme(p,[r]));
}
assert.throws(()=>readProgramme(plan,[{...r,isDeleted:true}]));
assert.throws(()=>readProgramme({logs:[]},[r]));
const counts=frequency([{routineId:r.id,sessionId:"v1"},{routineId:r.id,sessionId:"v1"},{routineId:r.id,sessionId:"v2"}]);
assert.equal(counts.get(r.id).size,2);
assert.deepEqual(recommendBenchmarks([r],counts),["one"]);
console.log("OK programme validation, archived drills and visit frequency");
