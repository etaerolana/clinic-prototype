(() => {
 'use strict';
 const skip='script,style,noscript,svg,textarea,pre,code,option,[contenteditable=true],.faq-index,.step-number';
 const block='h1,h2,h3,h4,h5,h6,p,li,dt,dd,summary,button,label,figcaption,td,th,caption';
 const prefix=/(?<![\p{L}\p{N}])(а|в|во|и|к|ко|о|об|обо|с|со|у|без|для|до|за|из|изо|на|над|не|ни|но|от|по|под|при|про|да|или|либо|как|что|чем|если|между|перед|через|после)([ \t]+)(?=[\p{L}\p{N}«„“"'(])/giu;
 function bind(root=document.body){
  if(!root)return;
  const groups=new Map(),walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){
   if(!node.parentElement||node.parentElement.closest(skip))continue;
   node.textContent=node.textContent.replace(/(\d)([ \t]+)(?=(?:px|мс|мм|см|км|мин|руб\.?|₽|%)(?![\p{L}]))/gu,'$1\u00a0');
   if(node.textContent.includes('Санкт-Петербург'))node.textContent=node.textContent.replaceAll('Санкт-Петербург','Санкт‑Петербург');
   const container=node.parentElement.closest(block)||node.parentElement.closest('a,small,span')||node.parentElement;
   if(!groups.has(container))groups.set(container,[]);groups.get(container).push(node);
  }
  for(const nodes of groups.values()){
   // An explicit line break starts a new typographic group.
   const runs=[];let run=[];
   for(const node of nodes){
    if(run.length){const previous=run[run.length-1],range=document.createRange();range.setStart(previous,previous.textContent.length);range.setEnd(node,0);if(range.cloneContents().querySelector('br')){runs.push(run);run=[]}}
    run.push(node);
   }
   if(run.length)runs.push(run);
   for(const run of runs){
    let text='';const segments=run.map(node=>{const start=text.length;text+=node.textContent;return{node,start,end:text.length}});
    const edits=[];prefix.lastIndex=0;let match;
    while((match=prefix.exec(text)))edits.push({start:match.index+match[1].length,end:match.index+match[0].length});
    for(const segment of segments){
     let value=segment.node.textContent;
     for(const edit of edits.slice().reverse()){
      const start=Math.max(edit.start,segment.start),end=Math.min(edit.end,segment.end);if(start>=end)continue;
      value=value.slice(0,start-segment.start)+(edit.start>=segment.start?'\u00a0':'')+value.slice(end-segment.start);
     }
     if(value!==segment.node.textContent)segment.node.textContent=value;
    }
   }
  }
 }
 window.ClinicTypography={bind};bind();
 const observer=new MutationObserver(()=>{observer.disconnect();bind();observer.observe(document.body,{childList:true,subtree:true})});
 observer.observe(document.body,{childList:true,subtree:true});
})();
