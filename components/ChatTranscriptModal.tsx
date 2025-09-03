import React from 'react';
import { ChatLog } from '../types';
import ChatBubble from './ChatBubble';

interface ChatTranscriptModalProps {
  log: ChatLog;
  onClose: () => void;
}

const ChatTranscriptModal: React.FC<ChatTranscriptModalProps> = ({ log, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in-slow" onClick={onClose}>
      <div 
        className="bg-white dark:bg-slate-900 container mx-auto rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col max-w-2xl"
        onClick={e => e.stopPropagation()}
      >
        <header className="relative p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Chat Transcript</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Conversation from: {new Date(log.startTime).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
            aria-label="Close transcript"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </header>
        <main className="p-4 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-800/50 flex-1">
          {log.messages.map((msg, i) => <ChatBubble key={i} message={msg} />)}
        </main>
        {log.ticketInfo && (
            <footer className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex-shrink-0">
                <h3 className="text-lg font-semibold text-cyan-600 dark:text-cyan-400 mb-2">Support Ticket Information</h3>
                <div className="text-sm space-y-1">
                    <p><strong className="text-slate-600 dark:text-slate-400">Ticket ID:</strong> {log.ticketInfo.ticketId}</p>
                    <p><strong className="text-slate-600 dark:text-slate-400">Name:</strong> {log.ticketInfo.name}</p>
                    <p><strong className="text-slate-600 dark:text-slate-400">Email:</strong> {log.ticketInfo.email}</p>
                    <p><strong className="text-slate-600 dark:text-slate-400">Issue:</strong> {log.ticketInfo.issue}</p>
                </div>
            </footer>
        )}
      </div>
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

export default ChatTranscriptModal;