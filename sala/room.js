import { t, language, projectLabel, withLanguage } from '../language.js?v=2';
import { projects } from '../projects.js?v=public34';
const $=id=>document.getElementById(id);
const scene=$('scene'),detail=$('detail');
const spots=[
 ['PocketShelf','bookshelf'],['Book Showcase','mantel-books'],['RandomPlan','capsules'],['Huchita','piggy-bank'],['Tiny Focus','timer'],['Park & Pin','keys'],['Gym Notes','notebook'],['Potential Gift','gift']
];
const place=(tag,text,className)=>Object.assign(document.createElement(tag),{textContent:t(text??''),className:className??''});
function openProject(project,source){
 if(project.title==='Book Showcase'){location.assign(withLanguage('../libros/?from=sala'));return}
 detail.dataset.origin=source.id||'';
 $('detail-title').textContent=projectLabel(project);
 $('description').textContent=t(project.description);
 $('technologies').replaceChildren(...project.tech.map(t=>place('li',t)));
 const links=[];
 if(project.demo){const a=place('a','Probar demo');a.href=withLanguage('../'+project.demo+(project.demo.includes('?')?'&':'?')+'from=sala');links.push(a)}
 if(project.url){const a=place('a','Ver código en GitHub');a.href=project.url;a.target='_blank';a.rel='noopener noreferrer';links.push(a)}
 $('actions').replaceChildren(...links);
 detail.showModal();
 $('close').focus();
}
for(const [title,id] of spots){
 const project=projects.find(p=>p.title===title);if(!project)continue;
 const button=place('button','','spot');button.id=id;button.type='button';button.setAttribute('aria-label',t('Abrir {name}',{name:projectLabel(project)}));button.append(place('span',title));
 button.addEventListener('click',()=>openProject(project,button));scene.append(button);
 const li=place('li'), shortcut=place('button',title);shortcut.type='button';shortcut.id='shortcut-'+id;shortcut.addEventListener('click',()=>openProject(project,shortcut));li.append(shortcut);$('project-shortcuts').append(li)
}
$('close').addEventListener('click',()=>detail.close());
detail.addEventListener('click',e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close()}});
detail.addEventListener('close',()=>document.getElementById(detail.dataset.origin)?.focus());
$('fireplace').addEventListener('click',()=>{
 const on=$('fire-effect').classList.toggle('on');$('fireplace').setAttribute('aria-pressed',String(on));$('fireplace').setAttribute('aria-label',t(on?'Apagar la chimenea':'Encender la chimenea'));$('fireplace').querySelector('span').textContent=t(on?'Apagar chimenea':'Encender chimenea');$('mobile-fire').textContent=t(on?'Apagar chimenea':'Encender chimenea');$('mobile-fire').setAttribute('aria-pressed',String(on));
});
// Diana's little discovery stays hidden until the first pet of this visit.
const catStorageKey='sonia-salon-diana-pets-v1';
const catMotion=matchMedia('(prefers-reduced-motion: reduce)');
const counter=$('cat-murmur'),countText=$('cat-count'),catStatus=$('cat-status'),hearted=$('cat-hearts');
let pets=0;
try {
 const raw=Number(localStorage.getItem(catStorageKey));
 if(Number.isSafeInteger(raw)&&raw>=0)pets=raw;
} catch { /* The interaction still works with blocked browser storage. */ }
const formatPets=new Intl.NumberFormat(language==='en'?'en-GB':'es-ES');
let countTimer=0;
function rollPetCount(previous,next){
 clearTimeout(countTimer);
 const current=formatPets.format(next),old=formatPets.format(previous).padStart(current.length,' ');
 // The final value stays authoritative throughout; the rolling copy is decoration.
 countText.replaceChildren(document.createTextNode(current));
 countText.classList.remove('cat-count-rolling');
 if(catMotion.matches||previous===next)return;
 const visual=document.createElement('span');
 visual.className='cat-count-visual';
 visual.setAttribute('aria-hidden','true');
 for(let i=0;i<current.length;i++){
  const digit=document.createElement('span');
  digit.className='cat-count-digit';
  digit.textContent=current[i];
  if(/\d/.test(current[i])&&/\d/.test(old[i])&&old[i]!==current[i]){
   digit.classList.add('cat-count-digit-roll');
   digit.dataset.before=old[i];
   const incoming=document.createElement('span');
   incoming.textContent=current[i];
   digit.replaceChildren(incoming);
  }
  visual.append(digit);
 }
 countText.classList.add('cat-count-rolling');
 countText.append(visual);
 countTimer=setTimeout(()=>{
  countText.classList.remove('cat-count-rolling');
  countText.replaceChildren(document.createTextNode(current));
 },290);
}
function petDiana(){
 const previous=pets;
 if(pets<Number.MAX_SAFE_INTEGER)pets++;
 try {localStorage.setItem(catStorageKey,String(pets))} catch {}
 counter.hidden=false;
 rollPetCount(previous,pets);
 catStatus.textContent=pets===1?t('Diana ha recibido una caricia.'):t('Diana ha recibido {count} caricias.',{count:formatPets.format(pets)});
 if(catMotion.matches){hearted.replaceChildren();return}
 // One short heart per click; old hearts disappear, so rapid taps never build a queue.
 while(hearted.childElementCount>=4)hearted.firstElementChild.remove();
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('class','cat-float-heart');
 const heart=document.createElementNS('http://www.w3.org/2000/svg','path');
 heart.setAttribute('d','M12 21C9.9 19.2 2 14 2 7.8 2 2 9 .9 12 5.3 15 .9 22 2 22 7.8 22 14 14.1 19.2 12 21Z');
 svg.append(heart);
 svg.style.setProperty('--pet-drift',((pets%3)-1)*12+'px');
 svg.addEventListener('animationend',()=>svg.remove(),{once:true});
 hearted.append(svg);
}
$('cat').addEventListener('click',petDiana);
catMotion.addEventListener?.('change',()=>{if(catMotion.matches){hearted.replaceChildren();rollPetCount(pets,pets)}});

$('mobile-fire').addEventListener('click',()=>$('fireplace').click());
$('mobile-cat').addEventListener('click',()=>$('cat').click());

// The glimpse through the doorway follows the selected wallpaper on the same browser.
{ const glimpse=document.getElementById('study-glimpse-wallpaper');if(glimpse){let name='japon';try{const choice=localStorage.getItem('sonia-studio-wallpaper-v3');if(['japon','gaming','serio','siames'].includes(choice))name=choice}catch{};glimpse.setAttribute('href','../wallpapers/'+name+(name==='serio'?'.svg':'.webp'));glimpse.parentElement.querySelector('[data-desktop-chrome]')?.setAttribute('fill',({japon:'#F2E3D7',gaming:'#251B42',serio:'#E5E5DF',siames:'#EFE4E1'})[name]);if(name==='gaming')glimpse.parentElement.querySelectorAll('text').forEach(t=>t.setAttribute('fill','#F7E5FB'));} }
