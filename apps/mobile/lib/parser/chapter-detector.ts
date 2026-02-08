/**
 * Chapter Detection Module
 * Detects chapter boundaries in parsed document text using:
 * - Title patterns (Bölüm X, Chapter X, roman numerals)
 * - Numbered headings (1., 2., 3.)
 * - Large whitespace gaps (3+ blank lines)
 * - All-caps lines as potential headings
 */

export interface DetectedChapter {
  title: string;
  startIndex: number; // character offset in original text
  endIndex: number;
  text: string;
  wordCount: number;
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

/**
 * Roman numeral patterns: I, II, III, IV, V, VI, VII, VIII, IX, X, etc.
 */
const ROMAN_NUMERAL = /^(?:X{0,3})(?:IX|IV|V?I{0,3})$/;

function isRomanNumeral(str: string): boolean {
  const trimmed = str.trim().toUpperCase();
  if (trimmed.length === 0) return false;
  return ROMAN_NUMERAL.test(trimmed);
}

/**
 * Patterns that indicate a chapter heading line.
 * Tested against trimmed lines.
 */
const CHAPTER_PATTERNS: RegExp[] = [
  // Turkish: "Bölüm 1", "BÖLÜM 1", "Bölüm 1: Giriş", "Bölüm I"
  /^b[öo]l[üu]m\s+(\d+|[IVXLCDM]+)\s*[:\-–—.]?\s*.*$/i,
  // English: "Chapter 1", "CHAPTER 1", "Chapter I"
  /^chapter\s+(\d+|[IVXLCDM]+)\s*[:\-–—.]?\s*.*$/i,
  // Numbered: "1.", "1)", "1 -", with optional title
  /^\d{1,3}\s*[.)]\s+\S.*$/,
  // Roman numeral standalone or with title: "III", "III. Başlık"
  /^([IVXLCDM]{1,7})\s*[.):\-–—]?\s*$/,
  /^([IVXLCDM]{1,7})\s*[.):\-–—]\s+\S.*$/,
  // Turkish: "Kısım", "KISIM"
  /^k[ıi]s[ıi]m\s+(\d+|[IVXLCDM]+)\s*[:\-–—.]?\s*.*$/i,
  // "Giriş", "GİRİŞ", "Önsöz", "ÖNSÖZ", "Sonuç", "SONUÇ"
  /^(giri[şs]|[öo]ns[öo]z|sonu[çc]|sonsöz|ekler|dizin|kaynakça)\s*$/i,
];

/**
 * Check if a line looks like a chapter heading.
 */
function isChapterHeading(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length === 0 || trimmed.length > 120) return false;

  // Check against known patterns
  for (const pattern of CHAPTER_PATTERNS) {
    if (pattern.test(trimmed)) return true;
  }

  // All-caps line that is short (likely a heading) — must have at least 2 word chars
  if (
    trimmed.length >= 2 &&
    trimmed.length <= 60 &&
    trimmed === trimmed.toUpperCase() &&
    /\p{Lu}/u.test(trimmed) &&
    !/^\d+$/.test(trimmed) // not just numbers
  ) {
    // Must contain at least 2 letters
    const letterCount = (trimmed.match(/\p{L}/gu) || []).length;
    if (letterCount >= 2) return true;
  }

  return false;
}

/**
 * Extract chapter title from a heading line.
 * Cleans up numbering prefixes.
 */
function extractTitle(line: string, chapterIndex: number): string {
  const trimmed = line.trim();
  if (trimmed.length === 0) return `Bölüm ${chapterIndex + 1}`;
  // Cap title length
  return trimmed.length > 100 ? trimmed.substring(0, 100) + '...' : trimmed;
}

/**
 * Detect chapters in a text using heading patterns and large gaps.
 *
 * @param text - Full document text
 * @returns Array of detected chapters
 */
export function detectChapters(text: string): DetectedChapter[] {
  if (!text || !text.trim()) {
    return [];
  }

  const lines = text.split('\n');
  const breakpoints: { lineIndex: number; title: string; type: 'heading' | 'gap' }[] = [];

  // Pass 1: Find heading-based breakpoints
  for (let i = 0; i < lines.length; i++) {
    if (isChapterHeading(lines[i])) {
      breakpoints.push({
        lineIndex: i,
        title: lines[i].trim(),
        type: 'heading',
      });
    }
  }

  // Pass 2: If few headings found, also look for large gaps (3+ blank lines)
  if (breakpoints.length < 2) {
    let blankCount = 0;
    let gapStart = -1;

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().length === 0) {
        if (blankCount === 0) gapStart = i;
        blankCount++;
      } else {
        if (blankCount >= 3) {
          // The line after the gap is a potential chapter start
          breakpoints.push({
            lineIndex: i,
            title: lines[i].trim().substring(0, 80) || `Bölüm ${breakpoints.length + 1}`,
            type: 'gap',
          });
        }
        blankCount = 0;
      }
    }
  }

  // Sort breakpoints by line index
  breakpoints.sort((a, b) => a.lineIndex - b.lineIndex);

  // Remove duplicate breakpoints at the same line
  const uniqueBreaks = breakpoints.filter(
    (bp, idx) => idx === 0 || bp.lineIndex !== breakpoints[idx - 1].lineIndex,
  );

  // If no chapters detected, return entire text as single chapter
  if (uniqueBreaks.length === 0) {
    return [
      {
        title: 'Bölüm 1',
        startIndex: 0,
        endIndex: text.length,
        text: text.trim(),
        wordCount: countWords(text),
      },
    ];
  }

  // Build chapters from breakpoints
  const chapters: DetectedChapter[] = [];

  // If the first breakpoint isn't at the start, create an intro chapter
  if (uniqueBreaks[0].lineIndex > 0) {
    const preText = lines.slice(0, uniqueBreaks[0].lineIndex).join('\n').trim();
    if (preText.length > 0 && countWords(preText) >= 5) {
      const charOffset = 0;
      const endOffset = lines.slice(0, uniqueBreaks[0].lineIndex).join('\n').length;
      chapters.push({
        title: 'Giriş',
        startIndex: charOffset,
        endIndex: endOffset,
        text: preText,
        wordCount: countWords(preText),
      });
    }
  }

  for (let i = 0; i < uniqueBreaks.length; i++) {
    const bp = uniqueBreaks[i];
    const startLine = bp.lineIndex;
    const endLine = i < uniqueBreaks.length - 1 ? uniqueBreaks[i + 1].lineIndex : lines.length;

    const chapterLines = lines.slice(startLine, endLine);
    const chapterText = chapterLines.join('\n').trim();

    if (chapterText.length === 0) continue;

    // Calculate character offsets
    const startOffset = lines.slice(0, startLine).join('\n').length + (startLine > 0 ? 1 : 0);
    const endOffset = startOffset + chapterLines.join('\n').length;

    chapters.push({
      title: extractTitle(bp.title, chapters.length),
      startIndex: startOffset,
      endIndex: endOffset,
      text: chapterText,
      wordCount: countWords(chapterText),
    });
  }

  // Fallback: if no chapters have content, return whole text
  if (chapters.length === 0) {
    return [
      {
        title: 'Bölüm 1',
        startIndex: 0,
        endIndex: text.length,
        text: text.trim(),
        wordCount: countWords(text),
      },
    ];
  }

  return chapters;
}

/**
 * Split text at a given character position into two chapters.
 * Useful for manual chapter splitting by the user.
 *
 * @param text - Full text to split
 * @param position - Character position to split at
 * @param firstTitle - Title for the first part
 * @param secondTitle - Title for the second part
 * @returns Two DetectedChapter objects
 */
export function splitAtPosition(
  text: string,
  position: number,
  firstTitle = 'Bölüm 1',
  secondTitle = 'Bölüm 2',
): [DetectedChapter, DetectedChapter] {
  const clampedPos = Math.max(0, Math.min(position, text.length));

  const firstText = text.substring(0, clampedPos).trim();
  const secondText = text.substring(clampedPos).trim();

  return [
    {
      title: firstTitle,
      startIndex: 0,
      endIndex: clampedPos,
      text: firstText,
      wordCount: countWords(firstText),
    },
    {
      title: secondTitle,
      startIndex: clampedPos,
      endIndex: text.length,
      text: secondText,
      wordCount: countWords(secondText),
    },
  ];
}
