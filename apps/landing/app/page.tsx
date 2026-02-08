import { Hero } from '../components/Hero';
import { Features } from '../components/Features';
import { Pricing } from '../components/Pricing';
import { DownloadCTA } from '../components/DownloadCTA';
import { NewsletterSignup } from '../components/NewsletterSignup';
import { StickyCTA } from '../components/StickyCTA';
import { Footer } from '../components/Footer';

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <Pricing />
      <DownloadCTA />
      <NewsletterSignup />
      <Footer />
      <StickyCTA />
    </>
  );
}
