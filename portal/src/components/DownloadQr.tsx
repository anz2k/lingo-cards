'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface DownloadQrProps {
  url: string;
}

export function DownloadQr({ url }: DownloadQrProps) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!url) return;
    QRCode.toDataURL(url, { width: 220, margin: 2 })
      .then(setDataUrl)
      .catch(() => setDataUrl(''));
  }, [url]);

  if (!dataUrl) return null;

  return (
    <div className="flex flex-col items-center">
      <img
        src={dataUrl}
        alt="QR-kood LingoCards äpi allalaadimiseks"
        className="rounded-xl border border-slate-200 bg-white p-2"
      />
      <span className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Skanni telefoniga, et kohe alla laadida
      </span>
    </div>
  );
}
