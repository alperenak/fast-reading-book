import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FeatureComparison } from '../components/monetization/FeatureComparison';
import { PricingCard } from '../components/monetization/PricingCard';
import { usePurchases } from '../hooks/usePurchases';
import { useSettingsStore } from '../stores/settings-store';

type PlanId = 'monthly' | 'yearly' | 'lifetime';

interface PlanInfo {
  id: PlanId;
  title: string;
  price: string;
  period: string;
  badge?: string;
  savings?: string;
  isRecommended?: boolean;
}

const PLANS: PlanInfo[] = [
  {
    id: 'monthly',
    title: 'Aylık',
    price: '₺49,99',
    period: '/ ay',
  },
  {
    id: 'yearly',
    title: 'Yıllık',
    price: '₺349,99',
    period: '/ yıl',
    badge: 'En Avantajlı',
    savings: '%42 tasarruf',
    isRecommended: true,
  },
  {
    id: 'lifetime',
    title: 'Ömür Boyu',
    price: '₺999,99',
    period: 'tek seferlik',
  },
];

export default function PaywallScreen() {
  const router = useRouter();
  const { packages, purchasing, error, purchase, restore } = usePurchases();
  const colors = useSettingsStore((s) => s.colors);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('yearly');

  const handlePurchase = async () => {
    // In production, match selectedPlan to the actual RevenueCat package
    const pkg = packages.find((p) =>
      p.identifier.toLowerCase().includes(selectedPlan)
    );
    if (pkg) {
      await purchase(pkg);
    }
  };

  const handleRestore = async () => {
    await restore();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.closeBtn, { backgroundColor: colors.surfaceSecondary }]}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <View style={[styles.proBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="star" size={20} color="#fff" />
            <Text style={styles.proBadgeText}>PRO</Text>
          </View>
          <Text style={[styles.heroTitle, { color: colors.text }]}>Sınırsız Okuma Deneyimi</Text>
          <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
            Tüm özelliklere erişin, sınırsız okuyun
          </Text>
        </View>

        {/* Feature Comparison */}
        <FeatureComparison />

        {/* Pricing Cards */}
        <View style={styles.pricingSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Plan Seçin</Text>
          <View style={styles.plans}>
            {PLANS.map((plan) => (
              <PricingCard
                key={plan.id}
                title={plan.title}
                price={plan.price}
                period={plan.period}
                badge={plan.badge}
                savings={plan.savings}
                isRecommended={plan.isRecommended}
                isSelected={selectedPlan === plan.id}
                onSelect={() => setSelectedPlan(plan.id)}
              />
            ))}
          </View>
        </View>

        {error && (
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        )}

        {/* Purchase Button */}
        <TouchableOpacity
          style={[styles.purchaseBtn, { backgroundColor: colors.primary }, purchasing && styles.purchaseBtnDisabled]}
          onPress={handlePurchase}
          disabled={purchasing}
          activeOpacity={0.8}
        >
          <Text style={styles.purchaseBtnText}>
            {purchasing ? 'İşleniyor...' : 'Satın Al'}
          </Text>
        </TouchableOpacity>

        {/* Restore */}
        <TouchableOpacity
          style={styles.restoreBtn}
          onPress={handleRestore}
          disabled={purchasing}
        >
          <Text style={[styles.restoreText, { color: colors.textTertiary }]}>Satın Alımları Geri Yükle</Text>
        </TouchableOpacity>

        {/* Legal */}
        <Text style={[styles.legal, { color: colors.textTertiary }]}>
          Ödeme Apple/Google hesabınızdan tahsil edilecektir.
          Abonelikler otomatik olarak yenilenir.
          İstediğiniz zaman iptal edebilirsiniz.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
    gap: 24,
  },
  hero: {
    alignItems: 'center',
    gap: 8,
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 4,
  },
  proBadgeText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  pricingSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  plans: {
    gap: 10,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  purchaseBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  purchaseBtnDisabled: {
    opacity: 0.6,
  },
  purchaseBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  restoreBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  restoreText: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  legal: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});
