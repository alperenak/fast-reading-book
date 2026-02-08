import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBooks } from '../../hooks/useBooks';
import { useUserUploads } from '../../hooks/useUserUploads';
import { useLibraryStore, LibraryTab, DifficultyFilter } from '../../stores/library-store';
import { useSettingsStore } from '../../stores/settings-store';
import { CatalogList } from '../../components/library/CatalogList';
import { UserUploadsList } from '../../components/library/UserUploadsList';
import { SearchBar } from '../../components/library/SearchBar';
import { CategoryFilter } from '../../components/library/CategoryFilter';

const CATEGORIES = [
  { slug: null, label: 'Tümü' },
  { slug: 'egitim', label: 'Eğitim' },
  { slug: 'edebiyat', label: 'Edebiyat' },
  { slug: 'kisisel-gelisim', label: 'Kişisel Gelişim' },
  { slug: 'bilim', label: 'Bilim' },
  { slug: 'tarih', label: 'Tarih' },
  { slug: 'felsefe', label: 'Felsefe' },
  { slug: 'teknoloji', label: 'Teknoloji' },
  { slug: 'saglik', label: 'Sağlık' },
];

const DIFFICULTIES: { key: DifficultyFilter; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'beginner', label: 'Başlangıç' },
  { key: 'intermediate', label: 'Orta' },
  { key: 'advanced', label: 'İleri' },
];

const TABS: { key: LibraryTab; label: string; icon: string }[] = [
  { key: 'catalog', label: 'Katalog', icon: 'library-outline' },
  { key: 'uploads', label: 'Yüklemelerim', icon: 'cloud-upload-outline' },
];

export default function LibraryScreen() {
  const {
    books, isLoading, viewMode, selectedCategory, selectedDifficulty,
    searchQuery, hasMore,
    setViewMode, setSelectedCategory, setSelectedDifficulty, setSearchQuery,
    clearFilters, activeFilterCount, refresh, loadMore,
  } = useBooks();

  const { uploads, isLoading: uploadsLoading, refresh: refreshUploads, deleteUpload } = useUserUploads();
  const { activeTab, setActiveTab } = useLibraryStore();
  const colors = useSettingsStore((s) => s.colors);
  const insets = useSafeAreaInsets();

  const filterCount = activeFilterCount();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
      {/* Tab Switcher */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, { backgroundColor: colors.surfaceSecondary }, active && { backgroundColor: colors.primaryLight }]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Ionicons
                name={tab.icon as any}
                size={18}
                color={active ? colors.primary : colors.textTertiary}
              />
              <Text style={[styles.tabText, { color: colors.textTertiary }, active && { color: colors.primary, fontWeight: '600' }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab === 'catalog' ? (
        <View style={styles.catalogContainer}>
          {/* Search Bar */}
          <SearchBar value={searchQuery} onSearch={setSearchQuery} />

          {/* Category Filter */}
          <CategoryFilter
            categories={CATEGORIES}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          {/* Difficulty Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.difficultyRow}
            style={styles.difficultyScroll}
          >
            {DIFFICULTIES.map((d) => {
              const active = selectedDifficulty === d.key;
              return (
                <TouchableOpacity
                  key={d.key}
                  style={[styles.diffChip, { borderColor: colors.border, backgroundColor: colors.surface }, active && { backgroundColor: colors.text, borderColor: colors.text }]}
                  onPress={() => setSelectedDifficulty(d.key)}
                >
                  <Text style={[styles.diffChipText, { color: colors.textTertiary }, active && { color: colors.surface }]}>
                    {d.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Toolbar */}
          <View style={styles.toolbar}>
            <Text style={[styles.resultCount, { color: colors.textTertiary }]}>
              {books.length} kitap
              {filterCount > 0 && (
                <Text style={[styles.filterBadge, { color: colors.primary }]}>{' '}· {filterCount} filtre aktif</Text>
              )}
            </Text>
            <View style={styles.toolbarRight}>
              {filterCount > 0 && (
                <TouchableOpacity onPress={clearFilters} style={[styles.clearBtn, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name="close-circle" size={16} color={colors.primary} />
                  <Text style={[styles.clearBtnText, { color: colors.primary }]}>Temizle</Text>
                </TouchableOpacity>
              )}
              <View style={styles.viewToggle}>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'grid' && { backgroundColor: colors.primaryLight }]}
                  onPress={() => setViewMode('grid')}
                >
                  <Ionicons name="grid" size={18} color={viewMode === 'grid' ? colors.primary : colors.textTertiary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'list' && { backgroundColor: colors.primaryLight }]}
                  onPress={() => setViewMode('list')}
                >
                  <Ionicons name="list" size={18} color={viewMode === 'list' ? colors.primary : colors.textTertiary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Book List */}
          <CatalogList
            books={books}
            viewMode={viewMode}
            isLoading={isLoading}
            hasMore={hasMore}
            onRefresh={refresh}
            onLoadMore={loadMore}
          />
        </View>
      ) : (
        <UserUploadsList
          uploads={uploads}
          isLoading={uploadsLoading}
          onRefresh={refreshUploads}
          onDelete={deleteUpload}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  catalogContainer: { flex: 1 },
  // Tabs
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  // Difficulty
  difficultyScroll: { flexGrow: 0, flexShrink: 0, height: 36 },
  difficultyRow: { paddingHorizontal: 12, paddingBottom: 4, gap: 6 },
  diffChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  diffChipText: { fontSize: 12, fontWeight: '500' },
  // Toolbar
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  resultCount: { fontSize: 13 },
  filterBadge: { fontWeight: '600' },
  toolbarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  clearBtnText: { fontSize: 12, fontWeight: '600' },
  viewToggle: { flexDirection: 'row', gap: 4 },
  toggleBtn: {
    padding: 6,
    borderRadius: 8,
  },
});
