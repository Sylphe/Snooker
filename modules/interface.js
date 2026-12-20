const icons={
coach77:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.8 5.2L8 16l2.8-5.2Z"/>',
practice:'<path d="M3 16 12 3l9 13q1 3-2 3H5q-3 0-2-3Z"/><circle cx="12" cy="10" r="1.2"/><circle cx="9.4" cy="14.7" r="1.2"/><circle cx="14.6" cy="14.7" r="1.2"/>',
today:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
templates:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
stats:'<path d="M4 20V10m8 10V4m8 16v-7" stroke-width="3.3"/>',
data:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
moon:'<path d="M20.7 14.5A9 9 0 0 1 9.5 3.3 9 9 0 1 0 20.7 14.5Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
}
export function icon(name){
  return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
}
export function mountInterface(){
  const by=id=>document.getElementById(id);
  const el=sel=>document.querySelector(sel);
  for(const btn of document.querySelectorAll(".mobile-nav-btn")){
    btn.querySelector(".mobile-nav-icon").innerHTML=icon(btn.dataset.tab);
  }
  for(const b of document.querySelectorAll(".tool77"))b.innerHTML=icon(b.dataset.tab);
  by("themeShortcut").innerHTML=icon("moon")+icon("sun");
  by("themeShortcut").onclick=()=>{
    const select=by("themeModeSelect");
    select.value=document.documentElement.dataset.theme==="light"?"dark":"light";
    select.dispatchEvent(new Event("change",{bubbles:true}));
  };
  const advanced=(target,label,items)=>{
    const more=document.createElement("details");
    more.className="ui-more";
    more.innerHTML="<summary>"+label+"</summary>";
    more.append(...items);
    target.append(more);
    return more;
  };
  const regular=el('[data-practice-panel="regular"]');
  const free=el('.practice-free-card'), plan=el('.practice-start-card');
  regular.prepend(free);
  free.querySelector("h2").innerHTML=icon("target")+"Single exercise";
  plan.querySelector("h2").innerHTML=icon("today")+"Saved plan";
  by("startFreeSessionBtn").innerHTML=icon("play")+"Start exercise";
  by("startSessionBtn").innerHTML="Start plan "+icon("arrow");
  by("startPressureSessionBtn").innerHTML="Start pressure drill "+icon("arrow");
  by("generateAdaptiveSessionBtn").innerHTML="Build Smart Session "+icon("arrow");
  by("saveStartAdaptiveSessionBtn").innerHTML=icon("play")+"Save & start";



  advanced(regular,"More practice options",[by("repeatLastExerciseBtn")]);
  regular.after(by("quickResumeBanner"));
  const builder=by("smartSessionBuilderPanel");
  const groups=Array.from(builder.querySelectorAll(":scope > .grid"));
  const basics=document.createElement("div");
  basics.className="grid two ui-basics";
  groups[0].before(basics);
  for(const id of ["smartProgramme","adaptiveDuration","adaptiveGoal","adaptiveSessionTemplate"]) basics.append(by(id).parentElement);
  const more=advanced(builder,"Focus, intensity & advanced options",groups.concat(by("periodizationOutput")));
  basics.after(more);
  const rec=advanced(builder,"Suggested focus",[by("smartRecommendationBox")]);
  basics.before(rec);
  const actions=by("generateAdaptiveSessionBtn").parentElement;
  const launch=document.createElement("div");
  launch.className="row route-launch";
  launch.append(by("loadAdaptiveSessionBtn"),by("saveStartAdaptiveSessionBtn"));
  actions.after(launch);
  by("loadAdaptiveSessionBtn").textContent="Edit in Plans";
  const pressure=by("pressureRoutineSelect").closest(".card");
  const fine=advanced(pressure,"Pressure rules",[by("pressureSuddenDeathSelect").closest(".grid")]);
  by("startPressureSessionBtn").parentElement.before(fine);
  const editor=by("routineFormTitle").closest(".card");
  const toggle=advanced(editor.parentElement,"+  Create exercise",[editor]);
  toggle.id="uiExerciseEditor";
  toggle.parentElement.prepend(toggle);
  const filters=by("exerciseSearch").closest(".grid");
  const search=by("exerciseSearch").parentElement;
  search.className="ui-search";
  filters.before(search);
  by("exerciseSearch").placeholder="Search exercises";
  const filterPanel=advanced(filters.parentElement,"Filter exercises & manage imports",[filters,el(".legacy-routine-actions"),by("legacyRoutineAuditOutput")]);
  search.after(filterPanel);
  const studio=el(".templates-main-nav");
  const plansLink=el('[data-action="open-library-plans"]');
  studio.insertBefore(plansLink,studio.children[1]);
  studio.children[0].textContent="Exercises";
  studio.children[2].textContent="Console";
  studio.children[3].textContent="Tables";
  studio.children[4].textContent="Skills";
  const heading=el("#plans .templates-hub-card h2");
  heading.textContent=el("#templates .templates-hub-card h2").textContent;
  const newExercise=document.createElement("button");
  newExercise.type="button";newExercise.className="plans-create";newExercise.textContent="＋ New";
  newExercise.onclick=()=>{el("#plans [data-templates-tab=exercises]").click();if(!by("uiExerciseEditor").open)el("#templates .xp-create").click()};
  heading.append(newExercise);
  const plansNav=studio.cloneNode(true);
  plansNav.setAttribute("aria-label","Library sections");
  for(const button of plansNav.children){
    const current=button.dataset.action==="open-library-plans";
    button.classList.toggle("active-subtab",current);
    button.setAttribute("aria-selected",String(current));
    if(!current)button.dataset.action="library-section";
  }
  el("#plans .library-quick-nav").replaceWith(plansNav);
  for(const nav of [studio,plansNav]){
    const more=document.createElement("details");more.className="navMore88";
    more.innerHTML="<summary>More</summary><div></div>";
    for(const node of [...nav.children])if(["routine-studio","skills"].includes(node.dataset.templatesTab))more.lastChild.append(node);
    nav.append(more);
    more.addEventListener("click",ev=>{if(ev.target.closest("button"))more.open=false});
    document.addEventListener("click",ev=>{if(!more.contains(ev.target))more.open=false});
  }
  const stats=el(".stats-internal-nav");
  const groupsInStats=stats.querySelectorAll(".stats-nav-group");
  groupsInStats[0].append(by("statsCoachingBtn"));
  groupsInStats[0].setAttribute("aria-label","Analysis sections");
  groupsInStats[1].remove();
  const other=advanced(stats.parentElement,"More analysis",[...stats.querySelectorAll(".stats-nav-group")].slice(1));
  stats.after(other);
  stats.append(other);
  for(const field of document.querySelectorAll("select[id],input[id],textarea[id]")){
    const label=field.previousElementSibling;
    if(label?.matches("label") && !label.htmlFor) label.htmlFor=field.id;
  }
}

// The cue and pack are drawn locally so the dashboard is available offline.
function cueArt(){
 const colours={red:["#ff7970","#ea3739","#950e20","#460d1d"],white:["#fff","#fbf9e9","#c2d2c7","#657c7a"],black:["#516567","#202d35","#0d151c","#05090c"]};
 const balls=[["red",151,10,19],["red",119,30,19],["red",154,49,20],["red",88,52,19],["red",121,71,20],["red",156,91,21],["black",74,98,21],["white",25,55,22]];
 return `<svg class="cue-art" viewBox="0 0 170 140" aria-hidden="true">
 <defs>${Object.entries(colours).map(([name,c])=>`<radialGradient id="ball-${name}" cx=".34" cy=".23" r=".8">
 <stop stop-color="${c[0]}"/><stop offset=".36" stop-color="${c[1]}"/><stop offset=".84" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></radialGradient>`).join("")}
 <radialGradient id="cast"><stop stop-color="#021411" stop-opacity=".93"/><stop offset=".6" stop-color="#021411" stop-opacity=".56"/><stop offset="1" stop-color="#021411" stop-opacity="0"/></radialGradient></defs>
 <path d="M-50 150L120 -24M-5 159L166 -12" stroke="#ddffda" stroke-opacity=".14" fill="none"/>
 ${balls.map(([,x,y,r])=>`<ellipse cx="${x+4}" cy="${y+10}" rx="${r*1.6}" ry="${r*1.18}" fill="url(#cast)"/>`).join("")}
 ${balls.map(([c,x,y,r])=>`<g transform="translate(${x} ${y}) scale(${r/20})"><circle r="20" fill="url(#ball-${c})"/>
 <path d="M-14 -7Q-12 -14 -3 -15L-4 -11Q-9 -10 -11 -6Z" fill="#fff" opacity=".8"/>
 <ellipse cx="9" cy="-12" rx="3.7" ry="1.5" transform="rotate(22 9 -12)" fill="#fff" opacity=".36"/>
 <path d="M-12 13Q1 23 14 11" fill="none" stroke="#6dffcb" stroke-width="1.3" opacity=".19"/></g>`).join("")}</svg>`;
}
export function todayHero(logs,minutes,hit,resume,next){
 const date=new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"short"});
 const metrics=[["Minutes",Math.round(minutes)],["Drills",new Set(logs.map(l=>l.routineId)).size],["Target hit",hit==null?"—":Math.round(hit)+"%"]];
 return `<div class="daily-hero">${cueArt()}<div class="hero-copy"><div>${date}</div><h2>Today’s practice</h2>
 <button type="button" data-action="open-today-panel">Saved results ${icon("arrow")}</button></div>
 <div class="hero-numbers">${metrics.map(([label,value])=>`<div><b>${value}</b><span>${label}</span></div>`).join("")}</div></div>
 ${resume?`<button id="resumePractice" class="resume-line">Resume · ${next} ${icon("arrow")}</button>`:""}`;
}

export function weekChart(logs){
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {d,minutes:0,count:0}});
 const byDate=new Map(days.map(row=>[row.d.toDateString(),row]));
 for (const log of logs){
   const row=byDate.get(new Date(log.createdAt).toDateString());
   if(row)row.count++;
   if(row)row.minutes+=Math.max(0,Number(log.timeMinutes)||0);
 }
 const max=Math.max(1,...days.map(r=>r.minutes));
 return `<div class="week-copy"><span>Last 7 days</span><strong>${Math.round(days.reduce((n,r)=>n+r.minutes,0))} min</strong><small>${days.filter(r=>r.minutes).length} practice days</small></div><div class="week-days">${days.map(({d,minutes,count})=>`<button type="button" aria-pressed="false" data-day="${d.toLocaleDateString("en-GB",{day:"numeric",month:"short"})}" data-minutes="${Math.round(minutes)}" data-count="${count}" title="${d.toDateString()} · ${Math.round(minutes)} min"><small>${Math.round(minutes)}</small><span><i style="height:${minutes/max*100}%"></i></span><small>${d.toLocaleDateString("en-GB",{weekday:"short"}).slice(0,2)}</small></button>`).join("")}</div>`;
}
