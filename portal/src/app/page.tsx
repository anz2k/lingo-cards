import { createServerSupabaseClient } from '@/lib/supabase/server';
import { AuthForm } from '@/components/AuthForm';
import { PortalDashboard } from '@/components/PortalDashboard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const isConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!isConfigured) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center p-6">
        <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm dark:border-amber-900 dark:bg-slate-900">
          <h1 className="text-xl font-bold">LingoCards Portaal vajab seadistamist</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Kopeeri <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">portal/.env.example</code>{' '}
            failiks <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">portal/.env.local</code>{' '}
            ja lisa sinna oma uue Supabase projekti võtmed ning <code>GEMINI_API_KEY</code>.
          </p>
        </div>
      </main>
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <AuthForm />;
  }

  return <PortalDashboard userId={user.id} userEmail={user.email ?? ''} />;
}
