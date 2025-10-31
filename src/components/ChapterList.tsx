import React from 'react';
import { motion, Reorder } from 'framer-motion';
import { GripVertical, Plus, Trash2, Edit2 } from 'lucide-react';
import { Chapter } from '../types';
import SkeletonLoader from './SkeletonLoader';

interface ChapterListProps {
  chapters: Chapter[];
  activeChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onReorderChapters: (chapters: Chapter[]) => void;
  onAddChapter: () => void;
  onDeleteChapter: (chapterId: string) => void;
  isLoading: boolean;
}

const ChapterList: React.FC<ChapterListProps> = ({
  chapters,
  activeChapterId,
  onSelectChapter,
  onReorderChapters,
  onAddChapter,
  onDeleteChapter,
  isLoading,
}) => {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Daftar Bab</h2>
        <button
          onClick={onAddChapter}
          className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Tambah Bab
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-2">
        {isLoading ? (
          <SkeletonLoader count={5} />
        ) : chapters.length > 0 ? (
          <Reorder.Group axis="y" values={chapters} onReorder={onReorderChapters}>
            {chapters.map((chapter) => (
              <Reorder.Item key={chapter.id} value={chapter}>
                <motion.div
                  layout
                  className={`group flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    activeChapterId === chapter.id
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-transparent bg-white hover:bg-gray-50'
                  }`}
                  onClick={() => onSelectChapter(chapter.id)}
                >
                  <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-indigo-600">Bab {chapter.order}</span>
                    </div>
                    <h3 className="font-medium text-sm text-gray-900 truncate">{chapter.title}</h3>
                    <p className="text-xs text-gray-500">{chapter.content.length} karakter</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChapter(chapter.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-red-600 hover:bg-red-50 rounded transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <Edit2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Belum ada bab.</p>
            <p className="text-sm">Klik "Tambah Bab" atau "Generate Outline".</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChapterList;
