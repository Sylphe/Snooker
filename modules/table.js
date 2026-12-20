import {cleanDiagram} from "./diagram-data.js?v=8.7.0";
export function canonical(){
 const items=[["white",760,2980],["green",597,2832],["brown",889,2832],["yellow",1181,2832],["blue",889,1784.5],["pink",889,892.25],["black",889,324]].map(([color,x,y])=>({type:"ball",color,x,y}));
 for(let i=0;i<5;i++)for(let j=0;j<=i;j++)items.push({type:"ball",color:"red",x:889+(j-i/2)*53,y:946+i*46});
 return {items};
}
const colors={white:"#fffdf1",green:"#029844",brown:"#96471c",yellow:"#ffd326",blue:"#1262e5",pink:"#ff8bac",red:"#e61431",black:"#101119"};
let serial=0;
export function board(diagram,wide=false){
 const {items}=cleanDiagram(diagram),id="felt"+(++serial);
 const circle=(x,y,r,fill,extra="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
 const layer=(o,i)=>{
  const {type,x,y,x2,y2,kind,r,n,color}=o;
  const gold=kind==="cushion",ink=gold?"#ffe193":"#fff";
  const shape=type==="ball"?circle(x+5,y+8,28,"#00282088")+circle(x,y,26.25,colors[color],'stroke="#0005" stroke-width="3"')+circle(x-8,y-10,8,"#ffffff99")+circle(x,y,56,"transparent"):
  type==="zone"?circle(x,y,r,"#ffdf6938",'stroke="#ffdf80" stroke-width="10" stroke-dasharray="27 15"'):
  type==="step"?circle(x,y,68,"#fff4d8")+`<text x="${x}" y="${y+28}" transform="rotate(${wide?-90:0} ${x} ${y})" text-anchor="middle" fill="#16382f" font-size="82" font-weight="700">${n}</text>`:
  `<path d="M${x} ${y}L${x2} ${y2}" stroke="transparent" stroke-width="72"/><path d="M${x} ${y}L${x2} ${y2}" stroke="${ink}" stroke-width="12" stroke-dasharray="${gold?'38 22':'none'}"/><path transform="translate(${x2} ${y2}) rotate(${Math.atan2(y2-y,x2-x)*180/Math.PI})" d="M0 0L-82 -36L-64 0L-82 36Z" fill="${ink}"/>${gold?circle(x2,y2,24,ink):""}`;
  return `<g data-index="${i}">${shape}</g>`;
 };
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Snooker table" viewBox="0 0 ${wide?"3889 2098":"2098 3889"}">
 <defs><radialGradient id="${id}" r="75%"><stop stop-color="#148361"/><stop offset="1" stop-color="#045642"/></radialGradient></defs>
 <g transform="translate(160 160)"><g data-bed transform="${wide?"translate(3569 0) rotate(90)":""}">
 <rect x="-154" y="-154" width="2086" height="3877" rx="157" fill="#4a2d23" stroke="#241c19" stroke-width="12"/>
 <rect x="-79" y="-79" width="1936" height="3727" rx="78" fill="#10956c" stroke="#b27c48" stroke-width="14"/>
 <rect width="1778" height="3569" fill="url(#${id})" stroke="#013d30" stroke-width="12"/>
 ${[0,1778].flatMap(x=>[0,1784.5,3569].map(y=>circle(x?x+47:-47,y===1784.5?y:y?y+47:-47,103,"#d1ab66")+circle(x,y,76,"#101a17",'stroke="#003226" stroke-width="12"'))).join("")}
 <path d="M0 2832H1778M597 2832A292 292 0 0 0 1181 2832" fill="none" stroke="#efffe7ad" stroke-width="6"/>
 ${canonical().items.slice(1,7).map(p=>circle(p.x,p.y,10,"#fff9")).join("")}
 ${["zone","line","step","ball"].map(t=>items.map((o,i)=>o.type===t?layer(o,i):"").join("")).join("")}
 </g></g></svg>`;
}
