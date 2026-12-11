(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  var mf=$('#mf'), mt=$$('#mftabs button'), picked=false;
  function setS(v){mf.dataset.s=v;mt.forEach(function(t){t.setAttribute('aria-pressed',t.dataset.s===v?'true':'false')})}
  mt.forEach(function(t){t.addEventListener('click',function(){picked=true;setS(t.dataset.s)})});
  function autoNext(){ if(picked||RM) return; var d=mf.dataset.s==='a'?17500:12800;
    setTimeout(function(){ if(picked) return; if(!document.hidden) setS(mf.dataset.s==='a'?'b':'a'); autoNext() },d) }
  autoNext();
})();
