import fs from 'node:fs'
import assert from 'node:assert/strict'
import {load} from 'cheerio'
import {createHash} from 'node:crypto'

const read=f=>fs.readFileSync(f,'utf8'),{records,aliases,hashes}=JSON.parse(read('reports/production-check.json')),urls=JSON.parse(read('data/sitemap.json'))
const dir='public/',base='https://www.keylawyer.com'
const excluded=urls.filter(u=>!records.some(r=>r.canonical===u))
assert(excluded.length===41&&excluded.every(u=>u.startsWith(base+'/pxl-template/')||u===base+'/wishlist/'))
let rules=['DirectoryIndex index.html','Options -Indexes','RewriteEngine On','RewriteCond %{HTTP_HOST} ^keylawyer\\.com$ [NC]','RewriteRule ^ https://www.keylawyer.com%{REQUEST_URI} [R=301,L]','RewriteRule ^(?:detail|sale|au|shop/pg)/ - [G,L,NC]','RewriteCond %{QUERY_STRING} ^sale/search/ [NC]','RewriteRule ^ - [G,L]','RewriteRule \\.(php[0-9]*|phtml|phar)(/|$) - [G,L,NC]']
const pattern=p=>{assert(/^[/a-zA-Z0-9._-]+$/.test(p),p);return '^'+p.slice(1).replaceAll('.','\\.').replace(/\/$/,'/?')+'$'}
for(const [from,to] of Object.entries(aliases)){
 assert(!records.some(r=>r.path===from))
 rules.push('RewriteRule '+pattern(from)+' '+base+to+' [R=301,L]')
}
for(const u of excluded)assert(records.some(r=>r.path===aliases[new URL(u).pathname]))
function writeAsset(file){fs.mkdirSync(dir+file.slice(0,file.lastIndexOf('/')),{recursive:true});fs.copyFileSync('dist/'+file,dir+file)}
const script=fs.readFileSync('dist/client.js')
const version='contact-'+createHash('sha256').update(script).digest('hex').slice(0,16)+'.js'
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(dir+version,script)
fs.writeFileSync('reports/contact-script.txt',version)
let forms=0
for(const [file,hash] of Object.entries(hashes)){
 assert.equal(createHash('sha256').update(fs.readFileSync('dist/'+file)).digest('hex'),hash)
 if(file.startsWith('wp-content/')){writeAsset(file);continue}
 let s=read('dist/'+file)
 if(file.endsWith('.html')){
 const contact=file==="index.html"||file==="contact/index.html"
 if(contact||file==="client-intake-form/index.html"){
   assert(s.includes('src="/client.js"'))
   s=s.replace('src="/client.js"','src="/'+version+'"')
 }
 if(!contact)s=s.replace(/<form id="lead"[^>]*>.*?<\/form>/gs,()=>{forms++;return '<div><h3>Request a consultation</h3><p>Please call or email us to arrange a time. Leave confidential details out of your first email.</p><a class="button" href="tel:+14162212221">Call (416) 221-2221</a> <a class="button" href="mailto:info@keylaw.com">Email our office</a></div>'})
 const $=load(s),canonical=base+'/'+file.replace(/index\.html$/,'')
 assert.equal($('link[rel=canonical]').attr('href'),canonical)
 assert($('meta[name=description]').attr('content')&&$('title').text()&&$('a[href="tel:+14162212221"]').length)
 assert(JSON.parse($('script[type="application/ld+json"]').text())['@graph'].some(g=>g.url===canonical))
 assert.equal($('form#lead').length,contact?1:0)
 }
 fs.mkdirSync(dir+file.slice(0,file.lastIndexOf('/')+1),{recursive:true})
 fs.writeFileSync(dir+file,s)
}
fs.writeFileSync(dir+'.htaccess',rules.join('\n')+'\n')
fs.writeFileSync('reports/current-urls.csv',['Existing URL,Static release status,Destination',...urls.map(u=>u+','+(excluded.includes(u)?'301,'+base+aliases[new URL(u).pathname]:'200 exact,'+u))].join('\r\n'))
console.log({forms,exact:urls.length-excluded.length})

