'use strict';
const params=new URLSearchParams(location.search),origin=params.get('from'),lang=params.get('lang');
const back=document.querySelector('#catalog-back');
const routes={'proyectos':['../proyectos/','Volver a proyectos'],'ordenador-personal':['../#personal','Volver a proyectos personales'],ordenador:['../#projects','Volver al ordenador'],sala:['../sala/','Volver al salón'],estudio:['../#estudio','Volver al estudio'],'ordenador-jardin':['../#projects-jardin','Volver a proyectos'],'ordenador-personal-jardin':['../#personal-jardin','Volver a proyectos personales']};
const valid=Object.hasOwn(routes,origin);
const withLang=url=>{if(['es','en'].includes(lang))url.searchParams.set('lang',lang);return url.href};
if(valid){const [href,label]=routes[origin];back.href=withLang(new URL(href,location.href));back.textContent=label}else back.href=withLang(new URL(back.href));
document.querySelectorAll('a[href^="./visor.html"]').forEach(a=>{const url=new URL(a.href);if(valid)url.searchParams.set('from',origin);a.href=withLang(url)});
