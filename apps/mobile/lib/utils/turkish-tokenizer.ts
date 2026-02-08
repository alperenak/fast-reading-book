import { PunctuationType, RSVPToken, TokenMetadata } from '@fastread/shared';

/**
 * Turkish abbreviations that should not trigger sentence-end detection.
 * The trailing dot is part of the abbreviation, not punctuation.
 */
const TURKISH_ABBREVIATIONS = new Set([
  // Academic / professional titles
  'dr.', 'prof.', 'doç.', 'yrd.', 'av.', 'hz.', 'müh.', 'mim.', 'ecz.', 'uzm.',
  'arş.', 'gör.', 'öğr.',
  // Military ranks
  'org.', 'alb.', 'yzb.', 'bn.', 'yb.', 'tğm.', 'üçvş.', 'çvş.', 'onb.', 'er.',
  // Common abbreviations
  'vb.', 'vs.', 'vd.', 'bkz.', 'ör.', 'no.', 'tel.', 'faks.', 'apt.', 'mah.',
  'cad.', 'sk.', 'sok.', 'bul.', 'kat.', 'ist.', 'ank.', 'izm.',
  // English titles (common in Turkish text)
  'mr.', 'mrs.', 'ms.', 'st.',
]);

/** Pattern matching apostrophe-like characters */
const APOSTROPHE_PATTERN = /['''ʼ`]/;

/** Number with optional currency/percent prefix/suffix */
const NUMBER_PATTERN = /^[%$€£₺]?\d[\d.,]*[%]?$/;

/** Em-dash and en-dash characters used as word separators */
const DASH_SEPARATORS = /[—–]/;

function classifyPunctuation(char: string): PunctuationType {
  switch (char) {
    case ',': return PunctuationType.COMMA;
    case '.': return PunctuationType.PERIOD;
    case '?': return PunctuationType.QUESTION;
    case '!': return PunctuationType.EXCLAMATION;
    case ':': return PunctuationType.COLON;
    case ';': return PunctuationType.SEMICOLON;
    default: return PunctuationType.NONE;
  }
}

function getTrailingPunctuation(text: string): PunctuationType {
  if (!text) return PunctuationType.NONE;
  const last = text[text.length - 1];
  return classifyPunctuation(last);
}

/**
 * Strip leading/trailing punctuation and quotes from a raw token,
 * preserving abbreviation dots and apostrophes within words.
 */
function cleanWord(raw: string): string {
  // Strip leading brackets/quotes
  let cleaned = raw.replace(/^["""'''\(\[{<«]+/, '');
  // Strip trailing brackets/quotes/punctuation
  cleaned = cleaned.replace(/["""'''\)\]}>».,!?;:]+$/, '');
  return cleaned;
}

/**
 * Check if a word (with its trailing dot) is a known Turkish abbreviation.
 */
function isAbbreviation(word: string): boolean {
  // Try exact match with lowercase
  const lower = word.toLowerCase();
  if (TURKISH_ABBREVIATIONS.has(lower)) return true;
  // Try after stripping leading quotes/brackets (e.g., "Dr. or (Prof.)
  const stripped = lower.replace(/^["""'''\(\[{<«]+/, '');
  return TURKISH_ABBREVIATIONS.has(stripped);
}

/**
 * Check if a token represents a number (including Turkish formats).
 * Turkish uses dot as thousands separator (1.500) and comma as decimal (3,14).
 */
function isNumberToken(word: string): boolean {
  const cleaned = word.replace(/[.,]/g, '');
  if (!/\d/.test(cleaned)) return false;
  return NUMBER_PATTERN.test(word);
}

/**
 * Check if a word contains an apostrophe (Turkish suffix boundary).
 * Examples: Türkiye'de, Ali'nin, 2023'te
 */
function hasApostrophe(word: string): boolean {
  return APOSTROPHE_PATTERN.test(word);
}

/**
 * Split text into raw tokens, respecting:
 * - Whitespace as primary separator
 * - Em-dash/en-dash as word separators (kelime—kelime → two tokens)
 * - Apostrophes within words are preserved (Türkiye'de stays as one token)
 */
function splitIntoRawTokens(text: string): string[] {
  const tokens: string[] = [];
  let current = '';

  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];

    if (/\s/.test(ch)) {
      // Whitespace: flush current token
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else if (DASH_SEPARATORS.test(ch)) {
      // Em-dash/en-dash: split into separate tokens
      if (current) {
        tokens.push(current);
        current = '';
      }
      // Don't push the dash itself as a token; it acts as a separator
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);

  return tokens;
}

/**
 * Tokenize Turkish text into RSVPToken array.
 *
 * Handles:
 * - Turkish abbreviations (Dr., Prof., vb.) — dot is not sentence-ending
 * - Apostrophe-suffixed words (Türkiye'de, Ali'nin) — kept as single token
 * - Turkish number formats (1.500, 3,14, %45, ₺100) — kept as single token
 * - Long word detection (>12 characters)
 * - Em-dash/en-dash word splitting
 * - Paragraph break detection
 */
export function tokenize(text: string): RSVPToken[] {
  if (!text || !text.trim()) return [];

  const normalized = text.replace(/\t/g, ' ').replace(/ {2,}/g, ' ');
  const paragraphs = normalized.split(/\n\s*\n/);
  const tokens: RSVPToken[] = [];
  let index = 0;

  for (let p = 0; p < paragraphs.length; p++) {
    const paragraph = paragraphs[p].trim();
    if (!paragraph) continue;

    const lines = paragraph.split('\n');
    const fullText = lines.join(' ').trim();
    const words = splitIntoRawTokens(fullText);

    for (let w = 0; w < words.length; w++) {
      const raw = words[w];
      if (!raw) continue;

      const cleaned = cleanWord(raw);
      if (!cleaned) continue;

      const isAbbr = isAbbreviation(raw) || isAbbreviation(raw.replace(/[)}\]>»]+$/, ''));
      const isNum = isNumberToken(cleaned);
      const hasApos = hasApostrophe(cleaned);

      let punctuation = getTrailingPunctuation(raw);

      // Abbreviation dot is not sentence-ending punctuation
      if (isAbbr && punctuation === PunctuationType.PERIOD) {
        punctuation = PunctuationType.NONE;
      }

      // Number with trailing dot is not sentence-ending (e.g., "1.500." at end is ambiguous, but "1." in a list)
      if (isNum && punctuation === PunctuationType.PERIOD) {
        punctuation = PunctuationType.NONE;
      }

      const charCount = Array.from(cleaned).length;

      const metadata: TokenMetadata = {
        is_abbreviation: isAbbr,
        is_number: isNum,
        is_long_word: charCount > 12,
        is_paragraph_start: w === 0 && p > 0,
        char_count: charCount,
      };

      // Last token in a paragraph (except the final paragraph) gets paragraph break
      if (w === words.length - 1 && p < paragraphs.length - 1) {
        if (punctuation === PunctuationType.PERIOD || punctuation === PunctuationType.NONE) {
          punctuation = PunctuationType.PARAGRAPH_BREAK;
        }
      }

      tokens.push({
        index,
        raw_text: raw,
        cleaned_text: cleaned,
        punctuation_after: punctuation,
        metadata,
      });

      index++;
    }
  }

  return tokens;
}
