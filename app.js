"use strict";
const $ = id => document.getElementById(id);
const all = categories.flatMap(c=>c.questions.map((question,i)=>({id:c.id+"-"+i,question,cat:c.id})));
const byId = Object.fromEntries(all.map(q=>[q.id,q]));
const byCat = Object.fromEntries(categories.map(c=>[c.id,c]));
const key = "reub-liv-questions-v1";
function readState(){try{return JSON.parse(localStorage.getItem(key))||{}}catch(e){return {}}}
const persisted = readState();
let favorites = new Set(Array.isArray(persisted.favorites)?persisted.favorites.filter(id=>byId[id]):[]);
let decks = persisted.decks&&typeof persisted.decks==="object"&&!Array.isArray(persisted.decks)?persisted.decks:{};
let selected = ["all","favorites",...categories.map(c=>c.id)].includes(persisted.selected)?persisted.selected:"all";
if(selected==="favorites"&&!favorites.size) selected="all";
let view="play", toastTimer;
function persist(){try{localStorage.setItem(key,JSON.stringify({favorites:[...favorites],decks,selected}))}catch(e){}}
function pool(id){return id==="all"?all.map(q=>q.id):id==="favorites"?[...favorites]:all.filter(q=>q.cat===id).map(q=>q.id)}
function shuffle(items,avoid){const a=items.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a.length>1&&a[0]===avoid)[a[0],a[1]]=[a[1],a[0]];return a}
function deckFor(id){
 const allowed=pool(id), old=decks[id];
 if(!old||!Array.isArray(old.order)||old.order.length!==allowed.length||new Set(old.order).size!==allowed.length||old.order.some(item=>!allowed.includes(item))||!Number.isInteger(old.pos)||old.pos<0||old.pos>=old.order.length){
  decks[id]={order:shuffle(allowed),pos:0};
 }
 return decks[id];
}
function current(){const d=deckFor(selected);return byId[d.order[d.pos]]}
function make(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el}
function toast(message){clearTimeout(toastTimer);$("toast").textContent=message;$("toast").classList.add("show");toastTimer=setTimeout(()=>$("toast").classList.remove("show"),1800)}
function renderPicker(){
 const opts=[{id:"all",name:"Shuffle all",emoji:"✦",questions:all},...categories];
 if(favorites.size)opts.push({id:"favorites",name:"Saved favorites",emoji:"♥",questions:[...favorites]});
 if(selected==="favorites"&&!favorites.size)selected="all";
 $("pick").replaceChildren(...opts.map(c=>{const o=make("option",null,c.name+" · "+c.questions.length);o.value=c.id;return o}));
 $("pick").value=selected;
 $("select-icon").textContent=opts.find(c=>c.id===selected).emoji;
}
function renderPlay(){
 renderPicker();
 const d=deckFor(selected), q=byId[d.order[d.pos]];
 if(!q){selected="all";return renderPlay()}
 const c=byCat[q.cat];$("card").style.setProperty("--category",c.color);
 $("card-category").textContent=c.emoji+"  "+c.name;
 $("question").textContent=q.question;
 $("question").classList.toggle("long",q.question.length>108);
 $("hint").textContent=q.cat==="quick"?"3 seconds — go!":q.cat==="rank"?"Compare your lists":q.cat==="would"?"Pick one and tell why":"Both of you answer";
 $("card-number").textContent=(d.pos+1)+" / "+d.order.length;
 $("progress-text").textContent=(d.pos+1)+" of "+d.order.length+" cards";
 $("progress-bar").style.width=((d.pos+1)/d.order.length*100)+"%";
 $("previous").disabled=d.pos===0;
 $("next").firstChild.textContent=d.pos===d.order.length-1?"New shuffle ":"Next question ";
 setHeart($("save"),favorites.has(q.id));
 persist();
}
function setHeart(btn,on){btn.textContent=on?"♥":"♡";btn.setAttribute("aria-pressed",String(on));btn.setAttribute("aria-label",on?"Remove from favorites":"Save question");btn.title=on?"Remove from favorites":"Save question"}
function choose(id){selected=id;switchView("play");renderPlay()}
function next(){
 const d=deckFor(selected);
 if(d.pos<d.order.length-1)d.pos++;else{
  const avoid=d.order[d.pos];decks[selected]={order:shuffle(pool(selected),avoid),pos:0};toast("New shuffle started");
 }
 renderPlay();
}
function previous(){const d=deckFor(selected);if(d.pos>0){d.pos--;renderPlay()}}
function toggleFavorite(id){
 const old=decks.favorites;
 if(favorites.has(id)){
  favorites.delete(id);toast("Removed from favorites");
  if(old&&Array.isArray(old.order)&&old.order.includes(id)){
   const i=old.order.indexOf(id);old.order.splice(i,1);
   old.pos=Math.max(0,Math.min(old.pos-(i<old.pos?1:0),old.order.length-1));
  }
 }else{favorites.add(id);if(old&&Array.isArray(old.order)&&!old.order.includes(id))old.order.push(id);toast("Saved to favorites")}
 if(selected==="favorites"&&!favorites.size)selected="all";
 persist();renderPicker();
 if(view==="play")renderPlay();
 if(view==="saved")renderSaved();
}
function renderCategories(){
 const container=$("category-list");container.replaceChildren();
 const cAll={id:"all",name:"Shuffle all",subtitle:"A little bit of everything",emoji:"✦",color:"#7e3847",questions:all};
 for(const c of [cAll,...categories]){
  const btn=make("button","category-tile"+(c.id==="all"?" all":""));btn.style.setProperty("--tile",c.color);
  const icon=make("span","tile-icon",c.emoji);icon.setAttribute("aria-hidden","true");
  const name=make("span","tile-name",c.name),sub=make("span","tile-sub",c.subtitle),count=make("span","tile-count",c.questions.length+" cards");
  if(c.id==="all"){const copy=make("span","tile-copy");copy.append(name,sub);btn.append(icon,copy,count)}else btn.append(icon,name,sub,count);
  btn.addEventListener("click",()=>choose(c.id));container.append(btn);
 }
}
function renderSaved(){
 const container=$("saved-list");container.replaceChildren();$("saved-count").textContent=favorites.size;$("saved-controls").hidden=!favorites.size;
 if(!favorites.size){const empty=make("div","empty");const heart=make("span","", "♡");heart.setAttribute("aria-hidden","true");empty.append(heart,make("h3","","Nothing saved yet"),make("p","","Tap the heart on any question to keep it here."));container.append(empty);return}
 for(const id of [...favorites].reverse()){
  const q=byId[id], c=byCat[q.cat], row=make("article","saved-item"), content=make("button","saved-content"), heart=make("button","heart");
  content.append(make("span","category-label",c.emoji+"  "+c.name),make("p","",q.question));
  content.addEventListener("click",()=>{selected="favorites";const d=deckFor(selected);d.pos=d.order.indexOf(id);switchView("play");renderPlay()});
  setHeart(heart,true);heart.addEventListener("click",()=>toggleFavorite(id));row.append(content,heart);container.append(row);
 }
}
function switchView(target){
 view=target;
 for(const section of document.querySelectorAll(".view"))section.hidden=section.id!==target;
 for(const b of document.querySelectorAll(".nav-item")){const active=b.dataset.view===target;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}
 if(target==="saved")renderSaved();
 if(target==="play")renderPlay();
 window.scrollTo(0,0);
}
$("total").textContent=all.length;
$("pick").addEventListener("change",e=>choose(e.target.value));
$("next").addEventListener("click",next);
$("previous").addEventListener("click",previous);
$("save").addEventListener("click",()=>{const q=current();if(q)toggleFavorite(q.id)});
$("reshuffle").addEventListener("click",()=>{const q=current();decks[selected]={order:shuffle(pool(selected),q?.id),pos:0};renderPlay();toast("Deck reshuffled")});
$("play-saved").addEventListener("click",()=>choose("favorites"));
for(const b of document.querySelectorAll(".nav-item"))b.addEventListener("click",()=>switchView(b.dataset.view));
$("info").addEventListener("click",()=>$("help").showModal());
$("close-help").addEventListener("click",()=>$("help").close());
$("done").addEventListener("click",()=>$("help").close());
document.addEventListener("keydown",e=>{if(view!=="play"||$("help").open||["INPUT","SELECT","TEXTAREA","BUTTON"].includes(document.activeElement?.tagName))return;if(e.key==="ArrowRight")next();if(e.key==="ArrowLeft")previous()});
renderCategories();renderPlay();
if("serviceWorker" in navigator && location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
