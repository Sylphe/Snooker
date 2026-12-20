import {successSessions, RETURN_GAP_DAYS} from "./bayesian.js?v=8.7.0";
import {estimateNext} from "./forecast.js?v=8.7.0";
import {escapeHtml as html} from "./utils.js?v=8.7.0";

const DAY=86400000;
export const modes={
  standard:["Smart session","Follow the selected goal and template."],
  return:["Return assessment","Repeat familiar setups on two visits. Record a fresh baseline before changing targets."],
  plateau:["Plateau practice","Start with a stalled exercise, vary the setup on a related drill, then check transfer."],
  match:["Competition rehearsal","Settle in, practise a key skill, then finish with a match-style test."],
  taper:["Competition tune-up","Keep familiar setups and finish early. Leave the last stretch for rest."]
};

// A second practice day closes the return assessment. A split log cannot advance it.
export function cycleStep(sessions=[]) {
  const stages=[
    {mode:"return",title:"Baseline",purpose:"Use familiar drills to set reference scores."},
    {mode:"standard",title:"Build",purpose:"Train the priorities identified by the selected goal."},
    {mode:"match",title:"Rehearse",purpose:"Finish with a match-style test where available."},
    {mode:"return",title:"Recheck",purpose:"Repeat the first session’s eligible drills and compare your results."}
  ];
  const completed=sessions.filter(s=>s.smartSessionMeta?.cycle && s.smartSessionMeta.sequence?.length &&
    s.smartSessionMeta.sequence.every(r=>s.smartOutcomes?.some(x=>x.id===r.id && x.summary!=="Skipped")))
    .sort((a,b)=>Date.parse(a.endedAt)-Date.parse(b.endedAt));
  const index=completed.length%4;
  const baseline=index ? completed[completed.length-index].smartSessionMeta.sequence.map(r=>r.id) : [];
  const reference=index===3 ? completed[completed.length-index].smartOutcomes.map(({id,actual})=>({id,actual})) : [];
  return {index,...stages[index],baseline,reference};
}

export function chooseMode(choice, logs, daysToMatch, now=Date.now()) {
  if (choice==="match") return daysToMatch!=null && daysToMatch<=1 ? "taper" : "match";
  if (choice!=="auto") return choice;
  const times=logs.map(l=>Date.parse(l.createdAt)).filter(t=>t<=now).sort((a,b)=>b-a);
  if (!times.length) return "standard";
  if (now-times[0]>=RETURN_GAP_DAYS*DAY) return "return";
  const previous=times.find(t=>new Date(t).toDateString()!==new Date(times[0]).toDateString());
  if (previous && times[0]-previous>=RETURN_GAP_DAYS*DAY) return "return";
  return "standard";
}

export function evidenceFor(logs,now=Date.now()) {
  const visits=successSessions(logs.filter(l=>l.scoring==="success_rate" && l.sessionType!=="pressure" && !l.pressureEnabled),now);
  const recent=visits.filter(v=>now-v.end<RETURN_GAP_DAYS*DAY).slice(-6);
  const mean=rows=>rows.reduce((n,r)=>n+r.score/r.attempts,0)/rows.length;
  const flat=recent.length===6 && Math.abs(mean(recent.slice(3))-mean(recent.slice(0,3)))<0.03;
  const expected=estimateNext(visits,now)?.mean;
  return {flat,expected:expected??null,visits:visits.length,history:logs.length};
}

export const totalMinutes=rows=>rows.reduce((n,r)=>n+r.minutes,0);
export function fits(rows,limit) {
  return rows.length>0 && rows.every(r=>Number.isFinite(r.minutes)&&r.minutes>0) &&
    totalMinutes(rows)<=limit && new Set(rows.map(r=>r.key)).size===rows.length &&
    new Set(rows.map(r=>r.canonicalId||r.id)).size===rows.length;
}

export function compose(pool,original,mode,limit,permit=()=>true) {
  const chosen=[];
  const primary=pool.find(r=>r.flat);
  const priority=r=>{
    if(mode==="return" || mode==="taper") return (r.history?100:0)+(r.anchor?20:0)-r.load*3;
    if(mode==="plateau") return r===primary?100:r.skill===primary?.skill?50:r.flat?30:0;
    if(mode==="match") return r.test?50:r.anchor?10:0;
    return 0;
  };
  const advanced=original.map(id=>pool.find(r=>r.id===id)).filter(Boolean);
  const candidates=mode==="standard" && advanced.length ? advanced : [...pool].sort((a,b)=>priority(b)-priority(a));
  for (const row of candidates) {
    if ((mode==="return" || mode==="taper") && row.test && pool.some(x=>!x.test && x.minutes<=limit)) continue;
    const trial=[...chosen,row];
    if(fits(trial,limit) && permit(trial)) chosen.push(row);
  }
  // A density cap can permit a benchmark only once other drills are present.
  if(mode==="match") for (const row of candidates.filter(r=>r.test)){
    const trial=[...chosen,row];
    if(fits(trial,limit) && permit(trial)) chosen.push(row);
  }
  if(mode==="match") chosen.sort((a,b)=>Number(a.test)-Number(b.test)||a.load-b.load);
  if(mode==="return" || mode==="taper") chosen.sort((a,b)=>Number(b.anchor)-Number(a.anchor)||a.load-b.load);
  if(mode==="standard" && !chosen.length){
    const first=pool.find(r=>fits([r],limit)&&permit([r]));
    if(first) chosen.push(first);
  }
  return chosen;
}

export function alternatives(rows,index,pool,limit,permit=()=>true) {
  const current=rows[index];
  if (!current) return [];
  const merit=r=>Number(r.skill===current.skill)*10+Number(r.test===current.test)*3- Math.abs(r.minutes-current.minutes)/10;
  return pool.filter(r=>{
    if (r.key===current.key) return false;
    const trial=rows.slice();
    trial[index]=r;
    return fits(trial,limit)&&permit(trial);
  }).sort((a,b)=>merit(b)-merit(a));
}

export function liveAdvice(rows,index,logs,rating) {
  const row=rows[index];
  if (!row) return null;
  const visits=successSessions(logs.filter(l=>l.routineId===row.id && l.scoring==="success_rate"));
  const attempts=visits.reduce((n,r)=>n+r.attempts,0);
  const actual=attempts?visits.reduce((n,r)=>n+r.score,0)/attempts:null;
  const delta=actual!=null && row.expected!=null ? actual-row.expected : null;
  const tired=Number(rating)>0 && Number(rating)<=2;
  const ease=tired || (attempts>=5 && delta!=null && delta<=-0.15);
  const push=!ease && attempts>=5 && delta!=null && delta>=0.15;
  const next=rows[index+1];
  let suggestion=index+1;
  if (next && (ease||push)) {
    for(let i=index+2;i<rows.length;i++){
      if (ease ? rows[i].load<rows[suggestion].load : rows[i].load>rows[suggestion].load) suggestion=i;
    }
  }
  return {actual,delta,attempts,change:next && suggestion!==index+1 ? suggestion:null,
    reason:tired?"Low session rating. Take a short break.":ease?"Below the estimate. Reset your technique before adding pressure.":push?"Above the estimate. Try a more demanding drill if you feel ready.":"Keep the planned order."};
}

const percent=n=>Math.round(n*100)+"%";
export function outcomeText(row,advice) {
  if (advice.actual==null) return "No comparable accuracy recorded.";
  const result=row.expected==null ? percent(advice.actual)+" recorded · baseline" :
    percent(row.expected)+" expected · "+percent(advice.actual)+" actual";
  if (row.baseline==null) return result;
  const change=Math.round(100*(advice.actual-row.baseline));
  return result+" · "+(change>0?"+":"")+change+" pts vs session 1";
}
export function renderRoute(route) {
  const {rows,pool,limit,mode,permit}=route;
  const [title,detail]=route.cycle ? ["Session "+(route.cycle.index+1)+" of 4 · "+route.cycle.title,route.cycle.purpose+" Complete every drill and save your reflection to advance."] : modes[mode];
  const remaining=Math.round((limit-totalMinutes(rows))*10)/10;
  const intro=mode==="plateau" && !rows.some(r=>r.flat) ?
    "No plateau confirmed across six recent visits. Use this session to check your baseline." : detail;
  return `<section class="smart-route"><h3>${title}</h3>
    <p>${html(intro)}</p>
    <strong>${limit-remaining} of ${limit} min planned · ${remaining} min free</strong>
    ${!rows.length?'<p role="status">No eligible exercise fits. Try more time or adjust the filters.</p>':""}
    ${rows.map((r,i)=>{
      const swaps=alternatives(rows,i,pool,limit,permit);
      const reason=mode==="plateau"&&r.flat?"Flat results across six recent visits":mode==="return"&&r.history?"Compare with your earlier setup":r.test?"Test under pressure":r.anchor?"Check a familiar reference drill":r.reason;
      return `<article><strong>${i+1}. ${html(r.name)} · ${r.minutes} min</strong>
        <p>${html(reason)}${r.expected==null?"":" · Expected accuracy "+percent(r.expected)}</p>
        ${r.setup?'<p>'+html(r.setup)+'</p>':""}
        ${swaps.length?`<label>Swap exercise<select data-smart-swap="${i}" aria-label="Replace ${html(r.name)}">
          <option value="">Keep this exercise</option>${swaps.map(x=>`<option value="${html(x.id)}">${html(x.name)} · ${x.minutes} min${x.skill===r.skill?" · same skill":""}</option>`).join("")}</select></label>`:"<small>No eligible swap fits the remaining time.</small>"}</article>`;
    }).join("")}</section>`;
}
