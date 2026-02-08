import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReadingMode, ReadingModeCategory, ConfigFieldType, TokenRenderContext } from '../types';

export const SmartAutoSwitch: ReadingMode = {
  metadata: {
    id: 'smart_auto_switch',
    name: 'Akıllı Otomatik',
    description: 'AI-driven mode that adapts display based on content',
    category: ReadingModeCategory.ADVANCED,
    icon: '🤖',
    isPremium: true,
    isExperimental: true,
    version: '1.0.0',
    tags: ['ai', 'adaptive', 'smart'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 30,
        min: 20,
        max: 48,
        step: 2,
      },
      {
        key: 'sensitivity',
        label: 'Duyarlılık',
        type: ConfigFieldType.SELECT,
        defaultValue: 'medium',
        options: [
          { label: 'Düşük', value: 'low' },
          { label: 'Orta', value: 'medium' },
          { label: 'Yüksek', value: 'high' },
        ],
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
        key: 'showModeIndicator',
        label: 'Mod Göstergesi',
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
    const { token: currentToken, tokens: allTokens, config } = context;
    const fontSize = config.fontSize || 30;
    const textColor = config.textColor || '#000000';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const accentColor = config.accentColor || '#FF6B35';
    const showModeIndicator = config.showModeIndicator !== false;

    // Detect content type
    const text = currentToken?.cleaned_text || '';
    let contentType = 'Normal';
    let badgeColor = '#9E9E9E';

    // Dialogue detection
    if (text.includes('"') || text.includes("'") || text.includes('—') || text.includes('–')) {
      contentType = 'Diyalog';
      badgeColor = '#2196F3';
    }
    // Action detection
    else {
      const actionWords = ['koş', 'koştu', 'atla', 'atladı', 'vur', 'vurdu', 'git', 'gitti', 'gel', 'geldi', 'al', 'aldı', 'bırak', 'bıraktı'];
      const lowerText = text.toLowerCase();
      if (text.length <= 8 && actionWords.some(word => lowerText.includes(word))) {
        contentType = 'Aksiyon';
        badgeColor = '#FF5722';
      }
      // Description detection
      else if (text.length > 10) {
        contentType = 'Betimleme';
        badgeColor = '#4CAF50';
      }
    }

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      },
      modeIndicator: {
        position: 'absolute',
        top: 60,
        right: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        backgroundColor: badgeColor,
      },
      modeText: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: '600',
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
        {showModeIndicator && (
          <View style={styles.modeIndicator}>
            <Text style={styles.modeText}>{contentType}</Text>
          </View>
        )}

        <View style={styles.wordContainer}>
          <Text style={styles.word}>{text}</Text>
        </View>
      </View>
    );
  },
};
