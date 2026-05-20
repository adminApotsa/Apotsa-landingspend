const companies = [
  'BRIGHTWAVE', 'NEXOVA', 'STACKMINT', 'ZEPHYR CO', 'LUMINOS',
  'CRAFTNODE', 'VELTRIX', 'OPENPEAK', 'SWIFTLANE', 'KOVA',
]

function Logo({ name }: { name: string }) {
  return (
    <div
      className="shrink-0 px-10 flex items-center"
      style={{
        fontSize: '13px',
        fontWeight: 400,
        letterSpacing: '0.18em',
        color: '#3d3b38',
        whiteSpace: 'nowrap',
      }}
    >
      {name}
    </div>
  )
}

export function LogoMarquee() {
  const doubled = [...companies, ...companies]

  return (
    <section
      className="py-16 overflow-hidden"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10 mb-10">
        <p className="text-center text-xs uppercase tracking-widest" style={{ color: '#3d3b38' }}>
          Trusted by finance teams at
        </p>
      </div>

      <div className="flex" style={{ width: 'max-content' }}>
        <div className="flex lp-marquee">
          {doubled.map((name, i) => (
            <Logo key={i} name={name} />
          ))}
        </div>
      </div>
    </section>
  )
}
