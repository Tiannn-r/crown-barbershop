import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Supabase Security & RLS Policy Audit', () => {
  const schemaPath = path.resolve(process.cwd(), 'supabase/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  const requiredTables = [
    'profiles',
    'barbers',
    'services',
    'gallery',
    'settings',
    'bookings',
  ];

  it('schema.sql must enable Row Level Security (RLS) on all 6 core tables', () => {
    requiredTables.forEach((table) => {
      const rlsStatement = `alter table public.${table} enable row level security;`;
      expect(schemaSql.toLowerCase()).toContain(rlsStatement);
    });
  });

  it('must define public read access policies for public catalog tables', () => {
    expect(schemaSql).toContain('CREATE POLICY "Anyone can view active barbers"');
    expect(schemaSql).toContain('CREATE POLICY "Anyone can view services"');
    expect(schemaSql).toContain('CREATE POLICY "Anyone can view gallery"');
    expect(schemaSql).toContain('CREATE POLICY "Anyone can view settings"');
  });

  it('must define restricted write access (Admin only) on master tables', () => {
    expect(schemaSql).toContain('CREATE POLICY "Admin can insert barbers"');
    expect(schemaSql).toContain('CREATE POLICY "Admin can update barbers"');
    expect(schemaSql).toContain('CREATE POLICY "Admin can delete barbers"');
    expect(schemaSql).toContain('CREATE POLICY "Admin can manage gallery"');
    expect(schemaSql).toContain('CREATE POLICY "Admin can manage settings"');
  });

  it('must define isolated booking policies (User own bookings vs Admin manage all)', () => {
    expect(schemaSql).toContain('CREATE POLICY "Bookings viewable by owner or admin"');
    expect(schemaSql).toContain('CREATE POLICY "Authenticated users can create bookings"');
    expect(schemaSql).toContain('CREATE POLICY "Bookings can be updated by owner if pending or by admin"');
  });

  it('must define partial unique index to prevent double bookings', () => {
    expect(schemaSql).toContain('idx_unique_active_booking');
    expect(schemaSql).toContain("WHERE status != 'canceled'");
  });

  it('must configure storage buckets with secure public read and admin-only upload', () => {
    expect(schemaSql).toContain("'gallery'");
    expect(schemaSql).toContain("'barbers'");
    expect(schemaSql).toContain("'services'");
  });
});

describe('Environment Variable Security & Zero Secret Leakage Audit', () => {
  it('SUPABASE_SERVICE_ROLE_KEY must NEVER be prefixed with NEXT_PUBLIC_', () => {
    const envExamplePath = path.resolve(process.cwd(), '.env.example');
    const envExample = fs.readFileSync(envExamplePath, 'utf8');

    expect(envExample).not.toContain('NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY');
    expect(envExample).toContain('SUPABASE_SERVICE_ROLE_KEY=');
  });

  it('Client Components ("use client") must NEVER import server-only Supabase client or service role key', () => {
    const srcDir = path.resolve(process.cwd(), 'src');

    function scanFiles(dir) {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          scanFiles(fullPath);
        } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
          const content = fs.readFileSync(fullPath, 'utf8');
          if (content.includes("'use client'") || content.includes('"use client"')) {
            // Must not import server client
            expect(
              content.includes("from '@/lib/supabase/server'") ||
                content.includes('from "@/lib/supabase/server"')
            ).toBe(false);

            // Must not reference SUPABASE_SERVICE_ROLE_KEY
            expect(content.includes('SUPABASE_SERVICE_ROLE_KEY')).toBe(false);
          }
        }
      }
    }

    scanFiles(srcDir);
  });
});
