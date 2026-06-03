'use client'

import Cal, { getCalApi } from '@calcom/embed-react'
import { useEffect } from 'react'
import { CAL_LINK, CAL_NAMESPACE } from '@/components/BookDemoButton'

// Full inline Cal.com calendar for the /demo page (the landing uses the popup).
export function DemoCalendar() {
  useEffect(() => {
    ;(async () => {
      const cal = await getCalApi({ namespace: CAL_NAMESPACE })
      cal('ui', {
        theme: 'light',
        cssVarsPerTheme: { light: { 'cal-brand': '#1747ff' }, dark: { 'cal-brand': '#1747ff' } },
        hideEventTypeDetails: false,
        layout: 'month_view',
      })
    })()
  }, [])

  return (
    <Cal
      namespace={CAL_NAMESPACE}
      calLink={CAL_LINK}
      style={{ width: '100%', height: '660px', overflow: 'scroll' }}
      config={{ layout: 'month_view', theme: 'light' }}
    />
  )
}
