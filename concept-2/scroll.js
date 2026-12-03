(()=>{
const face=document.querySelector('#face'),hero=document.querySelector('main'),story=document.querySelector('.story'),copy=hero.querySelector('.copy'),button=copy.querySelector('.btn'),meter=hero.querySelector('.meter'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const frames=new Map(),ready=new Set()
let w,h,range,shown=0,goal=0,playing=0,prev=0,last=0,direction=1,active=0,queue=[],id=0
function tick(){if(!id)id=requestAnimationFrame(paint)}
function load(){
 while(active<3&&queue.length){
  const n=queue.shift()
  if(frames.has(n))continue
  const im=new Image();frames.set(n,im);active++
  im.src='wide/'+n+'.webp?v=2'
  im.decode().then(()=>{if(frames.get(n)===im){ready.add(n);tick()}}).catch(()=>frames.delete(n)).finally(()=>{active--;load()})
 }
}
function schedule(n){
 for(const k of frames.keys())if(Math.abs(k-n)>6){frames.delete(k);ready.delete(k)}
 queue=[n]
 if(!reduce.matches)for(const d of [1,2,-1,3,4,-2,5]){const k=n+direction*d;if(k>=0&&k<=96)queue.push(k)}
 load()
}
function paint(time){
 id=0
 const dt=Math.min(40,time-last||16);last=time
 const pos=reduce.matches?0:Math.max(0,Math.min(1,scrollY/range))
 if(goal!==pos){direction=pos>goal?1:-1;goal=pos}
 playing+=(goal-playing)*(1-Math.exp(-dt/56))
 if(Math.abs(goal-playing)<.0004)playing=goal
 const n=Math.round(playing*96)
 if(n!==prev||!frames.size){prev=n;schedule(n)}
 let best=shown
 for(const k of ready)if(Math.abs(k-n)<Math.abs(best-n)&&((n>shown&&k<=n)||(n<shown&&k>=n)))best=k
 if(best!==shown){face.src=frames.get(best).src;shown=best}
 if(w<=h){
 const t=Math.min(1,playing*1.35),iw=h*1.79,start=Math.max(0,.515*iw-.80*w),end=.68*iw-.5*w
 face.style.setProperty('--offset',-(start+(end-start)*t*t*(3-2*t))+'px')
 copy.style.setProperty('--alpha',Math.max(0,1-playing*4))
 if(!document.querySelector('#menuBox').open)copy.inert=playing>=.25
 }else{face.style.setProperty('--crop',Math.max(1,Math.min(1.14,w/h/1.79*1.16)+.08*playing))}
 meter.style.setProperty('--progress',playing)
 document.body.classList.toggle('scrolled',scrollY>32)
 if(playing!==goal)tick()
}
function fit(){
 w=hero.clientWidth;h=hero.clientHeight;range=Math.max(1,story.offsetHeight-h)
 face.style.setProperty('--frame-w',h*1.79+'px')
 meter.style.setProperty('--copy-end',copy.offsetTop+copy.offsetHeight+'px')
 meter.style.setProperty('--button-x',button.getBoundingClientRect().left+'px')
 copy.inert=w<=h&&playing>=.25
 tick()
}
const observer=new ResizeObserver(fit);[story,hero,copy,button].forEach(el=>observer.observe(el))
addEventListener('scroll',tick,{passive:true});reduce.onchange=fit;fit()
})()
