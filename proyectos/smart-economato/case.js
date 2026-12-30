import { t } from '../../language.js?v=1';
const params=new URLSearchParams(location.search);
if(params.get('from')==='ordenador'){
 for(const id of ['back','back-footer']){const link=document.getElementById(id);link.href='../../#projects';link.textContent=t('Volver al ordenador')}
 document.getElementById('demo-link').href='../../demo/?app=smart-economato&from=ordenador';
}
