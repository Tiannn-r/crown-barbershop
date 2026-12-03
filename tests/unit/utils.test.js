import { describe, it, expect } from 'vitest';
import { formatIDR, formatDateIndo, formatShortDate, cn } from '@/lib/utils';

describe('Utility Helpers (lib/utils.js)', () => {
  describe('formatIDR', () => {
    it('should format number into Indonesian Rupiah currency format', () => {
      expect(formatIDR(50000)).toMatch(/Rp\s*50\.000/);
      expect(formatIDR(150000)).toMatch(/Rp\s*150\.000/);
      expect(formatIDR(0)).toMatch(/Rp\s*0/);
    });

    it('should handle falsy values gracefully', () => {
      expect(formatIDR(null)).toMatch(/Rp\s*0/);
      expect(formatIDR(undefined)).toMatch(/Rp\s*0/);
    });
  });

  describe('formatDateIndo', () => {
    it('should format YYYY-MM-DD into Indonesian long date', () => {
      const formatted = formatDateIndo('2026-11-17');
      expect(formatted).toContain('November');
      expect(formatted).toContain('2026');
      expect(formatted).toContain('17');
    });

    it('should return fallback if date string is invalid', () => {
      expect(formatDateIndo(null)).toBe('-');
      expect(formatDateIndo('')).toBe('-');
    });
  });

  describe('formatShortDate', () => {
    it('should format into short day & month', () => {
      const res = formatShortDate('2026-11-17');
      expect(res).toBeDefined();
      expect(res).toContain('17');
    });
  });

  describe('cn (Tailwind Class Merger)', () => {
    it('should combine class names cleanly', () => {
      expect(cn('px-4', 'py-2')).toBe('px-4 py-2');
    });

    it('should handle conditional classes properly', () => {
      const isActive = true;
      const isHidden = false;
      expect(cn('base', isActive && 'active', isHidden && 'hidden')).toBe('base active');
    });

    it('should resolve tailwind conflicting classes', () => {
      expect(cn('p-4', 'p-2')).toBe('p-2');
    });
  });
});
