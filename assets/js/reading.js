(()=>{
const $=id=>document.getElementById(id), D=$('display'), modal=$('detail');
const catalogue=[...D.children].map(row=>({
  id:row.dataset.id,subject:row.dataset.subject,title:row.querySelector('strong').textContent,
  author:row.querySelector('span').textContent,note:row.dataset.note
}));
const el=(tag,cls='',value='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=value;return n};
const auto=(tag,cls,value)=>{let n=el(tag,cls,value);n.dir='auto';return n};
const serial=b=>String(catalogue.indexOf(b)+1).padStart(3,'0');
const norm=s=>s.toLowerCase().replace(/[ً-ٟـ]/g,'').replace(/[إأآ]/g,'ا');
let results=[],active,sequence;
function info(b){
  const n=el('span','number',serial(b)),title=auto('strong','title',b.title),author=auto('span','author',b.author),sub=el('span','sub',b.subject);
  return [n,title,author,sub];
}
function drawPage(){
  $('page').replaceChildren(...info(active));
  $('page').querySelector('.title').id='pageTitle';
  if(active.note)$('page').append(auto('p','',active.note));
  modal.scrollTop=0;
  {
    const seal=el('div','seal');
    seal.setAttribute('aria-hidden','true');
    const order=catalogue.indexOf(active);
    for(let i=0;i<36;i++){
      const line=el('i');
      line.style.transform='rotate('+(i*10)+'deg) translateY('+(-12-7*Math.sin(i*Math.PI*(2+order%7)/18))+ 'px)';
      seal.append(line);
    }
    $('page').prepend(seal);
  }
  $('prev').disabled=$('next').disabled=sequence.length<2;
  $('page').setAttribute('aria-live','polite');
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('page').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280});
}
function inspect(b,list=results){
  sequence=list;active=b;drawPage();modal.showModal();modal.scrollTop=0;
}
function turn(delta){
  active=sequence[(sequence.indexOf(active)+delta+sequence.length)%sequence.length];drawPage();
}
$('dismiss').onclick=()=>modal.close();
$('next').onclick=()=>turn(1);
$('prev').onclick=()=>turn(-1);
modal.onclick=e=>{if(e.target===modal && (e.clientX<modal.getBoundingClientRect().left || e.clientX>modal.getBoundingClientRect().right||e.clientY<modal.getBoundingClientRect().top||e.clientY>modal.getBoundingClientRect().bottom))modal.close()};
function entry(b,list=results){
 const btn=el('button','entry');
 btn.append(...info(b));btn.onclick=()=>inspect(b,list);
 btn.setAttribute('aria-label',b.title+' — '+b.author);
 return btn;
}
function listEntries(host,list){
 list.forEach((b,i)=>{
  let btn=entry(b,list);
  btn.style.setProperty('--size',[4,2.1,3.3,2.5,4.5,2.6,3.6][i%7]);
  host.append(btn);
 });
}
document.addEventListener('keydown',e=>{
  if(modal.open && ['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    turn(e.key==='ArrowLeft'?1:-1);
  }
});
function instrument(map,panel,hub,names,groups){
 const dial=el('div','dial');
 dial.setAttribute('aria-hidden','true');
 const marks=new Map();
 catalogue.forEach((b,i)=>{
   const mark=el('i','tick');
   mark.style.transform='rotate('+(360*i/catalogue.length)+'deg)';
   mark.classList.toggle('outside',!results.includes(b));
   marks.set(b,mark);dial.append(mark);
 });
 map.prepend(dial);
 const caption=el('div','byline');
 map.append(caption);
 const nodes=[...map.querySelectorAll('.node')];
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let prior, chosen;
 function light(key,b){
   nodes.forEach(node=>{
     const on=node.dataset.key===key;
     node.classList.toggle('lit',on);
     node.previousElementSibling.classList.toggle('lit',on);
   });
   if(prior)marks.get(prior).classList.remove('here');
   if(b)marks.get(b).classList.add('here');
   prior=b;
   if(chosen!==key){
     marks.forEach((m,item)=>m.classList.toggle('dim',!!key&&item.subject!==key));
     chosen=key;
   }
   hub.firstChild.textContent=b?serial(b):key?groups.get(key).length:results.length;
   hub.lastChild.textContent=b?'رقم الكتاب':key?'عرض الكل':'الكل';
   caption.replaceChildren(b?auto('span','',b.author):el('span','',key||''));
 }
 function reset(){light($('topic').value);panel.classList.remove('tracing')}
 function connect(target,on,off){
   if(matchMedia('(hover:hover)').matches){target.onmouseenter=on;target.onmouseleave=off;}
   target.onfocus=on;target.onblur=off;
 }
 nodes.forEach(node=>{
   connect(node,()=>{
     const key=node.dataset.key;light(key);
     if(!$('topic').value){
       panel.classList.add('tracing');
       panel.querySelectorAll('.entry').forEach(btn=>btn.classList.toggle('match',btn.dataset.key===key));
     }
   },reset);
 });
 return items=>{
   reset();
   const buttons=panel.querySelectorAll('.entry');
   buttons.forEach((btn,i)=>{
     const book=items[i];
     btn.dataset.key=book.subject;
     connect(btn,()=>light(book.subject,book),reset);
     if(!reduced.matches&&i<16)btn.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:400,delay:i*28,fill:'backwards',easing:'ease-out'});
   });
 };
}
function atlas(){
 const groups=new Map();
 results.forEach(b=>{if(!groups.has(b.subject))groups.set(b.subject,[]);groups.get(b.subject).push(b)});
 const map=el('div','map'), panel=el('div','poster'), hub=el('button','hub');
 map.append(hub);
 const index=el('div','wall');
 const names=[...groups.keys()].sort((a,b)=>groups.get(b).length-groups.get(a).length);
 function select(key){
   const items=groups.get(key)||results;
   $('topic').value=key;
   $('total').textContent=items.length;
   hub.replaceChildren(el('span','',results.length),el('small','','الكل'));
   map.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.key===key)));
   panel.replaceChildren(el('h2','',key||'كل الموضوعات'),index);
   index.replaceChildren();
   listEntries(index,items);
   tune(items);
 }
 function explore(key){
   select(key);
   if(matchMedia('(max-width:900px)').matches&&key)panel.scrollIntoView({block:'start'});
   else if(D.getBoundingClientRect().top<0)D.scrollIntoView({block:'start'});
 }
 hub.setAttribute('aria-label','عرض كل الكتب');
 hub.dataset.key='';
 hub.onclick=()=>explore('');
 names.forEach((name,i)=>{
   const ray=el('i','ray'),node=el('button','node',name);
     const slot=Math.floor(i*12/names.length);
     const [x,y]=[[ -38,-34],[-13,-43],[13,-43],[38,-34],[38,-11],[38,11],[38,34],[13,43],[-13,43],[-38,34],[-38,11],[-38,-11]][slot];
     node.style.left=(50+x)+'%';node.style.top=(50+y)+'%';
     ray.style.width=Math.hypot(x,y)+'%';ray.style.transform='rotate('+Math.atan2(y,x)+'rad)';

   node.dataset.key=name;
   node.onclick=()=>explore($('topic').value===name?'':name);
   map.append(ray,node);
 });
 D.append(map,panel);
 const tune=instrument(map,panel,hub,names,groups);
 select(groups.has($('topic').value)?$('topic').value:'');
}
function render(){
 const query=norm($('findBook').value.trim());
 results=catalogue.filter(b=>norm(b.title+' '+b.author).includes(query));
 $('total').textContent=results.length;
 D.replaceChildren();
 D.className='constellation orrery';
 if(!results.length){D.className='empty';D.textContent='لا نتائج لهذا البحث.';return}
 atlas();
}
$('findBook').oninput=$('topic').onchange=render;
render();
function linkedBook(){
 const link=catalogue.find(b=>'#book-'+b.id===location.hash);
 if(link&&!modal.open)inspect(link,catalogue);
}
window.addEventListener('hashchange',linkedBook);
modal.onclose=()=>{
 if(location.hash.startsWith('#book-')&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search);
};
linkedBook();
})();
