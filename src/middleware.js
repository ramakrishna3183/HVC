import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { addSecurityHeaders, validateRequest, ipBlocklist } from './app/utils/security/rateLimiting';

// Define protected routes
const protectedRoutes = [
  '/admin',
  '/Userdashboard',
  '/schedule',
  '/trends',
  '/doctors',
  '/configure',
  '/roles-permission',
  '/report'
];

// Define admin-only routes
const adminOnlyRoutes = [
  '/admin',
  '/configure',
  '/roles-permission',
  '/report'
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Add security headers to all responses
  const response = NextResponse.next();
  addSecurityHeaders(response);
  
  // Validate request for suspicious patterns
  const validation = validateRequest(request);
  if (!validation.isValid) {
    console.log('🚨 Suspicious request detected:', validation.errors);
    
    // Get client IP
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    request.ip || 
                    'unknown';
    
    // Record suspicious activity
    ipBlocklist.recordSuspiciousActivity(clientIP, validation.errors.join(', '));
    
    // Block suspicious requests
    return new NextResponse('Forbidden', { status: 403 });
  }
  
  // Check if IP is blocked
  const clientIP = request.headers.get('x-forwarded-for') || 
                  request.headers.get('x-real-ip') || 
                  request.ip || 
                  'unknown';
  
  if (ipBlocklist.isIPBlocked(clientIP)) {
    console.log('🚫 Blocked IP attempting access:', clientIP);
    return new NextResponse('Access Denied', { status: 403 });
  }
  
  // Skip authentication for public routes
  if (pathname.startsWith('/login') || 
      pathname.startsWith('/register') || 
      pathname.startsWith('/api/auth') ||
      pathname.startsWith('/_next') ||
      pathname.startsWith('/favicon.ico') ||
      pathname === '/') {
    return response;
  }
  
  // Check if route requires authentication
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  if (isProtectedRoute) {
    try {
      // Get JWT token
      const token = await getToken({ 
        req: request, 
        secret: process.env.NEXTAUTH_SECRET 
      });
      
      // Check if user is authenticated
      if (!token) {
        console.log('🔒 Unauthenticated access attempt to:', pathname);
        return NextResponse.redirect(new URL('/login', request.url));
      }
      
      // Check if user account is deactivated
      if (token.status === 'deactivated') {
        console.log('🚫 Deactivated user attempting access:', token.email);
        return NextResponse.redirect(new URL('/login?error=AccountDeactivated', request.url));
      }
      
      // Check admin-only routes
      const isAdminRoute = adminOnlyRoutes.some(route => pathname.startsWith(route));
      
      if (isAdminRoute) {
        const isAdmin = token.role === 'admin' || token.email === 'admin@hvc.com';
        
        if (!isAdmin) {
          console.log('🚫 Non-admin attempting admin access:', token.email);
          return NextResponse.redirect(new URL('/Userdashboard', request.url));
        }
      }
      
      // Add user info to headers for API routes
      if (pathname.startsWith('/api/')) {
        response.headers.set('x-user-id', token.sub || token.id);
        response.headers.set('x-user-role', token.role);
        response.headers.set('x-user-email', token.email);
      }
      
    } catch (error) {
      console.error('❌ Middleware error:', error);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public|login|register).*)',
  ],
};
