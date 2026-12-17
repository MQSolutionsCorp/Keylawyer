import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import nodemailer from 'nodemailer'
import {JWT} from 'google-auth-library'
const cwd=fileURLToPath(new URL('.',import.meta.url))
const load=name=>JSON.parse(fs.readFileSync(path.join(cwd,'data',name+'.json')))
const E=process.env,production=E.NODE_ENV==='production',origin='https://www.keylawyer.com'
const port=Number(E.PORT||3290)
const files=new Map(),redirects=new Map(Object.entries({...load('routes'),...load('asset-routes')}))
const allowedPaths=new Set(['/site.css','/client.js','/robots.txt','/sitemap.xml','/llms.txt','/search.json',...load('release').map(p=>p.path),...load('images').map(([u])=>new URL(u).pathname)])
const fields=['name','email','phone','location','need','company','preferred_callback_time','message','source_page']
const needs=new Set([...load('menu')[2].children.map(g=>g.label),'Other'])
const mime={'.css':'text/css','.js':'text/javascript','.html':'text/html','.xml':'application/xml','.json':'application/json','.txt':'text/plain','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif'}
for(const file of fs.readdirSync(path.join(cwd,'dist'),{recursive:true})){
 const name='/'+file.replaceAll('\\','/')
 if(allowedPaths.has(name.replace(/index\.html$/,''))&&mime[path.extname(name).toLowerCase()])files.set(name.replace(/index\.html$/,''),path.join(cwd,'dist',file))
}
const limits=new Map()
function allowed(ip){
 const now=Date.now()
 for(const [key,r] of limits)if(r.expiry<now)limits.delete(key)
 if(!limits.has(ip))limits.set(ip,{count:0,expiry:now+600000})
 return ++limits.get(ip).count<=6
}
async function deliver(input,reference){
 const to=E.LEADS_NOTIFICATION_EMAIL||E.CONTACT_TO||E.GMAIL_SENDER
 if(!production||E.LEADS_SEND_NOTIFICATIONS!=='1'||!to)throw Error('Disabled')
 const letter={to,replyTo:input.email,subject:'Juzkiw Law consultation '+reference,text:fields.map(k=>k+' — '+input[k]).join('\n')}
 if(E.SMTP_HOST&&E.SMTP_USER&&E.SMTP_PASS&&E.SMTP_FROM){
  const port=Number(E.SMTP_PORT||587)
  const transport=nodemailer.createTransport({host:E.SMTP_HOST,port,secure:port===465,requireTLS:port!==465,auth:{user:E.SMTP_USER,pass:E.SMTP_PASS},connectionTimeout:10000,socketTimeout:20000})
  try{const r=await transport.sendMail({...letter,from:E.SMTP_FROM});if(!r.accepted?.length)throw Error('Delivery failed')}finally{transport.close()}
 }else{
  if(!E.GMAIL_SENDER)throw Error('No sender')
  const creds=E.GOOGLE_APPLICATION_CREDENTIALS?JSON.parse(fs.readFileSync(E.GOOGLE_APPLICATION_CREDENTIALS)):{client_email:E.GOOGLE_SERVICE_ACCOUNT_EMAIL,private_key:E.GOOGLE_PRIVATE_KEY?.replace(/\\n/g,'\n')}
  if(!creds.client_email||!creds.private_key)throw Error('No mail credentials')
  const auth=new JWT({email:creds.client_email,key:creds.private_key,subject:E.GMAIL_SENDER,scopes:['https://www.googleapis.com/auth/gmail.send']})
  const result=await nodemailer.createTransport({streamTransport:true,buffer:true,newline:'windows'}).sendMail({...letter,from:{name:'Juzkiw Law',address:E.GMAIL_SENDER}})
  const sent=await auth.request({url:'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',method:'POST',data:{raw:result.message.toString('base64url')},timeout:15000})
  if(!sent.data.id)throw Error('Delivery not confirmed')
 }
}
export function validate(body){
 if(!body||body.website||typeof body!=='object')return
 const data={}
 for(const key of fields){
  const s=body[key]??''
  if(typeof s!=='string'||s.length>(key==='message'?1200:key==='email'?200:100)||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s)||(key!=='message'&&/[\r\n]/.test(s)))return
  data[key]=s.trim()
 }
 if(!data.name||!data.location||!needs.has(data.need)||!/^[^\s@,;<>]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(data.email)||!['/','/book-appointment/','/client-intake-form/','/contact/'].includes(data.source_page))return
 return data
}
export const server=http.createServer(async(req,res)=>{
 const send=(status,body='')=>{res.statusCode=status;res.end(body)}
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-src https://www.keybusinesslaw.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self'")
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
 res.setHeader('Cache-Control','no-store')
 if(!production)res.setHeader('X-Robots-Tag','noindex, nofollow')
 try{
  const u=new URL(req.url,'http://localhost'),route=u.pathname
  if(route==='/api/leads'&&req.method==='POST'){
   res.setHeader('Content-Type','application/json')
   if(req.headers.origin!==(production?origin:'http://127.0.0.1:'+port)||!req.headers['content-type']?.startsWith('application/json'))return send(403,'{}')
   if(!allowed(req.socket.remoteAddress))return send(429,'{}')
   let size=0,chunks=[]
   for await(const c of req){size+=c.length;if(size>12000)return send(413,'{}');chunks.push(c)}
   let input
   try{input=validate(JSON.parse(Buffer.concat(chunks).toString('utf8')))}catch{}
   if(!input)return send(400,'{}')
   if(!production)return send(200,'{"preview":true}')
   const reference=randomUUID()
   await deliver(input,reference)
   return send(200,JSON.stringify({reference}))
  }
  if(!['GET','HEAD'].includes(req.method))return send(405)
  if(/^\/(detail|sale|au|shop\/pg)\/|^\?sale\/search/i.test(route)||u.search.startsWith('?sale/search/'))return send(410)
  const dest=redirects.get(route)||redirects.get(route+'/')||(files.has(route+'/')?route+'/':null)
  const host=req.headers.host
  if(dest||(production&&host==='keylawyer.com'&&files.has(route))){
   res.setHeader('Location',(production?origin:'')+(dest||route)+u.search)
   return send(301)
  }
  if(route==='/robots.txt'&&!production){res.setHeader('Content-Type','text/plain');return send(200,'User-agent: *\nDisallow: /\n')}
  const file=files.get(route)
  if(!file){res.setHeader('Content-Type','text/html;charset=utf-8');return send(404,'<!doctype html><title>Page not found | Juzkiw Law</title><h1>Page not found</h1><a href="/">Home</a> · <a href="/practice-areas-litigation-lawyer/">Practice areas</a>')}
  const type=mime[path.extname(file).toLowerCase()]
  res.setHeader('Content-Type',type+(type.startsWith('image/')?'':'; charset=utf-8'))
  if(production)res.setHeader('Cache-Control',type.startsWith('image/')?'public, max-age=86400':'no-cache')
  if(req.method==='HEAD')return send(200)
  fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
 }catch{send(503,'{}')}
})
if(process.argv[1]===fileURLToPath(import.meta.url))server.listen(port,'127.0.0.1',()=>console.log('Key Lawyer ready at http://127.0.0.1:'+port+'/'))
