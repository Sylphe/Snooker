export function kind82(r){
 const n=(r?.name||'').toLowerCase().replace(/[^a-z]+/g,' ').trim();
 if(n==='pink clockwise')return 'pink';
 if(/^blue cann?on colou?rs? (pink|black cushion)/.test(n))return 'blue';
 return n==='high black from cushion'?'black':'';
}
const markers=['Yellow','Green','Brown','Blue','Pink','Black'];
const side=()=>({stages:0,balls:15});
export function init82(d,k){
 if(!d.special82||d.special82.kind!==k)d.special82={kind:k,current:0,best:0,left:side(),right:side(),shots:0,side:"left",bestSide:"left",undo:[]};
 return d.special82;
}
export function render82(r,d){
 const k=kind82(r),s=init82(d,k);
 const btn=(a,t,side='',off=false)=>`<button type="button" data-action="special82" data-op="${a}" data-side="${side}" ${off?'disabled':''}>${t}</button>`;
 let body;
 if(k==='blue')s.sideBest??={left:0,right:0};
 if(k==='black')body=['left','right'].map(key=>{
   const x=s[key],done=!x.balls||x.stages===6;
   return `<div class="s82-side"><strong>${key} · ${x.stages}/6 · ${done?x.stages===6?'Cleared':'Stopped':markers[x.stages]}</strong><span>${x.balls} balls left</span><div>${btn('pot','Pot',key,done)}${btn('miss','Miss · retry',key,done)}</div></div>`;
 }).join('');
 else body=`<div class="s82-numbers"><span>Current <strong>${s.current}</strong></span><span>Best <strong>${s.best}</strong></span></div>
 ${k==='blue'?'<small>Left best · '+s.sideBest.left+' &nbsp; Right best · '+s.sideBest.right+'</small>'+btn('switch','Side · '+s.side+' / Switch & end run'):''}
 <div class="s82-buttons">${btn('pot',k==='pink'?'Pink potted':'Pot + cannon')}${btn('miss','Miss / end run')}</div>`;
 return `<section class="special82"><header><button type="button" data-action="cb-v-end">End / pause</button><h2 id="focusV2Title">${k==='pink'?'Pink clockwise':k==='blue'?'Blue cannons':'High black'}</h2></header>
 <p>${k==='black'?'15 balls per side. Pot to advance, miss to retry. Best possible 12 stages.':k==='pink'?'One per pink. Reverse freely. A miss or moving the white by hand ends the run.':'One per blue pot with the intended cannon. Save the longest run on either side.'}</p>
 ${body}<div class="s82-footer">${btn('undo','Undo','',!s.undo.length)}${btn('save',k==='black'?'Save '+(s.left.stages+s.right.stages)+'/12':'Save best','',!s.shots)}</div>
 <div class="s82-buttons"><button data-action="cb-unrated">No score</button>${btn('manual','Standard entry')}</div></section>`;
}
export function action82(d,op,key){
 const s=d.special82;
 if(op==='undo'){const prev=s.undo.pop();if(prev)Object.assign(s,prev);return}
 if(s.kind==="blue")s.sideBest??={left:0,right:0};
 const {undo,...snapshot}=s;
 if(s.kind==='black'&&(!s[key]?.balls||s[key].stages>=6))return;
 undo.push(JSON.parse(JSON.stringify(snapshot)));if(undo.length>100)undo.shift();
 if(op==='switch'){s.current=0;s.side=s.side==='left'?'right':'left';if(!s.best)s.bestSide=s.side;return}
 s.shots++;
 if(s.kind==='black'){s[key].balls--;if(op==='pot')s[key].stages++}
 else if(op==='pot'){s.current++;if(s.kind==="blue"){s.sideBest??={left:0,right:0};s.sideBest[s.side]=Math.max(s.current,s.sideBest[s.side])}if(s.current>s.best){s.best=s.current;s.bestSide=s.side}}
 else s.current=0;
}
export function detail82(s){
 if(s.kind==='black')return {kind:s.kind,shots:s.shots,left:{...s.left},right:{...s.right}};
 return {kind:s.kind,shots:s.shots,best:s.best,...(s.kind==='blue'?{side:s.bestSide,sideBest:{...s.sideBest}}:{})};
}
