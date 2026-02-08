import { StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';
import { useSettingsStore } from '../../stores/settings-store';

interface CategoryFilterProps {
  categories: { slug: string | null; label: string }[];
  selected: string | null;
  onSelect: (slug: string | null) => void;
}

export function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  const colors = useSettingsStore((s) => s.colors);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}
    >
      {categories.map((cat) => {
        const active = selected === cat.slug;
        return (
          <TouchableOpacity
            key={cat.slug || 'all'}
            style={[styles.chip, { borderColor: colors.border, backgroundColor: colors.surface }, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
            onPress={() => onSelect(cat.slug)}
          >
            <Text style={[styles.chipText, { color: colors.textSecondary }, active && { color: "#fff" }]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 0, height: 40 },
  row: { paddingHorizontal: 12, paddingBottom: 6, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '500' },
});
