
import React, { useEffect, useState } from 'react';
import { Sparkles, Feather } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
  t: (key: string) => string;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish, t }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Progress bar simulation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    // Initial timeout to start fade out
    const timeout = setTimeout(() => {
      setIsVisible(false);
      // Wait for fade animation before calling onFinish
      setTimeout(onFinish, 600);
    }, 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onFinish]);

  if (!isVisible && progress >= 100) return null;

  return (
    <div 
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center bg-white dark:bg-black transition-opacity duration-700 ease-in-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="relative flex flex-col items-center">
        {/* Animated Logo Container */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-brand-primary/20 blur-3xl rounded-full scale-150 animate-pulse" />
          <div className="relative w-24 h-24 bg-gray-900 dark:bg-white rounded-[2.5rem] flex items-center justify-center shadow-2xl animate-in zoom-in-50 duration-700">
            <Feather size={48} className="text-white dark:text-gray-900 animate-bounce-slow" />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-brand-primary rounded-xl flex items-center justify-center text-white shadow-lg animate-in slide-in-from-bottom-2 delay-300">
              <Sparkles size={16} fill="currentColor" />
            </div>
          </div>
        </div>

        {/* Branding Typography */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-serif font-black text-gray-900 dark:text-white tracking-tighter animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
            Writers Journal
          </h1>
          <p className="text-xs font-black uppercase tracking-[0.4em] text-gray-400 dark:text-gray-500 animate-in fade-in duration-1000 delay-500">
            Your Digital Sanctuary
          </p>
        </div>

        {/* Elegant Progress Indicator */}
        <div className="mt-16 w-48 h-1 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-brand-primary transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 text-center">
        <p className="text-[10px] font-bold text-gray-300 dark:text-gray-700 uppercase tracking-widest">
          Version 2.5 • Local-First Experience
        </p>
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
