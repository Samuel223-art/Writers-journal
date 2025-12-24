import React, { useState } from 'react';
import { Todo } from '../types';
import { 
  ChevronLeft, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Target,
  Trophy,
  Calendar,
  LayoutGrid,
  Inbox,
  Check,
  X as CloseIcon
} from 'lucide-react';

interface TodoListProps {
  todos: Todo[];
  onAddTodo: (text: string) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onUpdateTodo?: (id: string, text: string) => void;
  onBack: () => void;
  t: (key: string) => string;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onAddTodo, onToggleTodo, onDeleteTodo, onUpdateTodo, onBack, t }) => {
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    onAddTodo(inputValue);
    setInputValue('');
  };

  const handleStartEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const handleSaveEdit = () => {
    if (editingId && editingText.trim() && onUpdateTodo) {
      onUpdateTodo(editingId, editingText.trim());
    }
    setEditingId(null);
  };

  const completedCount = todos.filter(t => t.completed).length;
  const activeCount = todos.length - completedCount;
  const progress = todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

  const filteredTodos = todos.filter(to => {
    if (filter === 'active') return !to.completed;
    if (filter === 'completed') return to.completed;
    return true;
  });

  const getProgressMessage = () => {
    if (todos.length === 0) return "Ready to start?";
    if (progress === 100) return "All done! Great job.";
    if (progress >= 75) return "Almost there!";
    if (progress >= 50) return "Halfway through.";
    if (progress > 0) return "Making progress.";
    return "Let's get to work.";
  };

  return (
    <div className="h-full w-full bg-white dark:bg-gray-950 flex flex-col overflow-hidden">
      <div className="sticky top-0 z-30 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-4 md:px-6 h-14 md:h-16 flex items-center gap-3 md:gap-4 shrink-0">
        <button onClick={onBack} className="p-1.5 -ml-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><ChevronLeft size={22} className="md:w-6 md:h-6" /></button>
        <h1 className="text-lg md:text-xl font-serif font-bold text-gray-900 dark:text-white">{t('todoHub')}</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
          {/* Responsive Progress Card */}
          <div className="bg-brand-600 rounded-[1.8rem] sm:rounded-[2.5rem] p-5 sm:p-8 mb-8 sm:mb-10 text-white shadow-xl shadow-brand-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 sm:p-8 opacity-10 sm:opacity-20 transform translate-x-6 sm:translate-x-4 -translate-y-4">
                  <Trophy size={100} className="sm:w-[140px] sm:h-[140px]" />
              </div>
              <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-1.5 sm:mb-2 text-brand-100">
                      <Target size={14} className="sm:w-[18px] sm:h-[18px]" />
                      <span className="text-[9px] sm:text-sm font-black uppercase tracking-widest">{t('dailyGoal')}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 sm:mb-6 tracking-tight leading-tight">{getProgressMessage()}</h2>
                  <div className="space-y-2.5 sm:space-y-3">
                      <div className="flex justify-between text-xs font-bold mb-0.5 sm:mb-1">
                          <span className="text-brand-100 uppercase tracking-widest text-[9px] sm:text-[10px]">{t('completed')}</span>
                          <span className="font-mono text-[10px] sm:text-sm">{progress}%</span>
                      </div>
                      <div className="w-full h-3 sm:h-4 bg-brand-700/50 rounded-full overflow-hidden p-0.5 sm:p-1">
                          <div className="h-full bg-white transition-all duration-1000 ease-out rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                  </div>
                  <div className="flex gap-6 sm:gap-10 mt-6 sm:mt-10">
                      <div className="flex flex-col"><span className="text-xl sm:text-3xl font-black">{activeCount}</span><span className="text-[8px] sm:text-[10px] font-black text-brand-200 uppercase tracking-widest mt-0.5 sm:mt-1">{t('remaining')}</span></div>
                      <div className="w-[1px] bg-white/20 h-10 sm:h-12" /><div className="flex flex-col"><span className="text-xl sm:text-3xl font-black">{completedCount}</span><span className="text-[8px] sm:text-[10px] font-black text-brand-200 uppercase tracking-widest mt-0.5 sm:mt-1">{t('completed')}</span></div>
                  </div>
              </div>
          </div>

          <div className="mb-8 sm:mb-12">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">{t('newEntry')}</h3>
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <div className="relative flex-1 group">
                      <input 
                          type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder={t('whatNeedsDone')}
                          className="w-full h-11 sm:h-14 bg-gray-50 dark:bg-gray-900 border-2 border-transparent focus:border-brand-500/20 outline-none px-4 sm:px-6 rounded-xl sm:rounded-2xl text-sm sm:text-base text-gray-800 dark:text-gray-100 placeholder-gray-400 font-bold transition-all"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2"><Calendar size={16} className="text-gray-400" /></div>
                  </div>
                  <button type="submit" className="h-11 sm:h-14 px-6 sm:px-10 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl sm:rounded-2xl font-black uppercase tracking-widest text-[10px] sm:text-xs hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 shrink-0">
                      <Plus size={16} className="sm:w-5 sm:h-5" />{t('add')}
                  </button>
              </form>
          </div>

          <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h3 className="text-[10px] sm:text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 sm:gap-2"><LayoutGrid size={14} className="sm:w-4 sm:h-4" /> {t('todoList')}</h3>
              <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-lg">
                  {(['all', 'active', 'completed'] as const).map((f) => (
                      <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-md sm:rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white dark:bg-gray-800 text-brand-600 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'}`}>
                          {f === 'all' ? 'All' : f === 'active' ? 'Doing' : 'Done'}
                      </button>
                  ))}
              </div>
          </div>

          <div className="space-y-3 sm:space-y-4">
              {filteredTodos.length === 0 ? (
                  <div className="py-16 sm:py-24 flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 dark:bg-gray-900 rounded-2xl sm:rounded-3xl flex items-center justify-center mb-4 sm:mb-6 text-gray-300 dark:text-gray-700"><Inbox size={32} className="sm:w-[40px] sm:h-[40px]" /></div>
                      <h4 className="text-base sm:text-lg font-bold text-gray-500 dark:text-gray-400">{filter === 'completed' ? "Nothing done yet" : filter === 'active' ? "You're all caught up!" : "No tasks here"}</h4>
                  </div>
              ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
                      {filteredTodos.map(todo => (
                          <div key={todo.id} className={`group flex items-center gap-3 sm:gap-5 p-4 sm:p-5 rounded-2xl sm:rounded-[1.5rem] border transition-all duration-300 ${todo.completed ? 'bg-gray-50/50 dark:bg-gray-900/10 border-gray-100 dark:border-gray-800 opacity-60' : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-brand-500/20 shadow-sm'}`}>
                              <button onClick={() => onToggleTodo(todo.id)} className={`shrink-0 transition-all duration-300 transform active:scale-90 ${todo.completed ? 'text-brand-600 scale-105' : 'text-gray-200 dark:text-gray-700 hover:text-brand-500'}`}>
                                  {todo.completed ? <CheckCircle2 size={24} className="sm:w-7 sm:h-7" /> : <Circle size={24} className="sm:w-7 sm:h-7" />}
                              </button>
                              
                              {editingId === todo.id ? (
                                <div className="flex-1 flex gap-1.5 sm:gap-2">
                                  <input 
                                    autoFocus
                                    type="text" value={editingText} onChange={(e) => setEditingText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveEdit(); if (e.key === 'Escape') setEditingId(null); }}
                                    className="flex-1 bg-gray-50 dark:bg-gray-800 border-none outline-none px-2.5 py-1 rounded-lg font-bold text-sm sm:text-lg text-gray-800 dark:text-white"
                                  />
                                  <button onClick={handleSaveEdit} className="p-1.5 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg"><Check size={18} /></button>
                                  <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"><CloseIcon size={18} /></button>
                                </div>
                              ) : (
                                <span onClick={() => handleStartEdit(todo)} className={`flex-1 font-bold text-sm sm:text-lg cursor-text transition-all duration-300 ${todo.completed ? 'text-gray-400 line-through font-medium' : 'text-gray-800 dark:text-gray-100'}`}>
                                    {todo.text}
                                </span>
                              )}

                              <button onClick={() => onDeleteTodo(todo.id)} className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all"><Trash2 size={18} className="sm:w-5 sm:h-5" /></button>
                          </div>
                      ))}
                  </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoList;