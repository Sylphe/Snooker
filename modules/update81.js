import {cleanDiagram} from "./diagram-data.js?v=8.8.0";

function check(ok,message){if(!ok)throw Error(message)}
function object(v,keys){
 check(v!==null&&typeof v==="object"&&!Array.isArray(v),"Expected an object.");
 check(Object.keys(v).every(k=>keys.includes(k)),"Unexpected update field.");
}
function text(v,max){
 check(typeof v==="string"&&v.length<=max&&!/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v)&&v.trim(),"Expected bounded plain text.");
 return v.trim();
}
function optionalText(v,max){return v===undefined?undefined:text(v,max)}
function normalize(v){return v.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase()}
function time(v){check(Number.isFinite(v)&&v>=0,"Invalid stage time.");return v}
function stage(v){
 object(v,["label","diagram","seconds","end"]);
 const seconds=v.seconds===undefined?undefined:time(v.seconds);
 const end=v.end===undefined?undefined:time(v.end);
 check(end===undefined||(seconds!==undefined&&end>seconds),"Stage end must follow seconds.");
 return {label:text(v.label,120),diagram:cleanDiagram(v.diagram),seconds,end};
}
export function readUpdates(input,routines){
 if(typeof input==="string"){
  check(input.length<=2000000,"Update file is too large.");
  input=JSON.parse(input);
 }
 object(input,["format","source","drills"]);
 check(input.format==="snooker-update/1","Expected snooker-update/1.");
 object(input.source,["title","file","author","confidence"]);
 const source={title:text(input.source.title,200),file:optionalText(input.source.file,300),
  author:optionalText(input.source.author,150),confidence:optionalText(input.source.confidence,80)};
 check(Array.isArray(input.drills)&&input.drills.length>=1&&input.drills.length<=100,"Expected 1–100 drills.");
 const active=routines.filter(r=>!r.isDeleted);
 const seen=new Set();
 return Array.from(input.drills,v=>{
  object(v,["routineId","name","description","setup","cue","afterAttempts","stages"]);
  const routineId=optionalText(v.routineId,150);
  const name=text(v.name,90);
  const afterAttempts=v.afterAttempts;
  check(afterAttempts===undefined||(Number.isInteger(afterAttempts)&&afterAttempts>=1&&afterAttempts<=200),"Invalid attempt count.");
  check(Array.isArray(v.stages)&&v.stages.length>=1&&v.stages.length<=12,"Expected 1–12 stages.");
  const update={routineId,name,description:text(v.description,1800),setup:text(v.setup,1800),
   cue:optionalText(v.cue,1000),afterAttempts,stages:Array.from(v.stages,stage),source};
  const matches=routineId===undefined?active.filter(r=>typeof r.name==="string"&&normalize(r.name)===normalize(name))
   :routines.filter(r=>String(r.id)===routineId&&(!r.isDeleted||normalize(String(r.name))===normalize(name)));
  check(matches.length<=1,"Ambiguous routine match.");
  const r=matches[0];
  const id=r?String(r.id):null;
  if(r){check(!seen.has(id),"Duplicate routine match.");seen.add(id)}
  return {id,archived:!!r?.isDeleted,name:r?r.name:name,oldDescription:r?.description,oldSetup:r?.setupDescription,
   oldCue:r?.coachingPurpose,update,matchedBy:r?(routineId===undefined?"name":"id"):"skipped"};
 });
}
