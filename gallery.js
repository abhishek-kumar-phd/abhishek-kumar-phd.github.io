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
