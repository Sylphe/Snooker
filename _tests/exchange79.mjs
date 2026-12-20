import assert from "node:assert/strict";
import {readBundle,sampleBundle} from "../modules/exchange79.js";
import {coachingTemplate} from "../modules/coach.js";
const r={id:"one",scoring:"success_rate",name:"Test"};
const sample=sampleBundle(r);
assert.equal(readBundle(JSON.stringify(sample),[r]).experiments[0].routineId,"one");
const full={...sample,programme:coachingTemplate(r),targets:[{routineId:"one",target:85}],
 exercises:[{format:"snooker-exercise/1",name:"Test",description:"Repeat the setup.",scoring:"raw",duration:10,attempts:5,target:3,diagram:{items:[]}}]};
assert.equal(readBundle(full,[r]).exercises.length,1);
assert.equal(readBundle(full,[r]).programme.sessions.length,1);
for(const patch of [
 {format:"snooker-coach/1"},{assessment:"<script>"},{priorities:[""]},{questions:"question"},
 {targets:[{routineId:"one",target:101}]},{targets:[{routineId:"one",target:20},{routineId:"one",target:30}]},
 {targets:[{routineId:"missing",target:20}]},{experiments:[{name:"A",change:"B",routineId:"one",count:0}]},
 {exercises:[{format:"snooker-exercise/1"}]},{unexpected:true}
])assert.throws(()=>readBundle({...sample,...patch},[r]));
assert.throws(()=>readBundle(sample,[{...r,isDeleted:true}]));
assert.throws(()=>readBundle(full,[{...r,scoring:"unknown"}]));
assert.throws(()=>readBundle(sample,[r,r]));
console.log("OK bundle import validation");

import {fit78} from "../modules/session78.js";
const rows=[{id:"A",minutes:20,coached:false},{id:"B",minutes:10,coached:true},{id:"C",minutes:5,coached:false}];
assert.deepEqual(fit78(rows,5).map(x=>x.id),["B"]);
assert.deepEqual(fit78(rows,12).map(x=>x.minutes),[5,5,2]);
assert.deepEqual(fit78(rows,40),rows);
assert.throws(()=>fit78(rows,0));
console.log("OK adaptive time budgets and coached drill priority");
