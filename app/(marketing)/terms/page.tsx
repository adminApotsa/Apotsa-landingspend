

const terms = [
  {
    title: 'Using the service',
    body: 'You may use APOTSA only for lawful business purposes and in accordance with your plan, our documentation, and applicable laws.',
  },
  {
    title: 'Accounts and access',
    body: 'You are responsible for keeping your account credentials secure and for actions taken under your account. Tell us promptly if you suspect unauthorized access.',
  },
  {
    title: 'Fees and payments',
    body: 'Paid plans, transaction fees, and payment timing are shown during checkout or in your agreement. Taxes may apply depending on your location and usage.',
  },
  {
    title: 'Limits and acceptable use',
    body: 'Do not misuse the platform, interfere with the service, attempt to bypass technical safeguards, or upload data that you are not authorized to process.',
  },
]

export default function TermsPage() {
  return (
    <section className="max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <div className="lp-kicker mb-5">Legal</div>
      <h1 className="lp-display" style={{ fontSize: 'clamp(38px, 6vw, 70px)', color: '#101522' }}>
        Terms of Service
      </h1>
      <p className="lp-copy mt-6 text-lg max-w-2xl">
        These terms govern your use of APOTSA, including the website, product, and related services.
      </p>

      <div className="mt-12 space-y-6">
        {terms.map((term) => (
          <article key={term.title} className="lp-panel rounded-[1.75rem] p-6 md:p-7">
            <h2 className="text-lg font-medium text-[#101522]">{term.title}</h2>
            <p className="lp-copy mt-3">{term.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 lp-panel rounded-[1.75rem] p-6 md:p-7">
        <h2 className="text-lg font-medium text-[#101522]">Questions</h2>
        <p className="lp-copy mt-3">
          Reach us at <a href="mailto:legal@apotsa.com" className="text-[#1747ff] hover:text-[#143ee0]">legal@apotsa.com</a> if you need a copy of the agreement or have a terms question.
        </p>
      </div>
    </section>
  )
}