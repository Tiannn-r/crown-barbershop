'use client';

import { useState, useEffect } from 'react';
import { initialSettings } from '@/lib/mockData';
import { createClient } from '@/lib/supabase/client';
import { updateSettingsAction } from '@/actions/adminActions';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormField, Input, Textarea } from '@/components/ui/FormField';
import { Settings, Save, CheckCircle, Clock, Building, Share2, AlertTriangle } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Load live settings from Supabase
  useEffect(() => {
    async function loadSettings() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from('settings').select('kunci, nilai');

        if (!error && data && data.length > 0) {
          const merged = { ...initialSettings };
          data.forEach((row) => {
            if (row.kunci && row.nilai !== undefined) {
              merged[row.kunci] = row.nilai;
            }
          });
          setSettings(merged);
        }
      } catch {
        // Fallback to initialSettings
      }
    }
    loadSettings();
  }, []);

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      const res = await updateSettingsAction(settings);
      setIsSaving(false);

      if (!res.success) {
        setFeedback({ type: 'error', message: res.message || 'Gagal menyimpan pengaturan.' });
      } else {
        setFeedback({
          type: 'success',
          message: res.message || 'Pengaturan berhasil disimpan dan langsung diterapkan ke seluruh halaman website.',
        });
        setTimeout(() => {
          setFeedback({ type: '', message: '' });
        }, 5000);
      }
    } catch (err) {
      setIsSaving(false);
      setFeedback({ type: 'error', message: err.message || 'Terjadi kesalahan sistem saat menyimpan.' });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight font-display">
          Pengaturan
        </h1>

        <Button
          variant="primary"
          size="sm"
          onClick={handleSubmit}
          isLoading={isSaving}
          className="gap-1.5 shadow-glow-sm"
        >
          <Save className="w-4 h-4" />
          <span>Simpan</span>
        </Button>
      </div>

      {feedback.message && (
        <div
          className={`flex items-center gap-2 p-3.5 rounded-lg text-xs font-semibold animate-fade-in ${
            feedback.type === 'error'
              ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
              : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profil Umum */}
        <Card className="p-6 border-dark-750">
          <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-dark-750">
            <Building className="w-4 h-4 text-gold-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Identitas & Kontak Studio
            </h3>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField>
                <FormField.Label htmlFor="nama_barbershop" required>
                  Nama Barbershop
                </FormField.Label>
                <Input
                  id="nama_barbershop"
                  name="nama_barbershop"
                  value={settings.nama_barbershop || ''}
                  onChange={handleChange}
                  required
                />
              </FormField>

              <FormField>
                <FormField.Label htmlFor="tagline" required>
                  Tagline Brand
                </FormField.Label>
                <Input
                  id="tagline"
                  name="tagline"
                  value={settings.tagline || ''}
                  onChange={handleChange}
                  required
                />
              </FormField>
            </div>

            <FormField>
              <FormField.Label htmlFor="alamat" required>
                Alamat Lengkap Studio
              </FormField.Label>
              <Textarea
                id="alamat"
                name="alamat"
                value={settings.alamat || ''}
                onChange={handleChange}
                rows={2}
                required
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField>
                <FormField.Label htmlFor="telepon" required>
                  Nomor Telepon / CS
                </FormField.Label>
                <Input
                  id="telepon"
                  name="telepon"
                  value={settings.telepon || ''}
                  onChange={handleChange}
                  required
                />
              </FormField>

              <FormField>
                <FormField.Label htmlFor="email" required>
                  Alamat Email Resmi
                </FormField.Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={settings.email || ''}
                  onChange={handleChange}
                  required
                />
              </FormField>
            </div>
          </div>
        </Card>

        {/* Jam Operasional Mingguan */}
        <Card className="p-6 border-dark-750">
          <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-dark-750">
            <Clock className="w-4 h-4 text-gold-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Jadwal Jam Buka Mingguan
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField>
              <FormField.Label htmlFor="jam_senin">Senin</FormField.Label>
              <Input
                id="jam_senin"
                name="jam_senin"
                value={settings.jam_senin || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="jam_selasa">Selasa</FormField.Label>
              <Input
                id="jam_selasa"
                name="jam_selasa"
                value={settings.jam_selasa || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="jam_rabu">Rabu</FormField.Label>
              <Input
                id="jam_rabu"
                name="jam_rabu"
                value={settings.jam_rabu || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="jam_kamis">Kamis</FormField.Label>
              <Input
                id="jam_kamis"
                name="jam_kamis"
                value={settings.jam_kamis || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="jam_jumat">Jum&apos;at</FormField.Label>
              <Input
                id="jam_jumat"
                name="jam_jumat"
                value={settings.jam_jumat || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="jam_sabtu">Sabtu</FormField.Label>
              <Input
                id="jam_sabtu"
                name="jam_sabtu"
                value={settings.jam_sabtu || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="jam_minggu">Minggu</FormField.Label>
              <Input
                id="jam_minggu"
                name="jam_minggu"
                value={settings.jam_minggu || ''}
                onChange={handleChange}
              />
            </FormField>
          </div>
        </Card>

        {/* Narasi Tentang Kami */}
        <Card className="p-6 border-dark-750">
          <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-dark-750">
            <Settings className="w-4 h-4 text-gold-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Narasi Halaman Tentang Kami
            </h3>
          </div>

          <div className="space-y-4">
            <FormField>
              <FormField.Label htmlFor="about_p1">Paragraf 1 (Filosofi Crown)</FormField.Label>
              <Textarea
                id="about_p1"
                name="about_p1"
                value={settings.about_p1 || ''}
                onChange={handleChange}
                rows={2}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="about_p2">Paragraf 2 (Pengalaman Layanan)</FormField.Label>
              <Textarea
                id="about_p2"
                name="about_p2"
                value={settings.about_p2 || ''}
                onChange={handleChange}
                rows={2}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="about_p3">Paragraf 3 (Standar Potongan)</FormField.Label>
              <Textarea
                id="about_p3"
                name="about_p3"
                value={settings.about_p3 || ''}
                onChange={handleChange}
                rows={2}
              />
            </FormField>
          </div>
        </Card>

        {/* Media Sosial */}
        <Card className="p-6 border-dark-750">
          <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-dark-750">
            <Share2 className="w-4 h-4 text-gold-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Tautan Media Sosial Resmi
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField>
              <FormField.Label htmlFor="instagram">Instagram</FormField.Label>
              <Input
                id="instagram"
                name="instagram"
                value={settings.instagram || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="facebook">Facebook</FormField.Label>
              <Input
                id="facebook"
                name="facebook"
                value={settings.facebook || ''}
                onChange={handleChange}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="tiktok">TikTok</FormField.Label>
              <Input
                id="tiktok"
                name="tiktok"
                value={settings.tiktok || ''}
                onChange={handleChange}
              />
            </FormField>
          </div>
        </Card>

        <div className="flex justify-end pt-2">
          <Button
            variant="primary"
            size="lg"
            type="submit"
            isLoading={isSaving}
            className="shadow-glow"
          >
            Simpan Pengaturan
          </Button>
        </div>
      </form>
    </div>
  );
}