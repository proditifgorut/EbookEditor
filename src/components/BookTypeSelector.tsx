import React from 'react';
import { motion } from 'framer-motion';
import { bookTypes } from '../data/bookTypes';

interface BookTypeSelectorProps {
  selectedBookType: string;
  onSelectBookType: (bookTypeId: string) => void;
}

const BookTypeSelector: React.FC<BookTypeSelectorProps> = ({ selectedBookType, onSelectBookType }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {bookTypes.map((bookType, index) => (
        <motion.button
          key={bookType.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          onClick={() => onSelectBookType(bookType.id)}
          className={`p-4 rounded-xl border-2 transition-all text-left ${
            selectedBookType === bookType.id
              ? 'border-indigo-600 bg-indigo-50 shadow-lg'
              : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow-md'
          }`}
        >
          <div className="text-3xl mb-2">{bookType.icon}</div>
          <h3 className="font-semibold text-sm text-gray-900 mb-1">{bookType.name}</h3>
          <p className="text-xs text-gray-600 line-clamp-2">{bookType.description}</p>
        </motion.button>
      ))}
    </div>
  );
};

export default BookTypeSelector;
