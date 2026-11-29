export interface LanguageOption {
  label: string;
  value: string;
  locale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { label: 'Eesti', value: 'eesti', locale: 'et-EE' },
  { label: 'Inglise', value: 'inglise', locale: 'en-US' },
  { label: 'Hispaania', value: 'hispaania', locale: 'es-ES' },
  { label: 'Saksa', value: 'saksa', locale: 'de-DE' },
  { label: 'Prantsuse', value: 'prantsuse', locale: 'fr-FR' },
  { label: 'Vene', value: 'vene', locale: 'ru-RU' },
  { label: 'Soome', value: 'soome', locale: 'fi-FI' },
  { label: 'Rootsi', value: 'rootsi', locale: 'sv-SE' },
  { label: 'Itaalia', value: 'itaalia', locale: 'it-IT' },
  { label: 'Jaapani', value: 'jaapani', locale: 'ja-JP' },
];

const FALLBACK_LOCALE_MATCHERS: [string[], string][] = [
  [['inglis', 'english'], 'en-US'],
  [['hispaan', 'espan', 'spanish'], 'es-ES'],
  [['saksa', 'german', 'deutsch'], 'de-DE'],
  [['eesti', 'estonian'], 'et-EE'],
  [['prantsus', 'french', 'français'], 'fr-FR'],
  [['vene', 'russian'], 'ru-RU'],
  [['soome', 'finnish', 'suomi'], 'fi-FI'],
  [['rootsi', 'swedish', 'svenska'], 'sv-SE'],
  [['itaalia', 'italian'], 'it-IT'],
  [['jaapan', 'japanese'], 'ja-JP'],
];

export function resolveLanguageLocale(langName?: string): string | undefined {
  if (!langName) return undefined;
  const normalized = langName.trim().toLowerCase();

  const exact = LANGUAGES.find(
    (l) => l.value === normalized || l.label.toLowerCase() === normalized
  );
  if (exact) return exact.locale;

  for (const [keywords, locale] of FALLBACK_LOCALE_MATCHERS) {
    if (keywords.some((kw) => normalized.includes(kw))) {
      return locale;
    }
  }

  return undefined;
}
