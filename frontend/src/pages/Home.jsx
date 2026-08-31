import { useRef } from 'react';
import HeroSection from '../components/sections/HeroSection';
import PlatformOverviewSection from '../components/sections/PlatformOverviewSection';
import PlatformHandsOnSection from '../components/sections/PlatformHandsOnSection';
import FeaturesSection from '../components/sections/FeaturesSection';
import CoursesSection from '../components/sections/CoursesSection';
import RegistrationSection from '../components/sections/RegistrationSection';
import ExpertsSection from '../components/sections/ExpertsSection';

const Home = () => {
  const heroRef     = useRef(null);
  const featuresRef = useRef(null);
  const coursesRef  = useRef(null);

  return (
    <div className="min-h-screen bg-white dark:bg-[#050508]">
      <HeroSection ref={heroRef} />
      <PlatformOverviewSection />
      <PlatformHandsOnSection />
      <FeaturesSection ref={featuresRef} />
      <CoursesSection  ref={coursesRef} />
      <RegistrationSection />
      <ExpertsSection />
    </div>
  );
};

export default Home;
