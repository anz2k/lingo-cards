export const LANGUAGES = [
  { label: 'Eesti', value: 'eesti' },
  { label: 'Inglise', value: 'inglise' },
  { label: 'Hispaania', value: 'hispaania' },
  { label: 'Saksa', value: 'saksa' },
  { label: 'Prantsuse', value: 'prantsuse' },
  { label: 'Vene', value: 'vene' },
  { label: 'Soome', value: 'soome' },
  { label: 'Rootsi', value: 'rootsi' },
  { label: 'Itaalia', value: 'itaalia' },
  { label: 'Jaapani', value: 'jaapani' },
] as const;

export interface PortalCardInput {
  id?: string;
  wordNative: string;
  wordTranslation: string;
  emoji?: string;
}

export interface PortalDeck {
  id: string;
  title: string;
  language: string;
  share_code: string;
  is_shareable: boolean;
  created_at: string;
  updated_at: string;
  cards?: {
    id: string;
    word_native: string;
    word_translation: string;
    emoji: string | null;
    position: number;
  }[];
}
