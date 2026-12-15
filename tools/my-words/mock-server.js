/* Test only: a fake Apps Script backend (sheet + Code.gs helpers) running MyWords.gs in the page */
window.__mockServer=function(gsCode){
  const sheets={};
  function Sheet(name){this.name=name;this.d=[];this.hidden=false;}
  Sheet.prototype={getLastRow(){return this.d.length;},getLastColumn(){return this.d.reduce((m,r)=>Math.max(m,r.length),0);},hideSheet(){this.hidden=true;},getName(){return this.name;},
    getRange(r,c,nr,nc){const sh=this;nr=nr||1;nc=nc||1;return {getValues(){const o=[];for(let i=0;i<nr;i++){const row=[];for(let j=0;j<nc;j++)row.push(((sh.d[r-1+i]||[])[c-1+j])??"");o.push(row);}return o;},
      getValue(){return this.getValues()[0][0];},setValues(v){v.forEach((row,i)=>{sh.d[r-1+i]=sh.d[r-1+i]||[];row.forEach((x,j)=>{sh.d[r-1+i][c-1+j]=x instanceof Date?x:String(x).startsWith("=")?"FORMULA!":x;});});},
      clearContent(){for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)if(sh.d[r-1+i])sh.d[r-1+i][c-1+j]="";},setNumberFormat(){}};}};
  window.SpreadsheetApp={getActiveSpreadsheet(){return {getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=new Sheet(n))};}};
  window.LockService={getScriptLock(){return {waitLock(){},releaseLock(){}};}};
  const STUD=window.__STUD=[{email:"maya@example.com",name:"Maya"},{email:"tal@example.com",name:"Tal",phone:"050-0000002"},{email:"",name:"Noa",phone:"500000003"}];
  window.normPhone_=p=>{let d=String(p==null?"":p).replace(/\D/g,"");if(d.indexOf("972")===0)d=d.slice(3);if(d&&d[0]!=="0")d="0"+d;return d;};
  window.learnKey_=w=>{let h="";for(let n=0;n<4;n++){let x=2166136261+n;for(const c of w)x=Math.imul(x^c.charCodeAt(0),16777619)>>>0;h+="K"+x.toString(36);}return h.slice(0,24);};
  window.normEmail_=s=>{s=String(s||"").trim().toLowerCase();return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)?s:"";};
  window.studentTabs_=()=>STUD.map(s=>({email:s.email,f:{name:{value:s.name},phone:{value:s.phone||""}},sheet:{getName:()=>s.name}}));
  window.findTab_=m=>studentTabs_().find(m)||null;
  window.tabById_=id=>studentTabs_()[id]||null;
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
    return (...a)=>setTimeout(()=>{try{const fn=window[k];if(typeof fn!=="function")throw new Error("Script function not found: "+k);ok(JSON.parse(JSON.stringify(fn(...a))));}catch(e){no(e);}},40);}});return p;};
  window.google={script:{get run(){return mk();}}};
};
