export { parsePDF } from './pdf-parser';
export { parseTXT } from './txt-parser';
export { parseEPUB } from './epub-parser';
export * from './types';

import { parsePDF } from './pdf-parser';
import { parseTXT } from './txt-parser';
import { parseEPUB } from './epub-parser';
import { ParsedDocument, ParseProgressCallback, ParseError, PARSE_ERRORS } from './types';

type FileType = 'pdf' | 'txt' | 'epub';

function detectFileType(fileUri: string): FileType {
  const lower = fileUri.toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.epub')) return 'epub';
  if (lower.endsWith('.txt') || lower.endsWith('.text')) return 'txt';
  throw new ParseError(
    PARSE_ERRORS.UNSUPPORTED_FORMAT,
    'Desteklenmeyen dosya formatı. PDF, TXT veya EPUB dosyası yükleyin.',
  );
}

/**
 * Parse any supported file type (PDF, TXT, EPUB).
 * Automatically detects file type from extension.
 */
export async function parseFile(
  fileUri: string,
  onProgress?: ParseProgressCallback,
): Promise<ParsedDocument> {
  const type = detectFileType(fileUri);

  switch (type) {
    case 'pdf':
      return parsePDF(fileUri, onProgress);
    case 'txt':
      return parseTXT(fileUri, onProgress);
    case 'epub':
      return parseEPUB(fileUri, onProgress);
  }
}
