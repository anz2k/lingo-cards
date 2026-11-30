import Link from 'next/link';
import { ArrowLeft, Download, Smartphone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { DownloadQr } from '@/components/DownloadQr';

export const dynamic = 'force-dynamic';

function isSafeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export default function DownloadPage() {
  const apkUrl = isSafeHttpUrl(process.env.NEXT_PUBLIC_ANDROID_APK_URL);
  const iosUrl = isSafeHttpUrl(process.env.NEXT_PUBLIC_IOS_DOWNLOAD_URL);
  const appVersion = (process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0').trim();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Tagasi portaali
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Laadi LingoCards äpp</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Versioon {appVersion} • Otseallalaadimine (ilma Play poeta)
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {apkUrl ? (
            <div className="flex flex-col items-center gap-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/20">
              <a
                href={apkUrl}
                download
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white shadow-sm hover:bg-emerald-700 sm:w-auto"
              >
                <Download className="h-5 w-5" />
                Laadi alla Androidile (.apk)
              </a>

              <DownloadQr url={apkUrl} />
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <p className="font-semibold">Androidi (.apk) allalaadimislink pole veel seadistatud.</p>
              <p className="mt-1">
                Lisa keskkonnamuutuja{' '}
                <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/60">
                  NEXT_PUBLIC_ANDROID_APK_URL
                </code>{' '}
                (nt GitHub Releases või EAS Build otselink), et allalaadimisnupp ja QR-kood
                aktiveeruksid.
              </p>
            </div>
          )}

          {iosUrl && (
            <a
              href={iosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              Ava iOS / TestFlight
            </a>
          )}
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Kuidas Androidi telefoni paigaldada?
          </h2>
          <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Vajuta ülal <strong>„Laadi alla Androidile (.apk)“</strong> või skanni QR-kood
                telefoniga.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Ava allalaaditud fail. Kui Android küsib luba, vali{' '}
                <strong>Seaded → Luba sellest allikast paigaldamine</strong> (see on tavapärane
                väljaspool Play poodi jagatavate äppide puhul).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Vajuta <strong>Paigalda</strong>, ava LingoCards ja laadi vanema/õpetaja pakid alla
                jagamiskoodiga!
              </span>
            </li>
          </ol>
        </div>
      </div>
    </main>
  );
}
