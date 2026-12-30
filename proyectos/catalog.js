import { projects } from '../projects.js?v=public34';
const params=new URLSearchParams(location.search);
const embedded=params.get('embed')==='1';
const personalMonitor=embedded&&params.get('view')==='personal';
if(personalMonitor)document.documentElement.classList.add('personal-monitor');
if(embedded)document.documentElement.classList.add('embedded-monitor');
if(embedded && window.parent!==window)document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();window.parent.postMessage({type:'sonia-monitor-escape'},location.origin)}
});
document.querySelector('.catalog-skip')?.addEventListener('click',event=>{
 event.preventDefault();const main=document.getElementById('catalog-main');main.focus({preventScroll:true});main.scrollIntoView({block:'start',behavior:'instant'});
});
const pendingPreviews=[];
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let revealObserver;
function preparePreview(image,src){
 if(!embedded){image.src=src;return}
 image.loading='lazy';
 pendingPreviews.push({image,src});
 if(!reduceMotion.matches&&'IntersectionObserver' in window){
   image.classList.add('preview-awaiting');
   const reveal=()=>{if(image.complete&&image.naturalWidth&&image.dataset.inView==='1')image.classList.add('preview-revealed')};
   image.addEventListener('load',reveal,{once:true});
   revealObserver??=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(!entry.isIntersecting)continue;
       entry.target.dataset.inView='1';
       if(entry.target.complete&&entry.target.naturalWidth)entry.target.classList.add('preview-revealed');
       revealObserver.unobserve(entry.target);
     }
   },{rootMargin:'0px 0px 10% 0px',threshold:.04});
   revealObserver.observe(image);
 }
}
const professional=projects.filter(p=>p.category==='desarrollo'&&p.title!=='Pokédex');
const personal=projects.filter(p=>p.category==='personal'||p.title==='Pokédex');
const displayed=embedded?(personalMonitor?personal:professional):projects;
if(embedded){
 document.querySelector('.intro h1').textContent=personalMonitor?'Mis proyectos personales':'Mis proyectos profesionales';
 document.querySelector('.intro div p:last-child').textContent=personalMonitor?'Aplicaciones personales, herramientas útiles y experiencias creativas. Cada proyecto tiene su propia identidad.':'Aplicaciones de gestión y proyectos técnicos con distintas tecnologías. Explora las demos con datos de prueba.';
 document.getElementById('featured-title').textContent=personalMonitor?'Mis aplicaciones y experiencias':'Interfaces de gestión';
 document.querySelector('.featured-heading p').textContent=personalMonitor?'Ideas hechas realidad con desarrollo frontend.':'React, Ant Design, Umi, Bootstrap y TypeScript.';
 document.getElementById('development').closest('section').hidden=true;
 document.getElementById('personal').closest('section').hidden=true;
 const more=document.createElement('nav');more.className='monitor-links';more.setAttribute('aria-label','Explorar los demás proyectos');
 for(const [text,href] of [[personalMonitor?'Ver proyectos profesionales':'Ver proyectos personales',personalMonitor?'../#projects':'../#personal'],['Explorar el salón','../sala/'],['Ver todos los proyectos','../proyectos/']]){
  const a=document.createElement('a');a.textContent=text;a.href=href;a.target='_top';more.append(a);
 }
 document.querySelector('.intro').after(more);
}
const node=(tag,text,className)=>Object.assign(document.createElement(tag),{textContent:text??'',className:className??''});
function external(text,href,label,className='action secondary'){
 const link=node('a',text,className);link.href=href;link.target='_blank';link.rel='noopener noreferrer';if(label)link.setAttribute('aria-label',label);return link;
}
function demoHref(route){
 const url=new URL('../'+route,location.href);
 if(embedded)url.searchParams.set('from',personalMonitor?'ordenador-personal':'ordenador');
 else if(route==='pocketshelf/'||route==='libros/'||route.startsWith('demo/'))url.searchParams.set('from','proyectos');
 return url.href;
}
function demoLink(link,route){link.href=demoHref(route);if(embedded)link.target='_top'}
function render(project){
 const article=node('article','',embedded||project.featured?'project featured-project':'project catalog-project');
 if(personal.includes(project))article.dataset.identity=project.title;
 if(project.codeOnly)article.classList.add('code-only');
 const title=node('h3',project.title);
 const summary=node('div','','summary');
 const tech=node('ul','','technologies');
 tech.setAttribute('aria-label','Tecnologías');
 project.tech.forEach(t=>tech.append(node('li',t)));
 summary.append(title,node('p',project.description),tech);
 const actions=node('div','','actions');
 if(project.demo){const link=node('a','Probar demo','action');demoLink(link,project.demo);link.setAttribute('aria-label','Probar demo de '+project.title);actions.append(link)}
 if(project.url){actions.append(external(project.codeOnly?'Ver en GitHub':'Ver código',project.url,'Ver código de '+project.title+' en GitHub'))}
 else if(project.source){const link=node('a','Ver código','action secondary');link.href='./codigo/?app='+project.source+(embedded?'&from=ordenador-personal':'&from=proyectos');if(embedded)link.target='_top';link.setAttribute('aria-label','Ver código real de '+project.title);actions.append(link)}

 if(project.preview){
   const image=node('img','','project-image');image.alt=project.previewAlt;image.width=1000;image.height=600;image.decoding='async';
   if(!project.previewPage)preparePreview(image,'./previews/'+project.preview);
   if(project.demo){
     const previewLink=node('a','','project-preview-link');
     demoLink(previewLink,project.demo);
     previewLink.setAttribute('aria-label','Abrir demo de '+project.title+' desde la imagen');
     if(!project.previewPage)previewLink.append(image);
     // A scaled, non-interactive preview of the actual local demo. Same ratio as the screenshot cards.
     if(project.previewPage){
       previewLink.classList.add('live-preview-link');
       const placeholder=node('span','Vista previa de '+project.title,'live-preview-placeholder');placeholder.setAttribute('aria-hidden','true');previewLink.append(placeholder);
       const viewport=node('span','','live-preview-viewport');viewport.setAttribute('aria-hidden','true');
       const frame=node('iframe','','live-preview-frame');frame.title='Vista previa de '+project.title;frame.tabIndex=-1;frame.inert=true;frame.loading='lazy';frame.setAttribute('sandbox','allow-scripts allow-same-origin');frame.setAttribute('aria-hidden','true');frame.setAttribute('scrolling','no');
       const resize=()=>viewport.style.setProperty('--preview-scale',String(viewport.clientWidth/1440));
       if('ResizeObserver' in window)new ResizeObserver(resize).observe(viewport);
       frame.addEventListener('load',()=>{try{
         const doc=frame.contentDocument;
         if(!doc?.body?.children.length)return;
         // The catalogue is a static, clickable thumbnail, not a second scrollable app.
         const styles=doc.createElement('style');
         styles.textContent='html,body{overflow:hidden!important;scrollbar-width:none!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important}';
         doc.head.append(styles);
         viewport.classList.add('is-ready');
       }catch{}},{once:true});
       frame.src='../'+project.previewPage;viewport.append(frame);previewLink.append(viewport);requestAnimationFrame(resize);
     }
     if(!project.previewPage)image.onerror=()=>{previewLink.hidden=true};
     article.append(previewLink);
   }else{
     image.onerror=()=>{image.hidden=true};
     if(project.url){const previewLink=external('',project.url,'Ver código de '+project.title+' en GitHub','project-preview-link');previewLink.append(image);article.append(previewLink)}else article.append(image);
   }
 }
 const content=node('div','','project-content');content.append(summary,actions);
 if(project.original||project.interactive||project.caseStudy){
   const extras=node('div','','project-extra');
   if(project.caseStudy){const caseLink=node('a','Leer caso de estudio','extra-link case-link');demoLink(caseLink,project.caseStudy);caseLink.setAttribute('aria-label','Leer caso de estudio de '+project.title);extras.append(caseLink)}
   if(project.original)extras.append(external('Proyecto académico original',project.original,'Ver repositorio académico original','extra-link'));
   if(project.interactive){const a=node('a','Pokédex roja interactiva','extra-link');demoLink(a,project.interactive);extras.append(a)}
   content.append(extras);
 }else if(!project.codeOnly&&(project.featured||personal.includes(project))){const spacer=node('div','','project-extra');spacer.setAttribute('aria-hidden','true');content.append(spacer);}
 article.append(content);
 return article;
}
for(const project of displayed){document.getElementById(embedded||project.featured?'featured':project.category==='desarrollo'?'development':'personal').append(render(project))}

if(embedded)requestAnimationFrame(()=>requestAnimationFrame(()=>pendingPreviews.forEach(({image,src})=>{image.src=src})));

const quick=document.getElementById('quick-links');
for(const project of displayed.filter(p=>(embedded||p.featured)&&p.demo)){const a=node('a',project.title,'quick-link');demoLink(a,project.demo);a.setAttribute('aria-label','Abrir '+project.title+' directamente');quick.append(a)}

// Progressive enhancement: cards always remain present, and scroll stays native.
if(!embedded && window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  gsap.registerPlugin(ScrollTrigger);
  for(const collection of document.querySelectorAll('.project-list,.featured-grid,#featured')){
    const cards=[...collection.querySelectorAll('article.project')];
    if(!cards.length)continue;
    ScrollTrigger.create({trigger:collection,start:'top 88%',once:true,onEnter:()=>gsap.fromTo(cards,{opacity:.7,y:16},{opacity:1,y:0,duration:.48,stagger:.07,ease:'power2.out',overwrite:'auto',clearProps:'transform,opacity'})});
  }
}
