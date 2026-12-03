const screenImage=document.querySelector('img')
const mobile=matchMedia('(max-aspect-ratio: 1/1)')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const cache=new Map()
let desired=0,shown=-1,active=0,queue=[]
function load(){
 while(active<4 && queue.length){
  const index=queue.shift()
  if(cache.has(index))continue
  const frame=new Image()
  cache.set(index,frame)
  active++
  frame.src='wide/'+index+'.webp?v=2'
  frame.decode().then(()=>{
   if(cache.get(index)!==frame)return
   if(shown===-1 || Math.abs(index-desired)<Math.abs(shown-desired)){
    screenImage.src=frame.src
    shown=index
   }
  }).catch(()=>{if(cache.get(index)===frame)cache.delete(index)}).finally(()=>{active--;load()})
 }
}
let playing=false,raf
function update(progress){
 desired=typeof progress==='number'?Math.round(progress*96):reduced.matches?0:Math.round(96*Math.max(0,Math.min(1,scrollY/Math.max(1,document.querySelector('.story').offsetHeight-innerHeight))))
 for(const k of cache.keys())if(Math.abs(k-desired)>12)cache.delete(k)
 queue=[desired]
 if(!reduced.matches)for(let d=1;d<=10;d++){
  if(desired+d<=96)queue.push(desired+d)
  if(desired>=d)queue.push(desired-d)
 }
 const ready=cache.get(desired)
 if(shown!==desired && ready?.naturalWidth){screenImage.src=ready.src;shown=desired}
 load()
}
function reset(){cache.clear();shown=-1;update()}
mobile.onchange=reset
reduced.onchange=reset
function render(){update();document.documentElement.style.setProperty('--progress',desired/96)}
addEventListener('scroll',render,{passive:true});addEventListener('resize',render);render()
function fit(){document.documentElement.style.setProperty('--copy-end',document.querySelector('.copy').getBoundingClientRect().bottom-document.querySelector('main').getBoundingClientRect().top+'px')}
new ResizeObserver(fit).observe(document.querySelector('.copy'));addEventListener('resize',fit);fit()
function pan(){
let f=desired/96,t=Math.min(1,f*1.35),w=innerWidth/innerHeight/1.79;
let x=Math.max(0,(.515-.80*w)/(1-w)),y=(.68-.5*w)/(1-w)
document.documentElement.style.setProperty('--pan',100*(x+(y-x)*t*t*(3-2*t))+'%')
document.querySelector("main .copy").inert=mobile.matches&&f>=.25;document.body.classList.toggle("scrolled",scrollY>32);
document.documentElement.style.setProperty('--alpha',Math.max(0,1-f*4))
document.documentElement.style.setProperty('--ha',Math.max(0,1-f*3))
}
addEventListener('scroll',pan);addEventListener('resize',pan);pan()
function meterX(){document.documentElement.style.setProperty("--button-x",document.querySelector(".actions .btn").getBoundingClientRect().left+"px")}new ResizeObserver(meterX).observe(document.querySelector(".actions .btn"));addEventListener("resize",meterX);meterX()
