/* Signed: Claude, for Dan Goldman, 29 Dec 2026. What: moves the packages and flags as the page scrolls. Why: Dan asked. */
(function(){
var root=document.documentElement,fly=document.getElementById('fly'),S=[].slice.call(fly.querySelectorAll('.st')),N=S.length,
snaps=document.getElementById('snaps'),dots=document.getElementById('dots'),all=document.getElementById('all'),c=document.getElementById('sky'),x=c.getContext('2d'),
head=document.querySelector('.site-header'),quiz=document.getElementById('quiz');
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,flat=calm||location.hash==='#all',cam=0,last=-1,dirty=true,back=0,loop=fly.hasAttribute('data-loop'),lap=0;
if(quiz)quiz.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.textContent==='Apollonia'){quiz.hidden=true;document.getElementById('prize').hidden=false;dirty=true}else{b.disabled=true;document.getElementById('msg').textContent='לא בדיוק, נסו שוב'}}});
var F=["data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27120%27%20height%3D%2760%27%20viewBox%3D%270%200%2060%2030%27%3E%3CclipPath%20id%3D%27t%27%3E%3Cpath%20d%3D%27M30%2C15h30v15zv15h-30zh-30v-15zv-15h30z%27%2F%3E%3C%2FclipPath%3E%3Cpath%20d%3D%27M0%2C0v30h60v-30z%27%20fill%3D%27%23012169%27%2F%3E%3Cpath%20d%3D%27M0%2C0%2060%2C30M60%2C0%200%2C30%27%20stroke%3D%27%23fff%27%20stroke-width%3D%276%27%2F%3E%3Cpath%20d%3D%27M0%2C0%2060%2C30M60%2C0%200%2C30%27%20clip-path%3D%27url%28%23t%29%27%20stroke%3D%27%23C8102E%27%20stroke-width%3D%274%27%2F%3E%3Cpath%20d%3D%27M30%2C0v30M0%2C15h60%27%20stroke%3D%27%23fff%27%20stroke-width%3D%2710%27%2F%3E%3Cpath%20d%3D%27M30%2C0v30M0%2C15h60%27%20stroke%3D%27%23C8102E%27%20stroke-width%3D%276%27%2F%3E%3C%2Fsvg%3E","data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27110%27%20height%3D%2780%27%20viewBox%3D%270%200%20220%20160%27%3E%3Crect%20width%3D%27220%27%20height%3D%27160%27%20fill%3D%27%23fff%27%2F%3E%3Crect%20y%3D%2715%27%20width%3D%27220%27%20height%3D%2725%27%20fill%3D%27%230038b8%27%2F%3E%3Crect%20y%3D%27120%27%20width%3D%27220%27%20height%3D%2725%27%20fill%3D%27%230038b8%27%2F%3E%3Cpath%20d%3D%27M110%2050L136%2095H84ZM110%20110L136%2065H84Z%27%20fill%3D%27none%27%20stroke%3D%27%230038b8%27%20stroke-width%3D%276%27%2F%3E%3C%2Fsvg%3E"].map(function(u){return Object.assign(new Image(),{src:u,onload:function(){dirty=true}})});
var P=[];for(var i=0;i<60;i++)P.push({x:(Math.random()-.5)*2400,y:(Math.random()-.5)*1800,z:Math.random()*4000,f:i<36?i%2:-1});
function step(){return (snaps.firstChild&&snaps.firstChild.offsetHeight)||innerHeight}
function size(){c.width=innerWidth;c.height=innerHeight;snaps.style.marginTop=-(head?head.offsetHeight:0)+'px';dirty=true}
function go(i,smooth){scrollTo({top:i*step(),behavior:smooth?'smooth':'auto'})}
S.forEach(function(_,i){snaps.appendChild(document.createElement('div'));var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','תחנה '+(i+1));d.onclick=function(){go(i,true)};dots.appendChild(d)});
if(loop)for(var j=0;j<2;j++)snaps.appendChild(document.createElement('div'));
function hash(){var i=S.findIndex(function(e){return e.id&&'#'+e.id===location.hash});if(i<0)return;if(flat)S[i].scrollIntoView();else go(i)}
function view(){root.classList.toggle('fly',!flat);root.classList.toggle('loop',loop);all.textContent=flat?'חזרה לטיסה':(all.dataset.label||'להצגת כל החבילות');all.hidden=calm;
if(flat){S.forEach(function(e){e.inert=false;e.removeAttribute('style')});scrollTo(0,0)}else{size();scrollTo(0,back)}dirty=true}
all.onclick=function(){if(!flat)back=scrollY;flat=!flat;view()};
addEventListener('resize',size);addEventListener('hashchange',hash);size();view();hash();
(function f(){
var t=scrollY/step(),top=head?Math.max(0,head.getBoundingClientRect().bottom):0;
if(loop&&!flat&&t>=N-.02){scrollTo(0,Math.max(0,scrollY-N*step()));t=Math.max(0,t-N);cam-=N;lap++;last=cam+1}cam+=(t-cam)*.12;if(Math.abs(t-cam)<.001)cam=t;
var bar=document.querySelector('.review-ticker'),low=bar?bar.offsetHeight:0;all.style.top=(top+8)+'px';
if(!flat&&(fly.style.top!==top+'px'||fly.style.bottom!==low+'px')){fly.style.top=top+'px';fly.style.bottom=low+'px';dirty=true}
if(dirty||cam!==last){last=cam;dirty=false;
if(!flat){var H=innerHeight-top-low,out=loop?1:Math.max(0,1-Math.max(0,cam-(N-1))*2.5);
S.forEach(function(e,i){var d=i-cam;if(loop){d=((d%N)+N)%N;if(d>N/2)d-=N}var fit=Math.min(1,(H-118)/e.offsetHeight),side=i%2?1:-1,o=(d<0?Math.max(0,1+d*2):Math.max(0,1-d*.92))*out,on=Math.abs(d)<.5&&o>.3;
e.style.transform='translate(-50%,-50%) translate3d('+side*d*innerWidth*.45+'px,0,'+(d<0?-d*500:-d*1100)+'px) rotateY('+(-side*Math.max(-1,Math.min(1,d))*28)+'deg) scale('+fit+')';
e.style.opacity=o;e.style.zIndex=100-Math.round(Math.abs(d)*10);e.style.visibility=o<.02?'hidden':'visible';e.inert=!on;e.style.pointerEvents=on?'auto':'none'});
dots.style.visibility=out<.5?'hidden':'visible';all.style.visibility=out<.5?'hidden':'visible';
[].forEach.call(dots.children,function(b,i){b.classList.toggle('on',i===(Math.round(cam)+N)%N)})}else{all.style.visibility='visible'}
x.clearRect(0,0,c.width,c.height);
P.forEach(function(p){var z=((p.z-(cam+(flat?0:lap*N))*900)%4000+4000)%4000+100,k=600/z,X=c.width/2+p.x*k,Y=c.height/2+p.y*k;
if(p.f>=0){var im=F[p.f],w=Math.max(16,Math.min(36,44*k)),h=w*(p.f?8/11:.5);x.globalAlpha=.42*Math.min(1,(z-100)/300)*Math.min(1,(4100-z)/900);if(im.complete&&im.naturalWidth)x.drawImage(im,X-w/2,Y-h/2,w,h)}
else{x.globalAlpha=Math.min(.5,(4100-z)/6000);x.fillStyle='#fff';x.beginPath();x.arc(X,Y,Math.min(5,3*k),0,7);x.fill()}})}
requestAnimationFrame(f)})();
document.fonts.ready.then(function(){dirty=true});
})();
