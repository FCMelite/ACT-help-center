import React from 'react';
import { Article, Category } from '../types';

interface TopArticlesProps {
  articles: { article: Article; category: Category }[];
  onArticleSelect: (article: Article, category: Category) => void;
}

const TopArticles: React.FC<TopArticlesProps> = ({ articles, onArticleSelect }) => {
  if (articles.length === 0) {
    return null;
  }

  return (
    <section className="mt-16">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6 text-center">Top Articles</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 max-w-4xl mx-auto">
        {articles.map(({ article, category }) => (
          <button
            key={article.id}
            onClick={() => onArticleSelect(article, category)}
            className="flex items-start space-x-3 text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors duration-200 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 dark:text-slate-500 group-hover:text-cyan-500 dark:group-hover:text-cyan-400 flex-shrink-0 mt-1 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            <div>
              <p className="font-medium text-slate-700 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">{article.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-500">{category.name}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export default TopArticles;