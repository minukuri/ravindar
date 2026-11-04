/* Wisemaster - main.js */
// sticky shadow
const nav=document.getElementById('nav');
addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>20),{passive:true});

// counters
function count(el){
  const to=parseFloat(el.dataset.to),dec=+el.dataset.dec||0,t0=performance.now(),dur=1600;
  (function tick(t){const p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);
    el.textContent=(to*e).toFixed(dec); if(p<1)requestAnimationFrame(tick);})(t0);
}
// scroll reveal + counters
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.count').forEach(count);
  io.unobserve(e.target);
}),{threshold:.2});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%4)*80+'ms';io.observe(el)});
document.querySelectorAll('.hero .count').forEach(count);
