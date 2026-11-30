import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const userRequestTimestamps = new Map<string, number[]>();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const timestamps = (userRequestTimestamps.get(userId) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    userRequestTimestamps.set(userId, timestamps);
    return true;
  }
  timestamps.push(now);
  userRequestTimestamps.set(userId, timestamps);
  return false;
}

interface GeneratedCard {
  wordNative: string;
  wordTranslation: string;
  emoji?: string;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY ei ole serveris seadistatud.' },
      { status: 503 }
    );
  }

  // Require authenticated parent/teacher
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: 'AI generaatori kasutamiseks logi esmalt sisse.' },
      { status: 401 }
    );
  }

  if (isRateLimited(user.id)) {
    return NextResponse.json(
      { error: 'Liiga palju päringuid. Proovi minuti pärast uuesti.' },
      { status: 429 }
    );
  }

  try {
    const formData = await request.formData();
    const prompt = String(formData.get('prompt') ?? '').trim();
    const nativeLanguage = String(formData.get('nativeLanguage') ?? 'eesti').trim();
    const targetLanguage = String(formData.get('targetLanguage') ?? 'inglise').trim();
    const countRaw = Number(formData.get('count') ?? 12);
    const count = Number.isFinite(countRaw) ? Math.min(Math.max(Math.round(countRaw), 3), 40) : 12;
    const imageFile = formData.get('image');

    const hasImage = imageFile instanceof File && imageFile.size > 0;

    if (!prompt && !hasImage) {
      return NextResponse.json(
        { error: 'Sisesta teema/juhis või lae üles foto õpikulehest.' },
        { status: 400 }
      );
    }

    if (prompt.length > 1000) {
      return NextResponse.json(
        { error: 'Juhis on liiga pikk (max 1000 märki).' },
        { status: 400 }
      );
    }

    const parts: (
      | { text: string }
      | { inlineData: { data: string; mimeType: string } }
    )[] = [];

    if (hasImage) {
      if (imageFile.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: 'Pilt on liiga suur (maksimaalselt 5 MB).' },
          { status: 400 }
        );
      }
      if (!ALLOWED_MIME_TYPES.has(imageFile.type)) {
        return NextResponse.json(
          { error: 'Toetatud on ainult JPG, PNG ja WebP pildid.' },
          { status: 400 }
        );
      }

      const arrayBuffer = await imageFile.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      parts.push({
        inlineData: {
          data: base64,
          mimeType: imageFile.type,
        },
      });
    }

    const systemInstructions = [
      'Sa oled keeleõppe assistent, kes koostab lastele sobivaid, täpseid ja selgeid sõnakaardipakke.',
      `Emakeel (wordNative): ${nativeLanguage}.`,
      `Õpitav keel (wordTranslation): ${targetLanguage}.`,
      hasImage
        ? 'Loe pildilt (nt õpiku või töövihiku lehelt) välja kõik selgelt loetavad sõnapaarid või sõnad ja tõlgi need õigesse keelde. Kui pildil on lisaks kasutaja juhis, järgi seda.'
        : `Koosta täpselt ${count} eakohast ja kasulikku sõnapaari kasutaja antud teemal.`,
      'Lisa igale kaardile üks sobiv emoji (kui sobib, muidu jäta tühjaks).',
      'Sisu peab olema rangelt lapsesõbralik, korrektse õigekirjaga ja ilma dubleeritud sõnadeta.',
      prompt ? `Kasutaja juhis: ${prompt}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    parts.push({ text: systemInstructions });

    const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: 15_000 } });
    const primaryModel = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
    const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite';

    const generateWithRetry = async (modelName: string, attempts = 1) => {
      let lastError: unknown;
      for (let i = 0; i < attempts; i++) {
        try {
          return await ai.models.generateContent({
            model: modelName,
            contents: [{ role: 'user', parts }],
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: 'Lühike ja selge paki pealkiri emakeeles (max 60 märki)',
                  },
                  cards: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        wordNative: { type: Type.STRING },
                        wordTranslation: { type: Type.STRING },
                        emoji: { type: Type.STRING },
                      },
                      required: ['wordNative', 'wordTranslation'],
                    },
                  },
                },
                required: ['title', 'cards'],
              },
            },
          });
        } catch (err) {
          lastError = err;
          const status = (err as { status?: number })?.status;
          if (status !== 503 && status !== 429) {
            throw err;
          }
          if (i < attempts - 1) {
            await new Promise((resolve) => setTimeout(resolve, 1200));
          }
        }
      }
      throw lastError;
    };

    let response;
    try {
      response = await generateWithRetry(primaryModel, 1);
    } catch (primaryErr) {
      const status = (primaryErr as { status?: number })?.status;
      const shouldFallback = status === undefined || status === 503 || status === 429 || status === 404;
      if (shouldFallback && fallbackModel && fallbackModel !== primaryModel) {
        response = await generateWithRetry(fallbackModel, 1);
      } else {
        throw primaryErr;
      }
    }

    const rawText = response.text;
    if (!rawText) {
      return NextResponse.json(
        { error: 'AI ei tagastanud vastust. Proovi uuesti.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as { title?: unknown; cards?: unknown };
    if (typeof parsed.title !== 'string' || !Array.isArray(parsed.cards)) {
      return NextResponse.json(
        { error: 'AI vastuse formaat oli vigane.' },
        { status: 502 }
      );
    }

    const cleanCards: GeneratedCard[] = parsed.cards
      .filter(
        (c): c is Record<string, unknown> =>
          typeof c === 'object' &&
          c !== null &&
          typeof (c as Record<string, unknown>).wordNative === 'string' &&
          typeof (c as Record<string, unknown>).wordTranslation === 'string'
      )
      .map((c) => ({
        wordNative: String(c.wordNative).trim().slice(0, 200),
        wordTranslation: String(c.wordTranslation).trim().slice(0, 200),
        emoji: typeof c.emoji === 'string' ? c.emoji.trim().slice(0, 16) : undefined,
      }))
      .filter((c) => c.wordNative.length > 0 && c.wordTranslation.length > 0)
      .slice(0, 50);

    return NextResponse.json({
      title: parsed.title.trim().slice(0, 100) || 'Uus AI pakk',
      language: targetLanguage,
      cards: cleanCards,
    });
  } catch (err) {
    console.error('AI deck generation error:', err);
    const status = (err as { status?: number })?.status;
    if (status === 503) {
      return NextResponse.json(
        { error: 'Gemini AI on hetkel ajutiselt ülekoormatud (503). Proovi mõne sekundi pärast uuesti.' },
        { status: 503 }
      );
    }
    if (status === 429) {
      return NextResponse.json(
        { error: 'Gemini API tasuta kvoot on hetkel täis (429). Proovi minuti pärast uuesti.' },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: 'Paki genereerimine ebaõnnestus. Kontrolli GEMINI_API_KEY seadistust.' },
      { status: 500 }
    );
  }
}
