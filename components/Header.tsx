import React from 'react';
import ThemeSwitcher from './ThemeSwitcher';

interface HeaderProps {
    onAdminClick: () => void;
    currentView: 'user' | 'admin';
    theme: 'light' | 'dark';
    onThemeToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAdminClick, currentView, theme, onThemeToggle }) => {
  return (
    <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700/50 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
             <svg className="w-8 h-8 text-cyan-500 dark:text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
            <span className="text-xl font-bold text-slate-900 dark:text-white">Altcoin Trader <span className="hidden sm:inline">Help Center</span></span>
          </div>
          <div className="flex items-center space-x-2">
            <ThemeSwitcher theme={theme} onToggle={onThemeToggle} />
            <button 
                onClick={onAdminClick}
                className="flex items-center space-x-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
                aria-label={currentView === 'user' ? 'Go to Admin Panel' : 'Back to Help Center'}
                >
                {currentView === 'user' ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0L8 7.05H4.12c-1.63 0-2.48 2-1.24 3.03l3.05 2.52L4.7 16.8c-.5 1.58 1.27 2.9 2.64 2.05L12 16.23l4.66 2.62c1.37.85 3.15-.47 2.64-2.05l-1.23-4.2 3.05-2.52c1.24-1.03.39-3.03-1.24-3.03H16l-.51-3.88z" clipRule="evenodd" />
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                )}
                <span>{currentView === 'user' ? 'Admin' : 'Back'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;