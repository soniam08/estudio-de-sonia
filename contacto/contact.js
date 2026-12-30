import { t } from '../language.js?v=1';
if(new URLSearchParams(location.search).get('embed')==='1'){
 document.documentElement.classList.add('embedded-contact');
 for(const link of document.querySelectorAll('a[href^="../"]'))link.target='_top';
 if(window.parent!==window)document.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.preventDefault();window.parent.postMessage({type:'sonia-monitor-escape'},location.origin)}
 });
}
const email=document.querySelector('#email-link');
const button=document.querySelector('#copy-email');
const feedback=document.querySelector('#copy-status');
button.addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(email.textContent.trim());
    feedback.textContent=t('Correo copiado al portapapeles.');
  }catch{
    feedback.textContent=t('No se pudo copiar. Puedes seleccionar el correo o abrir tu aplicación de email.');
  }
});
