(()=>{
const hero=document.querySelector('main'),story=document.querySelector('.story'),copy=hero.querySelector('.copy'),button=copy.querySelector('.btn'),meter=hero.querySelector('.meter'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),menu=document.querySelector('#menuBox'),areas=document.querySelector('#areas')
const poster=hero.querySelector('#face'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
canvas.setAttribute('aria-hidden','true')
canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none'
poster.after(canvas)
const frames=new Map(),ready=new Set()
let w,h,range,shown=0,goal=0,playing=0,last=0,direction=1,active=0,queue=[],id=0,dirty=true
function tick(){if(!id)id=requestAnimationFrame(paint)}
function load(){
 while(active<3&&queue.length){
  const n=queue.shift()
  if(frames.has(n))continue
  const im=new Image();frames.set(n,im);active++
  im.src=(w<=h?'mobile/':'wide/')+n+'.webp'
  im.decode().then(()=>{if(frames.get(n)===im){ready.add(n);tick()}}).catch(()=>{frames.delete(n)}).finally(()=>{active--;load()})
 }
}
function schedule(n){
 for(const k of frames.keys())if(Math.abs(k-n)>7){frames.delete(k);ready.delete(k)}
 queue=[n]
 if(!reduce.matches)for(const d of [1,2,3,-1,4,5,-2,6,7]){const k=n+direction*d;if(k>=0&&k<=96)queue.push(k)}
 load()
}
function render(n){
 const im=frames.get(n)
 if(!ready.has(n)||!im)return
 const t=n/96
 if(w<=h){
  const iw=h*1.79,start=Math.max(0,.515*iw-.80*w),end=.68*iw-.5*w
  const left=start+(end-start)*t*t*(3-2*t)
  ctx.drawImage(im,-left*canvas.width/w,0,iw*canvas.width/w,canvas.height)
  canvas.style.display='block';poster.style.visibility='hidden'
 }else{
  canvas.style.display='none';poster.style.visibility=''
  poster.src=im.src
  poster.style.setProperty('--crop',Math.max(1,Math.min(1.14,w/h/1.79*1.16)+.08*t))
 }
 shown=n;canvas.dataset.frame=n;dirty=false
}
function paint(time){
 id=0
 const dt=Math.min(32,time-last||16);last=time
 const pos=reduce.matches?0:Math.max(0,Math.min(1,scrollY/range))
 const second=areas.getBoundingClientRect().top<innerHeight-1
 document.body.classList.toggle('scrolled',second)
 document.body.classList.toggle('turning',!second&&scrollY>24&&!reduce.matches)
 if(goal!==pos){direction=pos>goal?1:-1;goal=pos}
 playing+=(goal-playing)*(1-Math.exp(-dt/75))
 if(Math.abs(goal-playing)<.0004)playing=goal
 const target=Math.round(playing*96),delta=target-shown
 const step=Math.sign(delta)*Math.min(Math.abs(delta),Math.abs(delta)>18?6:Math.abs(delta)>6?3:1)
 const next=reduce.matches||scrollY>=story.offsetHeight?Math.round(pos*96):shown+step
 if(next!==shown||dirty||!frames.size){
  direction=Math.sign(next-shown)||direction
  schedule(next)
  const available=[...ready].filter(k=>delta>0?k>shown&&k<=target:k<shown&&k>=target)
  const frame=ready.has(next)?next:available.sort((a,b)=>Math.abs(a-next)-Math.abs(b-next))[0]
  if(frame!==undefined){render(frame);if(frame!==target)tick()}
 }
 copy.style.setProperty('--alpha',w<=h?Math.max(0,1-playing*4):1)
 if(!menu.open)copy.inert=w<=h&&playing>=.25
 meter.style.setProperty('--progress',playing)
 if(playing!==goal)tick()
}
function fit(){
 const portrait=w<=h;w=hero.clientWidth;h=hero.clientHeight;if(portrait!==(w<=h)){frames.clear();ready.clear();}range=Math.max(1,story.offsetHeight-h)
 const scale=Math.min(devicePixelRatio,(w<=h?720:1080)/h)
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
 poster.style.setProperty('--frame-w',h*1.79+'px')
 poster.style.setProperty('--offset',-Math.max(0,.515*h*1.79-.80*w)+'px')
 meter.style.setProperty('--copy-end',copy.offsetTop+copy.offsetHeight+'px')
 meter.style.setProperty('--button-x',button.getBoundingClientRect().left+'px')
 dirty=true;render(shown);tick()
}
const observer=new ResizeObserver(fit);[story,hero,copy,button].forEach(el=>observer.observe(el))
addEventListener('scroll',tick,{passive:true});reduce.onchange=fit;fit()
})()
