import { language } from './language.js?v=2';
import { CONSENT_KEY, readConsent, isPortfolioPage, hasPrivacySignal, shouldLoadAnalytics } from './analytics-policy.js?v=1';

// This is the public site beacon identifier provided by the owner, not an API or account credential.
const BEACON_ID = '2774493f1bbe4114a192f523b4a865c4';
const copy = {
  es: {
    title: 'Estadísticas de visitas',
    description: 'Cloudflare nos ayuda a medir las visitas y el rendimiento. Sin cookies de seguimiento.',
    more: 'Más información',
    reject: 'Rechazar',
    accept: 'Aceptar',
    close: 'Cerrar',
    settings: 'Privacidad y estadísticas',
    details: 'Responsable: Sonia Martínez. Las estadísticas opcionales de este portfolio se utilizan exclusivamente para conocer su audiencia y rendimiento. Si aceptas, Cloudflare Web Analytics recibe métricas de rendimiento, páginas visitadas y procedencia de las visitas; no crea perfiles individuales ni guarda cookies de seguimiento. Según Cloudflare, la dirección IP se descarta al recibir los datos. No se mide la actividad dentro de las demos ni los espacios privados.',
    preference: 'Tu elección se guarda únicamente en este navegador durante un máximo de 180 días. Puedes cambiarla en cualquier momento desde «Privacidad y estadísticas». Rechazar no limita el acceso al portfolio.',
    contact: 'Contacto de privacidad:',
    provider: 'Información de privacidad de Cloudflare',
    hosting: 'Información de privacidad del alojamiento GitHub',
    allowed: 'Estadísticas activadas.',
    denied: 'Estadísticas rechazadas.',
    signal: 'Tu navegador solicita privacidad reforzada; las estadísticas están desactivadas.',
  },
  en: {
    title: 'Visitor statistics',
    description: 'Cloudflare helps us measure visits and website performance. No tracking cookies.',
    more: 'More information',
    reject: 'Reject',
    accept: 'Accept',
    close: 'Close',
    settings: 'Privacy and statistics',
    details: 'Controller: Sonia Martínez. This optional portfolio analytics is used only to understand audience and performance. If you accept, Cloudflare Web Analytics receives performance metrics, page visits, and referral information; it does not build individual visitor profiles or store tracking cookies. According to Cloudflare, IP addresses are discarded when data is received. Activity inside the demos and private spaces is not measured.',
    preference: 'Your choice is stored only in this browser for up to 180 days. You can change it at any time using “Privacy and statistics”. Rejecting analytics does not restrict access to the portfolio.',
    contact: 'Privacy contact:',
    provider: 'Cloudflare privacy information',
    hosting: 'GitHub hosting privacy information',
    allowed: 'Analytics enabled.',
    denied: 'Analytics declined.',
    signal: 'Your browser requests enhanced privacy; analytics is disabled.',
  },
}[language];

function context() {
  return {
    hostname: location.hostname, pathname: location.pathname, search: location.search,
    topLevel: window.self === window.top,
    dnt: navigator.doNotTrack || window.doNotTrack,
    gpc: navigator.globalPrivacyControl === true,
  };
}

function getStoredConsent() {
  try { return readConsent(localStorage.getItem(CONSENT_KEY)); } catch { return null; }
}

function persistConsent(choice) {
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, at: Date.now() })); } catch {}
}

let loaded = false;
function loadBeacon(consent) {
  if (loaded || !shouldLoadAnalytics({ ...context(), consent })) return;
  loaded = true;
  const script = document.createElement('script');
  script.id = 'sonia-cloudflare-analytics';
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: BEACON_ID, spa: false }));
  document.head.append(script);
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function externalLink(label, href) {
  const a = element('a', label);
  a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}

function initAnalytics() {
  const page = context();
  if (!isPortfolioPage(page)) return;
  let consent = getStoredConsent();
  const blocked = hasPrivacySignal(page);
  const preference = element('button', copy.settings, 'analytics-settings');
  preference.type = 'button';
  preference.setAttribute('aria-controls', 'analytics-consent');
  preference.setAttribute('aria-expanded', 'false');
  const footer = document.querySelector('footer');
  (footer || document.querySelector('body > header') || document.body).append(preference);

  const panel = element('aside', '', 'analytics-consent');
  panel.id = 'analytics-consent';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'analytics-consent-title');
  const heading = element('h2', copy.title);
  heading.id = 'analytics-consent-title';
  const description = element('p', copy.description);
  const details = element('details', '', 'analytics-details');
  details.append(element('summary', copy.more));
  details.append(element('p', copy.details), element('p', copy.preference));
  const contact = element('p', copy.contact + ' ');
  const email = element('a', 'soniapdw@gmail.com'); email.href = 'mailto:soniapdw@gmail.com'; contact.append(email);
  const sources = element('p', '', 'analytics-sources');
  sources.append(
    externalLink(copy.provider, 'https://www.cloudflare.com/privacypolicy/'),
    externalLink(copy.hosting, 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement')
  );
  details.append(contact, sources);
  const status = element('p', '', 'analytics-status');
  status.setAttribute('role', 'status');
  const actions = element('div', '', 'analytics-actions');
  const reject = element('button', copy.reject), accept = element('button', copy.accept);
  reject.type = accept.type = 'button';
  accept.disabled = blocked;
  actions.append(reject, accept);
  panel.append(heading, description, details, status, actions);
  document.body.append(panel);

  function show() {
    status.textContent = blocked ? copy.signal : consent === 'accept' ? copy.allowed : consent === 'reject' ? copy.denied : '';
    panel.hidden = false;
    preference.setAttribute('aria-expanded', 'true');
  }
  function hide() {
    panel.hidden = true;
    preference.setAttribute('aria-expanded', 'false');
  }
  function select(choice) {
    if (choice === 'accept' && blocked) return;
    consent = choice;
    persistConsent(choice);
    hide();
    if (choice === 'accept') loadBeacon(choice);
    // A previously loaded third-party module cannot be fully unloaded; refresh after revoking.
    if (choice === 'reject' && loaded) location.reload();
  }
  reject.addEventListener('click', () => select('reject'));
  accept.addEventListener('click', () => select('accept'));
  preference.addEventListener('click', () => panel.hidden ? show() : hide());
  panel.addEventListener('keydown', event => { if (event.key === 'Escape') { hide(); preference.focus(); } });
  window.addEventListener('storage', event => {
    if (event.key === CONSENT_KEY && loaded && getStoredConsent() !== 'accept') location.reload();
  });
  if (consent === null && !blocked) show();
  else if (consent === 'accept') loadBeacon(consent);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') initAnalytics();
