(()=>{
const d=document.querySelector('#request'),f=d.querySelector('form'),q=s=>d.querySelector(s),phone=f.elements.phone,file=q('[type=file]'),status=q('output')
for(const a of document.querySelectorAll('.book,.actions .btn')){
a.setAttribute('aria-haspopup','dialog')
a.onclick=e=>{e.preventDefault();if(panel.open)toggleMenu(false);d.showModal();d.scrollTop=0;d.offsetWidth;d.classList.add('visible')}
}
function dismiss(){d.classList.remove('visible');Promise.allSettled(d.getAnimations().map(a=>a.finished)).then(()=>{if(!d.classList.contains('visible'))d.close()})}
q('.close').onclick=dismiss
d.oncancel=e=>{e.preventDefault();dismiss()}
d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)dismiss()}
phone.oninput=()=>{let s=phone.value.replace(/\D/g,'').replace(/^[78]/,'').slice(0,10);phone.value=s?'+7 ('+s.slice(0,3)+(s.length>3?') '+s.slice(3,6):'')+(s.length>6?'-'+s.slice(6,8):'')+(s.length>8?'-'+s.slice(8):''):''}
const patient=f.elements.patient,consent=f.elements.consent,send=q('.send'),select=q('select'),question=q('textarea'),attach=q('.attach')
const mode=new URLSearchParams(location.search).get('form')
const make=(tag,cls,txt='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el}
const fields=[[patient,'Ваше имя'],[phone,'Телефон'],[select,'Интересующая операция'],[question,'Что вы хотели бы обсудить?']]
for(const [el,caption] of fields){
const wrap=make('label','field'),label=make('span','caption',caption)
el.before(wrap);wrap.append(el,label)
if(el!==phone)el.removeAttribute('placeholder')
el.onchange=()=>sync()
}
function sync(){for(const [el] of fields)el.parentElement.classList.toggle('filled',!!el.value)}
const files=make('div','files');attach.after(files)
let items=[],timer
let currentFile=0
function renderFiles(){
currentFile=Math.max(0,Math.min(currentFile,items.length-1))
const pages=items.length>2||(items.length>1&&innerHeight<830)
files.replaceChildren()
items.forEach((item,i)=>{
if(pages&&i!==currentFile)return
const row=make('div','file'),remove=make('button','','×')
remove.type='button';remove.setAttribute('aria-label','Удалить '+item.name)
remove.onclick=()=>{items.splice(i,1);renderFiles();attach.focus()}
row.append(make('span','',item.name),make('small','',item.size>=1048576?(item.size/1048576).toFixed(1).replace('.',',')+' МБ':Math.ceil(item.size/1024)+' КБ'),remove)
row.title=item.name
if(pages){
const step=make('button','step','›');step.type='button';step.setAttribute('aria-label','Следующий файл')
step.onclick=()=>{currentFile=(currentFile+1)%items.length;renderFiles()}
row.prepend(make('small','',(i+1)+'/'+items.length));row.append(step)
}
files.append(row)})
attach.querySelector('span').textContent=items.length?'Добавить ещё':'Прикрепить файлы'
}
window.addEventListener('resize',renderFiles)
attach.onclick=()=>file.click()
file.onchange=()=>{items.push(...file.files);currentFile=items.length-1;file.value='';renderFiles()}
const errors=new Map()
for(const el of [patient,phone,consent]){const msg=make('span','warn');msg.id='error-'+el.name;msg.setAttribute('role','alert');if(el===consent)q('.agree').after(msg);else el.after(msg);el.setAttribute('aria-describedby',msg.id);errors.set(el,msg)}
function invalid(el,txt){errors.get(el).textContent=txt;el.setAttribute('aria-invalid',String(!!txt))}
function clearMessages(){for(const el of errors.keys())invalid(el,'')}
f.addEventListener('click',clearMessages)
f.addEventListener('keydown',e=>{if(e.key==='Tab')clearMessages()})
d.addEventListener('close',clearMessages)
function validate(){
invalid(patient,patient.value.trim()?'':'Введите имя')
invalid(phone,!phone.value?'Введите телефон':phone.value.replace(/\D/g,'').length===11?'':'Введите номер полностью')
invalid(consent,consent.checked?'':'Нужно согласие на обработку данных')
return !q('[aria-invalid=true]')
}
f.oninput=e=>{if(errors.has(e.target))invalid(e.target,'');sync();status.textContent=''}
function busy(flag){send.disabled=flag;send.textContent=flag?'Отправляем заявку…':'Отправить заявку';for(const el of f.querySelectorAll('input,textarea,select,.attach,.file button'))el.disabled=flag}
function result(ok){
busy(false);q('.result')?.remove()
const view=make('div','result'),btn=make('button','send',ok?'Закрыть':'Повторить отправку')
view.setAttribute('role','status');btn.type='button'
view.append(make('h2','',ok?'Заявка отправлена':'Не удалось отправить заявку'),make('p','',ok?'Дождитесь подтверждения даты и времени консультации. Обращения обрабатываются ежедневно с 09:00 до 21:00.':'Данные и файлы остались в форме. Попробуйте отправить заявку ещё раз.'),btn)
btn.onclick=()=>{if(ok)dismiss();else{view.remove();submitDemo(true)}}
if(!ok){const back=make('button','attach','Вернуться к форме');back.type='button';back.onclick=()=>{view.remove();patient.focus()};view.append(back)}
f.append(view);d.scrollTop=0
}
function submitDemo(ok){busy(true);clearTimeout(timer);timer=setTimeout(()=>result(ok),1500)}
f.onsubmit=e=>{e.preventDefault();if(!validate()){q('[aria-invalid=true]').focus();return}if(!mode){status.textContent="Это демонстрационная форма. Заявка и файлы не отправлены.";return}submitDemo(mode!=='error')}
d.onclose=()=>{clearTimeout(timer);busy(false);if(q('.result')&&!q('.result .attach')){f.reset();items=[];renderFiles();sync()}q('.result')?.remove()}
if(mode){
d.showModal();d.classList.add('visible')
if(!['start','focus','empty'].includes(mode)){
patient.value=mode==='name'?'':'Анна'
phone.value=mode==='phone'?'':mode==='short'?'+7 (900) 123':'+7 (000) 000-00-00'
consent.checked=mode!=='consent';select.selectedIndex=1
}
if(['file','files','sending','error','success'].includes(mode)){
items=[{name:'Фото.jpg',size:1468006}];if(mode==='files')items.push({name:'Заключение.pdf',size:247123});renderFiles()
}
sync()
if(['name','phone','short','empty','consent'].includes(mode))validate()
if(mode==='focus')patient.focus()
if(mode==='sending')busy(true)
if(['error','success'].includes(mode))result(mode==='success')
}
})()
