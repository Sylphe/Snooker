import {challenge83} from "./challenge83.js?v=9.0.0";
// Shared, offline catalogue and training analysis.
export function experience(api){
const {el,esc:e,attr:a,logs,routines,byId,skill,hit,day,group,read,write}=api;
const recentFirst=(x,y)=>new Date(y.createdAt)-new Date(x.createdAt);
const fmt=x=>x==null||!Number.isFinite(+x)?"—":String(Math.round(x*10)/10);
const pct=x=>x==null?"—":fmt(x)+"%";
const sum=(list,f)=>list.reduce((n,x)=>n+(Number(f(x))||0),0);
const mean=xs=>xs.length?sum(xs,x=>x)/xs.length:null;
const minutes=xs=>sum(xs,l=>l.timeMinutes);
const delta=(x,y,suffix="")=>x==null||y==null?"—":(x>y?"+":"")+fmt(x-y)+suffix;
const txt=l=>new Date(l.createdAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const score=l=>Number(l.score??0);
const norm=l=>Number(l.normalizedScore??l.score??0);
const offset=n=>{const d=new Date();d.setDate(d.getDate()-n);return day(d)};
const selected=new Set();
let tab="Overview",period=30,coll=read("collection90","All"),order="Suggested",view=read("view","Cards"),limit=24,editing=false;
let cache=new Map(),stamp="",detailId="",range=0,compare="",raw=false,lines=true;
function metrics(rows){
 const values=rows.map(score),avg=mean(values);
 return {avg,best:values.length?Math.max(...values):null,sd:values.length?Math.sqrt(mean(values.map(x=>(x-avg)**2))):null,rate:hit(rows)};
}
function summary(r){
 const key=api.signature();
 if(key!==stamp){stamp=key;cache.clear()}
 if(cache.has(r.id))return cache.get(r.id);
 const rows=(group()[r.id]||[]).filter(l=>!l.scoring||l.scoring===r.scoring).sort(recentFirst);
 const now=metrics(rows.slice(0,10)),prev=metrics(rows.slice(10,20));
 const best=rows.length?Math.max(...rows.map(score)):null;
 const trend=rows.length>=20?now.avg-prev.avg:null;
 const last=rows[0]?day(rows[0].createdAt):"";
 const res={rows,now,prev,last,best,trend,goal:api.goal(r),skill:skill(r),personal:challenge83(r,rows)};
 cache.set(r.id,res);return res;
}
function comparison(rows){
 const m=metrics(rows.slice(0,10)),p=metrics(rows.slice(10,20));
 if(rows.length<20)return `<p class="xp-muted">Period comparisons unlock after 20 results. ${rows.length} recorded.</p>`;
 return `<table class="xp-compare"><thead><tr><th>Last 20</th><th>Latest 10</th><th>Prior 10</th><th>Change</th></tr></thead><tbody>${[["Average","avg"],["Best","best"],["Hit rate","rate"],["Spread (SD)","sd"]].map(([label,k])=>{const f=k==="rate"?pct:fmt;return `<tr><th>${label}</th><td>${f(m[k])}</td><td>${f(p[k])}</td><td>${delta(m[k],p[k],k==="rate"?" pp":"")}</td></tr>`}).join("")}</tbody></table>`;
}
const button=(key,value,label,cls="",on=false)=>`<button type="button" class="xp-btn ${cls}" data-xp="${key}" data-value="${a(value)}" aria-pressed="${on}">${label}</button>`;
const start=r=>r&&!r.isDeleted?`<button type="button" class="xp-start" data-action="practise-one" data-id="${a(r.id)}" aria-label="Practise ${a(r.name)}">▶ Start</button>`:"";
const chips=(key,values,v)=>`<div class="xp-chips">${values.map(x=>button(key,x,e(x),"",v===x)).join("")}</div>`;
const opts=(values,v)=>values.map(x=>`<option value="${a(x)}" ${v===x?"selected":""}>${e(x)}</option>`).join("");
const field=(id,label,values,v)=>`<label>${label}<select data-xp-field="${id}">${opts(values,v)}</select></label>`;
const trio=items=>`<div class="xp-trio">${items.map(([l,v])=>`<div><small>${l}</small><b>${v}</b></div>`).join("")}</div>`;
function spark(values){
 if(values.length<2)return "";
 const lo=Math.min(...values),hi=Math.max(...values);
 return `<svg class="xp-spark" viewBox="0 0 170 34" preserveAspectRatio="none" aria-hidden="true"><polyline points="${values.map((v,i)=>[i*170/(values.length-1),hi===lo?16:30-26*(v-lo)/(hi-lo)].join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
function challengeCard(r){
 const x=summary(r).personal;
 return '<section class="challenge83"><small>YOUR CHALLENGE · '+e(x.confidence)+'</small><h3>'+ (x.level?x.level+'/5':'Learning')+' · '+e(r.difficultyLabel||"Unrated")+' setup</h3><p>'+e(x.suggestion)+'</p><details><summary>'+x.n+' comparable visits · '+(x.rate==null?'No hit rate yet':x.rate+'% average hit rate')+'</summary><p>Each of your last ten comparable visits counts equally. Higher hit rates mean a lower personal level. At least three visits at the current target are required. Unconfirmed zeros, incomplete results and changed targets are excluded. Your target stays unchanged.</p></details></section>';
}
function card(r){
 const {rows,now,last,best,trend,goal,skill:s}=summary(r),star=api.starred(r.id);
 return `<article class="xp-exercise"><div class="xp-row">
 ${editing?`<input type="checkbox" aria-label="Select ${a(r.name)}" data-pick="${a(r.id)}" ${selected.has(r.id)?"checked":""}>`:""}
 <button type="button" data-xp="detail" data-value="${a(r.id)}" class="xp-name"><small>${e(s)} · ${r.duration?fmt(r.duration)+" min":"Flexible"}</small><strong>${e(r.name)}</strong></button>
 <button class="xp-star" aria-label="Favourite ${a(r.name)}" aria-pressed="${star}" data-xp="star" data-value="${a(r.id)}">${star?"★":"☆"}</button></div>
 ${summary(r).personal.level?'<small class="badge83">Your challenge · '+summary(r).personal.level+'/5</small>':""}${view==="List"?"":api.diagramBlock(r,"card")}
 ${view==="List"?"":rows.length?trio([["Last "+Math.min(10,rows.length)+" avg",fmt(now.avg)],["Best",fmt(best)],["Target",api.target(r)]])+spark(rows.slice(0,14).reverse().map(score)):`<p class="xp-muted">${e(api.scoring(r.scoring))} · Target ${api.target(r)}</p>`}
 ${document.body.dataset.experience==="Detailed"?`<small>${e(api.scoring(r.scoring))} · ${rows.length} results · ${pct(now.rate)} hit</small>`:""}<div class="xp-row"><small>${last?txt(rows[0]):"Not practised"} ${trend==null?"":" · "+delta(now.avg,summary(r).prev.avg)}</small>${start(r)}</div></article>`;
}
const filters={};
const skillFilters=new Set(read('skills90',[]));
let skillSheetOpen=false;
const sets={
 All:()=>true,Favourites:r=>api.starred(r.id),Recent:(r,s)=>s.last>=offset(29),
 Benchmarks:r=>api.benchmark(r.id),Frequent:r=>api.frequent(r.id),
 "Needs attention":(r,s)=>s.rows.slice(0,10).filter(l=>l.performance==="Fail").length>=3&&s.now.rate<50,
 Improving:(r,s)=>s.trend>0,Neglected:(r,s)=>s.last&&s.last<offset(29),
 "Close to target":(r,s)=>s.rows.length>=3&&s.goal>0&&mean(s.rows.slice(0,10).map(norm))>=.9*s.goal&&mean(s.rows.slice(0,10).map(norm))<s.goal,
 "Personal bests":(r,s)=>s.best>0&&s.rows.some(l=>day(l.createdAt)>=offset(29)&&score(l)===s.best&&s.rows.some(old=>old.createdAt<l.createdAt&&score(old)<s.best)),
 "Never attempted":(r,s)=>!s.rows.length,"Quick practice":r=>r.duration>0&&r.duration<10,
 Competition:r=>/pressure|competition|match/i.test([r.name,r.folder,r.category,r.description].join(" ")),
 Archived:r=>!!r.isDeleted
};
const props={skill:r=>skill(r),scoring:r=>api.scoring(r.scoring),difficulty:r=>r.difficultyLabel||r.difficulty,equipment:r=>r.equipment||r.tableType};
function library(){
 const target=el("routineList");if(!target)return;
 const q=el("exerciseSearch").value.trim().toLowerCase();
 const pool=coll==="Archived"?routines().filter(r=>r.isDeleted):api.visible();
 const all=routines().filter(r=>!r.isDeleted);
 const menu=el("xpFilters");
 for(const id of selected)if(!byId(id)||!!byId(id).isDeleted!==(coll==="Archived"))selected.delete(id);
 if(menu&&!menu.childElementCount){
  menu.innerHTML=Object.entries(props).filter(([k])=>k!=="skill").map(([k,f])=>{const values=[...new Set(all.map(f).filter(Boolean).map(String))].sort();return values.length?field(k,k[0].toUpperCase()+k.slice(1),["Any",...values],filters[k]||"Any"):""}).join("")+field("length","Duration",["Any","Under 10 min","10–30 min","Over 30 min"],filters.length)+field("level","Target hit rate",["Any","Under 50%","50% or more"],filters.level);
 }
 const rows=pool.filter(r=>{
  if(q&&!([r.name,r.folder,r.subfolder,r.category,r.description,skill(r),api.source(r),api.scoring(r.scoring)].join(" ").toLowerCase().includes(q)))return false;
  const s=summary(r);
  if(!sets[coll](r,s))return false;
  if(skillFilters.size&&!skillFilters.has(String(skill(r))))return false;
  for(const [k,f] of Object.entries(props))if(k!=="skill"&&filters[k]&&filters[k]!=="Any"&&String(f(r))!==filters[k])return false;
  if(filters.length&&filters.length!=="Any"&&!(filters.length==="Under 10 min"?r.duration>0&&r.duration<10:filters.length==="Over 30 min"?r.duration>30:r.duration>=10&&r.duration<=30))return false;
  return !filters.level||filters.level==="Any"||s.now.rate!=null&&(filters.level==="Under 50%"?s.now.rate<50:s.now.rate>=50);
 });
 const ranks={"Suggested":r=>api.starred(r.id)?1:0,"Most practised":r=>summary(r).rows.length,"Hit rate":r=>summary(r).now.rate??-1,Improvement:r=>summary(r).trend??-Infinity,Priority:r=>summary(r).now.rate==null?-1:100-summary(r).now.rate};
 rows.sort((a,b)=>order==="Name"?a.name.localeCompare(b.name):order==="Latest"||coll==="Recent"?summary(b).last.localeCompare(summary(a).last):ranks[order](b)-ranks[order](a));
 if(q){
  const rank=r=>{const name=r.name.toLowerCase();return name===q?0:name.startsWith(q)?1:name.split(/[^a-z0-9]+/).includes(q)?2:name.includes(q)?3:4};
  rows.sort((a,b)=>rank(a)-rank(b));
 }
 const counts=new Map();
 for(const r of all)counts.set(skill(r),(counts.get(skill(r))||0)+1);
 const first=rows.reduce((best,r)=>summary(r).last&&(!best||recentFirst(summary(r).rows[0],summary(best).rows[0])<0)?r:best,null);
 target.innerHTML=`<div class="xp-library folder-group">
 ${chips("collection",["All","Favourites","Recent"],coll)}
 <details class="xp-more-collections"><summary>${["All","Favourites","Recent"].includes(coll)?"More collections":e(coll)}</summary>${chips("collection",Object.keys(sets).slice(3),coll)}</details>
 <details class="xp-skill-sheet" ${skillSheetOpen?"open":""}><summary>Skills ${skillFilters.size?"· "+skillFilters.size:""}</summary><div class="xp-chips">${[...counts].map(([k,n])=>button("skill",k,e(k)+" · "+n,"",skillFilters.has(String(k)))).join("")}</div><button type="button" class="skillDone88">Done</button></details>
 ${skillFilters.size?`<div class="xp-chips" aria-label="Active skill filters">${[...skillFilters].map(k=>button("skill",k,e(k)+" ×")).join("")}</div>`:""}
 
 ${first&&!q&&!editing&&coll==="All"&&rows.includes(first)?`<div class="xp-resume"><div><small>CONTINUE PRACTISING</small><b>${e(first.name)}</b></div>${start(first)}</div>`:""}
 <div class="xp-row xp-tools"><strong>${rows.length} drill${rows.length===1?"":"s"}</strong><select aria-label="Sort exercises" data-xp-field="order">${opts(["Suggested","Name","Latest","Most practised","Hit rate","Improvement","Priority"],order)}</select>${button("view","",view==="List"?"Cards":"List")}${button("select","",editing?"Done":"Select")}</div>
 ${editing?`<div class="xp-bulk"><b>${selected.size} selected</b>${coll==="Archived"?"":button("bulk","plan","Start session")+button("bulk","move","Move")+button("bulk","skill","Set skill")}${button("bulk",coll==="Archived"?"restore":"archive",coll==="Archived"?"Restore":"Archive")}</div>`:""}
 <div class="xp-cards ${view.toLowerCase()}">${rows.slice(0,limit).map(card).join("")}</div>
 ${!rows.length?`<p>No matching drills.</p>${button("reset","","Clear filters")}`:rows.length>limit?button("more","","Show more"):""}</div>`;
 const active=target.querySelector('[data-xp="collection"][aria-pressed=true]');
 if(active)active.parentElement.scrollLeft=Math.max(0,active.offsetLeft-active.parentElement.offsetLeft-30);
}

function chart(rows,other=[],goal=null){
 const f=raw?score:norm;
 const values=rows.slice(-120).map(f),alt=other.slice(-120).map(f);
 if(!values.length)return '<p class="xp-muted">No results for this period.</p>';
 const max=Math.max(1,...values,...alt,lines?goal||0:0);
 const y=v=>130-114*v/max;
 const path=vs=>vs.map((v,i)=>[vs.length===1?150:8+284*i/(vs.length-1),y(v)].join(",")).join(" ");
 const guide=(v,col,dash)=>`<path d="M8 ${y(v)}H292" stroke="${col}" stroke-dasharray="${dash}" opacity=".68"/>`;
 const series=(vs,c)=>`<polyline points="${path(vs)}" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>${vs.length===1?`<circle cx="150" cy="${y(vs[0])}" r="4" fill="${c}"/>`:""}`;
 const labels=rows.slice(-120).map((l,i)=>txt(l)+" · "+fmt(values[i])+(alt.length?" / "+fmt(alt[Math.round(i*(alt.length-1)/Math.max(1,values.length-1))]):""));
 return `<section class="xp-chart" data-labels="${a(JSON.stringify(labels))}"><div class="xp-row"><output>${e(labels.at(-1))}</output>${button("zoom","","Expand")}</div>
 <svg viewBox="0 0 300 140" aria-label="Scores in chronological order"><path d="M8 16H292M8 73H292M8 130H292" stroke="var(--line)"/>
 ${lines?guide(mean(values),"currentColor","3 4")+guide(Math.max(...values),"#bd8722","6 5")+(goal?guide(goal,"#6195ee","2 3"):""):""}
 ${series(alt,"#c98433")}${series(values,"var(--accent)")}<path class="xp-marker" stroke="currentColor" opacity=".55" d="M${values.length===1?150:292} 9v124"/></svg>
 <input aria-label="Explore results" type="range" min="0" max="${values.length-1}" value="${values.length-1}">
 <div class="xp-tick"><span>${txt(rows.slice(-120)[0])}</span><span>${txt(rows.at(-1))}</span></div><small>${values.length} results · ${raw?"Raw":"Normalised"}${alt.length?" · Amber comparison by relative visit order":""}${lines?" · Mean "+fmt(mean(values))+" · Best "+fmt(Math.max(...values))+(goal?" · Target "+fmt(goal):""):""}</small>
 <div class="xp-row">${button("raw","",raw?"Show normalised":"Show raw")}${button("lines","",lines?"Hide guides":"Show guides")}</div></section>`;
}
function sheet(markup){
 const d=el("xpSheet");
 d.innerHTML=`<div class="xp-top">${button("close","","← Back")}<strong>Snooker Log</strong></div><div class="xp-sheet-content">${markup}</div>`;
 if(!d.open){d.showModal();history.pushState({xp:true},"","")}
 d.scrollTop=0;
}
function close(){
 if(!el("xpSheet").open)return;
 el("xpSheet").close();detailId="";
 if(history.state?.xp)history.back();
}
function detail(id){
 const r=byId(id);if(!r)return;
 detailId=id;
 const s=summary(r),rows=s.rows.filter(l=>!range||day(l.createdAt)>=offset(range-1));
 const other=compare?summary(byId(compare)).rows.filter(l=>!range||day(l.createdAt)>=offset(range-1)):[];
 const m=metrics(rows),related=routines().filter(x=>!x.isDeleted&&x.id!==id&&skill(x)===skill(r));
 const historyRows=(r.targetHistory||[]).map(h=>`<p>${e(h.createdAt?txt(h):"Target")} · ${fmt(h.target)}</p>`).join("");
 sheet(`<div class="xp-row"><div><small>${e(s.skill)} · ${e(api.scoring(r.scoring))}</small><h2>${e(r.name)}</h2></div>${start(r)}</div>
 ${challengeCard(r)}${api.diagramBlock(r)}
 ${chips("range",["7 days","30 days","90 days","All time"],range?range+" days":"All time")}
 ${trio([["Average",fmt(m.avg)],["Best",fmt(m.best)],["Target",api.target(r)]])}
 ${chart(rows.slice().reverse(),other.slice().reverse(),raw&&["success_rate","progressive_completion","score_per_minute"].includes(r.scoring)?null:s.goal)}
 <label>Compare exercise<select data-xp-field="compare"><option value="">None</option>${routines().filter(x=>!x.isDeleted&&x.id!==id&&x.scoring===r.scoring).map(x=>`<option value="${a(x.id)}" ${compare===x.id?"selected":""}>${e(x.name)}</option>`).join("")}</select></label>
 ${comparison(rows)}
 <details open><summary>Setup & objectives</summary>${api.setup(r)||e(r.description||"No setup notes yet.")}<p>${e(r.folder||"Unfiled")} · ${e(r.subfolder||"General")}</p></details>
 <details><summary>Target history</summary>${historyRows||"No previous targets."}</details>
 <details><summary>Previous results · ${rows.length}</summary>${rows.slice(0,100).map(l=>`<p>${txt(l)} · ${fmt(score(l))} · ${e(l.performance||"")} ${e(l.notes||"")}</p>${api.setRecap(l)}`).join("")}${rows.length>100?"Showing latest 100.":""}</details>
 <details><summary>Related exercises</summary>${related.map(x=>button("detail",x.id,e(x.name))).join("")||"No other drills for this skill."}</details>
 ${r.isDeleted?button("restore",id,"Restore exercise"):api.manage(r)}`);
}
function radar(items){
 if(items.length<3)return "";
 const point=(i,r)=>[110+r*Math.sin(2*Math.PI*i/items.length),110-r*Math.cos(2*Math.PI*i/items.length)];
 const ring=scale=>items.map((x,i)=>point(i,scale||x.rate*.8).join(",")).join(" ");
 return `<svg class="xp-radar" viewBox="0 0 220 220" role="img" aria-label="Skill target hit rates, numbered below">${[20,40,60,80].map(n=>`<polygon points="${ring(n)}" fill="none" stroke="var(--line)"/>`).join("")}
 ${items.map((x,i)=>`<path d="M110 110 L${point(i,80).join(" ")}" stroke="var(--line)"/><text x="${point(i,96)[0]}" y="${point(i,96)[1]+4}" fill="currentColor" text-anchor="middle" font-size="12">${i+1}</text>`).join("")}
 <polygon points="${ring()}" stroke="var(--accent)" stroke-width="2" fill="var(--accent)" fill-opacity=".26"/></svg>`;
}
function calendar(){
 const days=new Map();
 for(const l of logs()){const k=day(l.createdAt);if(!days.has(k))days.set(k,[]);days.get(k).push(l)}
 return `<h3>Last 12 weeks</h3><div class="xp-heat">${Array.from({length:84},(_,i)=>{
 const k=offset(83-i),xs=days.get(k)||[],n=minutes(xs);
 return `<button type="button" data-band="${!xs.length?0:n<30?1:n<60?2:3}" aria-label="${k} · ${xs.length?fmt(n)+' minutes practised':'No practice'}" data-xp="day" data-value="${k}" style="--pct:${xs.length?Math.min(100,30+n*.7):0}%"></button>`;
 }).join("")}</div><div class="legend84"><span data-band="0">Off</span><span data-band="1">Under 30m</span><span data-band="2">30–59m</span><span data-band="3">60m+</span></div><small>${offset(83)} – ${offset(0)} · Tap a day to inspect training.</small>`;
}
function challengeList83(){
 const list=routines().filter(r=>!r.isDeleted).map(r=>[r,summary(r).personal]).sort((a,b)=>(b[1].level||0)-(a[1].level||0)||b[1].n-a[1].n);
 return '<details class="challenge83"><summary>Personal difficulty · '+list.filter(x=>x[1].level).length+' of '+list.length+' rated</summary><p>Based on your latest visits at the same target, across all dates. Open a drill for details.</p>'+list.map(([r,x])=>button("detail",r.id,e(r.name)+' · '+(x.level?x.level+'/5':x.n+'/3 visits'))).join('')+'</details>';
}
function dashboard(){
 const host=el("xpStats");if(!host)return;
 el("stats").classList.toggle("xp-simple",tab!=="Advanced");
 const end=offset(0),startDay=offset(period-1),prior=offset(period*2-1);
 const current=[],previous=[];
 for(const l of logs()){const k=day(l.createdAt);if(k>=startDay&&k<=end)current.push(l);else if(k>=prior&&k<startDay)previous.push(l)}
 current.sort(recentFirst);previous.sort(recentFirst);
 let html="";
 const ids=new Map(),skills=new Map(),skillById=new Map();
 for(const l of current){
 if(!skillById.has(l.routineId)){const r=byId(l.routineId);skillById.set(l.routineId,r?skill(r):"Unmapped")}
 const s=skillById.get(l.routineId);
 for(const [map,k] of [[ids,l.routineId],[skills,s]]){if(!map.has(k))map.set(k,[]);map.get(k).push(l)}
 }
 const skillRows=[...skills].map(([name,ls])=>({name,ls,rate:hit(ls),n:ls.filter(x=>x.performance&&x.performance!=="N/A").length})).sort((x,y)=>y.n-x.n);
 const named=[...ids].filter(([id])=>byId(id));
 if(tab==="Overview"){
 const rate=hit(current);
 html=`<div class="xp-hero"><small>TARGET HIT RATE</small><strong>${pct(rate)}</strong><span>${rate!=null&&hit(previous)!=null?delta(rate,hit(previous)," pp")+" vs prior "+period+" days":"No comparison yet"}</span>${spark(current.slice(0,60).reverse().filter(l=>l.performance&&l.performance!=="N/A").map((l,i,row)=>hit(row.slice(Math.max(0,i-4),i+1))))}${rate!=null?"<small>Rolling hit rate · up to 5 rated results</small>":""}</div>
 ${trio([["Minutes",fmt(minutes(current))],["Results",current.length],["Active days",new Set(current.map(l=>day(l.createdAt))).size]])}
 <p class="xp-muted">Previous ${period} days · ${fmt(minutes(previous))} min · ${previous.length} results · ${pct(hit(previous))} on target</p>
 ${!current.length?`<p>Log an exercise to start tracking progress.</p><button class="xp-start" data-action="switch-tab" data-tab="practice">Start practice</button>`:""}${calendar()}${challengeList83()}`;
 }else if(tab==="Skills"){
 const enough=skillRows.filter(x=>x.n>=3).slice(0,8);
 html=`<h3>Target hit rate by primary skill</h3>${radar(enough)}<small>Radar includes up to eight skills with at least three rated results. Uses current skill mappings.</small>${skillRows.map(x=>`<div class="xp-bar"><b>${enough.includes(x)?enough.indexOf(x)+1+". ":""}${e(x.name)}</b><span>${x.n>=3?pct(x.rate):"More data needed"} · ${x.n}</span><progress max="100" value="${x.rate||0}"></progress></div>`).join("")}`;
 }else if(tab==="Progress"){
 const streak=api.streak(logs());
 const records=[],near=[],stable=[];
 for(const [id,ls] of named){
  const r=byId(id),s=summary(r);
  let peak=-Infinity;
  for(let i=s.rows.length-1;i>=0;i--){
    const l=s.rows[i],value=norm(l);
    if(value>peak){
      if(Number.isFinite(peak)&&day(l.createdAt)>=startDay)records.push({r,l});
      peak=value;
    }
  }
  const last=norm(ls[0]);
  if(peak>0&&last<peak&&last>=peak*.9)near.push({r,last,peak});
  if(ls.length>=5&&mean(ls.map(norm))>0){
    const vals=ls.map(norm),avg=mean(vals);
    stable.push({r,cv:Math.sqrt(mean(vals.map(v=>(v-avg)**2)))/avg});
  }
 }
 const improved=skillRows.map(x=>{const before=previous.filter(l=>skillById.get(l.routineId)===x.name&&l.performance&&l.performance!=="N/A");return {...x,change:x.n>=3&&before.length>=3?x.rate-hit(before):null}}).filter(x=>x.change>0).sort((a,b)=>b.change-a.change);

 html=`<h3>Personal records</h3><p>Longest practice streak · ${streak.best} days, all time</p><p class="xp-muted">Select an exercise to compare scores, targets and periods.</p>`;
 if(improved.length)html+=`<p>Most improved skill · ${e(improved[0].name)} +${fmt(improved[0].change)} pp vs the previous period</p>`;
 if(stable.length)html+=`<p>Most consistent · ${e(stable.sort((a,b)=>a.cv-b.cv)[0].r.name)} · ${pct(stable[0].cv*100)} relative spread (5+ results)</p>`;
 if(records.length)html+=`<details class="xp-record"><summary>New personal bests · ${records.length}</summary>${records.sort((a,b)=>recentFirst(a.l,b.l)).slice(0,30).map(({r,l})=>`<p>${txt(l)} · ${e(r.name)} · ${fmt(norm(l))}</p>`).join("")}</details>`;
 if(near.length)html+=`<h3>Within 10% of a record</h3>${near.slice(0,6).map(x=>button("detail",x.r.id,e(x.r.name)+" · "+fmt(x.last)+" / "+fmt(x.peak))).join("")}`;
 const ranked=named.map(([id,ls])=>({r:byId(id),best:ls.reduce((b,l)=>norm(l)>norm(b)?l:b),ls})).sort((x,y)=>recentFirst(x.best,y.best));
 html+=ranked.map(({r,best,ls})=>`<article class="xp-record">${button("detail",r.id,e(r.name),"xp-link")}<p>Period best · ${fmt(norm(best))}${r.scoring==="success_rate"?"%":" normalised"} · ${txt(best)}</p>${spark(ls.slice(0,24).reverse().map(norm))}<small>${ls.length} results · ${pct(hit(ls))} on target</small></article>`).join("");
 }else if(tab==="Insights"){
 html=`<h3>Where to focus</h3>`;
 const candidates=named.filter(([,ls])=>ls.length>=3).sort((x,y)=>(hit(x[1])??101)-(hit(y[1])??101));
 if(!candidates.length)html+="<p>Log at least three results for one exercise in this period to see insights.</p>";
 for(const [id,ls] of candidates.slice(0,10)){
 const r=byId(id),rate=hit(ls);
 html+=`<article class="xp-record"><div class="xp-row"><strong>${e(r.name)}</strong>${start(r)}</div><p>${rate==null?"No target ratings":pct(rate)+" on target"} · ${ls.length} results · ${minutes(current)?pct(100*minutes(ls)/minutes(current)):"—"} of practice time</p>${comparison(ls)}${button("detail",id,"See results")}</article>`;
 }
 }
 host.innerHTML=`<div class="xp-row"><h2>Statistics</h2>${tab!=="Advanced"?field("period","",["7 days","30 days","90 days","365 days"],period+" days"):""}</div>
 ${chips("tab",["Overview","Skills","Progress","Insights","Advanced"],tab)}${api.warning?.()||""}${html}${tab!=="Advanced"&&tab!=="Overview"&&!current.length?"<p>No results in this period.</p>":""}`;
}

function mount(){
 el("stats").insertAdjacentHTML("afterbegin",'<div id="xpStats" class="card xp"></div>');
 el("routineList").classList.add("xp");
 el("exerciseSearch").placeholder="Search name or skill";
 const title=document.querySelector("#templates .templates-hub-card h2");
 title.insertAdjacentHTML("beforeend",'<button type="button" class="xp-create" aria-controls="uiExerciseEditor" aria-expanded="false">＋ New</button>');
 const create=title.querySelector("button"),editor=el("uiExerciseEditor");
 create.onclick=()=>{api.exercises();editor.open=!editor.open;if(editor.open)editor.scrollIntoView({block:"start"})};
 editor.ontoggle=()=>{create.setAttribute("aria-expanded",String(editor.open));create.textContent=editor.open?"Close":"＋ New"};
 const search=el("exerciseSearch").parentElement;
 const filterBox=search.nextElementSibling;
 const strip=document.createElement("div");strip.className="xp-find";
 search.before(strip);strip.append(search,filterBox);
 filterBox.querySelector("summary").textContent="Filters";
 filterBox.querySelector("summary").setAttribute("aria-label","Filters and imports");
 el("exerciseSearch").setAttribute("aria-label","Search exercises, skills or folders");
 el("exerciseTypeFilter").closest("details").insertAdjacentHTML("beforeend",'<div class="xp-fields" id="xpFilters"></div>');
 document.body.insertAdjacentHTML("beforeend",'<dialog class="xp" id="xpSheet" aria-label="Training details"></dialog>');
 const d=el("xpSheet");
 d.oncancel=ev=>{ev.preventDefault();close()};
 window.addEventListener("popstate",()=>{if(d.open){d.close();detailId=""}});
 d.addEventListener("click",ev=>{if(ev.target.closest("[data-action]")&&!ev.target.closest("[data-action=cb-diagram],[data-action=cb-positions]"))close()},true);
 let startY;
 d.addEventListener("touchstart",ev=>{startY=ev.target.closest(".xp-top")?ev.touches[0].clientY:null},{passive:true});
 d.addEventListener("touchend",ev=>{if(startY!=null&&ev.changedTouches[0].clientY-startY>90)close()});
 document.addEventListener("input",ev=>{
 const input=ev.target.closest(".xp-chart input");if(!input)return;
 const root=input.closest(".xp-chart"),index=Number(input.value);
 root.querySelector("output").textContent=JSON.parse(root.dataset.labels)[index];
 root.querySelector(".xp-marker").setAttribute("d","M"+(Number(input.max)?8+284*index/input.max:150)+" 9v124");
 });
 function scrub(ev){
 const svg=ev.target.closest(".xp-chart svg");if(!svg)return;
 const rect=svg.getBoundingClientRect(),input=svg.nextElementSibling;
 input.value=Math.round(((ev.clientX-rect.left)*300/rect.width-8)/284*input.max);
 input.dispatchEvent(new Event("input",{bubbles:true}));
 }
 document.addEventListener("pointerdown",scrub);
 document.addEventListener("pointermove",ev=>{if(ev.buttons)scrub(ev)});
 document.addEventListener("change",ev=>{
 const k=ev.target.dataset.xpField,v=ev.target.value,id=ev.target.dataset.pick;
 if(id){if(ev.target.checked)selected.add(id);else selected.delete(id);library();return}
 if(!k)return;
 if(k==="period"){period=parseInt(v);dashboard();return}
 if(k==="compare"){compare=v;detail(detailId);return}
 if(k==="order")order=v;else filters[k]=v;
 limit=24;library();
 });
 document.addEventListener("click",async ev=>{
 const b=ev.target.closest("[data-xp]");if(!b)return;
 const k=b.dataset.xp,v=b.dataset.value;
 if(k==="close"){close();return}
 if(k==="tab"){tab=v;dashboard();if(tab==="Advanced")api.advanced();return}
 if(k==="detail"){range=0;compare="";raw=false;detail(v);return}
 if(k==="day"){
 const xs=logs().filter(l=>day(l.createdAt)===v);
 sheet(`<h2>${e(v)}</h2><p>${fmt(minutes(xs))} min · ${xs.length} results</p>${xs.map(l=>`<p>${e(l.routineName||byId(l.routineId)?.name)} · ${fmt(score(l))} · ${fmt(Number(l.timeMinutes))} min</p>`).join("")}`);return
 }
 if(k==="zoom"){const big=b.closest(".xp-chart").classList.toggle("big");b.textContent=big?"Shrink":"Expand";return}
 if(["raw","lines","range"].includes(k)){
 if(k==="raw")raw=!raw;else if(k==="lines")lines=!lines;else range=parseInt(v)||0;
 const top=d.scrollTop,big=d.querySelector(".big");detail(detailId);d.scrollTop=top;
 if(big)d.querySelector('[data-xp="zoom"]')?.click();return
 }
 if(k==="restore"){close();await api.bulk("restore",[v]);cache.clear();library();return}
 if(k==="bulk"){
 if(!selected.size)return api.warn("Select exercises first.");
 if(await api.bulk(v,[...selected])){editing=false;selected.clear();cache.clear();el("xpFilters").innerHTML="";library()}return;
 }
 if(k==="star"){api.star(v);library();return}
 if(k==="collection"){coll=v;write("collection90",coll==="Archived"?"All":coll);editing=false;selected.clear()}
 if(k==="select"){editing=!editing;selected.clear()}
 if(k==="skill"){skillSheetOpen=!!b.closest(".xp-skill-sheet");if(skillFilters.has(v))skillFilters.delete(v);else skillFilters.add(v)}
 if(k==="view"){view=view==="Cards"?"List":"Cards";write("view",view)}
 if(k==="reset"){write("collection90","All");skillFilters.clear();coll="All";el("exerciseSearch").value="";for(const f in filters)filters[f]="Any";el("xpFilters").innerHTML="";for(const id of ["exerciseFolderFilter","exerciseImportSourceFilter","exerciseTypeFilter"])el(id).selectedIndex=0}
 if(['skill','reset'].includes(k))write('skills90',[...skillFilters]);
 limit=k==="more"?limit+24:24;library();
 });
}
document.addEventListener("click",event=>{
 const sheet=event.target.closest(".xp-skill-sheet");
 if(!sheet)return;
 if(event.target.closest("summary"))skillSheetOpen=!sheet.open;
 if(event.target.closest(".skillDone88"))sheet.open=skillSheetOpen=false;
});
return {mount,detail,library,dashboard,comparison,advanced:()=>tab==="Advanced",clear(){cache.clear();if(el("xpFilters"))el("xpFilters").innerHTML=""}};
}

