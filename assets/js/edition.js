(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement
const mode=$('#mode')
function theme(){
 const dark=root.dataset.mode==='night'
 mode.setAttribute('aria-pressed',dark)
 mode.title=dark?'المظهر النهاري':'المظهر الليلي'
}
theme()
mode.onclick=()=>{
 root.dataset.mode=root.dataset.mode==='night'?'day':'night'
 try{localStorage.mode=root.dataset.mode}catch{}
 theme()
}
const roll=$('#roll'),light=$('#light'),book=$('#book'),popup=light||book
let items=roll?[...roll.content.querySelectorAll('button')]:all('[data-category]'),visible=items,current=items[27],filter='الكل'
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').trim()
const query=$('input[type=search]')
function update(){
 const rows=$('#archive')?all('.title-list li'):items
 visible=rows.filter(el=>{
 el.hidden=!(filter==='الكل'||filter===el.dataset.category)||!clean(el.textContent).includes(clean(query?.value||''))
 return !el.hidden
 })
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',filter===b.dataset.filter))
 $('output').textContent=visible.length?visible.length+' / '+rows.length:'لا توجد نتائج'
}
if(query) query.oninput=update
all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;update()})
if($('output'))update()
function show(el){
 if(!el)return
 current=el
 const src=el.querySelector('img')
 if(book){
 book.querySelector('img').src=src.src
 $('#book h2').textContent=el.querySelector('strong').textContent
 $('#book p').textContent=el.querySelector('span').textContent
 $('#book small').textContent=el.dataset.category+' · '+el.dataset.year; document.querySelector('#reflection').textContent=el.dataset.note||''
 const related=items.filter(b=>b.dataset.category===el.dataset.category)
 $('.related').hidden=related.length<2
 $('.related').onclick=()=>show(related[(related.indexOf(el)+1)%related.length])
 }else{
 const img=light?$('#light img'):$('.home-photo img')
 img.src=el.dataset.src;img.alt=src.alt
 const n=items.indexOf(el)+1
 if(roll)$('.home-photo a').hash=n
 ;(light?$('#light span'):$('.paging span')).textContent=String(visible.indexOf(el)+1).padStart(2,'0')+' / '+visible.length
 }
 if(popup&&!popup.open)popup.showModal()
}
function move(step){show(visible[(visible.indexOf(current)+step+visible.length)%visible.length])}
all('[data-step]').forEach(b=>b.onclick=()=>move(Number(b.dataset.step)))
if(popup){
 items.forEach(b=>b.onclick=()=>show(b))
 $('.close').onclick=()=>popup.close()
 popup.onclick=e=>{if(e.target===popup)popup.close()}
 if(book&&location.hash)show(items.find(el=>el.id===location.hash.slice(1)))
 if(light){
 $('#random').onclick=()=>show(visible[Math.floor(Math.random()*visible.length)])
 const full=$('#full')
 full.hidden=!document.fullscreenEnabled
 full.onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else try{await root.requestFullscreen()}catch{full.hidden=true}
 }
 document.onfullscreenchange=()=>full.textContent=document.fullscreenElement?'خروج':'ملء الشاشة'
 light.onclose=()=>{if(document.fullscreenElement)document.exitFullscreen()}
 if(location.hash)show(items[Number(location.hash.slice(1))-1])
 }
}
document.addEventListener('keydown',e=>{
 if((roll||popup?.open)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
 e.preventDefault();move(e.key==='ArrowLeft'?1:-1)
 }
})
const stage=light||$('.home-photo')
if(stage){
 let start
 stage.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null
 stage.ontouchend=e=>{if(!start)return
 const end=e.changedTouches[0],dx=end.clientX-start.clientX
 if(Math.abs(dx)>Math.max(40,Math.abs(end.clientY-start.clientY)))move(dx>0?1:-1)}
}
if($('progress')){
 let size=1.15
 function resize(d){size=Math.max(.95,Math.min(1.8,size+d));$('.prose').style.fontSize=size+'rem';progress()}
 function progress(){$('progress').value=scrollY/Math.max(1,root.scrollHeight-innerHeight)}
 $('#smaller').onclick=()=>resize(-.1);$('#bigger').onclick=()=>resize(.1)
 addEventListener('scroll',progress);addEventListener('resize',progress);progress()
}
})()
