const names={
'car-accident-six':'Car Accident Claims and Insurance Tactics',
'can-you-beat':'Can You Beat a RICO Charge?',
'do-i-need-a-lawyer':'Do I Need a Lawyer to Create My Will?',
'getting-divorced':'Talking to Your Children About Divorce',
'needling':'How to Handle Neighbourhood Nuisances',
'ontario-rent':'Ontario Rent Increases and Tenant Options',
'ontario-small':'Ontario Small Claims Court Costs',
'ontario-debt':'Debt Collection Time Limits in Ontario',
'congratulations':'Canadian Permanent Residence Pathways',
'how-to-regain':'Regaining Confidence After Divorce',
'a-beginners':'Preparing for Your First Legal Consultation',
'admin-php':'Pet Custody After Separation in Canada',
'canadian-spousal':'Canadian Spousal Support Guide',
'probating':'Probating a Will in Ontario',
'atv-boat':'ATV, Boat and Snowmobile Accidents',
'after-eviction':'Collecting Unpaid Rent After Eviction',
'weapons-and':'Firearms Charges in Ontario',
'kidnapping':'Kidnapping and Forcible Confinement',
'charged-with':'Assault Charges in Ontario',
'practice-area/landlord-tenant/property':'Tenant Property Damage in Ontario',
'practice-area/civil-litigation/landlords':'Landlord Repairs and Deposit Disputes',
'ministry-of':'Ontario Ministry of Labour Complaints',
'canadian-citizenships':'Canadian Citizenship Applications',
'notarizations-':'Document Notarization in Toronto',
'practice-area/landlord-tenant/landlord-and':'Landlord Entry and Tenant Privacy',
'why-do-i-need':'Four Reasons to Consult a Digital Lawyer',
'employment-contracts':'Remedies for Breach of Employment Contract',
'buying-selling':'Buying and Selling a Company in Toronto',
'rcmp-':'RCMP Fingerprinting Services in Toronto',
'policy-':'Workplace Policies in Ontario',
'practice-area/immigration':'Immigration Services in Ontario',
'practice-area/employment-law/':'Employment Law Resources in Ontario',
'practice-area/real-estate':'Real Estate Law Resources in Ontario',
'practice-area/civil-litigation/':'Civil Litigation Resources in Toronto'
}
const desc={
'practice-area':'Browse recent legal topics from Juzkiw Law in Toronto, including tenancy disputes, employment law and professional negligence.',
'accountant-negligence':'Explore examples of accountant negligence, financial loss and professional standards. Contact Juzkiw Law in Toronto to discuss your situation.',
'shareholder-agreement':'Learn how shareholder agreements address ownership, voting rights and disputes. Speak with Juzkiw Law about your Ontario business.',
'division-of-property':'Read about dividing assets and debts after separation or divorce in Ontario. Contact Juzkiw Law in Toronto to discuss your options.',
'provincial-nominee-program':'Explore provincial nominee programs in Canada, including Ontario immigration streams for foreign workers, students and other applicants.',
'wrongful-dismissal':'Learn about dismissal, notice and employment disputes in Ontario. Speak with the Toronto team at Juzkiw Law about your circumstances.',
'separation-and-divorce':'Explore separation and divorce in Ontario, including property division, parenting and support. Contact Juzkiw Law in Toronto.',
'family-law-toronto':'Discuss divorce, parenting arrangements, child support and property division with the family law team at Juzkiw Law in Toronto.',
'do-you-get-bail-money-back':'Learn how bail refunds work in Canada and which circumstances may affect repayment. Read the Juzkiw Law guide to the bail process.',
'breach-of-contract':'Read about contract disputes, potential remedies and the steps to consider after a breach of contract in Ontario with Juzkiw Law.',
'refugee-protection':'Learn about refugee protection in Canada, including convention refugees and protected persons. Speak with Juzkiw Law in Toronto.',
'condo-management':'Explore condominium management responsibilities, records and common disputes affecting Ontario owners and boards with Juzkiw Law.',
'shareholder-disputes':'Learn about common causes of shareholder disputes, business decisions and possible ways to resolve disagreements in Ontario.',
'visitor-visa':'Compare Canadian visitor visas and super visas and learn about the application process with the immigration team at Juzkiw Law.',
'construction-bonds':'Explore construction bonds, performance bonding and contract obligations for Ontario construction projects with Juzkiw Law.',
'notarization-certified-copies':'Find information on notarization and certified copies of identification, certificates and other documents at Juzkiw Law in Toronto.',
'canadian-citizenship':'Explore Canadian citizenship applications, eligibility and the citizenship test. Contact Juzkiw Law in Toronto with your questions.',
'client-intake-form':'Contact the Toronto office of Juzkiw Law with your name, email, region and practice area to request an initial consultation.',
'can-you-press-charges-on-a-minor':'Explore how reporting an incident involving a minor works in Canada and where to seek guidance from a criminal lawyer.',
'how-to-press-harassment-charges':'Read the Juzkiw Law guide to reporting harassment in Canada, documenting incidents and understanding the criminal process.',
'how-to-drop-charges-against-someone':'Learn who makes decisions about criminal charges in Canada and what to consider when you want to withdraw a complaint.',
'who-do-i-call-to-drop-charges-against-someone':'Explore who to contact about a criminal complaint in Canada and how the police, prosecutors and courts are involved.',
'how-to-get-charges-dropped-before-court-date':'Read about criminal charges before a court date, how the process works and what to discuss with a defence lawyer.',
'can-domestic-violence-charges-be-dropped':'Learn how domestic violence cases proceed in Ontario and who decides whether charges continue. Read the Juzkiw Law guide.',
'elements-of-a-contract-in-canada':'Review the elements of a contract in Canada, including offer, acceptance and consideration, with this overview from Juzkiw Law.',
'how-to-lead-when-you-are-not-in-charge':'Read the Juzkiw Law article on leadership, collaboration and taking initiative without holding a formal management position.',
'how-to-get-a-restraining-order-in-ontario':'Learn about applying for a restraining order in Ontario, the information you may need and how to seek help from a family lawyer.'
}
export function metadata(p){
 const slug=p.path.slice(1,-1),name=Object.entries(names).find(([prefix])=>prefix.endsWith('/')?slug===prefix.slice(0,-1):slug.startsWith(prefix))?.[1]
 if(name)p.title=name+' | Juzkiw Law'
 else if(p.service&&(/best|expert|top |Juzliw|near me/i.test(p.title)||p.title.length>66))p.title=p.name+(p.name.length<31&&!/Ontario|Toronto|Canada/i.test(p.name)?' in Toronto':'')+' | Juzkiw Law'
 if(slug==='practice-area')p.title='Legal Practice Area Archive | Juzkiw Law'
 if(slug.startsWith('admin-php'))p.desc='Learn how pet ownership and care can be addressed during separation or divorce in Canada. Read the family law article from Juzkiw Law.'
 p.desc=(desc[slug]||p.desc).replace(/\b(best|expert|top) /gi,'').replace(/\s+/g,' ').trim()
 if(!/[.?!]$/.test(p.desc))p.desc+='.'
}
