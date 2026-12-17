import React from 'react'
import {groups,original,practice,img,byPath} from './content.mjs'
const entries=[
 [39,'Separation, parenting arrangements, support and the division of family property.'],
 [51,'Bail hearings, criminal charges, impaired driving and traffic tickets.'],
 [47,'Work and study permits, permanent residence, refugee protection and citizenship.'],
 [27,'Contract disputes, insurance claims, class actions and appeals.'],
 [35,'Demand letters, debt collection, property damage and enforcing a judgment.'],
 [43,'Injuries from collisions, falls and workplace accidents, as well as disability claims.'],
 [19,'Claims involving medical, financial, legal and other professional services.'],
 [3,'Payment disputes, holdbacks and bonds on construction projects.'],
 [7,'Affidavits, declarations, certified copies and travel consent letters.'],
 [55,'Rent arrears, evictions, repairs and Landlord and Tenant Board hearings.'],
 [15,'Buying, selling or refinancing a home or condominium.'],
 [11,'Condominium records, parking, noise, odours and property management.'],
 [0,'Starting a company, negotiating leases and resolving shareholder disputes.'],
 [31,'Wills, powers of attorney, probate and estate planning.'],
 [23,'Wrongful dismissal, workplace disputes and employment standards complaints.']
]
export function Practices(){
 return <article className="areas">
 <section className="areasIntro"><div className="wrap"><div><small>Juzkiw Law Firm · Toronto</small><h1>Practice Areas</h1><p>Explore our legal services for individuals, families and businesses across Ontario.</p></div>
 <label><span>Find a legal service</span><input type="search" data-area-search="" placeholder="Try divorce, work permit or unpaid rent" aria-controls="areasList"/></label></div></section>
 <div className="wrap areasBody"><div className="areasTools"><span role="status" id="areaCount">{groups.length} practice areas</span><button type="button" id="allAreas">Show all services</button></div>
 <div id="areasList">{groups.map((g,i)=>{
 const [index,text]=entries[i],image=index?img(original[practice].blocks[index+1][1]):byPath.get('/business-lawyer-business-advisory-services-toronto/').image
 return <section key={g.label}><a className="areaLink" href={g.path}><div><img src={image} loading={i<3?'eager':'lazy'} alt=""/></div><h2>{g.label}<span aria-hidden="true">↗</span></h2></a>
 <p>{text}</p><details><summary>View services <span>({g.children.length})</span></summary>
 <ul>{g.children.map(c=><li key={c.path}><a href={c.path}>{c.label}</a></li>)}</ul></details></section>
 })}</div>
 <div className="areasEnd"><h2>Unsure where to start?</h2><a className="button" href="/book-appointment/">Book a consultation →</a></div></div></article>
}
