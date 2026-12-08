import HeroSection from '../components/HeroSection';
import LandingNavbar from '../components/LandingNavbar';

function LandingPage() {
  return (
    <div className="landing-page">
      <LandingNavbar />
      <main className="landing-main">
        <HeroSection />
      </main>
    </div>
  );
}

export default LandingPage;
