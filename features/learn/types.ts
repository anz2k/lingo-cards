import type { Card, Deck } from '../../store/useLingoStore';

export type GameMode = 'simple' | 'multiple_choice' | 'text_input' | 'matching' | 'speech';
export type Goal = 'once' | 'correct_1';
export type Direction = 'native_to_target' | 'target_to_native';
export type FeedbackState = 'none' | 'correct' | 'incorrect';

export type StudyCard = Card & {
  deckId?: string;
  language?: string;
};

export type StudyDeck = Omit<Deck, 'cards'> & {
  cards: StudyCard[];
};

export const MATCHING_CHUNK_SIZE = 5;

export function normalizeForComparison(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '');
}
