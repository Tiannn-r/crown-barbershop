'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { logoutAction } from '@/actions/authActions';
import { Button } from '@/components/ui/Button';
import { Menu, X, Calendar, User, ShieldCheck, LogOut } from 'lucide-react';

export function Navbar() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch current user auth state
  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = createClient();
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser();

        if (currentUser) {
          setUser(currentUser);
          const { data: prof } = await supabase
            .from('profiles')
            .select('nama, role')
            .eq('id', currentUser.id)
            .single();

          if (prof) setProfile(prof);
        }
      } catch (err) {
        // Guest or error
      }
    }
    checkAuth();
  }, []);

  const handleLogout = async () => {
    await logoutAction();
    setUser(null);
    setProfile(null);
    router.refresh();
  };

  const navLinks = [
    { label: 'Layanan', href: '#services' },
    { label: 'Barber', href: '#barbers' },
    { label: 'Galeri', href: '#gallery' },
    { label: 'Tentang', href: '#about' },
    { label: 'Lokasi', href: '#location' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-dark-950/85 backdrop-blur-md border-b border-dark-750/80 shadow-md py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 transition-transform group-hover:scale-105 shrink-0 flex items-center justify-center">
              <Image
                src="/images/logo.svg"
                alt="Crown Barbershop"
                width={40}
                height={40}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-wider text-white font-display uppercase leading-tight">
              CROWN <span className="text-gold-400">BARBER</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-gray-300 hover:text-gold-400 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {profile?.role === 'admin' ? (
                  <Link href="/admin">
                    <Button variant="secondary" size="sm" className="gap-1.5 border-gold-500/40 text-gold-400">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </Button>
                  </Link>
                ) : (
                  <Link href="/my-bookings">
                    <Button variant="secondary" size="sm" className="gap-1.5">
                      <User className="w-4 h-4 text-gold-400" />
                      <span>{profile?.nama || 'Pesanan'}</span>
                    </Button>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar"
                  className="p-2 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-dark-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <User className="w-4 h-4 text-gray-400" />
                  <span>Masuk</span>
                </Button>
              </Link>
            )}

            <Link href="/booking">
              <Button variant="primary" size="sm" className="gap-1.5 shadow-glow-sm">
                <Calendar className="w-4 h-4" />
                <span>Booking</span>
              </Button>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-dark-800 focus-ring"
            aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div className="fixed right-0 top-0 bottom-0 w-3/4 max-w-xs bg-dark-900 border-l border-dark-750 p-6 flex flex-col justify-between shadow-2xl z-10 animate-slide-up">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-dark-750">
                <div className="flex items-center gap-2">
                  <Image src="/images/logo.svg" alt="Crown" width={28} height={28} />
                  <span className="font-bold text-white uppercase text-sm">Crown Barber</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-4 mt-6">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-sm font-medium text-gray-200 hover:text-gold-400 py-2 transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
                {user && (
                  <Link
                    href="/my-bookings"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-sm font-medium text-gray-200 hover:text-gold-400 py-2 transition-colors"
                  >
                    Riwayat Booking
                  </Link>
                )}
                {profile?.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-sm font-medium text-gold-400 hover:text-gold-300 py-2 transition-colors flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Admin Panel
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-dark-750">
              {user ? (
                <Button
                  variant="secondary"
                  className="w-full justify-center text-rose-400"
                  onClick={handleLogout}
                >
                  Keluar
                </Button>
              ) : (
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="secondary" className="w-full justify-center">
                    Masuk
                  </Button>
                </Link>
              )}
              <Link href="/booking" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full justify-center">
                  Booking
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
