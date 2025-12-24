
import React, { useState } from 'react';
import { UserSettings, ThemeMode, AccentColor, FontFamily } from '../types';
import { 
  ChevronLeft, 
  Check,
  ChevronRight,
  AlertCircle,
  Info
} from 'lucide-react';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
  onBack: () => void;
  onResetApp: () => void;
  onExportData: () => void;
  t: (key: string) => string;
}

type SettingsSection = 'main' | 'appearance' | 'editor' | 'data';

const SettingsView: React.FC<SettingsViewProps> = ({ 
  settings, 
  onUpdateSettings, 
  onBack, 
  onResetApp,
  onExportData,
  t
}) => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('main');

  const themes: { id: ThemeMode; label: string }[] = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'system', label: 'System' },
  ];

  const accents: { id: AccentColor; bg: string }[] = [
    { id: 'blue', bg: 'bg-blue-500' },
    { id: 'purple', bg: 'bg-purple-500' },
    { id: 'rose', bg: 'bg-rose-500' },
    { id: 'amber', bg: 'bg-amber-500' },
    { id: 'emerald', bg: 'bg-emerald-500' },
    { id: 'indigo', bg: 'bg-indigo-500' },
  ];

  const toggleSetting = (key: keyof UserSettings) => {
    const val = settings[key];
    if (typeof val === 'boolean') {
      onUpdateSettings({
        ...settings,
        [key]: !val
      });
    }
  };

  const renderHeader = () => {
    const title = activeSection === 'main' ? t('settings') : 
                 activeSection === 'appearance' ? t('appearance') :
                 activeSection === 'editor' ? 'Editor' : t('dataManagement');

    return (
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 h-14 flex items-center gap-3 shrink-0">
        <button 
          onClick={() => activeSection === 'main' ? onBack() : setActiveSection('main')}
          className="p-1 text-gray-500 hover:text-brand-primary transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h1>
      </header>
    );
  };

  const renderMainMenu = () => (
    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">General</div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800 px-4">
        <button onClick={() => setActiveSection('appearance')} className="w-full flex items-center justify-between py-4 group">
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900 dark:text-white">{t('appearance')}</div>
            <div className="text-xs text-gray-500">Theme and colors</div>
          </div>
          <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 transition-all" />
        </button>
        <button onClick={() => setActiveSection('editor')} className="w-full flex items-center justify-between py-4 group">
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900 dark:text-white">Editor</div>
            <div className="text-xs text-gray-500">Writing preferences</div>
          </div>
          <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 transition-all" />
        </button>
      </div>

      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-6">System</div>
      <div className="divide-y divide-gray-100 dark:divide-gray-800 px-4">
        <button onClick={() => setActiveSection('data')} className="w-full flex items-center justify-between py-4 group">
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900 dark:text-white">{t('dataManagement')}</div>
            <div className="text-xs text-gray-500">Backup and reset</div>
          </div>
          <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 transition-all" />
        </button>
      </div>
    </div>
  );

  const renderAppearance = () => (
    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">Theme</div>
      <div className="px-4 divide-y divide-gray-100 dark:divide-gray-800">
        {themes.map(th => (
          <button 
            key={th.id} 
            onClick={() => onUpdateSettings({ ...settings, theme: th.id })} 
            className="w-full flex items-center justify-between py-4"
          >
            <span className={`text-sm font-semibold ${settings.theme === th.id ? 'text-brand-primary' : 'text-gray-700 dark:text-gray-300'}`}>{th.label}</span>
            {settings.theme === th.id && <Check size={18} className="text-brand-primary" />}
          </button>
        ))}
      </div>

      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-6">Accent Color</div>
      <div className="px-4 py-4 grid grid-cols-6 gap-2">
        {accents.map(a => (
          <button 
            key={a.id} 
            onClick={() => onUpdateSettings({ ...settings, accentColor: a.id })} 
            className={`aspect-square rounded-full ${a.bg} flex items-center justify-center text-white transition-all transform hover:scale-110 ${settings.accentColor === a.id ? 'ring-2 ring-offset-2 ring-gray-200 dark:ring-gray-800 dark:ring-offset-black scale-105' : ''}`}
          >
            {settings.accentColor === a.id && <Check size={14} />}
          </button>
        ))}
      </div>

      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-6">Typography</div>
      <div className="px-4 divide-y divide-gray-100 dark:divide-gray-800">
        <button onClick={() => onUpdateSettings({ ...settings, fontFamily: 'sans' })} className="w-full flex items-center justify-between py-4">
          <span className={`text-sm font-sans font-semibold ${settings.fontFamily === 'sans' ? 'text-brand-primary' : ''}`}>Inter (Sans)</span>
          {settings.fontFamily === 'sans' && <Check size={18} className="text-brand-primary" />}
        </button>
        <button onClick={() => onUpdateSettings({ ...settings, fontFamily: 'serif' })} className="w-full flex items-center justify-between py-4">
          <span className={`text-sm font-serif font-semibold ${settings.fontFamily === 'serif' ? 'text-brand-primary' : ''}`}>Merriweather (Serif)</span>
          {settings.fontFamily === 'serif' && <Check size={18} className="text-brand-primary" />}
        </button>
        <button onClick={() => onUpdateSettings({ ...settings, fontFamily: 'mono' })} className="w-full flex items-center justify-between py-4">
          <span className={`text-sm font-mono font-semibold ${settings.fontFamily === 'mono' ? 'text-brand-primary' : ''}`}>JetBrains Mono</span>
          {settings.fontFamily === 'mono' && <Check size={18} className="text-brand-primary" />}
        </button>
      </div>
    </div>
  );

  const renderEditorSection = () => (
    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">Tools</div>
      <div className="px-4 divide-y divide-gray-100 dark:divide-gray-800">
        <div className="py-4 flex items-center justify-between">
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900 dark:text-white">Word Count</div>
            <div className="text-xs text-gray-500">Show statistics in toolbar</div>
          </div>
          <button 
            onClick={() => toggleSetting('showWordCount')} 
            className={`w-10 h-5 rounded-full transition-all relative ${settings.showWordCount ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${settings.showWordCount ? 'left-5.5' : 'left-0.5'}`} />
          </button>
        </div>
        <div className="py-4 flex items-center justify-between">
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900 dark:text-white">Spellcheck</div>
            <div className="text-xs text-gray-500">Browser-native highlighting</div>
          </div>
          <button 
            onClick={() => toggleSetting('enableSpellcheck')} 
            className={`w-10 h-5 rounded-full transition-all relative ${settings.enableSpellcheck ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${settings.enableSpellcheck ? 'left-5.5' : 'left-0.5'}`} />
          </button>
        </div>
      </div>
    </div>
  );

  const renderDataSection = () => (
    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="px-4 py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mt-4">Maintenance</div>
      <div className="px-4 divide-y divide-gray-100 dark:divide-gray-800">
        <button onClick={onExportData} className="w-full py-4 flex items-center justify-between group">
          <div className="text-left">
            <div className="text-sm font-semibold text-gray-900 dark:text-white">Export Journal</div>
            <div className="text-xs text-gray-500">Download as JSON</div>
          </div>
          <ChevronRight size={18} className="text-gray-300" />
        </button>
        <button onClick={onResetApp} className="w-full py-4 flex items-center justify-between group">
          <div className="text-left">
            <div className="text-sm font-semibold text-red-500">Reset Application</div>
            <div className="text-xs text-red-400/70">Wipe all local data</div>
          </div>
          <AlertCircle size={18} className="text-red-300" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full w-full bg-white dark:bg-black flex flex-col overflow-hidden">
      {renderHeader()}
      <div className="flex-1 overflow-y-auto pb-10">
        {activeSection === 'main' && renderMainMenu()}
        {activeSection === 'appearance' && renderAppearance()}
        {activeSection === 'editor' && renderEditorSection()}
        {activeSection === 'data' && renderDataSection()}
      </div>
    </div>
  );
};

export default SettingsView;
