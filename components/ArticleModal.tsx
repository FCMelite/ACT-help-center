import React, { useState, useEffect, useMemo } from 'react';
import { Category, Article } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface CategoryViewProps {
  category: Category;
  onBack: () => void;
  searchQuery?: string;
  icon: React.ReactNode;
  initialSelectedArticle: Article | null;
  allArticles: Article[];
  onArticleSelect: (articleId: string, categoryId: string) => void;
  onArticleView: (articleId: string, categoryId: string) => void;
  onTagClick: (tag: string) => void;
  isPreview?: boolean;
  articleMetadataMap: Map<string, { categoryId: string; categoryName: string }>;
}

const CategoryView: React.FC<CategoryViewProps> = ({ 
    category, 
    onBack, 
    icon, 
    initialSelectedArticle, 
    allArticles, 
    onArticleSelect,
    onArticleView,
    onTagClick,
    isPreview = false,
    articleMetadataMap
}) => {
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  useEffect(() => {
    // When the view opens, set the active article
    // Priority: initialSelectedArticle (from search) > first article in category
    if (initialSelectedArticle && initialSelectedArticle.id) {
        // Ensure the initial article belongs to the current category before setting it
        if(category.articles.some(a => a.id === initialSelectedArticle.id)) {
            setActiveArticle(initialSelectedArticle);
        } else {
            // Fallback if the passed article isn't in this category
            setActiveArticle(category.articles[0] || null);
        }
    } else {
        setActiveArticle(category.articles[0] || null);
    }
  }, [category, initialSelectedArticle]);

  // New effect for tracking views
  useEffect(() => {
    if (activeArticle && !isPreview) {
        onArticleView(activeArticle.id, category.id);
    }
  }, [activeArticle?.id, category.id, onArticleView, isPreview]);

  // Handle ESC key press to go back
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
    <div className="bg-white dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 animate-fade-in-slow flex flex-col h-full">
        {isPreview && (
            <div className="w-full bg-yellow-400/20 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300 p-2 text-center font-bold border-b border-yellow-300 dark:border-yellow-700">
                DRAFT PREVIEW
            </div>
        )}
        <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-4">
            <div className="bg-slate-100 dark:bg-slate-900 p-2 rounded-full hidden sm:block">{icon}</div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{category.name}</h2>
          </div>
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
            aria-label="Back to categories"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="hidden sm:inline">Back</span>
          </button>
        </header>

        <div className="flex flex-col md:flex-row flex-grow min-h-0">
            <aside className="w-full md:w-1/3 lg:w-1/4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700">
                <nav className="p-2 h-48 md:h-full overflow-y-auto">
                    <ul>
                        {category.articles.map(article => (
                            <li key={article.id}>
                                <button
                                    onClick={() => setActiveArticle(article)}
                                    className={`w-full text-left rounded-md p-3 transition-colors duration-200 ${activeArticle?.id === article.id ? 'bg-cyan-500/10 dark:bg-cyan-600/20 text-cyan-700 dark:text-cyan-300 font-semibold' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
                                >
                                    {article.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>
            <main className="w-full md:w-2/3 lg:w-3/4 p-6 md:p-8 overflow-y-auto">
                {activeArticle ? (
                    <article className="prose prose-slate dark:prose-invert max-w-none">
                        {activeArticle.imageUrl && (
                            <img 
                                src={activeArticle.imageUrl} 
                                alt={activeArticle.title}
                                className="w-full h-auto object-cover rounded-lg mb-8 border border-slate-200 dark:border-slate-700"
                            />
                        )}
                        <h1 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900 dark:text-white">{activeArticle.title}</h1>
                        
                        {activeArticle.tags && activeArticle.tags.length > 0 && (
                            <div className="not-prose flex flex-wrap items-center gap-2 mb-6">
                                {activeArticle.tags.map((tag) => (
                                    <button 
                                        key={tag}
                                        onClick={() => onTagClick(tag)}
                                        className="bg-slate-200 dark:bg-slate-700 text-cyan-700 dark:text-cyan-300 text-xs font-medium px-2.5 py-1 rounded-full hover:bg-cyan-200 dark:hover:bg-cyan-700 hover:text-cyan-800 dark:hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        aria-label={`View all articles tagged with ${tag}`}
                                    >
                                        #{tag}
                                    </button>
                                ))}
                            </div>
                        )}
                        
                        <MarkdownRenderer content={activeArticle.content} />

                        {activeArticle.linkedArticles && activeArticle.linkedArticles.length > 0 && (
                            <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-700 not-prose">
                                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-4">Related Articles</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {activeArticle.linkedArticles.map(linkedId => {
                                        const linkedArticle = allArticles.find(a => a.id === linkedId);
                                        const metadata = articleMetadataMap.get(linkedId);

                                        if (linkedArticle && metadata) {
                                            return (
                                                <button 
                                                    key={linkedId} 
                                                    onClick={() => onArticleSelect(linkedId, metadata.categoryId)} 
                                                    className="text-left p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-cyan-500 hover:bg-white dark:hover:bg-slate-800 transition-all duration-300 group"
                                                >
                                                    <p className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">{linkedArticle.title}</p>
                                                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">{metadata.categoryName}</p>
                                                </button>
                                            );
                                        }
                                        return null;
                                    })}
                                </div>
                            </div>
                        )}
                    </article>
                ) : (
                    <div className="text-center text-slate-500 dark:text-slate-400 py-16">
                        <p>No articles in this category.</p>
                    </div>
                )}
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

export default CategoryView;