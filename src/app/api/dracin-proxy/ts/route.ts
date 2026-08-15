import { NextResponse } from 'next/server';
import { getCutadCookie } from '@/lib/dracin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const uB64 = searchParams.get('u');

    if (!uB64) {
      return NextResponse.json({ error: 'Missing u parameter' }, { status: 400 });
    }

    let targetUrl = '';
    try {
      targetUrl = Buffer.from(uB64, 'base64').toString('utf-8');
    } catch {
      return NextResponse.json({ error: 'Invalid b64 parameter' }, { status: 400 });
    }

    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      return NextResponse.json({ error: 'Invalid target URL' }, { status: 400 });
    }

    const isCutadDomain = targetUrl.includes('cutad.web.id');
    const headers: Record<string, string> = {
      'User-Agent': request.headers.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    };

    if (isCutadDomain) {
      headers['Cookie'] = await getCutadCookie();
      headers['Referer'] = 'https://www.cutad.web.id/';
    }

    const res = await fetch(targetUrl, { headers, cache: 'no-store' });

    if (!res.ok) {
      return NextResponse.json({ error: `Upstream error ${res.status}` }, { status: res.status });
    }

    const contentType = res.headers.get('content-type') || 'video/mp2t';
    const buffer = await res.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=86400'
      }
    });
  } catch (error) {
    console.error('Error in ts proxy:', error);
    return NextResponse.json({ error: 'Failed to proxy media segment' }, { status: 500 });
  }
}
