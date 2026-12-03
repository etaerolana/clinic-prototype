const root=document.querySelector('#areas').shadowRoot, panels=[...root.querySelectorAll('section')]
let delay
function select(panel){clearTimeout(delay);for(const el of panels){el.classList.toggle('on',el===panel)}}
select(panels[0])
for(const el of panels){
el.addEventListener('pointerenter',e=>{if(!compact.matches&&e.pointerType==='mouse'&&innerWidth>1100){clearTimeout(delay);delay=setTimeout(()=>select(el),130)}})
el.onpointerleave=()=>clearTimeout(delay)
el.onfocusin=e=>{if(!compact.matches&&e.target.matches(':focus-visible')&&innerWidth>1100)select(el)}
}
const compact=matchMedia('(max-width:1100px), (hover:none)')
const group=root.querySelector('.groups')
function measure(){
if(compact.matches)return
const width=group.getBoundingClientRect().width,wide=(width-36)*2.15/5.15
const copy=group.cloneNode(true)
copy.classList.add('measure')
copy.setAttribute('inert','')
copy.style.width=width+'px'
copy.style.setProperty('--detail-width',(wide-2*parseFloat(getComputedStyle(panels[0].querySelector('.intro')).paddingLeft))+'px')
for(const el of copy.children){el.style.width=wide+'px';el.classList.add('on')}
group.after(copy)
group.style.setProperty('--detail-width',copy.style.getPropertyValue('--detail-width'))
const heights=[...copy.querySelectorAll('p,small')].map(n=>n.offsetHeight)
const max=Math.max(...[...copy.children].map(n=>n.offsetHeight))
copy.remove()
group.querySelectorAll('p,small').forEach((n,i)=>n.style.setProperty('--full',heights[i]+'px'))
group.style.setProperty('--stable',max+10+'px')
}
function adapt(){
clearTimeout(delay)
if(compact.matches)panels.forEach(el=>el.classList.remove("on"))
if(!compact.matches){select(panels[0]);measure()}
}
compact.onchange=adapt;adapt()
new ResizeObserver(measure).observe(group)
document.fonts.ready.then(measure)
for(const link of [...root.querySelectorAll('a'),...document.links])if(link.href.startsWith('https://etaerolana.github.io/clinic-prototype/')&&!link.matches('.book,.actions .btn')){link.target='_blank';link.rel='noopener'}
