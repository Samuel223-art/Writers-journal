
import React from 'react';
import { ChevronLeft, Check } from 'lucide-react';

interface LanguageViewProps {
  currentLanguage: string;
  onSelectLanguage: (lang: string) => void;
  onBack: () => void;
  t: (key: string) => string;
}

const LanguageView: React.FC<LanguageViewProps> = ({ currentLanguage, onSelectLanguage, onBack, t }) => {
  const languages = [
    { name: 'English', flag: '🇬🇧' },
    { name: 'Русский', flag: '🇷🇺' },
    { name: 'Bahasa Indonesia', flag: '🇮🇩' },
    { name: 'Tiếng Việt', flag: '🇻🇳' },
    { name: 'Português', flag: '🇵🇹' },
    { name: 'Francés', flag: '🇫🇷' },
    { name: 'Español', flag: '🇪🇸' },
    { name: 'Türkçe', flag: '🇹🇷' },
    { name: 'Deutsch', flag: '🇩🇪' },
  ];

  return (
    <div className="h-full w-full bg-white dark:bg-black flex flex-col overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-6 h-16 flex items-center justify-between shrink-0">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-500 dark:text-brand-primary hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-serif font-bold text-gray-900 dark:text-white flex-1 text-center mr-10">{t('language')}</h1>
      </header>

      <div className="flex-1 overflow-y-auto mt-2">
        <div className="max-w-2xl mx-auto w-full py-4">
          {languages.map((lang, index) => (
            <button
              key={lang.name}
              onClick={() => onSelectLanguage(lang.name)}
              className={`flex items-center justify-between px-6 py-5 w-full transition-colors active:bg-gray-100 dark:active:bg-gray-800/50 ${
                index !== languages.length - 1 ? 'border-b border-gray-100 dark:border-gray-800/30' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl grayscale-[0.2]">{lang.flag}</span>
                <span className={`text-lg font-bold ${currentLanguage === lang.name ? 'text-brand-primary' : 'text-gray-600 dark:text-gray-300'}`}>
                  {lang.name}
                </span>
              </div>
              {currentLanguage === lang.name && (
                <Check className="text-brand-primary" size={20} />
              )}
            </button>
          ))}
        </div>
        <div className="h-10" />
      </div>
    </div>
  );
};

export default LanguageView;
