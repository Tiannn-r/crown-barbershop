import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatIDR(amount) {
  if (amount === undefined || amount === null) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateIndo(dateStr) {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export const BOOKING_STATUS = {
  pending: {
    label: 'Menunggu',
    variant: 'pending',
    bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  accepted: {
    label: 'Dikonfirmasi',
    variant: 'accepted',
    bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  completed: {
    label: 'Selesai',
    variant: 'completed',
    bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  canceled: {
    label: 'Dibatalkan',
    variant: 'canceled',
    bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  },
};
