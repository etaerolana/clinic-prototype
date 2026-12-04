(() => {
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function prepare(root=document){
 root.querySelectorAll('form.callback').forEach(form=>{form.querySelector('button[type=submit]').disabled=false;form.dataset.prepared='true';form.querySelectorAll('[data-error]').forEach((el,i)=>{const field=el.dataset.error==='topic'?form.elements.comment:form.elements[el.dataset.error];if(field){if(!el.id)el.id=(form.elements.patientName.id||'form')+'-error-'+i;field.setAttribute('aria-describedby',el.id)}})});
 root.querySelectorAll('.work-gallery').forEach(gallery=>{const heading=gallery.closest('section')?.querySelector('.section-heading');const nav=gallery.querySelector('.gallery-navigation');if(heading&&nav){heading.classList.add('gallery-heading');heading.append(nav)}});
 root.querySelectorAll('.faq-card:not([data-ready])').forEach(card=>{
  card.dataset.ready='true';const summary=card.querySelector('summary');let animation=null,target=card.open;
  const toggle=open=>{const from=card.getBoundingClientRect().height;animation?.cancel();target=open;card.open=true;card.style.height='auto';const end=open?card.getBoundingClientRect().height:summary.getBoundingClientRect().height;if(reduced.matches){card.open=open;return}card.style.overflow='clip';animation=card.animate([{height:from+'px'},{height:end+'px'}],{duration:320,easing:'cubic-bezier(.22,.7,.25,1)'});animation.onfinish=()=>{card.open=open;card.style.height='';card.style.overflow='';animation=null};};
  summary.addEventListener('click',event=>{event.preventDefault();toggle(!target)});card.addEventListener('click',event=>{if(event.target.closest('summary,a,button,input,textarea,select'))return;toggle(false)});
 });
 window.ClinicTypography?.bind(root===document?document.body:root);
}
window.ClinicUI={prepare};prepare();
const header=document.querySelector('header'),menu=document.getElementById('mainNav'),menuButton=document.querySelector('.menu-toggle');
const motionEase='cubic-bezier(.22,1,.36,1)';
document.querySelectorAll('.reviews-carousel').forEach(carousel=>{
 const track=carousel.querySelector('.reviews-track'),cards=[...track.children],controls=carousel.querySelector('.reviews-navigation'),previous=controls.querySelector('[data-review-step="-1"]'),next=controls.querySelector('[data-review-step="1"]'),status=carousel.querySelector('.reviews-status');
 controls.hidden=false;
 const update=()=>{const max=track.scrollWidth-track.clientWidth;previous.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft>=max-2;const step=cards[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap);const first=Math.round(track.scrollLeft/step)+1,visible=Math.max(1,Math.round(track.clientWidth/step));status.textContent='Отзывы '+first+'–'+Math.min(cards.length,first+visible-1)+' из '+cards.length};
 const move=direction=>{const gap=parseFloat(getComputedStyle(track).columnGap),step=cards[0].getBoundingClientRect().width+gap,pages=Math.max(1,Math.round(track.clientWidth/step)),start=Math.round(track.scrollLeft/step);track.scrollTo({left:Math.max(0,Math.min(cards.length-pages,start+direction))*step,behavior:reduced.matches?'instant':'smooth'})};
 controls.addEventListener('click',event=>{const button=event.target.closest('[data-review-step]');if(button)move(Number(button.dataset.reviewStep))});
 track.addEventListener('scroll',update,{passive:true});track.addEventListener('keydown',event=>{if(event.target!==track)return;if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1)}});
 new ResizeObserver(update).observe(track);update();
});
window.ClinicMotion={enter:(el,distance=4)=>{if(!reduced.matches)el.animate([{opacity:0,transform:'translateY('+distance+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:motionEase})}};
document.addEventListener('pointerdown',()=>document.documentElement.dataset.inputMethod='pointer',true);
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.dataset.inputMethod='keyboard'},true);
document.addEventListener('click',e=>{if(!e.target.closest('.search-clear'))return;const input=document.getElementById('catalogSearch');input.value='';filterCatalog('');saveCatalogState();input.focus({preventScroll:true})});
const catalogButton=document.querySelector('.services-toggle'),catalogPanel=document.getElementById('serviceCatalog'),catalogEntry=document.querySelector('.menu-service-entry');
const compactMenu=()=>innerWidth<1024;
let configuredCompact=null;
const categoryAnimations=new WeakMap();
const toggleCategory=(group,open,animate=true)=>{
 const link=group.querySelector('.menu-category'),list=group.querySelector('.menu-subservices');
 const from=list.hidden?0:list.getBoundingClientRect().height;categoryAnimations.get(list)?.cancel();link.setAttribute('aria-expanded',String(open));
 if(!animate||reduced.matches){list.hidden=!open;list.style.height='';list.style.overflow='';return}
 list.hidden=false;list.style.height='auto';const end=open?list.getBoundingClientRect().height:0;list.style.overflow='clip';
 const padding=getComputedStyle(list).paddingTop;const animation=list.animate([{height:from+'px',paddingTop:from===0?'0px':padding,opacity:open ? .25 : 1},{height:end+'px',paddingTop:open?padding:'0px',opacity:open?1:0}],{duration:280,easing:motionEase});categoryAnimations.set(list,animation);
 animation.onfinish=()=>{list.hidden=!open;list.style.height='';list.style.overflow='';categoryAnimations.delete(list)};
};
const collapseCategories=()=>catalogPanel?.querySelectorAll('.menu-service-group').forEach(g=>toggleCategory(g,false,false));
const configureCatalog=()=>{
 if(!catalogPanel)return;const compact=compactMenu();if(configuredCompact===compact)return;configuredCompact=compact;
 if(compact){catalogEntry.parentElement.prepend(menu.querySelector('.menu-pages'));catalogEntry.append(catalogPanel);catalogPanel.hidden=false;catalogPanel.querySelectorAll('.menu-service-group').forEach(g=>{const a=g.querySelector('.menu-category');a.setAttribute('role','button');a.setAttribute('aria-controls',g.querySelector('.menu-subservices').id);toggleCategory(g,false,false)})}
 else{catalogEntry.parentElement.append(menu.querySelector('.menu-pages'));menu.insertBefore(catalogPanel,menu.querySelector('.menu-extra'));catalogPanel.hidden=true;catalogPanel.querySelectorAll('.menu-service-group').forEach(g=>{const a=g.querySelector('.menu-category'),list=g.querySelector('.menu-subservices');categoryAnimations.get(list)?.cancel();list.hidden=false;list.style.height='';list.style.overflow='';a.removeAttribute('role');a.removeAttribute('aria-controls');a.removeAttribute('aria-expanded')})}
 catalogButton?.setAttribute('aria-expanded','false');
};
const setCatalog=open=>{if(!catalogButton||!catalogPanel)return;if(compactMenu()){catalogPanel.hidden=false;return}catalogButton.setAttribute('aria-expanded',String(open));catalogPanel.hidden=!open;if(open&&!reduced.matches)catalogPanel.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:motionEase})};
const closePageMenus=target=>{if(compactMenu())return;if(!target||!catalogPanel?.contains(target)&&!catalogButton?.contains(target))setCatalog(false)};
catalogButton?.addEventListener('click',()=>setCatalog(catalogButton.getAttribute('aria-expanded')!=='true'));
catalogPanel?.addEventListener('click',event=>{const a=event.target.closest('.menu-category');if(!compactMenu()||!a)return;event.preventDefault();event.stopPropagation();const group=a.closest('.menu-service-group'),open=a.getAttribute('aria-expanded')!=='true';catalogPanel.querySelectorAll('.menu-service-group').forEach(g=>{if(g!==group)toggleCategory(g,false,false)});toggleCategory(group,open)});
catalogPanel?.addEventListener('keydown',event=>{if(compactMenu()&&event.code==='Space'&&event.target.matches('.menu-category')){event.preventDefault();event.target.click()}});
document.addEventListener('click',event=>{if(compactMenu()||event.target.closest('.menu-toggle,.services-toggle'))return;if(catalogPanel?.contains(event.target))setCatalog(false);else closePageMenus(event.target)});
document.addEventListener('keydown',event=>{if(event.key!=='Escape'||compactMenu()||catalogButton?.getAttribute('aria-expanded')!=='true')return;setCatalog(false);if(catalogButton.checkVisibility())catalogButton.focus({preventScroll:true})});
configureCatalog();addEventListener('resize',configureCatalog);

if(menuButton){
 let savedInert=[];
 const isOpen=()=>menuButton.getAttribute('aria-expanded')==='true';
 const set=open=>{const before=isOpen(),focusInside=menu.contains(document.activeElement);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'\u0417\u0430\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e':'\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043c\u0435\u043d\u044e');header.classList.toggle('menu-open',open);
 if(open){setCatalog(false);if(!before){collapseCategories();if(!reduced.matches)menu.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:motionEase});savedInert=[...document.querySelectorAll('main,footer')].map(e=>[e,e.inert]);savedInert.forEach(([e])=>e.inert=true)}menu.style.maxHeight=menu.style.height='calc(100dvh - '+Math.ceil(header.getBoundingClientRect().height)+'px)'}else{menu.style.maxHeight=menu.style.height='';closePageMenus();if(before){savedInert.forEach(([e,value])=>e.inert=value);savedInert=[];if(focusInside)menuButton.focus({preventScroll:true})}}};
 menuButton.addEventListener('click',()=>set(!isOpen()));
 document.addEventListener('keydown',e=>{if(!isOpen())return;if(e.key==='Escape'){e.preventDefault();set(false);menuButton.focus({preventScroll:true})}else if(e.key==='Tab'){const controls=[...header.querySelectorAll('a[href],button:not([disabled]),summary')].filter(e=>e.checkVisibility());const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
 header.addEventListener('click',e=>{if(e.target.closest('[data-consultation]')&&isOpen())set(false)},true);
 menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 addEventListener('resize',()=>{if(isOpen())set(innerWidth<1024)});
}

if(header){const spacer=document.createElement('div');spacer.className='header-spacer';header.after(spacer);let frame=0;const update=()=>{frame=0;const fixed=scrollY>600;if(fixed&&!header.classList.contains('is-pinned')){spacer.style.height=header.getBoundingClientRect().height+'px';header.classList.add('is-pinned');requestAnimationFrame(()=>header.classList.add('is-shown'))}else if(!fixed&&header.classList.contains('is-pinned')){header.classList.remove('is-shown','is-pinned');spacer.style.height='0px'}};addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update)},{passive:true});update()}
document.addEventListener('input',event=>{if(event.target.matches('.comparison-range'))event.target.closest('.comparison-media').style.setProperty('--position',event.target.value+'%')});
document.addEventListener('change',event=>{if(event.target.matches('input[type=file]')){const ul=event.target.closest('.attachment-field').querySelector('.file-list');ul.replaceChildren(...[...event.target.files].map(file=>{const li=document.createElement('li');li.textContent=file.name;return li}))}});
function validate(form){let valid=true;form.querySelectorAll('[data-error]').forEach(e=>{e.hidden=true;e.textContent=''});form.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));const error=(name,text,field)=>{valid=false;const el=form.querySelector('[data-error="'+name+'"]');el.textContent=text;el.hidden=false;(field||form.elements[name]).setAttribute('aria-invalid','true')};if(form.elements.patientName.value.trim().length<2)error('patientName','Укажите имя.');if(!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(formatPhone(form.elements.phone.value)))error('phone','Введите номер телефона полностью.');if(!form.elements.operation.value&&!form.elements.comment.value.trim())error('topic','Выберите операцию или напишите свой вопрос.',form.elements.comment);if(!form.elements.consent.checked)error('consent','Подтвердите согласие на обработку данных.');return valid}
document.addEventListener('submit',event=>{const form=event.target.closest('form.callback');if(!form)return;event.preventDefault();if(!validate(form)){form.querySelector('[aria-invalid=true]')?.focus();return}form.classList.add('is-complete');form.querySelectorAll('.form-fields,.consent-label,button[type=submit]').forEach(e=>e.hidden=true);const message=form.querySelector('.form-message');message.innerHTML='<div class="form-result"><h3 tabindex="-1">\u0424\u043e\u0440\u043c\u0430 \u0437\u0430\u043f\u043e\u043b\u043d\u0435\u043d\u0430</h3><p>\u0412 \u043f\u0440\u043e\u0442\u043e\u0442\u0438\u043f\u0435 \u043e\u0442\u043f\u0440\u0430\u0432\u043a\u0430 \u043e\u0442\u043a\u043b\u044e\u0447\u0435\u043d\u0430. \u041a\u043e\u043d\u0442\u0430\u043a\u0442\u044b \u0438 \u0444\u0430\u0439\u043b\u044b \u043d\u0435 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u044b.</p><button class="button" type="button" data-form-reset>\u0417\u0430\u043f\u043e\u043b\u043d\u0438\u0442\u044c \u0441\u043d\u043e\u0432\u0430</button></div>';message.querySelector('h3').focus({preventScroll:true})});

document.addEventListener('click',event=>{if(!event.target.matches('[data-form-reset]'))return;const form=event.target.closest('form');form.reset();form.classList.remove('is-complete');form.querySelectorAll('.form-fields,.consent-label,button[type=submit]').forEach(e=>e.hidden=false);form.querySelector('button[type=submit]').disabled=false;form.querySelector('.form-message').replaceChildren();form.querySelector('.file-list').replaceChildren()});
function equalize(){document.querySelectorAll('.faq-list,.operation-list').forEach(group=>{const nodes=[...group.querySelectorAll(group.matches('.faq-list')?'summary':':scope>a')];nodes.forEach(e=>e.style.minHeight='');const max=Math.ceil(Math.max(0,...nodes.filter(e=>e.checkVisibility()).map(e=>e.getBoundingClientRect().height)));if(max)nodes.forEach(e=>e.style.minHeight=max+'px')})}document.fonts.ready.then(equalize);let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(equalize,100)});window.ClinicFormValidation=validate;
// Document links retain their URLs while switching inside the content area.
const documentsLayout=document.querySelector('.documents-layout');
if(documentsLayout){
 const embedded=documentsLayout.hasAttribute('data-embedded'),pane=documentsLayout.querySelector(':scope>div'),heading=document.querySelector('main h1'),crumb=document.querySelector('main .crumb'),nav=documentsLayout.querySelector('.document-nav');
 const appRoot=new URL(window.SEO_PAGE.root,location.href),items=new Map(documentSections.map(item=>[new URL('documents/'+item[0]+'/',appRoot).pathname,item]));
 const indexPath=new URL('documents/',appRoot).pathname;
 let selectedId=window.SEO_PAGE.arg||(embedded?documentSections[0][0]:null),compactDocs=innerWidth<1024;
 const accordionCard=(item)=>{
  const holder=document.createElement('div');holder.innerHTML=documentCard(...item);const card=holder.firstElementChild,h2=card.querySelector('h2'),content=document.createElement('div'),button=document.createElement('button'),label=document.createElement('span');
  content.className='document-content';content.id='document-content-'+item[0];content.setAttribute('role','region');content.setAttribute('aria-labelledby','document-label-'+item[0]);
  while(h2.nextSibling)content.append(h2.nextSibling);
  button.type='button';button.className='document-disclosure';button.dataset.documentToggle=item[0];button.id='document-label-'+item[0];button.setAttribute('aria-controls',content.id);button.setAttribute('aria-expanded',String(selectedId===item[0]));label.textContent=item[1];button.append(label);
  const icon=document.createElement('span');icon.className='document-toggle-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 20 20"><path d="M4 10h12M10 4v12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';button.append(icon);h2.replaceChildren(button);content.hidden=selectedId!==item[0];card.append(content);return card;
 };
 const updateDocumentSelection=url=>{nav.querySelectorAll('a').forEach(a=>{const current=selectedId&&items.get(new URL(a.href).pathname)?.[0]===selectedId;if(current)a.setAttribute('aria-current',embedded?'true':'page');else a.removeAttribute('aria-current')});if(!embedded&&url)document.querySelectorAll('footer a').forEach(a=>{if(a.classList.contains('button'))return;if(new URL(a.href).pathname===url.pathname)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})};
 const renderDocumentPane=()=>{
  documentsLayout.classList.toggle('is-accordion',compactDocs);
  if(compactDocs)pane.replaceChildren(...documentSections.map(accordionCard));
  else pane.innerHTML=selectedId?documentCard(...documentSections.find(x=>x[0]===selectedId)):documentSections.map(x=>documentCard(...x)).join('');
  updateDocumentSelection();window.ClinicTypography?.bind(pane);
 };
 const animateDocument=(content,open)=>{
  const from=content.hidden?0:content.getBoundingClientRect().height,padding=getComputedStyle(content).paddingBottom;content.getAnimations().forEach(a=>a.cancel());
  if(reduced.matches){content.hidden=!open;content.style.overflow='';return}
  content.hidden=false;const height=open?content.getBoundingClientRect().height:from;content.style.overflow='clip';
  const animation=content.animate([{height:open?'0px':height+'px',paddingBottom:open?'0px':padding,opacity:open ? .25 : 1},{height:open?height+'px':'0px',paddingBottom:open?getComputedStyle(content).paddingBottom:'0px',opacity:open?1:0}],{duration:280,easing:motionEase});
  animation.onfinish=()=>{content.hidden=!open;content.style.overflow=''};
 };
 const switchDocument=(url,push)=>{
  const item=items.get(url.pathname);if(!item&&url.pathname!==indexPath)return false;
  if(!embedded){const box=heading.closest('.page-heading');box.style.minHeight=box.getBoundingClientRect().height+'px'}
  const anchor=compactDocs&&item?pane.querySelector('.document-card#'+item[0]):documentsLayout;
  const before=(anchor||documentsLayout).getBoundingClientRect().top,pinned=header.classList.contains('is-pinned')?header.getBoundingClientRect().height+24:24,targetTop=before<0?pinned:before;
  if(push&&!embedded){document.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href');if(h&&!h.startsWith('#'))a.href=a.href});history.pushState({documentSection:item?.[0]||null},'',url.href)}
  if(!embedded){window.SEO_PAGE.root=appRoot.href;window.SEO_PAGE.arg=item?.[0];heading.textContent=item?item[1]:'Информация для пациентов';document.title=heading.textContent+' | Роман Журавлёв';document.querySelector('meta[name=description]').content=heading.textContent+'. Информация на личном сайте пластического хирурга Романа Журавлёва.';
   if(crumb){crumb.replaceChildren();const home=document.createElement('a');home.href=appRoot.href;home.textContent='Главная';crumb.append(home,' / ');if(item){const all=document.createElement('a');all.href=new URL('documents/',appRoot).href;all.textContent='Информация для пациентов';crumb.append(all,' / '+item[1])}else crumb.append('Информация для пациентов')}
  }
  selectedId=item?.[0]||null;renderDocumentPane();updateDocumentSelection(url);window.ClinicTypography?.bind(document.querySelector('main'));
  const after=compactDocs&&item?pane.querySelector('.document-card#'+item[0]):documentsLayout;
  window.scrollBy({top:(after||documentsLayout).getBoundingClientRect().top-targetTop,behavior:'instant'});
  if(compactDocs&&item){const card=pane.querySelector('.document-card#'+item[0]);animateDocument(card.querySelector('.document-content'),true);if(push)card.querySelector('button').focus({preventScroll:true})}
  else if(!reduced.matches)pane.animate([{opacity:.45},{opacity:1}],{duration:160,easing:motionEase});
  return true;
 };
 nav.addEventListener('click',event=>{const a=event.target.closest('a[href]');if(!a||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const u=new URL(a.href);if(u.origin!==location.origin||!items.has(u.pathname))return;event.preventDefault();switchDocument(u,true)});
 pane.addEventListener('click',event=>{const button=event.target.closest('[data-document-toggle]');if(!button)return;const id=button.dataset.documentToggle;if(button.getAttribute('aria-expanded')==='true'){selectedId=null;button.setAttribute('aria-expanded','false');animateDocument(pane.querySelector('#document-content-'+id),false);updateDocumentSelection();return}switchDocument(new URL('documents/'+id+'/',appRoot),true)});
 if(!embedded)addEventListener('popstate',()=>switchDocument(new URL(location.href),false));
 renderDocumentPane();addEventListener('resize',()=>{const compact=innerWidth<1024;if(compact===compactDocs)return;compactDocs=compact;renderDocumentPane()});
}

})();

if (header && window.visualViewport) {
  const viewport = window.visualViewport;
  let viewportFrame = 0;
  const syncVisibleHeader = () => {
    viewportFrame = 0;
    header.style.setProperty('--visible-header-top', Math.max(0, viewport.offsetTop) + 'px');
  };
  const updateVisibleHeader = () => {
    if (!viewportFrame) viewportFrame = requestAnimationFrame(syncVisibleHeader);
  };
  viewport.addEventListener('resize', updateVisibleHeader);
  viewport.addEventListener('scroll', updateVisibleHeader, { passive: true });
  window.addEventListener('scroll', updateVisibleHeader, { passive: true });
  syncVisibleHeader();
}

