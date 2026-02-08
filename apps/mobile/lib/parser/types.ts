export interface ParsedPage {
  pageNumber: number;
  text: string;
  wordCount: number;
}

export interface DocumentMetadata {
  title: string | null;
  author: string | null;
  createdAt: string | null;
}

export interface ParsedDocument {
  title: string;
  author: string | null;
  pages: ParsedPage[];
  totalWordCount: number;
  metadata: DocumentMetadata;
  fileType: 'pdf' | 'txt' | 'epub';
}

export type ParseProgressCallback = (current: number, total: number) => void;

export class ParseError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'ParseError';
  }
}

export const PARSE_ERRORS = {
  NO_TEXT_LAYER: 'NO_TEXT_LAYER',
  PASSWORD_PROTECTED: 'PASSWORD_PROTECTED',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  CORRUPT_FILE: 'CORRUPT_FILE',
  UNSUPPORTED_FORMAT: 'UNSUPPORTED_FORMAT',
  READ_ERROR: 'READ_ERROR',
} as const;

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
