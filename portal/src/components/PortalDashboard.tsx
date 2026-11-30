'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, QrCode, Pencil, Trash2, LogOut, Sparkles, Smartphone } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { PortalDeck } from '@/lib/types';
import { DeckEditor } from './DeckEditor';
import { QrModal } from './QrModal';

interface PortalDashboardProps {
  userId: string;
  userEmail: string;
}

export function PortalDashboard({ userId, userEmail }: PortalDashboardProps) {
  const [decks, setDecks] = useState<PortalDeck[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDeck, setEditingDeck] = useState<PortalDeck | null | 'new'>(null);
  const [qrDeck, setQrDeck] = useState<PortalDeck | null>(null);

  const loadDecks = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('decks')
      .select('*, cards(id, word_native, word_translation, emoji, position)')
      .order('updated_at', { ascending: false });

    const sorted = ((data as PortalDeck[]) ?? []).map((d) => ({
      ...d,
      cards: [...(d.cards ?? [])].sort((a, b) => a.position - b.position),
    }));
    setDecks(sorted);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDecks();
  }, [loadDecks]);

  const handleDelete = async (deck: PortalDeck) => {
    if (!window.confirm(`Kas kustutada pakk "${deck.title}"?`)) return;
    const supabase = createClient();
    await supabase.from('decks').delete().eq('id', deck.id);
    loadDecks();
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">LingoCards Portaal</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/download"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-950"
            >
              <Smartphone className="h-4 w-4" />
              Laadi äpp
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              Logi välja
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {editingDeck !== null ? (
          <DeckEditor
            userId={userId}
            initialDeck={editingDeck === 'new' ? null : editingDeck}
            onSaved={() => {
              setEditingDeck(null);
              loadDecks();
            }}
            onCancel={() => setEditingDeck(null)}
          />
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Minu kaardipakid</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Loo pakke AI abiga ja jaga lühikoodiga laste telefonidesse.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDeck('new')}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Uus pakk
              </button>
            </div>

            {loading ? (
              <p className="py-12 text-center text-sm text-slate-500">Laadin pakke...</p>
            ) : decks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
                <p className="text-base font-semibold">Sul pole veel ühtegi pakki.</p>
                <p className="mt-1 text-sm text-slate-500">
                  Vajuta &quot;Uus pakk&quot; ja proovi AI-generaatorit või õpiku foto skannimist!
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {decks.map((deck) => (
                  <div
                    key={deck.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold">{deck.title}</h3>
                        <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          {deck.language}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {deck.cards?.length ?? 0} kaarti • Kood:{' '}
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                          {deck.share_code}
                        </span>
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setQrDeck(deck)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                      >
                        <QrCode className="h-4 w-4" />
                        Jaga / QR
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingDeck(deck)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          aria-label="Muuda pakki"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(deck)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                          aria-label="Kustuta pakk"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {qrDeck && (
        <QrModal
          title={qrDeck.title}
          shareCode={qrDeck.share_code}
          onClose={() => setQrDeck(null)}
        />
      )}
    </div>
  );
}
