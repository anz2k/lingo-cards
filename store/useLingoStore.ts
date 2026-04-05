import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Card = {
  id: string;
  wordNative: string;
  wordTranslation: string;
  progress: number; // SRS interval level
  emoji?: string;
  lastReviewedAt?: number;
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

interface LingoState {
  profile: Profile | null;
  decks: Deck[];
  statistics: Statistics;
  
  // Actions
  setProfile: (profile: Profile) => void;
  updateProfile: (updates: Partial<Profile>) => void;
  
  addDeck: (deck: Omit<Deck, 'id'>) => void;
  updateDeck: (id: string, updates: Partial<Omit<Deck, 'id'>>) => void;
  deleteDeck: (id: string) => void;
  
  addCard: (deckId: string, card: Omit<Card, 'id' | 'progress'>) => void;
  updateCard: (deckId: string, cardId: string, updates: Partial<Card>) => void;
  deleteCard: (deckId: string, cardId: string) => void;
  
  updateStatistics: (stats: Partial<Statistics>) => void;
  recordAnswer: (deckId: string, cardId: string, isCorrect: boolean) => void;
}

export const getDueCards = (decks: Deck[]) => {
  const now = Date.now();
  const ONE_DAY = 24 * 60 * 60 * 1000;
  let dueCards: (Card & { deckId: string; language: string })[] = [];

  for (const deck of decks) {
    for (const card of deck.cards) {
      if (card.progress === 0) continue;

      const lastReview = card.lastReviewedAt || 0;
      let intervalDays = 1;
      if (card.progress === 1) intervalDays = 1;
      else if (card.progress === 2) intervalDays = 3;
      else if (card.progress === 3) intervalDays = 7;
      else intervalDays = 14;

      if (now - lastReview >= intervalDays * ONE_DAY) {
        dueCards.push({ ...card, deckId: deck.id, language: deck.language });
      }
    }
  }
  return dueCards.sort(() => Math.random() - 0.5).slice(0, 20); // Max 20 cards per day
};

export const useLingoStore = create<LingoState>()(
  persist(
    (set) => ({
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

      setProfile: (profile) => set({ profile }),
      
      updateProfile: (updates) => set((state) => ({
        profile: state.profile ? { ...state.profile, ...updates } : null
      })),

      addDeck: (deckData) => set((state) => ({
        decks: [...state.decks, { ...deckData, id: Date.now().toString() }]
      })),

      updateDeck: (id, updates) => set((state) => ({
        decks: state.decks.map(d => d.id === id ? { ...d, ...updates } : d)
      })),

      deleteDeck: (id) => set((state) => ({
        decks: state.decks.filter(d => d.id !== id)
      })),

      addCard: (deckId, cardData) => set((state) => ({
        decks: state.decks.map(d => {
          if (d.id === deckId) {
            return {
              ...d,
              cards: [...d.cards, { ...cardData, id: Date.now().toString(), progress: 0 }]
            };
          }
          return d;
        })
      })),

      updateCard: (deckId, cardId, updates) => set((state) => ({
        decks: state.decks.map(d => {
          if (d.id === deckId) {
            return {
              ...d,
              cards: d.cards.map(c => c.id === cardId ? { ...c, ...updates } : c)
            };
          }
          return d;
        })
      })),

      deleteCard: (deckId, cardId) => set((state) => ({
        decks: state.decks.map(d => {
          if (d.id === deckId) {
            return {
              ...d,
              cards: d.cards.filter(c => c.id !== cardId)
            };
          }
          return d;
        })
      })),

      updateStatistics: (stats) => set((state) => ({
        statistics: {
          ...state.statistics,
          ...stats,
        }
      })),

      recordAnswer: (deckId, cardId, isCorrect) => set((state) => {
        const newStats = { ...state.statistics };
        if (isCorrect) newStats.correctAnswers++;
        else newStats.wrongAnswers++;

        const newDecks = state.decks.map(d => {
          if (d.id === deckId) {
            const cards = d.cards.map(c => {
              if (c.id === cardId) {
                 if (isCorrect) {
                   return { ...c, progress: c.progress + 1, lastReviewedAt: Date.now() };
                 } else {
                   // Spaced repetition: reset or halve progress on wrong answer
                   return { ...c, progress: Math.max(0, c.progress - 1), lastReviewedAt: Date.now() };
                 }
              }
              return c;
            });
            // Update total learned. Let's say a word is "learned" if progress hits 3 for the first time.
            const card = cards.find(c => c.id === cardId);
            if (card && card.progress === 3 && isCorrect) {
              newStats.totalWordsLearned++;
            }
            return { ...d, cards };
          }
          return d;
        });

        return { decks: newDecks, statistics: newStats };
      }),
    }),
    {
      name: 'lingo-cards-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
