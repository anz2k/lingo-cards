import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAnswerToCard,
  computeDueCards,
  computeSessionCompletion,
  getIntervalDays,
  ONE_DAY_MS,
  type SrsCard,
} from '../utils/srs.ts';

describe('SRS domain logic', () => {
  it('computes expected SRS intervals by progress level', () => {
    assert.equal(getIntervalDays(1), 1);
    assert.equal(getIntervalDays(2), 3);
    assert.equal(getIntervalDays(3), 7);
    assert.equal(getIntervalDays(4), 14);
    assert.equal(getIntervalDays(10), 14);
  });

  it('counts a word as learned only once even if progress drops and recovers', () => {
    let card: SrsCard = {
      id: '1',
      wordNative: 'koer',
      wordTranslation: 'dog',
      progress: 2,
      learnedOnce: false,
    };

    const firstHit = applyAnswerToCard(card, true, 1000);
    assert.equal(firstHit.card.progress, 3);
    assert.equal(firstHit.card.learnedOnce, true);
    assert.equal(firstHit.justLearned, true);

    const dropped = applyAnswerToCard(firstHit.card, false, 2000);
    assert.equal(dropped.card.progress, 2);
    assert.equal(dropped.card.learnedOnce, true);
    assert.equal(dropped.justLearned, false);

    const secondHit = applyAnswerToCard(dropped.card, true, 3000);
    assert.equal(secondHit.card.progress, 3);
    assert.equal(secondHit.justLearned, false);
  });

  it('returns only due cards whose interval has elapsed and excludes progress 0', () => {
    const now = 100 * ONE_DAY_MS;
    const decks = [
      {
        id: 'd1',
        title: 'Test',
        language: 'inglise',
        cards: [
          { id: 'c0', wordNative: 'a', wordTranslation: 'a', progress: 0, lastReviewedAt: 0 },
          {
            id: 'c1-due',
            wordNative: 'b',
            wordTranslation: 'b',
            progress: 1,
            lastReviewedAt: now - ONE_DAY_MS,
          },
          {
            id: 'c2-not-due',
            wordNative: 'c',
            wordTranslation: 'c',
            progress: 2,
            lastReviewedAt: now - 2 * ONE_DAY_MS,
          },
          {
            id: 'c3-due',
            wordNative: 'd',
            wordTranslation: 'd',
            progress: 3,
            lastReviewedAt: now - 8 * ONE_DAY_MS,
          },
        ],
      },
    ];

    const due = computeDueCards(decks, now);
    const ids = due.map((c) => c.id).sort();
    assert.deepEqual(ids, ['c1-due', 'c3-due']);
  });

  it('computes streak increments and badge unlocks using >= thresholds', () => {
    const res = computeSessionCompletion({
      gamesPlayed: 5,
      totalWordsLearned: 12,
      streak: 2,
      lastStudiedDate: '2026-11-28',
      badges: [],
      todayStr: '2026-11-29',
      yesterdayStr: '2026-11-28',
    });

    assert.equal(res.gamesPlayed, 6);
    assert.equal(res.streak, 3);
    assert.deepEqual(res.unlockedBadges.sort(), ['10_words', '3_streak', '5_games']);
  });
});
