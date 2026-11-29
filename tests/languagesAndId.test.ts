import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES, resolveLanguageLocale } from '../constants/languages.ts';
import { generateId, shuffleArray } from '../utils/id.ts';

describe('languages & id utilities', () => {
  it('resolves BCP-47 locale for every language in LANGUAGES', () => {
    for (const lang of LANGUAGES) {
      assert.equal(resolveLanguageLocale(lang.value), lang.locale);
      assert.equal(resolveLanguageLocale(lang.label), lang.locale);
    }
    assert.equal(resolveLanguageLocale('English'), 'en-US');
    assert.equal(resolveLanguageLocale('unknown-lang'), undefined);
  });

  it('generates unique IDs in rapid succession', () => {
    const ids = new Set(Array.from({ length: 500 }, () => generateId()));
    assert.equal(ids.size, 500);
  });

  it('shuffles array without mutating input or losing elements', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = shuffleArray(input);
    assert.deepEqual(input, [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), input);
  });
});
