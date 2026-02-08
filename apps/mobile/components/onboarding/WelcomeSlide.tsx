import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

const { width } = Dimensions.get('window');

export interface SlideData {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
}

interface WelcomeSlideProps {
  slide: SlideData;
}

export const SLIDES: SlideData[] = [
  {
    icon: 'flash',
    iconColor: '',
    iconBg: '',
    title: 'Hızlı Oku',
    description:
      'RSVP teknolojisi ile okuma hızınızı 2-3 katına çıkarın. Kelimeler odak noktanıza gelir, gözleriniz sabit kalır.',
  },
  {
    icon: 'analytics',
    iconColor: '#4CAF50',
    iconBg: '#E8F5E9',
    title: 'Anla ve Geliş',
    description:
      'Quiz sistemi ile okuduğunuzu ne kadar anladığınızı ölçün. Detaylı istatistiklerle gelişiminizi takip edin.',
  },
  {
    icon: 'document-text',
    iconColor: '#3182CE',
    iconBg: '#EBF8FF',
    title: 'PDF Yükle, Her Yerde Oku',
    description:
      'PDF, EPUB ve TXT dosyalarınızı yükleyin. Kendi kitaplarınızı hızlı okuma modunda deneyimleyin.',
  },
];

export function WelcomeSlide({ slide }: WelcomeSlideProps) {
  const colors = useSettingsStore((s) => s.colors);
  const resolvedIconColor = slide.iconColor || colors.primary;
  const resolvedIconBg = slide.iconBg || colors.primaryLight;
  return (
    <View style={[styles.container, { width }]}>
      <View style={[styles.iconContainer, { backgroundColor: resolvedIconBg }]}>
        <Ionicons name={slide.icon} size={56} color={resolvedIconColor} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{slide.title}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>{slide.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  iconContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
});
