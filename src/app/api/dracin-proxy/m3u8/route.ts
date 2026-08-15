import { NextResponse } from 'next/server';
import { getCutadCookie } from '@/lib/dracin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawPath = searchParams.get('path');

    if (!rawPath) {
      return NextResponse.json({ error: 'Missing path parameter' }, { status: 400 });
    }

    const cookie = await getCutadCookie();
    let targetUrl = rawPath;

    if (!rawPath.startsWith('http://') && !rawPath.startsWith('https://')) {
      const cleanPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
      targetUrl = `https://www.cutad.web.id${cleanPath}`;
    }

    const clientUA = request.headers.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent': clientUA,
        'Cookie': cookie,
        'Referer': 'https://www.cutad.web.id/'
      },
      cache: 'no-store'
    });

    if (!res.ok) {
      return NextResponse.json({ error: `Upstream error ${res.status}` }, { status: res.status });
    }

    const m3u8Text = await res.text();
    const parsedTarget = new URL(targetUrl);
    const baseUrlPath = parsedTarget.pathname.substring(0, parsedTarget.pathname.lastIndexOf('/') + 1);

    const rewrittenM3u8 = m3u8Text.split('\n').map(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        return line;
      }
      
      let fullTsUrl = trimmed;
      if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
        if (trimmed.startsWith('/')) {
          fullTsUrl = `${parsedTarget.origin}${trimmed}`;
        } else {
          fullTsUrl = `${parsedTarget.origin}${baseUrlPath}${trimmed}`;
        }
      }

      const b64 = Buffer.from(fullTsUrl).toString('base64');
      return `/api/dracin-proxy/ts?u=${encodeURIComponent(b64)}`;
    }).join('\n');

    return new NextResponse(rewrittenM3u8, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.apple.mpegurl',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache'
      }
    });
  } catch (error) {
    console.error('Error in m3u8 proxy:', error);
    return NextResponse.json({ error: 'Failed to proxy m3u8' }, { status: 500 });
  }
}
