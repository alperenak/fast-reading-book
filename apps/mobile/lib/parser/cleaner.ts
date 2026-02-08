/**
 * Layout Cleaner Pipeline
 * Cleans parsed document text by removing artifacts from PDF/EPUB extraction.
 * Each step is an independent function, chained in a pipeline.
 */

type CleanerStep = (text: string) => string;

/**
 * Merge hyphenated line breaks: "dü-\nşünce" -> "düşünce"
 * Handles Turkish hyphenation patterns.
 */
function mergeHyphenatedWords(text: string): string {
  // Match word fragment + hyphen + newline + word continuation
  return text.replace(/(\p{L})-\n(\p{L})/gu, '$1$2');
}

/**
 * Remove page numbers in common formats:
 * "- 42 -", "— 42 —", "Sayfa 42", "42", standalone numbers on a line
 */
function removePageNumbers(text: string): string {
  return text
    // "- 42 -" or "— 42 —"
    .replace(/^[\s]*[-–—]\s*\d+\s*[-–—][\s]*$/gm, '')
    // "Sayfa 42" or "sayfa: 42"
    .replace(/^[\s]*[Ss]ayfa\s*:?\s*\d+[\s]*$/gm, '')
    // "Page 42"
    .replace(/^[\s]*[Pp]age\s*:?\s*\d+[\s]*$/gm, '')
    // Standalone number on a line (likely page number) - only if 1-4 digits
    .replace(/^\s*\d{1,4}\s*$/gm, '');
}

/**
 * Detect and remove repeating headers/footers.
 * Lines that appear 3+ times identically are likely headers/footers.
 */
function removeRepeatingHeadersFooters(text: string): string {
  const lines = text.split('\n');
  const lineCount = new Map<string, number>();

  // Count occurrences of each non-empty trimmed line
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 0 && trimmed.length < 100) {
      lineCount.set(trimmed, (lineCount.get(trimmed) || 0) + 1);
    }
  }

  // Lines appearing 3+ times are likely headers/footers
  const repeating = new Set<string>();
  for (const [line, count] of lineCount) {
    if (count >= 3) {
      repeating.add(line);
    }
  }

  if (repeating.size === 0) return text;

  return lines
    .filter((line) => !repeating.has(line.trim()))
    .join('\n');
}

/**
 * Normalize whitespace:
 * - Multiple spaces -> single space
 * - Multiple blank lines -> single blank line
 * - Trim trailing whitespace per line
 */
function normalizeWhitespace(text: string): string {
  return text
    .replace(/[ \t]+/g, ' ') // Multiple spaces/tabs -> single space
    .replace(/^ +| +$/gm, '') // Trim each line
    .replace(/\n{3,}/g, '\n\n'); // Max 2 consecutive newlines
}

/**
 * Remove footnote markers: [1], (1), *, †, ‡
 * Only removes inline markers, not full footnote text.
 */
function removeFootnoteMarkers(text: string): string {
  return text
    .replace(/\[\d{1,3}\]/g, '') // [1], [23]
    .replace(/\(\d{1,3}\)/g, '') // (1), (23)
    .replace(/(?<=\S)[*†‡§]/g, ''); // Superscript-like markers after text
}

/**
 * Unicode NFC normalization.
 * Ensures consistent representation of Turkish characters (ö, ü, ç, ş, ğ, ı, İ).
 */
function normalizeUnicode(text: string): string {
  return text.normalize('NFC');
}

/**
 * Detect and fix double-column layout.
 * If median line length is < 45 chars with many short lines,
 * it's likely a double-column PDF. Try to merge lines.
 */
function fixDoubleColumn(text: string): string {
  const lines = text.split('\n');
  const nonEmpty = lines.filter((l) => l.trim().length > 0);

  if (nonEmpty.length < 10) return text;

  const lengths = nonEmpty.map((l) => l.trim().length).sort((a, b) => a - b);
  const median = lengths[Math.floor(lengths.length / 2)];

  // If median line is short (< 45 chars), likely double-column
  if (median >= 45) return text;

  // Merge short lines that don't end with sentence-ending punctuation
  const result: string[] = [];
  let buffer = '';

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.length === 0) {
      if (buffer) {
        result.push(buffer);
        buffer = '';
      }
      result.push('');
      continue;
    }

    if (buffer) {
      // If previous line doesn't end with sentence punctuation, merge
      const lastChar = buffer[buffer.length - 1];
      if (/[.!?:;]/.test(lastChar)) {
        result.push(buffer);
        buffer = trimmed;
      } else {
        buffer += ' ' + trimmed;
      }
    } else {
      buffer = trimmed;
    }
  }

  if (buffer) result.push(buffer);

  return result.join('\n');
}

/**
 * The default cleaning pipeline.
 * Steps are applied in order.
 */
const DEFAULT_PIPELINE: CleanerStep[] = [
  normalizeUnicode,
  mergeHyphenatedWords,
  removePageNumbers,
  removeRepeatingHeadersFooters,
  removeFootnoteMarkers,
  fixDoubleColumn,
  normalizeWhitespace,
];

/**
 * Clean document text using the default pipeline.
 *
 * @param rawText - Raw text extracted from a document
 * @returns Cleaned text
 */
export function cleanDocument(rawText: string): string {
  return DEFAULT_PIPELINE.reduce((text, step) => step(text), rawText);
}

/**
 * Clean document with a custom pipeline.
 *
 * @param rawText - Raw text extracted from a document
 * @param steps - Array of cleaning functions to apply in order
 * @returns Cleaned text
 */
export function cleanDocumentCustom(rawText: string, steps: CleanerStep[]): string {
  return steps.reduce((text, step) => step(text), rawText);
}

// Export individual steps for custom pipelines
export {
  mergeHyphenatedWords,
  removePageNumbers,
  removeRepeatingHeadersFooters,
  normalizeWhitespace,
  removeFootnoteMarkers,
  normalizeUnicode,
  fixDoubleColumn,
};
