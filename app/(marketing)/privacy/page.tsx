import Link from 'next/link'

const sections = [
  {
    title: 'What we collect',
    body: 'We collect the information needed to provide the product, support your account, and improve the service. This may include contact details, company information, uploaded documents, transaction data, and usage events.',
  },
  {
    title: 'How we use it',
    body: 'We use data to operate the platform, verify transactions, detect fraud, send product updates, and comply with legal and tax obligations. We do not sell your personal data.',
  },
  {
    title: 'Sharing and processors',
    body: 'We share data only with vendors that help us run APOTSA, such as hosting, analytics, messaging, payment, and support providers. They are bound to process data only on our instructions.',
  },
  {
    title: 'Retention and security',
    body: 'We retain information for as long as needed to provide the service and meet legal requirements. We use access controls, encryption in transit, and operational safeguards to protect customer data.',
  },
]

export default function PrivacyPage() {
  return (
    <section className="max-w-4xl mx-auto px-6 md:px-10 py-20 md:py-28">
      <div className="lp-kicker mb-5">Legal</div>
      <h1 className="lp-display" style={{ fontSize: 'clamp(38px, 6vw, 70px)', color: '#101522' }}>
        Privacy Policy
      </h1>
      <p className="lp-copy mt-6 text-lg max-w-2xl">
        This policy explains how APOTSA collects, uses, and protects information when you use our website and platform.
      </p>

      <div className="mt-12 space-y-6">
        {sections.map((section) => (
          <article key={section.title} className="lp-panel rounded-[1.75rem] p-6 md:p-7">
            <h2 className="text-lg font-medium text-[#101522]">{section.title}</h2>
            <p className="lp-copy mt-3">{section.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 lp-panel rounded-[1.75rem] p-6 md:p-7">
        <h2 className="text-lg font-medium text-[#101522]">Contact</h2>
        <p className="lp-copy mt-3">
          If you have a privacy request or a question about this policy, email us at{' '}
          <Link href="mailto:privacy@apotsa.com" className="text-[#1747ff] hover:text-[#143ee0]">
            privacy@apotsa.com
          </Link>
          .
        </p>
      </div>
    </section>
  )
}