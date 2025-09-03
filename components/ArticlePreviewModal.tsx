import React from 'react';
import { Article } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface ArticlePreviewModalProps {
  article: Article;
  categoryName: string;
  onClose: () => void;
}

const ArticlePreviewModal: React.FC<ArticlePreviewModalProps> = ({ article, categoryName, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in-slow" onClick={onClose}>
      <div 
        className="bg-white dark:bg-slate-900 container mx-auto rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col max-w-4xl"
        onClick={e => e.stopPropagation()}
      >
        <header className="relative p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div className="w-full bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 p-2 text-center font-bold absolute top-0 left-0">
            DRAFT PREVIEW
          </div>
          <div className="mt-10">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{article.title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">In Category: {categoryName}</p>
          </div>
          <button
            onClick={onClose}
            className="absolute top-9 right-4 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
            aria-label="Close preview"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>
        <main className="p-6 md:p-8 overflow-y-auto">
          <article className="prose prose-slate dark:prose-invert max-w-none">
            {article.imageUrl && (
              <img 
                src={article.imageUrl} 
                alt={article.title}
                className="w-full h-auto object-cover rounded-lg mb-8 border border-slate-200 dark:border-slate-700"
              />
            )}
            <MarkdownRenderer content={article.content} />
          </article>
        </main>
      </div>
      <style>{`
        @keyframes fade-in-slow {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-slow { animation: fade-in-slow 0.4s ease-out forwards; }
        .prose strong { color: #1e293b; }
        .dark .prose strong { color: #fff; }
      `}</style>
    </div>
  );
};

export default ArticlePreviewModal;