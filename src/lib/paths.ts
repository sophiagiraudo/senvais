import type { Locale } from '../i18n/ui';

/** Site base path, always with a trailing slash (e.g. "/senvais/"). */
export const BASE = (import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + '/');

/** Internal link for a page path such as "work/prism/" in the given language. */
export const href = (locale: Locale, path = '') => BASE + (locale === 'es' ? 'es/' : '') + path;

/** Static asset in /public. */
export const asset = (path: string) => BASE + path.replace(/^\//, '');

/** Page path without base or language prefix, e.g. "work/prism/". */
export function pagePath(pathname: string) {
  let p = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  if (p.startsWith('es/') || p === 'es') p = p.slice(3);
  return p;
}

export const EMAIL = 'sophiagiraudo@gmail.com';
export const LINKEDIN = 'https://linkedin.com/in/sofia-giraudo';
export const GITHUB = 'https://github.com/sophiagiraudo';
/** Résumé PDF in /public, e.g. 'sofia-giraudo-resume.pdf'. Leave null until the file exists: the button only renders when set. */
export const RESUME: string | null = null;
