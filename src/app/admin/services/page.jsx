'use client';

import { useState, useEffect, useMemo } from 'react';
import { initialServices } from '@/lib/mockData';
import {
  createServiceAction,
  updateServiceAction,
  deleteServiceAction,
} from '@/actions/adminActions';
import { createClient } from '@/lib/supabase/client';
import { formatIDR } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { FormField, Input, Textarea } from '@/components/ui/FormField';
import { Table } from '@/components/ui/DataTable';
import {
  Plus,
  Trash2,
  Edit2,
  Clock,
  Flame,
  AlertTriangle,
  CheckCircle,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function AdminServicesPage() {
  const [services, setServices] = useState(initialServices);
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteWarning, setDeleteWarning] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Add Form State
  const [newService, setNewService] = useState({
    nama: '',
    kategori: 'Dewasa',
    harga: '',
    durasi: '30',
    deskripsi: '',
    is_popular: false,
  });
  const [isCustomAddCat, setIsCustomAddCat] = useState(false);
  const [customAddCatName, setCustomAddCatName] = useState('');

  // Edit Form State
  const [editService, setEditService] = useState(null);
  const [isCustomEditCat, setIsCustomEditCat] = useState(false);
  const [customEditCatName, setCustomEditCatName] = useState('');

  // Load live data from Supabase
  useEffect(() => {
    async function loadServices() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from('services').select('*').order('harga');
        if (!error && data && data.length > 0) {
          setServices(data);
        }
      } catch {
        // Fallback to mock data
      }
    }
    loadServices();
  }, []);

  // Compute dynamic category / kelas list from services
  const categoriesList = useMemo(() => {
    const set = new Set(services.map((s) => s.kategori).filter(Boolean));
    if (set.size === 0) {
      set.add('Dewasa');
      set.add('Anak-anak');
    }
    return Array.from(set);
  }, [services]);

  const filtered =
    selectedCat === 'Semua'
      ? services
      : services.filter((s) => s.kategori === selectedCat);

  // Handle Add Service (with support for custom class/category)
  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newService.nama || !newService.harga) return;

    const finalKategori = isCustomAddCat
      ? customAddCatName.trim() || 'Dewasa'
      : newService.kategori;

    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const payload = {
        ...newService,
        kategori: finalKategori,
      };

      const res = await createServiceAction(payload);
      setIsSubmitting(false);

      if (!res.success) {
        setFeedback({ type: 'error', message: res.message });
      } else {
        setFeedback({
          type: 'success',
          message: `Layanan baru berhasil ditambahkan pada kelas "${finalKategori}".`,
        });
        if (res.data) setServices((prev) => [...prev, res.data]);
        setIsAddModalOpen(false);
        setIsCustomAddCat(false);
        setCustomAddCatName('');
        setNewService({
          nama: '',
          kategori: finalKategori,
          harga: '',
          durasi: '30',
          deskripsi: '',
          is_popular: false,
        });
      }
    } catch (err) {
      setIsSubmitting(false);
      setFeedback({ type: 'error', message: err.message });
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (service) => {
    setEditService({
      ...service,
      harga: String(service.harga),
      durasi: String(service.durasi),
    });
    setIsCustomEditCat(false);
    setCustomEditCatName('');
    setIsEditModalOpen(true);
  };

  // Handle Save Edit Service
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editService || !editService.nama || !editService.harga) return;

    const finalKategori = isCustomEditCat
      ? customEditCatName.trim() || editService.kategori
      : editService.kategori;

    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const updates = {
        nama: editService.nama.trim(),
        kategori: finalKategori,
        harga: parseInt(editService.harga) || 0,
        durasi: parseInt(editService.durasi) || 30,
        deskripsi: editService.deskripsi?.trim() || null,
        is_popular: Boolean(editService.is_popular),
      };

      const res = await updateServiceAction(editService.id, updates);
      setIsSubmitting(false);

      if (!res.success) {
        setFeedback({ type: 'error', message: res.message });
      } else {
        setServices((prev) =>
          prev.map((s) => (s.id === editService.id ? { ...s, ...updates } : s))
        );
        setIsEditModalOpen(false);
        setEditService(null);
        setFeedback({
          type: 'success',
          message: `Layanan "${updates.nama}" berhasil diperbarui.`,
        });
      }
    } catch (err) {
      setIsSubmitting(false);
      setFeedback({ type: 'error', message: err.message });
    }
  };

  // Handle Delete Service
  const handleAttemptDelete = (service) => {
    setDeleteWarning({
      service,
      message: `Apakah Anda yakin ingin menghapus layanan "${service.nama}" (${formatIDR(service.harga)})? Kelas "${service.kategori}" akan otomatis berkurang jika layanan ini dihapus.`,
    });
  };

  const handleConfirmDelete = async (id) => {
    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const res = await deleteServiceAction(id);
      setIsSubmitting(false);

      if (!res.success) {
        setDeleteWarning(null);
        setFeedback({ type: 'error', message: res.message });
      } else {
        setServices((prev) => prev.filter((s) => s.id !== id));
        setDeleteWarning(null);
        setFeedback({ type: 'success', message: 'Layanan berhasil dihapus.' });
      }
    } catch (err) {
      setIsSubmitting(false);
      setDeleteWarning(null);
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight font-display">
            Layanan & Kelas
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {categoriesList.length} kelas aktif
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setIsCustomAddCat(false);
              setCustomAddCatName('');
              setIsAddModalOpen(true);
            }}
            className="gap-1.5 shadow-glow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Layanan</span>
          </Button>
        </div>
      </div>

      {/* Notification Toast */}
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

      {/* Dynamic Category / Kelas Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['Semua', ...categoriesList].map((cat) => {
          const count =
            cat === 'Semua'
              ? services.length
              : services.filter((s) => s.kategori === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                selectedCat === cat
                  ? 'bg-gold-500 text-dark-950 font-bold shadow-sm'
                  : 'bg-dark-850 hover:bg-dark-800 text-gray-300 border border-dark-750'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  selectedCat === cat
                    ? 'bg-dark-950/20 text-dark-950'
                    : 'bg-dark-750 text-gray-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Services Table */}
      <Card className="border-dark-750 overflow-hidden">
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.HeaderCell>Nama Layanan</Table.HeaderCell>
              <Table.HeaderCell>Kelas / Kategori</Table.HeaderCell>
              <Table.HeaderCell>Harga (Tarif)</Table.HeaderCell>
              <Table.HeaderCell>Durasi Pengerjaan</Table.HeaderCell>
              <Table.HeaderCell>Tag Populer</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Aksi</Table.HeaderCell>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {filtered.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={6} className="text-center py-8 text-gray-400 text-xs">
                  Tidak ada layanan pada kelas ini.
                </Table.Cell>
              </Table.Row>
            ) : (
              filtered.map((service) => (
                <Table.Row key={service.id}>
                  <Table.Cell>
                    <div className="font-bold text-white text-sm">{service.nama}</div>
                    <div className="text-[11px] text-gray-400 max-w-sm truncate mt-0.5">
                      {service.deskripsi || '-'}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant="default" className="text-xs">
                      {service.kategori}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="font-extrabold text-gold-400 text-sm">
                      {formatIDR(service.harga)}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-1.5 text-xs text-gray-300">
                      <Clock className="w-3.5 h-3.5 text-gold-400" />
                      <span>± {service.durasi} menit</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    {service.is_popular ? (
                      <Badge variant="gold" className="gap-1">
                        <Flame className="w-3 h-3 text-gold-400 fill-gold-400" />
                        <span>Populer</span>
                      </Badge>
                    ) : (
                      <span className="text-gray-500 text-xs">-</span>
                    )}
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-300 hover:text-gold-400 hover:bg-dark-800 gap-1 h-7 text-xs"
                        onClick={() => handleOpenEdit(service)}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-1 h-7 text-xs"
                        onClick={() => handleAttemptDelete(service)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </Card>

      {/* Add Service Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
        <form onSubmit={handleAddService}>
          <Modal.Header>
            <Modal.Title>Tambah Layanan</Modal.Title>
          </Modal.Header>

          <Modal.Body className="space-y-3.5">
            <FormField>
              <FormField.Label htmlFor="s-nama" required>
                Nama Layanan
              </FormField.Label>
              <Input
                id="s-nama"
                value={newService.nama}
                onChange={(e) => setNewService({ ...newService, nama: e.target.value })}
                required
              />
            </FormField>

            {/* Category / Kelas Selection with Add Custom Option */}
            <div className="space-y-2">
              <FormField>
                <FormField.Label htmlFor="s-cat" required>
                  Kelas / Kategori Layanan
                </FormField.Label>
                <div className="space-y-2">
                  <select
                    id="s-cat"
                    value={isCustomAddCat ? '__NEW__' : newService.kategori}
                    onChange={(e) => {
                      if (e.target.value === '__NEW__') {
                        setIsCustomAddCat(true);
                      } else {
                        setIsCustomAddCat(false);
                        setNewService({ ...newService, kategori: e.target.value });
                      }
                    }}
                    className="flex h-11 w-full rounded-lg border border-dark-700 bg-dark-900 px-3 py-2 text-sm text-gray-100 focus-ring"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        Kelas: {cat}
                      </option>
                    ))}
                    <option value="__NEW__" className="text-gold-400 font-semibold">
                      + Buat Kelas Baru...
                    </option>
                  </select>

                  {/* Input for Brand New Class */}
                  {isCustomAddCat && (
                    <div className="p-3 rounded-lg bg-dark-850 border border-gold-500/30 space-y-1.5 animate-slide-up">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-400">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Nama Kelas / Kategori Baru:</span>
                      </div>
                      <Input
                        placeholder="VIP, Pelajar"
                        value={customAddCatName}
                        onChange={(e) => setCustomAddCatName(e.target.value)}
                        required={isCustomAddCat}
                        autoFocus
                      />
                    </div>
                  )}
                </div>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField>
                <FormField.Label htmlFor="s-harga" required>
                  Harga (IDR)
                </FormField.Label>
                <Input
                  id="s-harga"
                  type="number"
                  placeholder="35000"
                  value={newService.harga}
                  onChange={(e) => setNewService({ ...newService, harga: e.target.value })}
                  required
                />
              </FormField>

              <FormField>
                <FormField.Label htmlFor="s-durasi" required>
                  Durasi (Menit)
                </FormField.Label>
                <Input
                  id="s-durasi"
                  type="number"
                  placeholder="30"
                  value={newService.durasi}
                  onChange={(e) => setNewService({ ...newService, durasi: e.target.value })}
                  required
                />
              </FormField>
            </div>

            <FormField>
              <FormField.Label htmlFor="s-desc">Deskripsi</FormField.Label>
              <Textarea
                id="s-desc"
                value={newService.deskripsi}
                onChange={(e) => setNewService({ ...newService, deskripsi: e.target.value })}
              />
            </FormField>

            <div className="flex items-center gap-2 pt-1">
              <input
                id="s-popular"
                type="checkbox"
                checked={newService.is_popular}
                onChange={(e) => setNewService({ ...newService, is_popular: e.target.checked })}
                className="w-4 h-4 rounded border-dark-700 text-gold-500 focus:ring-gold-500 bg-dark-900"
              />
              <label htmlFor="s-popular" className="text-xs text-gray-300 font-medium">
                Tandai Populer
              </label>
            </div>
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

      {/* Edit Service Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
        {editService && (
          <form onSubmit={handleSaveEdit}>
            <Modal.Header>
              <Modal.Title>Edit Layanan</Modal.Title>
            </Modal.Header>

            <Modal.Body className="space-y-3.5">
              <FormField>
                <FormField.Label htmlFor="edit-nama" required>
                  Nama Layanan
                </FormField.Label>
                <Input
                  id="edit-nama"
                  value={editService.nama}
                  onChange={(e) => setEditService({ ...editService, nama: e.target.value })}
                  required
                />
              </FormField>

              {/* Edit Category / Kelas */}
              <div className="space-y-2">
                <FormField>
                  <FormField.Label htmlFor="edit-cat" required>
                    Kelas / Kategori Layanan
                  </FormField.Label>
                  <div className="space-y-2">
                    <select
                      id="edit-cat"
                      value={isCustomEditCat ? '__NEW__' : editService.kategori}
                      onChange={(e) => {
                        if (e.target.value === '__NEW__') {
                          setIsCustomEditCat(true);
                        } else {
                          setIsCustomEditCat(false);
                          setEditService({ ...editService, kategori: e.target.value });
                        }
                      }}
                      className="flex h-11 w-full rounded-lg border border-dark-700 bg-dark-900 px-3 py-2 text-sm text-gray-100 focus-ring"
                    >
                      {categoriesList.map((cat) => (
                        <option key={cat} value={cat}>
                          Kelas: {cat}
                        </option>
                      ))}
                      <option value="__NEW__" className="text-gold-400 font-semibold">
                        + Pindahkan ke Kelas Baru...
                      </option>
                    </select>

                    {isCustomEditCat && (
                      <div className="p-3 rounded-lg bg-dark-850 border border-gold-500/30 space-y-1.5 animate-slide-up">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-400">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Nama Kelas Baru:</span>
                        </div>
                        <Input
                          placeholder="VIP, Pelajar"
                          value={customEditCatName}
                          onChange={(e) => setCustomEditCatName(e.target.value)}
                          required={isCustomEditCat}
                          autoFocus
                        />
                      </div>
                    )}
                  </div>
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <FormField>
                  <FormField.Label htmlFor="edit-harga" required>
                    Harga (IDR)
                  </FormField.Label>
                  <Input
                    id="edit-harga"
                    type="number"
                    value={editService.harga}
                    onChange={(e) => setEditService({ ...editService, harga: e.target.value })}
                    required
                  />
                </FormField>

                <FormField>
                  <FormField.Label htmlFor="edit-durasi" required>
                    Durasi (Menit)
                  </FormField.Label>
                  <Input
                    id="edit-durasi"
                    type="number"
                    value={editService.durasi}
                    onChange={(e) => setEditService({ ...editService, durasi: e.target.value })}
                    required
                  />
                </FormField>
              </div>

              <FormField>
                <FormField.Label htmlFor="edit-desc">Deskripsi Layanan</FormField.Label>
                <Textarea
                  id="edit-desc"
                  value={editService.deskripsi || ''}
                  onChange={(e) => setEditService({ ...editService, deskripsi: e.target.value })}
                />
              </FormField>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="edit-popular"
                  type="checkbox"
                  checked={editService.is_popular}
                  onChange={(e) => setEditService({ ...editService, is_popular: e.target.checked })}
                  className="w-4 h-4 rounded border-dark-700 text-gold-500 focus:ring-gold-500 bg-dark-900"
                />
                <label htmlFor="edit-popular" className="text-xs text-gray-300 font-medium">
                  Tandai Populer
                </label>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="secondary"
                type="button"
                onClick={() => setIsEditModalOpen(false)}
              >
                Batal
              </Button>
              <Button variant="primary" type="submit" isLoading={isSubmitting}>
                Simpan
              </Button>
            </Modal.Footer>
          </form>
        )}
      </Modal>

      {/* Delete Warning Modal */}
      <Modal isOpen={!!deleteWarning} onClose={() => setDeleteWarning(null)}>
        <Modal.Header>
          <Modal.Title className="text-rose-400">Konfirmasi Hapus Layanan</Modal.Title>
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
            onClick={() => handleConfirmDelete(deleteWarning?.service?.id)}
          >
            Hapus
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
