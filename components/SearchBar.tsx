import React, { useState } from 'react';
import { Article, Category } from '../types';

interface SearchBarProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  results: { article: Article; category: Category }[];
  onResultClick: (article: Article, category: Category) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, results, onResultClick }) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleResultClick = (article: Article, category: Category) => {
    onResultClick(article, category);
    setIsFocused(false);
  };

  return (
    <div className="relative max-w-xl mx-auto">
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <svg className="h-5 w-5 text-slate-500 dark:text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <input
        type="search"
        placeholder="Search for articles..."
        value={value}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 200)} // Delay to allow click
        className="w-full pl-12 pr-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-full text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition duration-300"
        autoComplete="off"
      />
      {isFocused && value && (
        <div className="absolute top-full mt-2 w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50 overflow-hidden">
          <ul className="max-h-80 overflow-y-auto">
            {results.length > 0 ? (
              results.map(({ article, category }) => (
                <li key={article.id}>
                  <button
                    onClick={() => handleResultClick(article, category)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-100/50 dark:hover:bg-slate-700/50 transition-colors duration-200"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{article.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{category.name}</p>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-4 py-3 text-slate-500 dark:text-slate-400">No results found.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchBar;