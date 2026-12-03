import { Suspense } from 'react';
import { BookingWizard } from '@/components/booking/BookingWizard';
import { Skeleton } from '@/components/ui/Skeleton';
import { serviceService } from '@/services/serviceService';
import { barberService } from '@/services/barberService';

export const metadata = {
  title: 'Reservasi Online — Crown Barbershop',
  description: 'Pesan jadwal pangkas rambut pria dan styling online di Crown Barbershop.',
};

export default async function BookingPage() {
  const [{ data: services }, { data: barbers }] = await Promise.all([
    serviceService.getAllServices(),
    barberService.getAllBarbers({ onlyActive: true }),
  ]);

  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto w-full py-12 space-y-6">
          <Skeleton className="h-10 w-48 mx-auto" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <BookingWizard services={services} barbers={barbers} />
    </Suspense>
  );
}
