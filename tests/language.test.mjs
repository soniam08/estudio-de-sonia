import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const dataUrl = text => 'data:text/javascript;base64,' + Buffer.from(text).toString('base64');
const messages = readFileSync(new URL('language-messages.js', root), 'utf8');
const lang = readFileSync(new URL('language.js', root), 'utf8')
  .replace('./language-messages.js?v=1', dataUrl(messages));
const { chooseLanguage, t } = await import(dataUrl(lang));
const { projects } = await import(dataUrl(readFileSync(new URL('projects.js', root), 'utf8')));
test('manual link preference wins', () => {
  assert.equal(chooseLanguage({ explicit: 'en', saved: 'es', browser:['es-ES'] }), 'en');
  assert.equal(chooseLanguage({ explicit: 'es', saved: 'en', browser:['en-GB'] }), 'es');
});
test('saved preference has priority over browser', () => {
  assert.equal(chooseLanguage({ saved: 'es', browser:['en-US'] }), 'es');
  assert.equal(chooseLanguage({ saved: 'en', browser:['es-ES'] }), 'en');
});
test('browser preferred supported language and sensible fallback', () => {
  assert.equal(chooseLanguage({ browser:['es-ES','en-GB'] }), 'es');
  assert.equal(chooseLanguage({ browser:['en-GB','es-ES'] }), 'en');
  assert.equal(chooseLanguage({ browser:['de-DE','es-ES'] }), 'es');
  assert.equal(chooseLanguage({ browser:['fr-FR'] }), 'en');
  assert.equal(chooseLanguage({ explicit:'bad', saved:'bad', browser:[] }), 'es');
});
test('Spanish unchanged, English translated with safe interpolation', () => {
  assert.equal(t('Sobre mí', {}, 'es'), 'Sobre mí');
  assert.equal(t('Sobre mí', {}, 'en'), 'About me');
  assert.equal(t('Ver código de {name} en GitHub',{name:'Smart Economato'},'en'), 'View Smart Economato source code on GitHub');
  assert.equal(t('Nombre propio', {}, 'en'), 'Nombre propio');
});
test('all thirteen project descriptions and preview alt texts translated; links remain stable', () => {
  assert.equal(projects.length,13);
  assert.equal(projects.filter(p=>p.demo).length,12);
  for(const p of projects) {
    assert.notEqual(t(p.description,{},'en'),p.description,p.title);
    if(p.previewAlt) assert.notEqual(t(p.previewAlt,{},'en'),p.previewAlt,p.title);
    assert.ok(p.url.startsWith('https://github.com/'));
  }
  const p=projects.find(p=>p.title==='Pokédex');assert.ok(p.codeOnly);assert.ok(!p.preview&&!p.demo);
});
