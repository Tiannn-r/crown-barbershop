'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/actions/authActions';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Scissors,
  Image as ImageIcon,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';

export function AdminSidebar({ isMobileOpen, onCloseMobile }) {
  const pathname = usePathname();

  const menuItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Booking', href: '/admin/bookings', icon: Calendar },
    { label: 'Barber', href: '/admin/barbers', icon: Users },
    { label: 'Service', href: '/admin/services', icon: Scissors },
    { label: 'Gallery', href: '/admin/gallery', icon: ImageIcon },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    if (confirm('Yakin ingin keluar dari panel admin?')) {
      await logoutAction();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-dark-900 border-r border-dark-750/80 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-dark-750">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                <Image src="/images/logo.svg" alt="Crown Logo" width={32} height={32} className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-extrabold tracking-wider text-white font-display uppercase leading-tight">
                  CROWN <span className="text-gold-400">BARBER</span>
                </span>
                <span className="text-[10px] text-gray-500 font-semibold tracking-widest uppercase">
                  ADMIN PANEL
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gold-500 text-dark-950 font-bold shadow-glow-sm'
                      : 'text-gray-400 hover:text-white hover:bg-dark-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin Profile */}
        <div className="p-4 border-t border-dark-750 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-gray-400 hover:text-gold-400 hover:bg-dark-800 transition-colors"
          >
            <span>Lihat Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gold-500/20 border border-gold-500/40 text-gold-400 flex items-center justify-center font-bold text-xs">
                A
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Admin Crown</span>
                <span className="text-[10px] text-gray-500">Super Administrator</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-dark-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
