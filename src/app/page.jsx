import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { BarbersSection } from '@/components/landing/BarbersSection';
import { GallerySection } from '@/components/landing/GallerySection';
import { AboutSection } from '@/components/landing/AboutSection';
import { LocationSection } from '@/components/landing/LocationSection';
import { Footer } from '@/components/landing/Footer';

import { serviceService } from '@/services/serviceService';
import { barberService } from '@/services/barberService';
import { galleryService } from '@/services/galleryService';
import { settingsService } from '@/services/settingsService';

export const revalidate = 60; // ISR 60 seconds

export default async function HomePage() {
  const [
    { data: services },
    { data: barbers },
    { data: gallery },
    { data: settings },
  ] = await Promise.all([
    serviceService.getAllServices(),
    barberService.getAllBarbers({ onlyActive: true }),
    galleryService.getAllGallery(),
    settingsService.getAllSettings(),
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-dark-950">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ServicesSection services={services} />
        <BarbersSection barbers={barbers} />
        <GallerySection gallery={gallery} />
        <AboutSection settings={settings} />
        <LocationSection settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
