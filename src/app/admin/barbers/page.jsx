'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { initialBarbers } from '@/lib/mockData';
import {
  createBarberAction,
  updateBarberAction,
  deleteBarberAction,
} from '@/actions/adminActions';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { FormField, Input, Textarea } from '@/components/ui/FormField';
import { Plus, Trash2, Star, AlertTriangle, ShieldCheck, CheckCircle } from 'lucide-react';

export default function AdminBarbersPage() {
  const [barbers, setBarbers] = useState(initialBarbers);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteWarning, setDeleteWarning] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [newBarber, setNewBarber] = useState({
    nama: '',
    email: '',
    instagram: '',
    keahlian: '',
    deskripsi: '',
    status: 'aktif',
  });

  useEffect(() => {
    async function loadBarbers() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from('barbers').select('*').order('id');
        if (!error && data && data.length > 0) {
          setBarbers(data);
        }
      } catch {
        // Fallback
      }
    }
    loadBarbers();
  }, []);

  const handleAddBarber = async (e) => {
    e.preventDefault();
    if (!newBarber.nama) return;

    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const res = await createBarberAction(newBarber);
      setIsSubmitting(false);

      if (!res.success) {
        setFeedback({ type: 'error', message: res.message });
      } else {
        setFeedback({ type: 'success', message: 'Barber baru berhasil ditambahkan.' });
        if (res.data) setBarbers((prev) => [...prev, res.data]);
        setIsAddModalOpen(false);
        setNewBarber({
          nama: '',
          email: '',
          instagram: '',
          keahlian: '',
          deskripsi: '',
          status: 'aktif',
        });
      }
    } catch (err) {
      setIsSubmitting(false);
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleAttemptDelete = (barber) => {
    setDeleteWarning({
      barber,
      message: `Apakah Anda yakin ingin menghapus master barber "${barber.nama}"?`,
    });
  };

  const handleConfirmDelete = async (id) => {
    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const res = await deleteBarberAction(id);
      setIsSubmitting(false);

      if (!res.success) {
        setDeleteWarning(null);
        setFeedback({ type: 'error', message: res.message });
      } else {
        setBarbers((prev) => prev.filter((b) => b.id !== id));
        setDeleteWarning(null);
        setFeedback({ type: 'success', message: 'Barber berhasil dihapus.' });
      }
    } catch (err) {
      setIsSubmitting(false);
      setDeleteWarning(null);
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleToggleStatus = async (barber) => {
    const newStatus = barber.status === 'aktif' ? 'nonaktif' : 'aktif';
    try {
      await updateBarberAction(barber.id, { status: newStatus });
      setBarbers((prev) =>
        prev.map((b) => (b.id === barber.id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight font-display">
          Master Barber
        </h1>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          className="gap-1.5 shadow-glow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Barber</span>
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

      {/* Grid of Barbers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {barbers.map((barber) => (
          <Card key={barber.id} className="p-5 flex flex-col justify-between border-dark-750">
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-dark-800 border border-dark-750 shrink-0">
                    <Image
                      src={barber.foto_url || '/images/barber-wahyu.jpg'}
                      alt={barber.nama}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{barber.nama}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 text-[11px] font-bold text-gold-400">
                        <Star className="w-3 h-3 fill-gold-400" />
                        {barber.rating}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {barber.instagram}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(barber)}
                  title="Klik untuk ubah status"
                >
                  <Badge variant={barber.status}>{barber.status}</Badge>
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-gray-500 font-semibold block text-[10px] uppercase">
                    Keahlian:
                  </span>
                  <p className="text-gray-300 font-medium">{barber.keahlian}</p>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block text-[10px] uppercase">
                    Deskripsi:
                  </span>
                  <p className="text-gray-400 leading-relaxed line-clamp-2">
                    {barber.deskripsi}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-dark-750 flex items-center justify-between">
              <span className="text-[11px] text-gray-500 font-mono">ID #{barber.id}</span>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-1 h-7 text-xs"
                onClick={() => handleAttemptDelete(barber)}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Add Barber Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <form onSubmit={handleAddBarber}>
          <Modal.Header>
            <Modal.Title>Tambah Barber</Modal.Title>
          </Modal.Header>

          <Modal.Body className="space-y-3.5">
            <FormField>
              <FormField.Label htmlFor="b-nama" required>
                Nama Barber
              </FormField.Label>
              <Input
                id="b-nama"
                value={newBarber.nama}
                onChange={(e) => setNewBarber({ ...newBarber, nama: e.target.value })}
                required
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField>
                <FormField.Label htmlFor="b-email">Email</FormField.Label>
                <Input
                  id="b-email"
                  type="email"
                  value={newBarber.email}
                  onChange={(e) => setNewBarber({ ...newBarber, email: e.target.value })}
                />
              </FormField>
              <FormField>
                <FormField.Label htmlFor="b-ig">Instagram</FormField.Label>
                <Input
                  id="b-ig"
                  value={newBarber.instagram}
                  onChange={(e) => setNewBarber({ ...newBarber, instagram: e.target.value })}
                />
              </FormField>
            </div>

            <FormField>
              <FormField.Label htmlFor="b-keahlian">Keahlian</FormField.Label>
              <Input
                id="b-keahlian"
                value={newBarber.keahlian}
                onChange={(e) => setNewBarber({ ...newBarber, keahlian: e.target.value })}
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="b-desc">Bio</FormField.Label>
              <Textarea
                id="b-desc"
                value={newBarber.deskripsi}
                onChange={(e) => setNewBarber({ ...newBarber, deskripsi: e.target.value })}
              />
            </FormField>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setIsAddModalOpen(false)}
            >
              Batal
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Simpan
            </Button>
          </Modal.Footer>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteWarning} onClose={() => setDeleteWarning(null)}>
        <Modal.Header>
          <Modal.Title className="text-rose-400">Konfirmasi Hapus Barber</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-dark-850 border border-dark-750">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <p className="text-xs text-gray-300 leading-relaxed">
              {deleteWarning?.message}
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteWarning(null)}>
            Tutup
          </Button>
          <Button
            variant="danger"
            isLoading={isSubmitting}
            onClick={() => handleConfirmDelete(deleteWarning?.barber?.id)}
          >
            Hapus
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
