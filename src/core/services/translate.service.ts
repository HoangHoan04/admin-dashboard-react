import { BehaviorSubject } from '../utils/subject';

/**
 * Framework-agnostic port of the Angular `TranslateService` (@ngx-translate) setup:
 *  - same loader as `CustomTranslateLoader` (reads ./i18n/manifest.json then merges every file)
 *  - `instant(key, params)` returns the key itself when a translation is missing (ngx-translate behaviour)
 *  - `{{param}}` interpolation
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dict = Record<string, any>;

export type Lang = 'vi' | 'en';

export interface TranslateState {
  lang: Lang;
  translations: Dict;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deepMerge(target: any, source: any): any {
  if (!target) return source;
  if (!source) return target;
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      if (!target[key]) target[key] = {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return (await res.json()) as T;
}

async function getTranslation(lang: string): Promise<Dict> {
  let files: string[] = [];
  try {
    files = await getJson<string[]>('/i18n/manifest.json');
  } catch {
    console.error('Failed to load i18n manifest.json, falling back to empty translation.');
    files = [];
  }
  if (!files || files.length === 0) return {};
  const responses = await Promise.all(
    files.map((file) =>
      getJson<Dict>(`/i18n/${lang}/${file}`).catch(() => {
        console.warn(`Translation file not found: ./i18n/${lang}/${file}`);
        return {};
      }),
    ),
  );
  return responses.reduce((acc, res) => deepMerge(acc, res), {});
}

function lookup(dict: Dict, key: string): unknown {
  if (key in dict) return dict[key];
  return key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Dict)) return (acc as Dict)[part];
    return undefined;
  }, dict);
}

function interpolate(text: string, params?: Record<string, unknown>): string {
  if (!params) return text;
  return text.replace(/{{\s*([\w.]+)\s*}}/g, (match, name: string) => {
    const v = lookup(params as Dict, name);
    return v === undefined || v === null ? match : String(v);
  });
}

class TranslateService {
  private cache: Partial<Record<Lang, Dict>> = {};
  private pending: Partial<Record<Lang, Promise<Dict>>> = {};

  readonly state$ = new BehaviorSubject<TranslateState>({ lang: 'vi', translations: {} });

  get currentLang(): Lang {
    return this.state$.value.lang;
  }

  /** Loads (once) and switches to the given language. */
  use(lang: Lang): Promise<void> {
    const cached = this.cache[lang];
    if (cached) {
      this.state$.next({ lang, translations: cached });
      return Promise.resolve();
    }
    if (!this.pending[lang]) {
      this.pending[lang] = getTranslation(lang).then((dict) => {
        this.cache[lang] = dict;
        return dict;
      });
    }
    return this.pending[lang]!.then((dict) => {
      this.state$.next({ lang, translations: dict });
    });
  }

  instant(key: string, params?: Record<string, unknown>): string {
    if (!key) return key;
    const value = lookup(this.state$.value.translations, key);
    if (typeof value === 'string') return interpolate(value, params);
    if (value === undefined || value === null) return key;
    return String(value);
  }
}

export const translateService = new TranslateService();
