import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source=readFileSync(new URL('../analytics-policy.js',import.meta.url));
const {shouldLoadAnalytics, isPortfolioPage, readConsent, CONSENT_TTL}=await import('data:text/javascript;base64,'+source.toString('base64'));
const page={hostname:'soniam08.github.io',pathname:'/estudio-de-sonia/',topLevel:true,search:''};
test('affirmative consent only',()=>{
 assert.equal(shouldLoadAnalytics(page),false);
 assert.equal(shouldLoadAnalytics({...page,consent:'reject'}),false);
 assert.equal(shouldLoadAnalytics({...page,consent:'accept'}),true);
});
test('privacy signals override consent',()=>{
 for(const extra of [{dnt:'1'},{dnt:'yes'},{gpc:true}])assert.equal(shouldLoadAnalytics({...page,consent:'accept',...extra}),false);
});
test('only five public routes, no demos, previews, frames, or other sites',()=>{
 for(const path of ['/estudio-de-sonia/','/estudio-de-sonia/proyectos/','/estudio-de-sonia/sala/','/estudio-de-sonia/contacto/','/estudio-de-sonia/proyectos/smart-economato/'])assert.equal(isPortfolioPage({...page,pathname:path}),true);
 for(const extra of [{topLevel:false},{search:'?embed=1'},{search:'?preview=1'},{hostname:'other.github.io'},{pathname:'/estudio-de-sonia/demos/huchita/'},{pathname:'/estudio-de-sonia/pocketshelf/'},{pathname:'/mi-espacio/'}])assert.equal(shouldLoadAnalytics({...page,consent:'accept',...extra}),false);
});
test('invalid, future, or expired consent does not load analytics',()=>{
 const now=1000000000000;
 assert.equal(readConsent(null,now),null);
 assert.equal(readConsent('bad',now),null);
 assert.equal(readConsent(JSON.stringify({choice:'accept',at:now+1}),now),null);
 assert.equal(readConsent(JSON.stringify({choice:'accept',at:now-CONSENT_TTL}),now),null);
 assert.equal(readConsent(JSON.stringify({choice:'accept',at:now-1}),now),'accept');
 assert.equal(readConsent(JSON.stringify({choice:'reject',at:now-1}),now),'reject');
});
