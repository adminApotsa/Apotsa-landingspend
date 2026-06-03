'use client'

import { getCalApi } from '@calcom/embed-react'
import { useCallback, useEffect } from 'react'

// APOTSA's Cal.com booking. namespace/link/layout come straight from the
// embed snippet configured in Cal (event type "book-demo", 30-minute).
export const CAL_LINK = 'apotsa/demo'
export const CAL_NAMESPACE = 'demo'
const CAL_LAYOUT = 'month_view'

// Initialise the embed once. getCalApi memoises per namespace, so calling this
// from several buttons on the same page just reconfigures the one instance.
function useCalInit() {
  useEffect(() => {
    let active = true
    ;(async () => {
      const cal = await getCalApi({ namespace: CAL_NAMESPACE })
      if (active)
        cal('ui', {
          theme: 'light',
          cssVarsPerTheme: { light: { 'cal-brand': '#1747ff' }, dark: { 'cal-brand': '#1747ff' } },
          hideEventTypeDetails: false,
          layout: CAL_LAYOUT,
        })
    })()
    return () => {
      active = false
    }
  }, [])
}

/**
 * Imperative opener — for a hero email field that should pre-fill the booking.
 * Returns `openDemo(email?)` which opens the Cal modal with the email pre-filled.
 */
export function useCalDemo() {
  useCalInit()
  return useCallback(async (email?: string) => {
    const cal = await getCalApi({ namespace: CAL_NAMESPACE })
    cal('modal', {
      calLink: CAL_LINK,
      config: { layout: CAL_LAYOUT, theme: 'light', ...(email ? { email } : {}) },
    })
  }, [])
}

/**
 * "See a demo" button. Cal's declarative data-attributes open the booking popup
 * on click — no extra wiring. className/children are passed through so it adopts
 * the surrounding button styles.
 */
export function BookDemoButton({
  className,
  children,
  onClick,
}: {
  className?: string
  children: React.ReactNode
  onClick?: () => void
}) {
  useCalInit()
  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      data-cal-namespace={CAL_NAMESPACE}
      data-cal-link={CAL_LINK}
      data-cal-config={JSON.stringify({ layout: CAL_LAYOUT, theme: 'light' })}
    >
      {children}
    </button>
  )
}
