import React, { useState, FormEvent, useEffect, useMemo } from 'react';
import { HelpCenterData, Article, Category, ChatLog } from '../types';
import WysiwygEditor from './WysiwygEditor';
import ArticlePreviewModal from './ArticlePreviewModal';
import ChatTranscriptModal from './ChatTranscriptModal';
import { getRelatedArticles } from '../services/geminiService';

type AdminTab = 'dashboard' | 'categories' | 'articles' | 'chats';

interface AdminViewProps {
  data: HelpCenterData;
  chatLogs: ChatLog[];
  adminSearchHistory: string[];
  onAddCategory: (name: string, description: string) => boolean;
  onEditCategory: (categoryId: string, newName:string, newDescription: string) => boolean;
  onDeleteCategory: (categoryId: string) => boolean;
  onAddArticle: (categoryId: string, title: string, content: string, linkedArticles: string[], imageUrl: string | undefined, status: 'published' | 'draft', tags: string[]) => boolean;
  onEditArticle: (categoryId: string, articleId: string, newTitle: string, newContent: string, newLinkedArticles: string[], newImageUrl: string | undefined, newTags: string[]) => boolean;
  onDeleteArticle: (categoryId: string, articleId: string) => boolean;
  onArticleStatusChange: (categoryId: string, articleId: string, status: 'published' | 'draft' | 'archived') => boolean;
  onTopArticleToggle: (categoryId: string, articleId: string, shouldBeTop: boolean) => boolean;
  onDeleteChatLog: (sessionId: string) => void;
  onSaveAdminSearch: (query: string) => void;
  onClearAdminSearchHistory: () => void;
}

const AdminView: React.FC<AdminViewProps> = ({ 
  data, 
  chatLogs,
  adminSearchHistory,
  onAddCategory, 
  onEditCategory,
  onDeleteCategory,
  onAddArticle, 
  onEditArticle,
  onDeleteArticle,
  onArticleStatusChange,
  onTopArticleToggle,
  onDeleteChatLog,
  onSaveAdminSearch,
  onClearAdminSearchHistory
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [activeChatTab, setActiveChatTab] = useState<'unanswered' | 'all'>('unanswered');
  
  // State for Add Category form
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');

  // State for Add Article form
  const [addArticleCategoryId, setAddArticleCategoryId] = useState(data.categories[0]?.id || '');
  const [articleTitle, setArticleTitle] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [articleImageUrl, setArticleImageUrl] = useState<string | undefined>(undefined);
  const [linkedArticles, setLinkedArticles] = useState<string[]>([]);
  const [articleTags, setArticleTags] = useState<string[]>([]);
  const [currentTag, setCurrentTag] = useState('');


  // State for Edit Category form
  const [editSelectedCatId, setEditSelectedCatId] = useState(data.categories[0]?.id || '');
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');

  // State for Edit Article form
  const [articleSearchQuery, setArticleSearchQuery] = useState('');
  const [editSelectedCategoryId, setEditSelectedCategoryId] = useState(data.categories[0]?.id || '');
  const [editSelectedArticleId, setEditSelectedArticleId] = useState('');
  const [editArticleTitle, setEditArticleTitle] = useState('');
  const [editArticleContent, setEditArticleContent] = useState('');
  const [editArticleImageUrl, setEditArticleImageUrl] = useState<string | undefined>(undefined);
  const [editLinkedArticles, setEditLinkedArticles] = useState<string[]>([]);
  const [editArticleTags, setEditArticleTags] = useState<string[]>([]);
  const [editCurrentTag, setEditCurrentTag] = useState('');


  // State for user feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [previewingArticle, setPreviewingArticle] = useState<{ article: Article, category: Category } | null>(null);
  const [viewingChatLog, setViewingChatLog] = useState<ChatLog | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  
  const allArticles: Article[] = useMemo(() => data.categories.flatMap(c => c.articles), [data]);


  // Sync dropdowns when categories change
  useEffect(() => {
    const firstCategoryId = data.categories[0]?.id || '';
    if (!data.categories.some(c => c.id === addArticleCategoryId)) setAddArticleCategoryId(firstCategoryId);
    if (!data.categories.some(c => c.id === editSelectedCategoryId)) setEditSelectedCategoryId(firstCategoryId);
    if (!data.categories.some(c => c.id === editSelectedCatId)) setEditSelectedCatId(firstCategoryId);
  }, [data.categories, addArticleCategoryId, editSelectedCategoryId, editSelectedCatId]);

  // Populate category edit form on selection
  useEffect(() => {
    const category = data.categories.find(c => c.id === editSelectedCatId);
    if (category) {
      setEditCatName(category.name);
      setEditCatDesc(category.description);
    } else {
      setEditCatName('');
      setEditCatDesc('');
    }
  }, [editSelectedCatId, data.categories]);

  // Reset article selection when category changes
  useEffect(() => {
      setEditSelectedArticleId('');
  }, [editSelectedCategoryId]);

  // Populate article edit form on selection
  useEffect(() => {
      if (editSelectedCategoryId && editSelectedArticleId) {
          const category = data.categories.find(c => c.id === editSelectedCategoryId);
          const article = category?.articles.find(a => a.id === editSelectedArticleId);
          if (article) {
              setEditArticleTitle(article.title);
              setEditArticleContent(article.content);
              setEditArticleImageUrl(article.imageUrl);
              setEditLinkedArticles(article.linkedArticles || []);
              setEditArticleTags(article.tags || []);
          }
      } else {
        setEditArticleTitle('');
        setEditArticleContent('');
        setEditArticleImageUrl(undefined);
        setEditLinkedArticles([]);
        setEditArticleTags([]);
      }
  }, [editSelectedCategoryId, editSelectedArticleId, data.categories]);

  // Debounce search query to save it to history
  useEffect(() => {
    const handler = setTimeout(() => {
      if (articleSearchQuery.trim()) {
        onSaveAdminSearch(articleSearchQuery);
      }
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [articleSearchQuery, onSaveAdminSearch]);

  const displayFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleAddCategorySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim() || !categoryDescription.trim()) {
      displayFeedback('error', 'Category name and description cannot be empty.');
      return;
    }
    const success = onAddCategory(categoryName.trim(), categoryDescription.trim());
    if (success) {
      displayFeedback('success', `Category "${categoryName.trim()}" added successfully!`);
      setCategoryName('');
      setCategoryDescription('');
    } else {
      displayFeedback('error', `A category named "${categoryName.trim()}" already exists.`);
    }
  };
  
  const handleEditCategorySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editCatName.trim() || !editCatDesc.trim()) {
        displayFeedback('error', 'Category name and description cannot be empty.');
        return;
    }
    const success = onEditCategory(editSelectedCatId, editCatName.trim(), editCatDesc.trim());
    if(success) {
        displayFeedback('success', `Category updated successfully.`);
    } else {
        displayFeedback('error', `Failed to update. A category named "${editCatName.trim()}" may already exist.`);
    }
  };

  const handleDeleteCategory = () => {
    const categoryToDelete = data.categories.find(c => c.id === editSelectedCatId);
    if (!categoryToDelete) return;
    if (window.confirm(`Are you sure you want to delete "${categoryToDelete.name}"? This will also delete all of its articles.`)) {
        const success = onDeleteCategory(editSelectedCatId);
        if (success) {
            displayFeedback('success', `Category "${categoryToDelete.name}" deleted.`);
            setEditSelectedCatId(data.categories[0]?.id || '');
        } else {
            displayFeedback('error', 'Failed to delete category.');
        }
    }
  };

  const handleAddArticleSubmit = (e: FormEvent, status: 'published' | 'draft') => {
    e.preventDefault();
    if (!addArticleCategoryId || !articleTitle.trim() || !articleContent.trim()) {
      displayFeedback('error', 'Please fill out all article fields.');
      return;
    }
    const success = onAddArticle(addArticleCategoryId, articleTitle.trim(), articleContent.trim(), linkedArticles, articleImageUrl, status, articleTags);
    if (success) {
      displayFeedback('success', `Article "${articleTitle.trim()}" was saved as a ${status}.`);
      setArticleTitle('');
      setArticleContent('');
      setLinkedArticles([]);
      setArticleImageUrl(undefined);
      setArticleTags([]);
      setCurrentTag('');
    } else {
      displayFeedback('error', `An article with that title already exists in the selected category.`);
    }
  };

  const handleEditArticleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!editSelectedCategoryId || !editSelectedArticleId || !editArticleTitle.trim() || !editArticleContent.trim()) {
        displayFeedback('error', 'Please select an article and ensure title and content are not empty.');
        return;
    }
    const success = onEditArticle(editSelectedCategoryId, editSelectedArticleId, editArticleTitle.trim(), editArticleContent.trim(), editLinkedArticles, editArticleImageUrl, editArticleTags);
    if (success) {
        displayFeedback('success', `Article "${editArticleTitle.trim()}" updated successfully.`);
    } else {
        displayFeedback('error', `Failed to update. An article with the title "${editArticleTitle.trim()}" may already exist in this category.`);
    }
  };
  
  const handleDeleteArticle = () => {
    if (window.confirm(`Are you sure you want to permanently delete "${editArticleTitle}"? This action cannot be undone.`)) {
        const success = onDeleteArticle(editSelectedCategoryId, editSelectedArticleId);
        if (success) {
            displayFeedback('success', `Article "${editArticleTitle}" deleted.`);
            setEditSelectedArticleId('');
        } else {
            displayFeedback('error', `Failed to delete article.`);
        }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (isEdit) {
                setEditArticleImageUrl(reader.result as string);
            } else {
                setArticleImageUrl(reader.result as string);
            }
        };
        reader.onerror = () => {
            displayFeedback('error', 'Failed to read the image file. Please try another image.');
        };
        reader.onabort = () => {
            displayFeedback('error', 'Image reading was aborted. Please try again.');
        };
        reader.readAsDataURL(file);
    } else {
        displayFeedback('error', 'Please select a valid image file.');
    }
    // Reset file input value to allow re-uploading the same file
    e.target.value = '';
  };

   const handleSuggestLinks = async (isEdit: boolean) => {
    const contentToAnalyze = {
      title: isEdit ? editArticleTitle : articleTitle,
      content: isEdit ? editArticleContent : articleContent,
    };

    if (!contentToAnalyze.title.trim() || !contentToAnalyze.content.trim()) {
      displayFeedback('error', 'Please provide a title and content before suggesting links.');
      return;
    }

    setIsSuggesting(true);
    const currentArticleId = isEdit ? editSelectedArticleId : null;
    const otherArticles = allArticles
      .filter(a => a.id !== currentArticleId)
      .map(a => ({ id: a.id, title: a.title }));

    try {
      const suggestedIds = await getRelatedArticles(contentToAnalyze, otherArticles);
      if (isEdit) {
        setEditLinkedArticles(suggestedIds);
      } else {
        setLinkedArticles(suggestedIds);
      }
      displayFeedback('success', 'AI suggested links have been added.');
    } catch (error) {
      console.error(error);
      displayFeedback('error', 'Could not generate AI suggestions.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const { totalCategories, totalArticles, archivedArticlesCount, draftArticlesCount, topArticlesCount, publishedArticlesCount } = useMemo(() => {
    const categories = data.categories || [];
    let articleCount = 0;
    let archivedCount = 0;
    let draftCount = 0;
    let topCount = 0;
    for (const cat of categories) {
      for(const art of cat.articles) {
        articleCount++;
        if (art.status === 'archived') archivedCount++;
        if (art.status === 'draft') draftCount++;
        if (art.isTopArticle) topCount++;
      }
    }
    const publishedArticlesCount = articleCount - archivedCount - draftCount;
    return {
      totalCategories: categories.length,
      totalArticles: articleCount,
      archivedArticlesCount: archivedCount,
      draftArticlesCount: draftCount,
      topArticlesCount: topCount,
      publishedArticlesCount,
    };
  }, [data]);
  
  const allArchivedArticles = useMemo(() => {
    return data.categories.flatMap(category =>
      category.articles
        .filter(article => article.status === 'archived')
        .map(article => ({ ...article, categoryName: category.name, categoryId: category.id }))
    );
  }, [data]);
  
  const allDraftArticles = useMemo(() => {
    return data.categories.flatMap(category =>
      category.articles
        .filter(article => article.status === 'draft')
        .map(article => ({ ...article, categoryName: category.name, categoryId: category.id }))
    );
  }, [data]);
  
  const sortedChatLogs = useMemo(() => [...chatLogs].sort((a, b) => b.startTime - a.startTime), [chatLogs]);
  const unansweredChatLogs = useMemo(() => sortedChatLogs.filter(log => log.status === 'unanswered'), [sortedChatLogs]);

  const articlesForSelectedCategory = useMemo(() => data.categories.find(c => c.id === editSelectedCategoryId)?.articles || [], [data.categories, editSelectedCategoryId]);

  const filteredArticlesForSelectedCategory = useMemo(() => {
    if (!articleSearchQuery.trim()) {
        return articlesForSelectedCategory;
    }
    const lowercasedQuery = articleSearchQuery.toLowerCase().trim();
    return articlesForSelectedCategory.filter(article => 
        article.title.toLowerCase().includes(lowercasedQuery)
    );
  }, [articlesForSelectedCategory, articleSearchQuery]);

  // If the currently selected article is filtered out by a search, clear the selection
  useEffect(() => {
    if (editSelectedArticleId && !filteredArticlesForSelectedCategory.some(a => a.id === editSelectedArticleId)) {
        setEditSelectedArticleId('');
    }
  }, [filteredArticlesForSelectedCategory, editSelectedArticleId]);

  const selectedArticleForEdit = articlesForSelectedCategory.find(a => a.id === editSelectedArticleId);

  const TabButton: React.FC<{tabId: AdminTab, label: string, icon: JSX.Element}> = ({ tabId, label, icon }) => (
    <button onClick={() => setActiveTab(tabId)} className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-t-md transition-colors focus:outline-none ${activeTab === tabId ? 'bg-slate-100 dark:bg-slate-800/50 border-b-2 border-cyan-500 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`} aria-current={activeTab === tabId ? 'page' : undefined}>
      {icon}
      <span>{label}</span>
    </button>
  );
  
  const getStatusBadge = (status: Article['status']) => {
    switch (status) {
        case 'published': return <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300">Published</span>;
        case 'draft': return <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-300">Draft</span>;
        case 'archived': return <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">Archived</span>;
    }
  };

  const renderDashboard = () => (
    <section className="animate-fade-in-slow">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 text-center">Content Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 text-center">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700"><h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Total Categories</h3><p className="text-5xl font-bold text-cyan-500 dark:text-cyan-400 mt-2">{totalCategories}</p></div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700"><h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Published Articles</h3><p className="text-5xl font-bold text-cyan-500 dark:text-cyan-400 mt-2">{publishedArticlesCount}</p></div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700"><h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Draft Articles</h3><p className="text-5xl font-bold text-cyan-500 dark:text-cyan-400 mt-2">{draftArticlesCount}</p></div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700"><h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Archived Articles</h3><p className="text-5xl font-bold text-cyan-500 dark:text-cyan-400 mt-2">{archivedArticlesCount}</p></div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700"><h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Top Articles</h3><p className="text-5xl font-bold text-cyan-500 dark:text-cyan-400 mt-2">{topArticlesCount} <span className="text-2xl text-slate-500 dark:text-slate-500">/ 10</span></p></div>
        </div>
    </section>
  );

  const renderCategoriesManagement = () => (
    <div className="space-y-8 animate-fade-in-slow">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Add New Category</h2>
                <form onSubmit={handleAddCategorySubmit} className="space-y-4">
                    <div><label htmlFor="categoryName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category Name</label><input id="categoryName" type="text" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="e.g., Account Verification" className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"/></div>
                    <div><label htmlFor="categoryDescription" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label><textarea id="categoryDescription" value={categoryDescription} onChange={(e) => setCategoryDescription(e.target.value)} placeholder="A short summary of the category." rows={3} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"/></div>
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500">Add Category</button>
                </form>
            </section>
            <section className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Edit or Delete Category</h2>
                <form onSubmit={handleEditCategorySubmit} className="space-y-4">
                    <div>
                        <label htmlFor="editSelectCategoryForEdit" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Select Category</label>
                        <select id="editSelectCategoryForEdit" value={editSelectedCatId} onChange={e => setEditSelectedCatId(e.target.value)} disabled={data.categories.length === 0} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition disabled:opacity-50">
                            {data.categories.length > 0 ? ( data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>) ) : ( <option>No categories to edit</option> )}
                        </select>
                    </div>
                    {editSelectedCatId && (
                        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                            <div><label htmlFor="editCategoryName" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category Name</label><input id="editCategoryName" type="text" value={editCatName} onChange={e => setEditCatName(e.target.value)} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"/></div>
                            <div><label htmlFor="editCategoryDescription" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label><textarea id="editCategoryDescription" value={editCatDesc} onChange={e => setEditCatDesc(e.target.value)} rows={3} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"/></div>
                            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                                <button type="submit" className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500">Save Category Changes</button>
                                <button type="button" onClick={handleDeleteCategory} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-red-500">Delete Category</button>
                            </div>
                        </div>
                    )}
                </form>
            </section>
        </div>
    </div>
  );

  const renderLinkedArticleTags = (articleIds: string[], onRemove: (idToRemove: string) => void) => {
    if (articleIds.length === 0) return null;
    return (
        <div className="flex flex-wrap gap-2 pt-2">
            {articleIds.map(id => {
                const article = allArticles.find(a => a.id === id);
                if (!article) return null;
                return (
                    <div key={id} className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium px-2 py-1 rounded-md flex items-center gap-2">
                        <span>{article.title}</span>
                        <button type="button" onClick={() => onRemove(id)} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white">&times;</button>
                    </div>
                );
            })}
        </div>
    );
  };
  
  const renderTagEditor = (
    tags: string[],
    setTags: React.Dispatch<React.SetStateAction<string[]>>,
    currentTagValue: string,
    setCurrentTagValue: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement> | React.MouseEvent<HTMLButtonElement>) => {
      if (('key' in e && e.key === 'Enter') || e.type === 'click') {
        e.preventDefault();
        const cleanedTag = currentTagValue.toLowerCase().trim();
        if (cleanedTag && !tags.includes(cleanedTag)) {
          setTags([...tags, cleanedTag]);
          setCurrentTagValue('');
        }
      }
    };
    
    const handleRemoveTag = (tagToRemove: string) => {
      setTags(tags.filter(tag => tag !== tagToRemove));
    };

    return (
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tags</label>
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={currentTagValue}
            onChange={(e) => setCurrentTagValue(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="Add a tag and press Enter"
            className="flex-1 w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-md transition"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2 pt-2 min-h-[2.25rem]">
          {tags.map(tag => (
            <div key={tag} className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium px-2 py-1 rounded-full flex items-center gap-2">
              <span>{tag}</span>
              <button type="button" onClick={() => handleRemoveTag(tag)} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white leading-none font-bold text-lg">&times;</button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderArticlesManagement = () => (
    <div className="space-y-8 animate-fade-in-slow">
        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Add New Article</h2>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div><label htmlFor="selectCategory" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label><select id="selectCategory" value={addArticleCategoryId} onChange={(e) => setAddArticleCategoryId(e.target.value)} disabled={data.categories.length === 0} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition disabled:opacity-50">{data.categories.length > 0 ? ( data.categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>) ) : ( <option>Please add a category first</option> )}</select></div>
                <div><label htmlFor="articleTitle" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Article Title</label><input id="articleTitle" type="text" value={articleTitle} onChange={(e) => setArticleTitle(e.target.value)} placeholder="e.g., How to Secure Your Account" className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"/></div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cover Image (Optional)</label>
                    <div className="mt-1 flex items-center space-x-4">
                        {articleImageUrl ? (
                            <div className="relative"><img src={articleImageUrl} alt="Preview" className="h-20 w-32 object-cover rounded-md border border-slate-300 dark:border-slate-600" /><button onClick={() => setArticleImageUrl(undefined)} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 leading-none">&times;</button></div>
                        ) : (<div className="h-20 w-32 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs">No Image</div>)}
                        <label htmlFor="image-upload" className="cursor-pointer bg-slate-600 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-md transition">Upload</label>
                        <input id="image-upload" name="image-upload" type="file" className="sr-only" accept="image/*" onChange={(e) => handleImageUpload(e, false)} />
                    </div>
                </div>
                <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Content</label><WysiwygEditor value={articleContent} onChange={setArticleContent} /></div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Related Articles</label>
                    <button type="button" onClick={() => handleSuggestLinks(false)} disabled={isSuggesting} className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 disabled:opacity-50 disabled:cursor-wait">
                        {isSuggesting ? 'Suggesting...' : 'Suggest Related Articles (AI)'}
                    </button>
                    {renderLinkedArticleTags(linkedArticles, (id) => setLinkedArticles(prev => prev.filter(p => p !== id)))}
                </div>
                {renderTagEditor(articleTags, setArticleTags, currentTag, setCurrentTag)}
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 pt-2">
                    <button onClick={(e) => handleAddArticleSubmit(e, 'published')} className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500" disabled={data.categories.length === 0}>Publish Article</button>
                    <button onClick={(e) => handleAddArticleSubmit(e, 'draft')} className="flex-1 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500" disabled={data.categories.length === 0}>Save as Draft</button>
                </div>
            </form>
        </section>

        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 mt-8 rounded-lg border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Edit Article</h2>
            <form onSubmit={handleEditArticleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="articleSearch" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Search Articles</label>
                    <div className="relative">
                        <input
                            id="articleSearch"
                            type="search"
                            value={articleSearchQuery}
                            onChange={(e) => setArticleSearchQuery(e.target.value)}
                            placeholder="Search by title within selected category..."
                            className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"
                        />
                         {articleSearchQuery && (
                            <button
                                type="button"
                                onClick={() => setArticleSearchQuery('')}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-800 dark:hover:text-white"
                                aria-label="Clear search"
                            >
                                &times;
                            </button>
                        )}
                    </div>
                     {adminSearchHistory.length > 0 && !articleSearchQuery && (
                        <div className="mt-2 flex items-center flex-wrap gap-2">
                            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Recent:</span>
                            {adminSearchHistory.map((term, index) => (
                                <button
                                    key={`${term}-${index}`}
                                    type="button"
                                    onClick={() => setArticleSearchQuery(term)}
                                    className="text-xs bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-2 py-1 rounded-full transition"
                                >
                                    {term}
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={onClearAdminSearchHistory}
                                title="Clear search history"
                                className="text-red-500 hover:text-red-400 text-xs font-bold ml-1"
                            >
                                Clear
                            </button>
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label htmlFor="editSelectCategory" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label><select id="editSelectCategory" value={editSelectedCategoryId} onChange={(e) => setEditSelectedCategoryId(e.target.value)} disabled={data.categories.length === 0} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition disabled:opacity-50">{data.categories.length > 0 ? ( data.categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>) ) : ( <option>No categories available</option> )}</select></div>
                    <div>
                        <label htmlFor="editSelectArticle" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Article</label>
                        <select id="editSelectArticle" value={editSelectedArticleId} onChange={(e) => setEditSelectedArticleId(e.target.value)} disabled={articlesForSelectedCategory.length === 0} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition disabled:opacity-50">
                            <option value="">
                                {articleSearchQuery && filteredArticlesForSelectedCategory.length === 0
                                    ? 'No articles match your search'
                                    : (articlesForSelectedCategory.length > 0 ? 'Select an article to edit' : 'No articles in this category')}
                            </option>
                            {filteredArticlesForSelectedCategory.map(article => <option key={article.id} value={article.id}>{article.title} ({article.status})</option>)}
                        </select>
                    </div>
                </div>

                {editSelectedArticleId && selectedArticleForEdit && (
                    <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-start flex-wrap gap-2">
                             <div>
                                <label className="block text-lg font-bold text-slate-700 dark:text-slate-300">Editing: {editArticleTitle}</label>
                                {selectedArticleForEdit.lastUpdated && (
                                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                                        Last updated: {new Date(selectedArticleForEdit.lastUpdated).toLocaleString()}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center space-x-3">
                                <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1" title="Article views">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
                                    {selectedArticleForEdit.visitCount || 0}
                                </span>
                                {getStatusBadge(selectedArticleForEdit.status)}
                            </div>
                        </div>
                        <div><label htmlFor="editArticleTitle" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Article Title</label><input id="editArticleTitle" type="text" value={editArticleTitle} onChange={(e) => setEditArticleTitle(e.target.value)} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-none transition"/></div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cover Image</label>
                            <div className="mt-1 flex items-center space-x-4">
                                {editArticleImageUrl ? (
                                    <div className="relative"><img src={editArticleImageUrl} alt="Preview" className="h-20 w-32 object-cover rounded-md border border-slate-300 dark:border-slate-600" /><button type="button" onClick={() => setEditArticleImageUrl(undefined)} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 leading-none">&times;</button></div>
                                ) : (<div className="h-20 w-32 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs">No Image</div>)}
                                <label htmlFor="edit-image-upload" className="cursor-pointer bg-slate-600 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-md transition">Upload</label>
                                <input id="edit-image-upload" name="edit-image-upload" type="file" className="sr-only" accept="image/*" onChange={(e) => handleImageUpload(e, true)} />
                            </div>
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Content</label><WysiwygEditor value={editArticleContent} onChange={setEditArticleContent} /></div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Related Articles</label>
                             <button type="button" onClick={() => handleSuggestLinks(true)} disabled={isSuggesting} className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 disabled:opacity-50 disabled:cursor-wait">
                                {isSuggesting ? 'Suggesting...' : 'Suggest Related Articles (AI)'}
                            </button>
                            {renderLinkedArticleTags(editLinkedArticles, (id) => setEditLinkedArticles(prev => prev.filter(p => p !== id)))}
                        </div>
                        {renderTagEditor(editArticleTags, setEditArticleTags, editCurrentTag, setEditCurrentTag)}
                        <div className="pt-2">
                          <label htmlFor="editIsTopArticle" className="flex items-center space-x-2 cursor-pointer">
                              <input id="editIsTopArticle" type="checkbox" checked={!!selectedArticleForEdit?.isTopArticle} onChange={(e) => onTopArticleToggle(editSelectedCategoryId, editSelectedArticleId, e.target.checked)} className="h-4 w-4 rounded border-slate-400 dark:border-slate-500 bg-slate-100 dark:bg-slate-700 text-cyan-600 focus:ring-cyan-500 focus:ring-offset-slate-800" />
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Mark as a Top Article (max 10)</span>
                          </label>
                        </div>
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 pt-4 border-t border-slate-300 dark:border-slate-600">
                            <button type="submit" className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">Save Content Changes</button>
                            {selectedArticleForEdit.status !== 'published' && <button type="button" onClick={() => onArticleStatusChange(editSelectedCategoryId, editSelectedArticleId, 'published')} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition">Publish</button>}
                            {selectedArticleForEdit.status === 'published' && <button type="button" onClick={() => onArticleStatusChange(editSelectedCategoryId, editSelectedArticleId, 'draft')} className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-md transition">Unpublish (to Drafts)</button>}
                            {selectedArticleForEdit.status !== 'archived' && <button type="button" onClick={() => onArticleStatusChange(editSelectedCategoryId, editSelectedArticleId, 'archived')} className="flex-1 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-md transition">Archive</button>}
                            <button type="button" onClick={handleDeleteArticle} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition">Delete Permanently</button>
                        </div>
                    </div>
                )}
            </form>
        </section>

        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 mt-8 rounded-lg border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Drafts ({allDraftArticles.length})</h2>
            {allDraftArticles.length > 0 ? (
                <div className="space-y-3">
                    {allDraftArticles.map(article => (
                        <div key={article.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-800 p-3 rounded-md">
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">{article.title}</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">in category: {article.categoryName}</p>
                                {article.lastUpdated && (
                                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                                        Last updated: {new Date(article.lastUpdated).toLocaleString()}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center space-x-2 flex-shrink-0 self-end mt-3 sm:self-auto sm:mt-0">
                                <button onClick={() => {
                                    const category = data.categories.find(c => c.id === article.categoryId);
                                    if(category) setPreviewingArticle({ article, category });
                                }} className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-1 px-3 text-sm rounded-md transition">Preview</button>
                                <button onClick={() => { setEditSelectedCategoryId(article.categoryId); setEditSelectedArticleId(article.id); }} className="bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-700 text-white font-bold py-1 px-3 text-sm rounded-md transition">Edit</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : ( <p className="text-slate-500 dark:text-slate-400 text-center py-4">No articles are currently in drafts.</p> )}
        </section>

        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 mt-8 rounded-lg border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Archived Articles ({allArchivedArticles.length})</h2>
            {allArchivedArticles.length > 0 ? (
                <div className="space-y-3">
                    {allArchivedArticles.map(article => (
                        <div key={article.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-800 p-3 rounded-md">
                             <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">{article.title}</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">in category: {article.categoryName}</p>
                                {article.lastUpdated && (
                                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                                        Last updated: {new Date(article.lastUpdated).toLocaleString()}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center space-x-2 flex-shrink-0 self-end mt-3 sm:self-auto sm:mt-0">
                                <button onClick={() => onArticleStatusChange(article.categoryId, article.id, 'draft')} className="bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-700 text-white font-bold py-1 px-3 text-sm rounded-md transition">Unarchive (to Drafts)</button>
                                <button onClick={() => {
                                    if (window.confirm(`Are you sure you want to permanently delete the article "${article.title}"? This action cannot be undone.`)) {
                                        onDeleteArticle(article.categoryId, article.id);
                                    }
                                }} className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 text-sm rounded-md transition">Delete Permanently</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : ( <p className="text-slate-500 dark:text-slate-400 text-center py-4">No articles are currently archived.</p> )}
        </section>
    </div>
  );
  
  const renderChatHistory = () => {
    const logsToDisplay = activeChatTab === 'unanswered' ? unansweredChatLogs : sortedChatLogs;
    return (
        <section className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg border border-slate-200 dark:border-slate-700 animate-fade-in-slow">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Chat History</h2>
                 <div className="flex items-center space-x-1 p-1 bg-slate-100 dark:bg-slate-900/50 rounded-lg mt-3 sm:mt-0">
                    <button onClick={() => setActiveChatTab('unanswered')} className={`px-3 py-1 text-sm rounded-md transition-colors ${activeChatTab === 'unanswered' ? 'bg-cyan-600 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}>Unanswered ({unansweredChatLogs.length})</button>
                    <button onClick={() => setActiveChatTab('all')} className={`px-3 py-1 text-sm rounded-md transition-colors ${activeChatTab === 'all' ? 'bg-cyan-600 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}>All Chats ({sortedChatLogs.length})</button>
                </div>
            </div>
            
            <div className="space-y-3">
                {logsToDisplay.length > 0 ? (
                    logsToDisplay.map(log => (
                        <div key={log.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-800 p-3 rounded-md">
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-sm" title={log.firstUserMessage || 'User initiated chat'}>{log.firstUserMessage || <i>User initiated chat</i>}</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">{new Date(log.startTime).toLocaleString()}</p>
                            </div>
                            <div className="flex items-center space-x-2 flex-shrink-0 self-end mt-3 sm:self-auto sm:mt-0">
                                <button onClick={() => setViewingChatLog(log)} className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-1 px-3 text-sm rounded-md transition">View Transcript</button>
                                <button onClick={() => {
                                    if (window.confirm(`Are you sure you want to delete this chat transcript? This action cannot be undone.`)) {
                                        onDeleteChatLog(log.id);
                                    }
                                }} className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 text-sm rounded-md transition">Delete</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                        {activeChatTab === 'unanswered' ? "No unanswered questions found. Great job!" : "No chat history found."}
                    </p>
                )}
            </div>
        </section>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in-slow">
      <div className="text-center"><h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Admin Panel</h1><p className="text-slate-500 dark:text-slate-400">Manage your help center content.</p></div>

      {feedback && (<div className={`p-4 rounded-md text-center transition-opacity duration-300 ${feedback.type === 'success' ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-700' : 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-700'}`}>{feedback.message}</div>)}

      <nav className="flex flex-wrap justify-center border-b border-slate-200 dark:border-slate-700 -mb-px gap-x-2">
        <TabButton tabId="dashboard" label="Dashboard" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM2 10a8 8 0 1116 0 8 8 0 01-16 0z" /><path d="M10 4a1 1 0 011 1v4a1 1 0 11-2 0V5a1 1 0 011-1z" /><path d="M10 12a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1z" /></svg>} />
        <TabButton tabId="categories" label="Manage Categories" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>} />
        <TabButton tabId="articles" label="Manage Articles" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>} />
        <TabButton tabId="chats" label="Chat History" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z" clipRule="evenodd" /></svg>} />
      </nav>

      <div className="mt-8">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'categories' && renderCategoriesManagement()}
        {activeTab === 'articles' && renderArticlesManagement()}
        {activeTab === 'chats' && renderChatHistory()}
      </div>

      {previewingArticle && (
        <ArticlePreviewModal
          article={previewingArticle.article}
          categoryName={previewingArticle.category.name}
          onClose={() => setPreviewingArticle(null)}
        />
      )}
      
      {viewingChatLog && (
        <ChatTranscriptModal 
            log={viewingChatLog}
            onClose={() => setViewingChatLog(null)}
        />
      )}

      <style>{`
        @keyframes fade-in-slow {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-slow { animation: fade-in-slow 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default AdminView;