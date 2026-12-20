// All portfolio copy and media live in content.js. Keep edited values plain text.
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[ch])
const link = url => /^https:\/\/[^\s]+$/i.test(url) ? esc(url) : '#'
const asset = src => {
  if (typeof src!=='string' || src.includes('..') ||
    !/^(assets\/[\w ./()-]+$|data:(image\/(?:png|jpe?g|webp|gif|avif)|application\/pdf);base64,)/i.test(src)) return ''
  return esc(window.PortfolioStudio?.mediaURL?.(src) ?? src)
}
// Keep the artwork distinct from photographs and CAD.
const isDaylight = photo => /^assets\/daylight-[a-z-]+\.webp$/.test(photo.src)
const isStudio = photo => /^assets\/studio-[a-z-]+\.webp$/.test(photo.src)
const image = (photo, priority = false) =>
  '<img src="'+asset(photo.src)+'" alt="'+esc(photo.alt)+'" '+(priority?'fetchpriority="high"':'loading="lazy"')+'>'
const xIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg>'
const download = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'
const plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>'
const clamp = n => Math.min(95, Math.max(5, Number(n)||5))
const dialog = $('#study')
const featuredCount = 3
// Choose 'about' for the portrait or 'top' for the device slideshow.
const homeSection = 'about'
let data, projects, labels, category, expanded, current, galleryIndex

// Page order is shared by the visitor page, keyboard navigation and editor.
let pageOrder = []
function customSection(item) {
  const block=document.createElement('section')
  const photo=item.format.startsWith('Photo') && item.images[0]
  block.id=item.id
  block.className='wrap section extra'+(photo?' extra-photo':'')+(item.format==='Photo left'?' extra-left':'')
  const copy=document.createElement('div')
  if(item.eyebrow.trim()) copy.innerHTML='<div class="kicker">'+esc(item.eyebrow)+'</div>'
  if(item.heading.trim()) {
    block.setAttribute('aria-labelledby',item.id+'-title')
    copy.insertAdjacentHTML('beforeend','<h2 id="'+item.id+'-title">'+esc(item.heading)+'</h2>')
  }
  const body=document.createElement('div')
  if(item.body.trim()) {
    if(item.format==='List') {
      body.innerHTML='<ul>'+item.body.split(/\r?\n/).filter(line=>line.trim())
        .map(line=>'<li>'+esc(line.trim())+'</li>').join('')+'</ul>'
    } else body.innerHTML='<p>'+esc(item.body)+'</p>'
  }
  const href=link(item.url.trim())
  if(href!=='#' && item.action.trim()) body.insertAdjacentHTML('beforeend',
    '<a href="'+href+'">'+esc(item.action.trim())+' <span aria-hidden="true">↗</span></a>')
  if(photo) {
    copy.append(body)
    block.innerHTML='<figure>'+image(photo)+(photo.credit.trim()?'<figcaption>'+esc(photo.credit)+'</figcaption>':'')+'</figure>'
    if(item.format==='Photo left') block.append(copy)
    else block.prepend(copy)
  } else {
    block.append(copy,body)
    if(!copy.childElementCount || !body.childElementCount) block.classList.add('extra-single')
    if(!copy.childElementCount && !body.childElementCount) block.hidden=true
  }
  return block
}
function arrangeSections(sections) {
  const main=$('main')
  for(const item of sections) {
    const node=PortfolioLayout.isExtra(item.id) ? customSection(item)
      : item.id==='methods' ? $('.method-wrap') : document.getElementById(item.id)
    if(!node) continue
    if(item.show==='Off') node.hidden=true
    const box=node.querySelector(':scope > .section') || node
    for(const side of ['top','bottom']) {
      if(item[side]!=='auto') box.style.setProperty('padding-'+side,item[side]+'px')
    }
    main.append(node)
  }
  pageOrder=sections.map(s=>s.id).filter(id=>{
    const node=document.getElementById(id)
    return node && !node.closest('[hidden]')
  })
  const home=pageOrder.includes(homeSection) ? homeSection : homeSection==='top' ? 'top' : pageOrder[0] || 'top'
  $('.brand').href='#'+home
  $('.skip').href=pageOrder.includes('work')?'#work':'#'+(pageOrder[0] || 'contact')
  $('.skip').textContent=pageOrder.includes('work')?'Skip to projects':'Skip to content'
  if(!pageOrder.includes('career')) $('.profile-position')?.remove()
}

let slideshow, selectedSkill = 0
function render(next, slideIndex=slideshow?.index || 0) {
  slideshow?.destroy()
  data = next
  const {profile:p, work:w, methods:m, contact:c} = data
  const sections=PortfolioLayout.apply(data.layout)
  const navigation=sections.filter(s=>s.show==='On' && ['about','work','career','skills','publications'].includes(s.id)).map(s=>s.id)
  navigation.push('contact')
  projects = w.projects
  labels = data.labels
  applyTheme(document.documentElement,data.theme,{
    headingColor:'#181918', textColor:'#575955', backgroundColor:'#faf9f6', accentColor:'#ff713d'
  })
  const resume = '<a class="resume" href="'+asset(p.pdf)+'" download="Resume.pdf">'+esc(labels.resume)+download+'</a>'
  document.title = p.name + ' — ' + p.field
  $('header').innerHTML = `
    <div class="wrap nav">
      <a class="brand" href="#${homeSection}"><b aria-hidden="true">${esc(p.initials)}</b>${esc(p.name)}</a>
      <nav id="links"><a href="#top">${esc(labels.slides)}</a>${navigation.map(id=>`<a href="#${id}">${esc(labels[id])}</a>`).join('')}</nav>
      ${resume}
      <button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="links"><span></span><span></span></button>
    </div>`
  const menu = $('#menu')
  const toggle = open => menu.setAttribute('aria-expanded', String(open))
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true')
  $$('header a').forEach(a=>a.onclick=()=>toggle(false))
  const categories = [...new Set(projects.map(p=>p.category))]
  $('main').innerHTML = `
    <section class="hero" aria-roledescription="carousel" aria-label="Featured projects"></section>
    ${profileSection(p,data.career,data.education)}
    <section class="wrap section" id="work" aria-labelledby="work-title">
      <div class="line">
        <h2 id="work-title">${esc(w.heading)}</h2>
        <button id="more" aria-expanded="false" aria-controls="filters projects"></button>
      </div>
      <div id="filters" role="group" aria-label="${esc(labels.work)}" hidden>
        ${[labels.all,...categories].map(name=>`<button aria-controls="projects">${esc(name)}</button>`).join('')}
      </div>
      <div id="projects"></div>
    </section>
    ${careerSection(data.career)}
    ${data.ecl ? eclSection(data.ecl) : ''}
    ${skillsSection(data.skills)}
    <div class="method-wrap">
      <details id="methods" class="wrap">
        <summary><strong>${esc(m.heading)}</strong><small>${m.entries.map(e=>esc(e.topic)).join(' · ')}</small>${plus}</summary>
        <div class="method-content">
          <div><div class="kicker">${esc(labels.methods)}</div><p>${esc(m.lead)}</p></div>
          <div>${m.entries.map(entry=>`<details name="method"><summary><span>${esc(entry.topic)}</span>${esc(entry.title)}${plus}</summary><p>${esc(entry.body)}</p></details>`).join('')}</div>
        </div>
      </details>
    </div>`
  researchSections(data)
  arrangeSections(sections)
  $('footer').innerHTML = `<div class="wrap section">
    <h2>${esc(c.heading)}</h2><p>${esc(c.invitation)}</p>
    <a class="email" href="mailto:${esc(c.email)}">${esc(c.email)}</a>
    <div class="bottom">${c.links.map(a=>`<a href="${link(a.url)}">${esc(a.title)}</a>`).join('')}
      <a href="#top">${esc(labels.back)}</a>
    </div></div>`
  slideshow = mountSlideshow(slideIndex)
  mountSkills()
  $$('.role-project').forEach(button=>button.onclick=()=>openProject(Number(button.dataset.index)))
  if(data.ecl) mountEcl(data.ecl)
  const filters = $$('#filters button')
  function chooseCategory(i) {
    category = i ? categories[i-1] : null
    filters.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    showProjects()
  }
  filters.forEach((btn,i)=>btn.onclick=()=>chooseCategory(i))
  expanded = false
  chooseCategory(0)
  $('#more').onclick = () => {
    expanded = !expanded
    chooseCategory(0)
  }
}

// Each example points to a figure in an existing case study. The gallery remains
// the single source for the image, description and credit. Figure numbers start at 1.
function skillsSection({heading,note,groups}) {
  return `<section id="skills" aria-labelledby="skills-title"><div class="wrap section">
    <h2 id="skills-title">${esc(heading)}</h2>
    ${note ? `<p class="skills-note">${esc(note)}</p>` : ''}
    <div class="skill-list" style="--groups:${groups.length}">
      ${groups.map((group,i)=>`
        <button id="skill-${i}" class="skill-select" aria-controls="sample-${i}" aria-expanded="false">
          <span class="skill-title">${esc(group.title)}</span>
          ${plus}
        </button>
        <div class="skill-detail" id="sample-${i}" role="region" aria-labelledby="skill-${i}" hidden></div>
      `).join('')}
    </div>
  </div></section>`
}

function mountSkills() {
  const buttons = $$('.skill-select')
  const details = $$('.skill-detail')
  function select(index, userAction = false) {
    selectedSkill = index
    const group = data.skills.groups[index]
    const projectIndex = projects.findIndex(p=>p.id===group.projectId)
    const project = projects[projectIndex]
    const photoIndex = (Number(group.figure)||1)-1
    const figure = project?.images[photoIndex] || project?.images[0]
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-expanded',String(i===index))
      button.setAttribute('aria-disabled',String(i===index))
      details[i].hidden = i!==index
    })
    const detail = details[index]
    detail.innerHTML = `
      ${figure ? `<figure>
        <div class="skill-art">${image(figure)}</div>
        <figcaption>${esc(figure.credit)}</figcaption>
      </figure>` : ''}
      <p class="skill-tools">${esc(group.tools)}</p>
      <p class="large">${esc(group.example)}</p>
      ${project ? `<button class="skill-project" aria-haspopup="dialog">${esc(project.name)}${plus}</button>` : ''}`
    if(project) detail.querySelector('button').onclick = () => openProject(projectIndex,project.images.indexOf(figure))
    if(userAction && window.matchMedia('(max-width:800px)').matches) {
      buttons[index].scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  buttons.forEach((button,index)=>button.onclick=()=>{
    if(index!==selectedSkill) select(index,true)
  })
  if(buttons.length) select(Math.min(Math.max(selectedSkill,0),buttons.length-1))
}

// The first role also appears beside the portrait. Keep the two views in sync.
function profileSection(profile,career,education) {
  const latest=career.roles[0]
  const {name,portrait,location,about,bio}=profile
  return `<section id="about" class="wrap section" aria-labelledby="profile-title">
    <figure>${image(portrait,true)}${portrait.credit ? `<figcaption>${esc(portrait.credit)}</figcaption>` : ''}</figure>
    <div class="profile-copy">
      <div class="kicker">${esc(labels.about)}</div>
      <h2 id="profile-title">${esc(name)}</h2>
      ${about ? `<p class="large">${esc(about)}</p>` : ''}
      ${bio ? `<p>${esc(bio)}</p>` : ''}
      ${profile.education ? `<p class="profile-note">${esc(profile.education)}</p>` : ''}
      ${latest ? `<a class="profile-position" href="#career">
        <strong>${esc(latest.title)}</strong>
        <span>${esc(latest.organization)}</span><span>${esc(location)}</span>
      </a>` : ''}
    </div>
    ${education?.degrees?.length ? educationSection(education) : ''}
  </section>`
}

function educationSection({heading,degrees}) {
  return `<section id="education" aria-labelledby="education-title">
    <h3 id="education-title">${esc(heading)}</h3>
    <div class="degrees">
      ${degrees.map(entry=>{
        const label=`<span class="degree-year">${esc(entry.year)}</span>
          <span class="degree-title">${esc(entry.title)}</span>
          <span class="degree-school">${esc(entry.school)}</span>`
        if(!entry.focus.trim()) return `<div class="degree-static">${label}</div>`
        return `<details name="education-focus">
          <summary>${label}${plus}</summary>
          <p>${esc(entry.focus)}</p>
        </details>`
      }).join('')}
    </div>
  </section>`
}

function careerSection({heading,roles,distinctionHeading,distinctions}) {
  return `<section id="career" class="wrap section" aria-labelledby="career-title">
    <h2 id="career-title">${esc(heading)}</h2>
    <div class="career-grid">
      <div class="roles">${roles.map(role=>{
        const i=projects.findIndex(p=>p.id===role.projectId)
        return `<article>
          <div class="role-dates">${esc(role.dates)}</div>
          <div class="role-body">
            <h3>${esc(role.title)}</h3>
            <div class="organization">${esc(role.organization)}</div>
            ${role.detail ? `<p>${esc(role.detail)}</p>` : ''}
            ${i>=0 ? `<button class="role-project" data-index="${i}" aria-haspopup="dialog">
              ${esc(projects[i].name)}${plus}
            </button>` : ''}
          </div>
        </article>`
      }).join('')}</div>
      <aside aria-labelledby="honors-title">
        <h3 id="honors-title">${esc(distinctionHeading)}</h3>
        <ul>${distinctions.map(item=>`<li><strong>${esc(item.title)}</strong>
          <p>${esc(item.detail)}</p></li>`).join('')}</ul>
      </aside>
    </div>
  </section>`
}

function showProjects() {
  const filtered = projects.map((project,i)=>({...project,i})).filter(p=>category===null || p.category===category)
  const list = expanded ? filtered : filtered.slice(0,featuredCount)
  $('#filters').hidden = !expanded
  $('#projects').classList.toggle('all-projects',expanded)
  $('#projects').innerHTML = list.map(p=>{
    const img = p.images[0]
    const type = isDaylight(img)?'daylight-cover':isStudio(img)?'studio-cover': /\/(handheld-product|standalone-product)\.jpg$/.test(img.src)?'cad':
      /\/(eclstat|microfabrication)/.test(img.src)?'figure':'photo'
    return `<button class="project" aria-haspopup="dialog" data-index="${p.i}">
      <div class="cover ${type}">${image(img)}<span>${plus}</span></div>
      <h3>${esc(p.name)}</h3><div>${esc(p.role)}</div>
    </button>`
  }).join('')
  $$('.project').forEach(b=>b.onclick=()=>openProject(Number(b.dataset.index)))
  $('#more').hidden = projects.length<=featuredCount
  $('#more').innerHTML = esc(expanded ? labels.less : labels.more+' ('+projects.length+')') + plus
  $('#more').setAttribute('aria-expanded', String(expanded))
}

// The browser's native dialog manages focus, Escape and return to the invoking control.
function openProject(index, photoIndex=0, previewOnly=false) {
  slideshow.pause()
  current = index
  const p = projects[index]
  dialog.classList.remove('zoom')
  dialog.innerHTML = `
    <div class="bar"><span>${esc(p.category)}</span><button id="close" aria-label="${esc(labels.close)}">${xIcon}</button></div>
    <div class="case">
      <h2 id="study-name">${esc(p.name)}</h2>
      <div class="role">${esc(p.role)} · ${esc(p.place)}</div>
      <p class="large">${esc(p.summary)}</p>
      <div class="viewer">
        <button id="photo" aria-label="${esc(labels.zoom)}"></button>
        <div class="caption" aria-live="polite"></div>
        <div class="thumbs" role="group" aria-label="${esc(labels.gallery)}">
          ${p.images.length>1?p.images.map(img=>`<button>${image(img)}</button>`).join(''):''}
        </div>
      </div>
      <h3>${esc(labels.decision)}</h3><p>${esc(p.decision)}</p>
      <h3>${esc(labels.result)}</h3><p>${esc(p.result)}</p>
      ${p.reference && p.url?`<a class="paper" href="${link(p.url)}">${esc(p.reference)}</a>`:''}
      <button id="next">${esc(labels.next)} · ${esc(projects[(index+1)%projects.length].name)}</button>
    </div>`
  $('#close').onclick = () => dialog.close()
  $('#next').onclick = ()=>openProject((index+1)%projects.length)
  $$('.thumbs button').forEach((btn,i)=>btn.onclick=()=>showPhoto(i))
  $('#photo').onclick = () => {
    const zoom = dialog.classList.toggle('zoom')
    $('#photo').setAttribute('aria-pressed', String(zoom))
    if(zoom) $('#photo').scrollIntoView({block:'center'})
  }
  let start
  $('#photo').ontouchstart = e=>start=e.touches[0].clientX
  $('#photo').ontouchend = e=>{
    const delta=e.changedTouches[0].clientX-start
    if(Math.abs(delta)>55) showPhoto(galleryIndex+(delta<0?1:-1))
  }
  showPhoto(photoIndex)
  // A preview opened by the editor must not take the cursor from a text field.
  if(!dialog.open) {
    if(previewOnly) dialog.open=true
    else dialog.showModal()
  }
  dialog.scrollTop=0
  if(!previewOnly) $('#close').focus({preventScroll:true})
}
function showPhoto(i) {
  const photos = projects[current].images
  galleryIndex = (i+photos.length)%photos.length
  const item = photos[galleryIndex]
  $('#photo').classList.toggle('studio-view',isStudio(item))
  $('#photo').classList.toggle('daylight-view',isDaylight(item))
  $('#photo').innerHTML = image(item,true)
  $('.caption').textContent = [item.alt,item.credit].filter(Boolean).join(' — ')
  $$('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===galleryIndex)))
}
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && dialog.open && parent!==window) { dialog.close(); return }
  if(dialog.open && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault()
    showPhoto(galleryIndex + (e.key==='ArrowLeft'?-1:1))
  } else if(e.key==='Escape') $('#menu').setAttribute('aria-expanded','false')
})
dialog.addEventListener('click',e=>{
  if(e.target===dialog && (e.clientX<dialog.offsetLeft || e.clientX>dialog.offsetLeft+dialog.offsetWidth)) dialog.close()
})
render(window.PORTFOLIO)

// Set the starting position once. Leave deep links and history restoration
// to the browser, and never intercept wheel, touch or keyboard scrolling.
function openHome() {
  const visit = window.performance?.getEntriesByType?.('navigation')?.[0]
  if (homeSection === 'top' || location.hash || window.scrollY || visit?.type === 'back_forward') return
  $($('.brand').getAttribute('href'))?.scrollIntoView({block:'start',behavior:'instant'})
}
openHome()

// Existing bookmarks still open the engineering examples.
function revealMethods() {
  if (location.hash==='#methods') $('#methods').open=true
}
revealMethods()
window.addEventListener('hashchange',revealMethods)

// Reuse the current gallery filter and expanded details when changing copy.
function renderUpdate(next,slideIndex) {
  const notes = $$('details').map(item=>item.open)
  const more = expanded
  const priorCategory = category
  const menuOpen = $('#menu').getAttribute('aria-expanded') === 'true'
  render(next,slideIndex)
  $$('details').forEach((item,i)=>item.open=notes[i]??false)
  if(menuOpen) $('#menu').setAttribute('aria-expanded','true')
  if(more && projects.length>featuredCount) {
    expanded=true
    const categories = [...new Set(projects.map(p=>p.category))]
    $$('#filters button')[1+categories.indexOf(priorCategory)].click()
  }
}

// Keep the current section in place when an edit changes content above it.
function updateLivePage(next) {
  const prior = data
  const slide = slideshow.index
  const keepPlayback = next.slideshow.autoplay === prior.slideshow.autoplay &&
    prior.slideshow.slides.length>1 && next.slideshow.slides.length>1
  const playing = $('#playback').classList.contains('playing')
  const top = $('header').getBoundingClientRect().bottom + 2
  const sections = [...pageOrder,'contact'].map(id=>'#'+id)
  if(location.hash==='#education' && sections.includes('#about')) sections.splice(sections.indexOf('#about')+1,0,'#education')
  const newHash=location.hash.startsWith('#extra-') && !sections.includes(location.hash)
  const anchor = sections.reverse().find(id => $(id)?.getBoundingClientRect().top <= top)
  const offset = anchor && $(anchor).getBoundingClientRect().top
  const y = scrollY
  try {
    renderUpdate(next,slide)
  } catch (error) {
    // An unreadable saved version must never replace the last working page.
    renderUpdate(prior,slide)
    throw error
  }
  if(keepPlayback) {
    if(!playing) slideshow.pause()
    else if(!$('#playback').classList.contains('playing') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) $('#playback').click()
  }
  const inPlace = anchor && $(anchor)
  if(newHash && pageOrder.includes(location.hash.slice(1))) {
    document.getElementById(location.hash.slice(1)).scrollIntoView({block:'start',behavior:'instant'})
    return
  }
  if(inPlace?.closest('[hidden]')) {
    $($('.brand').getAttribute('href'))?.scrollIntoView({block:'start',behavior:'instant'})
    return
  }
  scrollTo({top:inPlace ? scrollY+inPlace.getBoundingClientRect().top-offset : y,behavior:'instant'})
}

// Render content.js immediately, then follow saved revisions. The homepage
// only reads. Wait until a case study closes before replacing its contents.
function followStudio(studio) {
  let revision, reading=false, pending=false
  async function refresh() {
    if(reading || dialog.open) {
      pending=true
      return
    }
    reading=true
    pending=false
    try {
      const state = await studio.read(revision)
      if(!state || state.revision===revision) return
      if(dialog.open) { pending=true; return }
      const next = state.data || window.PORTFOLIO
      if(data!==next) updateLivePage(next)
      revision=state.revision
    } catch {
      // The current page remains usable offline. Retry on the next notification.
    } finally {
      reading=false
      if(pending && !dialog.open) refresh()
    }
  }
  dialog.addEventListener('close',()=>{ if(pending) refresh() })
  refresh()
  studio.subscribe(refresh)
}
if(parent===window && window.PortfolioStudio) followStudio(window.PortfolioStudio)

// The editor iframe follows its draft messages, never a stored revision.
if(parent!==window) window.addEventListener('message',event=>{
  if(event.source!==parent || event.origin!==location.origin || !event.data?.portfolio) return
  const {portfolio,section,layoutTarget,skillIndex,chapterIndex,slideIndex,projectIndex,photoIndex} = event.data
  const y=scrollY
  const coverEdit = section==='slideshow' || Number.isInteger(slideIndex)
  const sectionEdit = ['skills','career','ecl','methods','profile','education','work','contact'].includes(section)
  const card = section==='work' && Number.isInteger(projectIndex) && portfolio.work.projects[projectIndex]
  const priorId = dialog.open ? projects[current].id : null
  const scroll = dialog.scrollTop
  const keepOpen = dialog.open && !section && !coverEdit
  if(dialog.open && !card && !keepOpen) dialog.close()
  if(Number.isInteger(chapterIndex)) selectedChapter=chapterIndex
  if(Number.isInteger(skillIndex)) selectedSkill=skillIndex
  document.body.classList.add('editing')
  renderUpdate(portfolio,slideIndex)
  if(section==='methods') $('#methods').open=true
  const active = card ? projectIndex : keepOpen ? projects.findIndex(p=>p.id===priorId) : -1
  if(active>=0) {
    const same = projects[active].id===priorId
    const requested = Number.isInteger(photoIndex) ? photoIndex : same ? galleryIndex : 0
    const photo = Math.max(0, Math.min(requested,projects[active].images.length-1))
    const changedPhoto = !same || galleryIndex!==photo
    openProject(active,photo,true)
    if(Number.isInteger(photoIndex) && changedPhoto) $('#photo').scrollIntoView({block:'nearest',behavior:'instant'})
    else if(same) dialog.scrollTop=scroll
  } else if(dialog.open) dialog.close()
  if(coverEdit || layoutTarget==='top') scrollTo({top:0,behavior:'instant'})
  else if(layoutTarget && pageOrder.includes(layoutTarget)) {
    const node=layoutTarget==='methods' ? $('.method-wrap') : document.getElementById(layoutTarget)
    node.scrollIntoView({block:'start',behavior:'instant'})
  }
  else if(sectionEdit) {
    const mobileSkill = section==='skills' && Number.isInteger(skillIndex) && window.matchMedia('(max-width:800px)').matches
    const target = mobileSkill ? $('#skill-'+selectedSkill) : $('#'+(section==='profile'?'about':section))
    target?.scrollIntoView({block:'start',behavior:'instant'})
  } else scrollTo({top:y,behavior:'instant'})
})

function researchSections(source) {
  const links = list => '<div class="record-links">'+list.map(a=>'<a href="'+link(a.url)+'">'+esc(a.title)+' ↗</a>').join('')+'</div>'
  const records = list => list.map(a=>'<div class="record"><strong>'+esc(a.title)+'</strong><span>'+esc(a.description)+'</span></div>').join('')
  const papers = source.publications.papers.map(p=>`
    <article class="study-row">
      <div class="figures">${p.images.map(pic=>`<button type="button" aria-label="Enlarge ${esc(pic.alt)}"><img loading="lazy" src="${asset(pic.src)}" alt="${esc(pic.alt)}"><small>${esc(pic.credit)||'View page'} ↗</small></button>`).join('')}</div>
      <div><div class="kicker">${esc(p.journal)}</div><h3><a href="${link(p.url)}">${esc(p.title)} ↗</a></h3><p>${esc(p.description)}</p></div>
    </article>`)
  for (const id of ['publications','patents','awards']) {
    const s=source[id]
    const body=id==='publications' ? papers.slice(0,3).join('')+(papers.length>3?`<details class="other-papers"><summary>More publications (${papers.length-3}) ${plus}</summary>${papers.slice(3).join('')}</details>`:'')
      : records(s.entries)+(s.leadership?'<h3>'+esc(s.subtitle)+'</h3>'+records(s.leadership):'')
    $('main').insertAdjacentHTML('beforeend',`<section id="${id}" class="wrap section research"><h2>${esc(s.heading)}</h2>${body}${links(s.links)}</section>`)
  }
  $$('.figures button').forEach(btn=>btn.onclick=()=>{
    const pop=document.createElement('dialog')
    pop.className='paper-view'
    pop.setAttribute('aria-label',btn.getAttribute('aria-label'))
    pop.innerHTML='<button autofocus>Close ×</button>'
    const img=btn.querySelector('img').cloneNode()
    img.loading='eager'
    pop.append(img)
    document.body.append(pop)
    pop.onclick=e=>{if(e.target!==img)pop.close()}
    pop.onclose=()=>pop.remove()
    pop.showModal()
  })
}
