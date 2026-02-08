/**
 * Reading Modes Demo Screen
 * Example implementation showing all 5 advanced reading modes
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../stores/settings-store';
import { useReadingModes, ReadingModeType } from '../hooks/useReadingModes';
import {
  SmartAutoSwitchReader,
  CustomModeBuilderUI,
  DualColumnReader,
  SpeedLadderReader,
  ZenReader,
} from '../components/reading-modes';

const DEMO_TEXT = `Speed reading is a valuable skill in the modern world. With practice, you can significantly increase your reading speed while maintaining comprehension.

The RSVP method eliminates eye movements by displaying words one at a time. This allows your brain to focus directly on processing each word without the need to scan across lines.

"I never thought I could read this fast!" Sarah exclaimed. She had just completed her first speed reading session.

Through regular practice, you can double your reading speed. It's recommended to practice at least fifteen minutes every day. Consistency is key to developing this skill.

As the sun set over the mountains, the sky blazed with colors. Orange, pink, and purple painted across the horizon in a magnificent display. The scene was breathtaking, filling observers with a sense of peace and wonder.`;

const DEMO_TRANSLATION = `Hızlı okuma, modern dünyada değerli bir beceridir. Pratik yaparak okuma hızınızı önemli ölçüde artırabilirsiniz.

RSVP yöntemi, kelimeleri tek tek göstererek göz hareketlerini ortadan kaldırır. Bu, beyninizin satırları taramaya gerek kalmadan doğrudan her kelimeyi işlemeye odaklanmasını sağlar.

"Bu kadar hızlı okuyabileceğimi hiç düşünmemiştim!" diye bağırdı Sarah. İlk hızlı okuma seansını yeni bitirmişti.

Düzenli pratik yaparak okuma hızınızı iki katına çıkarabilirsiniz. Her gün en az on beş dakika pratik yapmanız önerilir. Bu beceriyi geliştirmek için tutarlılık anahtardır.

Güneş dağların üzerinde batarken, gökyüzü renklerle parladı. Turuncu, pembe ve mor ufukta muhteşem bir görüntü oluşturdu. Manzara nefes kesiciydi ve gözlemcileri huzur ve hayranlık duygusuyla doldurdu.`;

export default function ReadingModesDemo() {
  const router = useRouter();
  const colors = useSettingsStore(s => s.colors);
  const { currentMode, setMode, customPresets, addCustomPreset } = useReadingModes();
  const [showModeSelector, setShowModeSelector] = useState(true);

  const modes = [
    {
      type: ReadingModeType.SMART_AUTO_SWITCH,
      name: 'Smart Auto-Switch',
      description: 'AI-driven mode switching based on content',
      icon: 'flash',
      color: '#FF6B6B',
    },
    {
      type: ReadingModeType.CUSTOM_MODE,
      name: 'Custom Mode Builder',
      description: 'Mix and match features from all modes',
      icon: 'construct',
      color: '#4ECDC4',
    },
    {
      type: ReadingModeType.DUAL_COLUMN,
      name: 'Dual Column',
      description: 'Side-by-side translation or comparison',
      icon: 'copy',
      color: '#95E1D3',
    },
    {
      type: ReadingModeType.SPEED_LADDER,
      name: 'Speed Ladder',
      description: 'Progressive WPM increase with monitoring',
      icon: 'trending-up',
      color: '#FFD93D',
    },
    {
      type: ReadingModeType.ZEN_READING,
      name: 'Zen Reading',
      description: 'Mindful reading with breathing exercises',
      icon: 'leaf',
      color: '#A8E6CF',
    },
  ];

  const handleModeSelect = (modeType: ReadingModeType) => {
    setMode(modeType);
    setShowModeSelector(false);
  };

  const handleComplete = () => {
    Alert.alert(
      'Reading Completed!',
      'Great job! You finished the demo.',
      [
        { text: 'Try Another Mode', onPress: () => setShowModeSelector(true) },
        { text: 'OK' },
      ]
    );
  };

  const renderModeSelector = () => (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>
          Advanced Reading Modes
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.scrollContent}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Select a reading mode to try
        </Text>

        {modes.map((mode) => (
          <TouchableOpacity
            key={mode.type}
            style={[styles.modeCard, { borderColor: colors.border }]}
            onPress={() => handleModeSelect(mode.type)}
          >
            <View style={[styles.modeIcon, { backgroundColor: mode.color + '20' }]}>
              <Ionicons name={mode.icon as any} size={32} color={mode.color} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeName, { color: colors.text }]}>
                {mode.name}
              </Text>
              <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                {mode.description}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
          </TouchableOpacity>
        ))}

        {/* Custom Presets */}
        {customPresets.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Custom Modes
            </Text>
            {customPresets.map((preset) => (
              <TouchableOpacity
                key={preset.id}
                style={[styles.presetCard, { borderColor: colors.border }]}
                onPress={() => {
                  // Load custom preset
                  handleModeSelect(ReadingModeType.CUSTOM_MODE);
                }}
              >
                <Ionicons name={preset.icon as any} size={24} color={colors.primary} />
                <View style={styles.presetInfo}>
                  <Text style={[styles.presetName, { color: colors.text }]}>
                    {preset.name}
                  </Text>
                  <Text style={[styles.presetFeatures, { color: colors.textSecondary }]}>
                    {preset.features.filter(f => f.enabled).length} features active
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={24} color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            These modes demonstrate advanced reading techniques. In a real app, you'd
            load actual book content instead of demo text.
          </Text>
        </View>
      </ScrollView>
    </View>
  );

  const renderActiveMode = () => {
    const currentModeInfo = modes.find(m => m.type === currentMode);

    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ headerShown: false }} />

        {/* Mode Header */}
        <View style={styles.activeHeader}>
          <TouchableOpacity onPress={() => setShowModeSelector(true)}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.activeHeaderCenter}>
            <Ionicons
              name={currentModeInfo?.icon as any}
              size={24}
              color={currentModeInfo?.color}
            />
            <Text style={[styles.activeTitle, { color: colors.text }]}>
              {currentModeInfo?.name}
            </Text>
          </View>
          <View style={{ width: 28 }} />
        </View>

        {/* Render Selected Mode */}
        <View style={styles.modeContainer}>
          {currentMode === ReadingModeType.SMART_AUTO_SWITCH && (
            <SmartAutoSwitchReader
              text={DEMO_TEXT}
              baseWPM={250}
              onComplete={handleComplete}
            />
          )}

          {currentMode === ReadingModeType.CUSTOM_MODE && (
            <CustomModeBuilderUI
              onSave={(preset) => {
                addCustomPreset(preset);
                Alert.alert('Success', `Custom mode "${preset.name}" saved!`);
                setShowModeSelector(true);
              }}
              onCancel={() => setShowModeSelector(true)}
            />
          )}

          {currentMode === ReadingModeType.DUAL_COLUMN && (
            <DualColumnReader
              leftText={DEMO_TEXT}
              rightText={DEMO_TRANSLATION}
              leftTitle="English"
              rightTitle="Turkish"
            />
          )}

          {currentMode === ReadingModeType.SPEED_LADDER && (
            <SpeedLadderReader
              text={DEMO_TEXT}
              startWPM={200}
              targetWPM={400}
              onComplete={handleComplete}
            />
          )}

          {currentMode === ReadingModeType.ZEN_READING && (
            <ZenReader
              text={DEMO_TEXT}
              onComplete={handleComplete}
            />
          )}
        </View>
      </View>
    );
  };

  return showModeSelector ? renderModeSelector() : renderActiveMode();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
    gap: 16,
  },
  modeIcon: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeInfo: {
    flex: 1,
  },
  modeName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  modeDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 16,
  },
  presetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  presetInfo: {
    flex: 1,
  },
  presetName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  presetFeatures: {
    fontSize: 12,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  activeHeaderCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activeTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modeContainer: {
    flex: 1,
  },
});
