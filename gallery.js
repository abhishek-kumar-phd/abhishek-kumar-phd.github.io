const viewer=document.querySelector('#viewer');
const picture=viewer.querySelector('img');
const caption=viewer.querySelector('p');
if(typeof viewer.showModal==='function'){
 document.querySelectorAll('a.zoom').forEach(link=>link.addEventListener('click',event=>{
  if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  picture.src=link.href;
  picture.alt=link.querySelector('img').alt;
  caption.textContent=picture.alt;
  viewer.showModal();
 }));
 viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
}

const showcase = document.querySelector('.project-showcase');
if (showcase) {
 const slides = [...showcase.querySelectorAll('.hardware-box')];
 const controls = showcase.querySelector('.showcase-controls');
 const buttons = [...showcase.querySelectorAll('[data-project-step]')];
 const count = showcase.querySelector('.showcase-count');
 if (slides.length > 1 && controls && count && buttons.length === 2) {
  let active = 0;
  function show(i) {
   active = (i + slides.length) % slides.length;
   slides.forEach((slide, n) => {
    slide.hidden = n !== active;
    slide.setAttribute('aria-label', `${n + 1} of ${slides.length}`);
   });
   count.textContent = `Project ${active + 1} of ${slides.length}`;
  }
  buttons.forEach(button => button.addEventListener('click', () => show(active + Number(button.dataset.projectStep))));
  controls.hidden = false;
  show(0);
 }
}

/* Same-page case details. Following the original-image link remains the no-JS fallback. */
const detailsPanel = document.querySelector('#device-details');
if (detailsPanel) {
 const triggers = [...document.querySelectorAll('.device-detail-trigger')];
 const panelTitle = detailsPanel.querySelector('#device-panel-title');
 const panelContent = detailsPanel.querySelector('.device-panel-content');
 let currentTrigger = null, seen = false;
 function resetPanel(returnFocus) {
  if (!currentTrigger) return;
  const prior = currentTrigger;
  currentTrigger = null;
  triggers.forEach(a => a.setAttribute('aria-expanded','false'));
  if (returnFocus || detailsPanel.contains(document.activeElement)) prior.focus({preventScroll:!returnFocus});
  detailsPanel.hidden = true;
  panelContent.replaceChildren();
  seen = false;
 }
 triggers.forEach(link => {
  link.setAttribute('aria-controls','device-details');
  link.setAttribute('aria-expanded','false');
  link.addEventListener('click', event => {
   if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
   const tpl = document.getElementById('case-'+link.dataset.projectCase);
   if (!tpl) return;
   event.preventDefault();
   if (currentTrigger === link) { resetPanel(true); return; }
   currentTrigger = link;
   seen = false;
   triggers.forEach(a => a.setAttribute('aria-expanded',String(a.dataset.projectCase===link.dataset.projectCase)));
   panelTitle.textContent = link.dataset.projectTitle;
   panelContent.replaceChildren(tpl.content.cloneNode(true));
   detailsPanel.hidden = false;
   panelTitle.focus({preventScroll:true});
   detailsPanel.scrollIntoView({block:'start',behavior:'instant'});
   seen = detailsPanel.getBoundingClientRect().top < document.documentElement.clientHeight;
  });
 });
 detailsPanel.querySelector('.device-panel-close').addEventListener('click',()=>resetPanel(true));
 document.addEventListener('keydown', e=>{if(e.key==='Escape' && currentTrigger && !document.querySelector('#viewer[open]'))resetPanel(true);});
 let frame = 0;
 window.addEventListener('scroll',()=>{
  if (!currentTrigger || frame) return;
  frame = requestAnimationFrame(()=>{
   frame = 0;
   if (!currentTrigger) return;
   const r = detailsPanel.getBoundingClientRect();
   const height = document.documentElement.clientHeight;
   const top = Math.max(54, document.querySelector('.masthead')?.getBoundingClientRect().bottom || 0);
   if(r.bottom>top && r.top<height) seen=true;
   if(seen && (r.bottom<top-24 || r.top>height+48))resetPanel(false);
  });
 },{passive:true});
}
