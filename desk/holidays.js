/* Holiday banner for the student page (Dan 22 Dec 2026). Israeli calendar dates
   (one-day festivals, Independence Day and memorial days as moved in Israel),
   worked out ahead with the @hebcal/core library; no lookups while running.
   Holidays.html(lang, today) -> banner html or ""; Holidays.bind(root) wires the flashcard. */
(function(){"use strict";
var D=[["ch","2026-12-04","2026-12-12"],["tb","2027-01-23","2027-01-23"],["pu","2027-03-23","2027-03-23"],["pe","2027-04-21","2027-04-28"],["ys","2027-05-04","2027-05-04"],["yz","2027-05-11","2027-05-11"],["ya","2027-05-12","2027-05-12"],["lb","2027-05-25","2027-05-25"],["yy","2027-06-04","2027-06-04"],["sh","2027-06-10","2027-06-11"],["rh","2027-10-01","2027-10-03"],["yk","2027-10-10","2027-10-11"],["sk","2027-10-15","2027-10-23"],["ch","2027-12-24","2028-01-01"],["tb","2028-02-12","2028-02-12"],["pu","2028-03-12","2028-03-12"],["pe","2028-04-10","2028-04-17"],["ys","2028-04-24","2028-04-24"],["yz","2028-05-01","2028-05-01"],["ya","2028-05-02","2028-05-02"],["lb","2028-05-14","2028-05-14"],["yy","2028-05-24","2028-05-24"],["sh","2028-05-30","2028-05-31"],["rh","2028-09-20","2028-09-22"],["yk","2028-09-29","2028-09-30"],["sk","2028-10-04","2028-10-12"],["ch","2028-12-12","2028-12-20"],["tb","2029-01-31","2029-01-31"],["pu","2029-03-01","2029-03-01"],["pe","2029-03-30","2029-04-06"],["ys","2029-04-12","2029-04-12"],["yz","2029-04-18","2029-04-18"],["ya","2029-04-19","2029-04-19"],["lb","2029-05-03","2029-05-03"],["yy","2029-05-13","2029-05-13"],["sh","2029-05-19","2029-05-20"],["rh","2029-09-09","2029-09-11"],["yk","2029-09-18","2029-09-19"],["sk","2029-09-23","2029-10-01"],["ch","2029-12-01","2029-12-09"],["tb","2030-01-19","2030-01-19"]];
var H={
ch:{e:"🕎",en:"Happy Hanukkah! Chag Sameach",he:"חנוכה שמח!",t:"Hanukkah",f:["Hanukkah is the Festival of Lights. It lasts eight nights.","Each night, families light one more candle on the hanukkiah.","People eat sufganiyot (doughnuts) and latkes (potato pancakes), and children play with a dreidel."],w:[["candle","נר"],["doughnut","סופגנייה"],["to light","להדליק"]]},
tb:{e:"🌳",en:"Happy Tu BiShvat!",he:"ט״ו בשבט שמח!",t:"Tu BiShvat",f:["Tu BiShvat is the New Year for Trees.","Many people plant trees on this day.","It is a custom to eat dried fruit and nuts, like dates, figs and almonds."],w:[["to plant","לשתול"],["dried fruit","פירות יבשים"],["almond","שקד"]]},
pu:{e:"🎭",en:"Happy Purim!",he:"פורים שמח!",t:"Purim",f:["Purim remembers how Queen Esther saved the Jewish people in ancient Persia.","People wear costumes and send gifts of food to friends (mishloach manot).","It is a custom to eat hamantaschen, little cookies shaped like triangles."],w:[["costume","תחפושת"],["gift","מתנה"],["queen","מלכה"]]},
pe:{e:"🍷",en:"Happy Passover! Chag Pesach Sameach",he:"חג פסח שמח!",t:"Passover (Pesach)",f:["Passover remembers the Exodus, when the Israelites left slavery in Egypt.","On the first night, families hold a Seder and read the Haggadah.","For seven days, people eat matzah instead of bread."],w:[["freedom","חירות"],["slavery","עבדות"],["to celebrate","לחגוג"]]},
ys:{sad:1,e:"🕯️",en:"Holocaust Remembrance Day. We remember.",he:"יום הזיכרון לשואה ולגבורה. אנחנו זוכרים.",t:"Holocaust Remembrance Day",f:["Yom HaShoah remembers the six million Jews who were murdered in the Holocaust.","At 10:00 in the morning, a siren sounds across Israel, and people stand in silence for two minutes.","Many people light a memorial candle and listen to the stories of survivors."],w:[["to remember","לזכור"],["survivor","ניצול"],["silence","דממה"]]},
yz:{sad:1,e:"🕯️",en:"Memorial Day. We remember the fallen.",he:"יום הזיכרון לחללי מערכות ישראל ולנפגעי פעולות האיבה. אנחנו זוכרים.",t:"Memorial Day (Yom HaZikaron)",f:["Yom HaZikaron remembers the soldiers who fell defending Israel and the victims of terror.","Sirens sound across the country in the evening and in the morning, and everyone stands in silence.","Families and friends visit cemeteries, and memorial ceremonies take place all over Israel."],w:[["to honour","לכבד"],["ceremony","טקס"],["memory","זיכרון"]]},
ya:{e:"🇮🇱",en:"Happy Independence Day!",he:"יום עצמאות שמח!",t:"Independence Day (Yom HaAtzmaut)",f:["Yom HaAtzmaut celebrates the founding of the State of Israel in 1948.","It begins right after Memorial Day ends, moving from sadness to celebration.","People watch fireworks, fly flags and have barbecues (mangal) in parks."],w:[["independence","עצמאות"],["fireworks","זיקוקים"],["flag","דגל"]]},
lb:{e:"🔥",en:"Happy Lag BaOmer!",he:"ל״ג בעומר שמח!",t:"Lag BaOmer",f:["Lag BaOmer is the 33rd day of the Omer, the days between Passover and Shavuot.","In the evening, people light bonfires and sit around them with friends.","Many people roast potatoes and marshmallows in the fire."],w:[["bonfire","מדורה"],["to roast","לצלות"],["sparks","ניצוצות"]]},
yy:{e:"🏛️",en:"Happy Jerusalem Day!",he:"יום ירושלים שמח!",t:"Jerusalem Day (Yom Yerushalayim)",f:["Jerusalem Day marks the reunification of Jerusalem in 1967.","There are ceremonies and celebrations in the city.","Jerusalem is one of the oldest cities in the world."],w:[["capital","בירה"],["ancient","עתיק"],["wall","חומה"]]},
sh:{e:"🧀",en:"Happy Shavuot! Chag Sameach",he:"חג שבועות שמח!",t:"Shavuot",f:["Shavuot remembers the day the Torah was given at Mount Sinai.","It is also a harvest festival, when the first fruits were brought.","It is a custom to eat dairy foods, like cheesecake and blintzes, and to wear white."],w:[["harvest","קציר"],["dairy","מוצרי חלב"],["first fruits","ביכורים"]]},
rh:{e:"🍎",en:"Happy New Year! Shana Tova",he:"שנה טובה!",t:"Rosh Hashanah",f:["Rosh Hashanah is the Jewish New Year.","People hear the shofar, a horn that is blown in the synagogue.","It is a custom to dip apple in honey for a sweet new year."],w:[["honey","דבש"],["sweet","מתוק"],["wish","איחול"]]},
yk:{e:"🕊️",en:"Gmar Chatima Tova. Have an easy fast.",he:"גמר חתימה טובה וצום קל.",t:"Yom Kippur",f:["Yom Kippur is the Day of Atonement, the holiest day of the Jewish year.","Many people fast for 25 hours and pray in the synagogue.","The roads in Israel are almost empty, and many children ride their bikes on them."],w:[["to fast","לצום"],["to forgive","לסלוח"],["to apologise","להתנצל"]]},
sk:{e:"🌿",en:"Happy Sukkot! Chag Sameach",he:"חג סוכות שמח!",t:"Sukkot",f:["Sukkot remembers the years the Israelites lived in the desert after leaving Egypt.","Families build a sukkah, a small hut, and eat their meals in it.","The holiday ends with Simchat Torah, when people dance with the Torah."],w:[["hut","סוכה"],["to decorate","לקשט"],["desert","מדבר"]]}};
var CSS=".hb{display:flex;align-items:center;gap:12px;width:100%;max-width:820px;margin:0 auto 12px;padding:11px 16px;border:0;border-radius:18px;cursor:pointer;font:inherit;text-align:start;color:#fff;background:linear-gradient(110deg,#1f6dd8,#5b2fc0 55%,#e87f25);box-shadow:0 10px 26px rgba(0,0,0,.35)}"+
".hb i{font-style:normal;font-size:30px;line-height:1}.hb b{display:block;font-size:17px;font-weight:900;line-height:1.25}.hb small{font-size:13px;opacity:.9}"+
".hb.sad{background:linear-gradient(110deg,#1b2433,#2c3646);border:1px solid rgba(255,255,255,.18);box-shadow:none}.hb.sad b{font-weight:700}"+
".hb-pop{position:fixed;inset:0;z-index:65;display:grid;place-items:center;padding:16px;background:rgba(5,12,30,.7)}"+
".hb-card{width:min(420px,100%);max-height:90vh;overflow:auto;border-radius:24px;padding:22px 22px 20px;background:#fffaf0;color:#0b2347;text-align:left;direction:ltr;box-shadow:0 26px 60px rgba(0,0,0,.5)}"+
".hb.bd{background:linear-gradient(110deg,#e8467c,#f59f2a 60%,#ffd23f);color:#3a1030;text-shadow:none}.hb.bd small{opacity:.85}"+
".hb-card.sad{background:#f2f3f5}.hb-card .em{font-size:44px;text-align:center}.hb-card h3{margin:4px 0 10px;font-size:25px;text-align:center}"+
".hb-card ul{margin:0 0 12px;padding-left:20px}.hb-card li{margin:7px 0;font-size:16px;line-height:1.45}"+
".hb-card h4{margin:10px 0 6px;font-size:15px;letter-spacing:1px;text-transform:uppercase;color:#5c6675}"+
".hb-w{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid #e5dcc8;font-size:16px}.hb-w span:last-child{direction:rtl}"+
".hb-card button{display:block;margin:14px auto 0;min-height:44px;min-width:120px;border:0;border-radius:99px;background:#155bb5;color:#fff;font:800 16px/1 inherit;font-family:inherit;cursor:pointer}.hb-card.sad button{background:#3c4656}";
function ymd(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
function today(t){try{return t||new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Jerusalem",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}catch(e){return ymd(new Date());}}
function find(t){var d=today(t);for(var i=0;i<D.length;i++)if(d>=D[i][1]&&d<=D[i][2])return D[i][0];return null;}
/* Birthdays (Dan 22 Dec 2026): month-day only, every year. No years or ages anywhere.
   On a memorial day the birthday banner waits and shows the next day instead ("belated"). */
var B=[["04-20","Daniel","דניאל"],["05-11","Topaz","טופז"],["07-14","Shawn","שון"],["03-14","Tamir","תמיר"]];
function addDay(d,n){var x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
function sadOn(d){for(var i=0;i<D.length;i++)if(d>=D[i][1]&&d<=D[i][2]&&H[D[i][0]].sad)return true;return false;}
function bdays(t){var d=today(t),y=addDay(d,-1),out=[];
 B.forEach(function(b,i){
  if(d.slice(5)===b[0]&&!sadOn(d))out.push({i:i,late:0});
  else if(y.slice(5)===b[0]&&sadOn(y)&&!sadOn(d))out.push({i:i,late:1});});
 return out;}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";";});}
function style(){if(!document.getElementById("hb-style")){var s=document.createElement("style");s.id="hb-style";s.textContent=CSS;document.head.appendChild(s);}}
function bcard(i){var b=B[i];return {e:"🎂",t:"Happy Birthday, "+b[1]+"!",f:["Today is "+b[1]+"'s birthday. Can you write a birthday message in English?","People sing \"Happy Birthday to You\" and blow out the candles on the cake.","It is a custom to make a wish before you blow out the candles."],w:[["birthday cake","עוגת יום הולדת"],["to make a wish","להביע משאלה"],["present","מתנה"]]};}
function card(k){var h=/^bd/.test(k)?bcard(+k.slice(2)):H[k],p=document.createElement("div");p.className="hb-pop";
 p.innerHTML='<div class="hb-card'+(h.sad?" sad":"")+'" role="dialog" aria-modal="true"><div class="em">'+h.e+"</div><h3>"+esc(h.t)+"</h3><ul>"+h.f.map(function(x){return "<li>"+esc(x)+"</li>";}).join("")+
  "</ul><h4>Words to Know</h4>"+h.w.map(function(w){return '<div class="hb-w"><span>'+esc(w[0])+"</span><span>"+esc(w[1])+"</span></div>";}).join("")+"<button>Close</button></div>";
 p.onclick=function(e){if(e.target===p||e.target.tagName==="BUTTON")p.remove();};document.body.appendChild(p);p.querySelector("button").focus();}
window.Holidays={
 html:function(lang,t){var k=find(t),bs=bdays(t),out="",tap=lang==="he"?"מקישים לכרטיס באנגלית על היום":"Tap for a short card about the day, in English";
  if(!k&&!bs.length)return "";style();
  if(k){var h=H[k];out+='<button class="hb'+(h.sad?" sad":"")+'" data-hb="'+k+'"><i>'+h.e+'</i><span><b dir="auto">'+esc(lang==="he"?h.he:h.en)+"</b><small>"+tap+"</small></span></button>";}
  bs.forEach(function(x){var b=B[x.i],txt=lang==="he"?(x.late?"יום הולדת שמח באיחור ל"+b[2]+"!":"יום הולדת שמח ל"+b[2]+"!"):(x.late?"Happy Belated Birthday, "+b[1]+"!":"Happy Birthday, "+b[1]+"!");
   out+='<button class="hb bd" data-hb="bd'+x.i+'"><i>🎂</i><span><b dir="auto">'+esc(txt)+"</b><small>"+tap+"</small></span></button>";});
  return out;},
 bind:function(root){if(!root)return;[].forEach.call(root.querySelectorAll("[data-hb]"),function(b){b.onclick=function(){card(b.getAttribute("data-hb"));};});},
 _keys:H};
})();
