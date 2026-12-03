const $=s=>document.querySelector(s),bar=$('#bar'),drawer=$('#drawer'),catalog=$('#catalog'),toggle=$('#toggle'),burger=$('#burger'),mobile=matchMedia('(max-width:1200px)')
const cats=$('.categories')
for(const link of bar.querySelectorAll('nav a:not(:first-child)'))$('.pages').append(link.cloneNode(true))
const groups=[...catalog.children]
groups.forEach((group,i)=>{
 const b=document.createElement('button');b.textContent=group.firstElementChild.textContent;b.setAttribute('aria-expanded','false');cats.append(b)
 b.onclick=()=>{
 const open=b.getAttribute('aria-expanded')==='false'
 cats.querySelector('.operations')?.remove()
 const buttons=[...cats.querySelectorAll('button')]
 buttons.forEach(x=>x.setAttribute('aria-expanded',String(open&&x===b)))
 if(open){const list=group.lastElementChild.cloneNode(true);list.removeAttribute('id');list.className='operations';buttons[i|1].after(list)}
 }
})
function sync(){bar.classList.toggle('solid',scrollY>32||!drawer.hidden||!catalog.hidden)}
function panel(open=false){
 drawer.hidden=!(open&&mobile.matches);catalog.hidden=!(open&&!mobile.matches)
 burger.setAttribute('aria-expanded',String(!drawer.hidden));burger.setAttribute('aria-label',drawer.hidden?'Открыть меню':'Закрыть меню')
 toggle.setAttribute('aria-expanded',String(!catalog.hidden))
 document.body.classList.toggle('locked',!drawer.hidden)
 for(const el of document.querySelectorAll('main section,aside'))el.inert=!drawer.hidden
 sync()
}
toggle.onclick=()=>panel(catalog.hidden);burger.onclick=()=>panel(drawer.hidden)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(!catalog.hidden||!drawer.hidden)){panel();(mobile.matches?burger:toggle).focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('#drawer,#catalog,#burger,#toggle')||e.target.closest('a'))panel()})
document.addEventListener('focusin',e=>{if(!catalog.hidden&&!e.target.closest('#bar,#catalog'))panel()})
mobile.addEventListener('change',()=>panel());addEventListener('scroll',sync,{passive:true});sync()
