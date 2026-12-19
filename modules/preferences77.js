// Drill preferences are separate from training history.
const defaults77 = Object.freeze({minimal:false,left:false,large:false,sound:false,haptic:false,wake:false,guard:true,tags:true});
const key77 = "snooker.preferences77";
function read77(){
  try { return JSON.parse(localStorage.getItem(key77) || "{}") || {}; }
  catch { return {}; }
}
function write77(value){
  try { localStorage.setItem(key77, JSON.stringify(value)); return true; }
  catch { return false; }
}
function valid77(value){
  return Object.fromEntries(Object.keys(defaults77).filter(k=>typeof value?.[k]==="boolean").map(k=>[k,value[k]]));
}
export function prefs77(id){
  const saved=read77();
  return {...defaults77,...valid77(saved.global),...valid77(saved.drills?.["id:"+String(id)])};
}
const labels77 = {haptic:"Vibration feedback",guard:"Prevent accidental double taps",tags:"Show optional miss tags"};
export function panel77(id){
  const p=prefs77(id);
  return '<fieldset class="preferences77"><legend>Practice preferences for this drill</legend>'+
    Object.entries(labels77).map(([k,label])=>`<label><input type="checkbox" data-pref77="${k}" ${p[k]?"checked":""}> ${label}</label>`).join("")+
    '<button type="button" data-pref77-all>Apply these preferences to all drills</button><span data-pref77-status role="status"></span></fieldset>';
}
let cleanup77;
export function install77(getId,refresh,isLogging){
  cleanup77?.();
  let last="", lastTime=0;
  const status=(el,msg)=>{const s=el.closest(".preferences77")?.querySelector("[data-pref77-status]"); if(s)s.textContent=msg;};
  function change(e){
    const el=e.target, k=el?.dataset?.pref77;
    if(!Object.hasOwn(labels77,k))return;
    const saved=read77(), id="id:"+String(getId());
    saved.drills={...saved.drills,[id]:{...valid77(saved.drills?.[id]),[k]:el.checked}};
    if(!write77(saved)){el.checked=prefs77(getId())[k];status(el,"Could not save preferences.");return;}
    refresh?.();
  }
  function click(e){
    const el=e.target?.closest?.("button,[data-action]");
    if(!el)return;
    if(el.matches("[data-pref77-all]")){
      const saved=read77(), p=prefs77(getId());
      const selected=Object.fromEntries(Object.keys(labels77).map(k=>[k,p[k]]));
      saved.global={...valid77(saved.global),...selected};
      saved.drills=Object.fromEntries(Object.entries(saved.drills||{}).map(([id,v])=>[id,Object.fromEntries(Object.entries(valid77(v)).filter(([k])=>!(k in selected)))]));
      if(write77(saved)){status(el,"Applied to all drills.");refresh?.();}
      else status(el,"Could not save preferences.");
      return;
    }
    if(isLogging && !isLogging())return;
    const action=el.dataset.action;
    const outcome=action==="focus-v2-log-outcome" ? el.dataset.outcome :
      el.id==="pressureMadeBtn" ? "success" : el.id==="pressureMissBtn" ? "miss" :
      action==="focus-v2-undo" || el.id==="pressureUndoBtn" ? "undo" : null;
    if(!outcome || !["success","miss","undo"].includes(outcome))return;
    const p=prefs77(getId()), signature=String(getId())+":"+outcome;
    const now=performance.now();
    if(p.guard && outcome!=="undo" && signature===last && now-lastTime<150 && e.detail!==0){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    last=signature;lastTime=now;
    if(p.haptic)try{navigator.vibrate?.(outcome==="miss"?30:12);}catch{}
  }
  document.addEventListener("change",change);
  document.addEventListener("click",click,true);
  cleanup77=()=>{document.removeEventListener("change",change);document.removeEventListener("click",click,true);};
  return cleanup77;
}
