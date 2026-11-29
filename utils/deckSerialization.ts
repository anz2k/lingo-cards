import type { Card, Deck } from '../store/useLingoStore';

export const IMPORT_LIMITS = {
  MAX_JSON_BYTES: 100 * 1024, // 100 KB
  MAX_TITLE_LENGTH: 100,
  MAX_LANGUAGE_LENGTH: 50,
  MAX_CARDS: 500,
  MAX_WORD_LENGTH: 200,
  MAX_EMOJI_LENGTH: 16, // Allows compound grapheme emojis (e.g. ZWJ sequences)
} as const;

export interface ExportableCard {
  wordNative: string;
  wordTranslation: string;
  emoji?: string;
}

export interface ExportableDeck {
  schemaVersion: 1;
  title: string;
  language: string;
  cards: ExportableCard[];
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Strips personal progress, timestamps, and internal IDs before sharing a deck.
 */
export function serializeDeckForExport(deck: Deck): string {
  const payload: ExportableDeck = {
    schemaVersion: 1,
    title: deck.title,
    language: deck.language,
    cards: deck.cards.map((card: Card) => ({
      wordNative: card.wordNative,
      wordTranslation: card.wordTranslation,
      ...(card.emoji ? { emoji: card.emoji } : {}),
    })),
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Strictly parses and validates untrusted JSON deck input.
 */
export function parseAndValidateDeckImport(
  rawInput: string
): ValidationResult<Omit<ExportableDeck, 'schemaVersion'>> {
  const trimmedInput = rawInput.trim();
  if (!trimmedInput) {
    return { ok: false, error: 'Sisend on tühi. Kleebi paki JSON andmed.' };
  }

  if (trimmedInput.length > IMPORT_LIMITS.MAX_JSON_BYTES) {
    return {
      ok: false,
      error: `Imporditav tekst on liiga suur (maksimaalselt ${Math.round(IMPORT_LIMITS.MAX_JSON_BYTES / 1024)} KB).`,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmedInput);
  } catch {
    return {
      ok: false,
      error: 'Imporditav tekst ei ole korrektne JSON formaat.',
    };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'JSON peab olema objekt.' };
  }

  if (typeof parsed.title !== 'string' || !parsed.title.trim()) {
    return { ok: false, error: 'Paki nimi ("title") puudub või ei ole tekst.' };
  }
  const title = parsed.title.trim();
  if (title.length > IMPORT_LIMITS.MAX_TITLE_LENGTH) {
    return {
      ok: false,
      error: `Paki nimi on liiga pikk (maksimaalselt ${IMPORT_LIMITS.MAX_TITLE_LENGTH} märki).`,
    };
  }

  if (typeof parsed.language !== 'string' || !parsed.language.trim()) {
    return { ok: false, error: 'Paki keel ("language") puudub või ei ole tekst.' };
  }
  const language = parsed.language.trim();
  if (language.length > IMPORT_LIMITS.MAX_LANGUAGE_LENGTH) {
    return {
      ok: false,
      error: `Keele nimi on liiga pikk (maksimaalselt ${IMPORT_LIMITS.MAX_LANGUAGE_LENGTH} märki).`,
    };
  }

  if (!Array.isArray(parsed.cards)) {
    return { ok: false, error: 'Kaartide nimekiri ("cards") puudub või ei ole massiiv.' };
  }

  if (parsed.cards.length > IMPORT_LIMITS.MAX_CARDS) {
    return {
      ok: false,
      error: `Pakis võib olla maksimaalselt ${IMPORT_LIMITS.MAX_CARDS} kaarti.`,
    };
  }

  const validatedCards: ExportableCard[] = [];
  for (let i = 0; i < parsed.cards.length; i++) {
    const rawCard = parsed.cards[i];
    if (!isPlainObject(rawCard)) {
      return { ok: false, error: `Kaart #${i + 1} ei ole korrektne objekt.` };
    }

    if (typeof rawCard.wordNative !== 'string' || !rawCard.wordNative.trim()) {
      return {
        ok: false,
        error: `Kaardi #${i + 1} väli "wordNative" puudub või ei ole tekst.`,
      };
    }

    if (typeof rawCard.wordTranslation !== 'string' || !rawCard.wordTranslation.trim()) {
      return {
        ok: false,
        error: `Kaardi #${i + 1} väli "wordTranslation" puudub või ei ole tekst.`,
      };
    }

    const wordNative = rawCard.wordNative.trim();
    const wordTranslation = rawCard.wordTranslation.trim();

    if (
      wordNative.length > IMPORT_LIMITS.MAX_WORD_LENGTH ||
      wordTranslation.length > IMPORT_LIMITS.MAX_WORD_LENGTH
    ) {
      return {
        ok: false,
        error: `Kaardi #${i + 1} tekst on liiga pikk (maksimaalselt ${IMPORT_LIMITS.MAX_WORD_LENGTH} märki).`,
      };
    }

    let emoji: string | undefined;
    if (rawCard.emoji !== undefined && rawCard.emoji !== null) {
      if (typeof rawCard.emoji !== 'string') {
        return {
          ok: false,
          error: `Kaardi #${i + 1} väli "emoji" peab olema tekst.`,
        };
      }
      const trimmedEmoji = rawCard.emoji.trim();
      if (trimmedEmoji.length > IMPORT_LIMITS.MAX_EMOJI_LENGTH) {
        return {
          ok: false,
          error: `Kaardi #${i + 1} emoji on liiga pikk.`,
        };
      }
      if (trimmedEmoji) {
        emoji = trimmedEmoji;
      }
    }

    validatedCards.push({
      wordNative,
      wordTranslation,
      ...(emoji ? { emoji } : {}),
    });
  }

  return {
    ok: true,
    data: {
      title,
      language,
      cards: validatedCards,
    },
  };
}
