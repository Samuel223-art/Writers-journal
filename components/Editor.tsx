import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Note, UserSettings } from '../types';
import { 
  Maximize2, 
  Save,
  MoreVertical,
  Bold,
  Italic,
  Underline,
  Image as ImageIcon,
  Camera,
  Eye,
  EyeOff,
  Volume2,
  Trash2,
  Minimize,
  ChevronLeft,
  Copy,
  Undo,
  Redo,
  Link as LinkIcon,
  Check,
  X,
  Pin,
  FileText
} from 'lucide-react';

interface EditorProps {
  note: Note;
  onUpdate: (updatedNote: Note) => void;
  onDelete: (id: string) => void;
  onToggleSidebar: () => void;
  onClose: () => void;
  showOutlineToggle?: boolean;
  onToggleOutline?: () => void;
  isOutlineOpen?: boolean;
  settings: UserSettings;
  t: (key: string) => string;
}

const Editor: React.FC<EditorProps> = ({ 
  note, 
  onUpdate, 
  onDelete, 
  onToggleSidebar, 
  onClose,
  showOutlineToggle,
  onToggleOutline,
  isOutlineOpen,
  settings,
  t
}) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [isPreview, setIsPreview] = useState(false);
  const [isPinned, setIsPinned] = useState(note.isPinned);
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLinkInputOpen, setIsLinkInputOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [isReading, setIsReading] = useState(false);

  const [selectedImg, setSelectedImg] = useState<HTMLImageElement | null>(null);
  const [overlayStyle, setOverlayStyle] = useState<React.CSSProperties | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);

  const hasUnsavedChanges = title !== note.title || content !== note.content || isPinned !== note.isPinned;

  const stats = useMemo(() => {
    const text = content.replace(/<[^>]*>/g, ' ').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    return { words, chars };
  }, [content]);

  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setIsPinned(note.isPinned);
    setIsMenuOpen(false); 
    setIsLinkInputOpen(false);
    window.speechSynthesis.cancel();
    setIsReading(false);
    setSelectedImg(null); 
    
    if (editorRef.current) {
        editorRef.current.innerHTML = note.content; 
    }
  }, [note.id]);

  useEffect(() => {
    if (!isPreview && editorRef.current) {
        editorRef.current.innerHTML = content;
    }
  }, [isPreview, content]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateOverlayPosition = useCallback(() => {
    if (selectedImg) {
      const rect = selectedImg.getBoundingClientRect();
      setOverlayStyle({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        position: 'fixed',
        zIndex: 10, 
        pointerEvents: 'none'
      });
    } else {
        setOverlayStyle(null);
    }
  }, [selectedImg]);

  useEffect(() => {
    if (selectedImg) {
        updateOverlayPosition();
        window.addEventListener('resize', updateOverlayPosition);
        const resizeObserver = new ResizeObserver(() => {
            updateOverlayPosition();
        });
        resizeObserver.observe(selectedImg);

        return () => {
            window.removeEventListener('resize', updateOverlayPosition);
            resizeObserver.disconnect();
        };
    } else {
        setOverlayStyle(null);
    }
  }, [selectedImg, updateOverlayPosition]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (hasUnsavedChanges) {
        onUpdate({
          ...note,
          title,
          content,
          isPinned,
          updatedAt: Date.now()
        });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [title, content, isPinned, hasUnsavedChanges, note, onUpdate]);

  const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
    setContent(e.currentTarget.innerHTML);
  };

  const handleGeneralClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest('a');
    if (anchor && anchor.getAttribute('href')) {
        const href = anchor.getAttribute('href');
        if (href) {
            window.open(href, '_blank', 'noopener,noreferrer');
            return;
        }
    }

    if (!isPreview) {
        if (target.tagName === 'IMG') {
            const img = target as HTMLImageElement;
            setSelectedImg(img);
            editorRef.current?.focus(); 
        } else {
            if (selectedImg) {
                setSelectedImg(null);
            }
        }
    }
  };

  const handleEditorDoubleClick = (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
          const img = target as HTMLImageElement;
          img.classList.toggle('img-shrunk');
          if (editorRef.current) {
              setContent(editorRef.current.innerHTML);
          }
          setTimeout(updateOverlayPosition, 0);
      }
  };

  const handleDeleteImage = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (selectedImg) {
        selectedImg.remove();
        if (editorRef.current) {
            const newContent = editorRef.current.innerHTML;
            setContent(newContent);
            onUpdate({ ...note, title, content: newContent, isPinned, updatedAt: Date.now() });
        }
        setSelectedImg(null);
    }
  };

  const execCommand = (command: string, value: string | undefined = undefined) => {
    if (selectionRef.current) { restoreSelection(); }
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) { setContent(editorRef.current.innerHTML); }
  };

  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editorRef.current?.contains(range.commonAncestorContainer)) {
         selectionRef.current = range.cloneRange();
      }
    }
  };

  const restoreSelection = () => {
    const selection = window.getSelection();
    if (selection && selectionRef.current) {
      selection.removeAllRanges();
      selection.addRange(selectionRef.current);
    }
  };

  // Fixed RefObject type for triggerImageUpload
  const triggerImageUpload = (inputRef: React.RefObject<HTMLInputElement | null>) => {
    saveSelection();
    inputRef.current?.click();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (selectionRef.current) { restoreSelection(); }
      editorRef.current?.focus();
      document.execCommand('insertImage', false, base64);
      if (editorRef.current) { setContent(editorRef.current.innerHTML); }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReadAloud = () => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
    } else {
      const textToRead = `${title}. ${editorRef.current?.innerText || ''}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.onend = () => setIsReading(false);
      utterance.onerror = () => setIsReading(false);
      window.speechSynthesis.speak(utterance);
      setIsReading(true);
    }
    setIsMenuOpen(false);
  };

  const handleCopyToClipboard = async () => {
    const plainText = editorRef.current?.innerText || '';
    const fullText = `${title}\n\n${plainText}`;
    try { await navigator.clipboard.writeText(fullText); } catch (err) {}
    setIsMenuOpen(false);
  };

  const applyLink = () => {
    if (linkUrl) {
      const formattedUrl = linkUrl.startsWith('http') ? linkUrl : `https://${linkUrl}`;
      restoreSelection();
      document.execCommand('createLink', false, formattedUrl);
      if (editorRef.current) { setContent(editorRef.current.innerHTML); }
    }
    setIsLinkInputOpen(false);
    setLinkUrl('');
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-black relative">
      <div className="h-16 md:h-20 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-3 md:px-6 bg-white/80 dark:bg-black/80 backdrop-blur-md sticky top-0 shrink-0 z-20">
        <div className="flex items-center gap-1 md:gap-2 overflow-hidden">
           <button onClick={onClose} className="p-1.5 md:p-2 -ml-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"><ChevronLeft size={20} className="md:w-6 md:h-6" /></button>
           <h1 className="text-sm md:text-lg font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[120px] sm:max-w-md select-none">{title || t('untitled')}</h1>
        </div>
        <div className="flex items-center gap-1 md:gap-2 relative">
            <button onClick={() => setIsPinned(!isPinned)} className={`p-1.5 md:p-2.5 rounded-lg transition-colors ${isPinned ? 'text-brand-primary bg-brand-primary/10' : 'text-gray-500 hover:text-brand-primary hover:bg-gray-100 dark:hover:bg-gray-900'}`}><Pin size={18} className={isPinned ? 'fill-current md:w-5 md:h-5' : 'md:w-5 md:h-5'} /></button>
            {selectedImg && !isPreview && (<button onClick={handleDeleteImage} className="p-1.5 md:p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"><Trash2 size={18} className="md:w-5 md:h-5" /></button>)}
            <button onClick={() => onUpdate({ ...note, title, content, isPinned, updatedAt: Date.now() })} className={`p-1.5 md:p-2.5 rounded-lg transition-all ${hasUnsavedChanges ? 'text-brand-primary bg-brand-primary/10' : 'text-gray-400 opacity-50'}`}><Save size={18} className="md:w-5 md:h-5" /></button>
            <button onClick={() => setIsPreview(!isPreview)} className="p-1.5 md:p-2.5 text-gray-500 hover:text-brand-primary hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors">{isPreview ? <EyeOff size={18} className="md:w-5 md:h-5" /> : <Eye size={18} className="md:w-5 md:h-5" />}</button>
            <div className="relative" ref={menuRef}>
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1.5 md:p-2.5 text-gray-500 hover:text-brand-primary hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg transition-colors"><MoreVertical size={18} className="md:w-5 md:h-5" /></button>
                {isMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-64 md:w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                        <button onClick={handleCopyToClipboard} className="w-full text-left px-4 py-3 md:px-5 md:py-3.5 flex items-center gap-3 md:gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"><Copy size={18} /><span className="text-sm md:text-base font-medium">Copy content</span></button>
                        <button onClick={handleReadAloud} className="w-full text-left px-4 py-3 md:px-5 md:py-3.5 flex items-center gap-3 md:gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"><Volume2 size={18} /><span className="text-sm md:text-base font-medium">{isReading ? 'Stop Reading' : 'Read Aloud'}</span></button>
                        <div className="my-1 border-t border-gray-100 dark:border-gray-700"></div>
                        <button onClick={() => { setIsMenuOpen(false); onDelete(note.id); }} className="w-full text-left px-4 py-3 md:px-5 md:py-3.5 flex items-center gap-3 md:gap-4 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 font-bold"><Trash2 size={18} /><span>{t('delete')}</span></button>
                    </div>
                )}
            </div>
        </div>
      </div>

      <div id="editor-content" className="flex-1 overflow-hidden relative flex flex-col max-w-4xl mx-auto w-full">
        <div className="px-4 md:px-8 pt-4 md:pt-8 pb-2 shrink-0 flex flex-col gap-1 md:gap-2">
            {isPreview ? (
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight">{title || t('untitled')}</h1>
            ) : (
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="..." className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white bg-transparent outline-none w-full placeholder-gray-300 dark:placeholder-gray-700" />
            )}
            {settings.showWordCount && (
              <div className="flex items-center gap-2 md:gap-3 text-[9px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="flex items-center gap-1 md:gap-1.5">
                  <FileText size={10} className="md:w-3 md:h-3 text-gray-300 dark:text-gray-600" />
                  <span>{stats.words} {t('words')}</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-gray-200 dark:bg-gray-800" />
                <span>{stats.chars} {t('chars')}</span>
              </div>
            )}
        </div>

        <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-10 custom-scrollbar touch-auto" ref={scrollContainerRef} onScroll={updateOverlayPosition}>
            {isPreview ? (
                <div className="w-full h-full text-base md:text-lg leading-relaxed text-gray-700 dark:text-gray-300 min-h-[50vh] mt-2 md:mt-4" dangerouslySetInnerHTML={{ __html: content }} style={{ whiteSpace: 'pre-wrap' }} onClick={handleGeneralClick} />
            ) : (
                <div ref={editorRef} contentEditable spellCheck={settings.enableSpellcheck} onInput={handleContentChange} onBlur={saveSelection} onClick={handleGeneralClick} onDoubleClick={handleEditorDoubleClick} className="w-full h-full outline-none text-base md:text-lg leading-relaxed text-gray-700 dark:text-gray-300 min-h-[50vh] mt-2 md:mt-4" style={{ whiteSpace: 'pre-wrap' }} />
            )}
        </div>
      </div>

      {selectedImg && overlayStyle && !isPreview && (
        <div style={overlayStyle} className="ring-2 ring-brand-primary rounded-lg bg-brand-primary/10 animate-in fade-in duration-200" />
      )}

      {isLinkInputOpen && !isPreview && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50 animate-in slide-in-from-bottom-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 p-1.5 md:p-2 flex items-center gap-2">
                <input ref={linkInputRef} type="text" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') applyLink(); }} placeholder="URL..." className="flex-1 bg-gray-50 dark:bg-gray-900 border-none outline-none px-3 py-2 md:px-4 md:py-2.5 rounded-xl text-xs md:text-sm" />
                <button onClick={applyLink} className="p-2 md:p-2.5 bg-brand-primary text-white rounded-xl"><Check size={16} className="md:w-5 md:h-5" /></button>
            </div>
        </div>
      )}

      {!isPreview && (
          <div className="h-14 md:h-16 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-black flex items-center justify-between px-3 md:px-6 z-20 shrink-0 shadow-lg">
            <div className="flex items-center gap-1 md:gap-3 overflow-x-auto no-scrollbar py-2">
                <button onMouseDown={(e) => { e.preventDefault(); execCommand('undo'); }} className="p-1.5 md:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg"><Undo size={18} className="md:w-5 md:h-5" /></button>
                <button onMouseDown={(e) => { e.preventDefault(); execCommand('redo'); }} className="p-1.5 md:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg"><Redo size={18} className="md:w-5 md:h-5" /></button>
                <div className="h-5 w-[1px] bg-gray-200 dark:bg-gray-700 mx-0.5 shrink-0" />
                <button onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }} className="p-1.5 md:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg"><Bold size={18} className="md:w-5 md:h-5" /></button>
                <button onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }} className="p-1.5 md:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg"><Italic size={18} className="md:w-5 md:h-5" /></button>
                <button onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }} className="p-1.5 md:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg"><Underline size={18} className="md:w-5 md:h-5" /></button>
                <button onClick={() => setIsLinkInputOpen(true)} className="p-1.5 md:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg"><LinkIcon size={18} className="md:w-5 md:h-5" /></button>
            </div>
            <div className="flex items-center gap-1 md:gap-2 ml-2">
                 <button onClick={() => triggerImageUpload(fileInputRef)} className="p-1.5 md:p-2 text-brand-primary hover:bg-brand-primary/10 rounded-lg"><ImageIcon size={18} className="md:w-5 md:h-5" /></button>
                 <button onClick={() => triggerImageUpload(cameraInputRef)} className="p-1.5 md:p-2 text-brand-primary hover:bg-brand-primary/10 rounded-lg"><Camera size={18} className="md:w-5 md:h-5" /></button>
                 <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
                 <input type="file" ref={cameraInputRef} hidden accept="image/*" capture="environment" onChange={handleImageUpload} />
            </div>
          </div>
      )}
    </div>
  );
};

export default Editor;