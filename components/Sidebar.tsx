import React, { useState } from 'react';
import { Note, AppView, SortOrder } from '../types';
import { 
  Plus, 
  Trash2, 
  Clock, 
  X,
  FileText,
  Settings as SettingsIcon,
  Globe,
  Share2,
  CircleHelp,
  Search,
  Pin,
  ListTodo,
  HardDrive,
  Edit2,
  Feather
} from 'lucide-react';

interface SidebarProps {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onDeleteNote: (id: string) => void;
  onRenameNote?: (id: string, newTitle: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onOpenLocalBackup: () => void;
  onOpenNotes: () => void;
  onOpenTodos: () => void;
  onOpenSettings: () => void;
  onOpenSupport: () => void;
  onOpenLanguage: () => void;
  currentView: AppView;
  sortOrder: SortOrder;
  onShareApp: () => void;
  t: (key: string) => string;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  notes, 
  activeNoteId, 
  onSelectNote, 
  onCreateNote, 
  onDeleteNote,
  onRenameNote,
  isOpen,
  setIsOpen,
  searchTerm,
  onSearchChange,
  onOpenLocalBackup,
  onOpenNotes,
  onOpenTodos,
  onOpenSettings,
  onOpenSupport,
  onOpenLanguage,
  currentView,
  sortOrder,
  onShareApp,
  t
}) => {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const handleStartRename = (e: React.MouseEvent, note: Note) => {
    e.stopPropagation();
    setEditingNoteId(note.id);
    setEditingTitle(note.title);
  };

  const handleSaveRename = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (editingNoteId && editingTitle.trim() && onRenameNote) {
      onRenameNote(editingNoteId, editingTitle.trim());
    }
    setEditingNoteId(null);
  };

  const filteredNotes = notes
    .filter(note => 
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      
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

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
  };

  const getPreviewText = (htmlContent: string) => {
    const textWithoutTags = htmlContent.replace(/<[^>]*>/g, ' ');
    return textWithoutTags.replace(/[#*_]/g, '').trim();
  };

  const menuItems = [
    { icon: FileText, label: t('allNotes'), action: onOpenNotes, active: currentView === 'dashboard' && !activeNoteId },
    { icon: ListTodo, label: t('todoList'), action: onOpenTodos, active: currentView === 'todos' },
    { icon: HardDrive, label: t('localBackup'), action: onOpenLocalBackup, active: currentView === 'localBackup' },
    { icon: SettingsIcon, label: t('settings'), action: onOpenSettings, active: currentView === 'settings' },
    { icon: Globe, label: t('language'), action: onOpenLanguage, active: currentView === 'language' },
    { icon: Share2, label: t('shareApp'), action: onShareApp },
    { icon: CircleHelp, label: t('support'), action: onOpenSupport, active: currentView === 'support' },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/50 z-30 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      <aside 
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-gray-50 dark:bg-black border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col h-full shadow-2xl md:shadow-none`}
      >
        <div className="flex-1 flex flex-col min-h-0">
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-900 dark:bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                        <Feather size={16} className="text-white dark:text-gray-900" />
                    </div>
                    <span className="text-lg font-serif font-bold text-gray-900 dark:text-white">{t('appName')}</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="p-3 space-y-0.5">
                    {menuItems.map((item, index) => (
                        <button
                            key={index}
                            onClick={() => { item.action(); if (item.label !== t('shareApp')) setIsOpen(false); }}
                            className={`w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-sm font-medium
                                ${item.active 
                                    ? 'bg-brand-primary/10 text-brand-primary' 
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-200/50 dark:hover:bg-gray-900/50'
                                }`}
                        >
                            <item.icon size={18} className={item.active ? 'text-brand-primary' : 'text-gray-500 dark:text-gray-400'} />
                            {item.label}
                        </button>
                    ))}
                </div>
                <div className="border-t border-gray-200 dark:border-gray-800 mx-4 my-2" />

                <div className="px-3 pb-2 space-y-2 pt-3">
                    <button 
                        onClick={() => { onCreateNote(); setIsOpen(false); }}
                        className="w-full bg-brand-primary hover:opacity-90 text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                    >
                        <Plus size={18} />
                        {t('newEntry')}
                    </button>
                </div>

                <div className="px-2 mt-2">
                    {filteredNotes.length === 0 ? (
                        <div className="text-center py-10 px-4">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Search size={20} className="text-gray-400" />
                            </div>
                            <p className="text-xs text-gray-400 font-medium">
                                {searchTerm ? `${t('noMatches')} "${searchTerm}"` : '...'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-1 pb-4">
                            {filteredNotes.map(note => (
                                <div 
                                    key={note.id}
                                    onClick={() => { onSelectNote(note.id); setIsOpen(false); }}
                                    className={`group p-3 rounded-xl cursor-pointer transition-all border border-transparent ${
                                        activeNoteId === note.id 
                                            ? 'bg-white dark:bg-gray-800 shadow-sm border-gray-200 dark:border-gray-700' 
                                            : 'hover:bg-gray-200/50 dark:hover:bg-gray-900/50'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-1 gap-2">
                                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                            {note.isPinned && <Pin size={12} className="text-brand-primary fill-current shrink-0" />}
                                            {editingNoteId === note.id ? (
                                              <form onSubmit={handleSaveRename} className="flex-1">
                                                <input 
                                                  autoFocus
                                                  value={editingTitle}
                                                  onChange={e => setEditingTitle(e.target.value)}
                                                  onBlur={() => handleSaveRename()}
                                                  className="w-full bg-gray-100 dark:bg-gray-700 border-none outline-none px-2 py-0.5 rounded text-sm font-semibold text-gray-900 dark:text-white"
                                                  onClick={e => e.stopPropagation()}
                                                />
                                              </form>
                                            ) : (
                                              <h3 className={`font-semibold truncate text-sm ${activeNoteId === note.id ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                                                  {note.title || t('untitled')}
                                              </h3>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                              onClick={(e) => handleStartRename(e, note)}
                                              className="text-gray-400 hover:text-brand-primary p-1"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }}
                                                className="text-gray-400 hover:text-red-500 p-1"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate mb-2 h-4">
                                        {getPreviewText(note.content).substring(0, 50) || '...'}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter flex items-center gap-1">
                                            <Clock size={10} />
                                            {formatDate(note.updatedAt)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
        
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest shrink-0 bg-gray-50 dark:bg-black">
            <span>{notes.length} {t('totalEntries')}</span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;