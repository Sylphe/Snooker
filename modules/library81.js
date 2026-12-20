import {cleanDiagram} from "./diagram-data.js?v=9.0.0";

export function stageBook(settings,id){
 try{
  const book=settings?.books81?.[id];
  if(!Array.isArray(book?.stages)||!book.stages.length||book.stages.length>12)return null;
  return {...book,stages:book.stages.map(s=>({...s,diagram:cleanDiagram(s.diagram)}))};
 }catch{return null}
}
export function step81(book,attempts){
 const n=book?.afterAttempts;
 return Number.isInteger(n)&&n>0?Math.min(book.stages.length-1,Math.floor(Math.max(0,attempts)/n)):0;
}
// Construct the replacement before changing either live collection.
export function merge81(data,rows,choices){
 const old=data.practice72||{},books81={...old.books81},diagrams={...old.diagrams},sources81={...old.sources81};
 const byId=new Map(rows.filter(r=>r.id).map(r=>[r.id,r]));
 const selected=new Map(choices.map(c=>[c.id,c]));
 const routines=data.routines.map(r=>{
  const id=String(r.id),c=selected.get(id),row=byId.get(id);
  if(!c||!row||r.isDeleted&&!row.archived)return r;
  const u=row.update,copy={...r},sources={...sources81[id]};
  for(const [key,field] of [["description","description"],["setup","setupDescription"],["cue","coachingPurpose"]]){
   if(c[key]&&u[key]){copy[field]=u[key];sources[field]=u.source}
  }
  if(c.stages){
   books81[id]={source:u.source,stages:u.stages,afterAttempts:u.afterAttempts};
   diagrams[id]=u.stages[0].diagram;
   sources.stages=u.source;
  }
  if(Object.keys(sources).length)sources81[id]=sources;
  return copy;
 });
 return {routines,practice72:{...old,diagrams,books81,sources81}};
}
