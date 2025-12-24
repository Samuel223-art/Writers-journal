import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Mail, 
  Heart, 
  Share2, 
  ExternalLink, 
  Coffee,
  ShieldCheck,
  Zap,
  Star
} from 'lucide-react';

interface SupportViewProps {
  onBack: () => void;
  onShare: () => void;
  t: (key: string) => string;
}

const SupportView: React.FC<SupportViewProps> = ({ onBack, onShare, t }) => {
  const contactEmail = 'cashellsite@gmail.com';

  const handleEmailContact = () => {
    const subject = encodeURIComponent(`Feedback: ${t('appName')}`);
    const body = encodeURIComponent('Hi Developer,\n\nI am reaching out regarding the Writers Journal application...');
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="h-full w-full bg-white dark:bg-black flex flex-col overflow-hidden">
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 md:px-6 h-14 md:h-16 flex items-center gap-3 md:gap-4 shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><ChevronLeft size={22} className="md:w-6 md:h-6" /></button>
        <h1 className="text-lg md:text-xl font-serif font-bold text-gray-900 dark:text-white">{t('supportCommunity')}</h1>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Hero Section */}
          <div className="text-center mb-10 sm:mb-16">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-brand-50 dark:bg-brand-900/20 text-brand-primary rounded-2xl sm:rounded-[2rem] flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-sm">
              <Heart size={32} className="sm:w-[40px] sm:h-[40px] fill-current" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-2 sm:mb-4 tracking-tight leading-tight">{t('helpUsGrow')}</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-lg font-medium leading-relaxed max-w-sm sm:max-w-lg mx-auto">
              {t('laborOfLove')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-10 sm:mb-12">
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 hover:shadow-xl transition-all group">
              <div className="p-3 sm:p-4 bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl text-brand-primary w-fit mb-4 sm:mb-6 shadow-sm group-hover:scale-110 transition-transform"><Mail size={24} className="sm:w-8 sm:h-8" /></div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-2">{t('getInTouch')}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-medium mb-6 sm:mb-8 leading-relaxed">{t('contactDescription')}</p>
              <button onClick={handleEmailContact} className="w-full py-3.5 sm:py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95"><Mail size={16} />{t('contactGmail')}</button>
            </div>
            <div className="bg-brand-50 dark:bg-brand-900/10 border border-brand-100 dark:border-brand-900/20 rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 hover:shadow-xl transition-all group">
              <div className="p-3 sm:p-4 bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl text-brand-primary w-fit mb-4 sm:mb-6 shadow-sm group-hover:scale-110 transition-transform"><Share2 size={24} className="sm:w-8 sm:h-8" /></div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-2">{t('spreadWord')}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm font-medium mb-6 sm:mb-8 leading-relaxed">{t('spreadDescription')}</p>
              <button onClick={onShare} className="w-full py-3.5 sm:py-4 bg-brand-primary text-white rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-brand-700 transition-all active:scale-95 shadow-lg shadow-brand-500/10"><Share2 size={16} />{t('shareApp')}</button>
            </div>
          </div>

          <div className="space-y-3 sm:space-y-4 mb-12 sm:mb-16">
            <h3 className="text-[9px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('moreWaysSupport')}</h3>
            <div className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
              <div className="p-4 sm:p-5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3 sm:gap-4"><div className="p-2 sm:p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-lg sm:rounded-xl"><Star size={18} className="sm:w-5 sm:h-5" /></div><div><div className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">{t('rateApp')}</div><div className="text-[10px] sm:text-xs text-gray-500">{t('rateDescription')}</div></div></div><ExternalLink size={16} className="text-gray-300" />
              </div>
              <div className="p-4 sm:p-5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3 sm:gap-4"><div className="p-2 sm:p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-lg sm:rounded-xl"><Coffee size={18} className="sm:w-5 sm:h-5" /></div><div><div className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">{t('buyCoffee')}</div><div className="text-[10px] sm:text-xs text-gray-500">{t('coffeeDescription')}</div></div></div><ExternalLink size={16} className="text-gray-300" />
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-gray-50 dark:bg-gray-900/50 rounded-2xl sm:rounded-[2.5rem] border border-dashed border-gray-200 dark:border-gray-800 flex flex-col items-center text-center">
            <ShieldCheck size={24} className="sm:w-8 sm:h-8 text-gray-300 mb-3 sm:mb-4" /><p className="text-[10px] sm:text-sm font-bold text-gray-400 mb-1 sm:mb-2">{t('privacySecurityFirst')}</p>
            <p className="text-[10px] sm:text-xs text-gray-500 max-w-xs leading-relaxed">{t('privacyDescription')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportView;