import {matches} from "./matches.js?v=9.0.0";
import {journal} from "./journal.js?v=9.0.0";
import {experiments} from "./experiments.js?v=9.0.0";

const fields={experience:"Playing experience",hand:"Dominant hand",sight:"Sight alignment",practiceBreak:"Best practice break",matchBreak:"Best competitive break",range:"Typical break range",duration:"Preferred session length",availability:"Weekly availability",equipment:"Equipment",conditions:"Playing conditions",strengths:"Strengths",weaknesses:"Weaknesses",objectives:"Current coaching objectives",ambitions:"Long-term ambitions"};
function profile({root,state,save}){
 root.innerHTML='<form class="labCard"><h3>Player profile</h3><p class="labMuted">Only shared in an AI report when you choose to include it.</p><div class="labGrid">'+Object.entries(fields).map(([k,label])=>'<label>'+label+'<textarea rows="2" maxlength="500" name="'+k+'"></textarea></label>').join("")+'</div><button>Save profile</button></form>';
 const form=root.querySelector("form");
 for(const k of Object.keys(fields))form.elements.namedItem(k).value=state.profile?.[k]||"";
 form.onsubmit=e=>{e.preventDefault();save({profile:Object.fromEntries(new FormData(form))})};
}
export function development({state,persist,routines,logs,usableScore,report,start}){
 const dialog=document.createElement("dialog");
 dialog.id="lab75";
 dialog.setAttribute("aria-label","Player development");
 dialog.innerHTML='<header><strong>Player development</strong><button class="secondary" type="button">Close</button></header><nav></nav><div role="status"></div><div class="labBody"></div><button type="button" class="secondary report75">AI practice report</button>';
 document.body.append(dialog);
 const root=dialog.querySelector(".labBody"),nav=dialog.querySelector("nav"),status=dialog.querySelector("[role=status]");
 let dirty=false;
 const discard=()=>!dirty||confirm("Discard unsaved changes?");
 dialog.oncancel=e=>{if(!discard())e.preventDefault()};
 dialog.onclose=()=>dialog.remove();
 dialog.querySelector("header button").onclick=()=>{if(discard())dialog.close()};
 dialog.querySelector(".report75").onclick=()=>{if(discard()){dialog.close();report()}};
 root.oninput=e=>{if(e.target.form){dirty=true;status.textContent=""}};
 function save(change){
  const next={...state,...change};
  if(!persist(next))return false;
  Object.assign(state,change);dirty=false;status.textContent="Saved on this device";dialog.scrollTop=0;return true;
 }
 for(const [key,label,view] of [["matches","Matches",matches],["journal","Journal",journal],["experiments","Experiments",experiments],["profile","Profile",profile]]){
  const button=document.createElement("button");button.textContent=label;button.dataset.view=key;nav.append(button);
  button.onclick=()=>{
   if(!discard())return;
   dirty=false;status.textContent="";
   for(const b of nav.children)b.setAttribute("aria-pressed",String(b===button));
   root.replaceChildren();view({root,state,save,routines,logs:key==='experiments'?logs.filter(usableScore):logs});dialog.scrollTop=0;
  };
 }
 dialog.showModal();(nav.querySelector('[data-view="'+start+'"]')||nav.firstChild).click();
}
