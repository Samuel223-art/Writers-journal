export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  isFavorite: boolean;
  isPinned: boolean;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColor = 'blue' | 'purple' | 'rose' | 'amber' | 'emerald' | 'indigo';
export type FontFamily = 'sans' | 'serif' | 'mono';

export interface UserSettings {
  theme: ThemeMode;
  accentColor: AccentColor;
  fontFamily: FontFamily;
  fontSize: 'small' | 'medium' | 'large';
  showWordCount: boolean;
  enableSpellcheck: boolean;
  language: string;
}

export type SortOrder = 'updated-desc' | 'updated-asc' | 'created-desc' | 'created-asc' | 'title-asc' | 'title-desc';

export type AppView = 'dashboard' | 'localBackup' | 'todos' | 'settings' | 'calendar' | 'support' | 'language';