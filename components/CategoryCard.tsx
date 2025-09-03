
import React from 'react';
import { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  icon: React.ReactNode;
  onClick: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, icon, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-cyan-500 hover:bg-white dark:hover:bg-slate-800 transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-center space-x-4">
        <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded-full">
            {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors duration-300">{category.name}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{category.description}</p>
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;