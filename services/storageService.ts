
import { Note, Todo, UserSettings } from '../types';

const STORAGE_KEY = 'writers_journal_notes';
const TODO_STORAGE_KEY = 'writers_journal_todos';
const SETTINGS_STORAGE_KEY = 'writers_journal_settings';

export const loadNotes = (): Note[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load notes", error);
    return [];
  }
};

export const saveNotes = (notes: Note[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error("Failed to save notes", error);
  }
};

export const loadTodos = (): Todo[] => {
  try {
    const data = localStorage.getItem(TODO_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load todos", error);
    return [];
  }
};

export const saveTodos = (todos: Todo[]): void => {
  try {
    localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error("Failed to save todos", error);
  }
};

export const loadSettings = (): UserSettings => {
  const defaultSettings: UserSettings = {
    theme: 'system',
    accentColor: 'blue',
    fontFamily: 'sans',
    fontSize: 'medium',
    showWordCount: true,
    enableSpellcheck: true,
    language: 'English'
  };
  try {
    const data = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
  } catch (error) {
    return defaultSettings;
  }
};

export const saveSettings = (settings: UserSettings): void => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings", error);
  }
};

export const createNewNote = (): Note => {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title: '',
    content: '',
    tags: [],
    createdAt: now,
    updatedAt: now,
    isFavorite: false,
    isPinned: false,
  };
};
