import type { NewCardInput } from '../store/useLingoStore';

export interface PrebuiltDeck {
  id: string;
  title: string;
  language: string;
  description: string;
  icon: string;
  cards: NewCardInput[];
}

export const PREBUILT_DECKS: PrebuiltDeck[] = [
  {
    id: 'deck_animals_en',
    title: 'Loomad (Animals)',
    language: 'inglise',
    description: '10 põhilist looma, mis peaks selge olema.',
    icon: '🐶',
    cards: [
      { wordNative: 'koer', wordTranslation: 'dog', emoji: '🐶' },
      { wordNative: 'kass', wordTranslation: 'cat', emoji: '🐱' },
      { wordNative: 'hiir', wordTranslation: 'mouse', emoji: '🐭' },
      { wordNative: 'lind', wordTranslation: 'bird', emoji: '🐦' },
      { wordNative: 'kala', wordTranslation: 'fish', emoji: '🐟' },
      { wordNative: 'hobune', wordTranslation: 'horse', emoji: '🐴' },
      { wordNative: 'lammas', wordTranslation: 'sheep', emoji: '🐑' },
      { wordNative: 'lehm', wordTranslation: 'cow', emoji: '🐮' },
      { wordNative: 'siga', wordTranslation: 'pig', emoji: '🐷' },
      { wordNative: 'elevant', wordTranslation: 'elephant', emoji: '🐘' },
    ],
  },
  {
    id: 'deck_colors_es',
    title: 'Värvid (Colores)',
    language: 'hispaania',
    description: 'Maailm on värviline! Õpi need selgeks.',
    icon: '🎨',
    cards: [
      { wordNative: 'punane', wordTranslation: 'rojo', emoji: '🔴' },
      { wordNative: 'sinine', wordTranslation: 'azul', emoji: '🔵' },
      { wordNative: 'kollane', wordTranslation: 'amarillo', emoji: '🟡' },
      { wordNative: 'roheline', wordTranslation: 'verde', emoji: '🟢' },
      { wordNative: 'must', wordTranslation: 'negro', emoji: '⚫' },
      { wordNative: 'valge', wordTranslation: 'blanco', emoji: '⚪' },
      { wordNative: 'pruun', wordTranslation: 'marrón', emoji: '🟤' },
    ],
  },
  {
    id: 'deck_food_de',
    title: 'Toit (Essen)',
    language: 'saksa',
    description: 'Et kõht poleks tühi ja oskaks küsida.',
    icon: '🍔',
    cards: [
      { wordNative: 'vesi', wordTranslation: 'Wasser', emoji: '💧' },
      { wordNative: 'leib', wordTranslation: 'Brot', emoji: '🍞' },
      { wordNative: 'õun', wordTranslation: 'Apfel', emoji: '🍎' },
      { wordNative: 'juust', wordTranslation: 'Käse', emoji: '🧀' },
      { wordNative: 'piim', wordTranslation: 'Milch', emoji: '🥛' },
      { wordNative: 'muna', wordTranslation: 'Ei', emoji: '🥚' },
    ],
  },
  {
    id: 'deck_family_fr',
    title: 'Perekond (Famille)',
    language: 'prantsuse',
    description: 'Perekonnaliikmed prantsusepäraselt.',
    icon: '👨‍👩‍👧',
    cards: [
      { wordNative: 'ema', wordTranslation: 'mère', emoji: '👩' },
      { wordNative: 'isa', wordTranslation: 'père', emoji: '👨' },
      { wordNative: 'vend', wordTranslation: 'frère', emoji: '👦' },
      { wordNative: 'õde', wordTranslation: 'sœur', emoji: '👧' },
      { wordNative: 'vanaema', wordTranslation: 'grand-mère', emoji: '👵' },
      { wordNative: 'vanaisa', wordTranslation: 'grand-père', emoji: '👴' },
    ],
  },
];
