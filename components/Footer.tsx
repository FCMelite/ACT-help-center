
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 mt-16">
      <div className="container mx-auto px-4 py-6 text-center text-slate-500 dark:text-slate-500">
        <p>&copy; {new Date().getFullYear()} Altcoin Trader. All rights reserved.</p>
        <p className="text-sm mt-1">This help center is powered by AI.</p>
      </div>
    </footer>
  );
};

export default Footer;