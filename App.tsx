import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HelpCenterData, Category, Article, ChatLog, ChatMessage, TicketInfo } from './types';
import { dummyData } from './data/dummyData';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import CategoryCard from './components/CategoryCard';
import CategoryView from './components/ArticleModal';
import LoadingSpinner from './components/LoadingSpinner';
import Footer from './components/Footer';
import AdminView from './components/AdminView';
import { ICONS } from './constants';
import BackToTopButton from './components/BackToTopButton';
import Chatbot from './components/Chatbot';
import TopArticles from './components/TopArticles';
import TagView from './components/TagView';

type View = 'user' | 'admin';
type Theme = 'light' | 'dark';

const LOCAL_STORAGE_KEY = 'altcoinTraderHelpCenterData';
const CHAT_LOGS_STORAGE_KEY = 'altcoinTraderHelpCenterChatLogs';
const ADMIN_SEARCH_HISTORY_KEY = 'altcoinTraderHelpCenterAdminSearchHistory';
const THEME_STORAGE_KEY = 'altcoinTraderHelpCenterTheme';


const App: React.FC = () => {
  const [data, setData] = useState<HelpCenterData | null>(null);
  const [chatLogs, setChatLogs] = useState<ChatLog[]>([]);
  const [adminSearchHistory, setAdminSearchHistory] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [view, setView] = useState<View>('user');
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [theme, setTheme] = useState<Theme>('light');

  // Effect to initialize theme from localStorage or system preference
  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = storedTheme || (systemPrefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
  }, []);

  // Effect to apply theme class to root element and save to localStorage
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);
  
  const handleThemeToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  // Effect for initializing data from localStorage or dummy data
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
        try {
            const cachedData = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (cachedData) {
                setData(JSON.parse(cachedData));
            } else {
                setData(dummyData);
            }
            const cachedLogs = localStorage.getItem(CHAT_LOGS_STORAGE_KEY);
            if(cachedLogs) {
                setChatLogs(JSON.parse(cachedLogs));
            }
            const cachedSearchHistory = localStorage.getItem(ADMIN_SEARCH_HISTORY_KEY);
            if(cachedSearchHistory) {
                setAdminSearchHistory(JSON.parse(cachedSearchHistory));
            }

        } catch (err) {
            console.error("Failed to load data:", err);
            setData(dummyData);
            setError('Could not load saved data. Starting with a fresh slate.');
        } finally {
            setIsLoading(false);
        }
    }, 250);
  }, []);

  // Effect for persisting data changes to localStorage
  useEffect(() => {
    if (data) {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save data to localStorage", error);
      }
    }
  }, [data]);
  
   // Effect for persisting chat logs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_LOGS_STORAGE_KEY, JSON.stringify(chatLogs));
    } catch (error) {
      console.error("Failed to save chat logs to localStorage", error);
    }
  }, [chatLogs]);
  
  // Effect for persisting admin search history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_SEARCH_HISTORY_KEY, JSON.stringify(adminSearchHistory));
    } catch (error) {
      console.error("Failed to save admin search history to localStorage", error);
    }
  }, [adminSearchHistory]);
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedCategory, selectedTag, view]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 500) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };
  
  const handleSearchResultClick = (article: Article, category: Category) => {
    setSelectedCategory(category);
    setSelectedArticle(article);
    setSearchQuery(''); // Clear search after selection
    setSelectedTag(null);
  };

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
    setSelectedArticle(null); // Clear selected article when entering a category
    setSelectedTag(null);
  };
  
  const handleTagClick = (tag: string) => {
    setSearchQuery(''); // clear search when navigating by tag
    setSelectedTag(tag);
    setSelectedCategory(null);
    setSelectedArticle(null);
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setSelectedArticle(null);
    setSelectedTag(null);
  };
  
  const handleArticleSelect = (articleId: string, categoryId: string) => {
    if (!data) return;
    const category = data.categories.find(c => c.id === categoryId);
    if (category) {
        const article = category.articles.find(a => a.id === articleId);
        if (article) {
            setSelectedCategory(category);
            setSelectedArticle(article);
            setSelectedTag(null);
            window.scrollTo(0, 0);
        }
    }
  };

  const handleArticleView = useCallback((articleId: string, categoryId: string) => {
    setData(prevData => {
        if (!prevData) return null;
        const newCategories = prevData.categories.map(cat => {
            if (cat.id === categoryId) {
                return {
                    ...cat,
                    articles: cat.articles.map(art => {
                        if (art.id === articleId) {
                            return { ...art, visitCount: (art.visitCount || 0) + 1 };
                        }
                        return art;
                    })
                };
            }
            return cat;
        });
        return { ...prevData, categories: newCategories };
    });
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddCategory = (name: string, description: string): boolean => {
    if (!data) return false;
    if (data.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        return false; 
    }
    const newCategory: Category = { id: `cat-${Date.now()}`, name, description, articles: [] };
    setData({ ...data, categories: [...data.categories, newCategory] });
    return true;
  };
  
  const handleEditCategory = (categoryId: string, newName: string, newDescription: string): boolean => {
    if (!data) return false;
    // Check if another category with the new name already exists
    if (data.categories.some(c => c.id !== categoryId && c.name.toLowerCase() === newName.toLowerCase())) {
        return false;
    }
    setData(prevData => prevData ? {
        ...prevData,
        categories: prevData.categories.map(cat => 
            cat.id === categoryId ? { ...cat, name: newName, description: newDescription } : cat
        )
    } : null);
    return true;
  };

  const handleDeleteCategory = (categoryId: string): boolean => {
    if (!data) return false;
    setData({ ...data, categories: data.categories.filter(c => c.id !== categoryId) });
    return true;
  };

  const handleAddArticle = (categoryId: string, title: string, content: string, linkedArticles: string[], imageUrl: string | undefined, status: 'published' | 'draft', tags: string[]): boolean => {
    if (!data) return false;
    const category = data.categories.find(c => c.id === categoryId);
    if (!category || category.articles.some(a => a.title.toLowerCase() === title.toLowerCase())) {
        return false;
    }

    const newArticle: Article = { id: `art-${Date.now()}`, title, content, linkedArticles, imageUrl, status, tags, visitCount: 0, lastUpdated: Date.now() };
    setData(prevData => prevData ? {
        ...prevData,
        categories: prevData.categories.map(cat => 
            cat.id === categoryId ? { ...cat, articles: [...cat.articles, newArticle] } : cat
        )
    } : null);
    return true;
  };

  const handleEditArticle = (categoryId: string, articleId: string, newTitle: string, newContent: string, newLinkedArticles: string[], newImageUrl: string | undefined, newTags: string[]): boolean => {
    if (!data) return false;
    const category = data.categories.find(c => c.id === categoryId);
    if (!category) return false;

    // Check if another article in the same category has the new title
    if (category.articles.some(a => a.id !== articleId && a.title.toLowerCase() === newTitle.toLowerCase())) {
        return false;
    }
    
    setData(prevData => prevData ? {
        ...prevData,
        categories: prevData.categories.map(cat => {
            if (cat.id !== categoryId) return cat;
            return {
                ...cat,
                articles: cat.articles.map(art => 
                    art.id === articleId ? { ...art, title: newTitle, content: newContent, linkedArticles: newLinkedArticles, imageUrl: newImageUrl, tags: newTags, lastUpdated: Date.now() } : art
                )
            };
        })
    } : null);
    return true;
  };
  
  const handleDeleteArticle = (categoryId: string, articleId: string): boolean => {
    if (!data) return false;
    setData(prevData => prevData ? {
        ...prevData,
        categories: prevData.categories.map(cat => 
            cat.id === categoryId ? { ...cat, articles: cat.articles.filter(a => a.id !== articleId) } : cat
        )
    } : null);
    return true;
  };
  
  const handleArticleStatusChange = (categoryId: string, articleId: string, status: 'published' | 'draft' | 'archived'): boolean => {
    if (!data) return false;
    setData(prevData => prevData ? {
        ...prevData,
        categories: prevData.categories.map(cat => {
            if (cat.id !== categoryId) return cat;
            return {
                ...cat,
                articles: cat.articles.map(art => 
                    art.id === articleId ? { ...art, status: status, lastUpdated: Date.now() } : art
                )
            };
        })
    } : null);
    return true;
  };
  
  const handleTopArticleToggle = (categoryId: string, articleId: string, shouldBeTop: boolean): boolean => {
    if (!data) return false;

    if (shouldBeTop) {
        const currentTopArticlesCount = data.categories.flatMap(c => c.articles).filter(a => a.isTopArticle).length;
        if (currentTopArticlesCount >= 10) {
            return false; // Prevent adding more than 10
        }
    }

    setData(prevData => prevData ? {
        ...prevData,
        categories: prevData.categories.map(cat => {
            if (cat.id !== categoryId) return cat;
            return {
                ...cat,
                articles: cat.articles.map(art => 
                    art.id === articleId ? { ...art, isTopArticle: shouldBeTop, lastUpdated: Date.now() } : art
                )
            };
        })
    } : null);
    return true;
  };

  const handleCreateChatSession = (): string => {
    const newSession: ChatLog = {
      id: `chat-${Date.now()}`,
      startTime: Date.now(),
      messages: [],
      status: 'in-progress',
    };
    setChatLogs(prev => [...prev, newSession]);
    return newSession.id;
  };

  const handleUpdateChatSession = (sessionId: string, messages: ChatMessage[], status?: ChatLog['status'], ticketInfo?: TicketInfo) => {
    setChatLogs(prev => prev.map(log => {
      if (log.id === sessionId) {
        const updatedLog = { ...log, messages };
        if (status) {
          updatedLog.status = status;
        }
        if (ticketInfo) {
          updatedLog.ticketInfo = ticketInfo;
        }
        if (messages.length > 0 && !updatedLog.firstUserMessage) {
            const firstUserMsg = messages.find(m => m.role === 'user');
            if (firstUserMsg) {
                updatedLog.firstUserMessage = firstUserMsg.text;
            }
        }
        return updatedLog;
      }
      return log;
    }));
  };
  
  const handleDeleteChatLog = (sessionId: string) => {
    setChatLogs(prev => prev.filter(log => log.id !== sessionId));
  };

  const handleSaveAdminSearch = (query: string) => {
    if (!query || !query.trim()) return;
    setAdminSearchHistory(prev => {
        const lowerCaseQuery = query.toLowerCase().trim();
        const filteredPrev = prev.filter(q => q.toLowerCase() !== lowerCaseQuery);
        const newHistory = [query.trim(), ...filteredPrev];
        return newHistory.slice(0, 8); 
    });
  };

  const handleClearAdminSearchHistory = () => {
    setAdminSearchHistory([]);
  };

  const getIconForCategory = (categoryName: string) => {
    const key = categoryName.toLowerCase().replace(/\s+/g, '') as keyof typeof ICONS;
    return ICONS[key] || ICONS.general;
  };

  const userVisibleData: HelpCenterData | null = useMemo(() => {
    if (!data) return null;
    return {
      ...data,
      categories: data.categories.map(category => ({
        ...category,
        articles: category.articles.filter(article => article.status === 'published')
      })).filter(category => category.articles.length > 0)
    };
  }, [data]);

  const allArticlesWithCategory = useMemo(() => {
    return userVisibleData?.categories.flatMap(category => 
        category.articles.map(article => ({ article, category }))
    ) || [];
  }, [userVisibleData]);
  
  const articleMetadataMap = useMemo(() => {
    const map = new Map<string, { categoryId: string; categoryName: string }>();
    if (!data) return map;
    for (const category of data.categories) {
        for (const article of category.articles) {
            map.set(article.id, { categoryId: category.id, categoryName: category.name });
        }
    }
    return map;
  }, [data]);

  const topArticlesWithCategory = useMemo(() => {
    const MAX_TOP_ARTICLES = 10;
    
    const pinnedArticles = allArticlesWithCategory.filter(({ article }) => article.isTopArticle);
    
    const popularArticles = allArticlesWithCategory
      .filter(({ article }) => !article.isTopArticle)
      .sort((a, b) => (b.article.visitCount || 0) - (a.article.visitCount || 0));
      
    const combined = [...pinnedArticles];
    const remainingSlots = MAX_TOP_ARTICLES - pinnedArticles.length;
    
    if (remainingSlots > 0) {
      combined.push(...popularArticles.slice(0, remainingSlots));
    }
    
    return combined;
  }, [allArticlesWithCategory]);

  const liveSearchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const lowercasedQuery = searchQuery.toLowerCase();
    return allArticlesWithCategory.filter(({ article }) => 
      article.title.toLowerCase().includes(lowercasedQuery) ||
      article.content.toLowerCase().includes(lowercasedQuery) ||
      article.tags?.some(tag => tag.toLowerCase().includes(lowercasedQuery))
    );
  }, [searchQuery, allArticlesWithCategory]);

  const filteredCategories = userVisibleData?.categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.articles.some(article => 
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    )
  );

  const articlesForSelectedTag = useMemo(() => {
    if (!selectedTag || !userVisibleData) return [];
    const lowercasedTag = selectedTag.toLowerCase();
    return allArticlesWithCategory.filter(({ article }) =>
      article.tags?.map(t => t.toLowerCase()).includes(lowercasedTag)
    );
  }, [selectedTag, allArticlesWithCategory]);

  const renderUserView = () => (
    <>
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">How can we help?</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
          Find answers to your questions about trading, security, deposits, and more.
        </p>
        <SearchBar 
          value={searchQuery} 
          onChange={handleSearchChange}
          results={liveSearchResults}
          onResultClick={handleSearchResultClick}
        />
      </section>

      {selectedTag ? (
        <TagView
          tag={selectedTag}
          articlesWithCategory={articlesForSelectedTag}
          onBack={handleBack}
          onArticleSelect={handleArticleSelect}
        />
      ) : selectedCategory ? (
        <CategoryView
          category={selectedCategory}
          onBack={handleBack}
          searchQuery={searchQuery}
          icon={getIconForCategory(selectedCategory.name)}
          initialSelectedArticle={selectedArticle}
          allArticles={allArticlesWithCategory.map(({article}) => article)}
          onArticleSelect={handleArticleSelect}
          articleMetadataMap={articleMetadataMap}
          onArticleView={handleArticleView}
          onTagClick={handleTagClick}
        />
      ) : (
        <>
        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(searchQuery ? filteredCategories : userVisibleData?.categories)?.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                icon={getIconForCategory(category.name)}
                onClick={() => handleCategoryClick(category)}
              />
            ))}
          </div>
          {searchQuery && filteredCategories?.length === 0 && (
              <div className="text-center py-16">
                  <p className="text-slate-500 dark:text-slate-400 text-xl">No results found for "{searchQuery}"</p>
              </div>
          )}
        </section>
        
        {!searchQuery && (
          <TopArticles 
            articles={topArticlesWithCategory} 
            onArticleSelect={handleSearchResultClick} 
          />
        )}
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 flex flex-col font-sans">
      <Header 
        onAdminClick={() => setView(view === 'user' ? 'admin' : 'user')} 
        currentView={view} 
        theme={theme}
        onThemeToggle={handleThemeToggle}
      />
      <main className="flex-grow container mx-auto px-4 py-8 sm:py-12 md:py-16">

        {isLoading && <div className="flex justify-center items-center py-16"><LoadingSpinner /></div>}

        {error && (
          <div className="text-center py-8 my-4 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-500 rounded-lg">
            <p className="text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {!isLoading && !error && data && (
          <>
            {view === 'admin' ? (
              <AdminView 
                data={data}
                chatLogs={chatLogs}
                adminSearchHistory={adminSearchHistory}
                onAddCategory={handleAddCategory}
                onEditCategory={handleEditCategory}
                onDeleteCategory={handleDeleteCategory}
                onAddArticle={handleAddArticle}
                onEditArticle={handleEditArticle}
                onDeleteArticle={handleDeleteArticle}
                onArticleStatusChange={handleArticleStatusChange}
                onTopArticleToggle={handleTopArticleToggle}
                onDeleteChatLog={handleDeleteChatLog}
                onSaveAdminSearch={handleSaveAdminSearch}
                onClearAdminSearchHistory={handleClearAdminSearchHistory}
              />
            ) : renderUserView()}
          </>
        )}
      </main>
      
      <Footer />
       {view === 'user' && !isLoading && (
        <>
            <Chatbot 
                articles={allArticlesWithCategory}
                onCreateSession={handleCreateChatSession}
                onUpdateSession={handleUpdateChatSession}
            />
            <BackToTopButton isVisible={showBackToTop} onClick={scrollToTop} />
        </>
       )}
    </div>
  );
};

export default App;