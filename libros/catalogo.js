'use strict';
const origin=new URLSearchParams(location.search).get('from');
const back=document.querySelector('#catalog-back');
const routes={'ordenador-personal':['../#personal','Volver a proyectos personales'],ordenador:['../#projects','Volver al ordenador'],sala:['../sala/','Volver al salón'],estudio:['../#estudio','Volver al estudio']};
if(routes[origin]){const [href,label]=routes[origin];back.href=href;back.textContent=label}
if(routes[origin])document.querySelectorAll('a[href^="./visor.html"]').forEach(a=>{const url=new URL(a.href);url.searchParams.set('from',origin);a.href=url.href});
