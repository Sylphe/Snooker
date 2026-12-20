export function installBrowse87({getData}) {
  dataSource=getData;
  for (const [id, kind, label] of [['planSelect','plans','plan'], ['freeRoutineSelect','routines','exercise']]) {
    const select = document.getElementById(id);
    if (!select || select.dataset.browse87) continue;
    select.dataset.browse87 = 'true'; select.hidden = true;
    const box = document.createElement('div'); box.className = 'browse87';
    const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'browse87-toggle'; toggle.setAttribute('aria-expanded','false');
    const panel = document.createElement('div'); panel.className = 'browse87-panel'; panel.hidden = true;
    const input = document.createElement('input'); input.type = 'search'; input.placeholder = `Search ${label}s`; input.setAttribute('aria-label', `Search ${label}s`);
    const results = document.createElement('div'); results.className = 'browse87-results';
    const detail = document.createElement('div'); detail.className = 'browse87-detail';
    select.insertAdjacentElement('afterend', box); box.append(toggle, panel, detail); panel.append(input, results);
    const names = plan => (plan.routineIds || []).map(id => (getData().routines || []).find(r => String(r.id) === String(id))?.name).filter(Boolean);
    const update = () => { const item = (getData()[kind] || []).find(x => String(x.id) === select.value); toggle.textContent = select.selectedOptions[0]?.textContent || `Choose ${label}`; detail.textContent = kind === 'plans' && item ? (names(item).length + " exercises · "+names(item).slice(0,3).join(" · ")+(names(item).length>3?" …":"")) : ''; };
    detail.addEventListener('click',()=>{const p=getData().plans.find(x=>x.id===select.value);if(!p)return;if(detail.getAttribute('aria-expanded')==='true'){update();detail.setAttribute('aria-expanded','false')}else{detail.textContent=names(p).join(' · ');detail.setAttribute('aria-expanded','true')}});
    if(kind==='plans'){detail.setAttribute('role','button');detail.tabIndex=0;detail.setAttribute('aria-label','Show or hide full plan');detail.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();detail.click()}}}
    const render = () => {
      const data = getData(), query = input.value.trim().toLocaleLowerCase(); results.replaceChildren();
      const favs = new Set((data.favoriteRoutineIds || []).map(String)); const recent = new Map();
      (data.logs || []).slice().reverse().forEach((l,i) => { if (!recent.has(String(l.routineId))) recent.set(String(l.routineId), i); });
      const options = Array.from(select.options).filter(o => o.value && (o.textContent + ' ' + (kind === 'plans' ? names((data.plans || []).find(p => String(p.id) === o.value) || {}).join(' ') : '')).toLocaleLowerCase().includes(query));
      if (query) options.sort((a,b) => { const rank = option => { const name=option.textContent.toLocaleLowerCase(); return name===query?0:name.startsWith(query)?1:name.includes(query)?2:3; }; return rank(a)-rank(b); });
      if(kind==="plans" && !query){
        const rank=id=>data.pins?.includes(id)?0:1;
        const dates=new Map(data.plans.map(p=>[p.id,Date.parse(p.updatedAt||p.createdAt)||0]));
        options.sort((a,b)=>rank(a.value)-rank(b.value)||dates.get(b.value)-dates.get(a.value));
      }
      if (!query && kind === 'routines') options.sort((a,b) => Number(favs.has(b.value))-Number(favs.has(a.value)) || (recent.get(a.value) ?? Infinity)-(recent.get(b.value) ?? Infinity));
      for (const option of options) { const button = document.createElement('button'); button.type = 'button'; button.className = 'browse87-result'; button.setAttribute('aria-pressed',String(option.value === select.value)); const title = document.createElement('strong'); title.textContent = (kind === 'routines' && favs.has(option.value) ? '★ ' : '') + option.textContent; button.append(title); if (kind === 'plans') { const sub = document.createElement('small'); sub.textContent = names((data.plans || []).find(p => String(p.id) === option.value) || {}).join(' · '); button.append(sub); } button.addEventListener('click', () => { select.value = option.value; select.dispatchEvent(new Event('change', {bubbles:true})); panel.hidden = true; detail.hidden=false;toggle.setAttribute('aria-expanded','false'); input.value = ''; update(); toggle.focus(); }); const pinned=homePins(),pin=document.createElement('button');pin.type='button';pin.className='pin90';
 const refresh=()=>{const on=pinned[kind].includes(option.value);pin.textContent=on?'★':'☆';pin.setAttribute('aria-pressed',String(on));pin.setAttribute('aria-label',(on?'Unpin ':'Pin ')+option.textContent)};refresh();
 pin.onclick=()=>{const next=homePins();next[kind]=next[kind].includes(option.value)?next[kind].filter(x=>x!==option.value):[option.value,...next[kind]];try{if(kind==="plans"){if(!dataSource().setPins90(next.plans))return}else localStorage.setItem(homePinKey,JSON.stringify(next));pinned[kind]=next[kind];refresh();const box=document.getElementById("practiceTodayCommand");if(box?.querySelector(".home88-recent")){dataSource().refresh90()}}catch{}};
 const row=document.createElement("div");row.className="find90";row.append(button,pin);results.append(row); }
      if (!options.length) results.textContent = 'No matches';
    };
    toggle.addEventListener('click', () => { panel.hidden = !panel.hidden;detail.hidden=!panel.hidden; toggle.setAttribute('aria-expanded',String(!panel.hidden)); if (!panel.hidden) { render(); input.focus(); } });
    input.addEventListener('input', render); select.addEventListener('change', update); new MutationObserver(() => { update(); if (!panel.hidden) render(); }).observe(select, {childList:true, subtree:true}); update();
  }
}
let dataSource=()=>({});
const homePinKey='snooker.home88.pins';
function homePins(){try{const p=JSON.parse(localStorage.getItem(homePinKey)||'{}');return {plans:dataSource().pins||[],routines:Array.isArray(p.routines)?p.routines:[]}}catch{return {plans:[],routines:[]}}}
export function enhanceHome88(box,resume){
  if(!box||resume)return;
  const data=dataSource(), host=document.createElement('section'), pins=homePins();
  host.className='home88-recent';
  const week=new Date();week.setHours(0,0,0,0);week.setDate(week.getDate()-((week.getDay()+6)%7));
  const total=(data.sessions||[]).filter(s=>{const t=Date.parse(s.startedAt||s.createdAt||'');return t>=week.getTime()&&t<=Date.now()}).length;
  const summary=document.createElement('p');summary.className='home88-week';const recentLogs=(data.logs||[]).filter(l=>Date.parse(l.createdAt)>=week.getTime()&&Date.parse(l.createdAt)<=Date.now());summary.textContent=`This week · ${total} session${total===1?'':'s'} · ${Math.round(recentLogs.reduce((sum,l)=>sum+Number(l.timeMinutes||0),0))} min · ${recentLogs.length} results`;host.append(summary);
  const groups=[['Recent plans','plans','planSelect','startSessionBtn',data.plans||[],(data.sessions||[]).slice().sort((a,b)=>(Date.parse(b.startedAt||b.createdAt)||0)-(Date.parse(a.startedAt||a.createdAt)||0)).map(x=>x.planId)],['Recent exercises','routines','freeRoutineSelect','startFreeSessionBtn',data.routines||[],(data.logs||[]).slice().sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)).map(x=>x.routineId)]];
  for(const [title,kind,selectId,startId,items,ids] of groups){
    const unique=[...new Set([...pins[kind],...ids.filter(Boolean).map(String)])].map(id=>items.find(x=>String(x.id)===String(id)&&!x.isDeleted)).filter(Boolean).slice(0,3);
    if(!unique.length)continue;
    const group=document.createElement('div'),heading=document.createElement('h3');heading.textContent=title;group.append(heading);
    for(const item of unique){const row=document.createElement('div');row.className='home88-row';const b=document.createElement('button');b.type='button';b.textContent='▶ '+item.name;b.onclick=()=>{const select=document.getElementById(selectId);if(!select||![...select.options].some(o=>o.value===String(item.id)))return;select.value=String(item.id);select.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById(startId)?.click()};const pin=document.createElement('button');pin.type='button';pin.className='home88-pin';const id=String(item.id);const updatePin=()=>{const active=pins[kind].includes(id);pin.textContent=active?'★':'☆';pin.setAttribute('aria-label',(active?'Unpin ':'Pin ')+item.name);pin.setAttribute('aria-pressed',String(active))};updatePin();pin.onclick=()=>{pins[kind]=pins[kind].includes(id)?pins[kind].filter(x=>x!==id):[id,...pins[kind]];try{if(kind==="plans"){if(!dataSource().setPins90(pins.plans))return}else localStorage.setItem(homePinKey,JSON.stringify(pins))}catch{return}updatePin();dataSource().refresh90()};row.append(b,pin);group.append(row)}
    host.append(group);
  }
  if(host.childElementCount)(box.querySelector('.jump87')||box.querySelector('.daily-hero'))?.after(host);
}


