import { shuffleArray } from './id.ts';

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;
export const LEARNED_PROGRESS_THRESHOLD = 3;

export interface SrsCard {
  id: string;
  wordNative: string;
  wordTranslation: string;
  progress: number;
  learnedOnce?: boolean;
  emoji?: string;
  lastReviewedAt?: number;
}

export interface SrsDeck<TCard extends SrsCard = SrsCard> {
  id: string;
  title: string;
  language: string;
  cards: TCard[];
  lastPlayedAt?: number;
}

export function getIntervalDays(progress: number): number {
  if (progress <= 1) return 1;
  if (progress === 2) return 3;
  if (progress === 3) return 7;
  return 14;
}

export function applyAnswerToCard<TCard extends SrsCard>(
  card: TCard,
  isCorrect: boolean,
  now = Date.now()
): { card: TCard; justLearned: boolean } {
  if (isCorrect) {
    const nextProgress = card.progress + 1;
    const justLearned = !card.learnedOnce && nextProgress >= LEARNED_PROGRESS_THRESHOLD;
    return {
      card: {
        ...card,
        progress: nextProgress,
        learnedOnce: Boolean(card.learnedOnce || justLearned),
        lastReviewedAt: now,
      },
      justLearned,
    };
  }

  return {
    card: {
      ...card,
      progress: Math.max(0, card.progress - 1),
      lastReviewedAt: now,
    },
    justLearned: false,
  };
}

export function computeDueCards<TCard extends SrsCard>(
  decks: SrsDeck<TCard>[],
  now = Date.now(),
  limit = 20
): (TCard & { deckId: string; language: string })[] {
  const dueCards: (TCard & { deckId: string; language: string })[] = [];

  for (const deck of decks) {
    for (const card of deck.cards) {
      if (card.progress === 0) continue;

      const lastReview = card.lastReviewedAt || 0;
      const intervalDays = getIntervalDays(card.progress);

      if (now - lastReview >= intervalDays * ONE_DAY_MS) {
        dueCards.push({ ...card, deckId: deck.id, language: deck.language });
      }
    }
  }

  return shuffleArray(dueCards).slice(0, limit);
}

export function computeSessionCompletion(params: {
  gamesPlayed: number;
  totalWordsLearned: number;
  streak: number;
  lastStudiedDate?: string;
  badges: string[];
  todayStr: string;
  yesterdayStr: string;
}): {
  gamesPlayed: number;
  streak: number;
  lastStudiedDate: string;
  badges: string[];
  unlockedBadges: string[];
} {
  let newStreak = params.streak || 0;
  if (params.lastStudiedDate !== params.todayStr) {
    newStreak = params.lastStudiedDate === params.yesterdayStr ? newStreak + 1 : 1;
  }

  const nextGamesPlayed = params.gamesPlayed + 1;
  const existingBadges = params.badges || [];
  const unlockedBadges: string[] = [];

  if (nextGamesPlayed >= 5 && !existingBadges.includes('5_games')) {
    unlockedBadges.push('5_games');
  }
  if (params.totalWordsLearned >= 10 && !existingBadges.includes('10_words')) {
    unlockedBadges.push('10_words');
  }
  if (newStreak >= 3 && !existingBadges.includes('3_streak')) {
    unlockedBadges.push('3_streak');
  }

  return {
    gamesPlayed: nextGamesPlayed,
    streak: newStreak,
    lastStudiedDate: params.todayStr,
    badges: [...existingBadges, ...unlockedBadges],
    unlockedBadges,
  };
}
