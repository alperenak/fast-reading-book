export enum BookDifficulty {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
}

export enum BookStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export interface BookCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  sort_order: number;
  created_at: string;
}

export interface BookMetadata {
  title: string;
  author?: string;
  description?: string;
  cover_url?: string;
  category_id?: string;
  difficulty: BookDifficulty;
  word_count: number;
  chapter_count: number;
  language: string;
}

export interface BookChapter {
  id: string;
  book_id: string;
  chapter_number: number;
  title: string;
  content: string;
  word_count: number;
  created_at: string;
}

export interface Book {
  id: string;
  title: string;
  author?: string;
  description?: string;
  cover_url?: string;
  category_id?: string;
  difficulty: BookDifficulty;
  word_count: number;
  chapter_count: number;
  is_public: boolean;
  uploaded_by?: string;
  language: string;
  created_at: string;
  updated_at: string;
  chapters?: BookChapter[];
  category?: BookCategory;
}
