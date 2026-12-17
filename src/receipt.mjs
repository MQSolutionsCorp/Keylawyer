export function showReceipt(output,reference){
 const title=document.createElement('strong')
 title.textContent='Thank you for contacting Juzkiw Law Firm.'
 const next=document.createElement('span')
 next.textContent='Our team will contact you within 24 hours. To make the most of our conversation, please have your key documents and other evidence handy, note any deadlines, and write down your questions.'
 const id=document.createElement('span')
 id.textContent='Your reference number is '+reference
 output.replaceChildren(title,next,id)
 output.scrollIntoView?.({block:'nearest'})
}
