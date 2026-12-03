'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { initialGallery } from '@/lib/mockData';
import { createClient } from '@/lib/supabase/client';
import { uploadGalleryAction, deleteGalleryAction } from '@/actions/adminActions';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { FormField, Input, Textarea } from '@/components/ui/FormField';
import { UploadCloud, Plus, Trash2, Camera, Eye, AlertTriangle, CheckCircle, Image as ImageIcon } from 'lucide-react';

export default function AdminGalleryPage() {
  const [gallery, setGallery] = useState(initialGallery);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // File upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const [uploadForm, setUploadForm] = useState({
    judul: '',
    kategori: 'Haircut',
    deskripsi: '',
  });

  // Load live gallery data
  useEffect(() => {
    async function loadGallery() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('gallery')
          .select('*')
          .order('uploaded_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setGallery(data);
        }
      } catch {
        // Fallback to initialGallery
      }
    }
    loadGallery();
  }, []);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.judul.trim()) {
      setFeedback({ type: 'error', message: 'Judul gaya rambut wajib diisi.' });
      return;
    }
    if (!selectedFile) {
      setFeedback({ type: 'error', message: 'Silakan pilih berkas foto untuk diunggah.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('judul', uploadForm.judul.trim());
      formData.append('kategori', uploadForm.kategori);
      formData.append('deskripsi', uploadForm.deskripsi.trim());

      const res = await uploadGalleryAction(formData);
      setIsSubmitting(false);

      if (!res.success) {
        setFeedback({ type: 'error', message: res.message || 'Gagal mengunggah foto.' });
      } else {
        setFeedback({ type: 'success', message: 'Foto berhasil dipublikasikan ke galeri!' });
        if (res.data) {
          setGallery((prev) => [res.data, ...prev]);
        }
        // Reset form
        setIsUploadModalOpen(false);
        setSelectedFile(null);
        setPreviewUrl(null);
        setUploadForm({
          judul: '',
          kategori: 'Haircut',
          deskripsi: '',
        });
      }
    } catch (err) {
      setIsSubmitting(false);
      setFeedback({ type: 'error', message: err.message || 'Terjadi kesalahan sistem saat unggah foto.' });
    }
  };

  const handleDeletePhoto = async (id) => {
    if (!id) return;
    setIsSubmitting(true);
    setFeedback({ type: '', message: '' });

    try {
      const res = await deleteGalleryAction(id);
      setIsSubmitting(false);

      if (!res.success) {
        setFeedback({ type: 'error', message: res.message || 'Gagal menghapus foto.' });
      } else {
        setGallery((prev) => prev.filter((p) => p.id !== id));
        setDeleteTarget(null);
        setFeedback({ type: 'success', message: 'Foto berhasil dihapus dari galeri.' });
      }
    } catch (err) {
      setIsSubmitting(false);
      setDeleteTarget(null);
      setFeedback({ type: 'error', message: err.message || 'Terjadi kesalahan sistem saat hapus foto.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white tracking-tight font-display">
          Galeri Portofolio
        </h1>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setFeedback({ type: '', message: '' });
            setIsUploadModalOpen(true);
          }}
          className="gap-1.5 shadow-glow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Unggah Foto</span>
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

      {/* Gallery Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gallery.map((photo) => (
          <Card key={photo.id} className="overflow-hidden border-dark-750 flex flex-col justify-between">
            <div>
              <div className="relative aspect-[4/3] w-full bg-dark-800">
                <Image
                  src={photo.foto_url || '/images/gallery-fade.jpg'}
                  alt={photo.judul || 'Foto Galeri'}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-3 left-3">
                  <Badge variant="gold">{photo.kategori}</Badge>
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-white text-sm mb-1">{photo.judul}</h3>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {photo.deskripsi || 'Tidak ada deskripsi.'}
                </p>
              </div>
            </div>

            <div className="p-4 pt-0 border-t border-dark-750/70 flex items-center justify-between mt-2">
              <span className="text-[11px] text-gray-500 font-mono">ID #{photo.id}</span>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-1 h-7 text-xs"
                onClick={() => setDeleteTarget(photo)}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Upload Modal */}
      <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)}>
        <form onSubmit={handleUploadSubmit}>
          <Modal.Header>
            <Modal.Title>Unggah Foto</Modal.Title>
          </Modal.Header>

          <Modal.Body className="space-y-4">
            {/* File Dropzone / Picker */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-6 border-2 border-dashed border-dark-700 hover:border-gold-500/50 rounded-xl bg-dark-850/50 text-center cursor-pointer transition-colors"
            >
              {previewUrl ? (
                <div className="relative aspect-video max-w-xs mx-auto rounded-lg overflow-hidden border border-gold-500/40">
                  <Image
                    src={previewUrl}
                    alt="Preview Unggahan"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-dark-950/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <span className="text-xs text-white bg-dark-900/80 px-2 py-1 rounded">Ganti Foto</span>
                  </div>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-gold-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-white">
                    Pilih berkas foto
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">
                    JPG, PNG, WebP (Maks. 5 MB)
                  </p>
                </>
              )}
            </div>

            <FormField>
              <FormField.Label htmlFor="g-judul" required>
                Judul
              </FormField.Label>
              <Input
                id="g-judul"
                value={uploadForm.judul}
                onChange={(e) => setUploadForm({ ...uploadForm, judul: e.target.value })}
                required
              />
            </FormField>

            <FormField>
              <FormField.Label htmlFor="g-kategori" required>
                Kategori
              </FormField.Label>
              <select
                id="g-kategori"
                value={uploadForm.kategori}
                onChange={(e) => setUploadForm({ ...uploadForm, kategori: e.target.value })}
                className="flex h-11 w-full rounded-lg border border-dark-700 bg-dark-900 px-3 py-2 text-sm text-gray-100 focus-ring"
              >
                <option value="Haircut">Haircut</option>
                <option value="Styling">Styling</option>
                <option value="Beard">Beard</option>
                <option value="Interior">Interior</option>
              </select>
            </FormField>

            <FormField>
              <FormField.Label htmlFor="g-desc">Deskripsi</FormField.Label>
              <Textarea
                id="g-desc"
                value={uploadForm.deskripsi}
                onChange={(e) => setUploadForm({ ...uploadForm, deskripsi: e.target.value })}
              />
            </FormField>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
            >
              Batal
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Unggah
            </Button>
          </Modal.Footer>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <Modal.Header>
          <Modal.Title className="text-rose-400">Hapus Foto dari Galeri?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-xs text-gray-300 leading-relaxed">
            Hapus foto <strong className="text-white">&ldquo;{deleteTarget?.judul}&rdquo;</strong> dari galeri?
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Batal
          </Button>
          <Button
            variant="danger"
            isLoading={isSubmitting}
            onClick={() => handleDeletePhoto(deleteTarget?.id)}
          >
            Hapus
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}