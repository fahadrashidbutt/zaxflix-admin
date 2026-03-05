import { NextResponse } from 'next/server'

export function middleware(request) {
  const token = request.cookies.get('token')?.value
  const { pathname } = request.nextUrl

  // Define public paths
  const publicPaths = ['/login', '/register']
  const isPublicPath = publicPaths.includes(pathname)

  // Basic token validation
  const isValidToken = token && token.split('.').length === 3

  // Handle login page
  if (pathname === '/login' || pathname === '/register') {
    // If user has valid token, redirect to dashboard
    if (isValidToken) {
      const dashboardUrl = new URL('/dashboard', request.url)
      return NextResponse.redirect(dashboardUrl)
    }
    return NextResponse.next()
  }

  // Handle protected routes
  if (!isValidToken) {
    // Store the original URL to redirect back after login
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    
    const response = NextResponse.redirect(loginUrl)
    // Clear any invalid token
    response.cookies.delete('token')
    return response
  }

  // Add security headers
  const response = NextResponse.next()
  
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}