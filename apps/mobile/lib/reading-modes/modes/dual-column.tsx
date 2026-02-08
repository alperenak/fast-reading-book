import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { RSVPToken } from '@fastread/shared';
import { ReadingMode, ReadingModeCategory, ConfigFieldType, TokenRenderContext } from '../types';

export const DualColumn: ReadingMode = {
  metadata: {
    id: 'dual_column',
    name: 'Çift Sütun',
    description: 'Side-by-side text display for comparison or translation',
    category: ReadingModeCategory.ADVANCED,
    icon: '⚖️',
    isPremium: true,
    isExperimental: false,
    version: '1.0.0',
    tags: ['dual', 'comparison', 'translation'],
  },

  configSchema: {
    fields: [
      {
        key: 'fontSize',
        label: 'Font Boyutu',
        type: ConfigFieldType.SLIDER,
        defaultValue: 16,
        min: 14,
        max: 28,
        step: 2,
      },
      {
        key: 'textColor',
        label: 'Metin Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#333333',
      },
      {
        key: 'backgroundColor',
        label: 'Arka Plan Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FFFFFF',
      },
      {
        key: 'dividerColor',
        label: 'Ayırıcı Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#E0E0E0',
      },
      {
        key: 'leftColumnLabel',
        label: 'Sol Sütun Etiketi',
        type: ConfigFieldType.SELECT,
        defaultValue: 'Orijinal',
        options: [
          { label: 'Orijinal', value: 'Orijinal' },
          { label: 'Sol', value: 'Sol' },
        ],
      },
      {
        key: 'rightColumnLabel',
        label: 'Sağ Sütun Etiketi',
        type: ConfigFieldType.SELECT,
        defaultValue: 'Çeviri',
        options: [
          { label: 'Çeviri', value: 'Çeviri' },
          { label: 'Sağ', value: 'Sağ' },
        ],
      },
      {
        key: 'highlightColor',
        label: 'Vurgulama Rengi',
        type: ConfigFieldType.COLOR,
        defaultValue: '#FF6B3530',
      },
    ],
  },

  capabilities: {
    supportsVariableSpeed: true,
    supportsSeek: true,
    supportsTokenNavigation: true,
    requiresGestures: false,
    requiresScrollView: true,
    supportsMultipleTokens: true,
    supportsCustomFonts: true,
    supportsTheming: true,
    supportsHaptics: false,
  },

  hooks: {},

  render: (context: TokenRenderContext) => {
    const { token: currentToken, tokens: allTokens, index: currentIndex, config } = context;
    const fontSize = config.fontSize || 16;
    const textColor = config.textColor || '#333333';
    const backgroundColor = config.backgroundColor || '#FFFFFF';
    const dividerColor = config.dividerColor || '#E0E0E0';
    const leftColumnLabel = config.leftColumnLabel || 'Orijinal';
    const rightColumnLabel = config.rightColumnLabel || 'Çeviri';
    const highlightColor = config.highlightColor || '#FF6B3530';

    // Get context around current word (5 words before and after)
    const contextTokens = allTokens?.slice(
      Math.max(0, currentIndex - 5),
      Math.min(allTokens.length, currentIndex + 6)
    ) || [];

    const styles = StyleSheet.create({
      container: {
        flex: 1,
        backgroundColor,
      },
      header: {
        flexDirection: 'row',
        borderBottomWidth: 2,
        borderBottomColor: dividerColor,
        paddingVertical: 12,
        paddingHorizontal: 16,
      },
      headerColumn: {
        flex: 1,
        alignItems: 'center',
      },
      headerText: {
        fontSize: 14,
        fontWeight: '600',
        color: textColor,
        opacity: 0.7,
      },
      divider: {
        width: 1,
        backgroundColor: dividerColor,
      },
      content: {
        flex: 1,
        flexDirection: 'row',
      },
      column: {
        flex: 1,
        padding: 20,
      },
      columnText: {
        fontSize,
        color: textColor,
        lineHeight: fontSize * 1.8,
      },
      highlightedWord: {
        backgroundColor: highlightColor,
        paddingHorizontal: 2,
      },
      placeholder: {
        fontSize,
        color: textColor,
        opacity: 0.3,
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: 40,
      },
    });

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerColumn}>
            <Text style={styles.headerText}>{leftColumnLabel}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.headerColumn}>
            <Text style={styles.headerText}>{rightColumnLabel}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <ScrollView style={styles.column} showsVerticalScrollIndicator={false}>
            <Text style={styles.columnText}>
              {contextTokens.map((t: RSVPToken, idx: number) => {
                const isCurrentWord = t.index === currentToken?.index;
                return (
                  <Text
                    key={t.index}
                    style={isCurrentWord ? styles.highlightedWord : undefined}
                  >
                    {t.cleaned_text}{idx < contextTokens.length - 1 ? ' ' : ''}
                  </Text>
                );
              })}
            </Text>
          </ScrollView>

          <View style={styles.divider} />

          <View style={styles.column}>
            <Text style={styles.placeholder}>
              {rightColumnLabel} için içerik yakında...
            </Text>
          </View>
        </View>
      </View>
    );
  },
};
