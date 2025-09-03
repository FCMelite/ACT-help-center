export interface Article {
  id: string;
  title: string;
  content: string;
  status: 'published' | 'draft' | 'archived';
  imageUrl?: string;
  linkedArticles?: string[];
  isTopArticle?: boolean;
  tags?: string[];
  visitCount?: number;
  lastUpdated?: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  articles: Article[];
}

export interface HelpCenterData {
  categories: Category[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface TicketInfo {
    name: string;
    email: string;
    issue: string;
    ticketId: string;
}

export interface ChatLog {
  id: string;
  startTime: number;
  messages: ChatMessage[];
  status: 'resolved' | 'unanswered' | 'in-progress';
  ticketInfo?: TicketInfo;
  firstUserMessage?: string;
}