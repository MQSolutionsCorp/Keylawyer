import {metadata} from './metadata.mjs'
import fs from 'node:fs'
import {load} from 'cheerio'
const read=file=>JSON.parse(fs.readFileSync('data/'+file))
export const menu=read('menu.json'),groups=menu[2].children,pages=read('release.json'),redirects=read('routes.json')
export const base='https://www.keylawyer.com',practice=menu[2].path
export const media=new Map(read('images.json').map(([url,file])=>[file,new URL(url).pathname]))
const replaced=read('replaced.json')
export const img=file=>media.get(replaced[file]||file),logo=img('0e4af3cbcec0e974.png'),hero=img('6d1cbea24df1f961.jpg')
export const byPath=new Map(pages.map(p=>[p.path,p]))
export const original=Object.fromEntries(fs.readdirSync('data/content').map(f=>{let p=read('content/'+f);return [redirects[p.path]||p.path,p]}))
export const home=original['/'].blocks
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function blocks(rows,p){
 let list=false,html=''
 for(const [tag,s,url] of rows){
  if(tag==='li'&&!list){html+='<ul>';list=true}
  if(list&&tag!=='li'){html+='</ul>';list=false}
  if(tag==='img'){
   if(img(s)&&!['e99192973792d185.png','c243f474b074d57c.png'].includes(s))html+='<img loading="lazy" src="'+img(s)+'" alt="'+esc(url&&url.length<140&&!/[{}<>]|\.(jpg|png|webp)|https?:/i.test(url)?url:p.name)+'">'
   continue
  }
  if(!s||s===p.name||/^(By|No Comments|BIOGRRAPHY|Lawyer Information)$/i.test(s)||/Power?Legal|lorem ipsum|fresno|^\[trustindex|^add to wishlist/i.test(s))continue
  const wrap=/^(h[2-6]|li|blockquote)$/.test(tag)?tag:tag==='h1'?'h2':'p'
  let text=esc(s.replaceAll('[email protected]','info@keylaw.com'))
  const path=url?.startsWith(base+'/')?new URL(url).pathname:null
  const dest=redirects[path]||path
  if(tag==='a'&&byPath.has(dest)&&dest!==p.path)text='<a href="'+dest+'">'+text+'</a>'
  html+='<'+wrap+'>'+text+'</'+wrap+'>'
 }
 return html+(list?'</ul>':'')
}
const terms=new Map()
function add(term,path){
 if(term&&term.length>4&&byPath.has(path)&&!terms.has(term.toLowerCase()))terms.set(term.toLowerCase(),path)
}
for(const [term,path] of Object.entries({'employment law':'practice-area/employment-law','civil litigation':'practice-area/civil-litigation','immigration':'practice-area/immigration','real estate law':'practice-area/real-estate-law','small claims':'practice-area/small-claims','small claims court':'practice-area/small-claims','business law':'business-lawyer-business-advisory-services-toronto','landlord and tenant':'landlord-tenant-disputes','professional negligence':'professional-negligence','contact us':'contact','free consultation':'book-appointment','divorce':'separation-and-divorce','child support':'ontario-child-support-law-how-it-works','car accident':'car-accidents','wills':'writing-wills','debt collection':'debt-collections','Juzkiw Law Firm':'about-us','Stefan Juzkiw':'our-team/stefan-juzkiw'}))add(term,'/'+path+'/')
for(const group of groups)for(const item of [group,...group.children])add(item.label,item.path)
for(const p of pages.filter(p=>p.service))add(p.name,p.path)
for(const [term,path] of Object.entries({'criminal offence':'criminal-law','Criminal Code':'criminal-law','condominium':'condo-disputes','domestic violence':'family-violence','landlord':'landlord-tenant-disputes','Juzkiw Law':'about-us','legal services':'practice-areas-litigation-lawyer'}))add(term,'/'+path+'/')
const words=[...terms.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$|()[\]{}\\]/g,'\\$&'))
const regex=new RegExp('\\b('+words.join('|')+')\\b','gi')
export function linked(html,p){
 const $=load(html,null,false),used=new Set([p.path,...$('a').toArray().map(el=>el.attribs.href)])
 const before=$.root().text()
 $('p,li,blockquote').contents().each((_,el)=>{
  if(el.type!=='text'||used.size>10)return
  const value=el.data
  for(const m of value.matchAll(regex)){
   const dest=terms.get(m[0].toLowerCase())
   if(used.has(dest))continue
   used.add(dest)
   $(el).replaceWith(esc(value.slice(0,m.index))+'<a href="'+dest+'">'+esc(m[0])+'</a>'+esc(value.slice(m.index+m[0].length)))
   break
  }
 })
 if($.root().text()!==before)throw Error('Text change '+p.path)
 return $.html()
}
const specials=['/',practice,'/blog/','/contact/','/book-appointment/','/client-intake-form/','/our-team/']
const titles=new Set()
for(const p of pages){
 const source=original[p.path]
 if(source&&!specials.includes(p.path)&&!p.path.startsWith('/our-team/')&&p.path!=='/practice-area/'){
  let rows=source.blocks
  if(p.type==='post'){
   let i=rows.slice(0,8).findIndex(x=>/^[A-Z][a-z]+ \d{1,2}, 20\d\d$/.test(x[1]))
   if(i>=0)rows=[...rows.slice(0,i).filter(x=>x[0]==='img'),...rows.slice(i+1).filter((x,j)=>!(j<2&&x[1]===x[1].toUpperCase()))]
  }
  let end=rows.findIndex(x=>/^(let us help you!|share:|previous post|newer post|get free advice for this case|call us 24\/7)$/i.test(x[1]))
  if(end>=0){const tail=rows.findIndex((row,i)=>i>end&&rows[i-1][1]==='CAR ACCIDENTS'); rows=[...rows.slice(0,end),...(tail>0?rows.slice(tail).map(([t,v,u])=>[/^\d+\. .*\?$/.test(v)?'h4':t,v,u]):[])]}
  if(p.path==='/about-us/')rows=[]
  if(rows.length)p.body=blocks(rows,p)
 }
 if(p.path==='/our-team/')p.body=blocks(source.blocks.slice(1,3),p)
 if(p.path==='/contact/')p.body=blocks(source.blocks.slice(6),p)
 if(p.path==='/client-intake-form/')p.body=blocks(source.blocks,p)
 p.body=linked(p.body.replace(/__MEDIA__\/([\w.-]+)/g,(_,file)=>img(file)),p)
 p.image=load(p.body)('img').first().attr('src')||img(source?.hero)||hero
 p.group=groups.find(g=>g.children.some(x=>x.path===p.path)||g.path===p.path)
 p.title=p.title.replace(/ - Juzkiw Law Professional Corporation.*$/,' | Juzkiw Law').replace(/ \| (Best |Get the |Get Legal Help).*$/,' | Juzkiw Law')
 if(p.title.length>70&&p.name.length<58)p.title=p.name+' | Juzkiw Law'
 metadata(p)
 if(p.path===practice){
  p.title='Legal Practice Areas | Juzkiw Law Firm Toronto'
  p.desc='Explore 15 legal practice areas at Juzkiw Law in Toronto, including family law, criminal defence, immigration, civil litigation and business law in Ontario.'
 }
 if(p.path==='/about-us/'){
  p.title='About Juzkiw Law | Toronto Lawyers & Our Approach'
  p.desc='Meet Toronto lawyers Stefan Juzkiw and Kartik Arora. Learn how Juzkiw Law approaches family law, immigration and civil disputes for clients across Ontario.'
  p.image=hero
  p.body=''
 }
 if(p.path==='/category/civil-litigation/')p.desc='Browse civil litigation resources on contract disputes, commercial litigation, class actions and professional negligence from Juzkiw Law.'
 if(titles.has(p.title))p.title=p.name+' | '+(p.group?.label||'Ontario')+' | Juzkiw Law'
 titles.add(p.title)
}
const tokens=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)?.filter(x=>!['ontario','lawyer','toronto','juzkiw','legal','what','your','about','with','have','that','from','this','when','will','lawyers'].includes(x)))
for(const p of pages){
 const keys=tokens(p.name+' '+p.desc)
 p.related=pages.filter(q=>q!==p&&(q.type==='post'||q.service)).map(q=>[q,[...tokens(q.name+' '+q.desc)].filter(w=>keys.has(w)).length+(p.group&&p.group===q.group?5:0)+(p.body.includes('href="'+q.path+'"')?8:0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0])
}
