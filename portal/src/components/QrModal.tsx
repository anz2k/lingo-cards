'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, X } from 'lucide-react';

interface QrModalProps {
  title: string;
  shareCode: string;
  onClose: () => void;
}

export function QrModal({ title, shareCode, onClose }: QrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const payload = `lingocards://import?code=${encodeURIComponent(shareCode)}`;
    QRCode.toDataURL(payload, { width: 260, margin: 2 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [shareCode]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Jaga pakki: {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Sulge"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
          Laps saab LingoCards äpis avada <strong>Impordi</strong> vaate ja sisestada selle
          jagamiskoodi:
        </p>

        <div className="mb-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
          <span className="font-mono text-2xl font-bold tracking-widest text-blue-600 dark:text-blue-400">
            {shareCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Kopeeritud' : 'Kopeeri'}
          </button>
        </div>

        {qrDataUrl ? (
          <div className="flex flex-col items-center">
            <img
              src={qrDataUrl}
              alt={`QR-kood pakile ${title}`}
              className="rounded-xl border border-slate-200 bg-white p-2"
            />
            <span className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              QR-kood klassis tahvlil näitamiseks või kiireks jagamiseks
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
