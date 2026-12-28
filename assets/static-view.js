/* Signed: Claude, for Dan Goldman, 28 Dec 2026.
   What: a button that turns off all movement on this page and shows the packages as a plain grid.
   How:  the choice is kept in this browser. Devices set to "less motion" get the still view by themselves. */
(function(){
  var KEY='ges_still',real=window.matchMedia.bind(window),os=real('(prefers-reduced-motion: reduce)').matches,on=os;
  try{if(localStorage.getItem(KEY)==='1')on=true;}catch(e){}
  if(on){
    document.documentElement.classList.add('static-view');
    window.matchMedia=function(q){return /prefers-reduced-motion:\s*reduce/.test(q)?{matches:true,media:q,addEventListener:function(){},addListener:function(){},removeEventListener:function(){},removeListener:function(){}}:real(q);};
  }
  document.addEventListener('DOMContentLoaded',function(){
    var at=document.getElementById('pricing'); if(!at||os)return;
    var b=document.createElement('button');b.type='button';b.className='b3-still';
    b.setAttribute('aria-pressed',on?'true':'false');
    b.textContent=on?'חזרה לתצוגה עם תנועה':'תצוגה ללא תנועה';
    b.addEventListener('click',function(){try{localStorage.setItem(KEY,on?'0':'1');}catch(e){}location.reload();});
    at.insertBefore(b,at.firstChild);
  });
})();
