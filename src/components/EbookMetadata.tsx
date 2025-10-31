import React from 'react';
import { Book, User, FileText } from 'lucide-react';
import { Ebook } from '../types';
import BookTypeSelector from './BookTypeSelector';

interface EbookMetadataProps {
  ebook: Ebook;
  onUpdateMetadata: (updates: Partial<Ebook>) => void;
}

const EbookMetadata: React.FC<EbookMetadataProps> = ({ ebook, onUpdateMetadata }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Informasi Buku</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Book className="w-4 h-4 inline mr-2" />
            Judul Buku
          </label>
          <input
            type="text"
            value={ebook.title}
            onChange={(e) => onUpdateMetadata({ title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Masukkan judul buku..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <User className="w-4 h-4 inline mr-2" />
            Penulis
          </label>
          <input
            type="text"
            value={ebook.author}
            onChange={(e) => onUpdateMetadata({ author: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Nama penulis..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Deskripsi
          </label>
          <textarea
            value={ebook.description}
            onChange={(e) => onUpdateMetadata({ description: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            placeholder="Deskripsi singkat tentang buku..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Jenis Buku</label>
          <BookTypeSelector
            selectedBookType={ebook.bookType}
            onSelectBookType={(bookTypeId) => onUpdateMetadata({ bookType: bookTypeId })}
          />
        </div>
      </div>
    </div>
  );
};

export default EbookMetadata;
