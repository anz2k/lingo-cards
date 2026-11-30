import * as Speech from 'expo-speech';
import { resolveLanguageLocale } from '../constants/languages';

let cachedVoices: Speech.Voice[] | null = null;

function normalizeLocaleTag(tag: string): string {
  return tag.replace(/_/g, '-').toLowerCase();
}

async function getVoicesSafe(): Promise<Speech.Voice[]> {
  if (cachedVoices && cachedVoices.length > 0) {
    return cachedVoices;
  }
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (voices.length > 0) {
      cachedVoices = voices;
    }
    return voices;
  } catch {
    return [];
  }
}

/**
 * Speaks a word reliably across Android, iOS, and Web.
 * - Stops any stalled/in-progress utterance first.
 * - Matches against actually installed TTS voices so Android doesn't fail silently
 *   when a specific locale (e.g. et-EE) is not installed on the device.
 */
export async function speakWord(text: string, langName?: string): Promise<void> {
  const cleanText = text.trim();
  if (!cleanText) return;

  try {
    await Speech.stop();
  } catch {
    // Ignore stop errors
  }

  const targetLocale = resolveLanguageLocale(langName);
  const voices = await getVoicesSafe();

  let matchedLanguage: string | undefined;
  let matchedVoiceId: string | undefined;

  if (targetLocale && voices.length > 0) {
    const normalizedTarget = normalizeLocaleTag(targetLocale);
    const baseLang = normalizedTarget.split('-')[0];

    const exact = voices.find((v) => normalizeLocaleTag(v.language) === normalizedTarget);
    const prefixMatch =
      exact ?? voices.find((v) => normalizeLocaleTag(v.language).startsWith(`${baseLang}-`) || normalizeLocaleTag(v.language) === baseLang);

    if (prefixMatch) {
      matchedLanguage = prefixMatch.language;
      matchedVoiceId = prefixMatch.identifier;
    }
  } else if (targetLocale && voices.length === 0) {
    // Voices list unavailable (some Android engines report empty list initially) -> still try targetLocale
    matchedLanguage = targetLocale;
  }

  Speech.speak(cleanText, {
    ...(matchedLanguage ? { language: matchedLanguage } : {}),
    ...(matchedVoiceId ? { voice: matchedVoiceId } : {}),
    rate: 0.85,
    onError: () => {
      // Fallback: retry with device default voice without forcing a specific language/voice
      if (matchedLanguage || matchedVoiceId) {
        Speech.speak(cleanText, { rate: 0.85 });
      }
    },
  });
}
