const gallery = (section,items)=>{
const row=document.createElement('div');row.className='shots'
for(const [src,title,cls=''] of items){
const f=document.createElement('figure')
f.innerHTML='<a class="'+cls+'" href="'+src+'"><img src="'+src+'" alt="'+title+'"></a><figcaption>'+title+'</figcaption>'
row.append(f)}
document.querySelector(section).append(row)}
gallery('#grid',[['568-mid.png','568 × 320 · Границы текста','textlimit'],['grid-retina.png','1440 × 900 · Боковые поля 5%','axis']])
gallery('#type',[['568-top.png','568 × 320 · Начало'],['568-end.png','568 × 320 · Конец поворота']])
gallery('#menu',[['1440-drawer.png','1440 × 900 · Меню слева'],['390-drawer.png','390 × 844 · Бургер']])
gallery('#form',[['states/files1440.png','Прикреплённые файлы'],['states/empty390.png','Ошибки полей']])
const view=document.createElement('dialog')
view.id='viewer';view.innerHTML='<div><span></span><button aria-label="Закрыть">×</button></div><article><img alt=""></article>'
document.body.append(view)
const picture=view.querySelector('img'),stage=view.querySelector('article')
for(const a of document.querySelectorAll('.shots a'))a.onclick=e=>{
e.preventDefault();picture.src=a.href;picture.alt=a.firstChild.alt;view.querySelector('span').textContent=picture.alt;view.classList.remove('zoom');view.showModal();stage.scrollTo(0,0)}
view.querySelector('button').onclick=()=>view.close()
picture.onclick=e=>{const box=picture.getBoundingClientRect(),s=Math.min(box.width/picture.naturalWidth,box.height/picture.naturalHeight),x=(e.clientX-box.left-box.width/2)/s+picture.naturalWidth/2,y=(e.clientY-box.top-box.height/2)/s+picture.naturalHeight/2;if(view.classList.toggle('zoom'))stage.scrollTo(x-stage.clientWidth/2,y-stage.clientHeight/2);else stage.scrollTo(0,0)}
