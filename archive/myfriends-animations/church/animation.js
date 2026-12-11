(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$=function(s){return [].slice.call(document.querySelectorAll(s))};

  // reveal on scroll
  var rv=$$('.rv'), io=null;
  if(!('IntersectionObserver' in window)||RM){rv.forEach(function(e){e.classList.add('in')})}
  else{io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});rv.forEach(function(e){io.observe(e)})}


  // church picture: static glow instead of looping motion for reduced-motion
  if(RM){$$('.cpic animate, .cpic animateMotion').forEach(function(n){n.parentNode.removeChild(n)});$$('.cpic .ball').forEach(function(n){n.setAttribute('opacity','0')});$$('.cpic .lit').forEach(function(n){n.setAttribute('opacity','.7')});$$('.cpic .wg').forEach(function(n){n.setAttribute('opacity','1')})}
})();
