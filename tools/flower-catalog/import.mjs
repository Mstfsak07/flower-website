import {readFileSync, writeFileSync, mkdirSync, existsSync, renameSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import {setTimeout as sleep} from 'node:timers/promises'
import {createHash} from 'node:crypto'

function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#(?:39|x27);/gi, "'")
    .replace(/\\u002f/gi, '/').replace(/\\\//g, '/')
    .replace(/%3A|%2F/gi, m => decodeURIComponent(m))
}

function pictures(html, code) {
  const files = new Map()
  const pattern = /https:\/\/cdn\d*\.ciceksepeti\.com\/cicek\/([a-z\d]+)-(\d+)\/([a-z\d]+)\/[\w.%+-]+\.(?:png|jpe?g|webp|avif)\b/gi
  for (const [url, sku, index, size] of decode(html).matchAll(pattern)) {
    if (sku.toLowerCase() !== code) continue
    const score = ['XS','S','M','L','XL','XXL'].indexOf(size.toUpperCase())
    if (!files.has(index) || files.get(index).score < score) files.set(index, {url, score})
  }
  return [...files.values()].map(v => v.url)
}

function listing(html) {
  const rows = new Map()
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)) {
    const href = match[1].match(/\bhref\s*=\s*["'](?:https:\/\/www\.ciceksepeti\.com)?(\/(?:prd-)?[a-z\d-]+-([a-z]{1,10}\d+[a-z\d]*))\/?(?:[?#][^"']*)?["']/i)
    if (!href) continue
    const code = href[2].toLowerCase()
    const name = match[0].match(/\b(?:alt|title)\s*=\s*["]([^"]+)["]/i)?.[1]
    const images = pictures(match[0], code)
    if (!images.length && !/<img\b|₺|\bTL\b/i.test(match[2])) continue
    if (rows.has(code) && !images.length) continue
    rows.set(code, {code, name: name ? decode(name) : href[1].slice(1).replace(/-/g, ' '),
      source: 'https://www.ciceksepeti.com' + href[1], images})
  }
  return [...rows.values()]
}

function merge(map, item, slug) {
  const p = map.get(item.code) || {...item, categories: [], files: item.files || []}
  p.categories = [...new Set([...p.categories, ...(item.categories || []), slug].filter(Boolean))]
  p.images = pictures([...p.images, ...item.images].join(' '), p.code)
  map.set(p.code, p)
  return p
}

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const config = name => json(new URL(name, import.meta.url))
const categories = config('categories.json')
const seed = config('sources.json')
const root = join(homedir(), 'Riva-Cicek-Katalog')
const args = process.argv.slice(2)
const mode = args[0]
if (!['seed','all','scan'].includes(mode)) throw Error('Kullanım: node tools/flower-catalog/import.mjs seed|all|scan [kategori-kodu]')
const selected = categories.filter(c => !args[1] || c.slug === args[1])
if (!selected.length) throw Error('Geçersiz kategori')
const products = new Map()
const errors = []
const pages = []
const manifest = join(root, 'catalog.json')
mkdirSync(join(root, 'images'), {recursive:true})
mkdirSync(join(root, 'categories'), {recursive:true})
if (existsSync(manifest)) for (const item of json(manifest)) {
  item.files = item.files.filter(f=>existsSync(join(root,f.path)))
  merge(products, item)
}
for (const item of seed) merge(products, item)
function save(path, data) {
  writeFileSync(path+'.tmp', JSON.stringify(data, null, 2)+'\n')
  renameSync(path+'.tmp', path)
}
function checkpoint() {
  save(manifest, [...products.values()])
  save(join(root,'report.json'), {mode, time:new Date(), pages, errors,
    missing:[...products.values()].filter(p=>!p.files.length).map(p=>p.code)})
}
function issue(url, reason) {
  errors.push({url, reason:String(reason)})
  console.warn(url, String(reason))
}
let last = 0
async function get(url, image=false) {
  if (!/^https:\/\/(?:www|cdn\d*)\.ciceksepeti\.com\//i.test(url)) throw Error('Beklenmeyen kaynak')
  await sleep(Math.max(0, last + 1500 - Date.now()))
  last = Date.now()
  const res = await fetch(url, {redirect:'manual',signal:AbortSignal.timeout(30000),
    headers:{'User-Agent':'RivaCatalog/1.0',Accept:image?'image/*':'text/html'}})
  if ([401,403,429].includes(res.status)) throw Object.assign(Error('HTTP '+res.status), {stop:true})
  if (!res.ok) throw Object.assign(Error('HTTP '+res.status), {status:res.status})
  const type = res.headers.get('content-type') || ''
  if (!(image ? /^image\/(jpeg|png|webp|avif)\b/ : /^text\/html/).test(type)) throw Error('İçerik türü '+type)
  const chunks = []
  let n = 0
  for await (const chunk of res.body) {
    n += chunk.length
    if (n > 20*1024*1024) throw Error('20 MB sınırı')
    chunks.push(chunk)
  }
  if (!n) throw Error('Boş yanıt')
  const body = Buffer.concat(chunks)
  if (!image) return body.toString('utf8')
  const ext = type.split('/')[1].split(';')[0]
  return {body, ext}
}

async function scan(category) {
  const seen = new Set()
  for (let page=1;page<=500;page++) {
    const url = category.url + (page===1 ? '' : '?page='+page)
    let html
    try { html = await get(url) } catch(e) {
      if (e.status===404 && page>1) { pages.push({url,end:'404'}); return }
      issue(url,e)
      if(e.stop) throw e
      return
    }
    const rows = listing(html)
    const signature = rows.map(x=>x.code).sort().join(',')
    if (!rows.length || seen.has(signature)) {
      issue(url, rows.length ? 'Tekrarlanan sayfa, kontrol edin' : 'Boş sayfa veya değişmiş HTML, kontrol edin')
      return
    }
    seen.add(signature)
    for (const row of rows) merge(products,row,category.slug)
    pages.push({url, count:rows.length})
    console.log(url,rows.length,products.size)
    checkpoint()
  }
  issue(category.url, '500 sayfa sınırına ulaşıldı')
}

async function download(p) {
  if (mode==='all' && (!p.galleryChecked || !p.files.length)) {
    try {
      const html = await get(p.source)
      p.images = pictures(html+' '+p.images.join(' '),p.code)
      p.galleryChecked = true
    } catch(e) {
      issue(p.source,e)
      if(e.stop) throw e
    }
  }
  if (!p.images.length) issue(p.source,'Görsel bulunamadı')
  for (const url of p.images) {
    if (p.files.some(f=>f.url===url && existsSync(join(root,f.path)))) continue
    try {
      const {body,ext} = await get(url,true)
      const hash = createHash('sha256').update(body).digest('hex')
      const path = 'images/'+hash+'.'+ext
      if (!existsSync(join(root,path))) writeFileSync(join(root,path),body)
      p.files = p.files.filter(f=>f.url!==url)
      p.files.push({url,path})
    } catch(e) {
      issue(url,e)
      if(e.stop) throw e
    }
  }
}

try {
  if (mode!=='seed') for (const cat of selected) await scan(cat)
  let processed = 0
  const initial = new Set(seed.map(p=>p.code))
  if (mode!=='scan') for (const p of products.values()) {
    if (mode==='seed' && !initial.has(p.code)) continue
    if (args[1] && !p.categories.includes(args[1])) continue
    await download(p)
    if (++processed % 20 === 0) checkpoint()
  }
} finally {
  checkpoint()
  for (const {slug} of categories) save(join(root,'categories',slug+'.json'),
    [...products.values()].filter(p=>p.categories.includes(slug)).map(p=>p.code))
  console.log(root,products.size,'ürün,', [...products.values()].filter(p=>p.files.length).length,'görselli ürün,',errors.length,'uyarı')
  if (errors.length) process.exitCode = 1
}
