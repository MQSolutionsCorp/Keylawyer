import React from 'react'
import {img,hero,practice} from './content.mjs'
const steps=[
 ['What matters to you?', 'We start with your account of what happened, the documents you have and any deadlines you face. We ask what a good outcome would mean for you.'],
 ['What are your options?', 'We compare the time, likely costs and risks of each option. In a dispute, that can mean weighing a negotiated agreement against taking a claim to court.'],
 ['What happens next?', 'Together, we decide what to do first. We explain what we need from you and how new information could change the plan.']
]
function Portrait({name,role,file,slug}){
 return <a className="firmPerson" href={'/our-team/'+slug+'/'}><div><img alt={name} src={img(file)} width="734" height="918"/></div><h2>{name}<span aria-hidden="true">↗</span></h2><small>{role}</small></a>
}
export function Firm(){
 return <article className="firm">
 <section className="firmLead"><div className="wrap">
 <div className="firmOpening"><small>About Juzkiw Law</small><h1>Meet our Toronto lawyers</h1>
 <p>Stefan Juzkiw and Kartik Arora help individuals and families across Ontario. We build our legal strategy around what matters most to you, from time with your children to the future of your business.</p>
 <a className="firmLink" href="#strategy">How we approach your case <span aria-hidden="true">↓</span></a></div>
 <div className="firmPair"><Portrait name="Stefan Juzkiw" role="Lawyer & Founder" file="stefan-court.jpg" slug="stefan-juzkiw"/><Portrait name="Kartik Arora" role="Lawyer" file="kartik-arora.jpg" slug="kartik-arora"/></div>
 </div></section>
 <section id="strategy" className="firmPlan"><div className="wrap"><small>Our strategy</small><h2>How we approach your case</h2>
 <ol>{steps.map(([title,body],i)=><li key={title}><span aria-hidden="true">0{i+1}</span><h3>{title}</h3><p>{body}</p></li>)}</ol></div></section>
 <section className="wrap firmStory"><img src={hero} alt="The Juzkiw Law team in Toronto" loading="lazy" width="1536" height="1024"/>
 <div><small>Our firm</small><h2>A Toronto practice serving Ontario</h2>
 <p>Our founder, <a href="/our-team/stefan-juzkiw/">Stefan Juzkiw</a>, has helped clients with legal claims since 2013. Our work includes <a href="/family-law-toronto/">family law</a>, <a href="/practice-area/immigration/">immigration</a>, <a href="/practice-area/civil-litigation/">civil litigation</a> and <a href="/practice-area/small-claims/">small claims</a>.</p>
 <p>We limit the number of cases we take on so we can give each client personal attention. If your work or family schedule makes it difficult to meet during the day, ask about evening or weekend availability.</p>
 <a className="firmLink" href={practice}>Explore our practice areas ↗</a></div></section>
 <section className="wrap firmSupport"><div><small>Our office team</small><h2>Getting in touch</h2><p>Our team offers service in English, Mandarin, Korean, Hindi and Punjabi. Tell us which language you prefer when you book.</p><a className="firmLink" href="/our-team/">Meet the full team ↗</a></div>
 <div className="officeProfile"><a href="/our-team/helen-shen/"><img loading="lazy" src={img('helen-shen.jpg')} alt="Helen Shen"/><div><h3>Helen Shen</h3><small>Office Admin</small><span>View profile ↗</span></div></a></div>
 <div className="officeProfile"><a href="/our-team/jessica-tong/"><img loading="lazy" src={img('5498f4c17a391eeb.png')} alt="Jessica Tong"/><div><h3>Jessica Tong</h3><span>View profile ↗</span></div></a></div></section>
 <section className="firmVisit"><div className="wrap"><div><small>Toronto office</small><h2>Speak with our team</h2><a href="/contact/">4750 Yonge Street, Unit 346, Toronto, ON</a></div><a href="tel:+14162212221">(416) 221-2221</a><a className="button" href="/book-appointment/">Book a consultation →</a></div></section>
 </article>
}
