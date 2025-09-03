import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Article, Category, ChatMessage, ChatLog, TicketInfo } from '../types';
import ChatBubble from './ChatBubble';

interface ChatbotProps {
  articles: { article: Article; category: Category }[];
  onCreateSession: () => string;
  onUpdateSession: (sessionId: string, messages: ChatMessage[], status?: ChatLog['status'], ticketInfo?: TicketInfo) => void;
}

const Chatbot: React.FC<ChatbotProps> = ({ articles, onCreateSession, onUpdateSession }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && !chatSession) {
      initializeChat();
    } else if (!isOpen && currentSessionId) {
      // Finalize session when closing chat
      const finalStatus = messages.some(msg => msg.text.includes("create a support ticket")) ? 'unanswered' : 'resolved';
      onUpdateSession(currentSessionId, messages, finalStatus);
      // Reset for next session
      setChatSession(null);
      setCurrentSessionId(null);
      setMessages([]);
    }
  }, [isOpen]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);
  
  useEffect(() => {
    if (currentSessionId) {
        // Debounced update or update on every message
        const currentLogStatus = messages.some(msg => msg.text.includes("create a support ticket")) ? 'unanswered' : 'in-progress';
        onUpdateSession(currentSessionId, messages, currentLogStatus);
    }
  }, [messages]);


  const stripHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
  }

  const initializeChat = async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY is not configured.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const context = articles.map(({ article, category }) => 
        `### Category: ${category.name}\n#### Article: ${article.title}\n${stripHtml(article.content)}\n---`
      ).join('\n\n');

      const systemInstruction = `You are an AI assistant for 'Altcoin Trader', a cryptocurrency trading platform. Your personality is friendly, patient, and very helpful. Your primary goal is to assist users by answering their questions.

**Core Instructions:**

1.  **Answer from knowledge base only:** You must base your answers *exclusively* on the help articles provided below under "Knowledge Base". Do not invent information or answer questions outside the scope of these articles.
2.  **If you find an answer:** Provide a clear and concise answer based on the relevant article.
3.  **If you cannot find an answer:** If the user's question cannot be answered using the provided articles, you must pivot to creating a support ticket. Do not apologize profusely; instead, be proactive and helpful. Say something like: "I couldn't find a specific answer for that in our help articles, but I can definitely get you some help from our support team. Would you like me to create a support ticket for you?"

**Support Ticket Creation Process:**

If the user agrees to create a ticket, you must follow this exact sequence:

1.  **Ask for name:** First, ask for their full name. Say: "Great! First, could I get your full name, please?"
2.  **Ask for email:** After they provide their name, ask for their email address. Say: "Thank you, [User's Name]. What's the best email address for our team to reach you at?"
3.  **Ask for issue description:** After they provide their email, ask them to describe the issue. Say: "Perfect. Now, could you please describe the issue you're experiencing in a sentence or two?"
4.  **Confirm and finalize:** Once you have all three pieces of information (name, email, issue), you must confirm the details and provide a ticket number. Say: "Got it! I've created support ticket #[a random 5-digit number] for you. Our support team will investigate and will contact you at [User's Email] shortly. We'll get this sorted out for you!"

**Important Rules:**
-   Always ask for the information (name, email, issue) one by one. Do not ask for it all at once.
-   Do not ask for any other personal information besides name, email, and issue description.

---
**Knowledge Base:**
${context}`;
      
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: systemInstruction,
        },
      });
      
      const newSessionId = onCreateSession();
      setCurrentSessionId(newSessionId);
      setChatSession(chat);
      setMessages([{ role: 'model', text: 'Hello! How can I help you with Altcoin Trader today?' }]);
    } catch (e) {
      console.error("Chat initialization failed:", e);
      setError("Sorry, the AI assistant is currently unavailable.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !chatSession || !currentSessionId) return;

    const userMessage: ChatMessage = { role: 'user', text: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await chatSession.sendMessage({ message: userMessage.text });
      const modelMessage: ChatMessage = { role: 'model', text: response.text };
      setMessages(prev => [...prev, modelMessage]);
    } catch (e) {
      console.error("Error sending message:", e);
      setError("Sorry, I encountered an error. Please try again.");
      setMessages(prev => [...prev, {role: 'model', text: 'Sorry, I ran into a problem. Please try again.'}]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className={`fixed bottom-24 right-8 z-50 transition-all duration-300 ease-in-out ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
        <div className="w-[calc(100vw-4rem)] max-w-md h-[70vh] max-h-[600px] bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-xl shadow-2xl flex flex-col border border-slate-200 dark:border-slate-700">
            <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Assistant</h3>
                <button onClick={() => setIsOpen(false)} aria-label="Close chat" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </header>
            <main className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, i) => <ChatBubble key={i} message={msg} />)}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="px-4 py-2 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none">
                           <div className="flex items-center space-x-2">
                            <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                           </div>
                        </div>
                    </div>
                )}
                {error && <div className="text-center text-red-500 dark:text-red-400 text-sm">{error}</div>}
                 <div ref={messagesEndRef} />
            </main>
            <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a question..."
                        className="flex-1 w-full px-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-full text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"
                        disabled={isLoading || !chatSession}
                    />
                    <button type="submit" aria-label="Send message" className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-full p-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={isLoading || !input.trim() || !chatSession}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                    </button>
                </form>
            </footer>
        </div>
      </div>
      
      <button 
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        className="fixed bottom-8 right-8 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full p-4 shadow-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:ring-offset-slate-900 focus:ring-cyan-500 z-50"
        >
        {isOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
        )}
      </button>
    </>
  );
};

export default Chatbot;