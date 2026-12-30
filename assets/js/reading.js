(()=>{
const get=id=>document.getElementById(id)
const stacks=get('stacks'), all=[...stacks.children], q=get('findBook'), topic=get('topic'),year=get('readYear'), pages=get('shelfPage'), folio=get('folio')
const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670ـ’']/g,'').trim()
const keys=all.map(b=>clean(b.querySelector('strong').textContent+' '+b.querySelector('.writer').textContent))
let matches=all, page=0, current=0, size=0
const count=()=>Number(getComputedStyle(stacks).getPropertyValue('--cols'))*2
function turn(el,step){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches || !el.animate)return
 el.getAnimations().forEach(a=>a.cancel())
 el.animate([{transform:'perspective(1000px) rotateY('+step*55+'deg)',opacity:.18},{transform:'perspective(1000px) rotateY(0deg)',opacity:1}],{duration:340,easing:'ease-out'})
}
function render(){
 size=count()
 const n=Math.ceil(matches.length/size)
 page=Math.max(0,Math.min(n-1,page))
 all.forEach(b=>b.hidden=true)
 matches.slice(page*size,(page+1)*size).forEach(b=>b.hidden=false)
 pages.replaceChildren()
 for(let i=0;i<n;i++)pages.add(new Option(String(i+1),String(i)))
 pages.value=String(page)
 get('pages').textContent='من '+n
 get('reading').querySelector('nav').hidden=!n
 get('noBooks').hidden=!!n
 get('totalBooks').textContent=matches.length===all.length?all.length+' كتابًا':matches.length+' من '+all.length
 get('resetBooks').hidden=!(q.value||topic.value||year.value)
 document.querySelectorAll('#reading [data-flip]').forEach(b=>b.disabled=(b.closest('dialog')?matches.length:n)<2)
}
function filter(){
 const terms=clean(q.value).split(/\s+/)
 matches=all.filter((b,i)=>(!topic.value||b.dataset.subject===topic.value)&&(!year.value||b.dataset.year.split(' ').includes(year.value))&&terms.every(t=>keys[i].includes(t)))
 page=0;render()
}
function openBook(index,step=1){
 current=index
 const b=matches[index],d=b.dataset
 if(page!==Math.floor(index/size)){page=Math.floor(index/size);render()}
 const cover=b.querySelector('.binding').cloneNode(true)
 const img=cover.querySelector('img')
 if(img)img.loading='eager'
 get('plate').replaceChildren(cover)
 get('genre').textContent=d.subject
 get('folioTitle').textContent=b.querySelector('strong').textContent
 get('writer').textContent=b.querySelector('.writer').textContent
 get('when').textContent=d.year==='undated'?'سنة القراءة غير مسجّلة':'سنة القراءة · '+d.year.replace(' ',' و')
 get('note').textContent=d.note
 get('position').textContent=(index+1)+' / '+matches.length
 const link=get('goodreads')
 link.hidden=!d.source
 if(d.source)link.href='https://www.goodreads.com/book/show/'+d.source
 if(!folio.open)folio.showModal()
 turn(folio.querySelector('.leaf'),step)
}
function flip(step){
 if(!matches.length)return
 if(folio.open)return openBook((current+step+matches.length)%matches.length,step)
 const n=Math.ceil(matches.length/size)
 page=(page+step+n)%n
 render();turn(stacks,step)
}
pages.onchange=()=>{let next=Number(pages.value),step=Math.sign(next-page);page=next;render();turn(stacks,step)}
q.oninput=topic.onchange=year.onchange=filter
get('resetBooks').onclick=()=>{q.value=year.value=topic.value='';filter();q.focus()}
all.forEach(b=>b.onclick=()=>openBook(matches.indexOf(b)))
get('shutBook').onclick=()=>folio.close()
folio.onclick=e=>{if(e.target===folio)folio.close()}
folio.onclose=()=>matches[current]?.focus({preventScroll:true})
document.querySelectorAll('#reading [data-flip]').forEach(b=>b.onclick=()=>flip(Number(b.dataset.flip)))
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select'))return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();flip(e.key==='ArrowLeft'?1:-1)}
})
for(const area of [stacks,folio]){
 let start
 area.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true})
 area.addEventListener('touchend',e=>{
 if(!start)return
 const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY
 start=null
 if(Math.abs(x)>Math.max(48,Math.abs(y)*1.4))flip(x>0?1:-1)
 },{passive:true})
}
addEventListener('resize',()=>{if(count()!==size){page=Math.floor((folio.open?current:page*size)/count());render()}})
filter()
const index=all.findIndex(b=>'#'+b.id===location.hash)
if(index>=0)openBook(index)
})()
