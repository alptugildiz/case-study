import en from './en.js';
import tr from './tr.js';

const messages = { en, tr };

function getCurrentLang() {
  const lang = document.documentElement.lang || 'en';
  return lang.startsWith('tr') ? 'tr' : 'en';
}

export function t(path) {
  const lang = getCurrentLang();
  const keys = path.split('.');
  let result = messages[lang];

  for (const key of keys) {
    result = result?.[key];
  }
  return typeof result === 'string' ? result : '';
}
