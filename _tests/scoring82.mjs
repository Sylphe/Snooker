import assert from "node:assert/strict";
import {init82,action82,detail82,kind82} from "../modules/scoring82.js";
for(const name of ["Blue - canon colors pink level","Blue- canon colors black cushion level copy","Blue cannon colours pink level"])assert.equal(kind82({name}),"blue");
const d={},s=init82(d,"black");
for(let i=0;i<15;i++)action82(d,"miss","left");
action82(d,"pot","left");
assert.deepEqual(s.left,{balls:0,stages:0});
action82(d,"undo");
action82(d,"pot","left");
for(let i=0;i<7;i++)action82(d,"pot","right");
assert.deepEqual(s.left,{balls:0,stages:1});
assert.deepEqual(s.right,{balls:9,stages:6});
assert.equal(detail82(s).shots,21);
for(const kind of ["pink","blue"]){
 const t=init82(d,kind);
 for(const op of ["pot","pot","miss","pot"])action82(d,op);
 assert.equal(t.best,2);
 assert.equal(t.current,1);
 action82(d,"undo");action82(d,"undo");assert.equal(t.current,2);
}
console.log("OK streaks, undo, stage and ball limits");
