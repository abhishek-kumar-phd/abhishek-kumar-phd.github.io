// Build a standard uncompressed ZIP entirely in the browser.
// Photos and PDFs are already compressed. No third-party service receives edits.
(() => {
  const text = new TextEncoder()
  const table = Uint32Array.from({length:256}, (_,n)=>{
    for (let i=0; i<8; i++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1
    return n
  })
  function crc(bytes) {
    let n = 0xffffffff
    for (const byte of bytes) n = table[(n ^ byte)&255] ^ (n >>> 8)
    return (n ^ 0xffffffff) >>> 0
  }
  function header(length) {
    const bytes = new Uint8Array(length)
    const view = new DataView(bytes.buffer)
    return {bytes, short:(p,n)=>view.setUint16(p,n,true), int:(p,n)=>view.setUint32(p,n,true)}
  }
  function zip(entries) {
    let offset = 0, size = 0
    const files = [], directory = []
    const today = new Date()
    const date = ((today.getFullYear()-1980)<<9) | ((today.getMonth()+1)<<5) | today.getDate()
    for (const [path,bytes] of entries) {
      const name = text.encode('Main-Version/'+path)
      const local = header(30)
      local.int(0,0x04034b50)
      local.short(4,20)
      local.short(6,0x0800)
      local.short(12,date)
      local.int(14,crc(bytes))
      local.int(18,bytes.length)
      local.int(22,bytes.length)
      local.short(26,name.length)
      files.push(local.bytes,name,bytes)
      const item = header(46)
      item.int(0,0x02014b50)
      item.short(4,20)
      item.bytes.set(local.bytes.subarray(4),6)
      item.int(42,offset)
      directory.push(item.bytes,name)
      size += 46 + name.length
      offset += 30 + name.length + bytes.length
    }
    const end = header(22)
    end.int(0,0x06054b50)
    end.short(8,entries.length)
    end.short(10,entries.length)
    end.int(12,size)
    end.int(16,offset)
    return new Blob([...files,...directory,end.bytes],{type:'application/zip'})
  }

  // Create a self-contained export without changing the working draft.
  // A photo shared by the slideshow and a gallery needs only one ZIP entry.
  async function collectAssets(data, paths) {
    const snapshot = typeof structuredClone === 'function' ? structuredClone(data) : JSON.parse(JSON.stringify(data))
    const pending = new Map()
    const files = new Map()
    function collect(obj) {
      for (const [key,value] of Object.entries(obj)) {
        if (value && typeof value === 'object') collect(value)
        if ((key !== 'src' && key !== 'pdf') || typeof value !== 'string') continue
        if (value.startsWith('data:')) {
          if (!pending.has(value)) pending.set(value, [])
          pending.get(value).push([obj,key])
          continue
        }
        const path = value.replace(/^\.?\//,'')
        if (!/^assets\/[\w .()/\-]+$/.test(path) || path.includes('..')) throw Error('Invalid asset name')
        paths.add(path)
        const pair = path.match(/^assets\/(daylight|studio)-(handheld|watch|phone|bedside)\.webp$/)
        if (pair) paths.add('assets/'+(pair[1]==='studio'?'daylight':'studio')+'-'+pair[2]+'.webp')
      }
    }
    collect(snapshot)
    // Process large replacements sequentially to bound decoding memory.
    for (const [uri,uses] of pending) {
      const type = uri.match(/^data:(?:image\/(jpe?g|png|webp|avif|gif)|application\/(pdf));base64,/i)
      if (!type || uses.some(([,key]) => (key === 'pdf') !== Boolean(type[2]))) throw Error('Unsupported attachment')
      const ext = (type[1] || type[2]).toLowerCase().replace(/^jpeg$/, 'jpg')
      const raw = atob(uri.slice(type[0].length))
      if (!raw.length) throw Error('Empty attachment')
      const bytes = new Uint8Array(raw.length)
      for (let i=0; i<raw.length; i++) bytes[i] = raw.charCodeAt(i)
      const hash = await crypto.subtle.digest('SHA-256',bytes)
      const id = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('')
      const path = 'assets/edits/'+id+'.'+ext
      for (const [obj,key] of uses) obj[key] = path
      paths.add(path)
      files.set(path,bytes)
    }
    return {snapshot,files}
  }

  window.downloadProject = async data => {
    const status = document.getElementById('zipStatus')
    status.textContent = 'Preparing files…'
    const paths = new Set(['index.html','slides.js','ecl.js','app.js','style.css','editor.html','package.js','studio.js','layout.js','Start-editor.py','README.txt',
      'assets/inter-regular.ttf','assets/inter-bold.ttf','assets/inter-OFL.txt',
      'assets/SpaceGrotesk_400Regular.ttf','assets/SpaceGrotesk_700Bold.ttf','assets/space-grotesk-OFL.txt',
      'assets/manrope-bold.ttf','assets/manrope-OFL.txt'])
    const {snapshot,files} = await collectAssets(data,paths)
    const entries = await Promise.all([...paths].map(async path=>{
      if (files.has(path)) return [path,files.get(path)]
      const edited = /^assets\/edits\/[0-9a-f]{64}\.(?:jpe?g|png|webp|avif|gif|pdf)$/.test(path)
      const url = edited ? window.PortfolioStudio?.mediaURL?.(path) || path : path
      const response = await fetch(url)
      if (!response.ok || (!path.endsWith('.html') && response.headers.get('content-type')?.includes('text/html'))) throw Error(path)
      if(path.endsWith('.html')) {
        // A static export runs independently of the host and local preview tools.
        const source = (await response.text())
          .replace(/[ \t]*<meta\s+name=["']portfolio-host["']\s+content=["']private["']\s*\/?>[ \t]*(?:\r?\n)?/gi,'')
          .replace(/<!-- Code injected by live-server -->[\s\S]*?<\/script>\s*/g,'')
        return [path,text.encode(source)]
      }
      return [path,new Uint8Array(await response.arrayBuffer())]
    }))
    const json = JSON.stringify(snapshot,null,2).replace(/</g,'\\u003c')
    entries.push(['content.js',text.encode('window.PORTFOLIO = '+json+';\n')])
    const a = document.createElement('a')
    a.href = URL.createObjectURL(zip(entries))
    a.download = 'Main-Version.zip'
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    status.textContent = 'Check Downloads for Main-Version.zip'
    return true
  }
})()
