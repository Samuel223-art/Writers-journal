
import React, { useState, useMemo } from 'react';
import { Note } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  FileText,
  ChevronRight as ArrowRightIcon
} from 'lucide-react';

interface CalendarViewProps {
  notes: Note[];
  onSelectNote: (id: string) => void;
  onBack: () => void;
  t: (key: string) => string;
}

const CalendarView: React.FC<CalendarViewProps> = ({ notes, onSelectNote, onBack, t }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Group notes by date (YYYY-MM-DD)
  const noteDateMap = useMemo(() => {
    const map: Record<string, Note[]> = {};
    notes.forEach(note => {
      const d = new Date(note.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(note);
    });
    return map;
  }, [notes]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const days = daysInMonth(year, currentDate.getMonth());
  const firstDay = firstDayOfMonth(year, currentDate.getMonth());

  const selectedKey = `${selectedDate.getFullYear()}-${selectedDate.getMonth() + 1}-${selectedDate.getDate()}`;
  const notesOnSelectedDay = noteDateMap[selectedKey] || [];

  const renderCalendarDays = () => {
    const calendarDays = [];
    
    // Empty cells for the start of the month
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(<div key={`empty-${i}`} className="h-12 w-full" />);
    }

    // Days of the month
    for (let day = 1; day <= days; day++) {
      const dateKey = `${year}-${currentDate.getMonth() + 1}-${day}`;
      const hasNotes = noteDateMap[dateKey]?.length > 0;
      const isSelected = selectedDate.getDate() === day && 
                         selectedDate.getMonth() === currentDate.getMonth() && 
                         selectedDate.getFullYear() === currentDate.getFullYear();
      const isToday = new Date().getDate() === day && 
                      new Date().getMonth() === currentDate.getMonth() && 
                      new Date().getFullYear() === currentDate.getFullYear();

      calendarDays.push(
        <button
          key={day}
          onClick={() => setSelectedDate(new Date(year, currentDate.getMonth(), day))}
          className={`relative h-12 w-full flex items-center justify-center rounded-xl transition-all font-medium text-sm
            ${isSelected 
              ? 'bg-brand-primary text-white shadow-lg scale-110 z-10' 
              : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}
            ${isToday && !isSelected ? 'text-brand-primary ring-1 ring-brand-primary' : ''}
          `}
        >
          {day}
          {hasNotes && !isSelected && (
            <div className={`absolute bottom-1.5 w-1 h-1 rounded-full ${isToday ? 'bg-brand-primary' : 'bg-brand-primary'}`} />
          )}
        </button>
      );
    }

    return calendarDays;
  };

  const formatDateLong = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const getPreviewText = (htmlContent: string) => {
    return htmlContent.replace(/<[^>]*>/g, ' ').trim().substring(0, 100);
  };

  return (
    <div className="h-full w-full bg-white dark:bg-black overflow-y-auto animate-in fade-in slide-in-from-right-4 duration-500">
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-6 h-16 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-serif font-bold text-gray-900 dark:text-white">Chronology</h1>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Calendar Card */}
          <div className="bg-gray-50 dark:bg-gray-900/40 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex flex-col">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-none">{monthName}</h2>
                <span className="text-sm font-bold text-brand-primary mt-1">{year}</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={prevMonth} className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-all">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={nextMonth} className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-all">
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                <div key={d} className="h-8 flex items-center justify-center text-[10px] font-black text-gray-400 uppercase tracking-widest">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {renderCalendarDays()}
            </div>
          </div>

          {/* Note List Section */}
          <div className="flex flex-col h-full min-h-[400px]">
            <div className="mb-6">
              <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-1">
                <CalendarIcon size={14} /> Selected Date
              </h3>
              <p className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                {formatDateLong(selectedDate)}
              </p>
            </div>

            <div className="flex-1 space-y-4">
              {notesOnSelectedDay.length > 0 ? (
                notesOnSelectedDay.map(note => (
                  <div 
                    key={note.id}
                    onClick={() => onSelectNote(note.id)}
                    className="group bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 cursor-pointer hover:shadow-xl hover:border-brand-primary/30 transition-all flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-900/20 text-brand-primary flex items-center justify-center shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                      <FileText size={22} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 dark:text-white truncate group-hover:text-brand-primary transition-colors">
                        {note.title || 'Untitled Entry'}
                      </h4>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {getPreviewText(note.content) || 'Empty content...'}
                      </p>
                    </div>
                    <ArrowRightIcon size={18} className="text-gray-300 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-gray-50/50 dark:bg-gray-900/20 rounded-[2.5rem] border border-dashed border-gray-200 dark:border-gray-800">
                  <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-300 shadow-sm">
                    <Clock size={32} />
                  </div>
                  <h4 className="font-bold text-gray-600 dark:text-gray-400">No entries for this day</h4>
                  <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Your creative history for this specific date is waiting to be written.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CalendarView;