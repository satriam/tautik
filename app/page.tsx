import Faq from "@/components/organisms/Faq";
import Features from "@/components/organisms/Features";
import HeroPreview from "@/components/organisms/HeroPreview";
import Showcase from "@/components/organisms/Showcase";
import SiteFooter from "@/components/organisms/SiteFooter";
import Steps from "@/components/organisms/Steps";
import TrialPanel from "@/components/organisms/TrialPanel";

export default function Home() {
  return (
    <>
      <main>
        <div className="wrap hero-wrap" id="top">
          <div className="hero-grid">
            <section className="hero">
              <p className="eyebrow">PEMENDEK URL</p>
              <h1>Tautan panjang, jadi pendek.</h1>
              <p className="lead">Tempel URL, dapatkan tautan pendek dan kode QR, lalu pantau setiap klik.</p>
            </section>
            <div className="aside">
              <HeroPreview />
            </div>
          </div>
          <TrialPanel />
        </div>
        <Showcase />
        <div className="wrap tight-top">
          <Steps />
          <Features />
          <Faq />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
