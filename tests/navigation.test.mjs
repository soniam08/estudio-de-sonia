import test from 'node:test';
import assert from 'node:assert/strict';
import { validOrigin,backRoute,localRoute,embeddedOrigin } from '../navigation.mjs';
const base='https://portfolio.example/estudio/demo/?lang=en';
test('allowlisted routes retain garden and personal monitor context and explicit language',()=>{
 assert.deepEqual(backRoute('ordenador-jardin','../',base,'en'),['https://portfolio.example/estudio/?lang=en#projects-jardin','‹ Proyectos']);
 assert.deepEqual(backRoute('ordenador-personal-jardin','../',base,'es'),['https://portfolio.example/estudio/?lang=es#personal-jardin','‹ Proyectos personales']);
 assert.equal(embeddedOrigin(new URLSearchParams('embed=1&view=personal&source=jardin')),'ordenador-personal-jardin');
 assert.equal(embeddedOrigin(new URLSearchParams('embed=1')),'ordenador');
});
test('untrusted origin cannot redirect out of the site',()=>{
 for (const origin of ['__proto__','constructor','https://bad.example','//bad.example',null]){
  assert.equal(validOrigin(origin),null);
  assert.match(backRoute(origin,'../',base,'en')[0],/^https:\/\/portfolio\.example\/estudio\/proyectos\//);
 }
});
test('case-study query retains source and explicit language',()=>{
 const result=new URL(localRoute('../proyectos/smart-economato/',base,'en',{from:'ordenador-jardin'}));
 assert.equal(result.searchParams.get('from'),'ordenador-jardin');
 assert.equal(result.searchParams.get('lang'),'en');
});
