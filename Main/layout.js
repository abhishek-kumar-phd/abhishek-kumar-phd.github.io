// Page settings shared by the website, editor and downloaded copy.
// A saved layout in content.js takes precedence over these defaults.
window.PortfolioLayout = (() => {
  'use strict'
  const names = {
    about:'Profile & education', work:'Selected work', career:'Experience',
    ecl:'Microfluidics & ECL', skills:'Technical skills', methods:'Engineering methods',publications:'Publications',patents:'Patents',awards:'Awards'
  }
  const formats = ['Text','Photo left','Photo right','List']
  const limits = {
    bodySize:[14,21,1], headingScale:[75,135,1], heroScale:[70,125,1],
    lineHeight:[125,210,1], tracking:[-10,40,1], margin:[2,14,0.5],
    mobileMargin:[3,10,0.5], width:[920,1680,1], spacing:[40,180,1]
  }
  const defaults = () => ({
    bodySize:'16', headingScale:'100', heroScale:'100', lineHeight:'155',
    tracking:'0', headingWeight:'400', margin:'6.5', mobileMargin:'5',
    width:'1350', spacing:'100',
    sections:Object.keys(names).map(id=>({id, show:'On', top:'auto', bottom:'auto'}))
  })
  const isExtra = id => typeof id==='string' && /^extra-[1-9][0-9]{0,5}$/.test(id)
  const text = v => typeof v==='string'
  const integer = v => text(v) && /^-?(?:0|[1-9]\d{0,3})$/.test(v)
  const gap = n => n==='auto' || integer(n) && +n>=0 && +n<=180
  const record = (v,keys) => !!v && typeof v==='object' && !Array.isArray(v) &&
    Object.keys(v).length===keys.length && keys.every(k=>Object.hasOwn(v,k))
  function valid(config) {
    if(!record(config,Object.keys(defaults())) || !['400','700'].includes(config.headingWeight)) return false
    for(const [key,[min,max,step]] of Object.entries(limits)) {
      const value=config[key]
      if(!(step===1 ? integer(value) : text(value) && /^\d{1,2}(?:\.[05])?$/.test(value)) ||
         +value<min || +value>max) return false
    }
    const sections = config.sections
    if(!Array.isArray(sections) || sections.length>36) return false
    const seen = new Set()
    const base = ['id','show','top','bottom']
    const copy = ['heading','eyebrow','body','action','url']
    for(const item of sections) {
      if(!item || !text(item.id) || seen.has(item.id) || !['On','Off'].includes(item.show) ||
        !gap(item.top) || !gap(item.bottom)) return false
      seen.add(item.id)
      if(Object.hasOwn(names,item.id)) {
        if(!record(item,base)) return false
      } else if(!isExtra(item.id) || !record(item,[...base,...copy,'format','images']) ||
        !copy.every(k=>text(item[k])) || !formats.includes(item.format) ||
        !Array.isArray(item.images) || item.images.length>1 || !item.images.every(pic=>
          record(pic,['src','alt','credit']) && text(pic.src) && !!pic.src && text(pic.alt) && text(pic.credit))) return false
    }
    return Object.keys(names).every(id=>seen.has(id))
  }
  function apply(config) {
    const v=valid(config) ? config : defaults()
    const root=document.documentElement
    root.style.fontSize=(+v.bodySize/16*100)+'%'
    root.classList.toggle('has-line-height',v.lineHeight!=='155')
    const vars={
      '--width':v.width+'px','--site-margin':v.margin+'vw','--small-margin':v.mobileMargin+'vw',
      '--space':+v.spacing/100,'--heading-scale':+v.headingScale/100,'--hero-scale':+v.heroScale/100,
      '--heading-weight':v.headingWeight,'--type-spacing':(+v.tracking/1000)+'em','--line-height':+v.lineHeight/100
    }
    for(const [name,value] of Object.entries(vars)) root.style.setProperty(name,value)
    return v.sections
  }
  return { names, formats, defaults, valid, apply, limits, isExtra }
})()
