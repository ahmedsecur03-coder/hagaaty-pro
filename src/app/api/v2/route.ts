import { NextRequest, NextResponse } from 'next/server';

const SUPPORTED_ACTIONS = ['services', 'balance', 'add', 'status', 'refill', 'cancel'] as const;

async function parsePayload(req: NextRequest): Promise<Record<string, string>> {
  const params: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => {
    params[k] = v;
  });

  if (req.method === 'POST') {
    const contentType = req.headers.get('content-type') || '';
    try {
      if (contentType.includes('application/json')) {
        const body = await req.json();
        if (body && typeof body === 'object') {
          for (const [k, v] of Object.entries(body)) {
            params[k] = String(v ?? '');
          }
        }
      } else if (
        contentType.includes('application/x-www-form-urlencoded') ||
        contentType.includes('multipart/form-data')
      ) {
        const formData = await req.formData();
        formData.forEach((v, k) => {
          params[k] = String(v);
        });
      }
    } catch {
      // Ignore malformed body and fall through to validation
    }
  }
  return params;
}

export async function GET(req: NextRequest) {
  return handleApi(req);
}

export async function POST(req: NextRequest) {
  return handleApi(req);
}

async function handleApi(req: NextRequest) {
  const params = await parsePayload(req);
  const { key, action } = params;

  if (!key) {
    return NextResponse.json(
      {
        status: 'ok',
        service: 'Hagaaty SMM API v2',
        endpoint: 'https://smm.hagaaty.pro/api/v2',
        docs: 'https://smm.hagaaty.pro/dashboard/api',
        supported_actions: SUPPORTED_ACTIONS,
        error: 'API key is required (pass `key` and `action`).',
      },
      { status: 401 }
    );
  }

  if (!action || !SUPPORTED_ACTIONS.includes(action as (typeof SUPPORTED_ACTIONS)[number])) {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  if (action === 'services') {
    return NextResponse.json(
      {
        error:
          'Connect your Firebase Admin credentials (FIREBASE_SERVICE_ACCOUNT) in Vercel to serve live services via API v2.',
      },
      { status: 503 }
    );
  }

  if (action === 'balance') {
    return NextResponse.json(
      {
        error:
          'Connect your Firebase Admin credentials (FIREBASE_SERVICE_ACCOUNT) in Vercel to authenticate API keys.',
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    {
      error: `Action "${action}" requires server-side API key validation via FIREBASE_SERVICE_ACCOUNT.`,
    },
    { status: 503 }
  );
}
