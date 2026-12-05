/* Prep. — animații ușoare: bară de progres, etapizare, numere care cresc */
(function(){
 const root=document.querySelector('#screen-landing .pl');if(!root)return;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(still)return;
 [['.pl-exams',' .pl-ex'],['.pl-plans',' .pl-plan'],['.pm-grid',' .pm-card'],['.pl-stats',' li']].forEach(([c,s])=>{
  root.querySelectorAll(c).forEach(box=>box.querySelectorAll(s.trim()).forEach((el,i)=>el.style.setProperty('--fd',(i*90)+'ms')));
 });
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
  const el=e.target,m=el.textContent.trim().match(/^([\d.]+)(\+?)$/);if(!m)return;
  const end=parseInt(m[1].replace(/\./g,''),10),suf=m[2],t0=performance.now();
  (function s(n){const p=Math.min(1,(n-t0)/1300),v=Math.round(end*(1-Math.pow(1-p,4)));el.textContent=v.toLocaleString('ro-RO')+suf;if(p<1)requestAnimationFrame(s)})(t0);
 }),{threshold:.6});
 root.querySelectorAll('.pl-stats b').forEach(b=>io.observe(b));
})();
