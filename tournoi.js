/* AnimeDle — tournoi local partagé. */
(() => {
"use strict";
if(document.getElementById("tournoi-launch")) return;
const KEY="animedle-tournoi-10manches-v1";
const HISTORY_KEY="animedle-historique-v1",PROFILES_KEY="animedle-profils-v1";
function newId(){return "t-"+(typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10))}
const normalizeName=name=>String(name||"").trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr");
function storeProfiles(){
 if(!state.active)return;
 try{
  let data;
  try{data=JSON.parse(localStorage.getItem(PROFILES_KEY))}catch{}
  const profiles=Array.isArray(data?.profiles)?data.profiles.filter(profile=>profile&&typeof profile.name==="string"):[];
  let changed=false;
  for(const name of state.names){
   if(profiles.some(profile=>normalizeName(profile.name)===normalizeName(name)))continue;
   if(profiles.length>=100)break;
   profiles.push({name,avatar:"🎮",color:"#87dfb9",bio:"",universe:"",createdAt:Date.now()});changed=true;
  }
  if(changed)localStorage.setItem(PROFILES_KEY,JSON.stringify({version:1,profiles}));
 }catch{}
}
function syncHistory(){
 if(!state.active||!state.id)return;
 try{
  let old;
  try{old=JSON.parse(localStorage.getItem(HISTORY_KEY))}catch{}
  const matches=Array.isArray(old?.matches)?old.matches.filter(m=>m&&typeof m.id==="string"):[];
  const index=matches.findIndex(m=>m.id===state.id);
  if(!state.finished){if(index>=0){matches.splice(index,1);localStorage.setItem(HISTORY_KEY,JSON.stringify({version:1,matches}))}return;}
  const points=totals();
  const entry={id:state.id,date:Date.now(),players:state.names.map((name,i)=>({name,points:points[i]}))};
  if(index>=0)entry.date=matches[index].date;
  if(index>=0)matches[index]=entry;else matches.push(entry);
  localStorage.setItem(HISTORY_KEY,JSON.stringify({version:1,matches:matches.slice(-300)}));
 }catch{}
}

const LIMIT=10;
const validCount=n=>Number.isInteger(n)&&n>=3&&n<=12;
const $=id=>document.getElementById(id);
const blank=(count=4)=>({version:3,id:newId(),count,active:false,finished:false,names:Array(count).fill(""),rounds:Array.from({length:LIMIT},()=>Array(count).fill(false)),round:1});
const validNames=names=>Array.isArray(names)&&validCount(names.length)&&names.every(n=>typeof n==="string"&&n.trim().length>0&&n.trim().length<=22)&&new Set(names.map(n=>n.trim().toLocaleLowerCase("fr"))).size===names.length;
function distinctProfiles(names){
 const keys=names.map(normalizeName);
 return validNames(names)&&keys.every(Boolean)&&new Set(keys).size===names.length;
}
function load(){
 try{
  const data=JSON.parse(localStorage.getItem(KEY));
  if(!data||![1,2,3].includes(data.version)||!Array.isArray(data.names))return blank();
  // Migration conservatrice des tournois à 3 ou 4 joueurs déjà enregistrés.
  const count=data.version===3?data.count:data.names.length;
  if(!validCount(count)||data.names.length!==count||typeof data.active!=="boolean"||
   typeof data.finished!=="boolean"||!Number.isInteger(data.round)||data.round<1||data.round>LIMIT||
   !Array.isArray(data.rounds)||data.rounds.length!==LIMIT||
   data.rounds.some(row=>!Array.isArray(row)||row.length!==count||row.some(value=>typeof value!=="boolean"))||
   (data.active&&!validNames(data.names)))return blank();
  data.version=3;data.count=count;return data;
 }catch{return blank();}
}
let state=load();
if(typeof state.id!=="string"||!state.id)state.id=newId();
const totals=()=>Array.from({length:state.count},(_,i)=>state.rounds.reduce((n,row)=>n+(row[i]?1:0),0));
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}storeProfiles();syncHistory();window.dispatchEvent(new Event("animedle:tournoi-change"));}
const launch=document.createElement("button");
launch.type="button";launch.id="tournoi-launch";launch.className="tournoi-fab";
launch.innerHTML='<span class="tournoi-fab-icon" aria-hidden="true">🏆</span><span class="tournoi-fab-label">Tournoi · 3 à 12 joueurs</span>';
const dialog=document.createElement("dialog");
dialog.className="tournoi-modal";dialog.id="tournoi-modal";dialog.setAttribute("aria-labelledby","tournoi-title");
dialog.innerHTML="\n<div class=\"tournoi-header\">\n <div class=\"tournoi-header-left\"><span class=\"tournoi-emblem\" aria-hidden=\"true\">🏆</span><div><span class=\"tournoi-eyebrow\">MODE MULTIJOUEUR</span><h2 id=\"tournoi-title\">Tournoi à 3–12 joueurs</h2></div></div>\n <button class=\"tournoi-close\" type=\"button\" id=\"tournoi-close\" aria-label=\"Fermer le tableau des scores\">×</button>\n</div>\n<div class=\"tournoi-inner\">\n <section id=\"tournoi-setup\" aria-label=\"Créer un tournoi\">\n  <p class=\"tournoi-copy\">Choisis <strong>3 à 12 prénoms</strong> pour jouer sur le même ordinateur. Vous avez <strong>10 manches</strong> au total, même si vous changez de mini-jeu.</p>\n  <form id=\"tournoi-form\" class=\"tournoi-form\">\n   <div class=\"tournoi-field\"><label for=\"tournoi-count\">Combien de joueurs ?</label>\n    <select id=\"tournoi-count\" class=\"tournoi-select\">\n     <option value=\"3\">3 joueurs</option><option value=\"4\" selected>4 joueurs</option><option value=\"5\">5 joueurs</option><option value=\"6\">6 joueurs</option><option value=\"7\">7 joueurs</option><option value=\"8\">8 joueurs</option><option value=\"9\">9 joueurs</option><option value=\"10\">10 joueurs</option><option value=\"11\">11 joueurs</option><option value=\"12\">12 joueurs</option>\n    </select>\n   </div>\n   <div id=\"tournoi-name-fields\" class=\"tournoi-form\"></div>\n   <p class=\"tournoi-error\" id=\"tournoi-error\" role=\"alert\"></p>\n   <button class=\"tournoi-main-btn\" type=\"submit\">Commencer les 10 manches →</button>\n  </form>\n </section>\n <section id=\"tournoi-match\" hidden aria-label=\"Tableau des scores\">\n  <div class=\"tournoi-meta\"><span id=\"tournoi-round-label\">MANCHE 1 / 10</span><b id=\"tournoi-total-label\">0 point attribué</b></div>\n  <div class=\"tournoi-progress\" id=\"tournoi-progress\" aria-hidden=\"true\"></div>\n  <p class=\"tournoi-help\">Bonne réponse ? Cliquez sur <strong>+1 point</strong> à côté du prénom. Plusieurs joueurs peuvent gagner un point pendant la même manche.</p>\n  <div class=\"tournoi-players\" id=\"tournoi-players\"></div>\n  <div class=\"tournoi-actions\">\n   <button type=\"button\" class=\"tournoi-sub-btn\" id=\"tournoi-prev\">← Précédente</button>\n   <button type=\"button\" class=\"tournoi-main-btn\" id=\"tournoi-next\">Manche suivante →</button>\n  </div>\n  <p class=\"tournoi-note\">Vous décidez quand passer à la manche suivante. Pour corriger un score, cliquez sur « Annuler −1 » ou revenez à une manche précédente.</p>\n </section>\n <section id=\"tournoi-final\" class=\"tournoi-finish\" hidden aria-label=\"Classement final\">\n  <div class=\"tournoi-finish-kicker\">10 / 10 MANCHES TERMINÉES</div>\n  <h3>🏆 Classement final</h3>\n  <p id=\"tournoi-winner\"></p>\n  <ol class=\"tournoi-ranking\" id=\"tournoi-ranking\"></ol>\n  <div class=\"tournoi-finish-actions\">\n   <button type=\"button\" class=\"tournoi-sub-btn\" id=\"tournoi-edit-last\">← Corriger la manche 10</button>\n   <button type=\"button\" class=\"tournoi-main-btn\" id=\"tournoi-new\">Nouveau tournoi →</button>\n  </div>\n </section>\n</div>\n<div class=\"tournoi-reset-wrap\"><span>Scores sauvegardés sur cet ordinateur. <a class=\"tournoi-rank-link\" href=\"./classement.html\">🏅 Voir les profils et le classement local</a></span><button type=\"button\" class=\"tournoi-reset\" id=\"tournoi-reset\">Tout recommencer</button></div>";
document.body.append(launch,dialog);
const setup=$("tournoi-setup"),match=$("tournoi-match"),final=$("tournoi-final");
$("tournoi-count").value=String(state.count);
const fields=$("tournoi-name-fields");
function inputNames(){return [...fields.querySelectorAll("input")].map(x=>x.value.trim());}
function createFields(count,initial=[]){
 const previous=inputNames(),fragment=document.createDocumentFragment();
 for(let i=0;i<count;i++){
  const wrap=document.createElement("div");wrap.className="tournoi-field";
  const label=document.createElement("label");label.htmlFor="tournoi-name-"+i;label.textContent="Joueur "+(i+1);
  const input=document.createElement("input");input.id="tournoi-name-"+i;input.required=true;
  input.type="text";input.maxLength=22;input.autocomplete="off";input.placeholder="Prénom du joueur "+(i+1);
  input.value=(initial[i]||previous[i]||"").slice(0,22);wrap.append(label,input);fragment.append(wrap);
 }
 fields.replaceChildren(fragment);
}
createFields(state.count,state.active?state.names:[]);
$("tournoi-count").addEventListener("change",()=>{const n=Number($("tournoi-count").value);if(validCount(n))createFields(n)});
const rename=document.createElement("button");rename.type="button";rename.className="tournoi-reset";
rename.textContent="Renommer les joueurs";$("tournoi-reset").before(rename);
rename.addEventListener("click",()=>{
 if(!state.active)return;
 const proposed=[];
 for(let i=0;i<state.count;i++){
  const value=window.prompt("Prénom du joueur "+(i+1)+" :",state.names[i]);
  if(value===null)return;
  proposed.push(value.trim());
 }
 if(!distinctProfiles(proposed)){window.alert("Les prénoms doivent être différents (22 caractères max).");return}
 state.names=proposed;save();render();
});
function renderButton(){
 const label=!state.active?"Tournoi · 3 à 12 joueurs":state.finished?"Classement final":"Tournoi · "+state.round+"/"+LIMIT+" ("+state.count+" joueurs)";
 launch.querySelector(".tournoi-fab-label").textContent=label;
 launch.setAttribute("aria-label","Ouvrir le tableau des scores : "+label);
}
function renderPlayers(){
 const scores=totals(),frag=document.createDocumentFragment();
 for(let i=0;i<state.count;i++){
  const credited=state.rounds[state.round-1][i];
  const item=document.createElement("div");
  item.className="tournoi-person"+(credited?" won":"");
  const person=document.createElement("div");person.className="tournoi-person-info";
  const avatar=document.createElement("span");avatar.className="tournoi-avatar";avatar.textContent=state.names[i].slice(0,1).toLocaleUpperCase("fr");
  const info=document.createElement("div");
  const name=document.createElement("span");name.className="tournoi-person-name";name.textContent=state.names[i];
  const count=document.createElement("span");count.className="tournoi-person-points";
  const strong=document.createElement("strong");strong.textContent=scores[i];
  count.append(strong,document.createTextNode(" point"+(scores[i]>1?"s":"")));
  info.append(name,count);person.append(avatar,info);
  const b=document.createElement("button");b.type="button";b.className="tournoi-add";b.dataset.player=String(i);
  b.textContent=credited?"Annuler −1":"+1 point";
  b.setAttribute("aria-label",(credited?"Retirer le point de ":"Donner un point à ")+state.names[i]+" pour cette manche");
  item.append(person,b);frag.append(item);
 }
 $("tournoi-players").replaceChildren(frag);
}
function renderFinish(){
 const data=state.names.map((name,index)=>({name,index,points:totals()[index]})).sort((a,b)=>b.points-a.points||a.index-b.index);
 const max=data[0].points,leaders=data.filter(p=>p.points===max);
 $("tournoi-winner").textContent=leaders.length===1?
  "Bravo "+leaders[0].name+" ! "+max+" point"+(max===1?"":"s")+" sur 10 manches.":
  "Égalité en tête : "+leaders.map(p=>p.name).join(", ")+" — "+max+" point"+(max===1?"":"s")+".";
 const fragment=document.createDocumentFragment();
 let rank=0;
 for(let i=0;i<data.length;i++){
  if(i===0||data[i].points!==data[i-1].points)rank=i+1;
  const li=document.createElement("li");li.className="tournoi-rank";
  const med=document.createElement("span");med.className="tournoi-medal";med.textContent=["🥇","🥈","🥉"][rank-1]||String(rank);
  const name=document.createElement("span");name.className="tournoi-rankname";name.textContent=data[i].name;
  const score=document.createElement("span");score.className="tournoi-rankpoints";
  const strong=document.createElement("b");strong.textContent=data[i].points;
  score.append(strong,document.createTextNode(" pt"+(data[i].points>1?"s":"")));
  li.append(med,name,score);fragment.append(li);
 }
 $("tournoi-ranking").replaceChildren(fragment);
}
function render(){
 renderButton();
 setup.hidden=state.active;
 match.hidden=!state.active||state.finished;
 final.hidden=!state.active||!state.finished;
 $("tournoi-reset").hidden=!state.active;
 rename.hidden=!state.active;
 if(!state.active)return;
 if(state.finished){renderFinish();return;}
 $("tournoi-round-label").textContent="MANCHE "+state.round+" / "+LIMIT;
 const n=state.rounds.flat().filter(Boolean).length;
 $("tournoi-total-label").textContent=n+" point"+(n>1?"s":"")+" attribué"+(n>1?"s":"");
 const frag=document.createDocumentFragment();
 for(let i=1;i<=LIMIT;i++){
  const el=document.createElement("span");
  el.className="tournoi-dot"+(i<state.round?" done":i===state.round?" now":"");
  frag.append(el);
 }
 $("tournoi-progress").replaceChildren(frag);
 $("tournoi-prev").disabled=state.round<=1;
 $("tournoi-next").textContent=state.round===LIMIT?"Voir le classement 🏆":"Manche suivante →";
 renderPlayers();
}
$("tournoi-form").addEventListener("submit",e=>{
 e.preventDefault();
 if(state.active)return;
 const count=Number($("tournoi-count").value),names=inputNames();
 if(!validCount(count)||names.length!==count||!distinctProfiles(names)){$("tournoi-error").textContent="Indique "+count+" prénoms différents (22 caractères maximum).";return;}
 state=blank(count);state.active=true;state.names=names;
 $("tournoi-error").textContent="";
 save();render();
});
$("tournoi-players").addEventListener("click",e=>{
 const b=e.target.closest("button[data-player]");
 if(!b||!state.active||state.finished)return;
 const i=Number(b.dataset.player);
 if(!Number.isInteger(i)||i<0||i>=state.count)return;
 state.rounds[state.round-1][i]=!state.rounds[state.round-1][i];
 save();render();
});
$("tournoi-next").addEventListener("click",()=>{
 if(!state.active||state.finished)return;
 if(state.round>=LIMIT)state.finished=true;else state.round++;
 save();render();
});
$("tournoi-prev").addEventListener("click",()=>{
 if(!state.active||state.finished||state.round<=1)return;
 state.round--;save();render();
});
$("tournoi-edit-last").addEventListener("click",()=>{
 if(!state.active||!state.finished)return;
 state.finished=false;state.round=LIMIT;save();render();
});
function reset(){
 if(state.active&&!window.confirm("Effacer ce tournoi et les scores des "+state.count+" joueurs ?"))return;
 const count=state.count;state=blank(count);save();
 $("tournoi-count").value=String(count);createFields(count,[]);
 for(const field of fields.querySelectorAll("input"))field.value="";
 $("tournoi-error").textContent="";render();
}
$("tournoi-reset").addEventListener("click",reset);
$("tournoi-new").addEventListener("click",reset);
$("tournoi-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
launch.addEventListener("click",()=>{
 render();
 if(typeof dialog.showModal==="function")dialog.showModal();
 else dialog.setAttribute("open","");
});
window.addEventListener("storage",e=>{if(e.key===KEY){state=load();render();}});
if(state.active)save();
render();
})();
