import { create } from 'zustand';

export type ViewMode = 'grid' | 'list';

export interface BookItem {
  id: string;
  title: string;
  author: string | null;
  description: string | null;
  cover_url: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  word_count: number;
  chapter_count: number;
  is_public: boolean;
  language: string;
  category: { name: string; slug: string } | null;
}

export interface UserBookItem {
  id: string;
  book_id: string;
  current_chapter: number;
  current_position: number;
  is_completed: boolean;
  last_read_at: string | null;
  book: BookItem;
}

export type FileType = 'txt' | 'epub' | 'pdf';
export type ProcessingStatus = 'processing' | 'ready' | 'error';

export interface UploadedBook {
  id: string;
  title: string;
  author: string | null;
  cover_url: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  word_count: number;
  chapter_count: number;
  file_type: FileType | null;
  processing_status: ProcessingStatus;
  created_at: string;
  progress: number; // 0-100, calculated from user_books
}

export type LibraryTab = 'catalog' | 'uploads';
export type DifficultyFilter = 'all' | 'beginner' | 'intermediate' | 'advanced';

interface LibraryState {
  books: BookItem[];
  userBooks: UserBookItem[];
  userUploads: UploadedBook[];
  isLoading: boolean;
  isUploadsLoading: boolean;
  error: string | null;
  viewMode: ViewMode;
  selectedCategory: string | null;
  selectedDifficulty: DifficultyFilter;
  searchQuery: string;
  activeTab: LibraryTab;
  page: number;
  hasMore: boolean;
  setBooks: (books: BookItem[]) => void;
  appendBooks: (books: BookItem[]) => void;
  setUserBooks: (userBooks: UserBookItem[]) => void;
  setUserUploads: (uploads: UploadedBook[]) => void;
  removeUpload: (bookId: string) => void;
  setLoading: (loading: boolean) => void;
  setUploadsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setSelectedCategory: (category: string | null) => void;
  setSelectedDifficulty: (difficulty: DifficultyFilter) => void;
  setSearchQuery: (query: string) => void;
  setActiveTab: (tab: LibraryTab) => void;
  setPage: (page: number) => void;
  setHasMore: (hasMore: boolean) => void;
  clearFilters: () => void;
  activeFilterCount: () => number;
  reset: () => void;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  books: [],
  userBooks: [],
  userUploads: [],
  isLoading: false,
  isUploadsLoading: false,
  error: null,
  viewMode: 'grid',
  selectedCategory: null,
  selectedDifficulty: 'all',
  searchQuery: '',
  activeTab: 'catalog',
  page: 0,
  hasMore: true,

  setBooks: (books) => set({ books }),
  appendBooks: (books) => set((state) => ({ books: [...state.books, ...books] })),
  setUserBooks: (userBooks) => set({ userBooks }),
  setUserUploads: (userUploads) => set({ userUploads }),
  removeUpload: (bookId) => set((state) => ({
    userUploads: state.userUploads.filter((u) => u.id !== bookId),
  })),
  setLoading: (isLoading) => set({ isLoading }),
  setUploadsLoading: (isUploadsLoading) => set({ isUploadsLoading }),
  setError: (error) => set({ error }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory, books: [], page: 0, hasMore: true }),
  setSelectedDifficulty: (selectedDifficulty) => set({ selectedDifficulty, books: [], page: 0, hasMore: true }),
  setSearchQuery: (searchQuery) => set({ searchQuery, books: [], page: 0, hasMore: true }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setPage: (page) => set({ page }),
  setHasMore: (hasMore) => set({ hasMore }),
  clearFilters: () => set({ selectedCategory: null, selectedDifficulty: 'all', searchQuery: '', books: [], page: 0, hasMore: true }),
  activeFilterCount: () => {
    const s = get();
    let count = 0;
    if (s.selectedCategory) count++;
    if (s.selectedDifficulty !== 'all') count++;
    if (s.searchQuery) count++;
    return count;
  },
  reset: () => set({ books: [], userBooks: [], userUploads: [], isLoading: false, isUploadsLoading: false, error: null, page: 0, hasMore: true }),
}));
