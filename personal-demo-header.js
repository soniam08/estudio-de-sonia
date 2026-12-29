(()=>{"use strict";
 const params=new URLSearchParams(location.search),origin=params.get("from"),preview=params.get("preview")==="1";
 const routes={sala:["../../sala/","‹ Sala"],estudio:["../../#estudio","‹ Estudio"],ordenador:["../../#projects","‹ Ordenador"],"ordenador-personal":["../../#personal","‹ Proyectos personales"],proyectos:["../../proyectos/","‹ Proyectos"]};
 const back=document.querySelector(".personal-back");
 if(back){const route=Object.hasOwn(routes,origin)?routes[origin]:routes.proyectos;back.href=route[0];back.textContent=route[1]}
 if(preview)document.documentElement.classList.add("thumbnail-preview");
})();
