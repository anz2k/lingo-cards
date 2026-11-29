import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemePreference } from '../constants/theme';
import { generateId } from '../utils/id';
import {
  applyAnswerToCard,
  computeDueCards,
  computeSessionCompletion,
  LEARNED_PROGRESS_THRESHOLD,
} from '../utils/srs';

export type Card = {
  id: string;
  wordNative: string;
  wordTranslation: string;
  progress: number; // SRS interval level
  learnedOnce?: boolean; // Prevents double-counting totalWordsLearned
  emoji?: string;
  lastReviewedAt?: number;
};

export type ReviewCard = Card & {
  deckId: string;
  language: string;
};

export type Deck = {
  id: string;
  title: string;
  language: string; // The target language to learn
  cards: Card[];
  lastPlayedAt?: number;
};

export type Profile = {
  id: string;
  name: string;
  nativeLanguage: string;
  learningLanguages: string[];
};

export type Statistics = {
  totalWordsLearned: number;
  correctAnswers: number;
  wrongAnswers: number;
  gamesPlayed: number;
  streak: number;
  lastStudiedDate?: string;
  badges: string[];
};

export type NewCardInput = Omit<Card, 'id' | 'progress' | 'learnedOnce'>;

interface LingoState {
  profile: Profile | null;
  decks: Deck[];
  statistics: Statistics;
  themePreference: ThemePreference;

  // Actions
  setProfile: (profile: Profile) => void;
  updateProfile: (updates: Partial<Profile>) => void;
  setThemePreference: (pref: ThemePreference) => void;
  resetAllData: () => void;

  addDeck: (deck: { title: string; language: string; cards: NewCardInput[] }) => string;
  updateDeck: (id: string, updates: Partial<Omit<Deck, 'id'>>) => void;
  deleteDeck: (id: string) => void;

  addCard: (deckId: string, card: NewCardInput) => void;
  updateCard: (deckId: string, cardId: string, updates: Partial<Card>) => void;
  deleteCard: (deckId: string, cardId: string) => void;

  updateStatistics: (stats: Partial<Statistics>) => void;
  recordAnswer: (deckId: string, cardId: string, isCorrect: boolean) => void;
  completeStudySession: (deckId?: string) => { unlockedBadges: string[] };
}

export const getDueCards = (decks: Deck[], limit = 20): ReviewCard[] => {
  return computeDueCards(decks, Date.now(), limit);
};

export const useLingoStore = create<LingoState>()(
  persist(
    (set, get) => ({
      profile: null,
      decks: [],
      themePreference: 'system',
      statistics: {
        totalWordsLearned: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        gamesPlayed: 0,
        streak: 0,
        badges: [],
      },

      setProfile: (profile) => set({ profile }),

      updateProfile: (updates) =>
        set((state) => ({
          profile: state.profile ? { ...state.profile, ...updates } : null,
        })),

      setThemePreference: (themePreference) => set({ themePreference }),

      resetAllData: () =>
        set({
          profile: null,
          decks: [],
          statistics: {
            totalWordsLearned: 0,
            correctAnswers: 0,
            wrongAnswers: 0,
            gamesPlayed: 0,
            streak: 0,
            badges: [],
          },
        }),

      addDeck: (deckData) => {
        const deckId = generateId();
        const cards: Card[] = deckData.cards.map((c) => ({
          id: generateId(),
          wordNative: c.wordNative,
          wordTranslation: c.wordTranslation,
          emoji: c.emoji,
          progress: 0,
          learnedOnce: false,
        }));

        set((state) => ({
          decks: [
            ...state.decks,
            {
              id: deckId,
              title: deckData.title,
              language: deckData.language,
              cards,
            },
          ],
        }));

        return deckId;
      },

      updateDeck: (id, updates) =>
        set((state) => ({
          decks: state.decks.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        })),

      deleteDeck: (id) =>
        set((state) => ({
          decks: state.decks.filter((d) => d.id !== id),
        })),

      addCard: (deckId, cardData) =>
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id === deckId) {
              return {
                ...d,
                cards: [
                  ...d.cards,
                  {
                    ...cardData,
                    id: generateId(),
                    progress: 0,
                    learnedOnce: false,
                  },
                ],
              };
            }
            return d;
          }),
        })),

      updateCard: (deckId, cardId, updates) =>
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id === deckId) {
              return {
                ...d,
                cards: d.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c)),
              };
            }
            return d;
          }),
        })),

      deleteCard: (deckId, cardId) =>
        set((state) => ({
          decks: state.decks.map((d) => {
            if (d.id === deckId) {
              return {
                ...d,
                cards: d.cards.filter((c) => c.id !== cardId),
              };
            }
            return d;
          }),
        })),

      updateStatistics: (stats) =>
        set((state) => ({
          statistics: {
            ...state.statistics,
            ...stats,
          },
        })),

      recordAnswer: (deckId, cardId, isCorrect) =>
        set((state) => {
          const newStats = { ...state.statistics };
          if (isCorrect) newStats.correctAnswers++;
          else newStats.wrongAnswers++;

          const newDecks = state.decks.map((d) => {
            if (d.id !== deckId) return d;

            const cards = d.cards.map((c) => {
              if (c.id !== cardId) return c;
              const { card, justLearned } = applyAnswerToCard(c, isCorrect);
              if (justLearned) {
                newStats.totalWordsLearned++;
              }
              return card;
            });

            return { ...d, cards };
          });

          return { decks: newDecks, statistics: newStats };
        }),

      completeStudySession: (deckId) => {
        const state = get();
        const stats = state.statistics;
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const completion = computeSessionCompletion({
          gamesPlayed: stats.gamesPlayed,
          totalWordsLearned: stats.totalWordsLearned,
          streak: stats.streak,
          lastStudiedDate: stats.lastStudiedDate,
          badges: stats.badges,
          todayStr,
          yesterdayStr,
        });

        set((curr) => ({
          statistics: {
            ...curr.statistics,
            gamesPlayed: completion.gamesPlayed,
            streak: completion.streak,
            lastStudiedDate: completion.lastStudiedDate,
            badges: completion.badges,
          },
          decks:
            deckId && deckId !== 'review'
              ? curr.decks.map((d) =>
                  d.id === deckId ? { ...d, lastPlayedAt: Date.now() } : d
                )
              : curr.decks,
        }));

        return { unlockedBadges: completion.unlockedBadges };
      },
    }),
    {
      name: 'lingo-cards-storage',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persistedState: unknown, version: number) => {
        if (version === 0 && persistedState && typeof persistedState === 'object') {
          const state = persistedState as Partial<LingoState>;
          const decks = Array.isArray(state.decks)
            ? state.decks.map((deck) => ({
                ...deck,
                cards: Array.isArray(deck.cards)
                  ? deck.cards.map((card) => ({
                      ...card,
                      learnedOnce: card.learnedOnce ?? card.progress >= LEARNED_PROGRESS_THRESHOLD,
                    }))
                  : [],
              }))
            : [];
          return { ...state, decks } as LingoState;
        }
        return persistedState as LingoState;
      },
    }
  )
);
