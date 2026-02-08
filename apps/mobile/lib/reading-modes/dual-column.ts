/**
 * Dual-Column Mode
 * Side-by-side text display (original + translation, or two sections)
 * with synchronized scrolling for language learning
 */

import { RSVPToken } from '@fastread/shared';

export enum DualColumnType {
  TRANSLATION = 'translation',
  PARALLEL = 'parallel',
  COMPARISON = 'comparison',
}

export interface DualColumnConfig {
  type: DualColumnType;
  leftTitle: string;
  rightTitle: string;
  syncScroll: boolean;
  showDivider: boolean;
  dividerColor: string;
  columnRatio: number; // 0.5 = equal, 0.6 = left larger
  highlightDifferences: boolean;
  allowIndependentSpeed: boolean;
}

export const DEFAULT_DUAL_COLUMN_CONFIG: DualColumnConfig = {
  type: DualColumnType.TRANSLATION,
  leftTitle: 'Original',
  rightTitle: 'Translation',
  syncScroll: true,
  showDivider: true,
  dividerColor: '#E0E0E0',
  columnRatio: 0.5,
  highlightDifferences: false,
  allowIndependentSpeed: false,
};

export interface DualColumnContent {
  leftText: string;
  rightText: string;
  leftTokens: RSVPToken[];
  rightTokens: RSVPToken[];
  alignmentMap: AlignmentMap;
}

export interface AlignmentMap {
  // Maps left token index to right token index(es)
  leftToRight: Map<number, number[]>;
  // Maps right token index to left token index(es)
  rightToLeft: Map<number, number[]>;
}

export interface SyncState {
  leftIndex: number;
  rightIndex: number;
  leftScrollY: number;
  rightScrollY: number;
  activeColumn: 'left' | 'right' | 'both';
}

export class DualColumnEngine {
  private config: DualColumnConfig;
  private content: DualColumnContent | null = null;
  private syncState: SyncState = {
    leftIndex: 0,
    rightIndex: 0,
    leftScrollY: 0,
    rightScrollY: 0,
    activeColumn: 'both',
  };

  private syncLocked = false;

  constructor(config: Partial<DualColumnConfig> = {}) {
    this.config = { ...DEFAULT_DUAL_COLUMN_CONFIG, ...config };
  }

  // Set dual column content
  setContent(content: DualColumnContent): void {
    this.content = content;
    this.syncState = {
      leftIndex: 0,
      rightIndex: 0,
      leftScrollY: 0,
      rightScrollY: 0,
      activeColumn: 'both',
    };
  }

  // Create alignment map using simple word-based alignment
  // In production, use a proper alignment algorithm (e.g., sentence-level alignment)
  createAlignmentMap(
    leftTokens: RSVPToken[],
    rightTokens: RSVPToken[]
  ): AlignmentMap {
    const leftToRight = new Map<number, number[]>();
    const rightToLeft = new Map<number, number[]>();

    // Simple ratio-based alignment (for demo purposes)
    // In production, use sentence/paragraph boundary alignment
    const ratio = rightTokens.length / leftTokens.length;

    leftTokens.forEach((_, leftIdx) => {
      const estimatedRightIdx = Math.floor(leftIdx * ratio);
      const rightIndices = [
        Math.max(0, estimatedRightIdx - 1),
        estimatedRightIdx,
        Math.min(rightTokens.length - 1, estimatedRightIdx + 1),
      ].filter(idx => idx >= 0 && idx < rightTokens.length);

      leftToRight.set(leftIdx, rightIndices);

      rightIndices.forEach(rightIdx => {
        const existing = rightToLeft.get(rightIdx) || [];
        if (!existing.includes(leftIdx)) {
          existing.push(leftIdx);
          rightToLeft.set(rightIdx, existing);
        }
      });
    });

    return { leftToRight, rightToLeft };
  }

  // Advanced alignment using sentence boundaries
  createSentenceAlignmentMap(
    leftTokens: RSVPToken[],
    rightTokens: RSVPToken[]
  ): AlignmentMap {
    const leftToRight = new Map<number, number[]>();
    const rightToLeft = new Map<number, number[]>();

    // Find sentence boundaries
    const leftSentences = this.findSentenceBoundaries(leftTokens);
    const rightSentences = this.findSentenceBoundaries(rightTokens);

    // Align sentences (assumes same number of sentences)
    const minSentences = Math.min(leftSentences.length, rightSentences.length);

    for (let i = 0; i < minSentences; i++) {
      const leftSent = leftSentences[i];
      const rightSent = rightSentences[i];

      // Map all tokens in left sentence to all tokens in right sentence
      for (let leftIdx = leftSent.start; leftIdx <= leftSent.end; leftIdx++) {
        const rightIndices: number[] = [];
        for (let rightIdx = rightSent.start; rightIdx <= rightSent.end; rightIdx++) {
          rightIndices.push(rightIdx);
        }
        leftToRight.set(leftIdx, rightIndices);
      }

      // Map all tokens in right sentence to all tokens in left sentence
      for (let rightIdx = rightSent.start; rightIdx <= rightSent.end; rightIdx++) {
        const leftIndices: number[] = [];
        for (let leftIdx = leftSent.start; leftIdx <= leftSent.end; leftIdx++) {
          leftIndices.push(leftIdx);
        }
        rightToLeft.set(rightIdx, leftIndices);
      }
    }

    return { leftToRight, rightToLeft };
  }

  private findSentenceBoundaries(tokens: RSVPToken[]): Array<{ start: number; end: number }> {
    const sentences: Array<{ start: number; end: number }> = [];
    let sentenceStart = 0;

    tokens.forEach((token, idx) => {
      if (
        token.punctuation_after === 'period' ||
        token.punctuation_after === 'question' ||
        token.punctuation_after === 'exclamation' ||
        token.punctuation_after === 'paragraph_break'
      ) {
        sentences.push({ start: sentenceStart, end: idx });
        sentenceStart = idx + 1;
      }
    });

    // Add final sentence if exists
    if (sentenceStart < tokens.length) {
      sentences.push({ start: sentenceStart, end: tokens.length - 1 });
    }

    return sentences;
  }

  // Sync left column to right
  syncLeftToRight(leftIndex: number): number {
    if (!this.content || !this.config.syncScroll) return leftIndex;

    const alignedIndices = this.content.alignmentMap.leftToRight.get(leftIndex);
    if (alignedIndices && alignedIndices.length > 0) {
      // Use middle index of aligned indices
      return alignedIndices[Math.floor(alignedIndices.length / 2)];
    }

    return leftIndex;
  }

  // Sync right column to left
  syncRightToLeft(rightIndex: number): number {
    if (!this.content || !this.config.syncScroll) return rightIndex;

    const alignedIndices = this.content.alignmentMap.rightToLeft.get(rightIndex);
    if (alignedIndices && alignedIndices.length > 0) {
      return alignedIndices[Math.floor(alignedIndices.length / 2)];
    }

    return rightIndex;
  }

  // Update left column position
  updateLeftPosition(index: number, scrollY?: number): void {
    if (this.syncLocked) return;

    this.syncState.leftIndex = index;
    if (scrollY !== undefined) {
      this.syncState.leftScrollY = scrollY;
    }

    if (this.config.syncScroll && this.syncState.activeColumn !== 'right') {
      this.syncLocked = true;
      const syncedRightIndex = this.syncLeftToRight(index);
      this.syncState.rightIndex = syncedRightIndex;
      this.syncLocked = false;
    }
  }

  // Update right column position
  updateRightPosition(index: number, scrollY?: number): void {
    if (this.syncLocked) return;

    this.syncState.rightIndex = index;
    if (scrollY !== undefined) {
      this.syncState.rightScrollY = scrollY;
    }

    if (this.config.syncScroll && this.syncState.activeColumn !== 'left') {
      this.syncLocked = true;
      const syncedLeftIndex = this.syncRightToLeft(index);
      this.syncState.leftIndex = syncedLeftIndex;
      this.syncLocked = false;
    }
  }

  // Set active column
  setActiveColumn(column: 'left' | 'right' | 'both'): void {
    this.syncState.activeColumn = column;
  }

  // Toggle sync scroll
  toggleSyncScroll(): void {
    this.config.syncScroll = !this.config.syncScroll;
  }

  // Get current sync state
  getSyncState(): SyncState {
    return { ...this.syncState };
  }

  // Get aligned tokens for a given index
  getAlignedTokens(column: 'left' | 'right', index: number): {
    primary: RSVPToken | null;
    aligned: RSVPToken[];
  } {
    if (!this.content) {
      return { primary: null, aligned: [] };
    }

    if (column === 'left') {
      const primary = this.content.leftTokens[index] || null;
      const alignedIndices = this.content.alignmentMap.leftToRight.get(index) || [];
      const aligned = alignedIndices
        .map(idx => this.content!.rightTokens[idx])
        .filter(Boolean);
      return { primary, aligned };
    } else {
      const primary = this.content.rightTokens[index] || null;
      const alignedIndices = this.content.alignmentMap.rightToLeft.get(index) || [];
      const aligned = alignedIndices
        .map(idx => this.content!.leftTokens[idx])
        .filter(Boolean);
      return { primary, aligned };
    }
  }

  // Find differences between columns (for comparison mode)
  findDifferences(): Array<{ leftIndex: number; rightIndex: number; similarity: number }> {
    if (!this.content) return [];

    const differences: Array<{ leftIndex: number; rightIndex: number; similarity: number }> = [];

    this.content.alignmentMap.leftToRight.forEach((rightIndices, leftIndex) => {
      const leftToken = this.content!.leftTokens[leftIndex];
      rightIndices.forEach(rightIndex => {
        const rightToken = this.content!.rightTokens[rightIndex];
        const similarity = this.calculateSimilarity(
          leftToken.cleaned_text,
          rightToken.cleaned_text
        );
        if (similarity < 0.8) {
          differences.push({ leftIndex, rightIndex, similarity });
        }
      });
    });

    return differences;
  }

  // Simple similarity calculation (Levenshtein distance normalized)
  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  getConfig(): DualColumnConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<DualColumnConfig>): void {
    this.config = { ...this.config, ...config };
  }
}
