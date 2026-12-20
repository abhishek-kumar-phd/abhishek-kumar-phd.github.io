// Portable portfolio storage. The private host marker is removed on export.
// A VS Code copy never contacts the hosted editor.
;(() => {
  'use strict'
  const cloud = !!document.querySelector('meta[name="portfolio-host"]') &&
    location.protocol === 'https:' && !['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  const endpoint = '/api/portfolio'
  const maxFile = 18 * 1024 * 1024
  const edited = /^assets\/edits\/([0-9a-f]{64})\.(jpg|jpeg|png|gif|webp|avif|pdf)$/
  const mediaURL = path => cloud && edited.test(path) ? endpoint+'/files/'+path.split('/').pop().split('.')[0] : path
  const empty = () => ({revision:'0',data:null})
  const conflict = () => Object.assign(new Error('Another window saved a newer version.'),{status:409})
  const folder = location.pathname.slice(0,location.pathname.lastIndexOf('/')+1)
  const key = 'ak-main-v1:' + folder
  let channel
  try { channel = new BroadcastChannel(key) } catch {}
  function announce(revision) {
    if (channel) channel.postMessage(revision)
    else try { localStorage.setItem(key,revision) } catch {}
  }
  function subscribe(handler) {
    if (channel) channel.onmessage = handler
    else addEventListener('storage',e=>{ if(e.key===key) handler() })
    window.addEventListener('pageshow',e=>{ if(e.persisted) handler() })
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) handler() })
    if (cloud) setInterval(()=>{ if(!document.hidden) handler() },25000)
  }

  // Separate local drafts by folder and shipped content. Replacing content.js
  // in VS Code starts with the new source instead of an outdated browser copy.
  let dbReady, localKey
  async function hash(bytes) {
    const result = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('')
  }
  async function database() {
    if (!localKey) localKey = key+':'+await hash(new TextEncoder().encode(JSON.stringify(window.PORTFOLIO)))
    if (!dbReady) dbReady = new Promise((resolve,reject)=>{
      const req = indexedDB.open('ak-main-studio',1)
      req.onupgradeneeded = ()=>req.result.createObjectStore('versions')
      req.onerror = ()=>reject(req.error)
      req.onblocked = ()=>reject(new Error('Browser storage is busy'))
      req.onsuccess = ()=>resolve(req.result)
    })
    return dbReady
  }
  async function localRecord(data,expected) {
    const db = await database()
    return new Promise((resolve,reject)=>{
      const tx = db.transaction('versions', data ? 'readwrite' : 'readonly')
      const store = tx.objectStore('versions')
      const req = store.get(localKey)
      let state
      tx.oncomplete = ()=>resolve(state)
      tx.onabort = ()=>reject(tx.error || new Error('Storage error'))
      req.onsuccess = ()=>{
        state = req.result || empty()
        if (!data) return
        if (state.revision !== expected) { reject(conflict()); tx.abort(); return }
        state = {revision:crypto.randomUUID(),data}
        store.put(state,localKey)
      }
    })
  }

  async function call(path,body,type) {
    const response = await fetch(path,{
      method:body ? 'PUT' : 'GET',body,credentials:'same-origin',cache:'no-store',
      headers:body ? {'Content-Type':type,'X-Portfolio-Editor':'1'} : {},
      signal:AbortSignal.timeout(body ? 60000 : 10000)
    })
    if (!response.ok) {
      if (response.status===409) throw conflict()
      throw Object.assign(new Error('Storage request failed'),{status:response.status})
    }
    return response
  }
  async function read(revision) {
    if (!cloud) {
      const state = await localRecord()
      return state.revision === revision ? null : state
    }
    const response = await call(endpoint+(revision?'?revision='+encodeURIComponent(revision):''))
    if (response.status===204) return null
    const state = await response.json()
    if (typeof state.revision!=='string' || !Object.hasOwn(state,'data')) throw Error('Invalid response')
    return state.revision===revision ? null : state
  }

  function attachments(item,files=new Map()) {
    for (const [key,value] of Object.entries(item)) {
      if (value && typeof value==='object') attachments(value,files)
      if (key!=='src' && key!=='pdf') continue
      if (!files.has(value)) files.set(value,[])
      files.get(value).push([item,key])
    }
    return files
  }
  const sent = new Map()
  async function upload(uri) {
    const match = /^data:(image\/(?:jpeg|png|gif|webp|avif)|application\/pdf);base64,/.exec(uri)
    if (!match) throw Error('Unsupported image or document')
    const type = match[1]
    const raw = atob(uri.slice(match[0].length))
    if (raw.length > maxFile) throw Object.assign(Error('File too large'),{status:413})
    const bytes = new Uint8Array(raw.length)
    for (let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i)
    const id = await hash(bytes)
    if (!sent.has(id)) {
      const res = await call(endpoint+'/files/'+id,bytes,type)
      if ((await res.json()).digest!==id) throw Error('Upload incomplete')
      sent.set(id,true)
    }
    return 'assets/edits/'+id+'.'+type.split('/')[1].replace('jpeg','jpg')
  }
  // Upload only new files. The editor can keep the local image visible as it saves.
  async function save(data, revision) {
    let next
    const snapshot = structuredClone(data)
    if (!cloud) next = (await localRecord(snapshot,revision)).revision
    else {
      for (const [src,targets] of attachments(snapshot)) {
        if (!src.startsWith('data:')) continue
        const path = await upload(src)
        targets.forEach(([obj,key])=>{ obj[key]=path })
      }
      const res = await call(endpoint,JSON.stringify({revision,data:snapshot}),'application/json')
      next = (await res.json()).revision
    }
    if (!next) throw Error('Missing saved version')
    announce(next)
    return next
  }

  // Single-file backups carry any replacements as data URLs. The VS Code ZIP
  // uses separate media files for a cleaner working directory.
  async function backup(data) {
    const copy = structuredClone(data)
    for (const [src,targets] of attachments(copy)) {
      if (!edited.test(src)) continue
      const blob = await (await call(mediaURL(src))).blob()
      if (!/^(image\/(png|jpeg|avif|webp|gif)|application\/pdf)$/.test(blob.type)) throw Error('Invalid media')
      const uri = await new Promise((resolve,reject)=>{
        const reader = new FileReader()
        reader.onerror=()=>reject(reader.error)
        reader.onload=()=>resolve(reader.result)
        reader.readAsDataURL(blob)
      })
      targets.forEach(([obj,key])=>{ obj[key]=uri })
    }
    return copy
  }
  window.PortfolioStudio = {cloud,maxFile,mediaURL,read,save,subscribe,backup}
})()
