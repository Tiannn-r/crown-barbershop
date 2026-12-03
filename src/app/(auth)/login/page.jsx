'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { loginAction } from '@/actions/authActions';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/FormField';
import { Skeleton } from '@/components/ui/Skeleton';
import { Eye, EyeOff, Lock, Mail, AlertCircle, Sparkles, CheckCircle } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get('registered');
  const returnUrl = searchParams.get('returnUrl');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(
    registered ? 'Pendaftaran berhasil! Silakan masuk dengan akun baru Anda.' : ''
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !password) {
      setErrorMsg('Alamat email dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginAction({ email, password });
      setIsLoading(false);

      if (!result.success) {
        setErrorMsg(result.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
      } else {
        const dest = returnUrl || result.redirect || '/';
        router.push(dest);
        router.refresh();
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Terjadi kesalahan sistem.');
    }
  };

  const handleFillDemo = (type) => {
    if (type === 'admin') {
      setEmail('admin@crownbarber.com');
      setPassword('admin123');
    } else {
      setEmail('budi@gmail.com');
      setPassword('user123');
    }
  };

  return (
    <Card className="border-dark-700/80 bg-dark-900/95 shadow-2xl p-2 sm:p-4">
      <Card.Header className="text-center pb-6">
        <Card.Title className="text-2xl font-bold">Masuk</Card.Title>
        <Card.Description>
          Kelola jadwal pangkas Anda.
        </Card.Description>
      </Card.Header>

      <Card.Content className="space-y-5">
        {successMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField>
            <FormField.Label htmlFor="email" required>
              Email
            </FormField.Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </FormField>

          <FormField>
            <FormField.Label htmlFor="password" required>
              Kata Sandi
            </FormField.Label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            isLoading={isLoading}
          >
            Masuk
          </Button>
        </form>

        {/* Demo Fast Autofill for quick review */}
        <div className="pt-3 border-t border-dark-750/80">
          <p className="text-[11px] text-gray-500 uppercase tracking-wider text-center mb-2 font-semibold">
            Akses Demo Cepat:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleFillDemo('admin')}
              className="text-xs px-2.5 py-1.5 rounded bg-dark-800 hover:bg-dark-750 text-gold-400 border border-dark-700 font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              Login Admin
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('user')}
              className="text-xs px-2.5 py-1.5 rounded bg-dark-800 hover:bg-dark-750 text-gray-300 border border-dark-700 font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              Login Pelanggan
            </button>
          </div>
        </div>

        <div className="text-center pt-2">
          <p className="text-xs text-gray-400">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="text-gold-400 hover:text-gold-300 font-semibold underline underline-offset-4"
            >
              Daftar
            </Link>
          </p>
        </div>
      </Card.Content>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Card className="border-dark-700/80 bg-dark-900/95 p-6 space-y-4">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-4 w-64 mx-auto" />
          <Skeleton className="h-10 w-full mt-4" />
          <Skeleton className="h-10 w-full" />
        </Card>
      }
    >
      <LoginForm />
    </Suspense>
  );
}