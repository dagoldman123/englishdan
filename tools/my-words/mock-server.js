/* Test only: a fake Apps Script backend (sheet + Code.gs helpers) running MyWords.gs in the page */
window.__mockServer=function(gsCode){
  const sheets={};
  function Sheet(name){this.name=name;this.d=[];this.hidden=false;}
  Sheet.prototype={getLastRow(){return this.d.length;},getLastColumn(){return this.d.reduce((m,r)=>Math.max(m,r.length),0);},hideSheet(){this.hidden=true;},getName(){return this.name;},
    getRange(r,c,nr,nc){const sh=this;nr=nr||1;nc=nc||1;return {getValues(){const o=[];for(let i=0;i<nr;i++){const row=[];for(let j=0;j<nc;j++)row.push(((sh.d[r-1+i]||[])[c-1+j])??"");o.push(row);}return o;},
      getValue(){return this.getValues()[0][0];},setValues(v){v.forEach((row,i)=>{sh.d[r-1+i]=sh.d[r-1+i]||[];row.forEach((x,j)=>{sh.d[r-1+i][c-1+j]=x instanceof Date?x:String(x).startsWith("=")?"FORMULA!":x;});});},
      clearContent(){for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)if(sh.d[r-1+i])sh.d[r-1+i][c-1+j]="";},setNumberFormat(){}};}};
  window.SpreadsheetApp={getActiveSpreadsheet(){return {getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=new Sheet(n))};},flush(){}};
  window.LockService={getScriptLock(){return {waitLock(){},releaseLock(){}};}};
  const STUD=[{email:"maya@example.com",name:"Maya",id:"11"},{email:"tal@example.com",name:"Tal",id:"22"}];
  window.normEmail_=s=>{s=String(s||"").trim().toLowerCase();return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)?s:"";};
  window.studentTabs_=()=>STUD.map(s=>({email:s.email,f:{name:{value:s.name}},sheet:{getName:()=>s.name,getSheetId:()=>s.id}}));
  window.findTab_=m=>studentTabs_().find(m)||null;
  window.tabById_=id=>studentTabs_().find(t=>t.sheet.getSheetId()===String(id))||null;window.learnKey_=w=>"key"+w;window.normPhone_=p=>String(p||"").replace(/\D/g,"");
  window.val_=(t,k)=>t.f[k]?t.f[k].value:"";
  window.teacherEmail_=()=>"dan@example.com";window.TEACHER_NAME="Daniel Goldman";
  window.requireTeacher_=tok=>{if(tok!=="TOK")throw new Error("SESSION_EXPIRED");};
  window.teacherLogin=(e,p)=>e==="dan@example.com"&&p==="pw"?{token:"TOK"}:{error:"wrong"};
  window.teacherLogout=()=>true;
  (0,eval)(gsCode);
  window.__sheets=sheets;
  window.google={script:{run:new Proxy({},{get(_,k){let ok=()=>{},no=()=>{};const o={withSuccessHandler(f){ok=f;return o;},withFailureHandler(f){no=f;return o;}};
    return k in o?o[k]:undefined;}})}};
  /* a chainable runner like the real one */
  const mk=()=>{let ok=()=>{},no=()=>{};const p=new Proxy({},{get(_,k){if(k==="withSuccessHandler")return f=>{ok=f;return p;};if(k==="withFailureHandler")return f=>{no=f;return p;};
    return (...a)=>setTimeout(()=>{try{if(window.__down)throw new Error("connection lost");const fn=window[k];if(typeof fn!=="function")throw new Error("Script function not found: "+k);ok(JSON.parse(JSON.stringify(fn(...a))));}catch(e){no(e);}},40);}});return p;};
  window.google={script:{get run(){return mk();}}};
};
