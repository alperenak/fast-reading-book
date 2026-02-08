import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface PricingCardProps {
  title: string;
  price: string;
  period: string;
  badge?: string;
  savings?: string;
  isRecommended?: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export function PricingCard({
  title,
  price,
  period,
  badge,
  savings,
  isRecommended,
  isSelected,
  onSelect,
}: PricingCardProps) {
  const colors = useSettingsStore((s) => s.colors);
  return (
    <TouchableOpacity
      style={[
        styles.card,
        { borderColor: colors.border },
        isSelected && { borderColor: colors.primary, backgroundColor: colors.primaryLight },
        isRecommended && { borderColor: colors.primary },
      ]}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      {badge && (
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}

      <View style={styles.radioRow}>
        <View style={[styles.radio, { borderColor: colors.border }, isSelected && { borderColor: colors.primary }]}>
          {isSelected && <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />}
        </View>
        <Text style={[styles.title, { color: colors.text }, isSelected && { color: colors.primary }]}>{title}</Text>
      </View>

      <View style={styles.priceRow}>
        <Text style={[styles.price, { color: colors.text }, isSelected && { color: colors.primary }]}>{price}</Text>
        <Text style={[styles.period, { color: colors.textTertiary }]}>{period}</Text>
      </View>

      {savings && (
        <Text style={[styles.savings, { color: colors.success }]}>{savings}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 2,
    padding: 16,
    position: 'relative',
    gap: 6,
  },
  cardSelected: {
  },
  cardRecommended: {
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: 14,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  titleSelected: {
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    paddingLeft: 30,
  },
  price: {
    fontSize: 22,
    fontWeight: '800',
  },
  priceSelected: {
  },
  period: {
    fontSize: 13,
  },
  savings: {
    fontSize: 12,
    fontWeight: '600',
    paddingLeft: 30,
  },
});
