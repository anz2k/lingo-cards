import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  IMPORT_LIMITS,
  parseAndValidateDeckImport,
  serializeDeckForExport,
} from '../utils/deckSerialization.ts';

describe('deckSerialization', () => {
  it('strips personal progress, timestamps, and internal IDs when exporting', () => {
    const exported = serializeDeckForExport({
      id: 'deck-secret-1',
      title: 'Loomad',
      language: 'inglise',
      lastPlayedAt: 1700000000000,
      cards: [
        {
          id: 'card-1',
          wordNative: 'koer',
          wordTranslation: 'dog',
          progress: 4,
          learnedOnce: true,
          lastReviewedAt: 1700000000000,
          emoji: '🐶',
        },
        {
          id: 'card-2',
          wordNative: 'kass',
          wordTranslation: 'cat',
          progress: 0,
        },
      ],
    });

    const parsed = JSON.parse(exported);
    assert.equal(parsed.schemaVersion, 1);
    assert.equal(parsed.id, undefined);
    assert.equal(parsed.lastPlayedAt, undefined);
    assert.deepEqual(parsed.cards, [
      { wordNative: 'koer', wordTranslation: 'dog', emoji: '🐶' },
      { wordNative: 'kass', wordTranslation: 'cat' },
    ]);
  });

  it('validates and trims a valid deck JSON payload', () => {
    const raw = JSON.stringify({
      title: '  Värvid  ',
      language: ' hispaania ',
      cards: [{ wordNative: ' punane ', wordTranslation: ' rojo ', emoji: '🔴' }],
    });

    const result = parseAndValidateDeckImport(raw);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.title, 'Värvid');
      assert.equal(result.data.language, 'hispaania');
      assert.deepEqual(result.data.cards, [
        { wordNative: 'punane', wordTranslation: 'rojo', emoji: '🔴' },
      ]);
    }
  });

  it('rejects empty, malformed, oversized, or wrong-typed JSON', () => {
    assert.equal(parseAndValidateDeckImport('').ok, false);
    assert.equal(parseAndValidateDeckImport('{not valid json').ok, false);
    assert.equal(parseAndValidateDeckImport('[]').ok, false);
    assert.equal(
      parseAndValidateDeckImport('x'.repeat(IMPORT_LIMITS.MAX_JSON_BYTES + 1)).ok,
      false
    );
    assert.equal(
      parseAndValidateDeckImport(
        JSON.stringify({ title: 123, language: 'inglise', cards: [] })
      ).ok,
      false
    );
    assert.equal(
      parseAndValidateDeckImport(
        JSON.stringify({
          title: 'Test',
          language: 'inglise',
          cards: [null],
        })
      ).ok,
      false
    );
    assert.equal(
      parseAndValidateDeckImport(
        JSON.stringify({
          title: 'Test',
          language: 'inglise',
          cards: [{ wordNative: 'koer', wordTranslation: 42 }],
        })
      ).ok,
      false
    );
  });

  it('rejects decks exceeding MAX_CARDS', () => {
    const tooManyCards = Array.from({ length: IMPORT_LIMITS.MAX_CARDS + 1 }, (_, i) => ({
      wordNative: `w${i}`,
      wordTranslation: `t${i}`,
    }));
    const result = parseAndValidateDeckImport(
      JSON.stringify({ title: 'Big', language: 'inglise', cards: tooManyCards })
    );
    assert.equal(result.ok, false);
  });
});
