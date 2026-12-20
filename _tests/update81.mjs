import assert from "node:assert/strict";
import {readUpdates} from "../modules/update81.js";
import {merge81,stageBook,step81} from "../modules/library81.js";
const routines=[{id:"a",name:"Straight Red",description:"Old",setupDescription:"Setup",coachingPurpose:"Cue"},
 {id:"b",name:"Archived",isDeleted:true}];
const stage={label:"Start",diagram:{items:[{type:"ball",color:"red",x:100,y:200}]},seconds:0,end:2};
const drill={name:" straight   red ",description:"New",setup:"Place balls.",cue:"Stay down.",afterAttempts:5,stages:[stage]};
const bundle={format:"snooker-update/1",source:{title:"Practice"},drills:[drill]};
const rows=readUpdates(JSON.stringify(bundle),routines);
assert.equal(rows[0].id,"a");
assert.equal(rows[0].matchedBy,"name");
assert.equal(rows[0].oldCue,"Cue");
assert.equal(rows[0].update.source.title,"Practice");
assert.equal(readUpdates({...bundle,drills:[{...drill,routineId:"missing"}]},routines)[0].id,null);
assert.equal(readUpdates({...bundle,drills:[{...drill,routineId:"b"}]},routines)[0].matchedBy,"skipped");
assert.equal(readUpdates({...bundle,drills:[{...drill,routineId:"a",name:"Different"}]},routines)[0].matchedBy,"id");
for(const patch of [{scoring:"raw"},{name:"<b>bad</b>"},{afterAttempts:0},{afterAttempts:201},
 {stages:[]},{stages:[{...stage,end:0}]},{stages:[{...stage,seconds:-1}]},
 {stages:[{...stage,diagram:{items:[{type:"ball",color:"red",x:-1,y:0}]}}]}]){
 assert.throws(()=>readUpdates({...bundle,drills:[{...drill,...patch}]},routines));
}
assert.throws(()=>readUpdates({...bundle,drills:[drill,drill]},routines));
assert.throws(()=>readUpdates(bundle,[...routines,{id:"c",name:"Straight Red"}]));
assert.throws(()=>readUpdates({...bundle,source:{title:"X",unexpected:true}},routines));
assert.equal(routines[0].description,"Old");
const archived=readUpdates({...bundle,drills:[{...drill,routineId:"b",name:"Archived",stages:[stage,stage]}]},routines);
assert.equal(archived[0].archived,true);
const original={routines,practice72:{other:"retained"}};
const updated=merge81(original,archived,[{id:"b",setup:true,stages:true}]);
assert.equal(updated.routines[1].isDeleted,true);
assert.equal(updated.routines[1].description,undefined);
assert.equal(updated.routines[1].setupDescription,drill.setup);
assert.equal(updated.practice72.other,"retained");
assert.equal(original.routines[1].setupDescription,undefined);
const book=stageBook(updated.practice72,"b");
assert.deepEqual([4,5,6,4].map(n=>step81(book,n)),[0,1,1,0]);
console.log("OK update import validation");
