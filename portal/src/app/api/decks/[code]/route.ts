import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SHARE_CODE_REGEX = /^[A-Z0-9-]{4,16}$/;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalizedCode = decodeURIComponent(code || '').trim().toUpperCase();

  if (!SHARE_CODE_REGEX.test(normalizedCode)) {
    return NextResponse.json(
      { error: 'Vigane jagamiskoodi formaat.' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return NextResponse.json(
      { error: 'Serveri andmebaasi seadistus puudub.' },
      { status: 503, headers: CORS_HEADERS }
    );
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase.rpc('get_deck_by_share_code', {
    p_code: normalizedCode,
  });

  if (error) {
    return NextResponse.json(
      { error: 'Paki laadimine ebaõnnestus.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: `Koodiga "${normalizedCode}" pakki ei leitud.` },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(data, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
    },
  });
}
