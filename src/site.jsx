import {Practices} from './Practices.jsx'
import {Firm} from './Firm.jsx'
import React from 'react'
import {menu,groups,pages,base,practice,img,hero,logo,home,blocks,linked,original,redirects} from './content.mjs'
const appointment='/book-appointment/',phone='tel:+14162212221',map='https://maps.app.goo.gl/gpx9pGTHsZWLinFGA'
const contactPages=['/contact/',appointment,'/client-intake-form/']
const blogCopy=original['/blog/'].blocks
const snippets=new Map(blogCopy.flatMap(([tag,text,url],i)=>tag==='a'&&url&&text==='Read More'&&blogCopy[i-1]?.[0]==='p'?[[new URL(url).pathname,blogCopy[i-1][1]]]:[]))
const articles=pages.filter(p=>p.type==='post').sort((a,b)=>b.date.localeCompare(a.date))
const html=s=>({__html:s})
const homeText=i=>home[i][1]
const services=Array.from({length:8},(_,i)=>34+4*i)
function Tree({list,p,id='nav'}){
 return <ul>{list.map(({label,path,children},i)=>{
 const key=id+'-'+i,active=path===p.path||children.some(c=>c.path===p.path)||path===practice&&p.service||path==='/blog/'&&p.type==='post'||path==='/about-us/'&&p.path.startsWith('/our-team/')
 return <li key={key} className={active?'active':''}><a href={path} aria-current={p.path===path?'page':undefined}>{label}</a>{children.length>0&&<><button aria-label={label+' submenu'} aria-controls={key} aria-expanded="false" className="expand"/><div className={path===practice?"sub areaMenu":"sub"} id={key}><Tree list={children} p={p} id={key}/></div></>}</li>
 })}</ul>
}
function LegalLinks(){
 return <span className="legalLinks"><a href="/privacy-policy/">Privacy Policy</a><span aria-hidden="true">|</span><a href="/terms-of-service/">Terms of Use</a></span>
}
function Header({p}){
 return <><a className="skip" href="#main">Skip to content</a>
 <div className="bar"><div className="wide"><a className="bookNow" href="/client-intake-form/">Book Now</a><a href={map} aria-label="Directions to 4750 Yonge St Unit 346, Toronto, ON M2N 0J6, Canada"><svg aria-hidden="true" width="14" height="18" viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M12 1a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg><span>4750 Yonge St Unit 346, Toronto, ON M2N 0J6, Canada</span></a><a href={phone}>(416) 221-2221</a></div></div>
 <header><div className="wide"><a href="/" className="brand"><img src={logo} alt="Juzkiw Law Firm"/></a>
 <button id="toggle" aria-label="Open menu" aria-expanded="false" aria-controls="navigation"><span/></button>
 <nav id="navigation" aria-label="Main navigation"><button id="close" aria-label="Close menu">×</button><a className="drawerBrand" href="/"><img src={logo} alt="Juzkiw Law Firm home"/></a><Tree list={menu} p={p}/><label className="mobileSearch">Search the site<input type="search" placeholder="Enter keywords…" data-search="site"/></label><div id="matches"/><div className="drawerfoot"><a href={appointment}>Free Consultation</a><a href={phone}>(416) 221-2221</a><a href="/client-intake-form/">Client Intake</a></div><LegalLinks/></nav>
 <a className="button gold book" href={appointment}>Free Consultation <span aria-hidden="true">↗</span></a></div></header><div id="shade" hidden/></>
}
function InquiryForm({banner=false}){
 return <form action="https://www.keybusinesslaw.com/api/keylawyer-contact" method="post" id="lead">{banner&&<h2>Free Consultation</h2>}<div className="pair">
 {['name','email','phone','location'].map((field,i)=><label key={field}>{['Full name','Email address','Phone (optional)','Ontario city or region'][i]}<input name={field} autoComplete={['name','email','tel','address-level2'][i]} type={['text','email','tel','text'][i]} minLength={i===0?2:undefined} required={i!==2} maxLength={i===1?200:100}/></label>)}</div>
 <label>Practice area<select name="need" required defaultValue=""><option value="" disabled>Select a practice area</option>{groups.map(x=><option key={x.label}>{x.label}</option>)}<option>Other</option></select></label>
 <details><summary>Additional details (optional)</summary><div className="pair"><label>Business or company<input name="company" autoComplete="organization" maxLength="100"/></label><label>Preferred callback time<input name="preferred_callback_time" maxLength="80"/></label></div>
 <label>Brief, non-confidential description<textarea name="message" maxLength="1200" rows="3"/></label></details>
 <input name="website" className="trap" aria-hidden="true" autoComplete="off" tabIndex="-1"/>
 <p>Please do not include confidential details. We use your information to respond to this inquiry, as described in our <a href="/privacy-policy/">privacy policy</a>. Submitting does not create a lawyer-client relationship or confirm an appointment. Please wait for conflict checks and an engagement before sharing confidential information.</p>
 <button className="button">Send inquiry <span>→</span></button><output aria-live="polite"/></form>
}
function Contact(){
 return <section className="inquiry" id="consultation"><div className="wrap columns">
 <div><small>Contact us</small><h2>Free Consultation</h2><p>{original["/contact/"].blocks[7][1]}</p><p>{original[practice].blocks[64][1]}</p><a className="phone" href={phone}>(416) 221-2221</a><p>Fax: (416) 290-5059<br/><a href="mailto:info@keylaw.com">info@keylaw.com</a></p><a href={map}>4750 Yonge Street, Unit 346<br/>Toronto, ON M2N 0J6, Canada</a></div>
 <InquiryForm/></div></section>
}
function Home({p}){
 return <>
 <section className="hero homeBanner">
 <img fetchPriority="high" className="heroimg" src={hero} alt="Juzkiw Law Firm team"/>
 <div className="wrap bannerLayout">
 <div className="heroText"><h1>Toronto Law Firm</h1>
 <p className="promise">Experienced, hard-working and affordable.</p>
 <p className="since">Helping Toronto and the GTA since 2012</p>
 <img className="googleBadge" width="148" src={img('google-reviews-badge.png')} alt="Google Reviews, 4.8 out of 5"/>
 </div>
 <div id="consultation"><InquiryForm banner/></div>
 </div></section>
 <section className="wrap section intro"><small>{homeText(6)}</small><h2>{homeText(7)}</h2><div dangerouslySetInnerHTML={html(linked(blocks([home[3]],p),p))}/><ul>{home.slice(9,12).map(x=><li key={x[1]}>{x[1]}</li>)}</ul></section>
 <section className="wrap principles">{[12,15,18].map(i=><div key={i}><img loading="lazy" src={img(homeText(i))} alt=""/><h3>{homeText(i+1)}</h3><p>{homeText(i+2)}</p></div>)}</section>
 <section className="cream section"><div className="wrap"><div className="row"><div><small>{homeText(25)}</small><h2>{homeText(26)}</h2></div><a href={practice}>View all practice areas →</a></div>
 <div className="cards">{services.map(i=><a key={i} href={new URL(home[i+3][2]).pathname}><div><img src={img(homeText(i+1))} alt={home[i+1][2]||homeText(i)} loading="lazy"/></div><h3>{homeText(i)} <span>↗</span></h3><p>{homeText(i+2)}</p></a>)}</div>
 <p className="context">{home.slice(27,34).map(([tag,text,url],i)=>tag==='a'?<a key={i} href={redirects[new URL(url).pathname]||new URL(url).pathname}>{text}</a>:' '+text+' ')}</p></div></section>
 <section className="wrap columns section about"><img src={img('aa6a46d1ef47a0f5.jpeg')} alt="Juzkiw Law Firm" loading="lazy"/><div><small>{homeText(67)}</small><h2>{homeText(68)}</h2><div dangerouslySetInnerHTML={html(linked(blocks(home.slice(69,71),p),p))}/><a className="more" href="/our-team/">Our Team →</a></div></section>
 <section className="wrap values"><div><h3>How we work</h3><ul>{home.slice(97,103).map(x=><li key={x[1]}>{x[1]}</li>)}</ul></div><div><h3>{homeText(103)}</h3><p>{homeText(104)}</p><p>{homeText(116)}</p></div></section><section className="wrap section"><div className="row"><div><small>{homeText(149)}</small><h2>Blog</h2></div><a href="/blog/">View all articles →</a></div><Cards list={articles.slice(0,6)} homeList/></section></>
}
function Cards({list,homeList}){
 const excerpts=homeList?new Map([163,169,175,182].map(i=>[new URL(home[i][2]).pathname,homeText(i-1)])):snippets
 return <div className="cards three">{list.map(q=><a key={q.path} href={q.path}><div><img src={q.image} loading="lazy" alt=""/></div><small>{q.date}</small><h3>{q.name}</h3>{excerpts.has(q.path)&&<p>{excerpts.get(q.path)}</p>}</a>)}</div>
}
function Directory(){
 return <section className="wrap section"><input aria-label="Filter results" data-search="directory" type="search" placeholder="Search articles…"/><p role="status" id="status"/><Cards list={articles}/><div className="copy"><h2>Browse by topic</h2><ul>{pages.filter(p=>p.path.startsWith("/category/")).map(p=><li key={p.path}><a href={p.path}>{p.name}</a></li>)}</ul></div></section>
}
function Team({lawyersOnly=false}){
 const people=[['stefan-juzkiw','Stefan Juzkiw','Lawyer & Founder','stefan-court.jpg'],['kartik-arora','Kartik Arora','Lawyer','kartik-arora.jpg']]
 if(!lawyersOnly)people.push(['helen-shen','Helen Shen','Office Admin','helen-shen.jpg'],['jessica-tong','Jessica Tong','','5498f4c17a391eeb.png'])
 return <div className={'team'+(lawyersOnly?' lawyers':'')}>{people.map(([slug,name,role,file])=><a key={slug} href={'/our-team/'+slug+'/'}><img src={img(file)} alt={name}/><h3>{name}</h3>{role&&<span>{role}</span>}</a>)}</div>
}
function Intake(){
 return <>
 <section id="booking" className="calendarPanel" aria-label="Book a consultation">
 <iframe id="consultCalendar" title="Book a free 30-minute consultation" src="https://www.keybusinesslaw.com/contact?view=keylawyer" height="760"/>
 <p>All times are Toronto time. If the calendar doesn’t load, call <a href={phone}>(416) 221-2221</a>.</p>
 </section>
 <section className="careBand"><div className="wrap">
 <figure><img src={img('stefan-juzkiw.png')} alt="Stefan Juzkiw"/><figcaption>Stefan Juzkiw · Lawyer &amp; Founder</figcaption></figure>
 <div><h2>You’re in good hands.</h2><p>At your first consultation, we’ll listen to what happened, talk through your options and help you decide what to do next.</p><p>Bring your questions and any important dates or deadlines.</p></div>
 </div></section>
 </>
}
function Inner({p}){
 if(p.path===practice)return <Practices/>
 if(p.path==='/about-us/')return <Firm/>
 const blog=p.path==='/blog/',contact=contactPages.includes(p.path)
 return <><section className="title"><img src={img('f66d9e5e1469e27f.jpg')} alt=""/><div className="wrap"><div><a href="/">Home</a>{p.service&&<> / <a href={practice}>Practice Areas</a></>}{p.type==='post'&&<> / <a href="/blog/">Blog</a></>}{p.path.startsWith('/our-team/')&&p.path!=='/our-team/'&&<> / <a href="/our-team/">Our Team</a></>}</div><h1>{p.name}</h1>{p.date&&<time dateTime={p.date}>{p.date}</time>}</div></section>
 {blog?<Directory/>:p.path==='/client-intake-form/'?<Intake/>:contact?<>{p.body&&<div className="wrap intro" dangerouslySetInnerHTML={html(p.body)}/>}<Contact/></>:<div className="wrap article section"><article>{p.path==='/our-team/'&&<Team/>}<div className="copy" dangerouslySetInnerHTML={html(p.body)}/></article>
 <aside><section className="consultCard"><img loading="lazy" src={img("stefan-juzkiw.png")} alt="Stefan Juzkiw"/><div><h2>Your first 30-minute consultation is on us.</h2><a className="phone" href={phone}>(416) 221-2221</a><a className="button gold" href="/contact/#consultation">Contact Us <span aria-hidden="true">→</span></a></div></section>
 {p.related.length>0&&<div><h3>Related topics</h3>{p.related.map(q=><a href={q.path} key={q.path}>{q.name} ↗</a>)}</div>}</aside></div>}</>
}
export function Site({p}){
 return <><Header p={p}/><main id="main">{p.path==='/'?<Home p={p}/>:<Inner p={p}/>}</main>
 <footer><div className="wrap"><div className="foot"><a href="/"><img src={logo} loading="lazy" alt="Juzkiw Law Firm"/></a><div><h3>Toronto office</h3><a href={map}>4750 Yonge Street, Unit 346<br/>Toronto, ON M2N 0J6, Canada</a><a href={phone}>(416) 221-2221</a><a href="mailto:info@keylaw.com">info@keylaw.com</a></div>
 <div><h3>Juzkiw Law</h3>{menu.slice(1).map(x=><a key={x.path} href={x.path}>{x.label}</a>)}</div><div><h3>Client resources</h3><a href="/our-team/">Our Team</a><a href="/help-faqs/">Family Law FAQs</a><a href="/business-law-faqs/">Business Law FAQs</a><a href="/client-intake-form/">Client Intake</a></div></div>
 <div className="fine">© {new Date().getFullYear()} Juzkiw Law Professional Corporation <LegalLinks/></div></div></footer></>
}
