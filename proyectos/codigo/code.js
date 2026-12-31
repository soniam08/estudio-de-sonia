import { backRoute } from '../../navigation.mjs';
import { t, language } from '../../language.js?v=2';
'use strict';
const q=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const projects={
 pocketshelf:{name:'PocketShelf',files:[['HTML','../../pocketshelf/index.html'],['CSS','../../pocketshelf/editorial.css'],['JavaScript','../../pocketshelf/app.js']]},
 'book-showcase':{name:'Book Showcase',files:[['HTML catálogo','../../libros/index.html'],['CSS catálogo','../../libros/catalogo.css'],['JS catálogo','../../libros/catalogo.js'],['HTML visor','../../libros/visor.html'],['CSS visor','../../libros/visor.css'],['JS visor','../../libros/visor.js']]}
};
const project=projects[params.get('app')];const back=q('back');{const [href,label]=backRoute(params.get('from')||'ordenador-personal','../../',location.href,language);back.href=href;back.textContent=t(label)}
let source='',request=0;
async function show(i){
 const [label,path]=project.files[i],id=++request;
 document.querySelectorAll('#files button').forEach((b,index)=>b.setAttribute('aria-pressed',String(index===i)));
 q('filename').textContent=path.split('/').pop();q('source').textContent=t('Cargando…');q('copy').disabled=true;q('status').textContent='';
 try{const response=await fetch(path,{credentials:'same-origin'});if(!response.ok)throw Error();const text=await response.text();if(id!==request)return;source=text;q('source').textContent=text;q('copy').disabled=false;q('source').parentElement.scrollTop=0;}catch{if(id===request){source='';q('source').textContent=t('No se ha podido cargar este archivo. Inténtalo otra vez.')}}
}
if(project){q('title').textContent=project.name;document.title=project.name+' · '+t('Código frontend');for(const [i,[label]] of project.files.entries()){const b=document.createElement('button');b.type='button';b.textContent=t(label);b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>show(i));q('files').append(b)}show(0);q('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(source);q('status').textContent=t('Código copiado.')}catch{q('status').textContent=t('Puedes seleccionar y copiar el texto del archivo.')}})}else{q('title').textContent=t('Proyecto no disponible');q('copy').disabled=true}
