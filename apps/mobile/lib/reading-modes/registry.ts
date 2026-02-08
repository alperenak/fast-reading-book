import {
  ReadingMode,
  IReadingModeRegistry,
  ReadingModeCategory,
  ModeFilterOptions,
} from './types';

/**
 * Singleton registry for all reading modes
 *
 * Manages registration, retrieval, and filtering of reading modes.
 * Thread-safe and provides efficient lookup mechanisms.
 */
export class ReadingModeRegistry implements IReadingModeRegistry {
  private static instance: ReadingModeRegistry | null = null;
  private modes: Map<string, ReadingMode> = new Map();
  private categoryIndex: Map<ReadingModeCategory, Set<string>> = new Map();
  private initialized = false;

  private constructor() {
    // Private constructor for singleton
    this.initializeCategoryIndex();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ReadingModeRegistry {
    if (!ReadingModeRegistry.instance) {
      ReadingModeRegistry.instance = new ReadingModeRegistry();
    }
    return ReadingModeRegistry.instance;
  }

  /**
   * Reset singleton (useful for testing)
   */
  public static resetInstance(): void {
    ReadingModeRegistry.instance = null;
  }

  /**
   * Initialize category index
   */
  private initializeCategoryIndex(): void {
    Object.values(ReadingModeCategory).forEach((category) => {
      this.categoryIndex.set(category, new Set());
    });
  }

  /**
   * Register a new reading mode
   */
  public register(mode: ReadingMode): void {
    const { id } = mode.metadata;

    // Validate mode
    this.validateMode(mode);

    // Check for duplicates
    if (this.modes.has(id)) {
      console.warn(`[ReadingModeRegistry] Mode "${id}" is already registered. Overwriting.`);
      this.unregister(id);
    }

    // Register mode
    this.modes.set(id, mode);

    // Update category index
    const categorySet = this.categoryIndex.get(mode.metadata.category);
    if (categorySet) {
      categorySet.add(id);
    }

    console.log(`[ReadingModeRegistry] Registered mode: ${id} (${mode.metadata.name})`);
  }

  /**
   * Unregister a mode by ID
   */
  public unregister(modeId: string): void {
    const mode = this.modes.get(modeId);
    if (!mode) {
      console.warn(`[ReadingModeRegistry] Cannot unregister: mode "${modeId}" not found`);
      return;
    }

    // Remove from category index
    const categorySet = this.categoryIndex.get(mode.metadata.category);
    if (categorySet) {
      categorySet.delete(modeId);
    }

    // Remove from modes
    this.modes.delete(modeId);

    console.log(`[ReadingModeRegistry] Unregistered mode: ${modeId}`);
  }

  /**
   * Get a mode by ID
   */
  public getMode(modeId: string): ReadingMode | undefined {
    return this.modes.get(modeId);
  }

  /**
   * Get all registered modes
   */
  public getAllModes(): ReadingMode[] {
    return Array.from(this.modes.values());
  }

  /**
   * Get modes by category
   */
  public getModesByCategory(category: ReadingModeCategory): ReadingMode[] {
    const modeIds = this.categoryIndex.get(category);
    if (!modeIds) {
      return [];
    }

    return Array.from(modeIds)
      .map((id) => this.modes.get(id))
      .filter((mode): mode is ReadingMode => mode !== undefined);
  }

  /**
   * Filter modes by criteria
   */
  public filterModes(options: ModeFilterOptions): ReadingMode[] {
    let modes = this.getAllModes();

    // Filter by category
    if (options.category) {
      modes = modes.filter((mode) => mode.metadata.category === options.category);
    }

    // Filter by premium status
    if (options.isPremium !== undefined) {
      modes = modes.filter((mode) => mode.metadata.isPremium === options.isPremium);
    }

    // Filter by experimental status
    if (options.isExperimental !== undefined) {
      modes = modes.filter((mode) => mode.metadata.isExperimental === options.isExperimental);
    }

    // Filter by tags
    if (options.tags && options.tags.length > 0) {
      modes = modes.filter((mode) => {
        const modeTags = mode.metadata.tags || [];
        return options.tags!.some((tag) => modeTags.includes(tag));
      });
    }

    // Filter by capabilities
    if (options.capabilities) {
      modes = modes.filter((mode) => {
        return Object.entries(options.capabilities!).every(([key, value]) => {
          return mode.capabilities[key as keyof typeof mode.capabilities] === value;
        });
      });
    }

    return modes;
  }

  /**
   * Check if a mode is registered
   */
  public hasMode(modeId: string): boolean {
    return this.modes.has(modeId);
  }

  /**
   * Get all available categories
   */
  public getCategories(): ReadingModeCategory[] {
    return Object.values(ReadingModeCategory);
  }

  /**
   * Get category display name
   */
  public getCategoryDisplayName(category: ReadingModeCategory): string {
    const names: Record<ReadingModeCategory, string> = {
      [ReadingModeCategory.RSVP_VARIANTS]: 'RSVP Variants',
      [ReadingModeCategory.SCROLL_BASED]: 'Scroll-Based',
      [ReadingModeCategory.TYPOGRAPHY]: 'Typography Enhanced',
      [ReadingModeCategory.EYE_TRAINING]: 'Eye Training',
      [ReadingModeCategory.GAMIFIED]: 'Gamified',
      [ReadingModeCategory.ACCESSIBILITY]: 'Accessibility',
      [ReadingModeCategory.ADVANCED]: 'Advanced',
    };
    return names[category];
  }

  /**
   * Get category icon
   */
  public getCategoryIcon(category: ReadingModeCategory): string {
    const icons: Record<ReadingModeCategory, string> = {
      [ReadingModeCategory.RSVP_VARIANTS]: 'flash',
      [ReadingModeCategory.SCROLL_BASED]: 'reader',
      [ReadingModeCategory.TYPOGRAPHY]: 'text',
      [ReadingModeCategory.EYE_TRAINING]: 'eye',
      [ReadingModeCategory.GAMIFIED]: 'game-controller',
      [ReadingModeCategory.ACCESSIBILITY]: 'accessibility',
      [ReadingModeCategory.ADVANCED]: 'settings',
    };
    return icons[category];
  }

  /**
   * Get mode count
   */
  public getModeCount(): number {
    return this.modes.size;
  }

  /**
   * Get category count
   */
  public getCategoryModeCount(category: ReadingModeCategory): number {
    return this.categoryIndex.get(category)?.size || 0;
  }

  /**
   * Search modes by name or description
   */
  public searchModes(query: string): ReadingMode[] {
    const normalizedQuery = query.toLowerCase().trim();
    if (!normalizedQuery) {
      return this.getAllModes();
    }

    return this.getAllModes().filter((mode) => {
      const nameMatch = mode.metadata.name.toLowerCase().includes(normalizedQuery);
      const descMatch = mode.metadata.description.toLowerCase().includes(normalizedQuery);
      const tagMatch = mode.metadata.tags?.some((tag) =>
        tag.toLowerCase().includes(normalizedQuery)
      );
      return nameMatch || descMatch || tagMatch;
    });
  }

  /**
   * Get recommended modes based on user preferences
   */
  public getRecommendedModes(
    userPreferences: {
      preferredCategories?: ReadingModeCategory[];
      isPremiumUser?: boolean;
      experienceLevel?: 'beginner' | 'intermediate' | 'advanced';
    }
  ): ReadingMode[] {
    let modes = this.getAllModes();

    // Filter by premium status
    if (!userPreferences.isPremiumUser) {
      modes = modes.filter((mode) => !mode.metadata.isPremium);
    }

    // Filter by experience level
    if (userPreferences.experienceLevel === 'beginner') {
      modes = modes.filter((mode) => !mode.metadata.isExperimental);
    }

    // Prioritize preferred categories
    if (userPreferences.preferredCategories && userPreferences.preferredCategories.length > 0) {
      const preferred = modes.filter((mode) =>
        userPreferences.preferredCategories!.includes(mode.metadata.category)
      );
      const others = modes.filter(
        (mode) => !userPreferences.preferredCategories!.includes(mode.metadata.category)
      );
      modes = [...preferred, ...others];
    }

    return modes.slice(0, 10); // Return top 10 recommendations
  }

  /**
   * Validate a reading mode before registration
   */
  private validateMode(mode: ReadingMode): void {
    const errors: string[] = [];

    // Validate metadata
    if (!mode.metadata?.id) {
      errors.push('Mode must have a valid ID');
    }
    if (!mode.metadata?.name) {
      errors.push('Mode must have a name');
    }
    if (!mode.metadata?.category) {
      errors.push('Mode must have a category');
    }

    // Validate config schema
    if (!mode.configSchema?.fields) {
      errors.push('Mode must have a config schema with fields');
    }

    // Validate capabilities
    if (!mode.capabilities) {
      errors.push('Mode must define capabilities');
    }

    // Validate render method
    if (typeof mode.render !== 'function') {
      errors.push('Mode must implement a render method');
    }

    if (errors.length > 0) {
      throw new Error(
        `Invalid reading mode "${mode.metadata?.id}": ${errors.join(', ')}`
      );
    }
  }

  /**
   * Export registry state (useful for debugging)
   */
  public exportState(): {
    modeCount: number;
    modes: Array<{ id: string; name: string; category: string }>;
    categories: Record<string, number>;
  } {
    const categories: Record<string, number> = {};
    this.categoryIndex.forEach((modeIds, category) => {
      categories[category] = modeIds.size;
    });

    return {
      modeCount: this.modes.size,
      modes: this.getAllModes().map((mode) => ({
        id: mode.metadata.id,
        name: mode.metadata.name,
        category: mode.metadata.category,
      })),
      categories,
    };
  }

  /**
   * Clear all registered modes (useful for testing)
   */
  public clear(): void {
    this.modes.clear();
    this.initializeCategoryIndex();
    console.log('[ReadingModeRegistry] Cleared all modes');
  }
}

// Export singleton instance
export const readingModeRegistry = ReadingModeRegistry.getInstance();
