/* The student sticker book: a real album (Dan's choice, 22 Dec 2026).
   Loaded by menu.js after the student page has opened. The 100 stickers
   come from stickers.js and are drawn exactly as before.
   StickerBook.mount(box, {n, lang, who})
   The book is always open with every earned sticker in place. */
(function(){
"use strict";
var FONT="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";
var PER=4,PAGES=25;
var W={
en:{cover:"My Sticker Book",of:function(n){return n+" of 100 Stickers";},new:"Newest",on:"Awarded on",
 none:"Your First Sticker Goes Here",noneP:"Book your lessons and do the daily challenge to start collecting.",
 more:function(k){return k===1?"Just 1 More Sticker to Your Next Free Lesson!":k+" More Stickers to Your Next Free Lesson";},
 won:function(n){return "Sticker "+n+" Earned You a Free Lesson!";},
 how:"You get a sticker with every package, and for every 15 daily challenges in a row.",
 free:"Free Lesson",next:"Next!",no:function(n){return "Sticker "+n;},
 freeP:"This sticker earned you a free lesson!",freeN:"This one earns you a free lesson!",
 wait:"Not Collected Yet",close:"Close",newSt:"New Sticker!",frT:"Bring A Buddy 🎁",frP:"If a buddy signs up for lessons with Daniel, you both get a special discount on one package each, plus a sticker.",frB:"Invite a Buddy on WhatsApp",frN:"Opens WhatsApp with a ready message in Hebrew. You choose who to send it to.",frL:"More About Bring A Buddy",
 prev:"Back",nextPg:"Next",pg:function(a,b){return a===b?"Page "+a+" of 25":"Pages "+a+"–"+b+" of 25";},
 end:"The End?",endP:"100 stickers. By then, you'll be telling the jokes in English."},
he:{cover:"My Sticker Book",of:function(n){return n+" מתוך 100 מדבקות";},new:"הכי חדשה",on:"התקבלה ב־",
 none:"כאן תודבק המדבקה הראשונה שלכם",noneP:"מזמינים שיעורים ועושים את האתגר היומי כדי להתחיל לאסוף.",
 more:function(k){return k===1?"עוד מדבקה אחת לשיעור החינם הבא!":"עוד "+k+" מדבקות לשיעור החינם הבא";},
 won:function(n){return "מדבקה "+n+" זיכתה אתכם בשיעור חינם!";},
 how:"מקבלים מדבקה עם כל חבילה, ועל כל 15 אתגרים יומיים ברצף.",
 free:"שיעור חינם",next:"הבאה!",no:function(n){return "מדבקה "+n;},
 freeP:"המדבקה הזאת זיכתה אתכם בשיעור חינם!",freeN:"המדבקה הזאת מזכה בשיעור חינם!",
 wait:"עוד לא נאספה",close:"סגירה",newSt:"מדבקה חדשה!",frT:"Bring A Buddy 🎁",frP:"חבר או חברה נרשמים לשיעורים אצל דניאל? כל אחד מכם מקבל הנחה מיוחדת על חבילה אחת, וגם מדבקה.",frB:"להזמין חבר בוואטסאפ",frN:"נפתח וואטסאפ עם הודעה מוכנה. אתם בוחרים למי לשלוח.",frL:"עוד על Bring A Buddy",
 prev:"הקודם",nextPg:"הבא",pg:function(a,b){return a===b?"עמוד "+a+" מתוך 25":"עמודים "+a+"–"+b+" מתוך 25";},
 end:"The End?",endP:"100 מדבקות. עד אז אתם כבר תספרו בדיחות באנגלית."}};
var CSS=[
"@font-face{font-family:'SB Lilita';src:url(data:font/woff2;base64,"+FONT+") format('woff2');font-weight:400 900;font-display:swap}",
".sb-home{position:relative;overflow:hidden;margin-top:14px;border-radius:24px;padding:16px 6px 0;min-height:560px;border:1px solid rgba(255,255,255,.25);box-shadow:0 14px 34px rgba(0,0,0,.4);background:radial-gradient(700px 480px at 50% 40%,rgba(255,226,170,.5),transparent 70%),repeating-linear-gradient(91deg,rgba(70,32,8,.16) 0 2px,transparent 2px 19px,rgba(255,220,170,.07) 19px 23px,transparent 23px 47px),linear-gradient(170deg,#c98a4b,#8a4d20)}",
".lm .sb-slot:active{transform:translate(-50%,-50%) scale(.97)}",
".sb{--f:'SB Lilita','Segoe UI',Rubik,Arial,sans-serif;font-family:'Segoe UI',Roboto,Arial,sans-serif;font-weight:400;font-size:16px;color:#2b1c4d;max-width:980px;margin:0 auto;padding:0 10px 20px;text-align:center;-webkit-user-select:none;user-select:none}",
".sb *{box-sizing:border-box}.sb button{font:inherit;color:inherit;cursor:pointer}.sb svg{display:block;overflow:visible}",
".sb-stage{position:relative;margin:8px auto 0;perspective:2200px;touch-action:pan-y}",
".sb-book{position:absolute;inset:0;transform-style:preserve-3d}",
".sb-back{position:absolute;inset:-9px -11px;border-radius:16px;background:linear-gradient(90deg,#7a47e6,#5b2fc0 49%,#46219c 50%,#5b2fc0 51%,#7a47e6);box-shadow:0 26px 40px rgba(45,18,0,.5),0 4px 8px rgba(45,18,0,.4)}",
".sb-edge{position:absolute;inset:3px 5px;border-radius:6px;background:repeating-linear-gradient(90deg,#fff8e6 0 2px,#d9c79a 2px 3px)}",
".sb-pg{position:absolute;top:0;height:100%;background:var(--p);overflow:hidden}",
".sb-pg.l{border-radius:8px 0 0 8px}.sb-pg.r{border-radius:0 8px 8px 0}",
".sb-pg>.dood{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}",
".sb-pg:after{content:'';position:absolute;inset:0;pointer-events:none}",
".sb-pg.l:after{background:linear-gradient(270deg,rgba(60,35,10,.34),rgba(60,35,10,.08) 7%,transparent 17%,rgba(255,255,255,.28) 40%,transparent 62%)}",
".sb-pg.r:after{background:linear-gradient(90deg,rgba(60,35,10,.34),rgba(60,35,10,.08) 7%,transparent 17%,rgba(255,255,255,.28) 40%,transparent 62%)}",
".sb-count{font:800 25px/1 var(--f);color:#fff;text-shadow:0 2px 0 rgba(70,30,0,.75);margin:0 0 12px}.sb-count b{font-size:46px;color:#ffe27a;vertical-align:-5px;margin-inline-end:4px}",
".sb-ttl{position:absolute;top:3.2%;left:0;right:0;font:800 calc(var(--w)*.078)/1 var(--f);color:#5b2fc0}",
".sb-foot{position:absolute;bottom:2%;left:0;right:0;font:700 12.5px/1 var(--f);color:#2b1c4d;opacity:.55}",
".sb-slot{position:absolute;width:36%;border:0;background:none;padding:0;text-align:center;transform:translate(-50%,-50%);z-index:1}",
".sb-slot .art{position:relative;display:block;width:100%;aspect-ratio:1}",
".sb-slot .art>svg{position:absolute;inset:0;width:100%;height:100%}",
".sb-nm{display:block;margin-top:3%;font:800 clamp(12px,calc(var(--w)*.045),18px)/1.1 var(--f);color:#2b1c4d;min-height:1.1em}",
".sb-dt{display:inline-block;margin-top:3px;padding:2px 9px;border-radius:99px;background:rgba(255,255,255,.75);font:700 clamp(12px,calc(var(--w)*.036),14.5px)/1.25 'Segoe UI',Roboto,Arial,sans-serif;color:#4b2a9c;white-space:nowrap}",
".sb-slot.miss .sb-nm{opacity:.6}",
".sb-st{transition:transform .22s cubic-bezier(.3,1.6,.5,1);filter:drop-shadow(0 2px 2px rgba(40,20,0,.35))}",
".sb-slot.got:hover .sb-st{transform:scale(1.07) rotate(-2deg)}",
".sb-gift{position:absolute;z-index:3;left:50%;top:-9%;transform:translateX(-50%) rotate(-4deg);white-space:nowrap;background:linear-gradient(180deg,#ffe07a,#ffb02e);border:2px solid #fff;border-radius:99px;padding:3px 10px;font:800 clamp(11px,calc(var(--w)*.04),15px)/1.2 var(--f);color:#5a2c00;box-shadow:0 2px 5px rgba(60,30,0,.35)}",
".sb-next{position:absolute;z-index:3;top:9%;inset-inline-end:-4%;background:#ff4f7b;border:2px solid #fff;border-radius:99px;padding:3px 10px;font:800 14px/1.2 var(--f);color:#fff;}",
".sb-next.nw{background:#5b2fc0}",
".sb-leaf{position:absolute;top:0;height:100%;transform-style:preserve-3d;transform-origin:0 50%;z-index:6}",
".sb-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.sb-face.b{transform:rotateY(180deg)}",
".sb-face .sb-pg{left:0;width:100%}.sb-shade{position:absolute;inset:0;background:#3a1e05;opacity:0;pointer-events:none;border-radius:8px}",
".sb-pager{display:flex;align-items:center;justify-content:center;gap:14px;margin:22px auto 0;direction:ltr;color:#fff;font:800 16px/1.2 var(--f);text-shadow:0 1px 3px rgba(50,20,0,.8)}",
".sb-pager span{min-width:142px}.sb-pager button{min-height:46px;min-width:104px;border:0;border-radius:99px;padding:0 18px;background:#5b2fc0;color:#fff;font:800 17px/1 var(--f);box-shadow:0 4px 0 #35157f}.sb-pager button:active{transform:translateY(3px);box-shadow:0 1px 0 #35157f}.sb-pager button:disabled{opacity:.35}",
".sb-prog{max-width:560px;margin:18px auto 0;padding:14px 16px;border-radius:20px;background:#fffaf0;box-shadow:0 8px 20px rgba(50,20,0,.32)}",
".sb-prog h3{margin:0 0 10px;font:800 20px/1.15 var(--f);color:#5b2fc0}.sb-dots{display:flex;justify-content:center;gap:8px;direction:ltr}",
".sb-dot{flex:none;width:50px;height:50px;border-radius:50%;border:2.5px dashed #b9a7df;display:grid;place-items:center;font:800 18px/1 var(--f);color:#8f7bbd}.sb-dot svg{width:50px;height:50px}.sb-dot.on{border:0}",
".sb-dot.gift{width:auto;border-radius:99px;padding:0 13px;border:2.5px solid #ffb02e;background:#fff0c4;color:#7a3d00;font-size:16px;white-space:nowrap}.sb-dot.gift.on{background:linear-gradient(180deg,#ffe07a,#ffb02e)}",
".sb-friend{max-width:560px;margin:14px auto 0;padding:14px 16px;border-radius:20px;background:linear-gradient(160deg,#e8fff1,#c9f2da);box-shadow:0 8px 20px rgba(50,20,0,.32)}.sb-friend h3{margin:0 0 6px;font:800 20px/1.15 var(--f);color:#0a7d3b}.sb-friend p{margin:0 0 10px;font-size:15px;line-height:1.4;color:#24452f}.sb-friend a{display:inline-block;min-height:44px;line-height:44px;padding:0 20px;border-radius:99px;background:#1fa855;color:#fff;font:800 17px/44px var(--f);text-decoration:none;box-shadow:0 4px 0 #137a3c}.sb-friend a.sb-more{margin-top:10px;background:#fff;color:#0a7d3b;border:2px solid #1fa855;box-shadow:none;line-height:40px;min-height:44px}.sb-friend small{display:block;margin-top:8px;font-size:12.5px;color:#4c6656}",
".sb-prog p{margin:11px 0 0;font-size:14.5px;line-height:1.4;color:#4c4066}",
".sb-pop{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:18px;background:rgba(40,14,80,.66)}",
".sb-card{position:relative;width:min(380px,100%);padding:20px 22px 24px;border-radius:26px;background:radial-gradient(circle at 50% 34%,#fff6cf,#ffd977 62%,#ffb347);box-shadow:0 26px 60px rgba(0,0,0,.5);overflow:hidden;animation:sbPop .42s cubic-bezier(.3,1.5,.5,1) both}@keyframes sbPop{0%{transform:scale(.6) rotate(-5deg);opacity:0}}",
".sb-card.w{background:linear-gradient(170deg,#f4efff,#d9ccf7)}",
".sb-rays{position:absolute;left:50%;top:150px;width:900px;height:900px;margin:-450px;background:repeating-conic-gradient(rgba(255,255,255,.42) 0 9deg,transparent 9deg 18deg);animation:sbSpin 30s linear infinite;border-radius:50%}@keyframes sbSpin{to{transform:rotate(1turn)}}",
".sb-card>*:not(.sb-rays){position:relative}.sb-card .big{width:190px;height:190px;margin:4px auto 10px;animation:sbWob 2.6s ease-in-out infinite}@keyframes sbWob{50%{transform:rotate(5deg) scale(1.04)}}",
".sb-card .big svg{width:100%;height:100%;filter:drop-shadow(0 8px 10px rgba(80,40,0,.4))}",
".sb-card small{font:800 16px/1 var(--f);color:#7a3d00}.sb-card.w small{color:#5b2fc0}.sb-card h3{margin:6px 0 8px;font:800 32px/1.05 var(--f);color:#2b1c4d}",
".sb-card p{font-weight:400;margin:0 0 10px;font-size:18px;line-height:1.4;color:#33264f}.sb-card p.f{display:inline-block;background:#fff;border-radius:99px;padding:6px 15px;font:800 16px/1.2 var(--f);color:#c2410c}",
".sb-card .x{display:block;margin:6px auto 0;min-height:46px;min-width:130px;border:0;border-radius:99px;background:#5b2fc0;color:#fff!important;font:800 18px/1 var(--f)!important}",
".sb button:focus-visible,.sb-pop button:focus-visible{outline:3px solid #ffd75a;outline-offset:3px}",
"@media(max-width:480px){.sb-dots{gap:5px}.sb-dot{width:38px;height:38px}.sb-dot svg{width:38px;height:38px}.sb-dot.gift{padding:0 10px;font-size:15px}.sb-pager{gap:8px}.sb-pager button{min-width:88px}.sb-pager span{min-width:118px;font-size:14px}}",
/* New sticker moment (Dan 22 Dec 2026): a sticker the student hasn't seen yet flies into the album with a confetti burst, once. */
".sb-fly{position:fixed;z-index:70;left:0;top:0;pointer-events:none;will-change:transform}.sb-fly svg{width:100%;height:100%;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45))}",
".sb-new{position:fixed;z-index:71;left:50%;pointer-events:none;padding:9px 22px;border-radius:99px;background:#5b2fc0;color:#fff;border:3px solid #ffd75a;font:800 24px/1.1 'SB Lilita','Segoe UI',Arial,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.45);white-space:nowrap;transform:translateX(-50%)}",
".sb-bit{position:fixed;z-index:72;left:0;top:0;width:9px;height:14px;border-radius:2px;pointer-events:none}.sb-slot.landing .art>svg{visibility:hidden}",
"@media(prefers-reduced-motion:reduce){.sb *,.sb-pop *{animation:none!important;transition:none!important}}"
].join("");
var calm=false;try{calm=matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){}
var o,box,L,wide,pw,ph,page=-1,busy=false,who=null,uid=0,ro=0;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";";});}
function C(){return window.__LM_STICKERS;}
function sticker(n){var a=C().ir[n-1],sh=C().ju[a[3]],c=C().Ku[a[2]],id="sbc"+(++uid);
 return '<svg class="sb-st" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".48" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>'+
 '<g transform="rotate('+(n*37%15-7)+' 50 50)"><path d="'+sh.d+'" fill="'+c.bg+'" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="'+sh.d+'" fill="url(#'+id+')"/>'+
 '<g transform="translate('+(sh.x-21)+" "+(sh.y-21)+') scale(1.75)" fill="none" stroke="'+c.fg+'" color="'+c.fg+'" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+a[4]+"</g></g></svg>";}
function tween(ms,fn,done){if(calm)ms=1;var t0=performance.now();(function f(t){var k=Math.max(0,Math.min(1,(t-t0)/ms));fn(k);
 if(k<1)requestAnimationFrame(f);else if(done)done();})(t0);}
function outline(n,gold){var a=C().ir[n-1],sh=C().ju[a[3]],k=C().Ku[a[2]].bg;
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+sh.d+'" fill="#fff" fill-opacity=".5"/><path d="'+sh.d+'" fill="'+k+'" fill-opacity=".13" stroke="'+(gold?"#e08a00":k)+'" stroke-width="2.4" stroke-dasharray="6 5"/>'+
 '<g transform="translate('+(sh.x-21)+" "+(sh.y-21)+') scale(1.75)" fill="none" stroke="#2b1c4d" color="#2b1c4d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".2">'+a[4]+"</g></svg>";}
var PAPER=["#fff3d6","#ffe1ea","#d9f5e5","#dcecff","#ece2ff"],INK=["#f0b23c","#ff7ba5","#3dbd86","#5a9dff","#9a75f5"];
var STAR="M0-12 3.4-4 12-3.4 5.4 2.2 7.6 11 0 6.2-7.6 11-5.4 2.2-12-3.4-3.4-4Z";
function when(n,long){var v=o.dates&&o.dates[n],m=/^(\d{4})-(\d\d)-(\d\d)/.exec(v||"");if(!m)return "";
 return new Intl.DateTimeFormat(o.lang==="he"?"he-IL":"en-GB",{day:"numeric",month:long?"long":"short",year:"numeric"}).format(new Date(+m[1],m[2]-1,+m[3]));}
function doodle(i){var k=INK[i%5],h="",s=i*977+13,r=function(){s=(s*16807)%2147483647;return s/2147483647;};
 var at=[[50,33],[6,27],[94,44],[50,71],[7,64],[93,82],[50,92],[92,14],[8,92],[50,52]];
 at.forEach(function(p,j){var t=(j+i)%5,x=p[0]*4,y=p[1]*4.9,z=.8+r()*.6;
  h+='<g transform="translate('+x+" "+y+") rotate("+(r()*50-25)+") scale("+z+')" fill="none" stroke="'+k+'" stroke-width="3" stroke-linecap="round">'+
  (t===0?'<path fill="'+k+'" stroke="none" d="'+STAR+'"/>':t===1?'<path d="M-16 0q5-9 11 0t11 0 11 0"/>':t===2?'<circle r="7"/>':
   t===3?'<path fill="'+k+'" stroke="none" d="M0 9C-16-2-8-13 0-5 8-13 16-2 0 9Z"/>':'<path d="M0-10V10M-10 0H10M-6-6 6 6M6-6-6 6"/>')+"</g>";});
 return '<svg class="dood" viewBox="0 0 400 490" preserveAspectRatio="none" opacity=".5" aria-hidden="true">'+h+"</svg>";}
var POS=[[27,27],[72,29],[29,71],[73,73]];
function pageHtml(i,side){if(i<0)return "";var bg='style="--p:'+PAPER[i%5]+";"+(side==="f"?"":(wide?(side==="l"?"left:0;width:50%":"left:50%;width:50%"):"left:0;width:100%"))+'"',
  cls='class="sb-pg '+(side==="l"||side==="fl"?"l":"r")+'" ';
 if(side==="fl")bg='style="--p:'+PAPER[i%5]+'"';
 if(i>=PAGES)return "<div "+cls+bg+">"+doodle(i)+'<div style="position:absolute;inset:0;display:grid;place-content:center;padding:12%"><div style="font:800 34px/1.1 var(--f);color:#5b2fc0">'+esc(L.end)+'</div><p dir="auto" style="font-size:18px;line-height:1.45">'+esc(L.endP)+"</p></div></div>";
 var h="<div "+cls+bg+">"+doodle(i)+(i===0?'<div class="sb-ttl">'+esc(L.cover)+"</div>":"");
 for(var j=0;j<PER;j++){var n=i*PER+j+1,got=n<=o.n,a=C().ir[n-1],nx=n===o.n+1&&n%5>0;
  h+='<button class="sb-slot '+(got?"got":"miss")+'" data-n="'+n+'" style="left:'+POS[j][0]+"%;top:"+(POS[j][1]+(i===0?(j<2?4:1.5):0))+'%" aria-label="'+esc(L.no(n)+(got?": "+a[0]:""))+'">'+
   '<span class="art">'+(got?sticker(n):outline(n,n%5===0))+(n%5===0?'<span class="sb-gift">'+esc(L.free)+"</span>":"")+(nx||(n===o.n&&n%5)?'<span class="sb-next'+(nx?"":" nw")+'">'+esc(nx?L.next:L.new)+"</span>":"")+
   '</span><span class="sb-nm" dir="ltr">'+(got?esc(a[0]):n)+"</span>"+(got&&when(n)?'<span class="sb-dt" dir="auto">'+esc(when(n))+"</span>":"")+"</button>";}
 return h+'<div class="sb-foot">'+(i+1)+"</div></div>";}
function last(){return wide?PAGES:PAGES-1;}
function norm(){page=Math.max(0,Math.min(PAGES-1,page));if(wide)page-=page%2;}
function pagesHtml(){return wide?pageHtml(page,"l")+pageHtml(page+1,"r"):pageHtml(page,"r");}
function size(){var w=box.clientWidth||360,vh=window.innerHeight||700;wide=w>=700;
 var maxH=Math.max(340,Math.min(520,vh-130));
 pw=wide?Math.min(420,(w-50)/2):Math.min(400,w-40);ph=Math.min(pw*1.24,maxH);if(wide)pw=Math.min(pw,ph*1.02);else pw=Math.min(pw,ph*.98);}
function draw(){if(!box)return;size();norm();
 var sw=wide?pw*2:pw,e=o.n%5,full=o.n>0&&e===0,k=full?5:e,dots="",st=o.n-k;
 for(var i=1;i<=5;i++){var on=i<=k;dots+=i===5?'<span class="sb-dot gift'+(k===5?" on":"")+'">'+esc(L.free)+"</span>":'<span class="sb-dot'+(on?" on":"")+'">'+(on?sticker(st+i):st+i)+"</span>";}
 var prog='<div class="sb-prog"><h3>'+esc(full?L.won(o.n):o.n?L.more(5-e):L.none)+'</h3><div class="sb-dots">'+dots+"</div><p>"+esc(o.n?L.how:L.noneP)+"</p></div>";
 box.innerHTML='<div class="sb" dir="'+(o.lang==="he"?"rtl":"ltr")+'" style="--w:'+pw+'px"><div class="sb-count">'+esc(L.of(o.n)).replace(String(o.n),"<b>"+o.n+"</b>")+"</div>"+
  '<div class="sb-stage" dir="ltr" style="width:'+sw+"px;height:"+ph+'px"><div class="sb-book"><div class="sb-back"><div class="sb-edge"></div></div><div class="sb-pages">'+pagesHtml()+"</div>"+
   (page<last()-(wide?1:0)?'<button class="sb-curl" data-t="1" aria-label="'+esc(L.nextPg)+'"></button>':"")+"</div></div>"+
  '<div class="sb-pager"><button data-t="-1"'+(page<=0?" disabled":"")+">"+esc(L.prev)+'</button><span dir="auto">'+esc(L.pg(page+1,Math.min(PAGES,wide?page+2:page+1)))+
   '</span><button data-t="1"'+(page>=last()-(wide?1:0)?" disabled":"")+">"+esc(L.nextPg)+"</button></div>"+
  prog+friend()+"</div>";
 bind();}
var FMSG="היי! אני לוקח/ת שיעורי אנגלית אצל דניאל גולדמן (Goldman's English School), וזה ממש עוזר לי לדבר בביטחון. אם גם לך האנגלית נתקעת כשצריך לדבר, בישיבה, בראיון עבודה או בטיול בחו״ל, שווה לבדוק:\nhttps://englishdan.com/contact/\nכשנרשמים, מספרים לדניאל שאני שלחתי אותך, וכל אחד מאיתנו מקבל הנחה מיוחדת על חבילה אחת, וגם מדבקה 🙂\nכל הפרטים על Bring A Buddy:\nhttps://englishdan.com/pricing/#buddy";
function friend(){return '<div class="sb-friend"><h3>'+esc(L.frT)+"</h3><p>"+esc(L.frP)+'</p><a target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(FMSG)+'">'+esc(L.frB)+"</a><small>"+esc(L.frN)+'</small><a class="sb-more" target="_blank" rel="noopener" href="https://englishdan.com/pricing/#buddy">'+esc(L.frL)+"</a></div>";}
function slot(n){return box.querySelector('.sb-pages [data-n="'+n+'"]');}
function turn(d){if(busy)return;var np=page+d*(wide?2:1);
 if(wide)np-=np%2;if(np<0||np>last()||(wide&&np>PAGES-1)||np===page)return;busy=true;close();
 var old=page,host=box.querySelector(".sb-pages"),bk=box.querySelector(".sb-book"),leaf=document.createElement("div");
 leaf.className="sb-leaf";leaf.style.left=wide?"50%":"0";leaf.style.width=pw+"px";
 var lo=d>0?old:np,hi=d>0?np:old,blank='<div class="sb-pg l" style="--p:#fff8e6"></div>';
 leaf.innerHTML='<div class="sb-face">'+pageHtml(wide?lo+1:lo,"f")+'<div class="sb-shade"></div></div><div class="sb-face b">'+(wide?pageHtml(hi,"fl"):blank)+'<div class="sb-shade"></div></div>';
 leaf.style.transform="rotateY("+(d>0?0:-180)+"deg)";
 host.innerHTML=wide?pageHtml(lo,"l")+pageHtml(hi+1,"r"):pageHtml(hi,"r");bk.appendChild(leaf);
 var c=box.querySelector(".sb-curl");if(c)c.remove();var sh=leaf.querySelectorAll(".sb-shade");
 tween(720,function(k){k=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;var a=d>0?k:1-k,s=Math.sin(Math.PI*a);
  leaf.style.transform="rotateY("+(-180*a)+"deg) skewY("+(-3*s)+"deg)";sh[0].style.opacity=sh[1].style.opacity=.3*s;
  if(!wide)leaf.style.opacity=a>.65?(1-a)/.35:1;},function(){page=np;busy=false;draw();});}
var pop=null,focusBack=null;
function close(){if(pop){pop.remove();pop=null;document.removeEventListener("keydown",key,true);if(focusBack&&focusBack.isConnected)focusBack.focus({preventScroll:true});}}
function key(e){if(e.key==="Escape"){e.stopPropagation();close();}else if(e.key==="Tab"){e.preventDefault();pop.querySelector(".x").focus();}}
function show(n){close();var a=C().ir[n-1],got=n<=o.n;focusBack=slot(n);pop=document.createElement("div");pop.className="sb-pop";pop.style.setProperty("--f","'SB Lilita','Segoe UI',Rubik,Arial,sans-serif");
 pop.innerHTML='<div class="sb-card'+(got?"":" w")+'" role="dialog" aria-modal="true" style="text-align:center">'+(got?'<div class="sb-rays"></div>':"")+"<small>"+esc(L.no(n))+'</small><div class="big">'+(got?sticker(n):outline(n,n%5===0))+"</div>"+
  (got?'<h3 dir="ltr">'+esc(a[0])+'</h3><p dir="ltr">'+esc(a[1])+"</p>"+(when(n)?'<p dir="auto" style="font-size:16px;font-weight:700;color:#7a3d00">'+esc(L.on+(o.lang==="he"?"":" ")+when(n,1))+"</p>":""):"<h3>"+esc(L.wait)+"</h3><p>"+esc(L.how)+"</p>")+
  (n%5===0?'<p class="f">'+esc(got?L.freeP:L.freeN)+"</p>":"")+'<button class="x">'+esc(L.close)+"</button></div>";
 pop.onclick=function(e){if(e.target===pop||e.target.className==="x")close();};box.appendChild(pop);pop.querySelector(".x").focus({preventScroll:true});document.addEventListener("keydown",key,true);}
function bind(){var q=function(s,f){box.querySelectorAll(s).forEach(f);},st=box.querySelector(".sb-stage"),sx=null,sy=0,swiped=false;
 q("[data-t]",function(b){b.onclick=function(){turn(+b.getAttribute("data-t"));};});
 q(".sb-slot",function(b){b.onclick=function(){if(!swiped&&!busy)show(+b.getAttribute("data-n"));};});
 st.onpointerdown=function(e){sx=e.clientX;sy=e.clientY;swiped=false;};
 st.onpointerup=function(e){if(sx==null)return;var dx=e.clientX-sx;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.clientY-sy)*1.4){swiped=true;turn(dx<0?1:-1);}sx=null;};st.onpointercancel=function(){sx=null;};}
document.addEventListener("keydown",function(e){if(!box||!box.isConnected||pop||!box.contains(document.activeElement))return;if(e.key==="ArrowRight")turn(1);else if(e.key==="ArrowLeft")turn(-1);});
var rw=0;window.addEventListener("resize",function(){if(!box||!box.isConnected||busy||window.innerWidth===rw)return;rw=window.innerWidth;clearTimeout(ro);ro=setTimeout(function(){if(!busy)draw();},120);});
var cel=false,CONF=["#ffd75a","#ff4f7b","#5a9dff","#3dbd86","#9a75f5","#ff9f43"];
function seenKey(){return "sbSeen:"+String(who||"").toLowerCase();}
function getSeen(){try{var v=localStorage.getItem(seenKey());return v===null?null:(parseInt(v,10)||0);}catch(e){return -1;}}
function setSeen(n){try{localStorage.setItem(seenKey(),String(n));}catch(e){}}
function onScreen(el){var r=el.getBoundingClientRect(),h=window.innerHeight||700;return r.height>0&&r.top>=0&&r.bottom<=h;}
function checkNew(){if(cel||!who)return;var s=getSeen(),n=o.n;
 if(s===-1)return;                               /* no storage: skip quietly */
 if(s===null||n<s){setSeen(n);return;}           /* first visit: remember, no show */
 if(n===s)return;cel=true;
 var tries=0,iv=setInterval(function(){tries++;   /* wait until the album is on screen */
  if(!box||!box.isConnected){if(tries>1500){clearInterval(iv);cel=false;}return;}
  var t=slot(o.n);if(!t){if(!busy){page=Math.floor((o.n-1)/PER);draw();}return;}
  if(onScreen(t.querySelector(".art"))){clearInterval(iv);setSeen(o.n);celebrate(o.n);}},350);}
function burst(x,y){for(var i=0;i<30;i++)(function(i){var b=document.createElement("div"),a=Math.PI*2*i/30+Math.random()*.4,
  v=140+Math.random()*170,rot=Math.random()*720-360;b.className="sb-bit";b.style.background=CONF[i%CONF.length];document.body.appendChild(b);
  tween(1100,function(k){var dx=Math.cos(a)*v*k,dy=Math.sin(a)*v*k+260*k*k;b.style.transform="translate("+(x+dx)+"px,"+(y+dy)+"px) rotate("+rot*k+"deg)";b.style.opacity=1-k*k;},function(){b.remove();});})(i);}
function celebrate(n){var W0=window.innerWidth,H0=window.innerHeight,big=Math.min(230,W0*.55),lab=document.createElement("div"),fly=document.createElement("div");
 var t=slot(n);if(t)t.classList.add("landing");
 lab.className="sb-new";lab.setAttribute("role","status");lab.textContent=L.newSt;lab.style.top=Math.max(12,H0/2-big/2-74)+"px";document.body.appendChild(lab);
 if(calm){setTimeout(function(){lab.remove();var s=slot(n);if(s)s.classList.remove("landing");cel=false;},1600);return;}
 fly.className="sb-fly";fly.style.width=fly.style.height=big+"px";fly.innerHTML=sticker(n);document.body.appendChild(fly);
 var sx=W0/2-big/2,sy=H0/2-big/2,pos=function(x,y,sc,rot){fly.style.transform="translate("+x+"px,"+y+"px) scale("+sc+") rotate("+rot+"deg)";};
 pos(sx,sy,0,-30);
 tween(480,function(k){var e=1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);pos(sx,sy,e,-30*(1-k));},function(){
  setTimeout(function(){var s=slot(n),r=s?s.querySelector(".art").getBoundingClientRect():{left:W0/2,top:H0,width:40,height:40};
   var tx=r.left+r.width/2-big/2,ty=r.top+r.height/2-big/2,sc=r.width/big;lab.style.transition="opacity .3s";lab.style.opacity="0";
   tween(760,function(k){var e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,arc=-90*Math.sin(Math.PI*k);
    pos(sx+(tx-sx)*e,sy+(ty-sy)*e+arc,1+(sc-1)*e,360*e);},function(){
    fly.remove();lab.remove();var s2=slot(n);if(s2){s2.classList.remove("landing");var st=s2.querySelector(".sb-st");
     if(st)tween(420,function(k){st.style.transform="scale("+(1+.25*Math.sin(Math.PI*k))+")";},function(){st.style.transform="";});
     var r2=s2.querySelector(".art").getBoundingClientRect();burst(r2.left+r2.width/2,r2.top+r2.height/2);}
    else burst(tx+big/2,ty+big/2);cel=false;});},650);});}
window.StickerBook={mount:function(el,opt){if(!document.getElementById("sb-style")){var s=document.createElement("style");s.id="sb-style";s.textContent=CSS;document.head.appendChild(s);}
  close();busy=false;var key=opt.who||"";
  if(key!==who||(o&&o.n!==opt.n)){who=key;page=-1;}
  o=opt;L=W[o.lang==="he"?"he":"en"];box=el;rw=window.innerWidth;
  if(page<0)page=Math.floor(Math.max(0,o.n-1)/PER); /* opens at the newest sticker */
  draw();checkNew();}};
})();
