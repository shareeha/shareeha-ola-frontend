import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Generic HTTP clients and browser automation also power ad diagnostics.
const BLOCKED_BOT_REGEX = /petalbot|ahrefsbot|semrushbot|mj12bot|dotbot|dataforseobot|baiduspider|yandexbot|sogou|zoominfo|seekport|scrapy|beautifulsoup|httrack/i;
const AUTOMATION_REGEX = /python-requests|aiohttp|urllib|curl|wget|httpclient|phantomjs|puppeteer|playwright|selenium/i;
const PUBLIC_AD_PAGE = /^\/(?:all-products|routers|sim-cards|search|product\/[^/]+)?$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow Telegram Webhooks (bypass all bot protection for webhook callbacks)
  const isWebhookRequest = pathname.startsWith('/api/telegram/webhook');
  if (isWebhookRequest) {
    return NextResponse.next();
  }

  // Allow feeds (like TikTok catalog) and standard search engine discovery files
  const isFeedRequest =
    pathname.startsWith('/tiktok-catalog') ||
    pathname.startsWith('/api/feeds') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml';

  // Block aggressive commercial crawlers at the Edge, while allowing TikTok/ByteDance GET/HEAD verification
  const userAgent = request.headers.get('user-agent') || '';
  const isTikTokVerifier = /bytespider|tiktok|bytedance/i.test(userAgent) &&
    (request.method === 'GET' || request.method === 'HEAD');
  const publicRead = (request.method === 'GET' || request.method === 'HEAD') &&
    PUBLIC_AD_PAGE.test(pathname);
  if (!isFeedRequest && !isTikTokVerifier &&
      (BLOCKED_BOT_REGEX.test(userAgent) || (!publicRead && AUTOMATION_REGEX.test(userAgent)))) {
    return new NextResponse(null, { status: 403 });
  }

  // Block malicious paths
  const lowerPath = pathname.toLowerCase();
  if (
    lowerPath.endsWith('.php') ||
    lowerPath.endsWith('.asp') ||
    lowerPath.endsWith('.aspx') ||
    lowerPath.endsWith('.jsp') ||
    lowerPath.startsWith('/wp-') ||
    lowerPath.startsWith('/xmlrpc') ||
    lowerPath.startsWith('/phpmyadmin') ||
    lowerPath.startsWith('/.env') ||
    lowerPath.startsWith('/.git') ||
    lowerPath.startsWith('/cgi-bin')
  ) {
    return new NextResponse(null, { status: 404 });
  }

  // Maintenance mode redirect
  if (
    process.env.MAINTENANCE_MODE === 'true' &&
    pathname !== '/tiktok-catalog.xml' &&
    !pathname.startsWith('/maintenance') &&
    !pathname.startsWith('/api/')
  ) {
    return NextResponse.redirect(new URL('/maintenance', request.url));
  }

  // Next 15.5.28 checks the ID length before resolving an action. Keep its
  // not-found response, without invoking page rendering for malformed headers.
  if (request.method === 'POST' &&
      (/^\/(?:about|all-products|auth|routers|search|sim-cards)?$/.test(pathname) ||
       /^\/product\/[a-f0-9]{24}$/i.test(pathname))) {
    const action = request.headers.get('next-action');
    if (action !== null && action.length !== 42) {
      return new NextResponse('Server action not found.', {
        status: 404,
        headers: {
          'x-nextjs-action-not-found': '1',
          'Content-Type': 'text/plain',
          'Cache-Control': 'no-store',
        },
      });
    }
  }

  const response = NextResponse.next();

  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api/|favicon.ico|apple-icon.png|manifest.json|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|woff2?|ttf|otf|eot|pdf|lottie)).*)',
  ],
};