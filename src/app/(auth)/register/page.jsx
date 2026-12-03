'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registerAction } from '@/actions/authActions';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormField, Input } from '@/components/ui/FormField';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    phone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.nama || !formData.email || !formData.phone || !formData.password) {
      setErrorMsg('Semua data wajib diisi.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerAction(formData);
      setIsLoading(false);

      if (!result.success) {
        setErrorMsg(result.message || 'Gagal mendaftar akun.');
      } else {
        router.push('/login?registered=true');
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Terjadi kesalahan sistem.');
    }
  };

  return (
    <Card className="border-dark-700/80 bg-dark-900/95 shadow-2xl p-2 sm:p-4">
      <Card.Header className="text-center pb-6">
        <Card.Title className="text-2xl font-bold">Buat Akun</Card.Title>
        <Card.Description>
          Daftar untuk reservasi online.
        </Card.Description>
      </Card.Header>

      <Card.Content className="space-y-5">
        {errorMsg && (
          <div className="flex items-center gap-2 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField>
            <FormField.Label htmlFor="nama" required>
              Nama Lengkap
            </FormField.Label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="nama"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>
          </FormField>

          <FormField>
            <FormField.Label htmlFor="email" required>
              Email
            </FormField.Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>
          </FormField>

          <FormField>
            <FormField.Label htmlFor="phone" required>
              Nomor WhatsApp / HP
            </FormField.Label>
            <div className="flex rounded-lg border border-dark-700 bg-dark-900/90 overflow-hidden focus-within:ring-2 focus-within:ring-gold-500 focus-within:border-gold-500">
              <div className="flex items-center px-3 bg-dark-800 border-r border-dark-700 text-gray-400 text-xs font-semibold">
                +62
              </div>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="8123456789"
                value={formData.phone}
                onChange={handleChange}
                className="flex-1 bg-transparent px-3 py-2 text-sm text-gray-100 placeholder:text-gray-500 focus:outline-none"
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
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 karakter"
                value={formData.password}
                onChange={handleChange}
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
            Daftar
          </Button>
        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-gray-400">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="text-gold-400 hover:text-gold-300 font-semibold underline underline-offset-4"
            >
              Masuk
            </Link>
          </p>
        </div>
      </Card.Content>
    </Card>
  );
}
