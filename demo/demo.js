import { t, projectLabel } from '../language.js?v=1';
import { projects } from '../projects.js?v=public34';
const params=new URLSearchParams(location.search);
const slug=params.get('app');
const accents={'smart-economato':'#A2353A','panel':'#294C70','semillero':'#476857','agenda-talleres':'#6C5094','tiny-plans':'#92535D','tiny-focus':'#8E5147','huchita':'#655095','park-and-pin':'#334F64','soft-reps':'#713E65','potential-gift':'#704F65'};
document.body.style.setProperty('--project-accent',accents[slug]||'#385B75');

const project=projects.find(item=>item.demo === 'demo/?app='+slug);
const nativePersonal = new Set(["potential-gift","soft-reps","park-and-pin","huchita","tiny-focus","tiny-plans"]);
if(project&&nativePersonal.has(slug)){
 const origin=params.get("from");
 const target=new URL("../demos/"+slug+"/",location.href);
 if(["sala","estudio","ordenador","ordenador-personal","proyectos"].includes(origin))target.searchParams.set("from",origin);
 location.replace(target.href);
}

else if(project){
 const frame=document.getElementById('app');
 const back=document.getElementById('back');
 const origin=params.get('from');
 if(origin==='sala'){back.href='../sala/';back.textContent=t('‹ Sala');}
 else if(origin==='estudio'){back.href='../#estudio';back.textContent=t('‹ Estudio');}
 else if(origin==='ordenador-personal'){back.href='../#personal';back.textContent=t('‹ Proyectos personales');}
 else if(origin==='ordenador'){back.href='../#projects';back.textContent=t('‹ Ordenador');}
 frame.title=t('Demo de {name}',{name:projectLabel(project)});
 frame.src='../demos/'+slug+'/';
 frame.hidden=false;
 document.getElementById('demo-title').textContent=projectLabel(project);
 document.title=projectLabel(project)+' · '+t('El estudio de Sonia');
}else{document.getElementById('missing').hidden=false}
