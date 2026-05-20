import { Hero } from '@/components/marketing/landing/Hero'
import { EmailCTA } from '@/components/marketing/landing/EmailCTA'
import { AccordionCards } from '@/components/marketing/landing/AccordionCards'
import { FeatureSpotlights } from '@/components/marketing/landing/FeatureSpotlights'
import { EnterpriseCards } from '@/components/marketing/landing/EnterpriseCards'
import { Testimonials } from '@/components/marketing/landing/Testimonials'
import { BottomCTA } from '@/components/marketing/landing/BottomCTA'

export default function HomePage() {
  return (
    <>
      <Hero />
      <EmailCTA />
      <AccordionCards />
      <FeatureSpotlights />
      <EnterpriseCards />
      <Testimonials />
      <BottomCTA />
    </>
  )
}
