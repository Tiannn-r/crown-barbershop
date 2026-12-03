import { vi } from 'vitest';

// Mock next/cache so revalidatePath doesn't throw outside Next.js server runtime
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

// Mock next/navigation
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}));

// Mock @/lib/supabase/server for instant offline testing and fallback verification
vi.mock('@/lib/supabase/server', () => {
  const createMockBuilder = () => {
    const p = Promise.resolve({
      data: null,
      error: { message: 'Simulated offline in test environment' },
    });
    p.select = vi.fn(() => createMockBuilder());
    p.order = vi.fn(() => createMockBuilder());
    p.eq = vi.fn(() => createMockBuilder());
    p.neq = vi.fn(() => createMockBuilder());
    p.in = vi.fn(() => createMockBuilder());
    p.limit = vi.fn(() => createMockBuilder());
    p.single = vi.fn(() =>
      Promise.resolve({ data: null, error: { message: 'Offline single' } })
    );
    p.insert = vi.fn(() => createMockBuilder());
    p.update = vi.fn(() => createMockBuilder());
    p.delete = vi.fn(() => createMockBuilder());
    p.upsert = vi.fn(() => Promise.resolve({ data: null, error: null }));
    return p;
  };

  return {
    createClient: () => ({
      from: vi.fn(() => createMockBuilder()),
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: 'test-admin-id', role: 'admin' } },
          error: null,
        }),
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { user: { id: 'test-user-id' } },
          error: null,
        }),
        signUp: vi.fn().mockResolvedValue({
          data: { user: { id: 'test-user-id' } },
          error: null,
        }),
        signOut: vi.fn().mockResolvedValue({ error: null }),
      },
      storage: {
        from: vi.fn().mockReturnValue({
          upload: vi.fn().mockResolvedValue({ data: { path: 'test.jpg' }, error: null }),
          getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: '/images/gallery-fade.jpg' } }),
          remove: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
      },
      rpc: vi.fn().mockResolvedValue({ data: 1, error: null }),
    }),
  };
});
