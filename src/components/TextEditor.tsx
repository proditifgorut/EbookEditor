import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, Save, Wand2, Loader2, Edit2 } from 'lucide-react';
import { Chapter } from '../types';
import { generateChapterContent, improveContent } from '../services/geminiService';
import { useNotification } from '../contexts/NotificationContext';

interface TextEditorProps {
  chapter: Chapter | null;
  bookTitle: string;
  bookType: string;
  updateChapter: (chapterId: string, updates: Partial<Chapter>) => void;
}

const TextEditor: React.FC<TextEditorProps> = ({ chapter, bookTitle, bookType, updateChapter }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [improveInstruction, setImproveInstruction] = useState('');
  const [showImproveInput, setShowImproveInput] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const { addNotification } = useNotification();

  useEffect(() => {
    if (chapter) {
      setTitle(chapter.title);
      setContent(chapter.content);
      setLastSaved(null); // Reset save status on chapter change
    }
  }, [chapter]);

  useEffect(() => {
    if (!chapter) return;

    const handler = setTimeout(() => {
      if (title !== chapter.title || content !== chapter.content) {
        updateChapter(chapter.id, { title, content });
        setLastSaved(new Date());
      }
    }, 1500);

    return () => {
      clearTimeout(handler);
    };
  }, [title, content, chapter, updateChapter]);

  const handleGenerateContent = async () => {
    if (!chapter) return;
    if (!title.trim()) {
      addNotification('Judul bab tidak boleh kosong', 'error');
      return;
    }
    setIsGenerating(true);
    try {
      const generated = await generateChapterContent(bookTitle, title, bookType);
      setContent(generated);
      addNotification('Konten berhasil dibuat oleh AI', 'success');
    } catch (error: any) {
      addNotification(error.message || 'Gagal menghasilkan konten', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImproveContent = async () => {
    if (!improveInstruction.trim() || !chapter) return;
    setIsGenerating(true);
    try {
      const improved = await improveContent(content, improveInstruction);
      setContent(improved);
      setImproveInstruction('');
      setShowImproveInput(false);
      addNotification('Konten berhasil diperbaiki', 'success');
    } catch (error: any) {
      addNotification(error.message || 'Gagal memperbaiki konten', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const wordCount = useMemo(() => content.split(/\s+/).filter(Boolean).length, [content]);

  if (!chapter) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 h-full flex items-center justify-center">
        <div className="text-center text-gray-400">
          <Edit2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-gray-500">Selamat Datang!</h3>
          <p>Pilih atau buat bab baru untuk memulai menulis.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-full flex flex-col">
      <div className="mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-2xl font-bold text-gray-900 border-b-2 border-transparent focus:border-indigo-600 outline-none pb-2 transition-colors"
          placeholder="Judul Bab..."
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={handleGenerateContent} disabled={isGenerating} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          Generate AI
        </button>

        <button onClick={() => setShowImproveInput(!showImproveInput)} disabled={isGenerating || !content.trim()} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          <Wand2 className="w-4 h-4" />
          Perbaiki
        </button>

        {lastSaved && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm ml-auto">
            <Save className="w-4 h-4" />
            Tersimpan {lastSaved.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>

      {showImproveInput && (
        <div className="mb-4 flex gap-2">
          <input type="text" value={improveInstruction} onChange={(e) => setImproveInstruction(e.target.value)} placeholder="Instruksi perbaikan (cth: 'Jelaskan lebih detail...')" className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent" onKeyPress={(e) => e.key === 'Enter' && handleImproveContent()} />
          <button onClick={handleImproveContent} disabled={isGenerating} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50">
            Terapkan
          </button>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full h-full p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-sm leading-relaxed" placeholder="Tulis konten bab di sini... atau gunakan AI untuk generate otomatis!" />
      </div>

      <div className="mt-4 text-xs text-gray-500 flex items-center justify-between">
        <span>{content.length} karakter</span>
        <span>{wordCount} kata</span>
        <span>~{Math.ceil(wordCount / 250)} menit baca</span>
      </div>
    </div>
  );
};

export default TextEditor;
