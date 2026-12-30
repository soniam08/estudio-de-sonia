// Analytics applies only to first-level, public portfolio pages, never to demos or embeds.
export const CONSENT_KEY = 'sonia-portfolio-analytics-consent-v1';
export const CONSENT_TTL = 180 * 24 * 60 * 60 * 1000;
const routes = new Set([
  '/estudio-de-sonia/', '/estudio-de-sonia/index.html',
  '/estudio-de-sonia/proyectos/', '/estudio-de-sonia/proyectos/index.html',
  '/estudio-de-sonia/sala/', '/estudio-de-sonia/sala/index.html',
  '/estudio-de-sonia/contacto/', '/estudio-de-sonia/contacto/index.html',
  '/estudio-de-sonia/proyectos/smart-economato/', '/estudio-de-sonia/proyectos/smart-economato/index.html',
]);

export function isPortfolioPage({ hostname, pathname, topLevel, search = '' }) {
  const params = new URLSearchParams(search);
  return topLevel && hostname === 'soniam08.github.io' && routes.has(pathname) &&
    params.get('embed') !== '1' && params.get('preview') !== '1';
}

export function readConsent(raw, now = Date.now()) {
  try {
    const data = JSON.parse(raw);
    if (!data || !['accept', 'reject'].includes(data.choice) || !Number.isFinite(data.at) ||
        data.at > now || now - data.at >= CONSENT_TTL) return null;
    return data.choice;
  } catch { return null; }
}

export function hasPrivacySignal({ dnt, gpc }) {
  return gpc === true || dnt === '1' || dnt === 'yes' || dnt === 1;
}

export function shouldLoadAnalytics(context) {
  return isPortfolioPage(context) && context.consent === 'accept' && !hasPrivacySignal(context);
}
