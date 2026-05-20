import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { decodeDemoSession } from './lib/demo-auth'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const demoSession = decodeDemoSession(request.cookies.get('apotsa_demo_session')?.value)

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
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

  const { data: { user } } = demoSession ? { data: { user: demoSession } } : await supabase.auth.getUser()

  const publicRoutes = ['/', '/pricing', '/products', '/customers', '/about', '/invite', '/privacy', '/terms', '/security', '/dpa']
  const authRoutes = ['/sign-in', '/sign-up', '/auth']

  const isPublic = publicRoutes.some(r =>
    request.nextUrl.pathname === r ||
    request.nextUrl.pathname.startsWith(r + '/')
  )
  const isAuth = authRoutes.some(r =>
    request.nextUrl.pathname.startsWith(r)
  )

  if (user && isAuth && !request.nextUrl.pathname.startsWith('/auth/callback')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (!user && !isPublic && !isAuth) {
    return NextResponse.redirect(new URL('/sign-in', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
