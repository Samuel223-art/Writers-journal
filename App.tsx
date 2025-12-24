import React, { useState, useEffect, useRef, useCallback } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Note, Todo, UserSettings, AppView, SortOrder } from './types';
import { 
  loadNotes, 
  saveNotes, 
  createNewNote, 
  loadTodos, 
  saveTodos, 
  loadSettings,
  saveSettings
} from './services/storageService';
import { getTranslation } from './services/i18n';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import LocalBackup from './components/LocalBackup';
import TodoList from './components/TodoList';
import SettingsView from './components/SettingsView';
import LanguageView from './components/LanguageView';
import CalendarView from './components/CalendarView';
import SupportView from './components/SupportView';
import ConfirmationModal from './components/ConfirmationModal';
import TourOverlay from './components/TourOverlay';
import SplashScreen from './components/SplashScreen';
import { Menu, Search, Calendar, ListFilter, Plus, Clock, FileText, X, Pin, Circle, ListTodo, Check, ArrowDownAZ, ArrowUpAZ, History, Feather } from 'lucide-react';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [settings, setSettings] = useState<UserSettings>(loadSettings());
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [sortOrder, setSortOrder] = useState<SortOrder>('updated-desc');
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isSplashing, setIsSplashing] = useState(true);
  
  const [touchStartPos, setTouchStartPos] = useState<{x: number, y: number} | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  const t = useCallback((key: string) => {
    return getTranslation(settings.language, key);
  }, [settings.language]);

  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, noteId: string | null}>({
    isOpen: false,
    noteId: null
  });

  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    const loadedNotes = loadNotes();
    setNotes(loadedNotes);
    const loadedTodos = loadTodos();
    setTodos(loadedTodos);

    const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            setIsSearchOpen(true);
        }
        if (e.key === 'Escape') {
            setIsSearchOpen(false);
            setSearchTerm('');
            setIsSortMenuOpen(false);
        }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setIsSortMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const setupBackButton = async () => {
      const listener = await CapacitorApp.addListener('backButton', ({ canGoBack }) => {
        if (deleteModal.isOpen) {
          setDeleteModal({ isOpen: false, noteId: null });
        } else if (resetModalOpen) {
          setResetModalOpen(false);
        } else if (activeNoteId) {
          setActiveNoteId(null);
        } else if (isSidebarOpen) {
          setIsSidebarOpen(false);
        } else if (isSearchOpen) {
          setIsSearchOpen(false);
          setSearchTerm('');
        } else if (currentView !== 'dashboard') {
          setCurrentView('dashboard');
        } else {
          CapacitorApp.exitApp();
        }
      });
      return listener;
    };

    const backListener = setupBackButton();
    return () => {
      backListener.then(l => l.remove());
    };
  }, [activeNoteId, isSidebarOpen, isSearchOpen, currentView, deleteModal, resetModalOpen]);

  const handleSplashFinish = () => {
    setIsSplashing(false);
    const tourShown = localStorage.getItem('wj_tour_completed');
    if (!tourShown && notes.length === 0) {
      setIsTourOpen(true);
    }
  };

  const handleAppTouchStart = (e: React.TouchEvent) => {
    setTouchStartPos({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  };

  const handleAppTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartPos) return;
    const diffX = e.changedTouches[0].clientX - touchStartPos.x;
    const diffY = e.changedTouches[0].clientY - touchStartPos.y;

    if (diffX > 50 && Math.abs(diffX) > Math.abs(diffY)) {
      if (activeNoteId) {
        setActiveNoteId(null);
      } else {
        setIsSidebarOpen(true);
      }
    }
    setTouchStartPos(null);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') { root.classList.add('dark'); } 
    else if (settings.theme === 'light') { root.classList.remove('dark'); } 
    else { const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches; root.classList.toggle('dark', isDark); }

    const accentColors: Record<string, string> = { blue: '#0ea5e9', purple: '#a855f7', rose: '#f43f5e', amber: '#f59e0b', emerald: '#10b981', indigo: '#6366f1' };
    root.style.setProperty('--brand-primary', accentColors[settings.accentColor]);

    const fontStacks: Record<string, string> = { sans: 'Inter, sans-serif', serif: 'Merriweather, serif', mono: 'JetBrains Mono, monospace' };
    root.style.setProperty('--font-primary', fontStacks[settings.fontFamily]);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => { if (isSearchOpen && searchInputRef.current) { searchInputRef.current.focus(); } }, [isSearchOpen]);

  const handleCreateNote = () => {
    const newNote = createNewNote();
    setNotes(prev => {
      const updated = [newNote, ...prev];
      saveNotes(updated);
      return updated;
    });
    setActiveNoteId(newNote.id);
    setCurrentView('dashboard');
    setIsSidebarOpen(false);
    setIsSearchOpen(false);
  };

  const handleDeleteNoteRequest = (id: string) => { 
    setDeleteModal({ isOpen: true, noteId: id }); 
  };

  const handleConfirmDelete = () => {
    if (deleteModal.noteId) {
        const id = deleteModal.noteId;
        setNotes(prev => {
          const updated = prev.filter(note => note.id !== id);
          saveNotes(updated);
          return updated;
        });
        if (activeNoteId === id) { setActiveNoteId(null); }
    }
    setDeleteModal({ isOpen: false, noteId: null });
  };

  const handleUpdateNote = (updatedNote: Note) => {
    setNotes(prev => {
      const updated = prev.map(n => n.id === updatedNote.id ? updatedNote : n);
      saveNotes(updated);
      return updated;
    });
  };

  const handleRenameNote = (id: string, newTitle: string) => {
    setNotes(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, title: newTitle, updatedAt: Date.now() } : n);
      saveNotes(updated);
      return updated;
    });
  };

  const handleRestoreData = (data: { notes: Note[]; todos: Todo[]; settings: UserSettings }) => {
    setNotes(data.notes);
    saveNotes(data.notes);
    setTodos(data.todos);
    saveTodos(data.todos);
    setSettings(data.settings);
    saveSettings(data.settings);
    setCurrentView('dashboard');
  };

  const handleResetApp = () => { localStorage.clear(); CapacitorApp.exitApp(); };

  const handleShareApp = async () => {
    const shareData = { title: t('appName'), text: 'A clean, offline-first journal for writers.', url: window.location.href };
    if (navigator.share) { try { await navigator.share(shareData); } catch (err) { if ((err as Error).name !== 'AbortError') console.error('Error sharing:', err); } } 
    else { try { await navigator.clipboard.writeText(window.location.href); alert('App link copied to clipboard!'); } catch (err) { console.error('Failed to copy:', err); } }
  };

  const handleExportData = async () => {
    const fullData = { notes, todos, settings, exportedAt: new Date().toISOString() };
    const jsonString = JSON.stringify(fullData, null, 2);
    const fileName = `backup_${new Date().getTime()}.json`;
    const mimeType = 'application/json';

    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({ suggestedName: fileName, types: [{ description: 'Journal Backup', accept: { [mimeType]: ['.json'] } }] });
        const writable = await handle.createWritable();
        await writable.write(jsonString);
        await writable.close();
        return; 
      } catch (err) { if ((err as Error).name === 'AbortError') return; }
    }
    const blob = new Blob([jsonString], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName; a.click();
    URL.revokeObjectURL(url);
  };

  const handleCompleteTour = () => {
    localStorage.setItem('wj_tour_completed', 'true');
    setIsTourOpen(false);
  };

  const handleAddTodo = (text: string) => {
    const newTodo: Todo = { id: crypto.randomUUID(), text: text.trim(), completed: false, createdAt: Date.now() };
    setTodos(prev => {
      const updated = [newTodo, ...prev];
      saveTodos(updated);
      return updated;
    });
  };

  const handleToggleTodo = (id: string) => {
    setTodos(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
      saveTodos(updated);
      return updated;
    });
  };

  const handleUpdateTodo = (id: string, text: string) => {
    setTodos(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, text } : t);
      saveTodos(updated);
      return updated;
    });
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveTodos(updated);
      return updated;
    });
  };

  const activeNote = notes.find(n => n.id === activeNoteId);
  const getPreviewText = (htmlContent: string) => htmlContent.replace(/<[^>]*>/g, ' ').trim();
  const formatDate = (ts: number) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(ts));
  const isToday = (ts: number) => { const d = new Date(ts); const today = new Date(); return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear(); };

  const applySort = (list: Note[]) => {
    return [...list].sort((a, b) => {
      switch (sortOrder) {
        case 'updated-desc': return b.updatedAt - a.updatedAt;
        case 'updated-asc': return a.updatedAt - b.updatedAt;
        case 'created-desc': return b.createdAt - a.createdAt;
        case 'created-asc': return a.createdAt - b.createdAt;
        case 'title-asc': return a.title.localeCompare(b.title);
        case 'title-desc': return b.title.localeCompare(a.title);
        default: return b.updatedAt - a.updatedAt;
      }
    });
  };

  const filteredNotes = notes.filter(note => note.title.toLowerCase().includes(searchTerm.toLowerCase()) || note.content.toLowerCase().includes(searchTerm.toLowerCase()));
  const pinnedNotes = applySort(filteredNotes.filter(n => n.isPinned));
  const isDateSort = sortOrder.includes('updated') || sortOrder.includes('created');
  const todayNotes = isDateSort ? applySort(filteredNotes.filter(n => !n.isPinned && isToday(n.updatedAt))) : [];
  const earlierNotes = isDateSort ? applySort(filteredNotes.filter(n => !n.isPinned && !isToday(n.updatedAt))) : [];
  const flatNotes = !isDateSort ? applySort(filteredNotes.filter(n => !n.isPinned)) : [];

  const renderNoteCard = (note: Note) => (
    <div key={note.id} onClick={() => { setActiveNoteId(note.id); setIsSearchOpen(false); }} className="group bg-white dark:bg-gray-900 p-4 sm:p-5 rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 cursor-pointer transition-all duration-300 flex flex-col h-40 sm:h-48 relative overflow-hidden">
        <div className="flex items-start justify-between mb-2 sm:mb-3">
          <div className="p-1.5 sm:p-2 bg-brand-50 dark:bg-gray-800 rounded-lg text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors">
            <FileText size={16} className="sm:w-[18px] sm:h-[18px]" />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {note.isPinned && <Pin size={12} className="text-brand-primary fill-current sm:w-[14px] sm:h-[14px]" />}
            <span className="text-[9px] sm:text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1"><Clock size={9} />{formatDate(note.updatedAt)}</span>
          </div>
        </div>
        <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-2 line-clamp-1 group-hover:text-brand-primary transition-colors">{note.title || t('untitled')}</h3>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-2 sm:line-clamp-3 leading-relaxed">{getPreviewText(note.content) || '...'}</p>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
    </div>
  );

  const sortOptions: { id: SortOrder; label: string; icon: any }[] = [{ id: 'updated-desc', label: t('lastUpdated'), icon: History }, { id: 'created-desc', label: t('newestFirst'), icon: Clock }, { id: 'created-asc', label: t('oldestFirst'), icon: Clock }, { id: 'title-asc', label: t('alphabeticalAZ'), icon: ArrowDownAZ }, { id: 'title-desc', label: t('alphabeticalZA'), icon: ArrowUpAZ }];

  return (
    <div 
      className="flex flex-col h-screen bg-gray-50 dark:bg-black overflow-hidden font-sans text-gray-900 dark:text-gray-100 style-root"
      onTouchStart={handleAppTouchStart}
      onTouchEnd={handleAppTouchEnd}
    >
      {isSplashing && <SplashScreen onFinish={handleSplashFinish} t={t} />}
      
      {!activeNote && currentView === 'dashboard' && (
        <header className="h-14 md:h-16 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-3 sm:px-4 shrink-0 z-40 relative">
            <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 md:p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg text-gray-600 dark:text-gray-300 transition-colors">
                <Menu size={20} className="md:w-6 md:h-6" />
              </button>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-6 h-6 sm:w-7 sm:h-7 bg-gray-900 dark:bg-white rounded-lg flex items-center justify-center shrink-0">
                  <Feather size={12} className="sm:w-[14px] sm:h-[14px] text-white dark:text-gray-900" />
                </div>
                <span className="text-lg sm:text-xl md:text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight truncate ml-0">
                  {t('appName')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
              <button onClick={() => setIsSearchOpen(true)} className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-300 hover:text-brand-primary hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-all"><Search size={18} className="sm:w-5 sm:h-5" /></button>
              <button onClick={() => setCurrentView('calendar')} className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors">
                <Calendar size={18} className="sm:w-5 sm:h-5" />
              </button>
              <div className="relative" ref={sortMenuRef}>
                <button onClick={() => setIsSortMenuOpen(!isSortMenuOpen)} className={`p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors ${isSortMenuOpen ? 'text-brand-primary' : 'text-gray-600 dark:text-gray-300'}`}>
                  <ListFilter size={18} className="sm:w-5 sm:h-5" />
                </button>
                 {isSortMenuOpen && (<div className="absolute right-0 top-full mt-2 w-48 sm:w-56 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-xl py-1.5 sm:py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                   <div className="px-4 py-1.5 text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 dark:border-gray-800 mb-1">Sort</div>
                     {sortOptions.map(opt => (<button key={opt.id} onClick={() => { setSortOrder(opt.id); setIsSortMenuOpen(false); }} className={`w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${sortOrder === opt.id ? 'text-brand-primary font-bold' : 'text-gray-600 dark:text-gray-300'}`}><div className="flex items-center gap-2.5 sm:gap-3"><opt.icon size={14} /><span className="text-xs sm:text-sm">{opt.label}</span></div>{sortOrder === opt.id && <Check size={12} />}</button>))}</div>)}</div></div></header>
      )}

      <div className="flex-1 flex overflow-hidden relative">
          <Sidebar 
            notes={notes} activeNoteId={activeNoteId} 
            onSelectNote={(id) => { setActiveNoteId(id); setCurrentView('dashboard'); }} 
            onCreateNote={handleCreateNote} 
            onDeleteNote={handleDeleteNoteRequest} 
            onRenameNote={handleRenameNote}
            isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} 
            searchTerm={searchTerm} onSearchChange={setSearchTerm} 
            onOpenLocalBackup={() => { setCurrentView('localBackup'); setActiveNoteId(null); setIsSidebarOpen(false); }} 
            onOpenTodos={() => { setCurrentView('todos'); setActiveNoteId(null); setIsSidebarOpen(false); }} 
            onOpenSettings={() => { setCurrentView('settings'); setActiveNoteId(null); setIsSidebarOpen(false); }} 
            onOpenSupport={() => { setCurrentView('support'); setActiveNoteId(null); setIsSidebarOpen(false); }} 
            onOpenLanguage={() => { setCurrentView('language'); setActiveNoteId(null); setIsSidebarOpen(false); }} 
            onOpenNotes={() => setCurrentView('dashboard')} 
            currentView={currentView} sortOrder={sortOrder} 
            onShareApp={handleShareApp} t={t} 
          />

          <main className="flex-1 h-full relative flex flex-col min-w-0 bg-white dark:bg-black">
            {currentView === 'localBackup' ? (<LocalBackup notes={notes} todos={todos} settings={settings} onRestore={handleRestoreData} onExport={handleExportData} onBack={() => setCurrentView('dashboard')} t={t} />) : 
             currentView === 'todos' ? (<TodoList todos={todos} onAddTodo={handleAddTodo} onToggleTodo={handleToggleTodo} onUpdateTodo={handleUpdateTodo} onDeleteTodo={handleDeleteTodo} onBack={() => setCurrentView('dashboard')} t={t} />) : 
             currentView === 'settings' ? (<SettingsView settings={settings} onUpdateSettings={setSettings} onBack={() => setCurrentView('dashboard')} onResetApp={() => setResetModalOpen(true)} onExportData={handleExportData} t={t} />) : 
             currentView === 'language' ? (<LanguageView currentLanguage={settings.language} onSelectLanguage={(lang) => setSettings({ ...settings, language: lang })} onBack={() => setCurrentView('dashboard')} t={t} />) : 
             currentView === 'calendar' ? (<CalendarView notes={notes} onSelectNote={(id) => { setActiveNoteId(id); setCurrentView('dashboard'); }} onBack={() => setCurrentView('dashboard')} t={t} />) : 
             currentView === 'support' ? (<SupportView onBack={() => setCurrentView('dashboard')} onShare={handleShareApp} t={t} />) : (
                <><div className="absolute inset-0 z-0 flex flex-col bg-gray-50 dark:bg-black overflow-y-auto custom-scrollbar h-full">{isSearchOpen && (<div className="absolute inset-x-0 top-0 z-50 p-4 sm:p-6 pointer-events-none"><div className="max-w-3xl mx-auto w-full pointer-events-auto animate-in slide-in-from-top-4 duration-300 ease-out"><div className="relative group shadow-2xl rounded-2xl overflow-hidden ring-1 ring-gray-200 dark:ring-gray-800"><div className="absolute inset-0 bg-white/80 dark:bg-gray-900/90 backdrop-blur-xl z-0" /><div className="relative z-10 flex items-center p-1.5 md:p-2"><Search size={20} className="ml-3 sm:ml-4 text-gray-400" /><input ref={searchInputRef} type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t('searchPlaceholder')} className="w-full h-11 sm:h-14 bg-transparent border-none outline-none text-base sm:text-lg px-3 sm:px-4 text-gray-800 dark:text-gray-100 placeholder-gray-400 font-medium" /><button onClick={() => { setIsSearchOpen(false); setSearchTerm(''); }} className="p-1.5 sm:p-2 mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors bg-gray-100 dark:bg-gray-800 rounded-lg"><X size={18} /></button></div></div>{searchTerm && (<div className="mt-2 text-center text-[9px] sm:text-[10px] font-black text-brand-primary uppercase tracking-widest bg-brand-primary/10 py-0.5 px-3 rounded-full w-fit mx-auto animate-in fade-in zoom-in duration-300">{filteredNotes.length} matching entries</div>)}</div></div>)}
                        <div className={`p-4 sm:p-6 md:p-10 max-w-7xl mx-auto w-full flex-1 flex flex-col transition-all duration-500 ${isSearchOpen ? 'mt-20' : 'mt-0'}`}>{!searchTerm && todos.some(t => !t.completed) && notes.length > 0 && (<section className="mb-8 sm:mb-12"><div className="flex items-center justify-between mb-3 sm:mb-4"><h2 className="text-[10px] sm:text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2"><ListTodo size={14} className="sm:w-4 sm:h-4" /> {t('quickTasks')}</h2><button onClick={() => setCurrentView('todos')} className="text-[10px] sm:text-xs font-bold text-brand-primary hover:underline">{t('viewAll')}</button></div><div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-3 sm:p-4"><div className="space-y-1.5 sm:space-y-2">{todos.filter(t => !t.completed).slice(0, 3).map(todo => (<div key={todo.id} className="flex items-center group gap-2.5 sm:gap-3 p-1.5 sm:p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors"><button onClick={() => handleToggleTodo(todo.id)} className="shrink-0 text-brand-primary"><Circle size={16} className="sm:w-[18px] sm:h-[18px] text-gray-300 dark:text-gray-700" /></button><span className="flex-1 text-xs sm:text-sm text-gray-700 dark:text-gray-200 truncate">{todo.text}</span></div>))}</div></div></section>)}
                            {notes.length === 0 ? (
                                <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center animate-in fade-in duration-700 h-full">
                                    <div className="mb-6 sm:mb-8 relative w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center mx-auto">
                                        <img src="https://illustrations.popsy.co/white/creative-work.svg" alt="Start Writing" className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] dark:drop-shadow-[0_0_20px_rgba(14,165,233,0.2)]" />
                                    </div>
                                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-3 tracking-tight">{t('welcomeBack')}</h2>
                                    <p className="text-gray-600 dark:text-gray-400 max-w-sm mb-6 sm:mb-8 text-sm sm:text-lg leading-relaxed">{t('pickUp')}</p>
                                    <button onClick={handleCreateNote} className="flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:shadow-xl transition-all duration-300 font-semibold text-sm sm:text-base">
                                        <Plus size={18} className="sm:w-5 sm:h-5" />{t('createNote')}
                                    </button>
                                </div>
                            ) : (
                                <>{pinnedNotes.length > 0 && (<section className="mb-8 sm:mb-10"><h2 className="text-[10px] sm:text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-1.5"><Pin size={12} className="sm:w-[14px] sm:h-[14px] fill-current text-brand-primary" /> {t('pinnedNotes')}</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">{pinnedNotes.map(renderNoteCard)}</div></section>)}
                                    {flatNotes.length > 0 && (<section className="mb-8 sm:mb-10"><h2 className="text-[10px] sm:text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-1.5"><FileText size={12} className="sm:w-[14px] sm:h-[14px]" /> {t('entries')}</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">{flatNotes.map(renderNoteCard)}</div></section>)}
                                    {isDateSort && todayNotes.length > 0 && (<section className="mb-8 sm:mb-10"><h2 className="text-[10px] sm:text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-1.5"><Calendar size={12} className="sm:w-[14px] sm:h-[14px]" /> {t('today')}</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">{todayNotes.map(renderNoteCard)}</div></section>)}
                                    {isDateSort && earlierNotes.length > 0 && (<section className="mb-8 sm:mb-10"><h2 className="text-[10px] sm:text-sm font-bold text-gray-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-1.5"><Clock size={12} className="sm:w-[14px] sm:h-[14px]" /> {t('earlier')}</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">{earlierNotes.map(renderNoteCard)}</div></section>)}
                                    {filteredNotes.length === 0 && searchTerm && (<div className="flex flex-col items-center justify-center py-16 text-center animate-in fade-in duration-500"><div className="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4"><Search size={28} className="text-gray-400" /></div><h3 className="text-lg font-bold text-gray-900 dark:text-white">{t('noMatches')} "{searchTerm}"</h3><button onClick={() => setSearchTerm('')} className="mt-4 text-brand-primary font-bold text-sm hover:underline">{t('clearSearch')}</button></div>)}
                                </>
                            )}</div></div>
                    {activeNote && (<div className="absolute inset-0 z-10"><Editor note={activeNote} onUpdate={handleUpdateNote} onDelete={handleDeleteNoteRequest} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} onClose={() => setActiveNoteId(null)} settings={settings} t={t} /></div>)}</>)}
          </main>
          {!activeNote && !isSearchOpen && currentView === 'dashboard' && (<button onClick={handleCreateNote} className="fixed bottom-6 right-6 z-50 w-12 h-12 sm:w-14 sm:h-14 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center" title={t('createNote')}><Plus size={24} className="sm:w-7 sm:h-7" /></button>)}
          <ConfirmationModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })} onConfirm={handleConfirmDelete} title={t('deleteNoteTitle')} message={t('deleteNoteConfirm')} confirmLabel={t('delete')} isDestructive={true} t={t} />
          <ConfirmationModal isOpen={resetModalOpen} onClose={() => setResetModalOpen(false)} onConfirm={handleResetApp} title={t('resetTitle')} message={t('resetConfirm')} confirmLabel={t('wipeEverything')} isDestructive={true} requireConfirmationText="RESET ALL" t={t} />
          <TourOverlay isOpen={isTourOpen} onComplete={handleCompleteTour} t={t} />
      </div>
    </div>
  );
};

export default App;