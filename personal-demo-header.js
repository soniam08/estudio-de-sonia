(()=>{"use strict";
 const params=new URLSearchParams(location.search),origin=params.get("from"),preview=params.get("preview")==="1";
 const routes={sala:["../../sala/","‹ Sala"],estudio:["../../#estudio","‹ Estudio"],ordenador:["../../#projects","‹ Ordenador"],"ordenador-personal":["../../#personal","‹ Proyectos personales"],proyectos:["../../proyectos/","‹ Proyectos"],"ordenador-jardin":["../../#projects-jardin","‹ Proyectos"],"ordenador-personal-jardin":["../../#personal-jardin","‹ Proyectos personales"]};
 const back=document.querySelector(".personal-back");
 if(back){const route=Object.hasOwn(routes,origin)?routes[origin]:routes.proyectos;const u=new URL(route[0],location.href);if(["es","en"].includes(params.get("lang")))u.searchParams.set("lang",params.get("lang"));back.href=u.href;back.textContent=route[1]}
 if(preview)document.documentElement.classList.add("thumbnail-preview");
})();
