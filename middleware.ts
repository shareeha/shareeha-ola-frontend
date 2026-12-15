import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Block known aggressive scrapers and automated code/image scraping tools
const BLOCKED_BOT_REGEX = /bytespider|petalbot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|dataforseobot|baiduspider|yandexbot|sogou|zoominfo|seekport|python-requests|aiohttp|scrapy|urllib|curl|wget|httpclient|phantomjs|headlesschrome|puppeteer|playwright|selenium|beautifulsoup|httrack/i;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow feeds (like TikTok catalog) and standard search engine discovery files
  const isFeedRequest =
    pathname.startsWith('/tiktok-catalog') ||
    pathname.startsWith('/api/feeds') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml';

  // Block aggressive commercial crawlers instantly at the Edge
  const userAgent = request.headers.get('user-agent') || '';
  if (!isFeedRequest && BLOCKED_BOT_REGEX.test(userAgent)) {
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