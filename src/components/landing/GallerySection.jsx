'use client';

import { useState } from 'react';
import Image from 'next/image';
import { initialGallery } from '@/lib/mockData';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Eye } from 'lucide-react';

export function GallerySection({ gallery = initialGallery }) {
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [previewPhoto, setPreviewPhoto] = useState(null);

  const filters = ['Semua', 'Haircut', 'Styling', 'Beard'];

  const filteredGallery =
    activeFilter === 'Semua'
      ? gallery
      : gallery.filter((item) => item.kategori === activeFilter);

  return (
    <section id="gallery" className="py-20 bg-dark-900/60 border-t border-dark-750/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Galeri Hasil Cukur
          </h2>

          <div className="flex items-center justify-center gap-2 mt-8">
            {filters.map((fil) => (
              <button
                key={fil}
                type="button"
                onClick={() => setActiveFilter(fil)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeFilter === fil
                    ? 'bg-gold-500 text-dark-950 shadow-glow-sm'
                    : 'bg-dark-800 text-gray-300 hover:bg-dark-750 hover:text-white border border-dark-700'
                }`}
              >
                {fil}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setPreviewPhoto(item)}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-dark-700 bg-dark-800 cursor-pointer shadow-card transition-all hover:border-gold-500/50"
            >
              <Image
                src={item.foto_url}
                alt={item.judul}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="gold" className="text-[10px]">
                    {item.kategori}
                  </Badge>
                  <Eye className="w-4 h-4 text-white" />
                </div>
                <h4 className="text-white font-bold text-sm">{item.judul}</h4>
                <p className="text-xs text-gray-300 line-clamp-1">{item.deskripsi}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Preview Photo */}
      <Modal isOpen={!!previewPhoto} onClose={() => setPreviewPhoto(null)} className="max-w-2xl">
        {previewPhoto && (
          <div>
            <div className="relative aspect-video w-full bg-black">
              <Image
                src={previewPhoto.foto_url}
                alt={previewPhoto.judul}
                fill
                className="object-contain"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between gap-4 mb-2">
                <h3 className="text-lg font-bold text-white">{previewPhoto.judul}</h3>
                <Badge variant="gold">{previewPhoto.kategori}</Badge>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{previewPhoto.deskripsi}</p>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
