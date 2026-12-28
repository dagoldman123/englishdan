/* Signed: Claude, for Dan Goldman, 28 Dec 2026. What: a back-to-top button that appears on long pages after scrolling down. */
(function(){
  var b=document.createElement('button');
  b.type='button';b.className='to-top';b.hidden=true;b.textContent='↑';
  b.setAttribute('aria-label','חזרה לראש העמוד');b.title='חזרה לראש העמוד';
  b.addEventListener('click',function(){
    var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:0,behavior:still?'auto':'smooth'});
  });
  document.body.appendChild(b);
  function check(){b.hidden=!(window.scrollY>window.innerHeight&&document.documentElement.scrollHeight>window.innerHeight*2);}
  window.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check);check();
})();
