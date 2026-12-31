// Only allow known, local origins; no caller-supplied return URLs.
const origins = Object.freeze({
  sala: ['sala/', '‹ Sala'], estudio: ['#estudio', '‹ Estudio'],
  proyectos: ['proyectos/', '‹ Proyectos'], ordenador: ['#projects', '‹ Ordenador'],
  'ordenador-personal': ['#personal', '‹ Proyectos personales'],
  'ordenador-jardin': ['#projects-jardin', '‹ Proyectos'],
  'ordenador-personal-jardin': ['#personal-jardin', '‹ Proyectos personales']
});
export const validOrigin = value => Object.hasOwn(origins, value) ? value : null;
export function localRoute(href, base, lang, context={}) {
  const url = new URL(href, base);
  if (url.origin !== new URL(base).origin || !/^https?:$/.test(url.protocol)) return href;
  if (['es','en'].includes(lang)) url.searchParams.set('lang', lang);
  for (const [k,v] of Object.entries(context)) {
    if (v !== null && v !== undefined && v !== '') url.searchParams.set(k,v);
  }
  return url.href;
}
export function backRoute(origin, root, base, lang) {
  const [target,label] = origins[validOrigin(origin) || 'proyectos'];
  return [localRoute(root + target,base,lang),label];
}
export function embeddedOrigin(params) {
  const personal=params.get('view')==='personal';
  return (personal?'ordenador-personal':'ordenador') + (params.get('source')==='jardin'?'-jardin':'');
}
