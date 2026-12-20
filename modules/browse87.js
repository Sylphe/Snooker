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
      if(kind==="plans"){
        const rank=id=>data.pins?.includes(id)?0:1;
        const dates=new Map(data.plans.map(p=>[p.id,Date.parse(p.updatedAt||p.createdAt)||0]));
        options.sort((a,b)=>rank(a.value)-rank(b.value)||dates.get(b.value)-dates.get(a.value));
      }
      if (!query && kind === 'routines') options.sort((a,b) => Number(favs.has(b.value))-Number(favs.has(a.value)) || (recent.get(a.value) ?? Infinity)-(recent.get(b.value) ?? Infinity));
      for (const option of options) { const button = document.createElement('button'); button.type = 'button'; button.className = 'browse87-result'; button.setAttribute('aria-pressed',String(option.value === select.value)); const title = document.createElement('strong'); title.textContent = (kind === 'routines' && favs.has(option.value) ? '★ ' : '') + option.textContent; button.append(title); if (kind === 'plans') { const sub = document.createElement('small'); sub.textContent = names((data.plans || []).find(p => String(p.id) === option.value) || {}).join(' · '); button.append(sub); } button.addEventListener('click', () => { select.value = option.value; select.dispatchEvent(new Event('change', {bubbles:true})); panel.hidden = true; detail.hidden=false;toggle.setAttribute('aria-expanded','false'); input.value = ''; update(); toggle.focus(); }); results.append(button); }
      if (!options.length) results.textContent = 'No matches';
    };
    toggle.addEventListener('click', () => { panel.hidden = !panel.hidden;detail.hidden=!panel.hidden; toggle.setAttribute('aria-expanded',String(!panel.hidden)); if (!panel.hidden) { render(); input.focus(); } });
    input.addEventListener('input', render); select.addEventListener('change', update); new MutationObserver(() => { update(); if (!panel.hidden) render(); }).observe(select, {childList:true, subtree:true}); update();
  }
}
let dataSource=()=>({});
export function enhanceHome88(box,resume){
  if(!box||resume)return;
  const data=dataSource(), host=document.createElement('section');
  host.className='home88-recent';
  const groups=[['Recent plans','planSelect','startSessionBtn',data.plans||[],(data.sessions||[]).slice().reverse().map(x=>x.planId)],['Recent exercises','freeRoutineSelect','startFreeSessionBtn',data.routines||[],(data.logs||[]).slice().reverse().map(x=>x.routineId)]];
  for(const [title,selectId,startId,items,ids] of groups){
    const unique=[...new Set(ids.filter(Boolean).map(String))].map(id=>items.find(x=>String(x.id)===id&&!x.isDeleted)).filter(Boolean).slice(0,3);
    if(!unique.length)continue;
    const group=document.createElement('div'),heading=document.createElement('h3');heading.textContent=title;group.append(heading);
    for(const item of unique){const b=document.createElement('button');b.type='button';b.textContent='▶ '+item.name;b.onclick=()=>{const select=document.getElementById(selectId);if(!select||![...select.options].some(o=>o.value===String(item.id)))return;select.value=String(item.id);select.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById(startId)?.click()};group.append(b)}
    host.append(group);
  }
  if(host.childElementCount)(box.querySelector('.jump87')||box.querySelector('.daily-hero'))?.after(host);
}

