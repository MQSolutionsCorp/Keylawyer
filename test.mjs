import fs from 'node:fs'
import assert from 'node:assert/strict'
import {load} from 'cheerio'
import {pages,media,groups,practice,byPath,base,redirects,original} from './src/content.mjs'
import {validate,server} from './server.mjs'
import {Readable} from 'node:stream'
const read=f=>fs.readFileSync(f,'utf8'), data=f=>JSON.parse(read('data/'+f+'.json'))
const failures=[],titles=new Set(),descriptions=new Set(),incoming=new Set(),missing=[],audit=[]
const check=(test,label)=>{if(!test)failures.push(label)}
const normal=s=>s.normalize('NFKC').toLowerCase().replace(/[\s•\u200b]/g,'')
for(const name of ['Stefan Juzkiw','Kartik Arora','Helen Shen','Office Admin','Jessica Tong'])check(read('dist/our-team/index.html').includes(name),name)
for(const dest of ['stefan-court.jpg','kartik-arora.jpg'])check(read('dist/about-us/index.html').includes(dest),dest)
for(const key of Object.keys(data('replaced')))check(!media.has(key),'retired image '+key)
for(const path of ['our-team','our-team/kartik-arora'])check(load(read('dist/'+path+'/index.html'))('main img[alt^="Kartik Arora"]').attr('src')?.endsWith('/kartik-arora.jpg'),path+' gown portrait')
check(load(read('dist/about-us/index.html'))('.officeProfile a').attr('href')==='/our-team/helen-shen/','Helen profile link')
const firm=load(read('dist/about-us/index.html'))
check(!firm('main aside').length&&firm('main .firmPerson').length===2&&firm('main #strategy li').length===3,'firm page structure')
check(firm('script[type="application/ld+json"]').text().includes('AboutPage'),'firm schema')
const areas=load(read('dist'+practice+'index.html'))
check(areas('#areasList>section').length===15,'practice count')
check(areas('#areasList a').map((i,a)=>areas(a).attr('href')).get().join()===areas('.areaMenu a').map((i,a)=>areas(a).attr('href')).get().join(),'practice navigation matches directory')
const sitemap=read('dist/sitemap.xml')
for(const p of pages){
 const s=read('dist'+p.path+'index.html'),$=load(s)
 check($('.bar a[href="tel:+14162212221"]').length===1&&$('.bar a[href^="https://maps.app.goo.gl/"]').text().includes('4750 Yonge St Unit 346'),p.path+' contact bar')
 check($('h1').length===1&&$('title').length===1,p.path+' headings')
 check($('nav li a').length===6+groups.reduce((n,g)=>n+1+g.children.length,0),p.path+' menu '+$('nav a').length)
 check($('link[rel=canonical]').attr('href')===base+p.path&&sitemap.includes('<loc>'+base+p.path+'</loc>'),p.path+' canonical')
 check(!titles.has(p.title)&&!descriptions.has(p.desc)&&p.title&&p.desc,p.path+' duplicate metadata')
 titles.add(p.title);descriptions.add(p.desc)
 const graph=JSON.parse($('script[type="application/ld+json"]').text())['@graph']
 for(const kind of ['WebPage','WebSite','LegalService',...(p.service?['Service']:p.type==='post'?['Article']:[])])check(graph.some(x=>[x['@type']].flat().includes(kind)),p.path+' '+kind)
 check(!/casino|indosatoto|js-cdn\.sbs|lb-hl-b|raja88|office.manager|elementor|wp-json|PoweLegal|\/au\/|The Quiet Drama of a Digital Table/i.test(s),p.path+' contamination')
 for(const a of $('a').toArray()){
  const dest=$(a).attr('href')?.replace('/contact/#consultation','/contact/')
  if(dest?.startsWith('/')){check(byPath.has(dest),p.path+' -> '+dest);if(dest!==p.path)incoming.add(dest)}
  else check(/^(?:mailto:|tel:|#|https:\/\/maps\.app\.goo\.gl\/)/.test(dest),p.path+' external '+dest)
 }
 for(const e of $('img').toArray())check(fs.existsSync('dist'+$(e).attr('src'))&&$(e).attr('alt')!==undefined,p.path+' image')
 const text=normal($('main').text())
 const absent=(original[p.path]?.blocks||[]).filter(([tag,v])=>tag!=='img'&&v.length>=65&&!text.includes(normal(v.replaceAll('[email protected]','info@keylaw.com'))))
 if(absent.length)missing.push([p.path,absent.map(x=>x[1].slice(0,65))])
 audit.push({path:p.path,inline:$('main p a,main li a').length,missingLongBlocks:absent.length})
}
for(const [file,dest] of media)check(fs.readFileSync('data/media/'+file).equals(fs.readFileSync('dist'+dest)),dest)
for(const {u} of data('inventory'))check(byPath.has(new URL(u).pathname),u)
for(const [src,dest] of Object.entries(redirects))check(!byPath.has(src)&&byPath.has(dest)&&!redirects[dest],src)
const zh=[]
for(const u of data('sitemap')){
 const path=new URL(u).pathname
 if(path.startsWith('/zh/'))zh.push(path)
 else check(byPath.has(path)||redirects[path],path)
}
const orphan=pages.filter(p=>!incoming.has(p.path)).map(p=>p.path)
const lead={name:'Preview Test',email:'sample@example.com',location:'Toronto',source_page:'/',need:'Family Law'}
assert(validate(lead))
for(const fields of [{website:'spam'},{email:'wrong'},{email:'test@example.com\r\nBcc:a@b.com'},{message:'x'.repeat(1201)},{need:'invalid'}])assert(!validate({...lead,...fields}))
async function request(url,method='HEAD',body){
 const req=Readable.from(body?[Buffer.from(JSON.stringify(body))]:[])
 Object.assign(req,{url,method,headers:{host:'127.0.0.1:3290',origin:'http://127.0.0.1:3290','content-type':'application/json'},socket:{remoteAddress:'127.0.0.1'}})
 const headers={}
 return new Promise(resolve=>server.emit('request',req,{statusCode:200,setHeader(k,v){headers[k]=v},end(payload){resolve({status:this.statusCode,headers,payload})}}))
}
for(const p of pages)check((await request(p.path)).status===200,p.path+' handler')
for(const [path,dest] of Object.entries(redirects)){
 const r=await request(path)
 check(r.status===301&&r.headers.Location===dest,path+' redirect handler')
}
if(process.env.NODE_ENV!=='production')assert.equal((await request('/api/leads','POST',lead)).payload,'{"preview":true}')
for(const [path,status] of [['/unknown-page/',404],['/detail/12345',410],['/data/menu.json',404],['/wp-admin/',404]])assert.equal((await request(path)).status,status)
const summary={pages:pages.length,sitemapSources:data('inventory').length,redirects:Object.keys(redirects).length,images:media.size,inlineLinks:audit.reduce((a,p)=>a+p.inline,0),orphan,missing,failures:[...new Set(failures)],zh}
fs.writeFileSync('reports/audit.json',JSON.stringify(summary,null,2))
console.log({...summary,failures:summary.failures.slice(0,10),missing:missing.map(x=>[x[0],x[1].length]).slice(0,20),zh:zh.length})
if(failures.length||orphan.length)process.exitCode=1

const intake=load(fs.readFileSync('dist/client-intake-form/index.html','utf8'))
assert.equal(intake('main iframe').length,1)
assert.equal(intake('main iframe').attr('src'),'https://www.keybusinesslaw.com/contact?view=keylawyer')
assert.equal(intake('main form').length,0)
assert.equal(intake('.careBand img').length,1)
assert.equal(intake('.legalLinks a').length,4)
assert.equal(intake('.bar a:first-child').attr('href'),'/client-intake-form/')
assert.equal(intake('#booking').length,1)

// Exercise the shipped form handler without contacting the mail service.
const {runInNewContext}=await import('node:vm')
for(const pathname of ['/','/contact/']){
 const button={},output={replaceChildren(...nodes){this.textContent=nodes.map(n=>n.textContent).join(' ')}}
 let reset=false,response
 const form={querySelector:s=>s==='output'?output:button,reset(){reset=true}}
 const stub={querySelectorAll:()=>[],addEventListener(){}}
 const document={...stub,getElementById:()=>null,createElement:()=>({}),
  querySelector:s=>s==='#lead'?form:s.startsWith('[')&&s!=='[data-search=site]'?null:stub}
 runInNewContext(read('dist/client.js'),{document,location:{hostname:'www.keylawyer.com',pathname},
  matchMedia:()=>({}),AbortSignal,FormData:class extends Map{constructor(){super()}},fetch:async()=>response})
 for(const [status,data] of [[400,{}],[429,{}],[500,{}],[200,{preview:true}],[200,{reference:'KL-TEST'}]]){
  response={status,ok:status===200,json:async()=>data}
  await form.onsubmit({preventDefault(){}})
  assert.equal(reset,!!data.reference)
  assert.equal(output.textContent.includes('Thank you'),reset)
  if(reset)assert.match(output.textContent,/Juzkiw Law Firm.*24 hours.*evidence.*questions.*KL-TEST/)
 }
}
