import {readProgramme} from "./coach.js?v=8.7.0";
import {readExercise} from "./diagram-data.js?v=8.7.0";

const modes=new Set(["raw","success_rate","highest_break","progressive_completion"]);
const require=(ok,message)=>{if(!ok)throw Error(message)};
function record(v,keys){
 require(v!==null&&typeof v==="object"&&!Array.isArray(v),"Expected an object.");
 require(Object.keys(v).every(k=>keys.includes(k)),"Unexpected field in bundle.");
}
function text(v,max=300){
 require(typeof v==="string"&&v.length<=max&&!/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v)&&v.trim(),"Expected bounded plain text.");
 return v.trim();
}
function array(v,max,read){
 if(v===undefined)return [];
 require(Array.isArray(v)&&v.length<=max,"Invalid bundle list.");
 return Array.from(v,read);
}
export function readBundle(input,routines){
 if(typeof input==="string"){
  require(input.length<=250000,"Bundle is too large.");
  input=JSON.parse(input);
 }
 record(input,["format","assessment","priorities","programme","exercises","experiments","targets","matchObjectives","questions"]);
 require(input.format==="snooker-coach/2","Expected snooker-coach/2.");
 const active=new Map();
 for(const r of routines.filter(r=>!r.isDeleted)){
  const id=String(r.id);
  require(!active.has(id),"Duplicate routine ID in Library.");
  active.set(id,r);
 }
 const routine=id=>{
  require(typeof id==="string"&&active.has(id),"Routine is missing or archived.");
  return active.get(id);
 };
 // Programme text is checked as well as validated by the existing importer.
 const checkText=v=>{
  if(typeof v==="string")text(v,10000);
  else if(Array.isArray(v))v.forEach(checkText);
  else if(v&&typeof v==="object")Object.values(v).forEach(checkText);
 };
 let programme;
 if(input.programme!==undefined){
  checkText(input.programme);
  programme=readProgramme(input.programme,routines);
 }
 const exercises=array(input.exercises,20,v=>readExercise(v));
 const experiments=array(input.experiments,20,v=>{
  record(v,["name","change","routineId","count"]);
  const r=routine(v.routineId);
  require(Number.isInteger(v.count)&&v.count>=1&&v.count<=50,"Experiment needs 1–50 sessions.");
  return {name:text(v.name,90),change:text(v.change,1000),routineId:String(r.id),count:v.count};
 });
 const seen=new Set();
 const targets=array(input.targets,50,v=>{
  record(v,["routineId","target"]);
  const r=routine(v.routineId),id=String(r.id);
  require(!seen.has(id),"Duplicate target routine.");
  seen.add(id);
  require(modes.has(r.scoring),"Unsupported scoring for target edit.");
  const cap=["success_rate","progressive_completion"].includes(r.scoring)?100:10000;
  require(Number.isFinite(v.target)&&v.target>0&&v.target<=cap,"Target is outside the scoring range.");
  return {routineId:id,target:v.target};
 });
 return {format:"snooker-coach/2",assessment:text(input.assessment,3000),
  priorities:array(input.priorities,12,v=>text(v,300)),programme,exercises,experiments,targets,
  matchObjectives:array(input.matchObjectives,12,v=>text(v,300)),
  questions:array(input.questions,12,v=>text(v,300))};
}
export function sampleBundle(routine){
 return {format:"snooker-coach/2",assessment:"Review consistency across repeated visits.",
  priorities:["Record a baseline using the same setup."],exercises:[],
  experiments:[{name:"Setup consistency",change:"Use a consistent pre-shot routine.",routineId:String(routine.id),count:5}],
  targets:[],matchObjectives:["Track safety decisions."],questions:["Which setup feels most repeatable?"]};
}
