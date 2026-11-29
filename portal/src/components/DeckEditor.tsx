'use client';

import { useState } from 'react';
import { Sparkles, Camera, Plus, Trash2, Save, ArrowLeft, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { LANGUAGES, PortalCardInput, PortalDeck } from '@/lib/types';

interface DeckEditorProps {
  userId: string;
  initialDeck?: PortalDeck | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function DeckEditor({ userId, initialDeck, onSaved, onCancel }: DeckEditorProps) {
  const [title, setTitle] = useState(initialDeck?.title ?? '');
  const [language, setLanguage] = useState(initialDeck?.language ?? 'inglise');
  const [nativeLanguage, setNativeLanguage] = useState('eesti');
  const [cards, setCards] = useState<PortalCardInput[]>(
    initialDeck?.cards?.map((c) => ({
      id: c.id,
      wordNative: c.word_native,
      wordTranslation: c.word_translation,
      emoji: c.emoji ?? '',
    })) ?? [{ wordNative: '', wordTranslation: '', emoji: '' }]
  );

  // AI generator state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiCount, setAiCount] = useState(12);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [generating, setGenerating] = useState(false);

  // Save state
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('prompt', aiPrompt);
      formData.append('nativeLanguage', nativeLanguage);
      formData.append('targetLanguage', language);
      formData.append('count', String(aiCount));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const res = await fetch('/api/generate-deck', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI genereerimine ebaõnnestus.');
      }

      if (!title.trim() && data.title) {
        setTitle(data.title);
      }

      const existingNonEmpty = cards.filter(
        (c) => c.wordNative.trim() || c.wordTranslation.trim()
      );
      setCards([...existingNonEmpty, ...(data.cards ?? [])]);
      setAiPrompt('');
      setImageFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI genereerimine ebaõnnestus.');
    } finally {
      setGenerating(false);
    }
  };

  const updateCardField = (index: number, field: keyof PortalCardInput, value: string) => {
    setCards((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  };

  const addEmptyRow = () => {
    setCards((prev) => [...prev, { wordNative: '', wordTranslation: '', emoji: '' }]);
  };

  const removeRow = (index: number) => {
    setCards((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const cleanTitle = title.trim();
    const cleanCards = cards
      .map((c) => ({
        wordNative: c.wordNative.trim(),
        wordTranslation: c.wordTranslation.trim(),
        emoji: c.emoji?.trim() || null,
      }))
      .filter((c) => c.wordNative && c.wordTranslation);

    if (!cleanTitle) {
      setError('Sisesta paki nimi.');
      return;
    }

    if (cleanCards.length === 0) {
      setError('Lisa pakki vähemalt üks sõnapaar.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      let deckId = initialDeck?.id;

      if (deckId) {
        const { error: updateErr } = await supabase
          .from('decks')
          .update({ title: cleanTitle, language })
          .eq('id', deckId);
        if (updateErr) throw updateErr;

        const { error: delErr } = await supabase.from('cards').delete().eq('deck_id', deckId);
        if (delErr) throw delErr;
      } else {
        const { data: created, error: insertErr } = await supabase
          .from('decks')
          .insert({
            owner_id: userId,
            title: cleanTitle,
            language,
          })
          .select('id')
          .single();
        if (insertErr) throw insertErr;
        deckId = created.id;
      }

      const { error: cardsErr } = await supabase.from('cards').insert(
        cleanCards.map((c, idx) => ({
          deck_id: deckId,
          word_native: c.wordNative,
          word_translation: c.wordTranslation,
          emoji: c.emoji,
          position: idx,
        }))
      );
      if (cardsErr) throw cardsErr;

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Salvestamine ebaõnnestus.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Tagasi pakkide juurde
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Salvesta pakk
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Deck metadata */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium">Paki nimi</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="nt 4. klass Unit 3 — Loomad"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Õpitav keel</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gemini AI Generator */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-6 dark:border-blue-900/60 dark:bg-blue-950/20">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base font-bold">Genereeri sõnad AI abiga (tekst või õpiku foto)</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <textarea
              rows={2}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="nt: 15 igapäevast köögisõna 9-aastasele lapsele, või jäta tühjaks kui lisad õpiku foto..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Emakeel:
              </label>
              <select
                value={nativeLanguage}
                onChange={(e) => setNativeLanguage(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Sõnade arv:
              </label>
              <input
                type="number"
                min={3}
                max={40}
                value={aiCount}
                onChange={(e) => setAiCount(Number(e.target.value) || 12)}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-blue-400 bg-white px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:bg-slate-900 dark:text-blue-300">
            <Camera className="h-4 w-4" />
            {imageFile ? `Foto: ${imageFile.name}` : 'Lisa õpiku / töövihiku foto (JPG/PNG)'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            />
          </label>

          <button
            type="button"
            disabled={generating || (!aiPrompt.trim() && !imageFile)}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {generating ? 'Genereerin...' : 'Genereeri sõnad'}
          </button>
        </div>
      </div>

      {/* Manual card list */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold">Kaardid ({cards.length})</h2>
          <button
            type="button"
            onClick={addEmptyRow}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <Plus className="h-4 w-4" />
            Lisa rida
          </button>
        </div>

        <div className="space-y-2">
          {cards.map((card, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="text"
                value={card.emoji ?? ''}
                onChange={(e) => updateCardField(index, 'emoji', e.target.value)}
                placeholder="🐶"
                maxLength={16}
                className="w-14 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-center text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                value={card.wordNative}
                onChange={(e) => updateCardField(index, 'wordNative', e.target.value)}
                placeholder="Sõna emakeeles"
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                value={card.wordTranslation}
                onChange={(e) => updateCardField(index, 'wordTranslation', e.target.value)}
                placeholder={`Tõlge (${language})`}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <button
                type="button"
                onClick={() => removeRow(index)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                aria-label="Kustuta rida"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
