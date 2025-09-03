import React from 'react';
import MarkdownRenderer from './MarkdownRenderer';
import { ChatMessage } from '../types';

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isUser = message.role === 'user';
    return (
      <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-2xl ${isUser ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
          <div className="prose prose-sm prose-slate dark:prose-invert max-w-none">
            <MarkdownRenderer content={message.text} />
          </div>
        </div>
      </div>
    );
};
export default ChatBubble;