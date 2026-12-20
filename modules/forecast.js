import {successSessions, sessionEvidence, betaPosterior, RETURN_GAP_DAYS} from "./bayesian.js?v=8.8.0";
import {escapeHtml} from "./utils.js?v=8.8.0";

const DAY = 86400000;
const rate = rows => rows.reduce((n,r)=>n+r.score,0) / rows.reduce((n,r)=>n+r.attempts,0);
const pct = n => Number.isFinite(n) ? (100*n).toFixed(1)+"%" : "—";

// This same estimator drives live drill forecasts and historical replay.
// Only completed visits are eligible. The latest 12 bound the replay cost.
export function estimateNext(visits, at) {
  const prior = visits.slice(-12);
  const a = sessionEvidence(prior, at);
  if (a.recentSessions < 2 || a.recentAttempts < 10) return null;
  const posterior = betaPosterior(a.successes, a.attempts);
  return {mean:posterior.mean, effective:a.attempts, baseline:rate(prior.slice(-3))};
}

export function replay(visits) {
  const checks = [];
  const completed = [];
  let cursor = 0;
  // A visit may overlap another. Never use a result recorded at or after
  // the start of the session being predicted, even for equal timestamps.
  for (const visit of [...visits].sort((a,b)=>a.start-b.start)) {
    while (cursor < visits.length && visits[cursor].end < visit.start) completed.push(visits[cursor++]);
    if (completed.length < 2) continue;
    const estimate = estimateNext(completed,visit.start);
    if (!estimate) continue;
    checks.push({...estimate, actual:visit.score/visit.attempts,
      gap:(visit.start-completed.at(-1).end)/DAY, time:visit.start});
  }
  return checks;
}

export function drillForecasts(logs, now = Date.now()) {
  const groups = new Map();
  for (const log of logs) {
    if (!log?.routineId || log.scoring !== "success_rate") continue;
    const pressure = log.sessionType === "pressure" || !!log.pressureEnabled;
    const key = JSON.stringify([String(log.routineId),pressure]);
    if (!groups.has(key)) groups.set(key,{id:log.routineId,pressure,logs:[]});
    groups.get(key).logs.push(log);
  }
  const drills = [];
  for (const group of groups.values()) {
    const visits = successSessions(group.logs, now);
    if (!visits.length) continue;
    const last = visits.at(-1).end;
    const recent = visits.filter(v=>now-v.end < RETURN_GAP_DAYS*DAY);
    const values = recent.slice(-5).map(v=>v.score/v.attempts);
    const mean = values.reduce((a,b)=>a+b,0)/values.length;
    const spread = values.length >= 3 ? Math.sqrt(values.reduce((a,b)=>a+(b-mean)**2,0)/values.length) : null;
    drills.push({id:group.id, name:group.logs.at(-1).routineName, pressure:group.pressure,
      last, age:Math.floor((now-last)/DAY), lifetime:rate(visits), attempts:visits.reduce((n,v)=>n+v.attempts,0),
      sessions:visits.length, recent:recent.length ? rate(recent) : null, recentCount:recent.length,
      spread, next:estimateNext(visits,now), checks:replay(visits)});
  }
  return drills.sort((a,b)=>b.last-a.last);
}

export function checkSummary(checks) {
  if (!checks.length) return null;
  const average = f => checks.reduce((sum,c)=>sum+f(c),0)/checks.length;
  return {n:checks.length, error:average(c=>Math.abs(c.mean-c.actual)),
    baseline:average(c=>Math.abs(c.baseline-c.actual)), expected:average(c=>c.mean), observed:average(c=>c.actual)};
}

function scorecard(checks) {
  const s = checkSummary(checks);
  if (!s) return '<p>No forecasts to check yet. A later session tests the estimate made from earlier sessions.</p>';
  const points = n => (100*n).toFixed(1);
  const bands = Array.from({length:5}, (_,i)=>{
    const part=checkSummary(checks.filter(c=>Math.floor(c.mean*5)===i));
    return part ? '<tr><td>'+pct(part.expected)+'</td><td>'+pct(part.observed)+'</td><td>'+part.n+'</td></tr>' : '';
  }).join("");
  const gaps = [checks.filter(c=>c.gap<7), checks.filter(c=>c.gap>=7)].map((rows,i)=>{
    const part = checkSummary(rows);
    return part ? '<p>'+(i?'7+ days between visits':'Under 7 days')+' · '+part.n+' checks · '+points(part.error)+' points average error</p>' : '';
  }).join("");
  return `<p><strong>${s.n} historical checks</strong> · Average error in percentage points, lower is better.</p>
    <div class="forecast-metrics"><div>Weighted estimate<b>${points(s.error)} pts</b></div><div>Last 3 sessions<b>${points(s.baseline)} pts</b></div></div>
    ${s.n<10?'<p>Fewer than 10 checks. Treat this comparison as preliminary.</p>':''}
    <details><summary>Accuracy by score and time away</summary>
      <p>Each row groups forecasts in a 20-point band. Each visit counts once.</p>
      <table><thead><tr><th>Predicted</th><th>Actual</th><th>Visits</th></tr></thead><tbody>${bands}</tbody></table>${gaps}
    </details>`;
}

export function renderDrillForecasts(logs, nameFor, now = Date.now()) {
  const drills = drillForecasts(logs, now);
  if (!drills.length) return '<div class="analytics-note">Log dated success-rate drills with makes and attempts to see next-session forecasts. Break scores are analysed separately.</div>';
  const cards = drills.map((d,i)=>{
    const title = escapeHtml(nameFor(d.id) || d.name || "Archived exercise");
    const note = d.age >= RETURN_GAP_DAYS ? 'Refresh your baseline. Repeat the same setup on two visits before changing the target.' :
      !d.next ? 'Keep the setup steady. A forecast needs two recent visits and 10 weighted attempts.' :
      d.next.effective < 30 ? 'Early estimate. Keep the setup steady while collecting more results.' :
      'Compare your next result under the same conditions.';
    return `<details class="forecast-drill" ${i===0?"open":""}>
      <summary>${title} · ${d.pressure?"Pressure":"Regular"} · ${d.next?pct(d.next.mean):"Recheck"}</summary>
      <p>Last practised ${new Date(d.last).toLocaleDateString()} · ${d.age} days ago</p>
      <div class="forecast-metrics">
        <div>Lifetime<b>${pct(d.lifetime)}</b>${d.attempts} attempts</div>
        <div>Last 60 days<b>${pct(d.recent)}</b>${d.recentCount} sessions</div>
        <div>Next session<b>${pct(d.next?.mean)}</b>${d.next?d.next.effective.toFixed(1)+" weighted attempts":"Awaiting evidence"}</div>
        <div>Variation<b>${d.spread===null?"—":(d.spread*100).toFixed(1)+" pts"}</b>${d.spread===null?"Needs 3 recent visits":"Last "+Math.min(5,d.recentCount)+" visits"}</div>
      </div><p>${note}</p>${scorecard(d.checks)}</details>`;
  }).join("");
  return `<section class="drill-forecasts"><h3>Next-session accuracy</h3>
    <p>All recorded history through ${new Date(now).toLocaleDateString()} for the selected exercises. Regular and pressure results stay separate.</p>
    ${cards}<details><summary>How these estimates work</summary>
    <p>Lifetime and recent rates divide makes by attempts. Variation is the standard deviation of recent session percentages. Lower values mean more consistent results.</p>
    <p>The estimate uses up to 12 prior sessions. Weight halves every 30 days, with less weight for nearby sessions and two initial makes and misses each. The comparison pools up to three prior sessions.</p>
    <p>Each check uses only visits completed before that session began. Visits without a session ID are grouped by local date. Gaps of 60 days or more pause forecasting. Changes to the exercise setup can affect comparisons.</p>
    </details></section>`;
}
