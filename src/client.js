const one=s=>document.querySelector(s),nav=one('nav'),toggle=one('#toggle'),mobile=matchMedia('(max-width:1199px)')
const hovered=new WeakSet()
function collapse(el){el.querySelectorAll('.expand').forEach(b=>{hovered.delete(b);b.setAttribute('aria-expanded','false')})}
function expand(b,show){
 const row=b.parentElement
 collapse(row.parentElement)
 if(!show)return
 b.setAttribute('aria-expanded','true')
 if(!mobile.matches&&row.closest('.sub')){
  const fly=b.nextElementSibling,r=row.closest('.sub').getBoundingClientRect()
  fly.style.setProperty('--x',(r.right+310>innerWidth?r.left-309:r.right-1)+'px')
  fly.style.setProperty('--y',Math.max(4,Math.min(row.getBoundingClientRect().top-12,innerHeight-fly.offsetHeight-10))+'px')
 }
}
function drawer(open){
 document.body.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',open)
 collapse(nav)
 if(open){nav.scrollTop=0;one('#close').focus()}else if(mobile.matches)toggle.focus()
}
toggle.onclick=()=>drawer(true)
one('#close').onclick=one('#shade').onclick=()=>drawer(false)
mobile.onchange=()=>drawer(false)
nav.querySelectorAll('li').forEach(row=>{
 const b=row.querySelector(':scope > button')
 row.onpointerenter=e=>{
  if(mobile.matches||e.pointerType!=='mouse')return
  if(b){
   if(b.getAttribute('aria-expanded')!=='true'){expand(b,true);hovered.add(b)}
  }else collapse(row.parentElement)
 }
 if(b)b.onclick=e=>{
  const keepOpen=!mobile.matches&&e.detail>0&&hovered.has(b)
  if(keepOpen){hovered.delete(b);return}
  expand(b,b.getAttribute('aria-expanded')!=='true')
 }
})
nav.onpointerleave=()=>{if(!mobile.matches&&!nav.contains(document.activeElement))collapse(nav)}
nav.addEventListener('focusout',e=>{if(!mobile.matches&&!nav.contains(e.relatedTarget))collapse(nav)})
document.addEventListener('click',e=>{if(!mobile.matches&&!nav.contains(e.target))collapse(nav)})
nav.onkeydown=e=>{
 if(e.key==='Escape'){
  const control=e.target.getAttribute('aria-expanded')==='true'?e.target:e.target.closest('.sub')?.previousElementSibling
  if(control){expand(control,false);control.focus()}else drawer(false)
 }
 if(e.key==='Tab'&&mobile.matches){
  const first=one('#close'),last=one('.drawerfoot a:last-child')
  if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
 }
}
nav.querySelectorAll('.areaMenu').forEach(menu=>menu.addEventListener('scroll',()=>{if(!mobile.matches)collapse(menu)}))
nav.addEventListener('focusin',e=>{
 if(mobile.matches)return
 const row=e.target.closest('li')
 if(row)for(const sibling of row.parentElement.children)if(sibling!==row)collapse(sibling)
})
const areaSearch=one('[data-area-search]')
if(areaSearch){
 const cards=[...document.querySelectorAll('#areasList>section')],show=one('#allAreas')
 const clean=str=>str.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const visible=()=>cards.filter(c=>!c.hidden)
 const open=c=>c.querySelector('details').open
 const update=()=>{show.hidden=!visible().length;show.textContent=visible().every(open)?'Hide all services':'Show all services'}
 const filter=()=>{
  const words=clean(areaSearch.value).split(' ').filter(Boolean)
  for(const card of cards){
   const match=text=>words.every(w=>clean(text).includes(w))
   const topic=match(card.querySelector('h2').textContent)
   const links=[...card.querySelectorAll('li')]
   const hits=links.filter(li=>match(li.textContent))
   card.hidden=!topic&&!hits.length&&!match(card.querySelector('p').textContent)
   for(const li of links)li.hidden=!topic&&hits.length>0&&!hits.includes(li)
   card.querySelector('summary span').textContent='('+(topic||!hits.length?links.length:hits.length)+')'
   card.querySelector('details').open=!!words.length&&!card.hidden
  }
  const count=visible().length
  one('#areaCount').textContent=count?count+' practice area'+(count===1?'':'s'):'No results. Try a different term.'
  update()
 }
 cards.forEach(c=>c.querySelector('details').ontoggle=update)
 show.onclick=()=>{const next=!visible().every(open);visible().forEach(c=>c.querySelector('details').open=next);update()}
 areaSearch.oninput=filter
 filter()
}
let records
one('[data-search=site]').oninput=async e=>{
 const box=e.target,result=one('#matches')
 try{records??=await fetch('/search.json').then(r=>r.json())}catch{result.textContent='Search unavailable';return}
 const q=box.value.toLowerCase().trim()
 result.replaceChildren()
 if(!q)return
 for(const [name,url] of records.filter(([s])=>s.toLowerCase().includes(q)).slice(0,7)){
  const a=document.createElement('a');a.textContent=name;a.href=url;result.append(a)
 }
 if(!result.childNodes.length)result.textContent='No matching pages'
}
one('[data-search=directory]')?.addEventListener('input',e=>{
 const q=e.target.value.trim().toLowerCase()
 const links=[...document.querySelectorAll('.directory>section,.cards>a')]
 links.forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q))
 one('#status').textContent=links.every(el=>el.hidden)?'No results found.':''
})
import {showReceipt} from './receipt.mjs'
const form=one('#lead')
if(form){
 const output=form.querySelector('output'),submit=form.querySelector('button')
 const preview=['localhost','127.0.0.1'].includes(location.hostname)
 if(preview)output.textContent='Preview only. Use sample information. No messages will be sent.'
 form.onsubmit=async e=>{
  e.preventDefault()
  if(preview){output.textContent='Form validated. Nothing was sent or stored.';return}
  if(submit.disabled)return
  submit.disabled=true
  output.textContent='Sending your inquiry…'
  try{
   const body=Object.fromEntries(new FormData(form))
   body.source_page=location.pathname
   const res=await fetch(form.action,{method:'POST',credentials:'omit',signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json','X-Lead-Form':'1'},body:JSON.stringify(body)})
   if(res.status===429){output.textContent='Too many attempts. Please call (416) 221-2221 or try again later.';return}
   if(res.status===400){output.textContent='Please check your details and use plain text without angle brackets.';return}
   const data=await res.json()
   if(!res.ok||!data.reference||data.preview)throw Error()
   form.reset()
   showReceipt(output,data.reference)
  }catch{output.textContent='Delivery could not be confirmed. Please call (416) 221-2221.'}
  finally{submit.disabled=false}
 }
}

const calendar=document.getElementById('consultCalendar')
if(calendar)window.addEventListener('message',event=>{
 if(event.origin!=='https://www.keybusinesslaw.com'||event.source!==calendar.contentWindow||event.data?.type!=='booking-height')return
 const h=event.data.height
 if(Number.isInteger(h)&&h>0&&h<=5000)calendar.height=String(h+8)
})
