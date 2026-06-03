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

  // API routes enforce their own auth (returning 401 JSON) and include public
  // endpoints like the Cashfree webhook — never edge-redirect them.
  const isApi = request.nextUrl.pathname.startsWith('/api')

  // Spend is a product app — auth lives on the hub. Send unauthenticated users
  // to the hub's sign-in with a `next` hint back to the page they wanted.
  if (!user && !isApi) {
    const hubUrl = process.env.NEXT_PUBLIC_HUB_URL || ''
    const nextPath = request.nextUrl.pathname + request.nextUrl.search
    return NextResponse.redirect(`${hubUrl}/sign-in?next=${encodeURIComponent(nextPath)}`)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
