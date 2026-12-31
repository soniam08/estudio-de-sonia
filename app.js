import { t, withLanguage } from './language.js?v=2';
import { touchPond } from './pond-life.js';
import { projects } from './projects.js?v=public34';
import { createMonitorMotion } from './monitor-motion.js?v=3';
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const garden = $('#garden');
const room = $('#room');
const roomArt = $('#room-art');
const roomViewport = $('#room-viewport');
const windowPanel = $('#app-window');
const windowBody = $('#window-body');
const windowTitle = $('#window-title');
const expand = $('#expand');
const smallScreen = matchMedia('(max-width:900px)');
const portraitStudy=matchMedia('(max-width:600px) and (orientation:portrait)');
const screenPreview=$('#screen-preview');
const computerBackdrop=$('#computer-backdrop');
const wallpaperChoice=$('#wallpaper-choice');
$('.skip')?.addEventListener('click',event=>{event.preventDefault();const main=$('#main');main.focus({preventScroll:true});main.scrollIntoView({block:'start',behavior:'instant'});});
const wallpaperSet=new Set(['japon','gaming','serio','siames']);
function setWallpaper(value){if(!wallpaperSet.has(value))value='japon';roomArt.dataset.wallpaper=value;wallpaperChoice.value=value;try{localStorage.setItem('sonia-studio-wallpaper-v3',value)}catch{}}
let savedWallpaper='japon';try{savedWallpaper=localStorage.getItem('sonia-studio-wallpaper-v3')||'japon'}catch{}
setWallpaper(savedWallpaper);
wallpaperChoice.addEventListener('change',()=>setWallpaper(wallpaperChoice.value));

let activeFolder = null;
let opened = null;
let monitorTrigger = null;
let gardenReturnScroll=0;
try{gardenReturnScroll=Number(sessionStorage.getItem('sonia-garden-return-scroll'))||0}catch{}
const aboutOrigin=()=>{const origin=new URLSearchParams(location.search).get('aboutFrom');return ['sala','contacto'].includes(origin)&&location.hash==='#about'?origin:null};
const clearAboutOrigin=()=>{const url=new URL(location.href);if(url.searchParams.has('aboutFrom')){url.searchParams.delete('aboutFrom');history.replaceState(null,'',url.href)}};
const isGardenOrigin=()=>location.hash.slice(1).endsWith("-jardin");
const monitorMotion=createMonitorMotion({room,roomArt,screenPreview});
const petals = new Set();
function go(view, focus = true) {
  const isRoom = view === 'estudio';
  const enteringRoom = isRoom && room.hidden;
  garden.hidden = isRoom;
  room.hidden = !isRoom;
  if(enteringRoom && smallScreen.matches && !portraitStudy.matches) {
    const centerRoom=()=>{if(!room.hidden)roomViewport.scrollLeft=Math.max(0,(roomViewport.scrollWidth-roomViewport.clientWidth)*.43);};
    requestAnimationFrame(centerRoom);
    setTimeout(centerRoom,100);
  }
  if (!isRoom) {
    closeWindow(false);
    setComputerExpanded(false,false);
  }
  window.scrollTo({top:0,behavior:'instant'});
  if (focus) {
    if(isRoom) $('#room-title').focus({preventScroll:true});
    else garden.querySelector('.primary').focus({preventScroll:true});
  }
}
function setRoute(route) {
  if(route!=='about')clearAboutOrigin();
  if(['projects','personal','about','contact'].includes(route)&&(!garden.hidden||isGardenOrigin())){
    if(!garden.hidden){gardenReturnScroll=window.scrollY;try{sessionStorage.setItem('sonia-garden-return-scroll',String(gardenReturnScroll))}catch{}}
    route+='-jardin';
  }
  if(route==='ordenador' && !room.hidden && !roomArt.classList.contains('expanded')){const active=document.activeElement;monitorTrigger=active?.matches('#screen-preview,#expand,#mobile-computer,#screen-zoom')?active:screenPreview;}
  if (location.hash.slice(1) === route) routeFromHash();
  else location.hash=route;
}
function routeFromHash() {
  const hash=location.hash.slice(1);
  const route=hash.replace(/-jardin$/,'');
  if(route==='ordenador'){
    const wasExpanded=roomArt.classList.contains('expanded');
    go('estudio',false);
    if(wasExpanded){closeWindow(true)}else{setComputerExpanded(true,true)}
  } else if(['projects','personal','about','contact'].includes(route)){
    const focus = garden.hidden===false;
    go('estudio',false); openWindow(route,focus || opened!==route);
  } else if (route==='estudio') {
    const already = !room.hidden;
    go('estudio',!already);
    if(already)closeWindow(false);
    setComputerExpanded(false,already&&roomArt.classList.contains('expanded'));
  } else {
    go('jardin', Boolean(location.hash));
  }
}
function el(tag, className, text) {
  const node=document.createElement(tag); if(className)node.className=className;
  if(text!==undefined)node.textContent=t(text); return node;
}
function externalLink(title,url){
  const a=el('a','window-link',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function showProjects(name='projects') {
  const catalog=el('iframe','monitor-catalog');
  catalog.title=t(name==='personal'?'Mis proyectos personales':'Mis proyectos profesionales');
  catalog.src=withLanguage('./proyectos/?embed=1'+(name==='personal'?'&view=personal':'')+(isGardenOrigin()?'&source=jardin':''));
  windowBody.replaceChildren(catalog);
}
function openWindow(name, focus=true) {
  if(!roomArt.classList.contains('expanded')) setComputerExpanded(true,false);
  opened=name;activeFolder=room.querySelector('.folder[data-open="'+name+'"]');
  room.querySelectorAll('.folder').forEach(folder=>folder.setAttribute('aria-expanded',String(folder===activeFolder)));
  windowPanel.hidden=false;
  const fullWindow=['projects','personal','about','contact'].includes(name);
  windowPanel.classList.toggle('catalog-window',fullWindow);
  windowPanel.classList.toggle('about-window',name==='about');
  windowBody.classList.toggle('catalog-body',['projects','personal','contact'].includes(name));
  windowBody.classList.toggle('about-body',name==='about');
  windowTitle.textContent=t({projects:'Mis proyectos profesionales',personal:'Mis proyectos personales',about:'Sobre mí',contact:'Contacto'}[name]);
  const close=$('#close-window');const closeToGarden=isGardenOrigin();const aboutSource=name==='about'?aboutOrigin():null;const closeLabel=aboutSource==='sala'?'Volver al salón':aboutSource==='contacto'?'Volver al contacto':closeToGarden?'Volver al jardín':fullWindow?'Volver al escritorio':'Cerrar ventana';close.textContent=aboutSource?t(aboutSource==='sala'?'‹ Sala':'‹ Contacto'):t(closeToGarden?'‹ Jardín':fullWindow?'‹ Escritorio':'×');close.setAttribute('aria-label',t(closeLabel));
  if(name==='projects'||name==='personal') showProjects(name);
  if(name==='about'){
    const wrapper=el('div','about-editorial');
    const introduction=el('section','about-introduction');
    introduction.append(el('p','about-kicker','Frontend Developer · Tenerife'),el('h3','','Hola, soy Sonia.'),el('p','about-lead','No lo sé todo sobre frontend, pero sé aprender y lo hago cada día.'),el('p','','Soy titulada en Desarrollo de Aplicaciones Web y vivo en La Laguna. Me gusta crear interfaces accesibles, cuidadas y con pequeños detalles que hacen la web más agradable.'));
    const tech=el('section','about-experience');
    const now=el('div','about-experience-item');
    now.append(el('h4','','Actualmente'),el('p','','Realizo mis prácticas PONOS en Itop trabajando con React, TypeScript, Umi y Ant Design.'));
    const erasmus=el('div','about-experience-item');
    erasmus.append(el('h4','','Erasmus+ en Italia'),el('p','','Tres meses en Computer Planet, en Latina, trabajando con WordPress y Divi en webs corporativas y de clientes, diseño responsive y SEO on-page. Una experiencia internacional en la que aprendí a colaborar en italiano y español.'));
    const earlier=el('div','about-experience-item');
    earlier.append(el('h4','','Mis primeras prácticas'),el('p','','En Atecresa participé en la maquetación de una web para una joyería con WordPress y Elementor.'));
    tech.append(now,erasmus,earlier);
    const actions=el('div','about-actions');
    const portfolio=el('button','window-link','Ver mis proyectos');portfolio.type='button';portfolio.addEventListener('click',()=>setRoute('projects'));
    const contact=el('button','window-link','Contacto');contact.type='button';contact.addEventListener('click',()=>setRoute('contact'));
    actions.append(portfolio,contact);introduction.append(actions);
    wrapper.append(introduction,tech);
    windowBody.replaceChildren(wrapper);
  }
  if(name==='contact'){
    const contact=el('iframe','monitor-catalog');
    contact.title=t('Contacto de Sonia Martínez');
    contact.src=withLanguage('./contacto/?embed=1');
    contact.allow='clipboard-write';
    windowBody.replaceChildren(contact);
  }
  if(focus) {

    windowTitle.focus({preventScroll:true});
  }
}
function closeWindow(focus=true){
  if(windowPanel.hidden)return;
  windowPanel.hidden=true;opened=null;room.querySelectorAll('.folder').forEach(folder=>folder.setAttribute('aria-expanded','false'));windowPanel.classList.remove('catalog-window','about-window');windowBody.classList.remove('catalog-body','about-body');windowBody.replaceChildren();
  if(focus) activeFolder?.focus({preventScroll:true});
}
// Doors change rooms directly: the illustration and its controls never scale.
$$('[data-go]').forEach(button=>button.addEventListener('click',()=>setRoute(button.dataset.go)));
$$('[data-open]').forEach(button=>button.addEventListener('click',()=>{
  if(location.hash.slice(1)===button.dataset.open) openWindow(button.dataset.open,true);
  else setRoute(button.dataset.open);
}));
function returnToGarden(){
  monitorMotion.cancel();
  history.replaceState(null,'','#jardin');
  const restore=()=>{closeWindow(false);setComputerExpanded(false,false);go('jardin',false);layoutSpots();window.scrollTo({top:gardenReturnScroll,behavior:'instant'});document.querySelector('.site-header [data-open="about"]')?.focus({preventScroll:true});};
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof document.startViewTransition==='function'){
    document.documentElement.dataset.roomTransition='dissolve';
    try{document.startViewTransition(restore);return}catch{}
  }
  restore();
}
function closeActiveWindow(){
  if(windowPanel.hidden)return;
  const origin=aboutOrigin();if(origin){location.assign(withLanguage('./'+origin+'/'));return;}
  if(isGardenOrigin()){returnToGarden();return;}
  history.replaceState(null,'','#ordenador');closeWindow();
}
$('#close-window').addEventListener('click',closeActiveWindow);
window.addEventListener('message',event=>{
  const activeFrame=windowBody.querySelector('iframe.monitor-catalog');
  if(!activeFrame||windowPanel.hidden||event.origin!==location.origin||event.source!==activeFrame.contentWindow||event.data?.type!=='sonia-monitor-escape')return;
  closeActiveWindow();
});
function setComputerExpanded(on,focus=true){
  const screen=$('#screen');
  const wasExpanded=roomArt.classList.contains('expanded');
  roomArt.classList.toggle('expanded',on);
  document.body.classList.toggle('computer-zoom',on);
  $('#screen-zoom').disabled=on;
  expand.setAttribute('aria-pressed',String(on));
  expand.textContent=t(on?'Reducir ordenador':'Ampliar ordenador');
  screenPreview.setAttribute('aria-expanded',String(on));
  computerBackdrop.hidden=!(on&&smallScreen.matches);
  document.body.classList.toggle('computer-open',on&&smallScreen.matches);
  // The full-screen monitor is the active surface. Restore the same controls on return.
  for(const node of [...document.querySelectorAll('.skip,.site-header,.room-controls,.study-mobile-actions'),...roomArt.children]){
    if(node!==screen&&node!==computerBackdrop)node.inert=on;
  }
  if(!on)closeWindow(false);
  if(focus && on!==wasExpanded){
    if(on)room.querySelector('.folder')?.focus({preventScroll:true});
    else (monitorTrigger?.isConnected && !monitorTrigger.closest('[inert]') ? monitorTrigger : screenPreview).focus({preventScroll:true});
  }
}
function closeComputer(){
  const origin=aboutOrigin();if(origin){location.assign(withLanguage('./'+origin+'/'));return;}
  if(isGardenOrigin()){returnToGarden();return;}
  if(['ordenador','projects','personal','about','contact'].includes(location.hash.slice(1)))history.replaceState(null,'','#estudio');
  monitorMotion.run(false,()=>{setComputerExpanded(false);layoutSpots();});
}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    if(monitorMotion.active){event.preventDefault();closeComputer();return;}
    if(!windowPanel.hidden){event.preventDefault();closeActiveWindow();return}
    if(roomArt.classList.contains('expanded'))closeComputer();
  }
});
expand.addEventListener('click',()=>{
  if(roomArt.classList.contains('expanded')) closeComputer();
  else setRoute('ordenador');
});
$('#close-computer').addEventListener('click',closeComputer);
$('#screen-zoom').addEventListener('click',()=>setRoute('ordenador'));
$('#screen').addEventListener('click',e=>{if(!roomArt.classList.contains('expanded')&&!e.target.closest('button,a'))setRoute('ordenador');});
computerBackdrop.addEventListener('click',closeComputer);
smallScreen.addEventListener('change',()=>{monitorMotion.cancel();setComputerExpanded(roomArt.classList.contains('expanded'),false);layoutSpots()});
$('#lamp').addEventListener('click',()=>{
  const isOn=roomArt.classList.toggle('lamp-on');
  const lamp=$('#lamp');
  lamp.setAttribute('aria-pressed',String(isOn));
  lamp.setAttribute('aria-label',t(isOn?'Apagar la lámpara':'Encender la lámpara'));
  lamp.querySelector('span').textContent=t(isOn?'Apagar lámpara':'Encender lámpara');
  $('#mobile-lamp').setAttribute('aria-pressed',String(isOn));
  $('#mobile-lamp').textContent=t(isOn?'Apagar lámpara':'Encender lámpara');
});
$('#pond').addEventListener('click', event => {
  touchPond(event.detail ? {x:event.clientX,y:event.clientY} : null);
});
// Una posición en cada zona mantiene los tres blancos separados incluso a 320 px.
const petalSites = [
  [[31.5,80.8],[36.1,65.8],[36.8,43.2],[32.5,52.4]],
  [[56.5,70.6],[57.5,86.2],[60.2,64.7],[59.6,80.8]],
  [[83.5,76.8],[89.1,77.2],[92.4,74],[88.3,64.5]]
].flat();
let previousPetalSites = new Set();
function choosePetalPositions(){
  const choices=[];
  for(let zone=0;zone<3;zone++){
    const pool=petalSites.map((pos,index)=>({pos,index}))
      .filter(item=>Math.floor(item.index/4)===zone&&!previousPetalSites.has(item.index));
    choices.push(pool[Math.floor(Math.random()*pool.length)]);
  }
  // Barajamos también el orden que siguen los controles para no memorizarlo.
  for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
  previousPetalSites=new Set(choices.map(item=>item.index));
  $$('[data-petal]').forEach((button,index)=>{
    const [x,y]=choices[index].pos;
    button.dataset.x=x;button.dataset.y=y;
  });
  layoutSpots();
}
$$('[data-petal]').forEach(button=>button.addEventListener('click',()=>{
  if(petals.has(button.dataset.petal))return;
  petals.add(button.dataset.petal);button.classList.add('collected');button.disabled=true;
  $('#petal-count').textContent=petals.size+'/3';
  const next=$$('[data-petal]').find(b=>!b.disabled);
  if(next && button.matches(':focus-visible')) next.focus({preventScroll:true});
  if(petals.size===3){
    $('#game-message').textContent=t('¡Has reunido los tres! El jardín ya está listo para recibirte.');
    $('#restart').hidden=false;$('#restart').focus({preventScroll:true});
  }else{
    $('#game-message').textContent=t(petals.size===1?'¡Uno encontrado! Quedan dos.':'¡Solo queda uno!');
  }
}));
$('#restart').addEventListener('click',()=>{
  petals.clear();$$('[data-petal]').forEach(b=>{b.classList.remove('collected');b.disabled=false;});
  $('#petal-count').textContent='0/3';$('#game-message').textContent=t('Encuentra tres pétalos de cerezo escondidos por el jardín.');
  $('#restart').hidden=true;choosePetalPositions();$$('[data-petal]')[0]?.focus({preventScroll:true});
});
// Las zonas clicables siempre se calculan sobre la imagen real, incluso en móvil.
function layoutSpots(){
 roomViewport.setAttribute('aria-label',t('Estudio interactivo: toca los objetos para descubrirlos'));
 const configs=[['.door-spot', 'garden', 'garden-art', 'garden'],['.pond-spot','garden','garden-art','garden'],['.petal-one','garden','garden-art','garden'],['.petal-two','garden','garden-art','garden'],['.petal-three','garden','garden-art','garden'],['#pond-life','garden','garden-art','garden'],['.lamp-spot','room','room-art','room'],['.lamp-glow','room','room-art','room'],['.study-salon-door','room','room-art','room'],['.eevee-spot','room','room-art','room'],['.screen-preview','room','room-art','room']];
 for(const [selector,_,frameId] of configs){
   const spot=$(selector), frame=document.getElementById(frameId);if(!frame||frame.offsetWidth===0||frame.classList.contains('scene-transitioning')||garden.classList.contains('door-transitioning')||room.classList.contains('entry-transition'))continue;
   const img=frame.querySelector('.scene-image');const frameBounds=frame.getBoundingClientRect();const imageBounds=img.getBoundingClientRect();
   let [x,y,w,h]=[spot.dataset.x,spot.dataset.y,spot.dataset.w,spot.dataset.h].map(Number);
   if(!Number.isFinite(x)||!Number.isFinite(y))continue;
   let width=imageBounds.width,height=imageBounds.height;
   let left=imageBounds.left-frameBounds.left+width*x/100;
   let top=imageBounds.top-frameBounds.top+height*y/100;
   let spotWidth=width*w/100,spotHeight=height*h/100;
   if(frameId==='garden-art' && matchMedia('(max-width:560px)').matches) {
     if(spot.matches('.petal')) {
       left=Math.min(frameBounds.width-44,Math.max(0,left-22));
       top=Math.min(imageBounds.bottom-frameBounds.top-44,Math.max(imageBounds.top-frameBounds.top,top-22));
     } else if(spot.matches('.door-spot')) {
       left=Math.max(0, left-Math.max(0,44-spotWidth)/2);
       spotWidth=Math.max(44,spotWidth);
     }
   }
   spot.style.left=left+'px';spot.style.top=top+'px';
   if(Number.isFinite(w))spot.style.width=spotWidth+'px';
   if(Number.isFinite(h))spot.style.height=spotHeight+'px';
 }
}
$('#screen-preview').dataset.x='28.29';$('#screen-preview').dataset.y='27.74';$('#screen-preview').dataset.w='23.39';$('#screen-preview').dataset.h='23.27';$('#screen-preview').hidden=false;
screenPreview.addEventListener('click',()=>setRoute('ordenador'));
$('#mobile-computer').addEventListener('click',()=>setRoute('ordenador'));
$('#mobile-lamp').addEventListener('click',()=>$('#lamp').click());
const observer=new ResizeObserver(layoutSpots);$$('.scene-image').forEach(image=>{observer.observe(image);image.addEventListener('load',layoutSpots);});
window.addEventListener('resize',()=>{monitorMotion.cancel();layoutSpots()});
portraitStudy.addEventListener('change',()=>{roomViewport.scrollLeft=0;requestAnimationFrame(layoutSpots);});
let currentRoomTransition=null;
const reducedRoomMotion=matchMedia('(prefers-reduced-motion: reduce)');
function updateRoute(){
  const route=location.hash.slice(1).replace(/-jardin$/,'');
  // Only doors / room navigation get the dissolve. The computer retains its own zoom.
  const roomChange=(route==='estudio'&&room.hidden)||((route==='jardin'||route==='')&&!room.hidden&&!roomArt.classList.contains('expanded'));
  const update=()=>{routeFromHash();layoutSpots();requestAnimationFrame(layoutSpots)};
  currentRoomTransition?.skipTransition();
  if(roomChange&&!reducedRoomMotion.matches&&typeof document.startViewTransition==='function'){
    try{
      const transition=document.startViewTransition(update);
      currentRoomTransition=transition;
      document.documentElement.dataset.roomTransition='dissolve';
      transition.finished.catch(()=>{}).finally(()=>{if(currentRoomTransition===transition)currentRoomTransition=null});
      return;
    }catch{}
  }
  document.documentElement.dataset.roomTransition='direct';
  const wantsMonitor=['ordenador','projects','personal','about','contact'].includes(route);
  const monitorChange=!room.hidden&&(wantsMonitor!==roomArt.classList.contains('expanded'));
  if(monitorChange){monitorMotion.run(wantsMonitor,update);return;}
  if(monitorMotion.active)monitorMotion.cancel();
  update();
}
window.addEventListener('hashchange',updateRoute);

choosePetalPositions();routeFromHash();requestAnimationFrame(layoutSpots);
