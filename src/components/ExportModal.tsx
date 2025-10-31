import React, { useState } from 'react';
import { X, Download, FileText, Code } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ebook } from '../types';
import { bookTypes } from '../data/bookTypes';

interface ExportModalProps {
  ebook: Ebook;
  onClose: () => void;
}

const markdownToHtml = (markdown: string): string => {
  if (!markdown) return '';
  let html = markdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  html = html
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    .replace(/\n/g, '<br />');

  // Wrap list items in <ul>
  html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
  // Clean up extra breaks between list items
  html = html.replace(/<\/li><br \/><li>/g, '</li><li>');
  // Clean up breaks between uls
  html = html.replace(/<\/ul><br \/><ul>/g, '');

  return html;
};

const ExportModal: React.FC<ExportModalProps> = ({ ebook, onClose }) => {
  const [format, setFormat] = useState<'markdown' | 'html'>('markdown');

  const exportAsMarkdown = () => {
    const bookType = bookTypes.find((c) => c.id === ebook.bookType);
    let markdown = `# ${ebook.title}\n\n`;
    markdown += `**Penulis:** ${ebook.author || 'Tidak disebutkan'}\n\n`;
    markdown += `**Jenis Buku:** ${bookType?.name || 'Tidak ada'}\n\n`;
    markdown += `**Deskripsi:** ${ebook.description || 'Tidak ada'}\n\n`;
    markdown += `---\n\n`;

    ebook.chapters.forEach((chapter) => {
      markdown += `## ${chapter.title}\n\n`;
      markdown += `${chapter.content}\n\n`;
      markdown += `---\n\n`;
    });

    downloadFile(markdown, `${ebook.title}.md`, 'text/markdown');
  };

  const exportAsHTML = () => {
    const bookType = bookTypes.find((c) => c.id === ebook.bookType);
    let html = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${ebook.title}</title>
    <style>
        body { font-family: 'Georgia', serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.7; color: #333; }
        h1, h2, h3 { color: #2c3e50; line-height: 1.2; }
        h1 { font-size: 2.5em; border-bottom: 3px solid #3498db; padding-bottom: 10px; }
        h2 { font-size: 2em; margin-top: 40px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
        h3 { font-size: 1.5em; }
        .metadata { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 5px solid #3498db; }
        .chapter { margin: 40px 0; padding-top: 20px; }
        strong { font-weight: bold; }
        em { font-style: italic; }
        ul { padding-left: 20px; }
        @media print { .chapter { page-break-before: always; } }
    </style>
</head>
<body>
    <h1>${ebook.title}</h1>
    <div class="metadata">
        <p><strong>Penulis:</strong> ${ebook.author || 'Tidak disebutkan'}</p>
        <p><strong>Jenis Buku:</strong> ${bookType?.name || 'Tidak ada'}</p>
        <p><strong>Deskripsi:</strong> ${ebook.description || 'Tidak ada'}</p>
    </div>
`;

    ebook.chapters.forEach((chapter) => {
      const formattedContent = markdownToHtml(chapter.content);
      html += `<div class="chapter"><h2>${chapter.title}</h2><div>${formattedContent}</div></div>`;
    });

    html += `</body></html>`;
    downloadFile(html, `${ebook.title}.html`, 'text/html');
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    if (format === 'markdown') {
      exportAsMarkdown();
    } else {
      exportAsHTML();
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Export Buku</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4 mb-6">
            <button onClick={() => setFormat('markdown')} className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${format === 'markdown' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'}`}>
              <FileText className="w-6 h-6 text-indigo-600" />
              <div className="text-left"><h3 className="font-semibold text-gray-900">Markdown (.md)</h3><p className="text-sm text-gray-600">Format teks sederhana dan universal</p></div>
            </button>
            <button onClick={() => setFormat('html')} className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${format === 'html' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'}`}>
              <Code className="w-6 h-6 text-indigo-600" />
              <div className="text-left"><h3 className="font-semibold text-gray-900">HTML (.html)</h3><p className="text-sm text-gray-600">Dapat dibuka di browser dengan styling</p></div>
            </button>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h4 className="font-semibold text-sm text-gray-900 mb-2">Preview:</h4>
            <p className="text-sm text-gray-600">{ebook.chapters.length} bab akan diekspor dalam format {format === 'markdown' ? 'Markdown' : 'HTML'}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
            <button onClick={handleExport} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
              <Download className="w-5 h-5" />Export
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ExportModal;
