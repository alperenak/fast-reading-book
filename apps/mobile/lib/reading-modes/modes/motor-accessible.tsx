import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  ReadingMode,
  ReadingModeCategory,
  ConfigFieldType,
  TokenRenderContext,
} from '../types';

export const MotorAccessible: ReadingMode = {
  metadata: {
    id: 'motor_accessible',
    name: 'Motor Erişilebilir',
    description: 'Motor becerileri kısıtlı kullanıcılar için büyük hedefli mod',
    category: ReadingModeCategory.ACCESSIBILITY,
    icon: 'hand-left-outline',
    isPremium: false,
    isExperimental: false,
    version: '1.0.0',
    tags: ['accessibility', 'motor', 'large-targets'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        min: 24,
        max: 64,
        step: 4,
        defaultValue: 40,
        unit: 'px',
      },
      {
        key: 'targetSize',
        label: 'Hedef Boyutu',
        type: ConfigFieldType.SLIDER,
        min: 48,
        max: 96,
        step: 4,
        defaultValue: 64,
        unit: 'px',
      },
      {
        key: 'autoScrollSpeed',
        label: 'Otomatik Kaydırma Hızı',
        type: ConfigFieldType.SLIDER,
        min: 50,
        max: 300,
        step: 10,
        defaultValue: 100,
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
        key: 'accentColor',
        label: 'Vurgu Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B35',
      },
      {
        key: 'showLargeControls',
        label: 'Büyük Kontrolleri Göster',
        type: ConfigFieldType.BOOLEAN,
        defaultValue: true,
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
    const { token, config } = context;

    const fontSize = config.fontSize || 40;
    const targetSize = config.targetSize || 64;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const accentColor = config.accentColor || '#FF6B35';
    const showLargeControls = config.showLargeControls !== false;

    return (
      <View style={[styles.container, { backgroundColor }]}>
        {/* Word display with extra padding */}
        <View style={styles.wordContainer}>
          <Text
            style={[
              styles.word,
              {
                fontSize,
                color: textColor,
              },
            ]}
          >
            {token.cleaned_text}
          </Text>
        </View>

        {/* Large controls */}
        {showLargeControls && (
          <View style={styles.controlsContainer}>
            {/* Back button (Yellow) */}
            <TouchableOpacity
              style={[
                styles.controlButton,
                {
                  width: targetSize,
                  height: targetSize,
                  backgroundColor: '#FFC107',
                },
              ]}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Text style={styles.controlIcon}>◀</Text>
            </TouchableOpacity>

            {/* Play button (Green) */}
            <TouchableOpacity
              style={[
                styles.controlButton,
                {
                  width: targetSize,
                  height: targetSize,
                  backgroundColor: '#4CAF50',
                },
              ]}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Text style={styles.controlIcon}>▶</Text>
            </TouchableOpacity>

            {/* Stop button (Red) */}
            <TouchableOpacity
              style={[
                styles.controlButton,
                {
                  width: targetSize,
                  height: targetSize,
                  backgroundColor: '#F44336',
                },
              ]}
              onPress={() => {}}
              activeOpacity={0.7}
            >
              <Text style={styles.controlIcon}>■</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  wordContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  word: {
    textAlign: 'center',
    fontWeight: '600',
    fontFamily: 'System',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    paddingBottom: 20,
  },
  controlButton: {
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  controlIcon: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
