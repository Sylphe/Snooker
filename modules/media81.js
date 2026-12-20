const mediaCache = new Map();
let activeDialog;

export function openMedia({ source, stages = [], index = 0 }) {
  if (activeDialog?.open) activeDialog.close();
  const dialog = document.createElement('dialog');
  dialog.className = 'media81';
  activeDialog = dialog;
  const add = (tag, parent, value) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = String(value);
    parent.append(node);
    return node;
  };
  add('h2', dialog, source.title || 'Local media');
  for (const [label, value] of [['File', source.file], ['Author', source.author], ['Confidence', source.confidence]]) {
    if (value != null) add('p', dialog, `${label}: ${value}`);
  }
  const pickerLabel = add('label', dialog, 'Choose local video or image ');
  const picker = add('input', pickerLabel);
  picker.type = 'file';
  picker.accept = 'video/mp4,video/webm,image/*';
  const status = add('p', dialog);
  status.setAttribute('role', 'status');
  const viewport = add('div', dialog);
  const controls = add('div', dialog);
  const key = String(source.file || source.title || 'local');
  let media;
  let stopAt;
  let selected = index;
  function show(entry) {
    if(media?.tagName==='VIDEO')media.pause();
    viewport.replaceChildren();
    stopAt = undefined;
    if (!entry) return;
    media = add(entry.type.startsWith('video/') ? 'video' : 'img', viewport);
    if (media.tagName === 'VIDEO') {
      media.controls = true;
      media.playsInline = true;
      media.addEventListener('timeupdate', () => {
        if (Number.isFinite(stopAt) && media.currentTime >= stopAt) {
          media.pause();
          stopAt = undefined;
        }
      });
    } else media.alt = source.title || 'Selected image';
    media.src = entry.url;
    if(media.tagName==='VIDEO'&&validTime(stages[selected]?.seconds))seek(stages[selected]);
  }
  const validTime = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  function seek(stage, play = false) {
    if (!media || media.tagName !== 'VIDEO') {
      status.textContent = 'Choose a local video to seek to this stage.';
      return;
    }
    if (!validTime(stage?.seconds)) {
      status.textContent = 'No timestamp is available for this stage.';
      return;
    }
    const video = media;
    const apply = () => {
      if (Number.isFinite(video.duration) && stage.seconds > video.duration) {
        status.textContent = 'This timestamp is beyond the video duration.';
        return;
      }
      stopAt = play && validTime(stage.end) && stage.end > stage.seconds ? stage.end : undefined;
      video.currentTime = stage.seconds;
      if (!status.textContent.startsWith('Filename differs')) status.textContent = '';
      if (play) video.play().catch(() => { status.textContent = 'Playback could not start.'; });
      else video.pause();
    };
    if (video.readyState >= 1) apply();
    else video.addEventListener('loadedmetadata', apply, { once: true });
  }
  const stageButtons = [];
  const play = add('button', controls, 'Play selected stage');
  play.type = 'button';
  play.disabled = !validTime(stages[selected]?.seconds);
  play.addEventListener('click', () => seek(stages[selected], true));
  stages.forEach((stage, i) => {
    const button = add('button', controls, stage.label || `Stage ${i + 1}`);
    button.type = 'button';
    stageButtons.push(button);
    controls.insertBefore(button, play);
    if (i === index) button.setAttribute('aria-current', 'step');
    button.addEventListener('click', () => {
      selected = i;
      stageButtons.forEach(b => b.removeAttribute('aria-current'));
      button.setAttribute('aria-current', 'step');
      play.disabled = !validTime(stage.seconds);
      seek(stage);
    });
  });
  picker.addEventListener('change', () => {
    const file = picker.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/') && !file.type.startsWith('image/')) {
      status.textContent = 'Choose a video or image file.';
      return;
    }
    if (source.file && file.name.toLowerCase() !== String(source.file).split(/[\\/]/).pop().toLowerCase()) {
      status.textContent = 'Filename differs from the reference. Verify this is the intended media.';
    } else status.textContent = '';
    const previous = mediaCache.get(key);
    const entry = { url: URL.createObjectURL(file), type: file.type };
    mediaCache.set(key, entry);
    show(entry);
    if (previous) URL.revokeObjectURL(previous.url);
  });
  show(mediaCache.get(key));
  const close = add('button', dialog, 'Close');
  close.type = 'button';
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (media?.tagName === 'VIDEO') media.pause();
    dialog.remove();
    if (activeDialog === dialog) activeDialog = undefined;
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
