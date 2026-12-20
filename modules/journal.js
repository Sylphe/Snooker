import { uuid } from './utils.js?v=9.0.0';

const topics = ['Alignment','Stance','Bridge','Grip','Cue action','Timing','Concentration','Positional play','Other'];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };

export function journal({root,state,save,routines = [],logs = []}) {
  let editing = null, filter = '';
  const options = (items, selected) => {
    const choices = selected && !items.some(([id])=>String(id) === String(selected)) ? [...items,[selected,'Unavailable reference']] : items;
    return choices.map(([id,label]) => `<option value="${esc(id)}" ${String(id) === String(selected ?? '') ? 'selected' : ''}>${esc(label)}</option>`).join('');
  };
  const routineOptions = () => [['','No exercise'], ...routines.filter(r=>r && r.id).map(r=>[r.id,r.name || r.title || r.id])];
  const choicesByLog = [['','No logged result'], ...logs.filter(l=>l && l.id).map(l=>[l.id,`${l.createdAt ? String(l.createdAt).slice(0,10) : 'Result'} · ${l.routineName || routines.find(r=>r.id===l.routineId)?.name || l.id} · ${l.score??'—'}`])];
  const logOptions=()=>choicesByLog;
  function render() {
    const entries = Array.isArray(state.journal) ? state.journal : [];
    const draft = editing || {};
    const visible = entries.filter(e=>e && (!filter || e.topic === filter)).slice().sort((a,b)=>String(b.date || '').localeCompare(String(a.date || '')) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    root.innerHTML = `<section class="labCard"><h3>Technical journal</h3>
      <form class="journal-form"><div class="labGrid">
      <label>Date<input name="date" type="date" required value="${esc(draft.date || today())}"></label>
      <label>Focus<select name="topic">${options(topics.map(t=>[t,t]),draft.topic || topics[0])}</select></label>
      <label>Exercise<select name="routineId">${options(routineOptions(),draft.routineId)}</select></label>
      <label>Logged result<select name="logId">${options(logOptions(),draft.logId)}</select></label>
      <label>Video reference<input name="video" value="${esc(draft.video)}" placeholder="URL or filename"></label>
      <label>Camera position<input name="camera" value="${esc(draft.camera)}" placeholder="e.g. behind cue"></label>
      </div><label>Notes<textarea name="notes" required rows="4" placeholder="What changed? What did you notice?">${esc(draft.notes)}</textarea></label>
      <div class="labRow"><button type="submit">${editing ? 'Save changes' : 'Add entry'}</button>${editing ? '<button type="button" class="secondary" data-journal="cancel">Cancel</button>' : ''}</div>
      </form></section>
      <section class="labCard"><h3>Journal history</h3><label>Filter by focus<select class="journal-filter">${options([['','All focuses'],...topics.map(t=>[t,t])],filter)}</select></label>
      ${visible.length ? visible.map(e=>`<article class="labCard"><strong>${esc(e.date)} · ${esc(e.topic)}</strong>
      <p style="white-space:pre-wrap">${esc(e.notes)}</p>
      <p class="labMuted">${[e.routineId && 'Exercise: '+(routineOptions().find(([id])=>String(id)===String(e.routineId))?.[1] || e.routineId) || '',e.logId && 'Result: '+(logOptions().find(([id])=>String(id)===String(e.logId))?.[1] || e.logId) || '',e.video && 'Video: '+e.video || '',e.camera && 'Camera: '+e.camera || ''].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="labRow"><button type="button" class="secondary" data-journal="edit" data-id="${esc(e.id)}">Edit</button><button type="button" class="secondary" data-journal="delete" data-id="${esc(e.id)}">Delete</button></div></article>`).join('') : '<p class="labMuted">No entries to show.</p>'}</section>`;
    root.querySelector('.journal-form').onsubmit = event => {
      event.preventDefault();
      const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
      if (!fields.notes.trim()) return;
      const linked=logs.find(l=>String(l.id)===fields.logId);
      if(linked && fields.routineId && fields.routineId!==String(linked.routineId)){alert("Select a result from this exercise or clear the exercise field.");return}
      if(linked && !fields.routineId)fields.routineId=linked.routineId;
      fields.notes = fields.notes.trim();
      const entry = {...draft,...fields,id:editing?.id || uuid(),updatedAt:new Date().toISOString()};
      const next = [entry,...entries.filter(e=>e?.id !== entry.id)];
      if (save({journal:next})) { state.journal = next; editing = null; render(); }
    };
    root.querySelector('.journal-filter').onchange = event => { filter = event.target.value; render(); };
    root.querySelectorAll('[data-journal]').forEach(button => button.onclick = () => {
      const id = button.dataset.id;
      if (button.dataset.journal === 'cancel') editing = null;
      if (button.dataset.journal === 'edit') editing = entries.find(e=>String(e?.id) === id) || null;
      if (button.dataset.journal === 'delete') {
        if (!confirm('Delete this journal entry?')) return;
        const next = entries.filter(e=>String(e?.id) !== id);
        if (!save({journal:next})) return;
        state.journal = next;
        if (String(editing?.id) === id) editing = null;
      }
      render();
      if (editing) root.querySelector('.journal-form')?.scrollIntoView({block:'nearest'});
    });
  }
  render();
}

