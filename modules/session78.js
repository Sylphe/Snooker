export function fit78(rows,budget){
 if(!Number.isInteger(budget)||budget<1)throw Error("Enter whole minutes.");
 const order=rows.map((r,i)=>i).sort((a,b)=>Number(!!rows[b].coached)-Number(!!rows[a].coached));
 const allocated=new Map();
 let left=budget;
 for(const i of order){
  if(!left)break;
  const n=Math.min(5,rows[i].minutes,left);
  allocated.set(i,n);left-=n;
 }
 for(const i of order){
  if(!left)break;
  const extra=Math.min(left,rows[i].minutes-allocated.get(i));
  allocated.set(i,allocated.get(i)+extra);left-=extra;
 }
 return rows.flatMap((r,i)=>allocated.has(i)?[{...r,minutes:allocated.get(i)}]:[]);
}
export function openRoute({ rows, index, apply, savePlan, library = [] }) {
  const locked = rows.slice(0, index + 1).map(row => ({ ...row }));
  let future = rows.slice(index + 1).map(row => ({ ...row }));
  const originalBudget = future.reduce((sum, row) => sum + (Number(row.minutes) || 0), 0);
  const dialog = document.createElement('dialog');
  dialog.className = 'session78';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fresh = item => ({ id: item.id, name: item.name, minutes: item.minutes, coached: !!item.coached });
  function render() {
    const total = future.reduce((sum, row) => sum + (Number(row.minutes) || 0), 0);
    dialog.innerHTML = `<header><div><small>YOUR SESSION</small><h2>Session overview</h2></div><button class="s78-close" aria-label="Close">×</button></header>
      <section class="s78-current"><small>NOW PLAYING · LOCKED</small><strong>${esc(rows[index]?.name || 'Current exercise')}</strong><span>Finish this exercise before changes take effect.</span></section>
      <div class="s78-budget"><div><small>REMAINING AFTER CURRENT</small><strong>${total} min</strong></div><span>${total === originalBudget ? 'Original budget' : `${total > originalBudget ? '+' : ''}${total - originalBudget} min vs original`}</span></div>
      <p class="s78-hint">Adjust what comes next. The time above excludes your current exercise.</p>
      <div class="s78-fit"><label>Minutes available after this drill<input id="budget78" type="number" min="1" max="999" value="${total||25}"></label><button id="fit78">Fit to time</button></div><div class="s78-list">${future.length ? future.map((row, i) => `<article><div class="s78-rowhead"><span class="s78-number">${i + 1}</span><div><strong>${esc(row.name)}</strong>${row.coached ? '<small>COACHING INSTRUCTIONS</small>' : ''}</div></div><div class="s78-controls"><label>Minutes <input type="number" min="1" max="999" value="${esc(row.minutes)}" data-minutes="${i}"></label><button data-move="${i}" data-direction="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button data-move="${i}" data-direction="1" ${i === future.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button data-repeat="${i}">Repeat</button><button data-remove="${i}">Remove</button></div><label class="s78-replace">Replace with <select data-replace="${i}"><option value="">Choose exercise</option>${library.map((item, n) => `<option value="${n}">${esc(item.name)}</option>`).join('')}</select></label></article>`).join('') : '<p>No exercises remain. Add one below to continue.</p>'}</div>
      <div class="s78-add"><select class="s78-library" aria-label="Choose an exercise to add"><option value="">Choose exercise</option>${library.map((item, n) => `<option value="${n}">${esc(item.name)} · ${esc(item.minutes)} min</option>`).join('')}</select><button class="s78-add-button">Add exercise</button></div>
      <footer><button class="s78-save">Save as plan</button><button class="s78-apply">Apply changes</button></footer>`;
    dialog.querySelector('#fit78').onclick=()=>{
      const input=dialog.querySelector('#budget78');if(!input.reportValidity()||!input.value)return;
      const proposal=fit78(future,Number(input.value));
      if(Number(input.value)>=total)return alert("All remaining drills already fit.");
      if(confirm("Prioritize coaching drills and keep this order?\n"+proposal.map(x=>x.name+" · "+x.minutes+" min").join("\n")+"\n"+(future.length-proposal.length)+" drills removed. Review before applying.")){future=proposal;render()}
    };
    dialog.querySelector('.s78-close').onclick = () => dialog.close();
    dialog.querySelectorAll('[data-minutes]').forEach(input => input.onchange = () => { const i = Number(input.dataset.minutes), n = Number(input.value); if (Number.isInteger(n) && n >= 1 && n <= 999) { if (n < Number(future[i].minutes) && !confirm('Reduce the time for this exercise?')) { render(); return; } future[i].minutes = n; } render(); });
    dialog.querySelectorAll('[data-move]').forEach(button => button.onclick = () => { const i = Number(button.dataset.move), j = i + Number(button.dataset.direction); [future[i], future[j]] = [future[j], future[i]]; render(); });
    dialog.querySelectorAll('[data-remove]').forEach(button => button.onclick = () => { const i = Number(button.dataset.remove); if (confirm(`Remove ${future[i].name} from the remaining session?`)) { future.splice(i, 1); render(); } });
    dialog.querySelectorAll('[data-repeat]').forEach(button => button.onclick = () => { const i = Number(button.dataset.repeat); future.splice(i + 1, 0, {...future[i]}); render(); });
    dialog.querySelectorAll('[data-replace]').forEach(select => select.onchange = () => { if (select.value === '') return; const i = Number(select.dataset.replace); if (confirm(`Replace ${future[i].name}?`)) future[i] = fresh(library[Number(select.value)]); render(); });
    dialog.querySelector('.s78-add-button').onclick = () => { const select = dialog.querySelector('.s78-library'); if (select.value !== '') { future.push(fresh(library[Number(select.value)])); render(); } };
    dialog.querySelector('.s78-save').onclick = () => { const name = prompt('Name this plan'); if (name && name.trim()) if(savePlan(name.trim(), [...locked, ...future].map(row => ({ ...row })))) alert('Plan saved. Apply changes to update this session.'); };
    dialog.querySelector('.s78-apply').onclick = () => { if (apply(future.map(row => ({ ...row })))) dialog.close(); };
  }
  dialog.addEventListener('close', () => dialog.remove());
  (document.querySelector('#snooker') || document.body).append(dialog);
  render();
  dialog.showModal();
}
