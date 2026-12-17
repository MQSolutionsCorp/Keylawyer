import {createHash} from 'node:crypto'
import {build} from 'esbuild'
import {minify} from 'html-minifier-terser'
import fs from 'node:fs'
import React from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {pages,base,logo,media,practice,groups,redirects,hero} from './src/content.mjs'
import {load} from 'cheerio'
const write=(path,body)=>{fs.mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true});fs.writeFileSync(path,body)}
await build({entryPoints:['src/site.jsx'],outfile:'src/view.generated.mjs',format:'esm',platform:'node',bundle:true,packages:'external',external:['./content.mjs']})
const {Site}=await import('./src/view.generated.mjs')
await build({entryPoints:['src/site.css','src/client.js'],outdir:'dist',external:['/wp-content/*'],bundle:true,minify:true,legalComments:'none'})
const url=path=>base+path,ref=id=>({'@id':id}),org=base+'/#organization',website=base+'/#website'
const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const json=data=>JSON.stringify(data).replaceAll('<','\\u003c')
for(const [file,path] of media){
 if(!/^\/wp-content\/uploads\/[\w%./-]+\.(webp|avif|png|jpe?g|gif)$/i.test(path)||path.includes('..'))throw Error(path)
 fs.mkdirSync('dist'+path.slice(0,path.lastIndexOf('/')),{recursive:true})
 fs.copyFileSync('data/media/'+file,'dist'+path)
}
function schema(p){
 const u=url(p.path),label=p.name,photo=url(p.image)
 const page={'@type':'WebPage','@id':u+'#page',url:u,name:p.title,description:p.desc,inLanguage:'en-CA',isPartOf:ref(website),primaryImageOfPage:ref(u+'#image')}
 const organization={'@id':org,'@type':'LegalService',name:'Juzkiw Law Firm',legalName:'Juzkiw Law Professional Corporation',url:base+'/',logo:url(logo),image:url(hero),telephone:'+14162212221',email:'info@keylaw.com',address:{'@type':'PostalAddress',streetAddress:'4750 Yonge St Unit 346',addressLocality:'Toronto',addressRegion:'ON',postalCode:'M2N 0J6',addressCountry:'CA'},areaServed:['Toronto','Ontario']}
 const graph=[organization,{'@type':'WebSite','@id':website,url:base+'/',name:organization.name,publisher:ref(org),inLanguage:'en-CA'},page,{'@type':'ImageObject','@id':u+'#image',url:photo,contentUrl:photo}]
 if(p.path==='/'){
 organization.hasOfferCatalog={'@type':'OfferCatalog',name:'Legal Practice Areas',itemListElement:groups.map(g=>({'@type':'Offer',itemOffered:{'@type':'Service',name:g.label,url:url(g.path)}}))}
 }else{
 const crumbs=[['Home','/']]
 if(p.type==='post')crumbs.push(['Blog','/blog/'])
 if(p.service)crumbs.push(['Practice Areas',practice])
 if(p.path.startsWith('/our-team/')&&p.path!=='/our-team/')crumbs.push(['Our Team','/our-team/'])
 crumbs.push([label,p.path])
 page.breadcrumb=ref(u+'#breadcrumb')
 graph.push({'@type':'BreadcrumbList','@id':u+'#breadcrumb',itemListElement:crumbs.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:url(path)}))})
 }
 if(p.service||p.type==='post'){
 const post=p.type==='post',id=u+(post?'#article':'#service')
 page.mainEntity=ref(id)
 graph.push({'@type':post?'Article':'Service','@id':id,name:label,description:p.desc,url:u,mainEntityOfPage:ref(u+'#page'),image:photo,...(post?{headline:label,datePublished:p.date,author:ref(org),publisher:ref(org)}:{provider:ref(org),serviceType:label,areaServed:'Ontario'})})
 }
 if(p.path===practice){
  page['@type']=['WebPage','CollectionPage']
  page.mainEntity={'@type':'ItemList',numberOfItems:groups.length,itemListElement:groups.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.label,url:url(g.path)}))}
 }
 if(p.path==='/about-us/'){
  page['@type']=['WebPage','AboutPage']
  page.mainEntity=ref(org)
  page.about=ref(org)
  organization.employee=['stefan-juzkiw','kartik-arora','helen-shen','jessica-tong'].map((slug,i)=>{
   const member=pages.find(m=>m.path==='/our-team/'+slug+'/')
   return {'@type':'Person','@id':url(member.path)+'#person',name:member.name,url:url(member.path),image:url(member.image),jobTitle:['Lawyer & Founder','Lawyer','Office Admin'][i]}
  })
  organization.founder=ref(organization.employee[0]['@id'])
  organization.knowsLanguage=['English','Mandarin','Korean','Hindi','Punjabi']
 }else if(p.related.length)page.relatedLink=p.related.map(q=>url(q.path))
 return {'@context':'https://schema.org','@graph':graph}
}
const styleVersion=createHash('sha256').update(fs.readFileSync('dist/site.css')).digest('hex').slice(0,12)
const audit=[]
for(const p of pages){
 const u=url(p.path),image=url(p.image)
 const head='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+clean(p.title)+'</title><link rel="canonical" href="'+u+'"><link rel="stylesheet" href="/site.css?v='+styleVersion+'"><link rel="icon" href="'+logo+'">'+Object.entries({description:p.desc,robots:'index,follow,max-image-preview:large','og:title':p.title,'og:description':p.desc,'og:site_name':'Juzkiw Law Firm','og:locale':'en_CA','og:type':p.type==='post'?'article':'website','og:url':u,'og:image':image,'twitter:card':'summary_large_image','twitter:title':p.title,'twitter:description':p.desc,'twitter:image':image}).map(([key,v])=>'<meta '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+clean(v)+'">').join('')+'<script type="application/ld+json">'+json(schema(p))+'</script><script defer src="/client.js"></script>'
 const body=render(React.createElement(Site,{p}))
 const html=await minify('<!doctype html><html lang="en-CA"><head>'+head+'</head><body>'+body+'</body></html>',{collapseWhitespace:true,removeComments:true,removeRedundantAttributes:true,collapseBooleanAttributes:true,keepClosingSlash:false})
 write('dist'+p.path+'index.html',html)
 const $=load(html)
 audit.push({url:u,title:p.title,description:p.desc,images:[...new Set($('main img').toArray().map(el=>$(el).attr('src')).filter(src=>src&&src!== '/wp-content/uploads/2022/04/ptt_default.jpg').map(url))],inlineLinks:$('main p a,main li a').length,bytes:Buffer.byteLength(html)})
}
write('dist/search.json',json(pages.map(p=>[p.name,p.path])))
write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+audit.map(p=>'<url><loc>'+clean(p.url)+'</loc>'+p.images.map(src=>'<image:image><image:loc>'+clean(src)+'</image:loc></image:image>').join('')+'</url>').join('')+'</urlset>')
write('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'/sitemap.xml\n')
write('dist/llms.txt','# Juzkiw Law Firm\n\n> Toronto, Ontario. 4750 Yonge Street, Unit 346. (416) 221-2221.\n'+['Firm','Practice areas','Articles'].map((title,i)=>'\n## '+title+'\n\n'+pages.filter(p=>(p.type==='post'?2:p.service?1:0)===i).map(p=>'- ['+p.name+']('+url(p.path)+')').join('\n')).join('\n')+'\n')
write('reports/pages.json',JSON.stringify(audit,null,2))
console.log('Rendered',audit.length,'pages with',audit.reduce((a,b)=>a+b.inlineLinks,0),'in-text links and',Object.keys(redirects).length,'redirects')

