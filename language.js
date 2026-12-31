import { english } from './language-messages.js?v=2';

export const LANGUAGE_KEY = 'sonia-portfolio-language-v1';
const supported = value => ['es', 'en'].includes(value);

export function chooseLanguage({ explicit, saved, browser = [] } = {}) {
  if (supported(explicit)) return explicit;
  if (supported(saved)) return saved;
  const first = browser.map(value => String(value).toLowerCase().split('-')[0]).find(supported);
  return first || (browser.length ? 'en' : 'es');
}

const browserAvailable = typeof window !== 'undefined' && typeof document !== 'undefined';
let saved;
let explicit;
if (browserAvailable) {
  explicit = new URLSearchParams(location.search).get('lang');
  try { saved = localStorage.getItem(LANGUAGE_KEY); } catch {}
  if (supported(explicit)) {
    try { localStorage.setItem(LANGUAGE_KEY, explicit); } catch {}
  }
}

export const language = chooseLanguage({
  explicit, saved,
  browser: browserAvailable ? navigator.languages?.length ? Array.from(navigator.languages) : [navigator.language].filter(Boolean) : [],
});

export function t(source, values = {}, target = language) {
  const translated = target === 'en' && Object.hasOwn(english, source) ? english[source] : source;
  return String(translated).replace(/\{(\w+)\}/g, (match, key) => Object.hasOwn(values, key) ? String(values[key]) : match);
}

export const projectLabel = project => t(project.title);
export const projectDescription = project => t(project.description);

export function withLanguage(href) {
  const url = new URL(href, location.href);
  if (url.origin === location.origin && /^(https?:)$/.test(url.protocol)) url.searchParams.set('lang', language);
  return url.href;
}

function retainLanguageLinks(){
  for(const a of document.querySelectorAll('a[href]')){const href=a.getAttribute('href');if(!href||href.startsWith('#'))continue;const url=new URL(href,location.href);if(url.origin===location.origin&&(!/\.[^/]+$/.test(url.pathname)||url.pathname.endsWith('.html')))a.href=withLanguage(href)}
}

function translateStatic() {
  document.documentElement.lang = language;
  if (language === 'es') return;
  document.title = t(document.title);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.parentElement?.closest('script,style,pre,code,template') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const key = node.nodeValue.trim();
    const text = t(key);
    if (key && text !== key) node.nodeValue = node.nodeValue.replace(key, text);
  }
  for (const element of document.querySelectorAll('[aria-label],[alt],[title],[placeholder]')) {
    for (const attr of ['aria-label', 'alt', 'title', 'placeholder']) {
      if (element.hasAttribute(attr)) element.setAttribute(attr, t(element.getAttribute(attr)));
    }
  }
  const description = document.querySelector('meta[name=description]');
  if (description) description.content = t(description.content);
}

function selectLanguage(value) {
  if (!supported(value)) return;
  try { localStorage.setItem(LANGUAGE_KEY, value); } catch {}
  const url = new URL(location.href);
  url.searchParams.set('lang', value);
  if (url.href !== location.href) location.assign(url.href);
}

function picker() {
  const group = document.createElement('div');
  group.className = 'language-picker';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', language === 'en' ? 'Portfolio language' : 'Idioma del portfolio');
  for (const [value, label, name] of [['es','ES','Español'], ['en','EN','English']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.lang = value;
    button.title = name;
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-pressed', String(value === language));
    button.addEventListener('click', () => selectLanguage(value));
    group.append(button);
  }
  return group;
}

function installPicker() {
  if (new URLSearchParams(location.search).get('embed') !== '1') {
    const header = document.querySelector('body > header');
    if (header) header.append(picker());
    else if (document.querySelector('#home')) document.querySelector('main')?.append(picker());
  }
  const toolbar = document.querySelector('.screen-menu');
  if (toolbar) toolbar.insertBefore(picker(), toolbar.querySelector('#close-computer'));
}

if (browserAvailable) {
  translateStatic();
  retainLanguageLinks();
  installPicker();
}
