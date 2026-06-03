const stats = [
  { value: '₹2.4L', label: 'avg ITC recovered annually' },
  { value: '10×', label: 'faster month-end close' },
  { value: '95%', label: 'GSTR-2B auto-match rate' },
  { value: '10 sec', label: 'UPI payout settlement' },
  { value: '500+', label: 'finance teams on waitlist' },
  { value: '4.9★', label: 'average rating from pilots' },
]

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex items-center gap-10 shrink-0 px-10">
      <div className="flex items-baseline gap-3">
        <span
          style={{
            fontSize: '28px',
            fontWeight: 300,
            letterSpacing: '-0.03em',
            color: '#f5f3f0',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </span>
        <span
          style={{
            fontSize: '13px',
            fontWeight: 300,
            color: '#5c5855',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </span>
      </div>
      <div
        className="w-px h-5 shrink-0"
        style={{ background: 'rgba(255,255,255,0.08)' }}
      />
    </div>
  )
}

export function StatsTicker() {
  const doubled = [...stats, ...stats]

  return (
    <section
      className="py-12 overflow-hidden"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="flex" style={{ width: 'max-content' }}>
        <div className="flex lp-marquee-fast">
          {doubled.map((s, i) => (
            <StatItem key={i} value={s.value} label={s.label} />
          ))}
        </div>
      </div>
    </section>
  )
}
