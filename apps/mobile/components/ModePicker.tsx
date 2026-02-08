import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Dimensions,
  Modal,
  TextInput,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// expo-blur not installed - using View fallback
import {
  ReadingMode,
  ReadingModeCategory,
} from '../lib/reading-modes/types';
import { readingModeRegistry } from '../lib/reading-modes/registry';
import { useReadingModeStore } from '../stores/reading-mode-store';

// ============================================================================
// TYPES
// ============================================================================

interface ModePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (modeId: string) => void;
  currentModeId?: string;
  showPreview?: boolean;
}

type ViewMode = 'grid' | 'list' | 'category';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ModePicker({
  visible,
  onClose,
  onSelect,
  currentModeId,
  showPreview = true,
}: ModePickerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('category');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ReadingModeCategory | null>(null);

  const favoriteModes = useReadingModeStore((s) => s.favoriteModes);
  const recentlyUsed = useReadingModeStore((s) => s.recentlyUsed);
  const toggleFavorite = useReadingModeStore((s) => s.toggleFavorite);

  // Get all modes from registry
  const allModes = useMemo(() => readingModeRegistry.getAllModes(), []);

  // Filter modes based on search
  const filteredModes = useMemo(() => {
    if (!searchQuery.trim()) {
      return selectedCategory
        ? readingModeRegistry.getModesByCategory(selectedCategory)
        : allModes;
    }
    return readingModeRegistry.searchModes(searchQuery);
  }, [searchQuery, selectedCategory, allModes]);

  // Group modes by category
  const categorizedModes = useMemo(() => {
    const groups: Record<ReadingModeCategory, ReadingMode[]> = {} as any;

    readingModeRegistry.getCategories().forEach((category) => {
      const modes = readingModeRegistry.getModesByCategory(category);
      if (modes.length > 0) {
        groups[category] = modes;
      }
    });

    return groups;
  }, []);

  const handleSelectMode = useCallback(
    (modeId: string) => {
      onSelect(modeId);
      onClose();
    },
    [onSelect, onClose]
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.modalContainer, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Reading Modes</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#000" />
            </Pressable>
          </View>

          {/* Search & View Toggle */}
          <View style={styles.controls}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#666" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search modes..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#999"
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#666" />
                </Pressable>
              )}
            </View>

            <View style={styles.viewToggle}>
              <ViewToggleButton
                icon="grid"
                active={viewMode === 'grid'}
                onPress={() => setViewMode('grid')}
              />
              <ViewToggleButton
                icon="list"
                active={viewMode === 'list'}
                onPress={() => setViewMode('list')}
              />
              <ViewToggleButton
                icon="albums"
                active={viewMode === 'category'}
                onPress={() => setViewMode('category')}
              />
            </View>
          </View>

          {/* Quick Access */}
          {!searchQuery && (
            <QuickAccessSection
              favoriteModes={favoriteModes}
              recentlyUsed={recentlyUsed}
              currentModeId={currentModeId}
              onSelect={handleSelectMode}
            />
          )}

          {/* Mode List */}
          <ScrollView style={styles.modeList} showsVerticalScrollIndicator={false}>
            {viewMode === 'category' ? (
              // Category View
              Object.entries(categorizedModes).map(([category, modes]) => (
                <CategorySection
                  key={category}
                  category={category as ReadingModeCategory}
                  modes={modes}
                  currentModeId={currentModeId}
                  favoriteModes={favoriteModes}
                  onSelect={handleSelectMode}
                  onToggleFavorite={toggleFavorite}
                  showPreview={showPreview}
                />
              ))
            ) : viewMode === 'grid' ? (
              // Grid View
              <View style={styles.gridContainer}>
                {filteredModes.map((mode) => (
                  <ModeGridCard
                    key={mode.metadata.id}
                    mode={mode}
                    isActive={mode.metadata.id === currentModeId}
                    isFavorite={favoriteModes.includes(mode.metadata.id)}
                    onSelect={handleSelectMode}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </View>
            ) : (
              // List View
              filteredModes.map((mode) => (
                <ModeListCard
                  key={mode.metadata.id}
                  mode={mode}
                  isActive={mode.metadata.id === currentModeId}
                  isFavorite={favoriteModes.includes(mode.metadata.id)}
                  onSelect={handleSelectMode}
                  onToggleFavorite={toggleFavorite}
                  showPreview={showPreview}
                />
              ))
            )}

            {filteredModes.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="search" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No modes found</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function ViewToggleButton({
  icon,
  active,
  onPress,
}: {
  icon: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.viewToggleButton, active && styles.viewToggleButtonActive]}
    >
      <Ionicons name={icon as any} size={20} color={active ? '#fff' : '#666'} />
    </Pressable>
  );
}

function QuickAccessSection({
  favoriteModes,
  recentlyUsed,
  currentModeId,
  onSelect,
}: {
  favoriteModes: string[];
  recentlyUsed: string[];
  currentModeId?: string;
  onSelect: (modeId: string) => void;
}) {
  const hasFavorites = favoriteModes.length > 0;
  const hasRecent = recentlyUsed.length > 0;

  if (!hasFavorites && !hasRecent) return null;

  return (
    <View style={styles.quickAccess}>
      {hasFavorites && (
        <View style={styles.quickAccessSection}>
          <Text style={styles.quickAccessTitle}>Favorites</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {favoriteModes.map((modeId) => {
              const mode = readingModeRegistry.getMode(modeId);
              if (!mode) return null;
              return (
                <QuickModeCard
                  key={modeId}
                  mode={mode}
                  isActive={modeId === currentModeId}
                  onPress={() => onSelect(modeId)}
                />
              );
            })}
          </ScrollView>
        </View>
      )}

      {hasRecent && (
        <View style={styles.quickAccessSection}>
          <Text style={styles.quickAccessTitle}>Recently Used</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {recentlyUsed.slice(0, 5).map((modeId) => {
              const mode = readingModeRegistry.getMode(modeId);
              if (!mode) return null;
              return (
                <QuickModeCard
                  key={modeId}
                  mode={mode}
                  isActive={modeId === currentModeId}
                  onPress={() => onSelect(modeId)}
                />
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

function QuickModeCard({
  mode,
  isActive,
  onPress,
}: {
  mode: ReadingMode;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.quickModeCard, isActive && styles.quickModeCardActive]}
    >
      <Ionicons
        name={mode.metadata.icon as any}
        size={24}
        color={isActive ? '#fff' : '#000'}
      />
      <Text style={[styles.quickModeText, isActive && styles.quickModeTextActive]}>
        {mode.metadata.name}
      </Text>
      {mode.metadata.isPremium && (
        <Ionicons name="star" size={12} color={isActive ? '#FFD700' : '#FFA500'} />
      )}
    </Pressable>
  );
}

function CategorySection({
  category,
  modes,
  currentModeId,
  favoriteModes,
  onSelect,
  onToggleFavorite,
  showPreview,
}: {
  category: ReadingModeCategory;
  modes: ReadingMode[];
  currentModeId?: string;
  favoriteModes: string[];
  onSelect: (modeId: string) => void;
  onToggleFavorite: (modeId: string) => void;
  showPreview: boolean;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={styles.categorySection}>
      <Pressable
        onPress={() => setExpanded(!expanded)}
        style={styles.categoryHeader}
      >
        <View style={styles.categoryTitleContainer}>
          <Ionicons
            name={readingModeRegistry.getCategoryIcon(category) as any}
            size={20}
            color="#000"
          />
          <Text style={styles.categoryTitle}>
            {readingModeRegistry.getCategoryDisplayName(category)}
          </Text>
          <Text style={styles.categoryCount}>({modes.length})</Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color="#666"
        />
      </Pressable>

      {expanded && (
        <View style={styles.categoryModes}>
          {modes.map((mode) => (
            <ModeListCard
              key={mode.metadata.id}
              mode={mode}
              isActive={mode.metadata.id === currentModeId}
              isFavorite={favoriteModes.includes(mode.metadata.id)}
              onSelect={onSelect}
              onToggleFavorite={onToggleFavorite}
              showPreview={showPreview}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function ModeListCard({
  mode,
  isActive,
  isFavorite,
  onSelect,
  onToggleFavorite,
  showPreview,
}: {
  mode: ReadingMode;
  isActive: boolean;
  isFavorite: boolean;
  onSelect: (modeId: string) => void;
  onToggleFavorite: (modeId: string) => void;
  showPreview: boolean;
}) {
  return (
    <Pressable
      onPress={() => onSelect(mode.metadata.id)}
      style={[styles.modeCard, isActive && styles.modeCardActive]}
    >
      <View style={styles.modeCardIcon}>
        <Ionicons
          name={mode.metadata.icon as any}
          size={32}
          color={isActive ? '#fff' : '#000'}
        />
      </View>

      <View style={styles.modeCardContent}>
        <View style={styles.modeCardHeader}>
          <Text style={[styles.modeCardTitle, isActive && styles.modeCardTitleActive]}>
            {mode.metadata.name}
          </Text>
          <View style={styles.modeCardBadges}>
            {mode.metadata.isPremium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={styles.premiumText}>PRO</Text>
              </View>
            )}
            {mode.metadata.isExperimental && (
              <View style={styles.experimentalBadge}>
                <Text style={styles.experimentalText}>BETA</Text>
              </View>
            )}
          </View>
        </View>

        <Text
          style={[styles.modeCardDescription, isActive && styles.modeCardDescriptionActive]}
          numberOfLines={2}
        >
          {mode.metadata.description}
        </Text>

        {showPreview && (
          <View style={styles.modePreview}>
            <Text style={styles.modePreviewText}>Preview animation here</Text>
          </View>
        )}
      </View>

      <Pressable
        onPress={() => onToggleFavorite(mode.metadata.id)}
        style={styles.favoriteButton}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={24}
          color={isFavorite ? '#ff4444' : isActive ? '#fff' : '#666'}
        />
      </Pressable>
    </Pressable>
  );
}

function ModeGridCard({
  mode,
  isActive,
  isFavorite,
  onSelect,
  onToggleFavorite,
}: {
  mode: ReadingMode;
  isActive: boolean;
  isFavorite: boolean;
  onSelect: (modeId: string) => void;
  onToggleFavorite: (modeId: string) => void;
}) {
  return (
    <Pressable
      onPress={() => onSelect(mode.metadata.id)}
      style={[styles.gridCard, isActive && styles.gridCardActive]}
    >
      <Pressable
        onPress={() => onToggleFavorite(mode.metadata.id)}
        style={styles.gridFavoriteButton}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={18}
          color={isFavorite ? '#ff4444' : '#666'}
        />
      </Pressable>

      <Ionicons
        name={mode.metadata.icon as any}
        size={40}
        color={isActive ? '#fff' : '#000'}
      />

      <Text
        style={[styles.gridCardTitle, isActive && styles.gridCardTitleActive]}
        numberOfLines={2}
      >
        {mode.metadata.name}
      </Text>

      {mode.metadata.isPremium && (
        <View style={styles.gridPremiumBadge}>
          <Ionicons name="star" size={10} color="#FFD700" />
        </View>
      )}
    </Pressable>
  );
}

// ============================================================================
// STYLES
// ============================================================================

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: height * 0.9,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  controls: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  viewToggle: {
    flexDirection: 'row',
    gap: 8,
  },
  viewToggleButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  viewToggleButtonActive: {
    backgroundColor: '#000',
  },
  quickAccess: {
    marginBottom: 16,
  },
  quickAccessSection: {
    marginBottom: 12,
  },
  quickAccessTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 20,
    marginBottom: 8,
  },
  quickModeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 20,
    gap: 6,
  },
  quickModeCardActive: {
    backgroundColor: '#000',
  },
  quickModeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  quickModeTextActive: {
    color: '#fff',
  },
  modeList: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
  },
  categoryTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryCount: {
    fontSize: 14,
    color: '#666',
  },
  categoryModes: {
    paddingTop: 8,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    gap: 12,
  },
  modeCardActive: {
    backgroundColor: '#000',
  },
  modeCardIcon: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeCardContent: {
    flex: 1,
  },
  modeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modeCardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  modeCardTitleActive: {
    color: '#fff',
  },
  modeCardBadges: {
    flexDirection: 'row',
    gap: 4,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 2,
  },
  premiumText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFA500',
  },
  experimentalBadge: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  experimentalText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#2196f3',
  },
  modeCardDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  modeCardDescriptionActive: {
    color: '#ccc',
  },
  modePreview: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  modePreviewText: {
    fontSize: 11,
    color: '#999',
  },
  favoriteButton: {
    padding: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  gridCard: {
    width: (width - 56) / 2,
    aspectRatio: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  gridCardActive: {
    backgroundColor: '#000',
  },
  gridCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },
  gridCardTitleActive: {
    color: '#fff',
  },
  gridFavoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
  },
  gridPremiumBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});
