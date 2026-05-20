export default function SecurityPage() {
  return (
    <section className="max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <div className="lp-kicker mb-5">Legal</div>
      <h1 className="lp-display" style={{ fontSize: 'clamp(38px, 6vw, 70px)', color: '#101522' }}>
        Security
      </h1>
      <p className="lp-copy mt-6 text-lg max-w-2xl">
        APOTSA uses access controls, encryption in transit, and operational monitoring to protect customer data.
      </p>
    </section>
  )
}