import {escapeHtml, uuid} from './utils.js?v=8.7.0';

export function openScratch({entries = [], save, convert}) {
  const existing = document.getElementById('scratch78');
  if (existing) { existing.focus(); return; }
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  const dialog = document.createElement('dialog');
  dialog.id = 'scratch78';
  dialog.setAttribute('aria-labelledby', 'scratchTitle78');
  const esc = escapeHtml;
  dialog.innerHTML = `
    <div class="labRow"><h2 id="scratchTitle78">Quick practice</h2><button type="button" class="scratchClose" aria-label="Close">Close</button></div>
    <p class="labMuted">Keep a separate note of unplanned practice. Quick entries stay outside scored results.</p>
    <form class="labCard">
      <label>Practice name<input name="name" required maxlength="100" placeholder="e.g. Long pots"></label>
      <div class="labGrid">
        <label>Date<input name="date" type="date" required value="${today}" max="${today}"></label>
        <label>Minutes<input name="minutes" type="number" min="1" step="1" required placeholder="15"></label>
      </div>
      <div class="labGrid">
        <label>Attempts (optional)<input name="attempts" type="number" min="0" step="1"></label>
        <label>Made (optional)<input name="made" type="number" min="0" step="1"></label>
      </div>
      <label>Notes<textarea name="notes" rows="3" maxlength="2000" placeholder="What did you work on?"></textarea></label>
      <label><input name="create" type="checkbox"> Create a Library exercise using these notes as its description</label>
      <p class="scratchStatus" role="status"></p>
      <button type="submit">Save practice</button>
    </form>
    <h3>Recent practice</h3>
    <div class="scratchHistory">${entries.length ? entries.map((e,i) => `
      <article class="labCard">
        <strong>${esc(e.name)}</strong>
        <p class="labMuted">${esc(e.date)} · ${esc(e.minutes)} min${e.attempts != null && e.made != null ? ` · ${esc(e.made)}/${esc(e.attempts)} made` : ''}</p>
        ${e.notes ? `<p>${esc(e.notes)}</p>` : ''}
        ${e.routineId ? '<span class="labMuted">In library</span>' : '<button type="button" class="scratchConvert">Add to library</button>'}
      </article>`).join('') : '<p class="labMuted">No quick practice recorded yet.</p>'}</div>`;
  const form = dialog.querySelector('form');
  const status = dialog.querySelector('.scratchStatus');
  dialog.querySelector('.scratchClose').onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  form.addEventListener('submit', event => {
    event.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim();
    const a = f.attempts.value, m = f.made.value;
    const minutes = Number(f.minutes.value);
    if (!name || !Number.isSafeInteger(minutes) || minutes < 1 || (a === '') !== (m === '') ||
        (a !== '' && (!Number.isSafeInteger(Number(a)) || !Number.isSafeInteger(Number(m)) || Number(a) < 0 || Number(m) < 0 || Number(m) > Number(a)))) {
      status.textContent = 'Enter a name, whole minutes, and both counts with made no greater than attempts.';
      return;
    }
    const entry = {id:uuid(), date:f.date.value, name, minutes, attempts:a === '' ? null : Number(a), made:m === '' ? null : Number(m), notes:f.notes.value.trim()};
    if (save(entry, f.create.checked) === true) dialog.close();
    else status.textContent = 'Practice could not be saved.';
  });
  dialog.querySelectorAll('.scratchConvert').forEach(button => {
    const article = button.closest('article');
    const index = [...dialog.querySelectorAll('.scratchHistory article')].indexOf(article);
    button.onclick = () => {
      if (convert(entries[index].id) === true) {
        const label = document.createElement('span');
        label.className = 'labMuted';
        label.textContent = 'In library';
        button.replaceWith(label);
      } else status.textContent = 'Exercise could not be created.';
    };
  });
  document.body.append(dialog);
  dialog.showModal();
}
