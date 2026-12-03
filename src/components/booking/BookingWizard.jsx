'use client';

import { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { initialServices, initialBarbers, initialBookings } from '@/lib/mockData';
import { formatIDR, formatDateIndo } from '@/lib/utils';
import { createBookingAction } from '@/actions/bookingActions';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { FormField, Textarea } from '@/components/ui/FormField';
import {
  Scissors,
  Users,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Star,
  AlertCircle,
} from 'lucide-react';

export function BookingWizard({
  services = initialServices,
  barbers = initialBarbers,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const preServiceId = searchParams.get('serviceId')
    ? parseInt(searchParams.get('serviceId'))
    : null;
  const preBarberId = searchParams.get('barberId')
    ? parseInt(searchParams.get('barberId'))
    : null;

  // Multi-step State
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedServiceId, setSelectedServiceId] = useState(preServiceId);
  const [selectedBarberId, setSelectedBarberId] = useState(preBarberId);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorAlert, setErrorAlert] = useState('');

  // Selected Items Detail Lookup
  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const selectedBarber = useMemo(() => {
    if (selectedBarberId === 0) {
      return { id: 0, nama: 'Siapa saja (Tersedia Cepat)', isAny: true };
    }
    return barbers.find((b) => b.id === selectedBarberId) || null;
  }, [barbers, selectedBarberId]);

  // Generate Next 14 Available Days
  const availableDates = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const isFriday = d.getDay() === 5; // Friday is shop holiday
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateString = `${yyyy}-${mm}-${dd}`;
      list.push({
        dateString,
        dayName: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(d),
        dayNumber: d.getDate(),
        monthName: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d),
        isFriday,
      });
    }
    return list;
  }, []);

  // Time Slots Definition
  const timeSlots = {
    Pagi: ['09:00', '10:00', '11:00', '11:30'],
    Siang: ['12:00', '13:00', '14:00', '15:00', '16:00', '16:30'],
    Malam: ['17:00', '18:00', '19:00', '20:00', '20:30'],
  };

  // Check if slot is booked for selected date and barber
  const isSlotBooked = (time) => {
    if (!selectedDate || selectedBarberId === null) return false;
    if (selectedBarberId === 0) return false;
    return initialBookings.some(
      (b) =>
        b.tanggal === selectedDate &&
        b.jam === time &&
        b.barber_id === selectedBarberId &&
        b.status !== 'canceled'
    );
  };

  // Step Validation & Navigation
  const handleNext = () => {
    setErrorAlert('');
    if (currentStep === 1) {
      if (!selectedServiceId) {
        setErrorAlert('Silakan pilih salah satu layanan terlebih dahulu.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (selectedBarberId === null || selectedBarberId === undefined) {
        setErrorAlert('Silakan pilih barber favorit Anda atau opsi "Siapa saja".');
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (!selectedDate) {
        setErrorAlert('Silakan pilih tanggal jadwal booking.');
        return;
      }
      if (!selectedTime) {
        setErrorAlert('Silakan pilih jam slot waktu booking.');
        return;
      }
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    setErrorAlert('');
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Final Confirmation Submit via Server Action
  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    setErrorAlert('');

    try {
      const result = await createBookingAction({
        serviceId: selectedServiceId,
        barberId: selectedBarberId,
        tanggal: selectedDate,
        jam: selectedTime,
        catatan: notes,
      });

      setIsSubmitting(false);

      if (!result.success) {
        if (result.requiresLogin) {
          router.push(`/login?returnUrl=/booking`);
          return;
        }
        setErrorAlert(result.message || 'Gagal mengirimkan booking.');
        return;
      }

      // Persist temporary receipt for receipt display
      const bookingReceipt = {
        bookingId: result.bookingId || Math.floor(1000 + Math.random() * 9000),
        service: selectedService?.nama,
        servicePrice: selectedService?.harga,
        barber: selectedBarber?.nama || 'Siapa saja',
        date: selectedDate,
        time: selectedTime,
        notes: notes,
      };

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('crown_last_booking', JSON.stringify(bookingReceipt));
      }

      router.push('/booking/success');
    } catch (err) {
      setIsSubmitting(false);
      setErrorAlert(err.message || 'Terjadi kesalahan sistem saat memproses reservasi.');
    }
  };

  const steps = [
    { number: 1, title: 'Layanan' },
    { number: 2, title: 'Barber' },
    { number: 3, title: 'Waktu' },
    { number: 4, title: 'Konfirmasi' },
  ];

  return (
    <div className="max-w-3xl mx-auto w-full py-4 sm:py-8">
      {/* Step Wizard Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 w-full bg-dark-750 -z-0" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-gold-500 transition-all duration-300 -z-0"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((s) => (
            <div key={s.number} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  currentStep === s.number
                    ? 'bg-gold-500 text-dark-950 ring-4 ring-gold-500/20 shadow-glow-sm'
                    : currentStep > s.number
                    ? 'bg-gold-500/20 text-gold-400 border border-gold-500/40'
                    : 'bg-dark-800 text-gray-500 border border-dark-700'
                }`}
              >
                {currentStep > s.number ? <CheckCircle2 className="w-5 h-5 text-gold-400" /> : s.number}
              </div>
              <span
                className={`text-[11px] font-semibold mt-2 ${
                  currentStep >= s.number ? 'text-gray-200' : 'text-gray-500'
                }`}
              >
                {s.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Alert Error Banner */}
      {errorAlert && (
        <div className="mb-6 flex items-center gap-2 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorAlert}</span>
        </div>
      )}

      {/* STEP 1: PILIH LAYANAN */}
      {currentStep === 1 && (
        <Card className="p-6">
          <Card.Header className="px-0 pt-0">
            <Card.Title className="text-xl">Pilih Layanan</Card.Title>
          </Card.Header>

          <div className="space-y-3 mt-4">
            {services.map((service) => {
              const isSelected = selectedServiceId === service.id;
              return (
                <div
                  key={service.id}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-gold-500 bg-gold-500/10 ring-1 ring-gold-500 shadow-glow-sm'
                      : 'border-dark-700 bg-dark-850 hover:border-dark-600 hover:bg-dark-800'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`p-2.5 rounded-lg ${
                        isSelected ? 'bg-gold-500 text-dark-950' : 'bg-dark-800 text-gold-400'
                      }`}
                    >
                      <Scissors className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{service.nama}</h4>
                        <Badge variant="default" className="text-[10px]">
                          {service.kategori}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {service.durasi} menit
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-extrabold text-gold-400">
                      {formatIDR(service.harga)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* STEP 2: PILIH BARBER */}
      {currentStep === 2 && (
        <Card className="p-6">
          <Card.Header className="px-0 pt-0">
            <Card.Title className="text-xl">Pilih Barber</Card.Title>
          </Card.Header>

          <div className="space-y-3 mt-4">
            {/* Option: Siapa saja / Flexible */}
            <div
              onClick={() => setSelectedBarberId(0)}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                selectedBarberId === 0
                  ? 'border-gold-500 bg-gold-500/10 ring-1 ring-gold-500 shadow-glow-sm'
                  : 'border-dark-700 bg-dark-850 hover:border-dark-600 hover:bg-dark-800'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`p-3 rounded-lg ${
                    selectedBarberId === 0
                      ? 'bg-gold-500 text-dark-950'
                      : 'bg-dark-800 text-gold-400'
                  }`}
                >
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Barber Tersedia</h4>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Pilih otomatis barber yang lowong.
                  </p>
                </div>
              </div>
            </div>

            {/* List of Active Master Barbers */}
            {barbers.map((barber) => {
              const isSelected = selectedBarberId === barber.id;
              return (
                <div
                  key={barber.id}
                  onClick={() => setSelectedBarberId(barber.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'border-gold-500 bg-gold-500/10 ring-1 ring-gold-500 shadow-glow-sm'
                      : 'border-dark-700 bg-dark-850 hover:border-dark-600 hover:bg-dark-800'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-dark-800 border border-dark-700 shrink-0">
                      <Image
                        src={barber.foto_url || '/images/barber-wahyu.jpg'}
                        alt={barber.nama}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{barber.nama}</h4>
                        <span className="flex items-center gap-1 text-[11px] font-bold text-gold-400">
                          <Star className="w-3 h-3 fill-gold-400" />
                          {barber.rating}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                        {barber.keahlian}
                      </p>
                    </div>
                  </div>

                  <Badge variant="default" className="text-xs">
                    {barber.instagram || '@crown_cut'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* STEP 3: PILIH TANGGAL & JAM */}
      {currentStep === 3 && (
        <Card className="p-6">
          <Card.Header className="px-0 pt-0">
            <Card.Title className="text-xl">Pilih Jadwal</Card.Title>
          </Card.Header>

          {/* Date Selector Scroller */}
          <div className="mt-5">
            <label className="text-xs font-semibold uppercase text-gray-400 tracking-wider block mb-2.5">
              Pilih Tanggal:
            </label>
            <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1 scrollbar-thin">
              {availableDates.map((item) => {
                const isSelected = selectedDate === item.dateString;
                return (
                  <button
                    key={item.dateString}
                    type="button"
                    disabled={item.isFriday}
                    onClick={() => {
                      setSelectedDate(item.dateString);
                      setSelectedTime('');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[70px] py-3 px-2 rounded-xl border text-center transition-all ${
                      item.isFriday
                        ? 'opacity-35 cursor-not-allowed bg-dark-900 border-dark-800'
                        : isSelected
                        ? 'border-gold-500 bg-gold-500 text-dark-950 font-bold shadow-glow-sm scale-105'
                        : 'border-dark-700 bg-dark-850 text-gray-300 hover:border-dark-600 hover:bg-dark-800'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-semibold">
                      {item.dayName}
                    </span>
                    <span className="text-lg font-extrabold my-0.5">
                      {item.dayNumber}
                    </span>
                    <span className="text-[10px] opacity-80">
                      {item.isFriday ? 'Libur' : item.monthName}
                    </span>
                  </button>
                );
              })}
            </div>
            {selectedDate && (
              <p className="text-xs text-gold-400 font-medium mt-2 flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5" />
                Tanggal Terpilih: {formatDateIndo(selectedDate)}
              </p>
            )}
          </div>

          {/* Time Slots Groups */}
          <div className="mt-6 pt-5 border-t border-dark-750">
            <label className="text-xs font-semibold uppercase text-gray-400 tracking-wider block mb-3">
              Pilih Jam Booking:
            </label>

            {!selectedDate ? (
              <p className="text-xs text-gray-500">
                Pilih tanggal terlebih dahulu.
              </p>
            ) : (
              <div className="space-y-4">
                {Object.entries(timeSlots).map(([sessionName, times]) => (
                  <div key={sessionName} className="space-y-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                      {sessionName}
                    </span>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {times.map((t) => {
                        const isBooked = isSlotBooked(t);
                        const isSelected = selectedTime === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSelectedTime(t)}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                              isBooked
                                ? 'bg-dark-900 border border-dark-800 text-gray-600 line-through cursor-not-allowed'
                                : isSelected
                                ? 'bg-gold-500 text-dark-950 shadow-glow-sm font-bold ring-2 ring-gold-400'
                                : 'bg-dark-800 hover:bg-dark-750 text-gray-200 border border-dark-700'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* STEP 4: KONFIRMASI RINGKASAN */}
      {currentStep === 4 && (
        <Card className="p-6">
          <Card.Header className="px-0 pt-0">
            <Card.Title className="text-xl">Konfirmasi</Card.Title>
          </Card.Header>

          <div className="space-y-4 mt-4">
            <div className="p-5 rounded-xl border border-dark-700 bg-dark-850/80 space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-dark-750">
                <span className="text-xs text-gray-400">Layanan:</span>
                <span className="text-sm font-bold text-white">{selectedService?.nama}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-dark-750">
                <span className="text-xs text-gray-400">Barber:</span>
                <span className="text-sm font-bold text-gold-400">{selectedBarber?.nama}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-dark-750">
                <span className="text-xs text-gray-400">Jadwal:</span>
                <span className="text-sm font-bold text-white">
                  {formatDateIndo(selectedDate)} · Pukul {selectedTime} WIB
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-gray-400">Total Biaya:</span>
                <span className="text-base font-extrabold text-gold-400">
                  {formatIDR(selectedService?.harga)}
                </span>
              </div>
            </div>

            <FormField>
              <FormField.Label htmlFor="notes">
                Catatan (Opsional)
              </FormField.Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </FormField>
          </div>
        </Card>
      )}

      {/* Wizard Footer Navigation Controls */}
      <div className="flex items-center justify-between mt-6 pt-4">
        {currentStep > 1 ? (
          <Button variant="secondary" onClick={handleBack} className="gap-1.5">
            <ChevronLeft className="w-4 h-4" />
            <span>Kembali</span>
          </Button>
        ) : (
          <div />
        )}

        {currentStep < 4 ? (
          <Button variant="primary" onClick={handleNext} className="gap-1.5 shadow-glow-sm">
            <span>Lanjutkan</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={handleConfirmBooking}
            isLoading={isSubmitting}
            className="gap-2 shadow-glow"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Konfirmasi Booking</span>
          </Button>
        )}
      </div>
    </div>
  );
}
