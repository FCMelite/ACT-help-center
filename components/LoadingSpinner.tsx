import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500"></div>
        <p className="text-slate-500 dark:text-slate-400">Loading Help Center...</p>
    </div>
  );
};

export default LoadingSpinner;