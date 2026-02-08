import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReadingMode, ReadingModeCategory, ConfigFieldType, TokenRenderContext } from '../types';

export const SpeedLadder: ReadingMode = {
  metadata: {
    id: 'speed_ladder',
    name: 'Hız Merdiveni',
    description: 'Progressively increases reading speed over time to build skills',
    category: ReadingModeCategory.ADVANCED,
    icon: '📊',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['progressive', 'training', 'adaptive'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 32,
        min: 20,
        max: 48,
        step: 2,
      },
      {
        key: 'startWpm',
        label: 'Başlangıç Hızı (KPD)',
        type: ConfigFieldType.SLIDER,
        defaultValue: 200,
        min: 100,
        max: 400,
        step: 10,
      },
      {
        key: 'maxWpm',
        label: 'Maksimum Hız (KPD)',
        type: ConfigFieldType.SLIDER,
        defaultValue: 500,
        min: 200,
        max: 800,
        step: 10,
      },
      {
        key: 'incrementPercent',
        label: 'Artış Yüzdesi (%)',
        type: ConfigFieldType.SLIDER,
        defaultValue: 10,
        min: 5,
        max: 25,
        step: 1,
      },
      {
        key: 'intervalSeconds',
        label: 'Artış Aralığı (saniye)',
        type: ConfigFieldType.SLIDER,
        defaultValue: 120,
        min: 30,
        max: 300,
        step: 10,
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#000000',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'ladderColor',
        label: 'Merdiven Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#4CAF50',
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: false,
    requiresScrollView: false,
    supportsMultipleTokens: false,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: true,
  },

  hooks: {},

  render: (context: TokenRenderContext) => {
    const { token: currentToken, config, playbackState } = context;
    const elapsedTime = playbackState?.elapsedTime ?? 0;
    const fontSize = config.fontSize || 32;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const ladderColor = config.ladderColor || '#4CAF50';
    const startWpm = config.startWpm || 200;
    const maxWpm = config.maxWpm || 500;
    const incrementPercent = config.incrementPercent || 10;
    const intervalSeconds = config.intervalSeconds || 120;

    // Calculate current speed level
    const intervalsElapsed = Math.floor(elapsedTime / intervalSeconds);
    const multiplier = Math.pow(1 + incrementPercent / 100, intervalsElapsed);
    const currentWpm = Math.min(startWpm * multiplier, maxWpm);
    const currentLevel = intervalsElapsed + 1;

    // Calculate total levels
    const totalLevels = Math.ceil(Math.log(maxWpm / startWpm) / Math.log(1 + incrementPercent / 100));
    const maxSteps = Math.min(totalLevels, 5);

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      },
      levelContainer: {
        position: 'absolute',
        top: 60,
        alignItems: 'center',
      },
      levelText: {
        fontSize: 16,
        color: textColor,
        opacity: 0.7,
        marginBottom: 12,
      },
      stepsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      },
      stepIndicator: {
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: ladderColor,
      },
      stepActive: {
        backgroundColor: ladderColor,
      },
      stepInactive: {
        backgroundColor: 'transparent',
      },
      arrow: {
        fontSize: 18,
        color: ladderColor,
        marginLeft: 4,
      },
      wordContainer: {
        alignItems: 'center',
        justifyContent: 'center',
      },
      word: {
        fontSize,
        color: textColor,
        fontWeight: '500',
        textAlign: 'center',
      },
    });

    return (
      <View style={styles.container}>
        <View style={styles.levelContainer}>
          <Text style={styles.levelText}>
            Seviye {currentLevel} • {Math.round(currentWpm)} KPD
          </Text>
          <View style={styles.stepsContainer}>
            {Array.from({ length: maxSteps }).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.stepIndicator,
                  index < currentLevel ? styles.stepActive : styles.stepInactive,
                ]}
              />
            ))}
            {currentWpm < maxWpm && <Text style={styles.arrow}>↑</Text>}
          </View>
        </View>

        <View style={styles.wordContainer}>
          <Text style={styles.word}>{currentToken?.cleaned_text || ''}</Text>
        </View>
      </View>
    );
  },
};
