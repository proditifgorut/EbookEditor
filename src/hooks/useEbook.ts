import { useState, useEffect } from 'react';
import { Ebook, Chapter } from '../types';
import { v4 as uuidv4 } from 'uuid';

const initialEbook: Ebook = {
  id: uuidv4(),
  title: 'Buku Baru Saya',
  author: '',
  bookType: 'general',
  description: '',
  chapters: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const useEbook = () => {
  const [ebook, setEbook] = useState<Ebook>(initialEbook);

  useEffect(() => {
    try {
      const savedEbook = localStorage.getItem('currentEbook');
      if (savedEbook) {
        const parsedEbook: Ebook = JSON.parse(savedEbook);
        // Migration for old structure with 'category'
        if ((parsedEbook as any).category && !parsedEbook.bookType) {
          parsedEbook.bookType = 'general';
          delete (parsedEbook as any).category;
        }
        setEbook(parsedEbook);
      }
    } catch (error) {
      console.error("Failed to load ebook from localStorage", error);
      localStorage.removeItem('currentEbook');
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('currentEbook', JSON.stringify(ebook));
    } catch (error) {
      console.error("Failed to save ebook to localStorage", error);
    }
  }, [ebook]);

  const updateEbook = (updates: Partial<Ebook>) => {
    setEbook((prev) => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  };

  const addChapter = () => {
    const newChapter: Chapter = {
      id: uuidv4(),
      title: `Bab ${ebook.chapters.length + 1}`,
      content: '',
      order: ebook.chapters.length + 1,
    };
    updateEbook({ chapters: [...ebook.chapters, newChapter] });
    return newChapter.id;
  };

  const updateChapter = (chapterId: string, updates: Partial<Chapter>) => {
    updateEbook({
      chapters: ebook.chapters.map((ch) =>
        ch.id === chapterId ? { ...ch, ...updates } : ch
      ),
    });
  };

  const deleteChapter = (chapterId: string) => {
    updateEbook({
      chapters: ebook.chapters
        .filter((ch) => ch.id !== chapterId)
        .map((ch, index) => ({ ...ch, order: index + 1 })),
    });
  };

  const reorderChapters = (reorderedChapters: Chapter[]) => {
    const updatedChapters = reorderedChapters.map((ch, index) => ({
      ...ch,
      order: index + 1,
    }));
    updateEbook({ chapters: updatedChapters });
  };
  
  const replaceChapters = (newChapters: Chapter[]) => {
    updateEbook({ chapters: newChapters });
  };

  return {
    ebook,
    updateEbook,
    addChapter,
    updateChapter,
    deleteChapter,
    reorderChapters,
    replaceChapters
  };
};
