import React, { useState } from 'react';
import { Book, Menu, X, Download, Sparkles, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Chapter } from './types';
import EbookMetadata from './components/EbookMetadata';
import ChapterList from './components/ChapterList';
import TextEditor from './components/TextEditor';
import ExportModal from './components/ExportModal';
import { generateChapterOutline, isGeminiAvailable } from './services/geminiService';
import { useEbook } from './hooks/useEbook';
import { useNotification } from './contexts/NotificationContext';
import { v4 as uuidv4 } from 'uuid';

function App() {
  const [showSidebar, setShowSidebar] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'metadata' | 'chapters'>('metadata');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [isGeneratingOutline, setIsGeneratingOutline] = useState(false);
  
  const { ebook, updateEbook, addChapter, updateChapter, deleteChapter, reorderChapters, replaceChapters } = useEbook();
  const { addNotification } = useNotification();

  const handleAddChapterAndSelect = () => {
    const newChapterId = addChapter();
    setActiveChapterId(newChapterId);
    setActiveTab('chapters');
  };

  const handleDeleteChapterAndSelect = (chapterId: string) => {
    if (confirm('Anda yakin ingin menghapus bab ini? Tindakan ini tidak dapat diurungkan.')) {
      const chapterToDeleteIndex = ebook.chapters.findIndex(c => c.id === chapterId);
      deleteChapter(chapterId);
      
      if (activeChapterId === chapterId) {
        if (ebook.chapters.length > 1) {
          const nextChapter = ebook.chapters[chapterToDeleteIndex] || ebook.chapters[chapterToDeleteIndex - 1];
          setActiveChapterId(nextChapter.id);
        } else {
          setActiveChapterId(null);
        }
      }
      addNotification('Bab berhasil dihapus', 'success');
    }
  };

  const handleGenerateOutline = async () => {
    if (!ebook.title || !ebook.bookType) {
      addNotification('Silakan isi judul dan pilih jenis buku', 'error');
      return;
    }

    const numChaptersStr = prompt('Berapa bab yang ingin dibuat? (1-20)', '5');
    if (!numChaptersStr) return;

    const numChapters = parseInt(numChaptersStr, 10);
    if (isNaN(numChapters) || numChapters < 1 || numChapters > 20) {
      addNotification('Jumlah bab harus antara 1 dan 20', 'error');
      return;
    }

    setIsGeneratingOutline(true);
    try {
      const titles = await generateChapterOutline(ebook.title, ebook.bookType, numChapters);
      const newChapters: Chapter[] = titles.slice(0, numChapters).map((title, index) => ({
        id: uuidv4(),
        title: title.trim().replace(/^- |^\* /, ''),
        content: '',
        order: index + 1,
      }));

      replaceChapters(newChapters);
      addNotification('Outline berhasil dibuat!', 'success');
      setActiveTab('chapters');
      if (newChapters.length > 0) {
        setActiveChapterId(newChapters[0].id);
      }
    } catch (error: any) {
      addNotification(error.message || 'Gagal membuat outline.', 'error');
    } finally {
      setIsGeneratingOutline(false);
    }
  };

  const activeChapter = ebook.chapters.find((ch) => ch.id === activeChapterId) || null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {showSidebar ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Book className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Aplikasi Penulis Buku</h1>
                  <p className="text-xs text-gray-600 hidden sm:block">Didukung oleh AI Gemini</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateOutline}
                disabled={isGeneratingOutline}
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50"
              >
                {isGeneratingOutline ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}
                <span className="hidden sm:inline">Generate Outline</span>
              </button>

              <button
                onClick={() => setShowExportModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Download className="w-5 h-5" />
                <span className="hidden sm:inline">Export</span>
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {!isGeminiAvailable() && (
        <div className="bg-yellow-100 border-b border-yellow-300 text-yellow-800 px-4 py-3 text-center text-sm flex items-center justify-center gap-2">
            <AlertTriangle className="w-5 h-5"/>
            Layanan AI tidak dapat diinisialisasi. Fitur AI mungkin tidak berfungsi. Pastikan API Key valid.
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)]">
          <AnimatePresence>
            {showSidebar && (
              <motion.div
                initial={{ x: -300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -300, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="lg:col-span-3 space-y-4"
              >
                <div className="bg-white rounded-xl shadow-lg p-4 h-full flex flex-col">
                  <div className="flex border-b border-gray-200 mb-4">
                    <button onClick={() => setActiveTab('metadata')} className={`flex-1 py-2 text-sm font-semibold transition-colors ${activeTab === 'metadata' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}>
                      Info Buku
                    </button>
                    <button onClick={() => setActiveTab('chapters')} className={`flex-1 py-2 text-sm font-semibold transition-colors ${activeTab === 'chapters' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600 hover:text-gray-900'}`}>
                      Bab ({ebook.chapters.length})
                    </button>
                  </div>

                  {activeTab === 'metadata' ? (
                    <EbookMetadata ebook={ebook} onUpdateMetadata={updateEbook} />
                  ) : (
                    <ChapterList
                      chapters={ebook.chapters}
                      activeChapterId={activeChapterId}
                      onSelectChapter={setActiveChapterId}
                      onReorderChapters={reorderChapters}
                      onAddChapter={handleAddChapterAndSelect}
                      onDeleteChapter={handleDeleteChapterAndSelect}
                      isLoading={isGeneratingOutline}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className={`${showSidebar ? 'lg:col-span-9' : 'lg:col-span-12'} h-full transition-all duration-300`}>
            <TextEditor
              key={activeChapter?.id}
              chapter={activeChapter}
              bookTitle={ebook.title}
              bookType={ebook.bookType}
              updateChapter={updateChapter}
            />
          </div>
        </div>
      </div>

      {showExportModal && (
        <ExportModal ebook={ebook} onClose={() => setShowExportModal(false)} />
      )}
    </div>
  );
}

export default App;
