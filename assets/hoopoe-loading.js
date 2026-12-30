/* Hoopoe loading overlay — Psyduck, 2026-12-30. What: approved preview bird exactly, as a non-blocking overlay. Why: Dan asked to add it to Let's Learn loading screens and lesson entry. How: canvas pointer-events:none, MutationObserver watches loading text, bird flies off when it disappears; reduced-motion perched. No Let's Learn content/logic changed. */
(()=>{
const cv=document.createElement('canvas');cv.id='bird';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';document.body.appendChild(cv);const ctx=cv.getContext('2d');
let W,H,DPR;function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let loading=null;
function perch(){if(!loading||!loading.isConnected)return{x:W*0.72,y:H*0.38};const r=loading.getBoundingClientRect();return{x:r.left+r.width*0.82,y:r.top-6}}
let mode=reduced?'perched':'fly',t0=performance.now(),seed=Math.random()*100;
let pos={x:W*0.2,y:H*0.3},prev={...pos},vel={x:2,y:0},heading=0,bank=0,scale=1.5,flap=0,glide=0,facing=1;
let from={...pos},landStart=0,perchT=0,exit=false;
let mouse={x:-999,y:-999,seen:false},hover=0,eyeLook={x:0,y:0},hoverHead=0,lastStartle=0;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const P=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)});
function rng(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function flyTarget(t){const s=seed+Math.floor(t/9000)*17;
  return{x:W*(0.5+0.38*Math.sin(t*0.00042+s)+0.10*Math.sin(t*0.0011+s*2)),
         y:H*(0.42+0.28*Math.sin(t*0.00063+s*1.7)+0.08*Math.cos(t*0.0017+s))}}
function hoopoeExit(){if(mode!=='gone'){exit=true;mode='exit';t0=performance.now();from={...pos}}}
function hoopoeEnter(){if(mode==='gone'||exit){pos={x:-80,y:H*0.35};prev={...pos};vel={x:5,y:-1};exit=false;mode=reduced?'perched':'fly';t0=performance.now()}}
function startleAway(now,px,py,power=1){
  if(mode==='gone'||reduced||now-lastStartle<900)return;lastStartle=now;
  const dx=pos.x-px,dy=pos.y-py,d=Math.max(24,Math.hypot(dx,dy));
  mode='fly';t0=now-2500;seed+=31;exit=false;
  vel.x=(dx/d)*8.5*power;vel.y=(dy/d)*6.5*power-3.5;flap+=1.2;
}
addEventListener('pointermove',e=>{
  mouse={x:e.clientX,y:e.clientY,seen:true};
  const d=Math.hypot(e.clientX-pos.x,e.clientY-pos.y);
  if(d<82)startleAway(performance.now(),e.clientX,e.clientY,1);
},{passive:true});
addEventListener('pointerdown',e=>{
  mouse={x:e.clientX,y:e.clientY,seen:true};
  if(Math.hypot(e.clientX-pos.x,e.clientY-pos.y)<105)startleAway(performance.now(),e.clientX,e.clientY,1.15);
});

/* ---------- painted feather renderer ---------- */
function featherShape(len,w,bend=0){
  ctx.beginPath();ctx.moveTo(0,0);
  ctx.bezierCurveTo(len*.22,-w*.62,len*.68,-w*.55+bend,len,bend);
  ctx.bezierCurveTo(len*.72,w*.48+bend,len*.25,w*.58,0,0);ctx.closePath();
}
function paintFeather(x,y,ang,len,w,stops,o={}){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  const bend=o.bend||0;
  featherShape(len,w,bend);
  const g=ctx.createLinearGradient(0,0,len,0);
  for(const [p,c] of stops)g.addColorStop(p,c);
  ctx.fillStyle=g;ctx.fill();
  ctx.save();featherShape(len,w,bend);ctx.clip();
  // transverse band (wing bars / tail band / crest tip), following feather width
  if(o.band){const [a,b,c]=o.band;ctx.fillStyle=c;
    ctx.beginPath();ctx.moveTo(len*a,-w);ctx.lineTo(len*b,-w*.82+bend*.4);
    ctx.lineTo(len*b,w*.82+bend*.4);ctx.lineTo(len*a,w);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(len*b,-w,Math.max(1,len*.025),w*2);}
  // top light / underside shade
  let sg=ctx.createLinearGradient(0,-w,0,w);
  sg.addColorStop(0,'rgba(255,240,210,'+(o.light??.20)+')');
  sg.addColorStop(.48,'rgba(255,255,255,0)');
  sg.addColorStop(1,'rgba(35,14,4,'+(o.shade??.30)+')');
  ctx.fillStyle=sg;ctx.fillRect(0,-w,len,w*2);
  // barbs: fine diagonal strokes from shaft to each vane edge
  const n=o.barbs??14;
  ctx.lineWidth=Math.max(.45,w*.045);ctx.lineCap='round';
  for(let i=0;i<n;i++){
    const f=.08+.88*i/(n-1),sx=len*f,sy=bend*f*f;
    const spread=w*.52*Math.sin(Math.PI*Math.min(1,f*1.12))+.4;
    const jitter=(rng((o.seed||0)+i*3.7)-.5)*1.6;
    ctx.strokeStyle=i%2?(o.barbDark||'rgba(45,20,6,.11)'):(o.barbLight||'rgba(255,232,190,.12)');
    ctx.beginPath();ctx.moveTo(sx,sy);
    ctx.quadraticCurveTo(sx-len*.045,sy-spread*.55,sx-len*.10,sy-spread+jitter);ctx.stroke();
    ctx.beginPath();ctx.moveTo(sx,sy);
    ctx.quadraticCurveTo(sx-len*.045,sy+spread*.55,sx-len*.10,sy+spread+jitter);ctx.stroke();
  }
  // a few separated barb notches near the tip
  if(o.notches){ctx.strokeStyle='rgba(20,12,6,.35)';ctx.lineWidth=.7;
    for(let i=0;i<o.notches;i++){const f=.72+i*.07;
      ctx.beginPath();ctx.moveTo(len*f,bend*f*f-w*.34);ctx.lineTo(len*(f+.05),bend*f*f-w*.05);ctx.stroke();}}
  ctx.restore();
  // shaft / rachis with highlight
  ctx.strokeStyle=o.shaft||'rgba(70,38,16,.75)';ctx.lineWidth=Math.max(.7,w*.09);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-len*.03,0);ctx.quadraticCurveTo(len*.5,bend*.45,len*.97,bend);ctx.stroke();
  ctx.strokeStyle='rgba(255,238,205,.45)';ctx.lineWidth=Math.max(.35,w*.035);
  ctx.beginPath();ctx.moveTo(0,-w*.07);ctx.quadraticCurveTo(len*.5,bend*.45-w*.07,len*.9,bend-w*.04);ctx.stroke();
  featherShape(len,w,bend);ctx.strokeStyle=o.edge||'rgba(48,22,6,.22)';ctx.lineWidth=.65;ctx.stroke();
  ctx.restore();
}
const ORANGE=[[0,'#9c4a12'],[.28,'#cf6c1e'],[.62,'#ed9440'],[1,'#c96a24']];
const ORANGE_L=[[0,'#b85c1a'],[.35,'#e88936'],[.72,'#f6b26b'],[1,'#dd8438']];
const CREAM=[[0,'#c98d55'],[.45,'#eec493'],[1,'#f7ddae']];
const BLACKF=[[0,'#050507'],[.35,'#1d1d24'],[.72,'#33333d'],[1,'#101016']];
const WHITEF=[[0,'#cfc4ae'],[.4,'#f4ead2'],[1,'#fffaf0']];

/* ---------- wings: two joints, individual flight feathers ---------- */
function wingGeom(phase,fold,s,far){
  const f=Math.sin(phase),lag=Math.sin(phase-.85),lag2=Math.sin(phase-1.45);
  const sh={x:(far?-2:2)*s,y:(far?-11:-8)*s};
  const openEl={x:-24*s,y:(-30+f*27)*s}, openWr={x:-58*s,y:(-24+lag*40)*s}, openTip={x:-88*s,y:(-10+lag2*50)*s};
  const foldEl={x:-17*s,y:0}, foldWr={x:-40*s,y:9*s}, foldTip={x:-57*s,y:17*s};
  return{sh,el:P(openEl,foldEl,fold),wr:P(openWr,foldWr,fold),tip:P(openTip,foldTip,fold),f,lag,lag2};
}
function drawWing(phase,fold,s,far){
  const G=wingGeom(phase,fold,s,far),dim=far?.72:1;
  ctx.save();ctx.translate(G.sh.x,G.sh.y);ctx.rotate((Math.sin(phase)*.55-.08)*(1-fold)+fold*.04);ctx.translate(-G.sh.x,-G.sh.y);
  const black=far?[[0,'#0a0a0d'],[.5,'#24242c'],[1,'#14141a']]:BLACKF;
  const white=far?[[0,'#a99c84'],[.5,'#d8cbb0'],[1,'#eee2c8']]:WHITEF;
  // secondaries along upper arm + inner forearm
  for(let i=0;i<8;i++){const t=i/7;
    const base=t<.5?P(G.sh,G.el,t*2):P(G.el,G.wr,(t-.5)*2);
    const ang=lerp(1.82,2.28,t)+fold*.55+Math.sin(phase-.5-i*.16)*.05*(1-fold);
    const len=lerp(40,54,t)*s*(1-fold*.28);
    paintFeather(base.x,base.y,ang,len,10.5*s,black,
      {band:[.46,.68,far?'#d8cbb0':'#f6ecd6'],seed:(far?300:100)+i*13,barbs:15,notches:2,
       barbLight:'rgba(230,225,210,.16)',barbDark:'rgba(0,0,0,.35)',shaft:'rgba(210,200,180,.55)'});
  }
  // primaries: separated, trailing with individual lag
  for(let i=0;i<9;i++){const t=i/8;
    const base=P(G.wr,G.tip,t);
    const sep=(1-fold)*Math.sin(phase-1.1-i*.22)*.075;
    const ang=lerp(2.28,2.88,t)+fold*.35+sep;
    const len=lerp(58,44,Math.abs(t-.45))*s*(1-fold*.30);
    paintFeather(base.x,base.y,ang,len,9.5*s,black,
      {band:[.40,.62,far?'#d8cbb0':'#f8efdb'],seed:(far?500:200)+i*17,barbs:16,notches:3,
       barbLight:'rgba(235,230,215,.15)',barbDark:'rgba(0,0,0,.38)',shaft:'rgba(215,205,185,.55)'});
  }
  // greater coverts: black/white barred row over flight-feather bases
  for(let i=0;i<11;i++){const t=i/10;
    const base=t<.45?P(G.sh,G.el,t/.45):t<.78?P(G.el,G.wr,(t-.45)/.33):P(G.wr,G.tip,(t-.78)/.22);
    const ang=lerp(1.95,2.62,t)+fold*.45;
    paintFeather(base.x,base.y-2*s,ang,lerp(25,19,t)*s,9*s,i%2?white:black,
      {seed:(far?700:400)+i*11,barbs:9,light:.16,shade:.26});
  }
  // median + lesser coverts: layered orange scallops toward leading edge
  for(let row=0;row<3;row++)for(let i=0;i<10-row;i++){const t=i/(9-row||1);
    const base=t<.5?P(G.sh,G.el,t*2):P(G.el,G.wr,(t-.5)*2);
    const lift=(1+row*2.2)*s;
    paintFeather(base.x+row*2*s,base.y-lift,1.95+fold*.45+t*.55,
      (19-row*3)*s,8.5*s,row===0?(i%2?white:black):(far?ORANGE:ORANGE_L),
      {seed:(far?900:600)+row*40+i*7,barbs:8,light:.24,shade:.24});
  }
  // feathered leading edge / arm
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  const ag=ctx.createLinearGradient(G.sh.x,G.sh.y,G.tip.x,G.tip.y);
  ag.addColorStop(0,far?'rgba(138,74,22,.55)':'rgba(201,106,36,.55)');ag.addColorStop(1,far?'rgba(93,52,16,.55)':'rgba(156,74,18,.55)');
  ctx.strokeStyle=ag;ctx.lineWidth=5.5*s*dim;
  ctx.beginPath();ctx.moveTo(G.sh.x+8*s,G.sh.y);ctx.quadraticCurveTo(G.el.x,G.el.y-3*s,G.wr.x,G.wr.y);
  ctx.quadraticCurveTo(P(G.wr,G.tip,.55).x,P(G.wr,G.tip,.55).y,G.tip.x,G.tip.y);ctx.stroke();
  ctx.strokeStyle='rgba(255,226,180,.5)';ctx.lineWidth=1.4*s;
  ctx.beginPath();ctx.moveTo(G.sh.x+8*s,G.sh.y-3*s);ctx.quadraticCurveTo(G.el.x,G.el.y-6*s,G.wr.x,G.wr.y-3*s);ctx.stroke();
  ctx.restore();ctx.restore();
}

/* ---------- body / head ---------- */
function bodyPath(){
  ctx.beginPath();
  ctx.moveTo(-38,0);
  ctx.bezierCurveTo(-34,-19,-12,-27,8,-25);
  ctx.bezierCurveTo(27,-23,40,-12,39,2);
  ctx.bezierCurveTo(38,17,22,27,2,28);
  ctx.bezierCurveTo(-20,29,-36,18,-38,0);ctx.closePath();
}
function drawBody(){
  bodyPath();
  const g=ctx.createLinearGradient(-20,-28,18,30);
  g.addColorStop(0,'#f0a257');g.addColorStop(.42,'#dd7c2c');g.addColorStop(.78,'#c05f1a');g.addColorStop(1,'#93450f');
  ctx.fillStyle=g;ctx.fill();
  ctx.save();bodyPath();ctx.clip();
  // layered contour feathers, following body flow
  for(let row=0;row<7;row++)for(let i=0;i<9;i++){
    const x=-34+i*8.6+(row%2)*4.2,y=-21+row*7.4;
    const belly=y>7;
    paintFeather(x,y,.22+row*.045,19,10.5,belly?CREAM:(row<2?ORANGE_L:ORANGE),
      {seed:1000+row*50+i*9,barbs:6,light:.18,shade:.18,shaft:'rgba(120,64,24,.28)'});
  }
  // breast shading, warm highlight, lower shadow
  let rg=ctx.createRadialGradient(18,-12,4,8,4,58);
  rg.addColorStop(0,'rgba(255,226,175,.55)');rg.addColorStop(.55,'rgba(255,200,140,.08)');rg.addColorStop(1,'rgba(70,30,5,.34)');
  ctx.fillStyle=rg;ctx.fillRect(-42,-30,86,62);
  ctx.fillStyle='rgba(90,40,8,.20)';ctx.beginPath();ctx.ellipse(-6,27,36,10,0,0,7);ctx.fill();
  ctx.restore();
  bodyPath();ctx.strokeStyle='rgba(80,38,10,.45)';ctx.lineWidth=1;ctx.stroke();
  // pale rim light along back
  ctx.strokeStyle='rgba(255,230,190,.65)';ctx.lineWidth=1.6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-30,-14);ctx.bezierCurveTo(-14,-25,12,-25,28,-16);ctx.stroke();
}
function drawTail(phase,fold){
  for(let i=0;i<9;i++){const t=i/8-.5;
    paintFeather(-32,3+t*7,Math.PI+t*.62+fold*.10+Math.sin(phase)*.03,50-Math.abs(t)*10,8.6,BLACKF,
      {band:[.42,.62,'#f7efdc'],seed:1400+i*19,barbs:15,notches:2,
       barbLight:'rgba(235,230,215,.15)',shaft:'rgba(215,205,185,.55)'});
  }
  // orange uppertail coverts over the base
  for(let i=0;i<5;i++)paintFeather(-30,-4+i*3.4,Math.PI-.28+i*.14,22,8,ORANGE_L,{seed:1600+i*11,barbs:7});
}
function drawLegs(fold,legPush){
  if(fold<.25&&legPush<=0)return;
  const ext=8+legPush*13;
  for(const [dx,shade] of [[-5,'#6d4525'],[8,'#7d522c']]){
    // feathered thigh
    paintFeather(dx-3,17,1.25,17,10,CREAM,{seed:1700+dx,barbs:7});
    ctx.strokeStyle=shade;ctx.lineWidth=2.7;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(dx,24);ctx.lineTo(dx-1,24+ext);ctx.stroke();
    // scales
    ctx.strokeStyle='rgba(40,22,10,.55)';ctx.lineWidth=.8;
    for(let i=1;i<5;i++){ctx.beginPath();ctx.moveTo(dx-2.4,24+ext*i/5);ctx.lineTo(dx+1.2,24+ext*i/5);ctx.stroke()}
    // toes + claws
    const fy=24+ext;
    for(const [tx,ty] of [[-10,3],[-3,5],[5,5],[11,2]]){
      ctx.strokeStyle=shade;ctx.lineWidth=2.1;
      ctx.beginPath();ctx.moveTo(dx-1,fy);ctx.quadraticCurveTo(dx+tx*.6,fy+ty*.4,dx+tx,fy+ty);ctx.stroke();
      ctx.strokeStyle='#2c1c10';ctx.lineWidth=1.25;
      ctx.beginPath();ctx.moveTo(dx+tx,fy+ty);ctx.quadraticCurveTo(dx+tx+3.4,fy+ty+1.6,dx+tx+4.6,fy+ty+4.2);ctx.stroke();
    }
  }
}
function drawHead(crestFan,headTurn,peck,blink){
  ctx.save();ctx.translate(30,-15);ctx.rotate(headTurn+peck*.82);
  // crest: individual feathers fanning from crown, black tips
  const spread=lerp(.62,1.55,crestFan);
  for(let i=0;i<9;i++){const t=i/8;
    const ang=-2.62+t*spread+crestFan*.18;
    const len=30+Math.sin(t*Math.PI)*17-(t>.8?4:0);
    paintFeather(-5+t*5,-9+t*3,ang,len,7.4,ORANGE_L,
      {band:[.76,1,'#141419'],seed:1800+i*23,barbs:12,light:.26,shade:.24,bend:-1.5});
  }
  // head shape: forehead, crown, nape, cheek, throat
  const headPath=()=>{ctx.beginPath();
    ctx.moveTo(-15,-4);ctx.bezierCurveTo(-15,-16,-4,-21,5,-19);
    ctx.bezierCurveTo(15,-17,19,-8,17,1);ctx.bezierCurveTo(15,11,6,17,-3,16);
    ctx.bezierCurveTo(-12,15,-16,6,-15,-4);ctx.closePath()};
  headPath();
  const hg=ctx.createRadialGradient(-2,-13,3,2,0,27);
  hg.addColorStop(0,'#f7ba76');hg.addColorStop(.55,'#e88936');hg.addColorStop(1,'#b95514');
  ctx.fillStyle=hg;ctx.fill();
  ctx.save();headPath();ctx.clip();
  for(let row=0;row<5;row++)for(let i=0;i<5;i++)
    paintFeather(-14+i*7.4+(row%2)*3,-15+row*6.6,.35+row*.12,12.5,7.4,row>2?CREAM:ORANGE_L,
      {seed:2000+row*40+i*9,barbs:5,light:.20,shade:.16,shaft:'rgba(120,64,24,.25)'});
  let sg=ctx.createLinearGradient(0,-20,0,18);
  sg.addColorStop(0,'rgba(255,240,210,.28)');sg.addColorStop(1,'rgba(80,36,8,.26)');
  ctx.fillStyle=sg;ctx.fillRect(-18,-22,40,42);
  ctx.restore();
  headPath();ctx.strokeStyle='rgba(80,38,10,.42)';ctx.lineWidth=.9;ctx.stroke();
  // dark lore line from eye to beak
  ctx.strokeStyle='rgba(52,28,12,.65)';ctx.lineWidth=2.4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(9,-4);ctx.quadraticCurveTo(14,-3,18,-1);ctx.stroke();
  // long downcurved beak: upper + lower mandible, ridge highlight, nostril
  const beakG=ctx.createLinearGradient(14,-6,58,12);
  beakG.addColorStop(0,'#6b4a33');beakG.addColorStop(.45,'#43301f');beakG.addColorStop(1,'#191008');
  ctx.fillStyle=beakG;ctx.beginPath();
  ctx.moveTo(13,-5);ctx.bezierCurveTo(30,-4,47,1,59,11);
  ctx.bezierCurveTo(46,7.6,29,4,14,2.2);ctx.bezierCurveTo(11,0,11,-4,13,-6);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(122,86,58,.9)';ctx.beginPath();
  ctx.moveTo(14,3);ctx.bezierCurveTo(29,5,45,8,57,11.4);
  ctx.bezierCurveTo(44,11,28,10,15,7);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,226,190,.55)';ctx.lineWidth=1.15;
  ctx.beginPath();ctx.moveTo(15,-4.6);ctx.bezierCurveTo(31,-3.6,46,2,57,10);ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=.9;
  ctx.beginPath();ctx.moveTo(14,2.6);ctx.bezierCurveTo(30,4.6,45,7.6,57,11);ctx.stroke();
  ctx.fillStyle='rgba(12,7,4,.85)';ctx.beginPath();ctx.ellipse(19,-2.2,2.5,1.25,.35,0,7);ctx.fill();
  // eye: dark iris, brown ring, highlight, eyelid; pupil follows cursor
  const ex=7,ey=-5;
  if(blink>.5){
    ctx.strokeStyle='#2a1a0e';ctx.lineWidth=2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(ex-4.4,ey);ctx.quadraticCurveTo(ex,ey+2.6,ex+4.6,ey-.4);ctx.stroke();
    for(let i=0;i<4;i++){ctx.lineWidth=.8;ctx.beginPath();
      ctx.moveTo(ex-3+i*2,ey+1.2);ctx.lineTo(ex-3.6+i*2,ey+3.4);ctx.stroke()}
  }else{
    ctx.fillStyle='#3a2110';ctx.beginPath();ctx.arc(ex,ey,4.9,0,7);ctx.fill();
    ctx.fillStyle='#6d3d17';ctx.beginPath();ctx.arc(ex+eyeLook.x*.7,ey+eyeLook.y*.7,3.9,0,7);ctx.fill();
    ctx.fillStyle='#0d0703';ctx.beginPath();ctx.arc(ex+eyeLook.x,ey+eyeLook.y,2.75,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(ex+1.5+eyeLook.x,ey-1.7+eyeLook.y,1.05,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,240,215,.55)';ctx.beginPath();ctx.arc(ex-1.7+eyeLook.x,ey+1.8+eyeLook.y,.55,0,7);ctx.fill();
    ctx.strokeStyle='rgba(62,32,12,.8)';ctx.lineWidth=1.35;
    ctx.beginPath();ctx.arc(ex,ey,5.05,Math.PI*1.02,Math.PI*1.92);ctx.stroke();
  }
  ctx.restore();
}
function drawBird(x,y,ang,sc,flapPhase,fold,crestFan,headTurn,peck,blink,legPush){
  ctx.save();ctx.translate(x,y);
  ctx.save();ctx.translate(12*sc,34*sc);ctx.scale(1,.30);
  const g=ctx.createRadialGradient(0,0,2,0,0,52*sc);
  g.addColorStop(0,'rgba(0,0,0,.30)');g.addColorStop(.6,'rgba(0,0,0,.14)');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,52*sc,0,7);ctx.fill();ctx.restore();
  ctx.rotate(ang);ctx.scale(sc,sc);
  drawTail(flapPhase,fold);
  ctx.save();ctx.globalAlpha=.82;drawWing(flapPhase+.55,fold,.78,true);ctx.restore();       // far wing, darker
  drawBody();
  drawLegs(fold,legPush);
  drawWing(flapPhase,fold,1,false);            // near wing over body
  drawHead(crestFan,headTurn,peck,blink);
  ctx.restore();
}

/* ---------- behaviour ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(50,now-last);last=now;const t=now;
  ctx.clearRect(0,0,W,H);
  // hover awareness (canvas itself never blocks the page)
  const md=mouse.seen?Math.hypot(mouse.x-pos.x,mouse.y-pos.y):9999;
  const hoverTarget=md<230?clamp(1-(md-80)/150,0,1):0;
  hover=lerp(hover,hoverTarget,.07);
  if(mouse.seen){
    const dx=(mouse.x-pos.x)*facing,dy=mouse.y-pos.y;
    eyeLook.x=lerp(eyeLook.x,clamp(dx/90,-1.15,1.15),.12);
    eyeLook.y=lerp(eyeLook.y,clamp(dy/90,-1,1),.12);
    hoverHead=lerp(hoverHead,clamp(Math.atan2(dy,Math.abs(dx)+30),-.55,.55)*hover,.10);
  }
  if(mode==='gone'){requestAnimationFrame(frame);return}
  let fold=0,crest=.30+hover*.55,head=hoverHead,peck=0,leg=0;
  const blink=(t%3400)<130?1:0;
  if(reduced){const p=perch();pos={x:p.x,y:p.y-30};
    drawBird(pos.x,pos.y,0,1.62,.4,1,.75+hover*.25,hoverHead,0,blink,0);
    requestAnimationFrame(frame);return}
  if(mode==='fly'){
    const target=flyTarget(t);
    const ax=(target.x-pos.x)*.0016,ay=(target.y-pos.y)*.0016+(vel.y>0?.012:-.006);
    vel.x+=ax*dt*.06;vel.y+=ay*dt*.06;
    const sp=Math.hypot(vel.x,vel.y),max=7.5;if(sp>max){vel.x*=max/sp;vel.y*=max/sp}
    prev={...pos};pos.x+=vel.x*dt*.192;pos.y+=vel.y*dt*.192;
    const cyc=(t%1500)/1500;glide=cyc>.62?Math.min(1,(cyc-.62)/.12):Math.max(0,1-cyc/.12);
    flap+=dt*.028*(1-glide*.85)+hover*dt*.012;
    pos.y+=Math.sin(t*.012)*.9*(1-glide)+glide*1.1;
    fold=glide*.72;crest=.30+glide*.18+hover*.5;
    scale=1.58+.34*Math.sin(t*.0005+seed);
    if(t-t0>6500&&!exit&&hover<.35){mode='land';landStart=t;from={...pos}}
  }else if(mode==='land'){
    const p=perch(),k=clamp((t-landStart)/1600,0,1),e=ease(k);
    prev={...pos};
    pos.x=lerp(from.x,p.x,e)-Math.sin(k*Math.PI)*30;
    pos.y=lerp(from.y,p.y-30,e)-Math.sin(k*Math.PI)*46;
    flap+=dt*.034;fold=e*.9;crest=.35+e*.65;leg=e;scale=lerp(scale,1.62,e);
    if(k>=1){mode='perched';perchT=t}
  }else if(mode==='perched'){
    const p=perch(),k=t-perchT;pos={x:p.x,y:p.y-30};
    fold=1;scale=1.62;crest=Math.min(1,k/700)+hover*.2;
    head=hover>.12?hoverHead:Math.sin(k*.004)*.32;
    const hop=(k>1500&&k<1950)?Math.sin((k-1500)/450*Math.PI):0;
    pos.y-=hop*13;pos.x+=hop*4;
    peck=hover>.12?0:((k>2300&&k<2850)?Math.sin((k-2300)/550*Math.PI):0);
    flap=.4;
    if(k>3600&&hover<.3){mode='takeoff';t0=t;from={...pos}}
  }else if(mode==='takeoff'){
    const k=clamp((t-t0)/700,0,1);prev={...pos};
    leg=k<.25?k/.25:1-k;fold=1-k;crest=1-k*.65;
    pos.x=from.x+ease(k)*130;pos.y=from.y-Math.sin(k*Math.PI*.62)*120;
    flap+=dt*.04;vel={x:4,y:-3};
    if(k>=1){mode='fly';t0=t;seed+=13}
  }else if(mode==='exit'){
    const k=clamp((t-t0)/1500,0,1);prev={...pos};
    const tx=pos.x<W/2?-180:W+180;
    pos.x=lerp(from.x,tx,ease(k));pos.y=from.y-Math.sin(k*Math.PI)*90-k*40;
    flap+=dt*.036;fold=0;crest=.35;
    if(k>=1)mode='gone';
  }
  const vx=pos.x-prev.x,vy=pos.y-prev.y;
  if(Math.hypot(vx,vy)>.15){
    const target=clamp(Math.atan2(vy,Math.abs(vx)+2),-.65,.65);
    const turn=target-heading;heading+=turn*.08;bank=lerp(bank,clamp(turn*2.2,-.5,.5),.06);
    head+=clamp(turn*1.3,-.38,.38);
    if(Math.abs(vx)>.15)facing=vx<0?-1:1;
  }
  ctx.save();
  if(facing<0){ctx.translate(pos.x*2,0);ctx.scale(-1,1)}
  drawBird(pos.x,pos.y,heading+bank*.55,scale,flap,fold,clamp(crest,0,1.15),head,peck,blink,leg);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Wiring only: show approved bird while a loading message is visible; fly off after. */
const HOOPOE_LOADING=/Loading your (lessons|words)|Loading students|טוען את (השיעורים|המילים)|טוען תלמידים/i;
function hoopoeFindLoading(){
  const els=document.querySelectorAll('[aria-busy="true"],h1,h2,h3,p,div,section');
  for(const el of els){const t=(el.textContent||'').trim();if(t.length<90&&HOOPOE_LOADING.test(t)&&el.getBoundingClientRect().width>0)return el}
  return null;
}
function hoopoeSync(){const el=hoopoeFindLoading();if(el){loading=el;hoopoeEnter()}else if(loading){loading=null;hoopoeExit()}}
new MutationObserver(()=>hoopoeSync()).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-busy','class','style','hidden']});
addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('a,button,[role="button"]');if(!el)return;
  const t=(el.textContent||'')+' '+(el.getAttribute('href')||'');
  if(/lesson|שיעור|start|open|התחל|פתח/i.test(t)){hoopoeEnter();seed+=7;if(!reduced&&mode!=='exit'){mode='fly';t0=performance.now()}}
},{capture:true,passive:true});
hoopoeSync();

})();
