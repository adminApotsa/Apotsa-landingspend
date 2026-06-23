import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: {
        domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN || undefined,
      },
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Marketing pages + the invite-acceptance page are public; everything else
  // (launcher, onboarding) requires a session.
  const publicRoutes = ['/', '/pricing', '/products', '/customers', '/about', '/demo', '/invite', '/privacy', '/terms', '/security', '/dpa']
  const authRoutes = ['/sign-in', '/sign-up', '/auth', '/forgot-password']

  const isPublic = publicRoutes.some(r =>
    request.nextUrl.pathname === r ||
    request.nextUrl.pathname.startsWith(r + '/')
  )
  const isAuth = authRoutes.some(r =>
    request.nextUrl.pathname.startsWith(r)
  )
  // API routes enforce their own auth (returning 401 JSON) — never edge-redirect
  // them to the HTML sign-in page.
  const isApi = request.nextUrl.pathname.startsWith('/api')

  if (user && isAuth && !request.nextUrl.pathname.startsWith('/auth/callback')) {
    return NextResponse.redirect(new URL('/launcher', request.url))
  }

  if (!user && !isPublic && !isAuth && !isApi) {
    return NextResponse.redirect(new URL('/sign-in', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
