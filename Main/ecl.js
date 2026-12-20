// Original, simplified web schematics based on the portfolio figures.
// These are explanatory illustrations. Use the linked figures for dimensions.
function eclSection({heading,eyebrow,chapters}) {
  return `<section id="ecl" aria-labelledby="ecl-heading">
    <div class="wrap section ecl-layout">
      <div class="ecl-intro">
        <div class="kicker">${esc(eyebrow)}</div>
        <h2 id="ecl-heading">${esc(heading)}</h2>
      </div>
      <div class="ecl-select" role="group" aria-label="${esc(labels.ecl || eyebrow)}">
        ${chapters.map((ch,i)=>`<button aria-controls="ecl-notes ecl-figure"><span>${String(i+1).padStart(2,'0')}</span>${esc(ch.title)}</button>`).join('')}
      </div>
      <figure id="ecl-figure"></figure>
      <div id="ecl-notes" aria-live="polite" aria-atomic="true"></div>
    </div>
  </section>`
}

let selectedChapter = 0
function mountEcl({sourceLabel,diagramLabel,chapters}) {
  const buttons = $$('.ecl-select button')
  const stage = $('#ecl-figure')
  const notes = $('#ecl-notes')
  function select(i) {
    selectedChapter = (i + chapters.length) % chapters.length
    const chapter = chapters[selectedChapter]
    const index = projects.findIndex(p=>p.id===chapter.projectId)
    const gallery = projects[index]?.images || []
    const photo = gallery[Number(chapter.figure)-1] || gallery[0]
    const displayPhoto = chapter.diagram==='Photo' && photo
    const n = String(selectedChapter+1).padStart(2,'0')
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===selectedChapter)))
    stage.innerHTML = `<div class="ecl-view">${displayPhoto ? image(photo) : instrumentDrawing(chapter.diagram)}</div>
      <figcaption><span>${n} / ${String(chapters.length).padStart(2,'0')}</span>${esc(displayPhoto ? photo.credit : diagramLabel)}</figcaption>`
    notes.innerHTML = `<p>${esc(chapter.body)}</p>${photo ?
      `<button class="ecl-source" aria-haspopup="dialog" aria-label="${esc(sourceLabel)} · ${esc(chapter.title)}">${image(photo)}<span>${esc(sourceLabel)}</span>${plus}</button>` : ''}`
    if(photo) notes.querySelector('button').onclick = ()=>openProject(index,gallery.indexOf(photo))
  }
  buttons.forEach((btn,i)=>{
    btn.onclick = ()=>select(i)
    btn.onkeydown = event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return
      event.preventDefault()
      select(event.key==='Home'?0:event.key==='End'?chapters.length-1:i+(event.key==='ArrowRight'?1:-1))
      buttons[selectedChapter].focus({preventScroll:true})
    }
  })
  let start
  stage.ontouchstart = e=>{start=e.touches.length===1?e.touches[0]:null}
  stage.ontouchend = e=>{
    if(!start) return
    const dx=e.changedTouches[0].clientX-start.clientX
    const dy=e.changedTouches[0].clientY-start.clientY
    if(Math.abs(dx)>48 && Math.abs(dx)>1.35*Math.abs(dy)) select(selectedChapter+(dx<0?1:-1))
    start=null
  }
  stage.ontouchcancel = ()=>{start=null}
  select(Math.min(selectedChapter,chapters.length-1))
}

// Four diagrams share a projection, light source and material swatches.
function instrumentDrawing(kind) {
  const warm='var(--accent)', ice='#9df3eb'
  const rect=(x,y,w,h,r,fill,stroke='#b9d6d7',sw=1)=>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
  const dot=(x,y,r,fill='none',stroke='#b9d6d7',width=1.5)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const wire=(d,c,w,props='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" ${props}/>`
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const layer=(y,markup,extra='')=>`<g transform="translate(0 ${y})" ${extra}>${markup}</g>`
  function plate(w,h,depth,r,face,edge) {
    return `<path d="M0 ${h-r} v${depth} q0 ${r} ${r} ${r} H${w-r} q${r} 0 ${r} -${r} v-${h-2*r} l-${depth} -${depth} Z" fill="url(#ak-edge)" stroke="${edge}" stroke-width="1"/>`+
      rect(0,0,w,h,r,face,edge,1.8)
  }
  const opticalRing=(x,y)=>dot(x,y,35,'#0a1114','#99aeae',3)+dot(x,y,27,'#0a171b','#506364',6)+
    dot(x,y,18,'url(#ak-glass)',ice)+dot(x+5,y-4,5,'#fff9','none')
  const drawPath=(d,color,width=5)=>
    wire(d,'#050e12',width+6)+wire(d,'#597374',width+2)+wire(d,color,width,'pathLength="1" class="ecl-trace"')
  function channel() {
    const route='M123 102 V120 H196 Q205 120 205 129 T196 138 H50 Q41 138 41 147 T50 156 H196 Q205 156 205 165 T196 174 H50 Q41 174 41 183 T50 192 H196 Q205 192 205 201 T196 210 H50 Q41 210 41 219 T50 228 H123 V267'
    const slab=rect(0,0,246,438,14,'url(#ak-glass)','#c1e6e6',1.75)
    return `<g transform="matrix(1.02 .50 -.81 .51 408 50)">
      ${layer(31,slab,'opacity=".34"')}${layer(22,slab,'opacity=".5"')}${slab}
      ${rect(9,9,228,420,9,'none','#defaff59')}
      ${drawPath('M47 34 L123 102',warm,6)}${drawPath('M199 34 L123 102',ice,6)}
      ${[47,199].map((x,i)=>dot(x,34,16,'#1b2a2e','#e3fffb',2)+dot(x,34,9,i?ice:warm,'#000')).join('')}
      ${drawPath(route,'#b9fff6',4.5)}
      ${drawPath('M123 360 V400',ice,5)}
      ${dot(123,405,14,'#091c20')}${dot(123,405,8,ice,'none')}
      ${rect(49,265,148,101,6,'#68e8e83b',ice,2)}
      ${[0,1].map(i=>`<g transform="translate(${i?246:0} 0) scale(${i?-1:1} 1)">
        ${wire('M22 315H89','#dfba86',10)}
        ${rect(13,290,24,50,2,'url(#ak-gold)','#ebcca6')}${rect(80,291,21,48,1,'url(#ak-gold)','#ebcca6')}
      </g>`).join('')}
      ${wire('M-9 0 H-38 M-24 0 V438 M-38 438 H-9','#cee6ed6b',1.2)}
      ${repeat(22,i=>wire('M-24 '+(i*20)+'h'+(i%5===0?12:5),'#cee6ed7a',1))}
    </g>`
  }
  function array() {
    const sheet=rect(0,0,475,262,9,'url(#ak-glass)','#bdd8db',2)
    return `<g transform="matrix(.904 .41 -.765 .5 220 61)">
      ${layer(28,sheet,'opacity=".42"')}${layer(16,sheet,'opacity=".66"')}${sheet}
      ${rect(48,32,379,211,9,'url(#ak-glass)','#b5cccc')}
      ${wire('M42 200 H433','#14212a',13)}
      ${repeat(5,i=>rect(25+97.5*i,169,34,62,3,'url(#ak-metal)','#97a3a7',2))}
      ${repeat(4,i=>{
        const x=90.75+i*97.5
        return drawPath('M'+x+' 68 V191',ice,3)+dot(x,68,13,'#162c30')+dot(x,68,6,ice,'none')+
          rect(x-30,165,60,68,4,'#92eff61e','#cdf9f7')+rect(x-22,184,11,32,1,'url(#ak-gold)')+
          rect(x+11,184,11,32,1,'url(#ak-gold)')+dot(x,200,9,'url(#ak-lens)','none')
      })}
      ${wire('M45 268 V303 M430 268 V303 M45 293 H430','#d1f1ff8a',1.4)}
      ${repeat(4,i=>dot(90.75+i*97.5,293,5,warm,'none'))}
    </g>`
  }
  // Both housings use a tray. The phone supplies its own camera and display.
  function reader(phone) {
    const base = rect(0,0,322,212,15,'url(#ak-metal)','#72898d',2)
    const sensor=rect(0,0,93,168,7,'#496172','#b8cfe7',2)+rect(9,8,75,111,4,'url(#ak-glass)',ice)+
      rect(18,134,57,20,7,warm,'none')+rect(20,39,52,42,5,'#91feea5c',ice)+
      repeat(2,i=>rect(29+i*27,48,8,24,1,'url(#ak-gold)'))
    const display = rect(0,0,216,139,9,'#081516','#a5b2b4',4)+
      rect(10,10,196,119,5,'url(#ak-screen)','#354749')+
      wire('M26 27 H96 M26 101 H79 M26 113 H64','#d1eeee82',4)+
      wire('M25 74 H46 L54 73 L60 70 L66 58 L76 42 L85 59 L93 71 L103 73 H187',ice,3)+
      rect(142,98,46,15,2,warm,'none')
    return `<g transform="translate(330 78)">
      <g stroke="#79abab8c" stroke-width="1.1" stroke-dasharray="5 7">
        <path d="M-222 38 V241 M219 -4 V197 M60 72 V298 M-62 -73 V164"/>
      </g>
      <g transform="matrix(.93 .355 -.72 .462 -65 125)">
        ${layer(30,base)}${layer(15,base)}${base}
        ${rect(15,14,292,184,9,'#0d171c','#526469')}
        ${repeat(4,i=>dot(i%2?297:25,i>1?187:25,7,'#17262c'))}
        ${rect(25,37,99,132,6,'#1e4442','#678a89')}
        ${repeat(8,i=>wire('M33 '+(49+14*i)+'h42v9h37','#90ba968e',1.5))}
        ${rect(43,65,62,46,2,'#262f36','#a3aaad')}
        ${repeat(5,i=>dot(39+i*17,145,5,'url(#ak-gold)'))}
        ${rect(145,35,127,157,6,'#18282f','#6b8e91')}
        ${wire('M157 68V210 M260 68V210','#a4b5b3',4)}
        <g transform="translate(162 78)">${sensor}</g>
      </g>
      <path d="M36 156 L-10 264 Q31 280 71 264Z" fill="url(#ak-cone)" stroke="#a9ffff54"/>
      <g transform="matrix(.93 .355 -.72 .462 -65 37)">
        ${layer(34,rect(0,0,322,212,14,'url(#ak-glass)','#bfd2d8'))}
        ${rect(0,0,322,212,14,'url(#ak-glass)','#bccccc',2)}
        ${phone ? dot(206,124,37,'#101e2099','#84c3cc',3)+dot(206,124,30,'none','#73dddc98') :
          rect(143,50,122,134,8,'#0b2024','#bebebd')+opticalRing(206,124)}
        ${repeat(9,i=>wire('M26 '+(54+10*i)+'h60','#89999d',4))}
        ${phone ? repeat(4,i=>rect(i%2?252:32,i>1?194:3,52,16,5,'#0c1419','#80929a')) : ''}
      </g>
      ${phone ? `<g transform="matrix(.94 .354 -.72 .462 -104 -77)">
        ${plate(427,193,10,29,'#080e14','#a7b5b8')}
        ${rect(10,10,407,173,23,'url(#ak-screen)','#536877')}${dot(393,96,6,'#101924','#50696e')}
        ${wire('M139 74V51h27 M255 51h27V74 M139 120v23h27 M255 143h27v-23','#b5ebeb',3)}
        ${rect(161,82,101,27,5,'url(#ak-lens)','none')}${dot(353,97,19,'#365b6282',ice,3)}
        ${wire('M49 61v65 M66 61v47','#bde1e1',5)}
      </g>` : `<g transform="matrix(.93 .355 -.72 .462 -43 -62)">
        ${plate(272,177,15,12,'url(#ak-metal)','#92aeae')}
        <g transform="translate(28 19)">${display}</g>
      </g>`}
    </g>`
  }
  return `<svg viewBox="0 0 680 458" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="ak-glass" x1="0" y1="0" x2="1" y2=".72">
        <stop stop-color="#a4ebfa" stop-opacity=".34"/><stop offset=".32" stop-color="#568294" stop-opacity=".19"/>
        <stop offset=".54" stop-color="#d0ffff" stop-opacity=".26"/><stop offset="1" stop-color="#6ea2aa" stop-opacity=".13"/>
      </linearGradient>
      <linearGradient id="ak-metal"><stop stop-color="#263137"/><stop offset=".58" stop-color="#475357"/><stop offset="1" stop-color="#151c22"/></linearGradient>
      <linearGradient id="ak-edge"><stop stop-color="#39484c"/><stop offset="1" stop-color="#0c181c"/></linearGradient>
      <linearGradient id="ak-gold"><stop stop-color="#a78258"/><stop offset=".55" stop-color="#ffe9c5"/><stop offset="1" stop-color="#bb8859"/></linearGradient>
      <linearGradient id="ak-screen" x2="1" y2="1"><stop stop-color="#2c4749"/><stop offset="1" stop-color="#0b171c"/></linearGradient>
      <linearGradient id="ak-cone" x2="0" y2="1"><stop stop-color="#dfffff" stop-opacity=".45"/><stop offset="1" stop-color="#73fbfe" stop-opacity=".08"/></linearGradient>
      <radialGradient id="ak-lens"><stop stop-color="white"/><stop offset=".65" stop-color="#95ffff"/><stop offset="1" stop-color="#30b4cf" stop-opacity=".48"/></radialGradient>
    </defs>
    ${kind==='Phone'?reader(true):kind==='Reader'?reader(false):kind==='Array'?array():channel()}
  </svg>`
}
