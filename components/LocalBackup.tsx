import React, { useState, useRef, useMemo } from 'react';
import { Note, Todo, UserSettings } from '../types';
import { 
  HardDrive, 
  ChevronLeft, 
  Download, 
  Upload, 
  AlertTriangle, 
  CheckCircle2, 
  Database,
  Clock,
  Info
} from 'lucide-react';

interface LocalBackupProps {
  notes: Note[];
  todos: Todo[];
  settings: UserSettings;
  onRestore: (data: { notes: Note[]; todos: Todo[]; settings: UserSettings }) => void;
  onExport: () => void;
  onBack: () => void;
  t: (key: string) => string;
}

const LocalBackup: React.FC<LocalBackupProps> = ({ notes, todos, settings, onRestore, onExport, onBack, t }) => {
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    let totalBytes = 0;
    notes.forEach(note => totalBytes += (note.title.length + note.content.length));

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 KB';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return {
        notesCount: notes.length,
        todosCount: todos.length,
        totalSize: formatSize(totalBytes)
    };
  }, [notes, todos]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const data = JSON.parse(content);
        if (data.notes && Array.isArray(data.notes)) {
           setTimeout(() => {
             onRestore({ notes: data.notes, todos: data.todos || [], settings: data.settings || settings });
             setIsImporting(false);
             setImportStatus({ type: 'success', message: 'Journal restored successfully!' });
           }, 1000);
        } else { throw new Error('Invalid format'); }
      } catch (err) {
        setIsImporting(false);
        setImportStatus({ type: 'error', message: 'Failed to restore. Invalid backup file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="h-full w-full bg-white dark:bg-gray-950 flex flex-col overflow-hidden">
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 md:px-6 h-14 md:h-16 flex items-center gap-3 md:gap-4 shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
          <ChevronLeft size={22} className="md:w-6 md:h-6" />
        </button>
        <h1 className="text-lg md:text-xl font-serif font-bold text-gray-900 dark:text-white">{t('localBackup')}</h1>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
          <div className="mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight mb-2 leading-tight">{t('dataManagement')}</h2>
              <p className="text-gray-500 text-sm sm:text-lg font-medium">Download your journal or restore from a backup file.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-12">
              {[{ label: t('entries'), value: stats.notesCount, icon: Database }, { label: t('todoList'), value: stats.todosCount, icon: CheckCircle2 }, { label: 'Size', value: stats.totalSize, icon: Info }].map((s, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-gray-100 dark:border-gray-800">
                      <div className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5 sm:mb-1">{s.label}</div>
                      <div className="text-base sm:text-xl font-black text-gray-900 dark:text-white">{s.value}</div>
                  </div>
              ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
              <div className="bg-brand-50 dark:bg-brand-900/10 border border-brand-100 dark:border-brand-900/20 rounded-[1.8rem] sm:rounded-[2.5rem] p-6 sm:p-8 flex flex-col items-center text-center">
                  <div className="p-4 sm:p-5 bg-white dark:bg-gray-800 rounded-2xl text-brand-600 shadow-sm mb-4 sm:mb-6"><Download size={32} className="sm:w-10 sm:h-10" /></div>
                  <h3 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-white mb-2">{t('exportJournal')}</h3>
                  <button onClick={onExport} className="w-full py-3 sm:py-4 bg-brand-600 text-white rounded-xl sm:rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-xs hover:bg-brand-700 shadow-xl shadow-brand-500/10 active:scale-95 transition-all">Download</button>
              </div>
              <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[1.8rem] sm:rounded-[2.5rem] p-6 sm:p-8 flex flex-col items-center text-center">
                  <div className="p-4 sm:p-5 bg-gray-50 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 mb-4 sm:mb-6"><Upload size={32} className="sm:w-10 sm:h-10" /></div>
                  <h3 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-white mb-2">Restore Data</h3>
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".json" className="hidden" />
                  <button onClick={() => fileInputRef.current?.click()} disabled={isImporting} className="w-full py-3 sm:py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl sm:rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-xs hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2">{isImporting ? <Clock className="animate-spin" size={16} /> : <Upload size={16} />}{isImporting ? 'Restoring...' : 'Upload'}</button>
              </div>
          </div>
          {importStatus && (
              <div className={`mt-6 sm:mt-8 p-3 sm:p-4 rounded-xl sm:rounded-2xl border flex items-center gap-2 sm:gap-3 animate-in slide-in-from-bottom-2 ${importStatus.type === 'success' ? 'bg-green-50 border-green-100 text-green-700 dark:bg-green-900/10 dark:border-green-900/20 dark:text-green-400' : 'bg-red-50 border-red-100 text-red-700 dark:bg-red-900/10 dark:border-red-900/20 dark:text-red-400'}`}>{importStatus.type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}<span className="text-xs sm:text-sm font-bold">{importStatus.message}</span></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocalBackup;