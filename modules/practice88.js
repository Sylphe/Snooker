const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-action="${a}" ${extra}>${t}</button>`
const gear='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg>'
export function page88({title,subtitle,state,content,action='',settings=false,plan=false}){
 const head=settings?btn('focus-v2-toggle-settings','‹','nav88','aria-label="Return to practice"'):'<span></span>'
 return `<div class="practice88"><header class="top88">${head}<div>${plan&&!settings?btn("plan88",esc(subtitle)+" ⌄","plan88"): '<small>'+esc(subtitle)+'</small>'}<h1 id="focusV2Title">${esc(title)}</h1></div>${settings?btn('focus-v2-toggle-settings','Done','done88'):btn('focus-v2-toggle-settings',gear,'nav88','aria-label="Practice preferences"')}</header>
 ${settings?'':`<nav class="tabs88" aria-label="Practice steps">${[['pre-shot','Setup'],['logging','Log'],['review','Review']].map(([key,title])=>btn('focus-v2-state',title,'',`data-state="${key}" aria-pressed="${state===key}"`)).join('')}</nav>`}
 <div class="body88">${content}</div>
 ${settings?'':`<footer class="dock88">${btn('cb-v-end','Session options','options88')}${action}</footer>`}</div>`
}
export function setup88(r,d,minutes,preview,table,details){
 return `<section class="prep88">${preview}
 ${r.description?'<p>'+esc(r.description)+'</p>':''}
 <div class="rules88"><small>How to score</small><p>${esc(r.scoringRuleText||({success_rate:"Enter makes and total attempts.",highest_break:"Enter your best break. Average and lowest are optional."}[r.scoring]||"Enter your result after practice."))}</p></div>
 <div class="facts88">${[minutes?esc(minutes)+' min':'',d.attempt?esc(d.attempt)+' attempts':''].filter(Boolean).join(' · ')}</div>
 <label class="table88">Playing on<select id="focusV2TableSelect">${table}</select></label>${details}</section>`
}
export function review88({logs,other,routine,best,active}){
 const card=l=>`<article class="result88"><div><strong>${esc(l.routineName||routine.name)}</strong><small>${esc(l.timeMinutes)} min${l.attemptsUnknown?"":" · "+esc(l.effectiveAttempts||l.attempts)+" attempts"}</small></div>${btn("edit88","Edit","",`data-id="${esc(l.id)}"`)}
 <div class="values88">${[[l.scoring==='highest_break'?'Best':l.scoring==='success_rate'?'Makes':'Score',l.score],['Average',l.averageBreak],['Lowest',l.lowestBreak]].filter(([,v])=>v!==''&&v!=null).map(([k,v])=>'<span><b>'+esc(v)+'</b>'+k+'</span>').join('')}</div></article>`
 return `<section class="review88 focus-v2-review"><small>This exercise</small>${logs.length?logs.map(card).join(''):'<p>No result saved yet. Your draft stays in Log.</p>'}
 ${best!=null?'<p>Previous best · '+esc(best)+'</p>':''}
 ${logs.length&&!active?btn('focus-v2-repeat-attempt','Repeat exercise'):''}
 ${other.length?'<details><summary>Other results this session · '+other.length+'</summary>'+other.map(card).join('')+'</details>':''}
 ${logs.length||other.length?btn('focus-v2-open-reflection','Add optional reflection'):''}</section>`
}
export function preferences88(d,p,options){
 const modes={minimal:['Essential','Just the result'],standard:['Standard','Score & best'],coaching:['Coaching','History & cues']}
 const select=(key,label,values)=>`<label>${label}<select data-flow="${key}">${Object.entries(values).map(([k,v])=>`<option value="${k}" ${p[key]===k?'selected':''}>${v}</option>`).join('')}</select></label>`
 return `<section class="prefs88 focus-v2-settings-panel"><small>Display</small><div class="density88">${Object.entries(modes).map(([key,[label,hint]],i)=>btn('focus-v2-intensity',`<i aria-hidden="true">${['━','━ ·','▂▅▃▆','◎ ━'][i]}</i><b>${label}</b><span>${hint}</span>`,'',`data-mode="${key}" aria-pressed="${key===(d.intensityMode==='analytical'?'coaching':d.intensityMode)}"`)).join('')}</div>
 ${select('behavior','After saving',{Session:'Next drill or finish',Guided:'Review',Continuous:'Repeat'})}
 ${select('inputs','Scoring',{Numeric:'Manual entry',Automatic:'Live tracking'})}
 ${select('timer88','Start timer',{auto:'When logging starts',manual:'Manually'})}
 ${select('awake','Keep screen awake',{On:'On',Off:'Off'})}
 ${select('sound','Feedback',{Off:'Silent',On:'Sound',Vibrate:'Vibration'})}
 ${select('hand','Scoring hand',{Right:'Right',Left:'Left'})}
 <details class="flow-options"><summary>Advanced options</summary>${options}</details></section>`
}
