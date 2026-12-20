import {describe84} from "./pockets84.js?v=8.8.0";
export function openTable84({table, save, media = {}, saveMedia, measure, exportTable}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'table84';
  dialog.setAttribute('aria-labelledby', 'table84-title');
  const photos = [['baulk','Baulk corner'],['middle','Middle'],['overview','Overview'],['brand','Brand'],['black','Black end']];
  dialog.innerHTML = `<form method="dialog" class="t84-card"><header><div><span class="t84-eyebrow">TABLE PROFILE</span><h2 id="table84-title">Edit table</h2></div><button formnovalidate value="cancel" class="t84-close" aria-label="Close">×</button></header><div class="t84-body"><label>Table name<input name="name" required></label><div class="t84-grid"><label>Type<input name="type"></label><label>Brand<input name="brand"></label></div><label>Notes<textarea name="info" rows="4"></textarea></label><button type="button" class="t84-secondary" data-dictate>Dictate notes</button><section><h3>Photos & measurements</h3><p>Photos and audio save immediately on this device. Export the table separately to keep the files or share with AI. The full practice backup only includes notes and measurements. For measurements shoot directly overhead with a ruler on the cloth.</p><div class="t84-photos">${photos.map(([key,label]) => `<div class="t84-photo" data-photo="${key}"><div class="t84-preview"><span>${label}</span><img alt="${label} photo" hidden></div><strong>${label}</strong><div class="t84-actions"><label class="t84-upload">Photos<input type="file" accept="image/*"  data-file="${key}"></label><label class="t84-upload">Camera<input type="file" accept="image/*" capture="environment" data-camera="${key}"></label>${["baulk","black","middle"].includes(key)?'<button type="button" data-measure="'+key+'">Measure</button>':""}<button type="button" data-remove="${key}" aria-label="Remove ${label} photo">Remove</button></div><small data-result="${key}"></small></div>`).join('')}</div></section><details><summary>Apply AI table notes</summary><p>Paste a JSON reply with brand and notes. Review the fields before saving.</p><textarea data-response rows="3"></textarea><button type="button" data-apply>Preview in form</button></details><section><h3>Audio note</h3><p>Recording stays on this device. Dictation uses your browser’s speech service and may require internet access.</p><div class="t84-actions"><button type="button" data-record>Record</button><label class="t84-upload">Choose audio<input type="file" accept="audio/*" data-audio></label><button type="button" data-remove="audio">Remove</button></div><audio controls hidden></audio></section><p class="t84-status" role="status" aria-live="polite"></p></div><footer><button type="button" class="t84-secondary" data-export>Export ZIP</button><button type="submit" value="save" class="t84-primary">Save changes</button></footer></form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form'), status = dialog.querySelector('.t84-status');
  for (const key of ['name','type','info','brand']) form.elements[key].value = table[key] || '';
  let busy84=false;let geometry = {...(table.geometry84 || {})}, urls = {}, recorder, stream, recognition;
  const localMedia = {...media};
  function render(key) {
    if (urls[key]) URL.revokeObjectURL(urls[key]);
    const blob = localMedia[key];
    urls[key] = blob instanceof Blob ? URL.createObjectURL(blob) : '';
    if (key === 'audio') { const audio = dialog.querySelector('audio'); audio.hidden = !urls[key]; audio.src = urls[key]; }
    else { const img = dialog.querySelector(`[data-photo="${key}"] img`); img.hidden = !urls[key]; img.src = urls[key]; }
  }
  const patch = () => ({name: form.elements.name.value.trim(), type: form.elements.type.value.trim(), info: form.elements.info.value, brand: form.elements.brand.value.trim(), geometry84: geometry});
  async function persistMedia(key, blob) { if(busy84)throw Error("Wait for the current attachment to finish.");busy84=true;try{await saveMedia(key, blob)}finally{busy84=false} delete geometry[key]; const note=dialog.querySelector('[data-result="'+key+'"]');if(note)note.textContent=""; localMedia[key] = blob; render(key); status.textContent = blob ? 'Media saved.' : 'Media removed.'; }
  for(const [k] of photos)dialog.querySelector('[data-result="'+k+'"]').textContent=describe84(geometry[k]);
  Object.keys(localMedia).filter(k => k === 'audio' || photos.some(p => p[0] === k)).forEach(render);
  dialog.addEventListener('change', async e => { const key = e.target.dataset.camera || e.target.dataset.file || (e.target.hasAttribute('data-audio') ? 'audio' : null); if (!key || !e.target.files[0]) return; try { await persistMedia(key, e.target.files[0]); } catch (err) { status.textContent = `Could not save media: ${err.message || err}`; } e.target.value = ''; });
  dialog.addEventListener('click', async e => {
    const remove = e.target.dataset.remove, mk = e.target.dataset.measure;
    try {
      if(e.target.matches('[data-apply]')){
        const response=JSON.parse(dialog.querySelector('[data-response]').value);
        if(!response||!(typeof response.brand==='string'||typeof response.notes==='string'))throw Error("Expected brand or notes");
        if(typeof response.brand==='string'&&response.brand.trim())form.elements.brand.value=response.brand.trim().slice(0,200);
        if(typeof response.notes==='string')form.elements.info.value=[form.elements.info.value,response.notes.trim().slice(0,4000)].filter(Boolean).join("\n");
        status.textContent="Check the draft and save changes to keep it.";
      }
      if(remove&&localMedia[remove]&&confirm("Remove this attachment and any linked measurement?")) await persistMedia(remove,null);
      if (mk) { if (!localMedia[mk]) { status.textContent = 'Add a photo first.'; return; } status.textContent = 'Measuring…'; const result = await measure(localMedia[mk], mk, geometry[mk]); if (result != null) { geometry = {...geometry, [mk]: result}; await save({geometry84:geometry}); dialog.querySelector(`[data-result="${mk}"]`).textContent = describe84(result); status.textContent = 'Measurement saved.'; } else status.textContent = 'No measurement saved.'; }
      if (e.target.matches('[data-export]')) { if(busy84||recorder?.state==='recording')throw Error('Finish recording or upload first.'); await exportTable({...table, ...patch()}, localMedia); status.textContent = 'Export ready.'; }
      if (e.target.matches('[data-dictate]')) { const Speech = window.SpeechRecognition || window.webkitSpeechRecognition; if (!Speech) { status.textContent = 'Dictation is unavailable on this device.'; return; } recognition = new Speech(); recognition.onresult = event => { form.elements.info.value += (form.elements.info.value ? ' ' : '') + event.results[0][0].transcript; }; recognition.onerror = event => { status.textContent = `Dictation stopped: ${event.error}`; }; recognition.start(); status.textContent = 'Listening…'; }
      if (e.target.matches('[data-record]')) { if (recorder && recorder.state === 'recording') { recorder.stop(); e.target.textContent = 'Record'; return; } if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { status.textContent = 'Recording unavailable. Choose an audio file instead.'; return; } e.target.disabled=true;try{stream = await navigator.mediaDevices.getUserMedia({audio:true});if(!dialog.open){stream.getTracks().forEach(t=>t.stop());return} recorder = new MediaRecorder(stream)}finally{e.target.disabled=false} const input=stream,format=recorder.mimeType; const chunks = []; recorder.ondataavailable = ev => { if (ev.data.size) chunks.push(ev.data); }; recorder.onstop = async () => { input.getTracks().forEach(t => t.stop()); try { await persistMedia('audio', new Blob(chunks, {type: format||chunks[0]?.type||'audio/webm'})); } catch (err) { status.textContent = `Could not save recording: ${err.message || err}`; } }; recorder.start(); e.target.textContent = 'Stop recording'; status.textContent = 'Recording…'; }
    } catch (err) { if(e.target.matches("[data-record]"))stream?.getTracks().forEach(t=>t.stop());status.textContent = `Unable to complete action: ${err.message || err}`; }
  });
  form.addEventListener('submit', async e => { if (e.submitter?.value === 'cancel') return; e.preventDefault(); if(busy84||recorder?.state==="recording"){status.textContent="Finish the recording or upload first.";return} if (!form.reportValidity()) return; try { await save(patch()); dialog.close(); } catch (err) { status.textContent = `Could not save table: ${err.message || err}`; } });
  dialog.addEventListener('close', () => { if (recorder?.state === 'recording') recorder.stop(); stream?.getTracks().forEach(t => t.stop()); recognition?.abort(); Object.values(urls).forEach(URL.revokeObjectURL); dialog.remove(); });
  dialog.showModal();dialog.scrollTop=0;
}
