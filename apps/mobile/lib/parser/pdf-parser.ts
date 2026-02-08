import * as FileSystem from 'expo-file-system';
import {
  ParsedDocument,
  ParsedPage,
  ParseProgressCallback,
  ParseError,
  PARSE_ERRORS,
  MAX_FILE_SIZE_BYTES,
} from './types';

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

function extractTitleFromText(text: string): string {
  // Try to use the first non-empty line as title
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    // Cap at 100 chars
    return firstLine.length > 100 ? firstLine.slice(0, 100) + '...' : firstLine;
  }
  return 'Adsız Doküman';
}

/**
 * Parse a PDF file and extract text content.
 * Requires a custom dev build (expo-pdf-text-extract uses native modules).
 *
 * @param fileUri - Local file URI (file:// or absolute path)
 * @param onProgress - Optional callback for page-by-page progress
 * @returns ParsedDocument with extracted text
 */
export async function parsePDF(
  fileUri: string,
  onProgress?: ParseProgressCallback,
): Promise<ParsedDocument> {
  // 1. Check file exists and size
  const normalizedUri = fileUri.startsWith('file://') ? fileUri : `file://${fileUri}`;

  let fileInfo: FileSystem.FileInfo;
  try {
    fileInfo = await FileSystem.getInfoAsync(normalizedUri);
  } catch {
    throw new ParseError(PARSE_ERRORS.READ_ERROR, 'Dosya okunamadı. Lütfen tekrar deneyin.');
  }

  if (!fileInfo.exists) {
    throw new ParseError(PARSE_ERRORS.READ_ERROR, 'Dosya bulunamadı.');
  }

  if (fileInfo.size && fileInfo.size > MAX_FILE_SIZE_BYTES) {
    throw new ParseError(
      PARSE_ERRORS.FILE_TOO_LARGE,
      `Dosya boyutu çok büyük (${Math.round(fileInfo.size / 1024 / 1024)}MB). Maksimum 50MB desteklenmektedir.`,
    );
  }

  // 2. Try to import the native module
  let pdfModule: any;
  try {
    pdfModule = require('expo-pdf-text-extract');
  } catch {
    throw new ParseError(
      PARSE_ERRORS.READ_ERROR,
      'PDF okuma modülü yüklenemedi. Lütfen uygulamayı güncelleyin.',
    );
  }

  // 3. Check native module availability
  if (pdfModule.isAvailable && !pdfModule.isAvailable()) {
    throw new ParseError(
      PARSE_ERRORS.READ_ERROR,
      'PDF okuma bu cihazda desteklenmiyor.',
    );
  }

  // 4. Get page count
  let pageCount: number;
  try {
    pageCount = await pdfModule.getPageCount(normalizedUri);
  } catch (err: any) {
    const msg = err?.message?.toLowerCase() || '';
    if (msg.includes('password') || msg.includes('encrypted')) {
      throw new ParseError(
        PARSE_ERRORS.PASSWORD_PROTECTED,
        'Bu PDF dosyası şifre korumalıdır. Şifresiz bir dosya yükleyin.',
      );
    }
    throw new ParseError(
      PARSE_ERRORS.CORRUPT_FILE,
      'PDF dosyası okunamadı. Dosya bozuk olabilir.',
    );
  }

  if (pageCount === 0) {
    throw new ParseError(
      PARSE_ERRORS.NO_TEXT_LAYER,
      'PDF dosyasında metin bulunamadı. Taranmış (görüntü) PDF\'ler desteklenmemektedir.',
    );
  }

  // 5. Extract text page by page
  const pages: ParsedPage[] = [];
  let totalWordCount = 0;
  let hasAnyText = false;

  for (let i = 1; i <= pageCount; i++) {
    let pageText = '';
    try {
      pageText = await pdfModule.extractTextFromPages(normalizedUri, i, i);
    } catch {
      // Skip pages that fail, continue with empty text
      pageText = '';
    }

    const trimmed = pageText.trim();
    if (trimmed.length > 0) hasAnyText = true;

    const wc = countWords(trimmed);
    totalWordCount += wc;

    pages.push({
      pageNumber: i,
      text: trimmed,
      wordCount: wc,
    });

    onProgress?.(i, pageCount);
  }

  // 6. Check if any text was extracted
  if (!hasAnyText) {
    throw new ParseError(
      PARSE_ERRORS.NO_TEXT_LAYER,
      'PDF dosyasında metin katmanı bulunamadı. Taranmış (görüntü) PDF\'ler desteklenmemektedir.',
    );
  }

  // 7. Build result
  const fullText = pages.map((p) => p.text).join('\n');
  const title = extractTitleFromText(fullText);

  return {
    title,
    author: null, // expo-pdf-text-extract doesn't expose metadata API
    pages,
    totalWordCount,
    metadata: {
      title,
      author: null,
      createdAt: null,
    },
    fileType: 'pdf',
  };
}
