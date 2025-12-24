import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  ChevronLeft, 
  Check, 
  ArrowRight,
  PenTool,
  Shield,
  Layout as SidebarIcon,
  Zap,
  Star,
  Feather,
  Lock
} from 'lucide-react';

interface TourOverlayProps {
  isOpen: boolean;
  onComplete: () => void;
  t: (key: string) => string;
}

const TypingText: React.FC<{ text: string; speed?: number; className?: string }> = ({ text, speed = 30, className }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const timer = setInterval(() => {
      setDisplayedText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return <p className={className}>{displayedText}<span className="inline-block w-1 h-4 sm:h-5 ml-1 bg-brand-primary animate-pulse" /></p>;
};

const TourOverlay: React.FC<TourOverlayProps> = ({ isOpen, onComplete, t }) => {
  const [step, setStep] = useState(0);

  if (!isOpen) return null;

  const tourSteps = [
    {
      icon: Sparkles,
      title: 'Digital Sanctuary',
      description: 'Step into a distraction-free environment crafted for deep thought.',
      mainColor: 'text-blue-500',
      bgColor: 'from-blue-500/20 to-purple-500/20'
    },
    {
      icon: Feather,
      title: 'Effortless Flow',
      description: 'Focus on your story while we handle the organization and auto-saving.',
      mainColor: 'text-amber-500',
      bgColor: 'from-amber-500/20 to-orange-500/20'
    },
    {
      icon: SidebarIcon,
      title: 'Organized Mind',
      description: 'Manage entries with a powerful sidebar. Categorize and pin with ease.',
      mainColor: 'text-emerald-500',
      bgColor: 'from-emerald-500/20 to-teal-500/20'
    },
    {
      icon: Lock,
      title: 'Private Data',
      description: 'Your notes stay on your device. Local-first means always available.',
      mainColor: 'text-rose-500',
      bgColor: 'from-rose-500/20 to-pink-500/20'
    }
  ];

  const currentStep = tourSteps[step];
  const StepIcon = currentStep.icon;
  const isLastStep = step === tourSteps.length - 1;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-white dark:bg-gray-950 animate-in fade-in duration-1000 overflow-hidden font-sans">
      <div className={`absolute -top-32 -left-32 sm:-top-48 sm:-left-48 w-64 h-64 sm:w-[40rem] sm:h-[40rem] bg-gradient-to-br ${currentStep.bgColor} rounded-full blur-[80px] sm:blur-[120px] transition-all duration-1000 animate-pulse`} />
      <div className={`absolute -bottom-32 -right-32 sm:-bottom-48 sm:-right-48 w-64 h-64 sm:w-[40rem] sm:h-[40rem] bg-gradient-to-tl ${currentStep.bgColor} rounded-full blur-[80px] sm:blur-[120px] transition-all duration-1000 animate-pulse`} />

      <nav className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-12 sm:py-8">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-900 dark:bg-white rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-lg">
            <Feather size={18} className="sm:w-[22px] sm:h-[22px] text-white dark:text-gray-900" />
          </div>
          <span className="font-serif font-black text-lg sm:text-2xl tracking-tighter dark:text-white">Journal</span>
        </div>
        
        <button 
          onClick={onComplete}
          className="text-[9px] sm:text-xs font-black uppercase tracking-[0.2em] text-gray-400 hover:text-brand-primary transition-all flex items-center gap-2 group"
        >
          Skip
          <X size={14} className="group-hover:rotate-90 transition-transform sm:w-4 sm:h-4" />
        </button>
      </nav>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 max-w-6xl mx-auto w-full">
        <div key={step} className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center w-full animate-in slide-in-from-bottom-8 fade-in duration-700 ease-out">
          <div className="flex items-center justify-center order-2 lg:order-1">
            <div className="relative w-full max-w-[240px] sm:max-w-md aspect-square flex items-center justify-center">
              <div className="absolute inset-0 bg-brand-primary/5 dark:bg-brand-primary/10 rounded-[2rem] sm:rounded-[4rem] rotate-6 scale-90" />
              <div className="absolute inset-0 bg-brand-primary/5 dark:bg-brand-primary/10 rounded-[2rem] sm:rounded-[4rem] -rotate-3 scale-95" />
              
              <div className="relative z-10 p-8 sm:p-16 bg-white/40 dark:bg-gray-900/40 backdrop-blur-2xl rounded-[2rem] sm:rounded-[4rem] border border-white/20 dark:border-gray-800/50 shadow-2xl animate-float flex items-center justify-center">
                <StepIcon 
                  size={80} 
                  className={`${currentStep.mainColor} sm:w-[140px] sm:h-[140px]`} 
                  strokeWidth={1.5}
                />
              </div>
            </div>
          </div>

          <div className="text-left order-1 lg:order-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary mb-4 sm:mb-8 ring-1 ring-brand-primary/20">
              <StepIcon size={12} className="sm:w-4 sm:h-4" />
              <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em]">{step + 1} / 4</span>
            </div>
            
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-black text-gray-900 dark:text-white mb-4 sm:mb-8 tracking-tighter leading-tight lg:max-w-md">
              {currentStep.title}
            </h2>
            
            <TypingText 
              text={currentStep.description} 
              className="text-base sm:text-xl md:text-2xl text-gray-500 dark:text-gray-400 font-medium leading-relaxed mb-8 sm:mb-12 max-w-sm sm:max-w-lg" 
            />
          </div>
        </div>
      </div>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-12 pb-8 sm:pb-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-10">
          <div className="flex items-center gap-2 sm:gap-3">
            {tourSteps.map((_, i) => (
              <button key={i} onClick={() => setStep(i)} className={`h-1.5 sm:h-2.5 transition-all duration-500 rounded-full ${i === step ? 'w-10 sm:w-16 bg-brand-primary' : 'w-1.5 sm:w-2.5 bg-gray-200 dark:bg-gray-800'}`} />
            ))}
          </div>

          <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} className="flex-1 sm:flex-none px-6 sm:px-8 py-3.5 sm:py-5 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl sm:rounded-[1.5rem] font-black uppercase tracking-widest text-[9px] sm:text-xs flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95 transition-all"><ChevronLeft size={16} />{t('back')}</button>
            )}
            
            <button onClick={isLastStep ? onComplete : () => setStep(step + 1)} className="flex-[2] sm:flex-none px-8 sm:px-12 py-3.5 sm:py-5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl sm:rounded-[1.5rem] font-black uppercase tracking-widest text-[9px] sm:text-xs flex items-center justify-center gap-2 sm:gap-3 shadow-lg active:scale-95 transition-all">
              {isLastStep ? <><Check size={18} /> Finish</> : <>Next <ArrowRight size={18} /></>}
            </button>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-10px) rotate(1deg); } }
        .animate-float { animation: float 5s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default TourOverlay;