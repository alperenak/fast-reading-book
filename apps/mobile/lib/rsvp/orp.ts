/**
 * ORP (Optimal Recognition Point) Calculator
 *
 * Determines the natural eye fixation point for a word:
 * 1 char  -> index 0
 * 2-5     -> index 1
 * 6-9     -> index 2
 * 10-13   -> index 3
 * 14+     -> index 4
 */

function stripPunctuation(word: string): string {
  return word.replace(/^[^\p{L}\p{N}]+/u, '').replace(/[^\p{L}\p{N}]+$/u, '');
}

export function calculateORP(word: string): number {
  const cleaned = stripPunctuation(word);
  const length = Array.from(cleaned).length;

  if (length <= 1) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  if (length <= 13) return 3;
  return 4;
}

export interface ORPResult {
  char: string;
  index: number;
  before: string;
  after: string;
}

export function getORPCharacter(word: string): ORPResult {
  const chars = Array.from(word);
  if (chars.length === 0) {
    return { char: '', index: 0, before: '', after: '' };
  }

  const orpIndex = calculateORP(word);
  const safeIndex = Math.min(orpIndex, chars.length - 1);

  return {
    char: chars[safeIndex],
    index: safeIndex,
    before: chars.slice(0, safeIndex).join(''),
    after: chars.slice(safeIndex + 1).join(''),
  };
}
