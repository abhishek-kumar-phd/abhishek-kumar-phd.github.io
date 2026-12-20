// Display settings for the whole page and each individual slide.
// Restrict styles to supported font stacks and six-digit colors.
const fonts = new Map([
  ['Inter', 'Inter, Arial, sans-serif'],
  ['Space Grotesk', '"Space Grotesk", Inter, sans-serif'],
  ['Manrope', 'Manrope, Inter, sans-serif'],
  ['Georgia', 'Georgia, "Times New Roman", serif'],
  ['System', 'system-ui, sans-serif']
])
function applyTheme(element, settings, defaults) {
  const properties = {
    headingColor: '--ink', textColor: '--muted', accentColor: '--accent', backgroundColor: '--paper'
  }
  for (const [key, variable] of Object.entries(properties)) {
    const value = settings[key]
    element.style.setProperty(variable, /^#[0-9a-f]{6}$/i.test(value) ? value : defaults[key])
  }
  for (const key of ['headingFont','bodyFont']) {
    const family = fonts.get(settings[key]) || fonts.get(defaults[key]) || fonts.get('Inter')
    element.style.setProperty('--'+key, family)
  }
}

// This component reads the same content.js in preview and on the visitor page.
// Its controls stay mounted while the slide changes so keyboard focus is stable.
function mountSlideshow(requestedIndex) {
  const hero = $('.hero')
  const {slides, autoplay, seconds} = data.slideshow
  const duration = Math.max(4, Math.min(30, Number(seconds)||9)) * 1000
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const editing = window.parent !== window
  let index = Math.min(Math.max(0, requestedIndex || 0), slides.length - 1)
  let playing = !editing && autoplay==='On' && slides.length>1 && !reduced.matches
  let visible = false, timer, start
  const header = $('header')
  // Follow the opening slide until the visitor scrolls into the main page.
  function syncHeader() {
    applyTheme(header, visible === false ? data.theme : slides[index], data.theme)
  }
  const projectOf = slide => projects.find(p=>p.id===slide.projectId)
  hero.style.setProperty('--duration', duration+'ms')
  hero.innerHTML = `
    <div class="wrap showcase">
      <div class="rail" ${slides.length<2?'hidden':''}>
        <button id="playback">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path class="pause" d="M9 6v12m6-12v12"/><path class="play" d="M7 4l12 8-12 8Z"/></svg>
        </button>
        <span class="fraction" aria-hidden="true"></span>
        <div class="choices" role="group" aria-label="Choose featured project">
          ${slides.map((s,i)=>{
            const label = projectOf(s)?.name || s.headline
            return `<button aria-label="${i+1} of ${slides.length} · ${esc(label)}" aria-controls="feature"><span>${esc(label)}</span></button>`
          }).join('')}
        </div>
      </div>
      <div class="hero-layout" id="feature" role="group" aria-roledescription="slide"></div>
    </div>`
  const stage = $('#feature')
  const playback = $('#playback')
  const choices = $$('.choices button')
  const counter = $('.fraction')

  function schedule() {
    clearTimeout(timer)
    const running = playing && visible && !document.hidden && !dialog.open
    hero.classList.toggle('running',running)
    playback.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
    playback.title = playback.getAttribute('aria-label')
    playback.classList.toggle('playing', playing)
    stage.setAttribute('aria-live',playing?'off':'polite')
    if (running) timer=setTimeout(()=>display(index+1),duration)
  }

  function pause() {
    if (!playing) return
    playing=false
    schedule()
  }
  function display(number) {
    index=(number+slides.length)%slides.length
    const slide=slides[index]
    const linked=projectOf(slide)
    applyTheme(hero,slide,data.theme)
    syncHeader()
    stage.setAttribute('aria-label',(index+1)+' of '+slides.length)
    counter.textContent=(index+1)+' / '+slides.length
    choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    const points=slide.showPoints==='Off'?[]:slide.points
    const mediaStyle = isDaylight(slide.image) ? 'daylight-shot' : isStudio(slide.image) ? 'studio-shot' : ({
      'assets/handheld-product.jpg':'original',
      'assets/standalone-product.jpg':'analyzer',
      'assets/bedside.jpg':'lab photograph',
      'assets/smartphone-photo.jpg':'phone photograph',
      'assets/wearable-wrist.jpg':'watch photograph'
    })[slide.image.src] || 'custom'
    stage.innerHTML=`
      <div class="intro">
        <div class="kicker">${esc(data.profile.field)}</div>
        <h1>${esc(slide.headline)}</h1>
        <p>${esc(slide.intro)}</p>
        ${linked ? `<button class="cta" id="open-lead">${esc(slide.action)}</button>` : ''}
      </div>
      <div class="product">
        <div class="stage ${mediaStyle}" role="group" aria-label="${esc(labels.instruction)}">
          <div class="object">${image(slide.image,true)}</div>
          ${points.map(pt=>`<button class="pin" style="left:${clamp(pt.x)}%;top:${clamp(pt.y)}%" aria-label="${esc(pt.title)}" aria-controls="readout">${plus}</button>`).join('')}
        </div>
        <div class="legend"><div id="readout" aria-live="polite"></div></div>
      </div>`
    if(linked) {
      const open=$('#open-lead')
      open.onpointerenter=pause
      open.onclick=()=>{pause();openProject(projects.indexOf(linked))}
    }
    const pins=$$('.pin')
    function selectPoint(which) {
      const point=points[which]
      pins.forEach((pin,i)=>pin.setAttribute('aria-pressed',String(i===which)))
      $('#readout').innerHTML=`<strong>${esc(point.title)}</strong><span>${esc(point.description)}</span>`
    }
    pins.forEach((pin,i)=>{
      pin.onclick=()=>{pause();selectPoint(i)}
      pin.onpointerenter=e=>{if(e.pointerType==='mouse') pin.click()}
    })
    if(points.length) selectPoint(0)
    else $('#readout').textContent=(isStudio(slide.image)||isDaylight(slide.image))?slide.image.alt:slide.image.credit
    schedule()
  }

  function selectSlide(number) {
    pause()
    display(number)
  }
  playback.onclick=()=>{
    playing=!playing
    schedule()
  }
  choices.forEach((button,i)=>button.onclick=()=>selectSlide(i))
  hero.onfocusin=e=>{
    if(e.target!==playback || e.target.matches(':focus-visible')) pause()
  }
  hero.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key) || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault()
    const target = e.key==='Home' ? 0 : e.key==='End' ? slides.length-1 : index+(e.key==='ArrowRight'?1:-1)
    selectSlide(target)
    choices[index].focus({preventScroll:true})
  }
  stage.ontouchstart=e=>{
    start=e.touches.length===1?e.touches[0]:null
  }
  stage.ontouchend=e=>{
    if(!start || slides.length<2) return
    const end=e.changedTouches[0]
    const dx=end.clientX-start.clientX, dy=end.clientY-start.clientY
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4) selectSlide(index+(dx<0?1:-1))
    start=null
  }
  stage.ontouchcancel=()=>{start=null}
  const observer=new IntersectionObserver(([entry])=>{
    // A few pixels behind the sticky header do not count as a visible slide.
    const inView = entry.isIntersecting && entry.intersectionRatio >= 0.3
    if(visible===inView) return
    visible=inView
    syncHeader()
    schedule()
  },{threshold:0.3})
  observer.observe(hero)
  reduced.addEventListener('change',pause)
  document.addEventListener('visibilitychange',schedule)
  dialog.addEventListener('close',schedule)
  display(index)
  return {
    get index(){return index},
    pause,
    destroy(){
      clearTimeout(timer)
      observer.disconnect()
      reduced.removeEventListener('change',pause)
      document.removeEventListener('visibilitychange',schedule)
      dialog.removeEventListener('close',schedule)
    }
  }
}
