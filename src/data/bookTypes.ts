import { BookType } from '../types';

export const bookTypes: BookType[] = [
  {
    id: 'general',
    name: 'Buku Umum',
    icon: '📖',
    description: 'Untuk pembaca luas dengan topik populer.'
  },
  {
    id: 'textbook',
    name: 'Buku Ajar',
    icon: '🧑‍🏫',
    description: 'Materi pembelajaran terstruktur untuk akademis.'
  },
  {
    id: 'reference',
    name: 'Buku Referensi',
    icon: '📚',
    description: 'Kumpulan data dan informasi untuk rujukan.'
  },
  {
    id: 'monograph',
    name: 'Buku Monograf',
    icon: '🔬',
    description: 'Studi mendalam tentang satu topik spesifik.'
  }
];
