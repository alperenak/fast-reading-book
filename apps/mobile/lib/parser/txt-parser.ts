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

function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n') // Normalize line endings
    .replace(/\r/g, '\n')
    .replace(/\t/g, '  ')
    .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
    .trim();
}

function splitIntoParagraphs(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

function extractTitle(text: string, fileName: string): string {
  // Try first non-empty line
  const firstLine = text.split('\n').find((l) => l.trim().length > 0)?.trim();
  if (firstLine && firstLine.length <= 100) {
    return firstLine;
  }
  // Fall back to filename without extension
  const name = fileName.replace(/\.txt$/i, '');
  return name || 'Adsız Metin';
}

function getFileName(fileUri: string): string {
  const parts = fileUri.split('/');
  return decodeURIComponent(parts[parts.length - 1] || 'document.txt');
}

/**
 * Parse a TXT file and extract text content.
 * Supports UTF-8 encoding (default for expo-file-system).
 *
 * @param fileUri - Local file URI
 * @param onProgress - Optional progress callback
 * @returns ParsedDocument with extracted text
 */
export async function parseTXT(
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

  onProgress?.(0, 1);

  // 2. Read file content
  let rawContent: string;
  try {
    rawContent = await FileSystem.readAsStringAsync(normalizedUri, {
      encoding: 'utf8',
    });
  } catch {
    throw new ParseError(
      PARSE_ERRORS.READ_ERROR,
      'Dosya okunamadı. Karakter kodlaması desteklenmiyor olabilir.',
    );
  }

  // 3. Clean and validate
  const content = cleanText(rawContent);

  if (content.length === 0) {
    throw new ParseError(
      PARSE_ERRORS.NO_TEXT_LAYER,
      'Dosya boş veya okunabilir metin içermiyor.',
    );
  }

  // 4. Split into paragraphs as "pages"
  const paragraphs = splitIntoParagraphs(content);

  // Group paragraphs into logical pages (~500 words each)
  const WORDS_PER_PAGE = 500;
  const pages: ParsedPage[] = [];
  let currentPageText = '';
  let currentWordCount = 0;
  let pageNumber = 1;

  for (const para of paragraphs) {
    const paraWords = countWords(para);

    if (currentWordCount > 0 && currentWordCount + paraWords > WORDS_PER_PAGE) {
      pages.push({
        pageNumber,
        text: currentPageText.trim(),
        wordCount: currentWordCount,
      });
      pageNumber++;
      currentPageText = '';
      currentWordCount = 0;
    }

    currentPageText += (currentPageText ? '\n\n' : '') + para;
    currentWordCount += paraWords;
  }

  // Push remaining content as last page
  if (currentPageText.trim().length > 0) {
    pages.push({
      pageNumber,
      text: currentPageText.trim(),
      wordCount: currentWordCount,
    });
  }

  onProgress?.(1, 1);

  // 5. Build result
  const fileName = getFileName(fileUri);
  const totalWordCount = pages.reduce((sum, p) => sum + p.wordCount, 0);
  const title = extractTitle(content, fileName);

  return {
    title,
    author: null,
    pages,
    totalWordCount,
    metadata: {
      title,
      author: null,
      createdAt: null,
    },
    fileType: 'txt',
  };
}
