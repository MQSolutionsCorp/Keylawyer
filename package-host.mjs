import fs from 'node:fs'
import assert from 'node:assert/strict'
import {load} from 'cheerio'
import {Readable} from 'node:stream'
import {createHash} from 'node:crypto'
process.env.NODE_ENV='production'
const {server}=await import('./server.mjs')
const root='work/keylawyer-stage/',read=f=>fs.readFileSync(f,'utf8'),data=k=>JSON.parse(read('data/'+k+'.json')),write=(f,obj)=>fs.writeFileSync(root+f,JSON.stringify(obj))
const head=(path,host='www.keylawyer.com')=>new Promise(resolve=>{
 const headers={};server.emit('request',Object.assign(Readable.from([]),{method:'HEAD',url:path,headers:{host}}),{setHeader(k,v){headers[k]=v},end(){resolve({status:this.statusCode,headers})}})
})
const pages=data('release').map(({path})=>({path})),media=data('images'),base='https://www.keylawyer.com',map=load(read('dist/sitemap.xml'),{xmlMode:true}),records=[]
assert.equal(map('url').length,pages.length)
const expected=new Set(['client.js','site.css','sitemap.xml','llms.txt','search.json','robots.txt'])
for(const {path} of pages){
 const file=path.slice(1)+'index.html',html=read('dist/'+file),$=load(html),r=await head(path)
 assert.equal(r.status,200,path);assert(!r.headers['X-Robots-Tag'])
 assert.equal($('link[rel=canonical]').attr('href'),base+path)
 assert.equal($('meta[property="og:url"]').attr('content'),base+path)
 assert.equal($('meta[name=description]').attr('content'),$('meta[property="og:description"]').attr('content'))
 assert($('meta[name=robots]').attr('content').startsWith('index,follow'))
 assert($('main').text().trim().length>40,path)
 const graph=JSON.parse($('script[type="application/ld+json"]').text())['@graph']
 assert(graph.find(g=>g.url===base+path))
 const photo=$('meta[property="og:image"]').attr('content')
 assert(media.some(([u])=>u===photo),photo)
 expected.add(file)
 records.push({path,canonical:base+path,title:$('title').text(),description:$('meta[name=description]').attr('content'),image:photo,schema:graph.map(g=>g['@type']),textLength:$('main').text().length})
}
for(const [url] of media){const path=new URL(url).pathname;assert.equal((await head(path)).status,200,path);expected.add(path.slice(1))}
const aliases={...data('routes'),...data('asset-routes')}
for(const [from,to] of Object.entries(aliases)){
 const r=await head(from);assert.equal(r.status,301,from);assert.equal(r.headers.Location,base+to);assert.equal((await head(to)).status,200,to)
}
assert.equal((await head('/','keylawyer.com')).headers.Location,base+'/')
assert(read('dist/robots.txt').includes('Allow: /'))
fs.mkdirSync(root+'data',{recursive:true})
for(const file of expected){
 assert(!file.includes('..'));fs.mkdirSync(root+'dist/'+file.slice(0,file.lastIndexOf('/')+1),{recursive:true});fs.copyFileSync('dist/'+file,root+'dist/'+file)
}
for(const f of ['routes','asset-routes','images','menu'])write('data/'+f+'.json',data(f))
write('data/release.json',pages)
fs.copyFileSync('server.mjs',root+'server.mjs')
fs.writeFileSync(root+'app.js',"import('./server.mjs').then(({server})=>server.listen(Number(process.env.PORT||3290),'127.0.0.1'))\n")
const pkg=JSON.parse(read('package.json'))
write('package.json',{name:pkg.name,private:true,scripts:{start:'node app.js'},dependencies:Object.fromEntries(Object.entries(pkg.dependencies).filter(([k])=>['nodemailer','google-auth-library'].includes(k)))})
const hashes=Object.fromEntries([...expected].map(file=>[file,createHash('sha256').update(fs.readFileSync(root+'dist/'+file)).digest('hex')]))
fs.writeFileSync('reports/production-check.json',JSON.stringify({records,aliases,hashes},null,2))
console.log('Validated',pages.length,'production pages,',media.length,'images,',Object.keys(aliases).length,'redirects,',expected.size,'public files')

