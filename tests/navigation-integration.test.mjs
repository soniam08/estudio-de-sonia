import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const root=new URL('../',import.meta.url);
const file=name=>readFileSync(new URL(name,root),'utf8');
const readURL=(href,base)=>new URL(href,base);
function env(url, nodes, links=[]) {
 return {URL, URLSearchParams, Object, location:{href:url,search:new URL(url).search}, document:{
  querySelector:(selector)=>nodes[selector],
  getElementById:(id)=>nodes[id],
  querySelectorAll:()=>links,
  body:{classList:{add(){}}},
 },console};
}
test('actual PocketShelf links and viewer maintain return to personal monitor',()=>{
 const url='https://portfolio.example/estudio/pocketshelf/?from=ordenador-personal&lang=en';
 const back={href:'../#estudio'},open={href:'https://portfolio.example/estudio/libros/visor.html?edicion=otono&from=pocketshelf'};
 // Execute the actual page initialization through the route setup, before UI and persistence initialization.
 const pocket=file('pocketshelf/app.js').split('const fixture=')[0]+'}';
 runInNewContext(pocket, env(url,{'back-home':back},[open]));
 assert.equal(new URL(back.href).hash,'#personal');
 assert.equal(new URL(back.href).searchParams.get('lang'),'en');
 assert.equal(new URL(open.href).searchParams.get('parentFrom'),'ordenador-personal');
 const nodes=Object.fromEntries(['#season','#reader-title','#help','#title','#subtitle','#pending','#buy','#back'].map(k=>[k,{}]));
 const viewer=file('libros/visor.js').split('const previewMode=')[0];
 runInNewContext(viewer,env(open.href,nodes));
 const returnUrl=new URL(nodes['#back'].href);
 assert.equal(returnUrl.pathname,'/estudio/pocketshelf/');
 assert.equal(returnUrl.hash,'#published');
 assert.equal(returnUrl.searchParams.get('from'),'ordenador-personal');
 assert.equal(returnUrl.searchParams.get('lang'),'en');
});
test('actual book catalog and viewer links retain the garden path',()=>{
 const url='https://portfolio.example/estudio/libros/?from=ordenador-jardin&lang=es';
 const back={href:'https://portfolio.example/estudio/proyectos/'};
 const open={href:'https://portfolio.example/estudio/libros/visor.html?edicion=primavera'};
 runInNewContext(file('libros/catalogo.js'),env(url,{'#catalog-back':back},[open]));
 assert.equal(new URL(back.href).hash,'#projects-jardin');
 assert.equal(new URL(open.href).searchParams.get('lang'),'es');
 assert.equal(new URL(open.href).searchParams.get('from'),'ordenador-jardin');
 const nodes=Object.fromEntries(['#season','#reader-title','#help','#title','#subtitle','#pending','#buy','#back'].map(k=>[k,{}]));
 runInNewContext(file('libros/visor.js').split('const previewMode=')[0],env(open.href,nodes));
 assert.equal(new URL(nodes['#back'].href).searchParams.get('from'),'ordenador-jardin');
});
test('native demo header actually returns to the garden-origin monitor',()=>{
 const back={href:'../../proyectos/'};
 runInNewContext(file('personal-demo-header.js'),env('https://portfolio.example/estudio/demos/park-and-pin/?from=ordenador-personal-jardin&lang=en',{'.personal-back':back}));
 assert.equal(new URL(back.href).hash,'#personal-jardin');
 assert.equal(new URL(back.href).searchParams.get('lang'),'en');
});
