import { useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { WelcomeSlide, SLIDES } from '../components/onboarding/WelcomeSlide';
import { GoalSelector } from '../components/onboarding/GoalSelector';
import { useOnboardingStore } from '../stores/onboarding-store';
import { useSettingsStore } from '../stores/settings-store';

const { width } = Dimensions.get('window');

type OnboardingStep = 'slides' | 'goal';

export default function OnboardingScreen() {
  const router = useRouter();
  const setCompleted = useOnboardingStore((s) => s.setCompleted);
  const setDailyGoal = useSettingsStore((s) => s.setDailyGoal);
  const colors = useSettingsStore((s) => s.colors);

  const [step, setStep] = useState<OnboardingStep>('slides');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState(1000);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      const nextIndex = currentSlide + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentSlide(nextIndex);
    } else {
      setStep('goal');
    }
  };

  const handleSkip = () => {
    setStep('goal');
  };

  const handleFinish = () => {
    setDailyGoal(selectedGoal);
    setCompleted();
    router.replace('/(tabs)');
  };

  if (step === 'goal') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]}>
        <View style={styles.goalContainer}>
          <GoalSelector selectedGoal={selectedGoal} onSelect={setSelectedGoal} />
        </View>

        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={handleFinish}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryBtnText}>Başlayalım</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]}>
      {/* Skip button */}
      <View style={styles.skipRow}>
        <TouchableOpacity onPress={handleSkip}>
          <Text style={[styles.skipText, { color: colors.textTertiary }]}>Atla</Text>
        </TouchableOpacity>
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={({ item }) => <WelcomeSlide slide={item} />}
        keyExtractor={(_, i) => i.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentSlide(index);
        }}
        style={styles.slides}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, { backgroundColor: colors.border }, i === currentSlide && [styles.dotActive, { backgroundColor: colors.primary }]]}
          />
        ))}
      </View>

      {/* Bottom */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryBtnText}>
            {currentSlide === SLIDES.length - 1 ? 'Devam' : 'İleri'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  skipRow: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  slides: {
    flex: 1,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
  },
  goalContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  bottomBar: {
    padding: 20,
    paddingBottom: 8,
  },
  primaryBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
