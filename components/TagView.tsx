import React, { useEffect } from 'react';
import { Category, Article } from '../types';

interface TagViewProps {
  tag: string;
  articlesWithCategory: { article: Article, category: Category }[];
  onBack: () => void;
  onArticleSelect: (articleId: string, categoryId: string) => void;
}

const TagView: React.FC<TagViewProps> = ({ 
    tag, 
    articlesWithCategory, 
    onBack, 
    onArticleSelect
}) => {

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onBack]);

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 animate-fade-in-slow">
        <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-4">
            <div className="bg-slate-100 dark:bg-slate-900 p-2 rounded-full hidden sm:block">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-500 dark:text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 8v5z" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Articles tagged with "{tag}"</h2>
          </div>
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
            aria-label="Back to all categories"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Back</span>
          </button>
        </header>

        <main className="p-4 md:p-6">
            {articlesWithCategory.length > 0 ? (
                <ul className="space-y-2">
                    {articlesWithCategory.map(({ article, category }) => (
                        <li key={article.id}>
                            <button
                                onClick={() => onArticleSelect(article.id, category.id)}
                                className="w-full text-left rounded-lg p-4 transition-colors duration-200 bg-slate-50 dark:bg-slate-800/50 border border-transparent hover:bg-white dark:hover:bg-slate-800 hover:border-cyan-500 group"
                            >
                                <p className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">{article.title}</p>
                                <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">in category: {category.name}</p>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center text-slate-500 dark:text-slate-400 py-16">
                    <p>No articles found with the tag "{tag}".</p>
                </div>
            )}
        </main>
      <style>{`
        @keyframes fade-in-slow {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-slow { animation: fade-in-slow 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default TagView;