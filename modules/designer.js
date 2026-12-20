import { board, canonical } from './table.js?v=8.7.0';

export function openDesigner({ name, diagram, save }) {
  const copy = value => JSON.parse(JSON.stringify(value));
  let data = copy(diagram && Array.isArray(diagram.items) ? diagram : canonical());
  const original = JSON.stringify(data);
  let history = [], mode = 'move', pending = null, landscape = false, drag = null;
  const dialog = document.createElement('dialog');
  dialog.className = 'designer-dialog';
  dialog.innerHTML = `<div class="designer-shell"><header class="designer-head"><h2></h2><button type="button" data-action="save">Save</button><button type="button" data-action="close" aria-label="Close">×</button></header><div class="designer-tools" aria-label="Diagram tools"></div><div class="designer-board"></div><p class="designer-status" aria-live="polite"></p><div class="designer-actions"><button type="button" data-action="undo">Undo</button><button type="button" data-action="mirror">Mirror</button><button type="button" data-action="rotate">Rotate view</button><button type="button" data-action="clear">Clear</button><button type="button" data-action="reset">Standard rack</button><button type="button" data-action="delete">Delete diagram</button></div></div>`;
  dialog.querySelector('h2').textContent = `Edit diagram${name ? ` · ${name}` : ''}`;
  const tools = dialog.querySelector('.designer-tools');
  const surface = dialog.querySelector('.designer-board');
  const status = dialog.querySelector('.designer-status');
  const modes = [['move','Move'],['white','White'],['red','Red'],['black','Black'],['pink','Pink'],['blue','Blue'],['yellow','Yellow'],['green','Green'],['brown','Brown'],['shot','Arrow'],['cushion','Rail'],['zone','Target'],['step','Step'],['remove','Remove']];
  tools.innerHTML = modes.map(([key,label]) => `<button type="button" class="designer-tool" data-mode="${key}">${label}</button>`).join('');
  const snapshot = () => { history.push(copy(data)); if (history.length > 50) history.shift(); };
  function render() {
    surface.innerHTML = board(data, landscape);
    tools.querySelectorAll('[data-mode]').forEach(button => { button.classList.toggle('active', button.dataset.mode === mode); button.setAttribute('aria-pressed', String(button.dataset.mode === mode)); });
    status.textContent = pending ? 'Tap the end point.' : mode === 'move' ? 'Drag a ball to reposition it.' : mode === 'remove' ? 'Tap an item to remove it.' : mode === 'shot' || mode === 'cushion' ? 'Tap the start and end points.' : `Tap the table to add ${modes.find(item => item[0] === mode)?.[1].toLowerCase()}.`;
    dialog.querySelector('[data-action="undo"]').disabled = !history.length;
  }
  function point(event) {
    const bed = surface.querySelector('[data-bed]');
    const matrix = bed?.getScreenCTM();
    if (!matrix) return null;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: Math.max(0, Math.min(1778, p.x)), y: Math.max(0, Math.min(3569, p.y)) };
  }
  function close() { if (JSON.stringify(data) !== original && !confirm('Discard unsaved diagram changes?')) return; dialog.close(); }
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => dialog.remove());
  tools.addEventListener('click', event => { const button = event.target.closest('[data-mode]'); if (!button) return; mode = button.dataset.mode; pending = null; render(); });
  surface.addEventListener('pointerdown', event => {
    const p = point(event); if (!p) return;
    const element = event.target.closest('[data-index]');
    const index = element ? Number(element.dataset.index) : -1;
    if (mode === 'move') {
      if (data.items[index]?.type !== 'ball') return;
      snapshot(); drag = index; surface.setPointerCapture(event.pointerId); event.preventDefault(); return;
    }
    if (mode === 'remove') { if (data.items[index]) { snapshot(); data.items.splice(index, 1); render(); } return; }
    if(data.items.length>=100){status.textContent='100 items reached. Remove an item first.';return}
    if (mode === 'shot' || mode === 'cushion') {
      if (!pending) { pending = p; render(); return; }
      snapshot(); data.items.push({type:'line', ...pending, x2:p.x, y2:p.y, kind:mode}); pending = null;
    } else {
      snapshot();
      if (mode === 'zone') data.items.push({type:'zone', ...p, r:150});
      else if (mode === 'step') {let n=1;while(data.items.some(item=>item.n===n))n++;if(n>99){history.pop();status.textContent='All 99 steps used.';return}data.items.push({type:'step', ...p, n});}
      else data.items.push({type:'ball', ...p, color:mode});
    }
    render();
  });
  surface.addEventListener('pointermove', event => { if (drag === null) return; const p = point(event); if (p) { Object.assign(data.items[drag], p); render(); } });
  surface.addEventListener('pointerup', () => { drag = null; });
  surface.addEventListener('pointercancel', () => { drag = null; });
  dialog.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action || action==='close') return;
    if (action === 'undo' && history.length) { data = history.pop(); pending = null; }
    if (action === 'mirror') { pending=null; snapshot(); data.items.forEach(item => { item.x = 1778 - item.x; if (item.type === 'line') item.x2 = 1778 - item.x2; }); }
    if (action === 'rotate') landscape = !landscape;
    if (action === 'clear' && confirm('Clear the diagram?')) { snapshot(); data.items = []; pending = null; }
    if (action === 'reset' && confirm('Replace this diagram with the standard rack?')) { snapshot(); data = copy(canonical()); pending = null; }
    if (action === 'delete' && confirm('Delete this diagram?')) { if (save(null) === true) dialog.close(); return; }
    if (action === 'save') { if (save(copy(data)) === true) dialog.close(); return; }
    render();
  });
  dialog.querySelector('[data-action="close"]').addEventListener('click', close);
  document.body.append(dialog); render(); dialog.showModal();
}
