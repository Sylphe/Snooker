const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mean = a => a.length ? a.reduce((s,n)=>s+n,0)/a.length : null;
const fmt = n => n == null ? "—" : n.toFixed(1);
function sessions(logs, routineId) {
  const groups = new Map();
  for (const l of logs) {
    if (String(l.routineId) !== String(routineId)) continue;
    const time = Date.parse(l.createdAt);
    const score = l.normalizedScore == null || l.normalizedScore === '' ? NaN : Number(l.normalizedScore);
    if (!Number.isFinite(time) || !Number.isFinite(score)) continue;
    const key = String(l.sessionId || new Date(time).toISOString().slice(0,10));
    if (!groups.has(key)) groups.set(key,{time, scores:[],left:[],right:[],rawLeft:[],rawRight:[],errors:[]});
    const g = groups.get(key);
    g.time = Math.max(g.time,time);
    g.scores.push(score);
    if(l.mistakeTag && l.errors==null)g.errors.push(1);
    const side = String(l.side || "").toLowerCase();
    if (side === "left") g.left.push(score);
    if (side === "right") g.right.push(score);
    for (const [field,arr] of [["leftSideScore",g.rawLeft],["rightSideScore",g.rawRight],["errors",g.errors]]) {
      if (l[field] != null && l[field] !== "" && Number.isFinite(Number(l[field]))) arr.push(Number(l[field]));
    }
  }
  return [...groups.values()].sort((a,b)=>a.time-b.time);
}
export function baseline79(logs,id){return mean(sessions(logs,id).slice(-5).map(s=>mean(s.scores)))}
export function experiments({root,state,save,routines,logs}) {
  const rows = state.experiments || [];
  const active = routines.filter(r=>!r.isDeleted);
  const title = id => routines.find(r=>String(r.id)===String(id))?.name || "Archived drill";
  root.innerHTML = `<h2>Technical experiments</h2><p class="labMuted">Compare a consistent drill before and after a technique change. Compare the last five eligible sessions with the planned follow-up. Each session has equal weight. Side scores list left then right.</p>
  <form class="labCard" id="experiment-new">
    <h3>New experiment</h3><div class="labGrid">
    <label>Name <input name="name" required maxlength="90"></label>
    <label>Reference drill <select name="routine" required><option value="">Select a drill</option>${active.map(r=>`<option value="${esc(r.id)}">${esc(r.name)}</option>`).join("")}</select></label>
    <label>Planned sessions <input name="count" type="number" min="1" max="50" value="5" required></label></div>
    <label>Technique change <textarea name="change" required maxlength="1000"></textarea></label>
    <button type="submit">Start experiment</button></form>
    <div id="experiment-list">${rows.map((e,i)=>{
      const all = sessions(logs,e.routineId);
      const later = all.filter(s=>s.time > Date.parse(e.startedAt) && (!e.finishedAt || s.time <= Date.parse(e.finishedAt)));
      const follow = later.slice(0,e.count);
      const after = mean(follow.map(s=>mean(s.scores)));
      const baseline = e.baseline ?? null;
      const delta = after == null || baseline == null ? null : after-baseline;
      const side = key => mean(follow.flatMap(s=>s[key]));
      const errors = follow.flatMap(s=>s.errors);
      const rawSide = key => mean(follow.flatMap(s=>s[key]));
      return `<article class="labCard"><h3>${esc(e.name)}</h3><p>${esc(e.change)}</p>
      <p class="labMuted">${esc(title(e.routineId))} · ${e.finishedAt ? "Finished" : "In progress"} · ${follow.length}/${esc(e.count)} sessions</p>
      <div class="labGrid"><div>Baseline <strong>${fmt(baseline)}</strong></div><div>Follow-up <strong>${fmt(after)}</strong></div>
      <div>Change <strong>${delta == null ? "—" : (delta>0?"+":"")+fmt(delta)}</strong></div>
      <div>Side scores (raw) <strong>${fmt(rawSide("rawLeft"))} / ${fmt(rawSide("rawRight"))}</strong></div><div>Side scores (separate logs) <strong>${fmt(side("left"))} / ${fmt(side("right"))}</strong></div></div>
      <p class="labMuted">Reported errors or tagged results ${errors.length ? esc(errors.reduce((a,b)=>a+b,0)) : "—"}</p>
      ${e.finishedAt ? `<p>Conclusion · ${esc(e.conclusion)}</p>` : `<form data-finish="${i}"><label>Conclusion <textarea name="conclusion" maxlength="1500" required></textarea></label><button type="submit">Finish experiment</button></form>`}
      <button class="secondary" type="button" data-delete="${i}">Delete</button></article>`;
    }).join("") || '<p class="labMuted">No experiments yet.</p>'}</div>`;
  const update = next => { if (save({experiments:next})) experiments({root,state:{...state,experiments:next},save,routines,logs}); };
  root.querySelector("#experiment-new").onsubmit = ev => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const routineId = String(f.get("routine"));
    const prior = sessions(logs,routineId).slice(-5);
    update([{id:crypto.randomUUID(),name:String(f.get("name")).trim(),change:String(f.get("change")).trim(),routineId,count:Number(f.get("count")),startedAt:new Date().toISOString(),baseline:mean(prior.map(s=>mean(s.scores)))},...rows]);
  };
  root.querySelectorAll("[data-finish]").forEach(form=>form.onsubmit=ev=>{
    ev.preventDefault();
    const i = Number(form.dataset.finish);
    const conclusion = String(new FormData(form).get("conclusion")).trim();
    if (!conclusion) return;
    update(rows.map((e,j)=>i===j?{...e,conclusion,finishedAt:new Date().toISOString()}:e));
  });
  root.querySelectorAll("[data-delete]").forEach(btn=>btn.onclick=()=>{
    if (confirm("Delete this experiment? Historical scores will be kept.")) update(rows.filter((_,i)=>i!==Number(btn.dataset.delete)));
  });
}

