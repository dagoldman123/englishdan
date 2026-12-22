/* Signed: Merlin (Muse, Dan's agent) — 2026-12-18.
   Fix: My Words showed a false "No saved words yet" before the server pull finished.
   How: added a LOADING flag that stays true until the account check/pull settles;
   while loading with no local words, the list/games views show a bilingual
   "Loading your words… / טוען את המילים שלך…" card and the counts show "…" instead of 0.
   A true-empty account still shows "No saved words yet" after loading finishes.
   Note: this live block was ahead of the repo (LINKED / mwLink personal-link logic);
   that logic is preserved, and tools/my-words/mywords.js in dagoldman123/englishdan
   was synced to this exact code as the source of truth. See tools/my-words/CHANGELOG.md.
   Before/after screenshots were shown to Dan and approved before this went live.
   Claude, 2026-12-22: words must always reach the student's account. Failed connections are retried,
   a refused save is no longer shown as saved, and switching students never wipes unsaved words.
   Dan's instructions, do not undo: sign-in stays as is; /preview/ (locked trial),
   /shawn/, homework, and the manually-placed Join button are left alone. */
/* ===== My Words: save words from any card, play games with them, glossary of saved words =====
   Words are kept in this browser and, when the dashboard script has MyWords.gs, in the student's
   account (so they follow the student to any device). Mastery is tracked per word, so words the
   student knows well come up less in the games. Dan can see each student's words and assign new ones. */
(function(){
"use strict";
if(window.__MW)return;window.__MW=1;
const $=s=>document.querySelector(s);
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HEB=()=>typeof window.SITE_LANG==="function"&&window.SITE_LANG()==="he";
/* T: interface text that follows the EN / עב switch. P: questions and set-up prompts, always in Hebrew. */
const T=(en,he)=>HEB()?`<span class="he" dir="rtl" lang="he">${he}</span>`:en;
const Tt=(en,he)=>HEB()?he:en;
const P=he=>`<span class="he" dir="rtl" lang="he">${he}</span>`;
const SH=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const KEY=w=>String(w||"").toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g," ").trim();
const NOW=()=>Date.now();
const say=t=>{try{if(typeof window.speak==="function")return window.speak(t);const u=new SpeechSynthesisUtterance(t);u.lang="en-GB";u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}};
const plain=s=>String(s||"").replace(/\*([^*]+)\*/g,"$1").replace(/`/g,"");

/* ---------- topic tags (for "sort by topic") ---------- */
const TAGS={money:["💰","Money & pay","כסף ושכר"],office:["🏢","Office life","חיי המשרד"],careers:["💼","Jobs & careers","עבודה וקריירה"],
 people:["🤝","People & relationships","אנשים ויחסים"],family:["🏠","Family & home","משפחה ובית"],shopping:["🛍️","Shopping & brands","קניות ומותגים"],
 society:["🌍","Society & education","חברה וחינוך"],travel:["✈️","Travel & the city","נסיעות ועיר"],fun:["🎬","Free time & media","פנאי ובידור"],
 tech:["📱","Technology","טכנולוגיה"],grammar:["📘","Grammar words","מילים לדקדוק"],business:["🦈","Business & start-ups","עסקים ויזמות"],other:["⭐","Other words","מילים נוספות"]};
const TOPIC_TAG=("money money office money money money office office people office careers office money people careers money careers careers society office "+
 "travel people society family people office careers money careers office people society family society travel people people travel family money "+
 "fun shopping shopping shopping fun money fun shopping shopping shopping shopping money office office careers office careers office office family "+
 "society travel office society travel office careers tech tech society").split(" ");
const CAREER_TAG=c=>"c:"+c.id;
const tagInfo=g=>{if(TAGS[g])return TAGS[g];if(g&&g.indexOf("c:")===0){const c=(window.CE_DATA||[]).find(x=>"c:"+x.id===g);if(c)return ["💼",c.name,c.he||c.name];}return TAGS.other;};
const tagName=g=>{const t=tagInfo(g);return t[0]+" "+(HEB()?t[2]:t[1]);};

/* ---------- index of every vocab word in the app, with every place it appears ---------- */
let IDX=null;
function addW(w,he,def,ex,loc){
  w=String(w||"").trim();if(!w)return;const k=KEY(w);
  let e=IDX[k];if(!e)e=IDX[k]={w,he:"",def:"",ex:"",locs:[]};
  if(!e.he&&he)e.he=String(he);if(!e.def&&def)e.def=String(def);
  ex=plain(ex);if(ex&&(!e.ex||(!hasW(e.ex,e.w)&&hasW(ex,e.w))))e.ex=ex;
  if(loc&&!e.locs.some(l=>l.id===loc.id))e.locs.push(loc);
}
function hasW(s,w){return blankOut(s,w)!==null;}
function blankOut(s,w){if(!s)return null;const rx=new RegExp("(^|[^A-Za-z])("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?:s|es|d|ed|ing)?)(?![A-Za-z])","i");const m=rx.exec(s);if(!m)return null;const i=m.index+m[1].length;return {a:s.slice(0,i),w:m[2],b:s.slice(i+m[2].length)};}
function L(id,sec,secHe,name,go,tag,step){return {id,sec,secHe,name,go,tag,step};}
function buildIndex(){
  IDX={};
  /* top-level consts of the main script (visible here by name, not on window) */
  const DATA_=typeof DATA!=="undefined"?DATA:null,LS_=typeof LS!=="undefined"?LS:null,TEN=typeof TENSES!=="undefined"?TENSES:null,
    RL_=typeof RL!=="undefined"?RL:null,R16_=typeof R16!=="undefined"?R16:null,ST16_=typeof ST16!=="undefined"?ST16:null,PIT=typeof PITCHES!=="undefined"?PITCHES:null;
  if(Array.isArray(DATA_))DATA_.forEach(d=>{const tag=TOPIC_TAG[d.id]||"other";
    const l=L("t"+d.id,"In Class Work","עבודה בכיתה",d.title,["topic",d.id,0],tag,"Key Words");
    (d.vocab||[]).forEach(v=>addW(v.w,v.he,v.def,v.ex,l));
    const r=L("tr"+d.id,"In Class Work","עבודה בכיתה",d.title,["topic",d.id,4],tag,"Read");
    (d.tv||[]).forEach(v=>addW(v.w,v.he,v.def,v.ex,r));});
  if(LS_&&Array.isArray(TEN))TEN.forEach(t=>{const x=LS_[t.id];if(!x||!x.k)return;
    const l=L("g"+t.id,"Grammar: the 12 tenses","דקדוק: 12 הזמנים",t.name,["tense",t.id],"grammar","Key Words");
    x.k.forEach(v=>addW(v.w,v.he,v.def,v.ex,l));});
  if(RL_)Object.keys(RL_).forEach(k=>{const R=RL_[k],l=L("r"+k,"Shark Tank","שארק טנק",R.title,["role",k,1],"business","Words + Reading");
    (R.words||[]).forEach(w=>addW(w[0],w[1],w[2],w[3],l));
    const r=R16_&&R16_[k];if(r){[(r.read||{}).w,(r.neww||{}).w].forEach(ws=>(ws||[]).forEach(w=>addW(w[0],w[1],w[2],w[3],l)));}});
  if(Array.isArray(PIT))PIT.forEach((p,i)=>{const s=ST16_&&ST16_[i];
    const a=L("pa"+i,"Shark Tank","שארק טנק",p.n,["pitch",i,2],"business","The Product"),b=L("pb"+i,"Shark Tank","שארק טנק",p.n,["pitch",i,3],"business","The Doubts");
    if(s){(s.A&&s.A.w||[]).forEach(w=>addW(w[0],w[1],w[2],w[3],a));(s.B&&s.B.w||[]).forEach(w=>addW(w[0],w[1],w[2],w[3],b));}
    (p.w||[]).forEach(v=>addW(v.w,v.he,v.def,v.ex,a));});
  const GD=window.GF_DATA;
  if(GD&&GD.U&&GD.L)GD.U.forEach(u=>(u.ls||[]).forEach((x,k)=>{const id=u.n+"."+(k+1),d=GD.L[id];if(!d||!d.voc)return;
    const he=GD.LHE&&GD.LHE[id]&&GD.LHE[id].voc;
    const l=L("f"+id,"Grammar Foundations","יסודות הדקדוק",`Unit ${u.n} · ${x[1]}`,["gf",u.n,k+1],TOPIC_TAG[x[0]]||"other","Key vocabulary");
    d.voc.forEach((v,i)=>addW(v[0],he&&he[i]!=null?he[i]:"",v[2],v[3],l));}));
  const PD=window.PLUS_DATA;
  if(PD&&Array.isArray(DATA_))Object.keys(PD).forEach(id=>{const p=PD[id],d=DATA_[+id];if(!p||!p.w||!d)return;
    const l=L("p"+id,"English+","English+",d.title,["plustopic",+id,0],TOPIC_TAG[+id]||"other","Words");
    p.w.forEach(v=>addW(v[0],v[1],v[2],v[3],l));});
  const CE=window.CE_DATA;
  if(Array.isArray(CE))CE.forEach(c=>(c.lessons||[]).forEach((les,i)=>{if(!les||!les.words)return;
    const l=L("c"+c.id+i,"Career English","אנגלית למקצוע",`${c.name} · ${les.title}`,["career",`lesson-${c.id}-${i+1}`],CAREER_TAG(c),"Words");
    les.words.forEach(w=>addW(w[0],w[1],w[3],w[2],l));}));
  const EM=window.EME_DATA,EMT={basics:"other",travel:"travel",shop:"shopping",sport:"fun"};
  if(Array.isArray(EM))EM.forEach(t=>{const l=L("e"+t.id,"Even More English!","עוד אנגלית!",t.title,["more","topic-"+t.id],(t.id==="shopping"?"shopping":EMT[t.g]||"other"),"Words");
    t.words.forEach(w=>addW(w[0],w[1],w[3],w[2],l));});
  if(Array.isArray(window.SLE_DATA))window.SLE_DATA.forEach(u=>{const l=L("s"+u.id,"Sounds Like English","Sounds Like English",u.title,["sounds",u.id],"other","Words");u.words.forEach(w=>addW(w.w,w.he,"",w.s,l));});
  return IDX;
}
const idx=()=>IDX||buildIndex();
const info=k=>idx()[k]||null;

/* ---------- saved state: browser + student account ---------- */
/* Opened with a personal link, each student has their own drawer in this browser, so on a shared
   device nobody's unsaved words are shown to, or wiped by, someone else. */
const LK=window.LL_LINK||null,OLDKEY="mw_state_v1",SKEY=LK?OLDKEY+":"+LK.s:OLDKEY,EKEY="mw_email";
const readST=k=>{try{const s=JSON.parse(localStorage.getItem(k)||"null");if(s&&s.words)return s;}catch(e){}return null;};
let ST=readST(SKEY)||{words:{}};
let EMAIL="";if(!LK)try{EMAIL=localStorage.getItem(EKEY)||"";}catch(e){}
let SRV=null; /* null = unknown, true = account sync works, false = this browser only */
let LOADING=true; /* until the first account check/pull settles, don't claim there are no words */
let NAME="",SYNC="",IS_T=false;
let LINKED=false; /* true when the dashboard already told us who this is */
const live=()=>Object.keys(ST.words).filter(k=>!ST.words[k].d);
const isSaved=k=>!!(ST.words[k]&&!ST.words[k].d);
function merge(a,b){const out={words:{}};[a,b].forEach(s=>s&&s.words&&Object.keys(s.words).forEach(k=>{const x=s.words[k],y=out.words[k];if(!y||(x.u||0)>(y.u||0))out.words[k]=x;}));return out;}
function store(){try{localStorage.setItem(SKEY,JSON.stringify(ST));}catch(e){}}
const RUN=(fn,...a)=>new Promise((ok,no)=>{try{google.script.run.withSuccessHandler(ok).withFailureHandler(no)[fn](...a);}catch(e){no(e);}});
let saveT=null;
const hasAcc=()=>typeof google!=="undefined"&&!!(google.script&&google.script.run); /* false only on pages with no accounts, like the preview */
const repaint=()=>{if(ACTIVE&&!GAME)render();else paintSync();};
function changed(){store();paintStars();if(SRV&&EMAIL){clearTimeout(saveT);SYNC="wait";saveT=setTimeout(push,500);paintSync();}else if(hasAcc()&&SRV===false)hello();}
function push(){if(!(SRV&&EMAIL))return;clearTimeout(saveT);SYNC="busy";const who=EMAIL,sent=JSON.stringify(ST);
  RUN("mwSave",who,sent).then(r=>{if(!r||!r.ok)throw new Error("not saved");if(who!==EMAIL)return;
    const newer=JSON.stringify(ST)!==sent;if(r.state){ST=merge(ST,JSON.parse(r.state));store();}
    if(newer){SYNC="wait";clearTimeout(saveT);saveT=setTimeout(push,500);}else SYNC="ok";paintSync();})
  .catch(()=>{SYNC="err";paintSync();clearTimeout(saveT);saveT=setTimeout(push,10000);});}
function pull(){if(!(SRV&&EMAIL)){LOADING=false;return Promise.resolve();}
  LOADING=true;
  return RUN("mwLoad",EMAIL).then(r=>{if(!r||!r.ok){if(LINKED||!r||r.error!=="unknown")throw new Error("not loaded");EMAIL="";try{localStorage.removeItem(EKEY);}catch(e){}return;}
    NAME=r.name||"";IS_T=!!r.teacher;const server=r.state?JSON.parse(r.state):{words:{}};const before=JSON.stringify(ST);ST=merge(ST,server);store();
    if(JSON.stringify(merge(server,ST))!==JSON.stringify(server))push();else SYNC="ok";if(before!==JSON.stringify(ST)){paintStars();if(ACTIVE)render();}})
    .then(()=>{LOADING=false;if(ACTIVE&&!GAME)render();},e=>{LOADING=false;if(ACTIVE&&!GAME)render();throw e;});}
/* Words this browser kept before each student had a drawer: moved in once, and only for the student they belong to */
function adoptOld(email){const old=LK&&readST(OLDKEY);if(!old)return;let own="",em="";
  try{own=localStorage.getItem("mw_owner")||"";em=localStorage.getItem(EKEY)||"";}catch(e){}
  if(own?own!==String(LK.s):!!em&&em!==email)return;
  ST=merge(ST,old);store();if(readST(SKEY))try{localStorage.removeItem(OLDKEY);}catch(e){}paintStars();}
let helloT=null,helloN=0,helloOn=false;
function hello(){
  if(helloOn||SRV)return;clearTimeout(helloT);
  if(!hasAcc()){SRV=false;LOADING=false;repaint();return;}
  helloOn=true;const L=LK,first=LOADING; /* the student's personal link, set by the dashboard script */
  (L?RUN("mwLink",L.s,L.k):RUN("mwHello",EMAIL||"")).then(r=>{
    if(!r||!r.v||(L&&!r.ok))throw new Error("no account yet");
    SRV=true;
    if(L){LINKED=true;EMAIL=r.email;NAME=r.name||"";IS_T=!!r.teacher;adoptOld(EMAIL);}
    if(EMAIL)return pull();}).then(()=>{helloN=0;},()=>{SRV=false;helloT=setTimeout(hello,Math.min(60000,3000*Math.pow(2,helloN++)));})
    .then(()=>{helloOn=false;LOADING=false;if(first||SRV)repaint();else paintSync();});
}
window.addEventListener("online",()=>{hello();if(SYNC==="err")push();});
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(SYNC==="wait"||SYNC==="err")push();}else hello();});
function addWord(k,w,from,extra){const old=ST.words[k],keep=old&&!old.d;
  ST.words[k]=Object.assign({},keep?old:{m:{b:0,ok:0,no:0},at:NOW()},extra||{},{w,u:NOW(),d:0,f:from||(keep&&old.f)||""});changed();}
function removeWord(k){const o=ST.words[k];if(!o)return;ST.words[k]={w:o.w,u:NOW(),d:1};changed();}
function hit(k,ok){const o=ST.words[k];if(!o||o.d)return;const m=o.m||(o.m={b:0,ok:0,no:0});
  if(ok){m.ok++;m.b=Math.min(5,(m.b||0)+1);}else{m.no++;m.b=Math.max(0,(m.b||0)-1);}m.t=NOW();o.u=NOW();changed();}
const box=k=>{const o=ST.words[k];return o&&o.m?o.m.b||0:0;};
const LEVEL=b=>b>=4?["known","Known","יודע/ת"]:b>=2?["learn","Learning","בלמידה"]:["new","New","חדש"];
const dots=b=>`<span class="mwdots" title="${E(Tt(LEVEL(b)[1],LEVEL(b)[2]))}">${[1,2,3,4,5].map(i=>`<i class="${i<=b?"on":""}"></i>`).join("")}</span>`;
/* the data for a saved word, from the app index (falls back to what was saved with it) */
function W(k){const e=info(k),o=ST.words[k]||{};return {k,w:e?e.w:o.w,he:(e&&e.he)||o.h||"",def:(e&&e.def)||o.df||"",ex:(e&&e.ex)||o.x||"",locs:e?e.locs:[],o};}

/* ---------- where the student is now (to remember where a word was saved from) ---------- */
let LAST=["home"];
function hereLoc(e){if(!e||!e.locs.length)return "";
  const m=e.locs.find(l=>l.go[0]===LAST[0]&&String(l.go[1])===String(LAST[1])&&(l.go[2]==null||LAST[0]!=="topic"||String(l.go[2])===String(CUR_STEP())))||e.locs.find(l=>l.go[0]===LAST[0]&&String(l.go[1])===String(LAST[1]));
  return (m||e.locs[0]).id;}
const CUR_STEP=()=>typeof STEP!=="undefined"?STEP:0;

/* ---------- "Add to My Words" on every vocab card in the app ---------- */
const CARDS=[
  [".vw",c=>c.querySelector(".w span")||c.querySelector(".w"),null],
  [".vg",c=>c.querySelector(".vgw"),null],
  [".gffc",c=>c.querySelector(".gfff b"),[".gfff",".gffk"]],
  [".plfc",c=>c.querySelector(".bigw"),[".plfcf",".plfcb"]],
  [".plw8",c=>c.querySelector(".plwh b"),null]
];
const starLab=on=>on?`★ ${Tt("In My Words","במילים שלי")}`:`☆ ${Tt("Add to My Words","הוספה למילים שלי")}`;
function scan(){
  const app=$("#app");if(!app||ACTIVE)return;
  CARDS.forEach(([sel,wf,faces])=>app.querySelectorAll(sel).forEach(c=>{
    if(c.dataset.mw)return;const we=wf(c);if(!we)return;const w=we.textContent.trim();if(!w)return;
    const k=KEY(w);c.dataset.mw=k;
    (faces?faces.map(f=>c.querySelector(f)).filter(Boolean):[c]).forEach(f=>{
      const b=document.createElement("button");b.type="button";b.className="mwadd";b.dataset.k=k;b.dataset.w=w;
      f.appendChild(b);});
  }));
  paintStars();
}
function paintStars(){try{if(window.SLE_STARS)window.SLE_STARS();}catch(e){}document.querySelectorAll(".mwadd").forEach(b=>{const on=isSaved(b.dataset.k);b.classList.toggle("on",on);b.innerHTML=starLab(on);b.title=on?Tt("Saved in My Words. Click to remove.","שמור במילים שלי. לחיצה מסירה."):Tt("Save this word to My Words","שמירת המילה במילים שלי");});}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".mwadd");if(!b)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const k=b.dataset.k;
  if(isSaved(k)){removeWord(k);toast(Tt(`Removed “${b.dataset.w}” from My Words`,`“${b.dataset.w}” הוסרה מהמילים שלי`),()=>{addWord(k,b.dataset.w);});return;}
  const e2=info(k),card=b.closest("[data-mw]");
  const extra={};if(!e2&&card){const tr=card.querySelector(".tr,.he,.plhe,.gfheb");if(tr)extra.h=tr.textContent.trim();const df=card.querySelector(".df,.pldef,.gfmean");if(df)extra.df=df.textContent.trim();}
  addWord(k,b.dataset.w,hereLoc(e2),extra);
  toast(Tt(`Saved “${b.dataset.w}” to My Words ⭐`,`“${b.dataset.w}” נשמרה במילים שלי ⭐`));
},true);
let mo=null,raf=0;
function watch(){const app=$("#app");if(!app||mo)return;mo=new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;scan();});});mo.observe(app,{childList:true,subtree:true});scan();}

/* ---------- small UI helpers ---------- */
function toast(msg,undo){let t=$("#mwtoast");if(t)t.remove();t=document.createElement("div");t.id="mwtoast";t.setAttribute("role","status");
  t.innerHTML=`<span>${E(msg)}</span>${undo?`<button type="button">${E(Tt("Undo","ביטול"))}</button>`:""}`;document.body.appendChild(t);
  if(undo)t.querySelector("button").onclick=()=>{undo();t.remove();};setTimeout(()=>{if(t.isConnected)t.remove();},undo?6000:2600);}
function modal(html,wire){let m=$("#mwmodal");if(m)m.remove();m=document.createElement("div");m.id="mwmodal";
  m.innerHTML=`<div class="mwbox" role="dialog" aria-modal="true" dir="rtl" lang="he">${html}</div>`;document.body.appendChild(m);
  m.addEventListener("click",e=>{if(e.target===m)m.remove();});if(wire)wire(m);return m;}
const closeModal=()=>{const m=$("#mwmodal");if(m)m.remove();};

/* ---------- going to a word's place in the app ---------- */
function goWord(k){const x=W(k);
  if(!x.locs.length){toast(Tt("This word isn't in a lesson any more.","המילה הזאת כבר לא מופיעה בשיעור."));return;}
  if(x.locs.length===1)return goLoc(x.locs[0],x.w);
  const from=x.o.f;
  modal(`<h3>איפה תרצו לראות את המילה <b dir="ltr">${E(x.w)}</b>?</h3><p class="mwsub">המילה מופיעה ב-${x.locs.length} מקומות באתר. בחרו לאן ללכת:</p>
   <div class="mwlocs">${x.locs.map((l,i)=>`<button type="button" class="mwloc" data-i="${i}"><b>${E(l.secHe)}</b><span dir="ltr">${E(l.name)}</span>${l.id===from?`<em>שמרתם מכאן</em>`:""}</button>`).join("")}</div>
   <div class="mwrow"><button type="button" class="btn g sm" data-x>ביטול</button></div>`,
   m=>{m.querySelectorAll(".mwloc").forEach(b=>b.onclick=()=>{closeModal();goLoc(x.locs[+b.dataset.i],x.w);});m.querySelector("[data-x]").onclick=closeModal;});
}
function goLoc(l,w){
  window.go.apply(window,l.go);
  const after=()=>{
    if(l.go[0]==="more"){const b=document.querySelector('.eme .steps [data-step="0"]:not(.on)');if(b)b.click();}
    if(l.go[0]==="sounds"){window.SLE_WORDS();}
    if(l.go[0]==="career"){const b=document.querySelector('.ce .steps [data-step="0"]:not(.on)');if(b)b.click();}
    if(l.go[0]==="gf"&&window.GF&&typeof GF.step==="function"){const on=document.querySelector("#gfsteps .on");if(!on||on!==document.querySelector("#gfsteps button"))GF.step(0);}
    if(l.go[0]==="topic"&&l.go[2]===4&&typeof window.rtab==="function"){try{rtab("words");}catch(e){}}
    setTimeout(()=>flash(w),120);};
  setTimeout(after,60);
}
function flash(w){const k=KEY(w),c=document.querySelector(`#app [data-mw="${CSS.escape(k)}"]`);if(!c){return;}
  c.scrollIntoView({behavior:"smooth",block:"center"});c.classList.add("mwflash");setTimeout(()=>c.classList.remove("mwflash"),2600);}

/* ---------- the My Words page ---------- */
let ACTIVE=false,VIEW="games",SORT="az",Q="",GAME=null,TEACH=null;
try{SORT=localStorage.getItem("mw_sort")||"az";}catch(e){}
function syncLine(){
  if(SRV===null)return `<span class="mwsync">${T("Connecting…","מתחבר…")}</span>`;
  if(SRV&&EMAIL)return `<span class="mwsync ok">${SYNC==="err"?T("⚠ Couldn't save to your account. We'll try again.","⚠ השמירה בחשבון לא הצליחה. ננסה שוב."):SYNC==="wait"||SYNC==="busy"?T("Saving to your account…","שומר בחשבון שלך…"):T("☁ Saved to your account","☁ נשמר בחשבון שלך")}${NAME?` · ${E(NAME)}`:""}${LINKED?"":` · <a href="#" id="mwout">${T("not you?","לא את/ה?")}</a>`}</span>`;
  if(SRV&&!LINKED)return "";
  if(hasAcc())return `<span class="mwsync">${T("⚠ Not in your account yet. Trying again, please keep this page open.","⚠ עדיין לא נשמר בחשבון. מנסים שוב, נא להשאיר את הדף פתוח.")}</span>`;
  return `<span class="mwsync">${T("Saved on this device","נשמר במכשיר הזה")}</span>`;
}
function paintSync(){const s=$("#mwsyncw");if(s)s.innerHTML=syncLine();}
function render(){
  ACTIVE=true;const n=live().length;const dn=x=>LOADING&&!n?"…":x;
  const lv={new:0,learn:0,known:0};live().forEach(k=>lv[LEVEL(box(k))[0]]++);
  const sign=SRV&&!EMAIL&&!LINKED?`<section class="card mwsign" dir="rtl" lang="he"><h3>שומרים את המילים שלכם בחשבון</h3>
    <p>כדי שהמילים יופיעו בכל מכשיר (טלפון, מחשב), הקלידו את המייל שאיתו אתם נכנסים לאזור התלמידים.</p>
    <div class="mwrow"><input id="mwem" type="email" dir="ltr" placeholder="name@example.com" autocomplete="email"><button class="btn" id="mwemb" type="button">שמירה</button></div><div id="mwemr" class="mwsub"></div></section>`:"";
  $("#app").innerHTML=`<div id="mw"><div class="hero mwhero"><div class="kick">${T("Your words","המילים שלך")}</div><h1>${T("My Words","המילים שלי")} ⭐</h1>
    <p>${T("Every word card in Let's Learn has a ☆ <b>Add to My Words</b> button. Save the words you want to remember, then play games with them. Words you know well come up less.","בכל כרטיס מילה ב-Let's Learn יש כפתור ☆ <b>הוספה למילים שלי</b>. שמרו את המילים שאתם רוצים לזכור ושחקו איתן. מילים שאתם כבר יודעים יופיעו פחות.")}</p>
    <div class="mwstats"><span><b>${dn(n)}</b> ${T("words","מילים")}</span><span class="new"><b>${dn(lv.new)}</b> ${T("new","חדשות")}</span><span class="learn"><b>${dn(lv.learn)}</b> ${T("learning","בלמידה")}</span><span class="known"><b>${dn(lv.known)}</b> ${T("known","ידועות")}</span><span id="mwsyncw">${syncLine()}</span></div></div>
    ${sign}
    <div class="pltabs mwtabs"><button type="button" class="${VIEW==="games"?"on":""}" data-v="games">🎮 ${T("Games","משחקים")}</button><button type="button" class="${VIEW==="list"?"on":""}" data-v="list">📖 ${T("My Word List","רשימת המילים שלי")} (${dn(n)})</button>${SRV&&(IS_T||hasTok())?`<button type="button" class="${VIEW==="teach"?"on":""} mwteachb" data-v="teach">👩‍🏫 ${T("Teacher","מורה")}</button>`:""}</div>
    <div id="mwpane"></div></div>`;
  $("#app").querySelectorAll(".mwtabs [data-v]").forEach(b=>b.onclick=()=>{VIEW=b.dataset.v;GAME=null;render();});
  const eb=$("#mwemb");if(eb){const go_=()=>{const v=$("#mwem").value.trim();if(!v)return;$("#mwemr").textContent="בודקים…";
    RUN("mwHello",v).then(r=>{if(r&&r.ok){EMAIL=r.email||v.toLowerCase();NAME=r.name||"";IS_T=!!r.teacher;try{localStorage.setItem(EKEY,EMAIL);}catch(e){}pull().then(()=>{push();render();});}
      else $("#mwemr").textContent="לא מצאנו את המייל הזה. בדקו שזה המייל של אזור התלמידים, או שאלו את דן.";}).catch(()=>{$("#mwemr").textContent="משהו השתבש. נסו שוב בעוד רגע.";});};
    eb.onclick=go_;$("#mwem").onkeydown=e=>{if(e.key==="Enter")go_();};}
  if(VIEW==="list")renderList();else if(VIEW==="teach")renderTeach();else if(GAME)GAME.draw();else renderGames();
}
function pane(){return $("#mwpane");}
const hasTok=()=>{try{return !!sessionStorage.getItem("mw_tt");}catch(e){return false;}};

/* ----- glossary of saved words ----- */
function renderList(){
  const keys=live();
  if(!keys.length){pane().innerHTML=LOADING?loadingHtml():emptyHtml();wireEmpty();return;}
  const rows=keys.map(W).filter(x=>!Q||KEY(x.w).includes(KEY(Q))||String(x.he).includes(Q.trim()));
  const byAZ=(a,b)=>a.w.localeCompare(b.w,"en",{sensitivity:"base"});
  let groups;
  if(SORT==="az"){const g={};rows.sort(byAZ).forEach(x=>{const L0=(x.w[0]||"#").toUpperCase();(g[L0]=g[L0]||[]).push(x);});groups=Object.keys(g).sort().map(h=>[h,g[h]]);}
  else if(SORT==="lesson"){const g={};rows.forEach(x=>{const l=x.locs.find(l=>l.id===x.o.f)||x.locs[0];const h=l?(HEB()?l.secHe:l.sec)+" · "+l.name:Tt("Other words","מילים נוספות");(g[h]=g[h]||[]).push(x);});
    groups=Object.keys(g).sort((a,b)=>a.localeCompare(b)).map(h=>[h,g[h].sort(byAZ)]);}
  else{const g={};rows.forEach(x=>{const l=x.locs.find(l=>l.id===x.o.f)||x.locs[0];const t=l?l.tag:"other";(g[t]=g[t]||[]).push(x);});
    groups=Object.keys(g).sort((a,b)=>tagName(a).localeCompare(tagName(b))).map(t=>[tagName(t),g[t].sort(byAZ)]);}
  pane().innerHTML=`<section class="card"><div class="mwtools">
     <div class="mwseg" role="group">${[["az","A–Z","א–ת: לפי האלפבית"],["lesson","By lesson","לפי שיעור"],["topic","By topic","לפי נושא"]].map(s=>`<button type="button" class="${SORT===s[0]?"on":""}" data-s="${s[0]}">${s[0]==="az"?"A–Z":T(s[1],s[2])}</button>`).join("")}</div>
     <input id="mwq" type="search" placeholder="${E(Tt("Search my words…","חיפוש במילים שלי…"))}" value="${E(Q)}"></div>
    <p class="mwsub">${T("Tap a word to go to the place where it appears in Let's Learn.","הקישו על מילה כדי לעבור למקום שבו היא מופיעה ב-Let's Learn.")}</p>
    ${groups.length?groups.map(([h,xs])=>`<div class="mwgh">${E(h)} <small>${xs.length}</small></div><div class="mwgl">${xs.map(rowHtml).join("")}</div>`).join(""):`<p class="mwsub">${T("No words match.","אין מילים מתאימות.")}</p>`}
  </section>`;
  pane().querySelectorAll(".mwseg [data-s]").forEach(b=>b.onclick=()=>{SORT=b.dataset.s;try{localStorage.setItem("mw_sort",SORT);}catch(e){}renderList();});
  const q=$("#mwq");q.oninput=()=>{Q=q.value;const p=q.selectionStart;renderList();const n=$("#mwq");n.focus();try{n.setSelectionRange(p,p);}catch(e){}};
  pane().querySelectorAll(".mwr").forEach(r=>{const k=r.dataset.k;
    r.querySelector(".mwgo").onclick=()=>goWord(k);
    r.querySelector(".mwsay").onclick=e=>{e.stopPropagation();say(W(k).w);};
    r.querySelector(".mwdel").onclick=e=>{e.stopPropagation();const w=W(k).w;removeWord(k);render();toast(Tt(`Removed “${w}”`,`“${w}” הוסרה`),()=>{const o=ST.words[k];addWord(k,w,"");render();});};});
}
function rowHtml(x){const b=box(x.k),n=x.locs.length;
  return `<div class="mwr" data-k="${E(x.k)}"><button type="button" class="mwgo" title="${E(Tt("Go to this word in Let's Learn","מעבר למילה ב-Let's Learn"))}"><b dir="ltr">${E(x.w)}</b><span class="he" dir="rtl" lang="he">${E(x.he)}</span>
   ${x.o.a?`<em class="mwdan">${T("from Dan","מדן")}</em>`:""}<small class="mwpl">📍 ${n>1?T(n+" places",n+" מקומות"):n?E((HEB()?x.locs[0].secHe:x.locs[0].sec)):"–"}</small></button>
   ${dots(b)}<button type="button" class="mwsay" title="Listen">🔊</button><button type="button" class="mwdel" title="${E(Tt("Remove from My Words","הסרה מהמילים שלי"))}">✕</button></div>`;}
function loadingHtml(){return `<section class="card mwempty" role="status" aria-busy="true"><div class="big">⏳</div><h2>${T("Loading your words…","טוען את המילים שלך…")}</h2>
  <p>${T("One moment — checking your account.","רגע אחד — בודקים את החשבון שלך.")}</p></section>`;}
function emptyHtml(){return `<section class="card mwempty"><div class="big">⭐</div><h2>${T("No saved words yet","עוד לא שמרתם מילים")}</h2>
  <p>${T("Open any lesson. On every word card there is a ☆ <b>Add to My Words</b> button. Tap it to save the word here.","פתחו שיעור כלשהו. בכל כרטיס מילה יש כפתור ☆ <b>הוספה למילים שלי</b>. הקישו עליו כדי לשמור את המילה כאן.")}</p>
  <div class="mwrow"><button type="button" class="btn" data-home>${T("Go to the Lessons →","לשיעורים ←")}</button></div></section>`;}
function wireEmpty(){const b=pane().querySelector("[data-home]");if(b)b.onclick=()=>window.go("home");}

/* ----- games ----- */
const GAMES=[
 {id:"memory",ic:"🧠",en:"Memory",he:"משחק זיכרון",den:"Turn two cards. Find the word and its Hebrew translation.",dhe:"הפכו שני קלפים. מצאו את המילה ואת התרגום שלה.",min:4,hard:2,max:6},
 {id:"heb",ic:"🔗",en:"Connect: Word + Hebrew",he:"חיבור: מילה + תרגום",den:"Tap a word, then tap its Hebrew translation.",dhe:"הקישו על מילה, ואז על התרגום שלה.",min:4,hard:2,max:6},
 {id:"sent",ic:"📝",en:"Connect: Word + Sentence",he:"חיבור: מילה + משפט",den:"Tap a word, then tap the sentence it completes.",dhe:"הקישו על מילה, ואז על המשפט שהיא משלימה.",min:4,hard:2,max:5},
 {id:"quiz",ic:"⚡",en:"Quick Quiz",he:"חידון מהיר",den:"Read the meaning. Choose the right word, fast!",dhe:"קראו את המשמעות. בחרו את המילה הנכונה, מהר!",min:1,hard:1,max:10},
 {id:"spell",ic:"🎧",en:"Listen and Spell",he:"שומעים ומאייתים",den:"Listen to the word and type it.",dhe:"הקשיבו למילה והקלידו אותה.",min:1,hard:1,max:8},
 {id:"scram",ic:"🔤",en:"Unscramble",he:"סדרו את האותיות",den:"Put the letters in the right order.",dhe:"סדרו את האותיות בסדר הנכון.",min:1,hard:1,max:8}
];
function renderGames(){
  const keys=live();
  pane().innerHTML=(keys.length?"":LOADING?loadingHtml():emptyHtml())+`<section class="card"><h2>${T("Play with Your Words","משחקים עם המילים שלכם")}</h2>
   <p class="mwsub">${T("Each game picks the words you know least first.","כל משחק בוחר קודם את המילים שאתם הכי פחות יודעים.")}</p>
   <div class="mwgames">${GAMES.map(g=>`<button type="button" class="mwgame" data-g="${g.id}"><span class="ic">${g.ic}</span><b>${T(g.en,g.he)}</b><small>${T(g.den,g.dhe)}</small></button>`).join("")}</div></section>`;
  wireEmpty();
  pane().querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>start(GAMES.find(g=>g.id===b.dataset.g)));
}
/* choose the words for a round: least-known first, with some randomness */
function pick(keys,n,need){keys=keys.filter(k=>!need||need(W(k)));return keys.map(k=>({k,s:box(k)*1.6+Math.random()*2.4})).sort((a,b)=>a.s-b.s).slice(0,n).map(x=>x.k);}
const okFor=g=>g.id==="sent"?(x=>!!(x.ex&&hasW(x.ex,x.w))||!!x.def):g.id==="heb"||g.id==="memory"?(x=>!!x.he):(x=>!!(x.he||x.def));
function start(g,extra){
  const mine=live().filter(k=>okFor(g)(W(k)));const have=mine.length;
  if(!extra&&have<g.min){askFew(g,have);return;}
  let keys=pick(mine,g.max);
  if(extra){const more=SH(extra.filter(k=>!keys.includes(k)&&okFor(g)(W(k))));while(keys.length<Math.max(g.min,Math.min(g.max,keys.length+more.length))&&more.length)keys.push(more.shift());}
  const mw=$("#mw");if(mw)mw.classList.add("ingame");
  GAME=GAMES_IMPL[g.id](g,keys);GAME.draw();const tb=document.querySelector(".mwtabs"),hd=document.querySelector("header");
  const off=hd&&/sticky|fixed/.test(getComputedStyle(hd).position)?hd.offsetHeight:0;
  if(tb)window.scrollTo({top:Math.max(0,tb.getBoundingClientRect().top+window.scrollY-off-10),behavior:"instant"});
}
/* too few saved words: the student chooses what to do (asked in Hebrew) */
function askFew(g,have){
  modal(`<h3>${have?`יש לכם ${have===1?"מילה אחת שמורה":have+" מילים שמורות"} שמתאימות למשחק הזה`:"עוד אין לכם מילים שמורות שמתאימות למשחק הזה"}</h3>
   <p class="mwsub">המשחק "${E(g.he)}" עובד הכי טוב עם ${g.min} מילים לפחות. מה תרצו לעשות?</p>
   <div class="mwlocs">
    ${have>=g.hard?`<button type="button" class="mwloc" data-a="play"><b>לשחק עם המילים שיש לי</b><span>משחק קצר עם ${have} המילים השמורות</span></button>`:""}
    <button type="button" class="mwloc" data-a="fill"><b>להשלים במילים משיעור שאבחר</b><span>המילים מהשיעור יצטרפו רק למשחק הזה</span></button>
    <button type="button" class="mwloc" data-a="add"><b>קודם להוסיף עוד מילים</b><span>נעבור לשיעורים, ושם תוכלו לשמור מילים</span></button></div>
   <div class="mwrow"><button type="button" class="btn g sm" data-x>ביטול</button></div>`,
   m=>{m.querySelector("[data-x]").onclick=closeModal;
     m.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const a=b.dataset.a;closeModal();
       if(a==="play"){start(g,[]);}else if(a==="add"){window.go("home");}else pickLesson(l=>start(g,lessonKeys(l)),"מאיזה שיעור להשלים מילים?");});});
}
function allLocs(){const m={};Object.values(idx()).forEach(e=>e.locs.forEach(l=>{if(!m[l.id])m[l.id]=Object.assign({n:0},l);m[l.id].n++;}));return Object.values(m);}
function lessonKeys(l){return Object.keys(idx()).filter(k=>idx()[k].locs.some(x=>x.id===l.id));}
function pickLesson(cb,title){
  const locs=allLocs(),secs=[...new Set(locs.map(l=>l.secHe))];
  modal(`<h3>${title}</h3><input id="mwlq" type="search" dir="auto" placeholder="חיפוש שיעור…">
   <div class="mwlist" id="mwll"></div><div class="mwrow"><button type="button" class="btn g sm" data-x>ביטול</button></div>`,
   m=>{m.querySelector("[data-x]").onclick=closeModal;const draw=()=>{const q=KEY(m.querySelector("#mwlq").value);
      m.querySelector("#mwll").innerHTML=secs.map(s=>{const ls=locs.filter(l=>l.secHe===s&&(!q||KEY(l.name).includes(q)||KEY(l.sec).includes(q)));
        return ls.length?`<div class="mwgh">${E(s)}</div>`+ls.map(l=>`<button type="button" class="mwloc sm" data-id="${E(l.id)}"><span dir="ltr">${E(l.name)}</span><small>${l.n} מילים</small></button>`).join(""):"";}).join("")||`<p class="mwsub">לא נמצאו שיעורים.</p>`;
      m.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{const l=locs.find(x=>x.id===b.dataset.id);closeModal();cb(l);});};
     m.querySelector("#mwlq").oninput=draw;draw();});
}
function shell(g,inner,score){return `<section class="card mwplay"><div class="mwph"><button type="button" class="btn g sm" data-back>${T("← All games","→ לכל המשחקים")}</button><h2>${g.ic} ${T(g.en,g.he)}</h2>${score||""}</div>
  <p class="mwsub">${T(g.den,g.dhe)}</p>${inner}</section>`;}
function wireShell(){const b=pane().querySelector("[data-back]");if(b)b.onclick=()=>{GAME=null;render();};}
function endHtml(g,ok,n,again){const pct=n?ok/n:1;return `<div class="mwend"><div class="big">${pct===1?"🏆":pct>=.6?"👏":"💪"}</div><h2>${T(`${ok} of ${n} right`,`${ok} מתוך ${n} נכון`)}</h2>
  <div class="mwrow"><button type="button" class="btn" data-again>${T("Play again","לשחק שוב")}</button><button type="button" class="btn g" data-back2>${T("Other games","משחקים אחרים")}</button></div></div>`;}
function wireEnd(g){const a=pane().querySelector("[data-again]");if(a)a.onclick=()=>start(g,live().length<g.min?lastExtra:null);const b=pane().querySelector("[data-back2]");if(b)b.onclick=()=>{GAME=null;render();};}
let lastExtra=[];
const GAMES_IMPL={
 memory(g,keys){lastExtra=keys;const cards=SH(keys.flatMap(k=>[{k,s:"en"},{k,s:"he"}]));const st={open:[],done:{},moves:0,miss:{},lock:false};
  const me={draw(){const all=Object.keys(st.done).length===keys.length;
    pane().innerHTML=shell(g,all?endHtml(g,keys.filter(k=>!st.miss[k]).length,keys.length):`<div class="mwmem c${cards.length}">${cards.map((c,i)=>{const x=W(c.k),up=st.open.includes(i)||st.done[c.k];
      return `<button type="button" class="mwmc ${up?"up":""} ${st.done[c.k]?"ok":""}" data-i="${i}"><span class="f">?</span><span class="b ${c.s==="he"?"he":""}" ${c.s==="he"?'dir="rtl" lang="he"':'dir="ltr"'}>${E(c.s==="he"?x.he:x.w)}</span></button>`;}).join("")}</div>`,
      `<span class="mwsc">${T("Moves","מהלכים")}: ${st.moves}</span>`);
    wireShell();if(all){wireEnd(g);return;}
    pane().querySelectorAll(".mwmc").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,c=cards[i];if(st.lock||st.done[c.k]||st.open.includes(i))return;
      if(c.s==="en")say(W(c.k).w);st.open.push(i);
      if(st.open.length===2){st.moves++;const [a,b2]=st.open.map(j=>cards[j]);
        if(a.k===b2.k){st.done[a.k]=1;hit(a.k,!st.miss[a.k]);st.open=[];me.draw();}
        else{st.lock=true;st.miss[a.k]=1;st.miss[b2.k]=1;me.draw();setTimeout(()=>{st.open=[];st.lock=false;me.draw();},1000);}}
      else me.draw();});}};return me;},
 heb(g,keys){return connect(g,keys,x=>`<span class="he" dir="rtl" lang="he">${E(x.he)}</span>`);},
 sent(g,keys){return connect(g,keys,x=>{const b=blankOut(x.ex,x.w);return b?`<span dir="ltr">${E(b.a)}<i class="mwgap">_____</i>${E(b.b)}</span>`:`<span dir="ltr"><i>${E(x.def)}</i></span>`;});},
 quiz(g,keys){lastExtra=keys;const pool=Object.keys(idx());const qs=keys.map(k=>{const x=W(k);const others=SH(pool.filter(o=>o!==k&&KEY(idx()[o].w)!==k)).slice(0,3);return {k,opts:SH([k,...others])};});
  const st={i:0,ok:0,ans:null};
  const me={draw(){if(st.i>=qs.length){pane().innerHTML=shell(g,endHtml(g,st.ok,qs.length));wireShell();wireEnd(g);return;}
    const q=qs[st.i],x=W(q.k);
    pane().innerHTML=shell(g,`${bar(st.i,qs.length)}<div class="mwq"><div class="mwqp">${x.he?`<div class="he" dir="rtl" lang="he">${E(x.he)}</div>`:""}${x.def?`<div class="mwdef" dir="ltr">${E(x.def)}</div>`:""}</div>
      <div class="mwopts">${q.opts.map(o=>{const w=(idx()[o]||W(o)).w;let c="";if(st.ans!==null){if(o===q.k)c="ok";else if(o===st.ans)c="no";}return `<button type="button" class="mwopt ${c}" data-o="${E(o)}" ${st.ans!==null?"disabled":""} dir="ltr">${E(w)}</button>`;}).join("")}</div>
      ${st.ans!==null?`<div class="mwfb ${st.ans===q.k?"ok":"no"}">${st.ans===q.k?T("✓ Correct!","✓ נכון!"):T("✗ The answer is","✗ התשובה היא")+` <b dir="ltr">${E(x.w)}</b>`}${x.ex?`<div dir="ltr">“${E(x.ex)}”</div>`:""}</div><div class="mwrow"><button type="button" class="btn" data-next>${T("Next →","הבא ←")}</button></div>`:""}</div>`,
      `<span class="mwsc">★ ${st.ok}</span>`);
    wireShell();
    pane().querySelectorAll(".mwopt").forEach(b=>b.onclick=()=>{if(st.ans!==null)return;st.ans=b.dataset.o;const ok=st.ans===q.k;if(ok)st.ok++;hit(q.k,ok);say(x.w);me.draw();});
    const n=pane().querySelector("[data-next]");if(n){n.onclick=()=>{st.i++;st.ans=null;me.draw();};n.focus();}}};return me;},
 spell(g,keys){lastExtra=keys;const st={i:0,ok:0,done:false,good:false,tries:0,hint:0};
  const me={draw(){if(st.i>=keys.length){pane().innerHTML=shell(g,endHtml(g,st.ok,keys.length));wireShell();wireEnd(g);return;}
    const x=W(keys[st.i]);
    pane().innerHTML=shell(g,`${bar(st.i,keys.length)}<div class="mwq"><div class="mwqp"><button type="button" class="btn mwbig" data-say>🔊 ${T("Listen","הקשבה")}</button>
      ${x.he?`<div class="he" dir="rtl" lang="he">${E(x.he)}</div>`:`<div class="mwdef" dir="ltr">${E(x.def)}</div>`}
      ${st.hint?`<div class="mwhint" dir="ltr">${E(x.w.slice(0,st.hint))}${"_ ".repeat(Math.max(0,x.w.length-st.hint)).trim()}</div>`:""}</div>
      <div class="mwrow"><input id="mwsp" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" ${st.done?"disabled":""} placeholder="${E(Tt("Type the word…","הקלידו את המילה…"))}">
      ${st.done?"":`<button type="button" class="btn" data-chk>${T("Check","בדיקה")}</button><button type="button" class="btn g sm" data-hint>${T("Hint","רמז")}</button>`}</div>
      ${st.done?`<div class="mwfb ${st.good?"ok":"no"}">${st.good?T("✓ Well spelled!","✓ איות מצוין!"):T("✗ It's spelled","✗ האיות הנכון:")+` <b dir="ltr">${E(x.w)}</b>`}</div><div class="mwrow"><button type="button" class="btn" data-next>${T("Next →","הבא ←")}</button></div>`
        :st.tries?`<div class="mwfb no">${T("Not yet. Try again!","עוד לא. נסו שוב!")}</div>`:""}</div>`,`<span class="mwsc">★ ${st.ok}</span>`);
    wireShell();const inp=$("#mwsp");
    pane().querySelector("[data-say]").onclick=()=>say(x.w);
    const chk=()=>{const v=KEY(inp.value);if(!v)return;if(v===KEY(x.w)){st.done=true;st.good=true;if(!st.tries&&!st.hint)st.ok++;hit(keys[st.i],!st.tries&&!st.hint);me.draw();}
      else{st.tries++;if(st.tries>=3){st.done=true;st.good=false;hit(keys[st.i],false);}me.draw();const n=$("#mwsp");if(n&&!st.done){n.value=v;n.focus();}}};
    const c=pane().querySelector("[data-chk]");if(c)c.onclick=chk;const h=pane().querySelector("[data-hint]");if(h)h.onclick=()=>{st.hint=Math.min(x.w.length,st.hint+1);me.draw();$("#mwsp").focus();};
    if(inp&&!st.done){inp.onkeydown=e=>{if(e.key==="Enter")chk();};inp.focus();}
    const n=pane().querySelector("[data-next]");if(n){n.onclick=()=>{st.i++;st.done=false;st.good=false;st.tries=0;st.hint=0;me.draw();};n.focus();}
    if(me.said!==st.i){me.said=st.i;setTimeout(()=>say(x.w),250);}}};return me;},
 scram(g,keys){lastExtra=keys;const st={i:0,ok:0,picked:[],tiles:null,done:false,good:false,miss:false};
  const mk=w=>{const t=w.split("").map((c,i)=>({c,i})).filter(o=>o.c!==" ");let s=SH(t),n=0;while(s.map(o=>o.c).join("")===t.map(o=>o.c).join("")&&n++<10)s=SH(t);return s;};
  const me={draw(){if(st.i>=keys.length){pane().innerHTML=shell(g,endHtml(g,st.ok,keys.length));wireShell();wireEnd(g);return;}
    const x=W(keys[st.i]);if(!st.tiles)st.tiles=mk(x.w);const target=x.w.replace(/ /g,"");
    const built=st.picked.map(j=>st.tiles[j].c).join("");
    pane().innerHTML=shell(g,`${bar(st.i,keys.length)}<div class="mwq"><div class="mwqp">${x.he?`<div class="he" dir="rtl" lang="he">${E(x.he)}</div>`:`<div class="mwdef" dir="ltr">${E(x.def)}</div>`}</div>
      <div class="mwbuilt" dir="ltr">${target.split("").map((c,i)=>`<span class="${i<built.length?"f":""}">${E(built[i]||"")}</span>`).join("")}</div>
      <div class="mwtiles" dir="ltr">${st.tiles.map((t,j)=>`<button type="button" class="mwtile" data-j="${j}" ${st.picked.includes(j)||st.done?"disabled":""}>${E(t.c)}</button>`).join("")}</div>
      ${st.done?`<div class="mwfb ${st.good?"ok":"no"}">${st.good?T("✓ Yes!","✓ נכון!"):T("✗ The word is","✗ המילה היא")} <b dir="ltr">${E(x.w)}</b></div><div class="mwrow"><button type="button" class="btn" data-next>${T("Next →","הבא ←")}</button></div>`
       :`<div class="mwrow"><button type="button" class="btn g sm" data-undo ${st.picked.length?"":"disabled"}>${T("↩ Undo","↩ ביטול")}</button><button type="button" class="btn g sm" data-give>${T("Show me","הראו לי")}</button></div>`}</div>`,`<span class="mwsc">★ ${st.ok}</span>`);
    wireShell();
    pane().querySelectorAll(".mwtile").forEach(b=>b.onclick=()=>{st.picked.push(+b.dataset.j);const now=st.picked.map(j=>st.tiles[j].c).join("");
      if(!target.toLowerCase().startsWith(now.toLowerCase())){st.miss=true;st.picked.pop();b.classList.add("no");setTimeout(()=>b.classList.remove("no"),400);return;}
      if(now.length===target.length){st.done=true;st.good=true;if(!st.miss)st.ok++;hit(keys[st.i],!st.miss);say(x.w);}me.draw();});
    const u=pane().querySelector("[data-undo]");if(u)u.onclick=()=>{st.picked.pop();me.draw();};
    const gv=pane().querySelector("[data-give]");if(gv)gv.onclick=()=>{st.done=true;st.good=false;hit(keys[st.i],false);say(x.w);me.draw();};
    const n=pane().querySelector("[data-next]");if(n){n.onclick=()=>{st.i++;st.picked=[];st.tiles=null;st.done=false;st.good=false;st.miss=false;me.draw();};n.focus();}}};return me;}
};
function bar(i,n){return `<div class="plprog mwprog"><span>${i+1} / ${n}</span><div class="plbar"><i style="width:${100*i/n}%"></i></div></div>`;}
function connect(g,keys,right){lastExtra=keys;const L0=SH(keys),R0=SH(keys);const st={sl:null,done:{},miss:{},bad:null};
  const me={draw(){const all=Object.keys(st.done).length===keys.length;
    pane().innerHTML=shell(g,all?endHtml(g,keys.filter(k=>!st.miss[k]).length,keys.length):`<div class="mwcon">
     <div class="mwcl">${L0.map(k=>`<button type="button" class="mwci ${st.done[k]?"ok":""} ${st.sl===k?"sel":""}" data-l="${E(k)}" dir="ltr" ${st.done[k]?"disabled":""}>${E(W(k).w)}</button>`).join("")}</div>
     <div class="mwcr">${R0.map(k=>`<button type="button" class="mwci r ${st.done[k]?"ok":""} ${st.bad===k?"no":""}" data-r="${E(k)}" ${st.done[k]?"disabled":""}>${right(W(k))}</button>`).join("")}</div></div>`,
     `<span class="mwsc">${Object.keys(st.done).length} / ${keys.length}</span>`);
    wireShell();if(all){wireEnd(g);return;}
    pane().querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{st.sl=b.dataset.l;say(W(st.sl).w);me.draw();});
    pane().querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{if(!st.sl){toast(Tt("First tap a word on the left.","קודם הקישו על מילה בצד השמאלי."));return;}
      const r=b.dataset.r;if(r===st.sl){st.done[r]=1;hit(r,!st.miss[r]);st.sl=null;me.draw();}
      else{st.miss[st.sl]=1;st.bad=r;me.draw();setTimeout(()=>{st.bad=null;me.draw();},500);}});}};return me;}

/* ----- teacher: see each student's words, assign words ----- */
function renderTeach(){
  let tok="";try{tok=sessionStorage.getItem("mw_tt")||"";}catch(e){}
  if(!tok){pane().innerHTML=`<section class="card mwsign" dir="rtl" lang="he"><h3>כניסת מורה</h3><p>אותו מייל וסיסמה כמו באזור המורה של לוח התלמידים.</p>
     <div class="mwrow"><input id="mwte" type="email" dir="ltr" placeholder="email"><input id="mwtp" type="password" dir="ltr" placeholder="password"><button class="btn" id="mwtb" type="button">כניסה</button></div><div id="mwtr" class="mwsub"></div></section>`;
    $("#mwtb").onclick=()=>{$("#mwtr").textContent="בודקים…";RUN("teacherLogin",$("#mwte").value,$("#mwtp").value).then(r=>{if(r&&r.token){try{sessionStorage.setItem("mw_tt",r.token);}catch(e){}TEACH=null;renderTeach();}
      else $("#mwtr").textContent=r&&r.error==="locked"?"יותר מדי ניסיונות. נסו שוב בעוד 15 דקות.":"המייל או הסיסמה לא נכונים.";}).catch(()=>{$("#mwtr").textContent="משהו השתבש. נסו שוב.";});};return;}
  const fail=e=>{if(String(e&&e.message||e).indexOf("SESSION_EXPIRED")>=0){try{sessionStorage.removeItem("mw_tt");}catch(x){}renderTeach();}else pane().innerHTML=`<section class="card"><p class="mwsub">${P("משהו השתבש: ")}${E(String(e&&e.message||e))}</p></section>`;};
  if(!TEACH){pane().innerHTML=`<section class="card"><p class="mwsub">${T("Loading students…","טוען תלמידים…")}</p></section>`;
    RUN("mwTeacherStudents",tok).then(list=>{TEACH={list,sel:null,state:null};renderTeach();}).catch(fail);return;}
  const s=TEACH,cur=s.sel;
  const ws=s.state?Object.keys(s.state.words).filter(k=>!s.state.words[k].d).map(k=>{const e=info(k),o=s.state.words[k];return {k,w:e?e.w:o.w,he:e?e.he:(o.h||""),o};}).sort((a,b)=>a.w.localeCompare(b.w)):[];
  pane().innerHTML=`<section class="card"><div class="mwph"><h2>👩‍🏫 ${T("Students' words","המילים של התלמידים")}</h2><button type="button" class="btn g sm" data-out>${T("Sign out","יציאה")}</button></div>
   <div class="mwstud">${s.list.map(x=>`<button type="button" class="${cur===x.email?"on":""}" data-e="${E(x.email)}"><b>${E(x.name)}</b><small>${x.count} ${T("words","מילים")} · ${x.known} ${T("known","ידועות")}${x.assigned?` · ${x.assigned} ${T("from you","ממך")}`:""}</small></button>`).join("")||`<p class="mwsub">${T("No students yet.","אין עדיין תלמידים.")}</p>`}</div></section>
   ${cur?`<section class="card"><h3>${E((s.list.find(x=>x.email===cur)||{}).name||cur)} · ${ws.length} ${T("words","מילים")}</h3>
     <div class="mwgl">${ws.map(x=>`<div class="mwr" data-k="${E(x.k)}"><span class="mwgo"><b dir="ltr">${E(x.w)}</b><span class="he" dir="rtl" lang="he">${E(x.he)}</span>${x.o.a?`<em class="mwdan">${T("assigned","הוקצתה")}</em>`:""}</span>${dots(x.o.m?x.o.m.b||0:0)}<small class="mwpl">✓${x.o.m?x.o.m.ok||0:0} ✗${x.o.m?x.o.m.no||0:0}</small><button type="button" class="mwdel" title="Remove">✕</button></div>`).join("")||`<p class="mwsub">${T("No words yet.","עוד אין מילים.")}</p>`}</div>
     <h3 style="margin-top:22px">${T("Assign words","הקצאת מילים")}</h3>
     <div class="mwrow"><input id="mwas" type="search" dir="ltr" placeholder="${E(Tt("Search any word in Let's Learn…","חיפוש מילה ב-Let's Learn…"))}"><button type="button" class="btn g sm" data-les>${T("A whole lesson…","שיעור שלם…")}</button></div><div id="mwasr" class="mwgl"></div></section>`:""}`;
  pane().querySelector("[data-out]").onclick=()=>{RUN("teacherLogout",tok).catch(()=>{});try{sessionStorage.removeItem("mw_tt");}catch(e){}TEACH=null;renderTeach();};
  pane().querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{s.sel=b.dataset.e;s.state=null;pane().querySelector(".mwstud").classList.add("busy");
    RUN("mwTeacherGet",tok,s.sel).then(r=>{s.state=r&&r.state?JSON.parse(r.state):{words:{}};renderTeach();}).catch(fail);});
  const assign=items=>RUN("mwTeacherAssign",tok,cur,JSON.stringify(items)).then(r=>{s.state=JSON.parse(r.state);const me=s.list.find(x=>x.email===cur);if(me){me.count=r.count;me.assigned=r.assigned;}renderTeach();toast(Tt(`Assigned ${items.length} word${items.length>1?"s":""}`,`הוקצו ${items.length} מילים`));}).catch(fail);
  pane().querySelectorAll(".mwr .mwdel").forEach(b=>b.onclick=()=>{const k=b.closest(".mwr").dataset.k;RUN("mwTeacherRemove",tok,cur,k).then(r=>{s.state=JSON.parse(r.state);const me=s.list.find(x=>x.email===cur);if(me)me.count=r.count;renderTeach();}).catch(fail);});
  const as=$("#mwas");if(as){as.oninput=()=>{const q=KEY(as.value);const box_=$("#mwasr");if(q.length<2){box_.innerHTML="";return;}
      const hits=Object.keys(idx()).filter(k=>k.includes(q)||String(idx()[k].he).includes(as.value.trim())).slice(0,30);
      box_.innerHTML=hits.map(k=>{const e=idx()[k],has=s.state&&s.state.words[k]&&!s.state.words[k].d;return `<div class="mwr"><span class="mwgo"><b dir="ltr">${E(e.w)}</b><span class="he" dir="rtl" lang="he">${E(e.he)}</span><small class="mwpl">${E(e.locs[0]?e.locs[0].sec+" · "+e.locs[0].name:"")}</small></span>${has?`<em class="mwdan">✓</em>`:`<button type="button" class="btn sm" data-add="${E(k)}">${T("Assign","הקצאה")}</button>`}</div>`;}).join("")||`<p class="mwsub">${T("No words found.","לא נמצאו מילים.")}</p>`;
      box_.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const e=idx()[b.dataset.add];assign([{k:b.dataset.add,w:e.w,h:e.he,f:e.locs[0]?e.locs[0].id:""}]);});};}
  const lb=pane().querySelector("[data-les]");if(lb)lb.onclick=()=>pickLesson(l=>{const ks=lessonKeys(l);assign(ks.map(k=>({k,w:idx()[k].w,h:idx()[k].he,f:l.id})));},"אילו מילים להקצות? בחרו שיעור:");
}

/* ---------- hook into the site: nav button + go() ---------- */
function hook(){
  const nav=document.querySelector("nav.nav");if(!nav)return;
  const b=document.createElement("button");b.id="navMW";b.type="button";
  const lab=()=>{b.innerHTML=`⭐ ${Tt("My Words","המילים שלי")}`;};lab();b.onclick=()=>window.go("mywords");
  nav.appendChild(b); /* last of the main tabs */
  const og=window.go;
  window.go=function(v,a,c){
    if(v==="mywords"){og.call(this,"__mywords");document.querySelectorAll("nav.nav button").forEach(x=>x.classList.remove("on"));b.classList.add("on");
      GAME=null;if(a)VIEW=a;render();window.scrollTo({top:0,behavior:"instant"});return;}
    ACTIVE=false;b.classList.remove("on");closeModal();LAST=[].slice.call(arguments);return og.apply(this,arguments);
  };
  document.addEventListener("sitelang",()=>{lab();paintStars();if(ACTIVE){const y=window.scrollY;if(GAME)GAME.draw();else render();window.scrollTo(0,y);}});
  window.addEventListener("storage",e=>{if(e.key===SKEY){try{const n=JSON.parse(e.newValue);if(n&&n.words)ST=merge(ST,n);}catch(x){}paintStars();}});
  document.addEventListener("click",e=>{if(!e.target||e.target.id!=="mwout")return;e.preventDefault();
    EMAIL="";NAME="";IS_T=false;ST={words:{}};try{localStorage.removeItem(EKEY);localStorage.removeItem(SKEY);sessionStorage.removeItem("mw_tt");}catch(x){}paintStars();VIEW="games";render();});
  window.MW={add:w=>{const k=KEY(w);addWord(k,w,hereLoc(info(k)),{});toast(Tt(`Saved “${w}” to My Words ⭐`,`“${w}” נשמרה במילים שלי ⭐`));},rm:w=>{removeWord(KEY(w));},has:w=>isSaved(KEY(w)),go:goWord,state:()=>ST,index:idx,sync:pull};
  watch();hello();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hook);else hook();
})();
