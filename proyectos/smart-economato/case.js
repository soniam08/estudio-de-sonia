import { t, language } from '../../language.js?v=2';
import { backRoute, validOrigin, localRoute } from '../../navigation.mjs';
const origin=validOrigin(new URLSearchParams(location.search).get('from'))||'proyectos';
const [href,label]=backRoute(origin,'../../',location.href,language);
for(const id of ['back','back-footer']){const link=document.getElementById(id);link.href=href;link.textContent=t(label);}
document.getElementById('demo-link').href=localRoute('../../demo/?app=smart-economato',location.href,language,{from:origin,via:'case'});
