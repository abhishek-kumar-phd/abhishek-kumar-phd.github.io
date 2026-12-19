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
