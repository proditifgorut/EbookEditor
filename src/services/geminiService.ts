import { GoogleGenerativeAI } from '@google/generative-ai';
import { bookTypes } from '../data/bookTypes';

// PERINGATAN: Menyimpan API key langsung di kode sisi klien tidak aman.
// Key ini akan terlihat oleh siapa saja yang memeriksa kode website.
const API_KEY = 'AIzaSyB2TJffjObbFZ0eD_rYueEVcyHy9oqiI6o';

let genAI: GoogleGenerativeAI | null = null;

try {
  if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY);
  }
} catch (error) {
  console.error("Gagal menginisialisasi Gemini AI. Pastikan API Key valid.", error);
}

export const isGeminiAvailable = () => !!genAI;

export const generateContent = async (prompt: string): Promise<string> => {
  if (!genAI) {
    throw new Error('Layanan AI tidak diinisialisasi. Periksa API Key Anda.');
  }

  try {
    // Upaya terakhir: Menggunakan model 'flash' terbaru yang efisien.
    // Jika ini gagal, masalahnya hampir pasti ada pada API Key atau pengaturan proyek Google Cloud.
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error('Error generating content from Gemini:', error);
    if (error.message?.includes('400') || error.message?.includes('API key not valid')) {
        throw new Error('API Key tidak valid. Silakan periksa kembali atau buat yang baru.');
    }
    if (error.message?.includes('404') || error.message?.includes('not found')) {
        throw new Error('Model AI tidak ditemukan untuk API Key Anda. Pastikan Generative Language API aktif di proyek Google Cloud Anda.');
    }
    if (error.message?.includes('429')) {
        throw new Error('Terlalu banyak permintaan. Silakan tunggu sejenak.');
    }
    throw new Error('Gagal menghubungi layanan AI. Periksa koneksi internet Anda.');
  }
};

const getBookTypeName = (bookTypeId: string) => {
  return bookTypes.find(bt => bt.id === bookTypeId)?.name || 'buku';
}

export const generateChapterOutline = async (
  topic: string,
  bookType: string,
  numChapters: number
): Promise<string[]> => {
  const bookTypeName = getBookTypeName(bookType);
  const prompt = `Buatkan outline untuk sebuah ${bookTypeName} dengan judul "${topic}".
  Jenis buku ini adalah ${bookTypeName}, jadi sesuaikan struktur dan isi babnya.
  Buat ${numChapters} judul bab yang terstruktur dan informatif.
  Format: berikan hanya daftar judul bab, satu per baris, tanpa numbering atau karakter tambahan seperti tanda hubung.`;

  const content = await generateContent(prompt);
  return content.split('\n').filter(line => line.trim().length > 0 && !line.startsWith('* '));
};

export const generateChapterContent = async (
  bookTitle: string,
  chapterTitle: string,
  bookType: string,
  additionalContext?: string
): Promise<string> => {
  const bookTypeName = getBookTypeName(bookType);
  const prompt = `Tulis konten lengkap untuk bab "${chapterTitle}" dari sebuah ${bookTypeName} berjudul "${bookTitle}".
  ${additionalContext ? `Konteks tambahan: ${additionalContext}` : ''}
  
  Buatlah konten yang:
  - Sesuai untuk jenis buku: ${bookTypeName}.
  - Informatif, mendalam, dan edukatif.
  - Terstruktur dengan baik (gunakan heading, sub-heading, paragraf, dan list jika perlu).
  - Mudah dipahami oleh target pembaca.
  - Panjang minimal 500 kata.
  - Gunakan format markdown untuk struktur (contoh: # Heading 1, ## Heading 2, **bold**, *italic*).`;

  return await generateContent(prompt);
};

export const improveContent = async (content: string, instruction: string): Promise<string> => {
  const prompt = `Perbaiki konten berikut berdasarkan instruksi: "${instruction}"
  
  Konten Awal:
  ${content}
  
  Berikan hanya hasil perbaikan dalam format markdown, tanpa penjelasan tambahan.`;

  return await generateContent(prompt);
};
