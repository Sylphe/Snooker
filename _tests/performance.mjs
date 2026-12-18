import assert from "node:assert/strict";
import { createAnalysisPass, createRenderQueue } from "../modules/performance.js";
import { dailyLoad, localDateKey, mergeHistory, createRoutineIndex } from "../modules/history.js";
import { validateBackupShape } from "../modules/backup.js";

const pass = createAnalysisPass();
let calls = 0;
const compute = () => ++calls;
pass.run(() => {
  assert.equal(pass.once(compute, "a"), 1);
  assert.equal(pass.run(() => pass.once(compute, "a")), 1);
  assert.equal(pass.once(compute, "b"), 2);
});
assert.throws(() => pass.run(() => {
  assert.equal(pass.once(compute, "a"), 3);
  throw Error("interrupted");
}));
assert.equal(pass.once(compute, "a"), 4);

const queue = [], output = [];
let clock = 0;
const schedule = createRenderQueue(fn => queue.push(fn), () => clock, 8);
function draw(name) { output.push(name); clock += 9; }
schedule([["initial"],["obsolete"]], draw);
queue.shift()();
schedule([["new"],["done"]], draw);
while (queue.length) queue.shift()();
assert.deepEqual(output, ["initial","new","done"]);

const log = (id, day, minutes, routineId="a") => ({
  id, createdAt:new Date(2026,2,day,14).toISOString(), timeMinutes:minutes, routineId
});
const history=[log("1",29,10),log("2",27,20),log("3",29,5)];
assert.deepEqual(dailyLoad(history,3),[
  {key:"2026-03-27",label:"03-27",time:20,count:1},
  {key:"2026-03-28",label:"03-28",time:0,count:0},
  {key:"2026-03-29",label:"03-29",time:15,count:2}
]);
assert.equal(dailyLoad([],1,new Date(2026,0,1))[0].key,"2026-01-01");
assert.equal(localDateKey("invalid"),"");
const index=createRoutineIndex();
const filtered=[history[0], log("4",28,9,"b"), history[2]];
assert.equal(index.group(history,1).a.length,3);
assert.equal(index.group(filtered,1).a.length,2);
filtered[1].routineId="a";
index.clear();
assert.equal(index.group(filtered,1).a.length,3);
const restored=mergeHistory(history,[log("1",29,16),{id:"bad"}],[log("1",29,17)],r=>r.createdAt);
assert.deepEqual(restored.map(l=>l.id),["2","1","3","bad"]);
assert.equal(restored[1].timeMinutes,17);
const backup={logs:history,sessions:[],plans:[],routines:[{id:"a",name:"Reds"}]};
assert.ok(validateBackupShape(backup).ok);
assert.equal(validateBackupShape({...backup,logs:history.concat(history)}).ok,false);
console.log("OK analysis reuse, render cancellation, local days, history precedence, indices and backup checks");
