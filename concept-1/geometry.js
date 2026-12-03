const patterns=[["M180 0V810 M360 0V810 M540 0V810 M720 0V810 M900 0V810 M1080 0V810 M1260 0V810 M0 63H1440 M0 162H1440 M0 270H1440 M0 540H1440 M0 648H1440 M0 774H1440", "M0 0L360 810 M0 0L720 810 M0 0L1440 810 M360 0L0 810 M360 0L720 810 M720 0L0 810 M720 0L360 810 M720 0L1080 810 M720 0L1440 810 M1080 0L720 810 M1080 0L1440 810 M1440 0L0 810 M1440 0L720 810 M1440 0L1080 810"], ["M0 135H1440M0 675H1440M240 0V810M1200 0V810M720 0V135M720 675V810", "M0 0L480 405 0 810M0 135L320 405 0 675M0 270L160 405 0 540M1440 0L960 405 1440 810M1440 135L1120 405 1440 675M1440 270L1280 405 1440 540M240 0L720 135 1200 0M240 810L720 675 1200 810"], ["M0 405H1440M720 0V810M360 0V810M1080 0V810", "M720 0L1440 405 720 810 0 405Z M720 108L1248 405 720 702 192 405Z M720 216L1056 405 720 594 384 405Z M0 0L360 202.5 0 405M1440 0L1080 202.5 1440 405M0 405L360 607.5 0 810M1440 405L1080 607.5 1440 810"], ["M0 162H1440M0 648H1440M288 0V810M1152 0V810", "M0 405L288 0M0 405L576 0M0 405L864 0M0 405L288 810M0 405L576 810M0 405L864 810M1440 405L1152 0M1440 405L864 0M1440 405L576 0M1440 405L1152 810M1440 405L864 810M1440 405L576 810"]];const applyPattern=(svg,i)=>svg.querySelectorAll("path").forEach((p,k)=>p.setAttribute("d",patterns[i][k]));patterns[1]=['M0 202.5H1440 M0 405H1440 M0 607.5H1440 M360 0V405 M1080 0V405','M720 810L0 0 M720 810L360 0 M720 810L1080 0 M720 810L1440 0 M720 810L0 405 M720 810L1440 405 M720 810L0 607.5 M720 810L1440 607.5']
patterns[2]=['M0 270H1440 M0 540H1440 M240 0V540 M1200 0V540','M720 810L0 0 M720 810L1440 0 M720 810L0 270 M720 810L1440 270 M720 810L0 540 M720 810L1440 540 M0 270L240 0 M0 540L480 0 M1440 270L1200 0 M1440 540L960 0']
patterns[3]=['M0 162H1440M0 486H1440M288 0V486M1152 0V486','M720 810L0 162 M720 810L1440 162 M720 810L0 486 M720 810L1440 486 M720 810L288 0 M720 810L1152 0 M0 486L720 0 1440 486 M0 162L720 0 1440 162']
patterns[1][0]=patterns[1][0].replaceAll('V405','V810').replace('M720 0V135M720 675V810','M720 0V810')
patterns[2][0]=patterns[2][0].replaceAll('V540','V810')
patterns[3][0]=patterns[3][0].replaceAll('V486','V810')
patterns[4]=['M0 180H1440 M0 630H1440 M180 0V810 M1260 0V810','M720 810L0 0 M720 810L1440 0 M720 810L0 450 M720 810L1440 450 M0 810L360 0 M1440 810L1080 0 M0 405L180 0 M1440 405L1260 0']
patterns[5]=['M0 270H1440 M0 675H1440','M720 810L0 540 M720 810L1440 540 M720 810L0 270 M720 810L1440 270 M0 0L360 810 M1440 0L1080 810 M0 540L720 0 M1440 540L720 0 M0 270L360 0 M1440 270L1080 0']
patterns[6]=['M240 0V810 M480 0V810 M960 0V810 M1200 0V810','M720 810L0 0 M720 810L1440 0 M720 810L0 540 M720 810L1440 540 M0 0L1440 540 M1440 0L0 540 M0 270L1440 810 M1440 270L0 810']
// Пересечение на 96% высоты. Продлеваем лучи через узел до нижней границы.
for(let i=1;i<patterns.length;i++){
 patterns[i][1]=patterns[i][1].replace(/M720 810L(\d+) (\d+)/g,(_,x,y)=>{
 const end=720+(720-x)*32.4/(777.6-y)
 return 'M'+end.toFixed(3)+' 810L'+x+' '+y
 })
}
function anchoredLines(){
 const hero=document.querySelector('main'),svg=hero.querySelector(':scope > svg'),photo=hero.querySelector('.photo'),btn=hero.querySelector('.light')
 function center(el){let y=el.offsetHeight/2;while(el&&el!==hero){y+=el.offsetTop;el=el.offsetParent}return y}
 function draw(){
 const h=hero.clientHeight,w=hero.clientWidth,x=w/2,a=center(photo),b=center(btn)
 const edge=parseFloat(getComputedStyle(document.querySelector('#areas')).paddingLeft),pitch=(w-2*edge)/3,unit=(b-a)/2,m=unit/pitch
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 const xs=[-1.5,-.5,.5,1.5].map(n=>x+n*pitch)
 const levels=[a-unit,a,b,b+unit]
 const lines=[]
 for(const y of levels)for(const k of [-m,m]){
 const start=Math.max(0,x+Math.min(-y/k,(h-y)/k)),end=Math.min(w,x+Math.max(-y/k,(h-y)/k))
 if(end>start)lines.push('M'+start+' '+(y+(start-x)*k)+'L'+end+' '+(y+(end-x)*k))
 }
 svg.children[0].setAttribute('d',xs.map(u=>'M'+u+' 0V'+h).join(' '))
 svg.children[1].setAttribute('d',lines.join(' '))
 if(location.search.includes('axes')){
 let marks=''
 for(const u of xs)for(const y of levels)for(const z of levels)if(z>y&&Math.abs(z-y-2*Math.abs(u-x)*m)<.1&&(y+z)/2<h)marks+='<circle cx="'+u+'" cy="'+(y+z)/2+'" r="5" fill="white"/>'
 let g=svg.querySelector('g');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');svg.append(g)}g.innerHTML=marks
 }
 if(w>1100){
 const intro=document.querySelector('.intro'),left=intro.querySelector('svg'),bend=document.querySelector('.bend'),H=intro.offsetHeight,W=intro.offsetWidth,d=H*m/2
 left.setAttribute('viewBox','0 0 '+W+' '+H)
 left.firstElementChild.setAttribute('d',`M0 0L${d} ${H/2} 0 ${H} M${W} 0L${W-d} ${H/2} ${W} ${H} M0 ${H/2}H${d} M${W-d} ${H/2}H${W}`)
 bend.style.width=(d+2)+'px';bend.style.left='calc(50% - '+(d/2+1)+'px)'
 bend.setAttribute('viewBox','0 0 '+(d+2)+' '+H)
 bend.firstElementChild.setAttribute('d',`M${d+1} 0L1 ${H/2} ${d+1} ${H}`)
 }
 svg.dataset.angle=Math.atan(m)*180/Math.PI;svg.dataset.axes=xs
 }
 const ro=new ResizeObserver(draw);[hero,photo,btn,hero.querySelector('section')].forEach(el=>ro.observe(el));draw();document.fonts.ready.then(draw)
}
