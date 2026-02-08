/**
 * Dual-Column Reader Component
 * Side-by-side text display with synchronized scrolling
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';
import { tokenizeText } from '../../lib/rsvp/tokenizer';
import {
  DualColumnEngine,
  DualColumnType,
  DualColumnContent,
} from '../../lib/reading-modes/dual-column';
import { RSVPToken } from '@fastread/shared';

interface Props {
  leftText: string;
  rightText: string;
  leftTitle?: string;
  rightTitle?: string;
  type?: DualColumnType;
}

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 60) / 2; // Account for padding and divider

export function DualColumnReader({
  leftText,
  rightText,
  leftTitle = 'Original',
  rightTitle = 'Translation',
  type = DualColumnType.TRANSLATION,
}: Props) {
  const colors = useSettingsStore(s => s.colors);
  const fontSize = useSettingsStore(s => s.fontSize);

  const [engine] = useState(() => new DualColumnEngine({ type }));
  const [leftTokens, setLeftTokens] = useState<RSVPToken[]>([]);
  const [rightTokens, setRightTokens] = useState<RSVPToken[]>([]);
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [activeColumn, setActiveColumn] = useState<'left' | 'right' | 'both'>('both');
  const [currentLeftIndex, setCurrentLeftIndex] = useState(0);
  const [currentRightIndex, setCurrentRightIndex] = useState(0);

  const leftScrollRef = useRef<ScrollView>(null);
  const rightScrollRef = useRef<ScrollView>(null);
  const isScrollingSynced = useRef(false);

  useEffect(() => {
    const leftParsed = tokenizeText(leftText);
    const rightParsed = tokenizeText(rightText);

    setLeftTokens(leftParsed);
    setRightTokens(rightParsed);

    const alignmentMap = engine.createSentenceAlignmentMap(leftParsed, rightParsed);

    const content: DualColumnContent = {
      leftText,
      rightText,
      leftTokens: leftParsed,
      rightTokens: rightParsed,
      alignmentMap,
    };

    engine.setContent(content);
  }, [leftText, rightText]);

  const handleLeftTokenPress = useCallback((index: number) => {
    setCurrentLeftIndex(index);
    engine.updateLeftPosition(index);

    if (syncEnabled) {
      const syncedRightIndex = engine.syncLeftToRight(index);
      setCurrentRightIndex(syncedRightIndex);
    }
  }, [syncEnabled]);

  const handleRightTokenPress = useCallback((index: number) => {
    setCurrentRightIndex(index);
    engine.updateRightPosition(index);

    if (syncEnabled) {
      const syncedLeftIndex = engine.syncRightToLeft(index);
      setCurrentLeftIndex(syncedLeftIndex);
    }
  }, [syncEnabled]);

  const toggleSync = useCallback(() => {
    setSyncEnabled(prev => !prev);
    engine.toggleSyncScroll();
  }, []);

  const renderToken = (token: RSVPToken, index: number, isLeft: boolean) => {
    const isCurrent = isLeft
      ? index === currentLeftIndex
      : index === currentRightIndex;

    const isAligned = (() => {
      if (isLeft) {
        const aligned = engine.getSyncState().rightIndex;
        const alignedIndices = engine.getAlignedTokens('left', index).aligned;
        return alignedIndices.some(t => t.index === aligned);
      } else {
        const aligned = engine.getSyncState().leftIndex;
        const alignedIndices = engine.getAlignedTokens('right', index).aligned;
        return alignedIndices.some(t => t.index === aligned);
      }
    })();

    return (
      <Text
        key={index}
        style={[
          styles.token,
          {
            color: colors.text,
            fontSize: fontSize * 0.6,
            backgroundColor: isCurrent
              ? colors.primary + '40'
              : isAligned && syncEnabled
              ? colors.primary + '20'
              : 'transparent',
          },
        ]}
        onPress={() => isLeft ? handleLeftTokenPress(index) : handleRightTokenPress(index)}
      >
        {token.cleaned_text}{' '}
      </Text>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Dual Column</Text>
        <TouchableOpacity
          style={[styles.syncBtn, { backgroundColor: syncEnabled ? colors.primary : colors.border }]}
          onPress={toggleSync}
        >
          <Ionicons
            name={syncEnabled ? 'link' : 'unlink'}
            size={20}
            color={syncEnabled ? '#FFF' : colors.text}
          />
          <Text style={{ color: syncEnabled ? '#FFF' : colors.text, fontSize: 12 }}>
            Sync
          </Text>
        </TouchableOpacity>
      </View>

      {/* Column Titles */}
      <View style={styles.columnTitles}>
        <View style={styles.columnTitleContainer}>
          <Text style={[styles.columnTitle, { color: colors.text }]}>{leftTitle}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.columnTitleContainer}>
          <Text style={[styles.columnTitle, { color: colors.text }]}>{rightTitle}</Text>
        </View>
      </View>

      {/* Columns */}
      <View style={styles.columnsContainer}>
        {/* Left Column */}
        <ScrollView
          ref={leftScrollRef}
          style={[styles.column, { width: COLUMN_WIDTH }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.columnContent}>
            {leftTokens.map((token, index) => renderToken(token, index, true))}
          </Text>
        </ScrollView>

        {/* Vertical Divider */}
        <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />

        {/* Right Column */}
        <ScrollView
          ref={rightScrollRef}
          style={[styles.column, { width: COLUMN_WIDTH }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.columnContent}>
            {rightTokens.map((token, index) => renderToken(token, index, false))}
          </Text>
        </ScrollView>
      </View>

      {/* Alignment Info */}
      <View style={styles.alignmentInfo}>
        <View style={styles.infoRow}>
          <View style={[styles.infoDot, { backgroundColor: colors.primary + '40' }]} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Current position
          </Text>
        </View>
        <View style={styles.infoRow}>
          <View style={[styles.infoDot, { backgroundColor: colors.primary + '20' }]} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            Aligned text
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Left</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {currentLeftIndex + 1} / {leftTokens.length}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Right</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {currentRightIndex + 1} / {rightTokens.length}
          </Text>
        </View>
      </View>
    </View>
  );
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
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  columnTitles: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  columnTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    width: 20,
  },
  columnsContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  column: {
    flex: 1,
  },
  columnContent: {
    lineHeight: 28,
  },
  token: {
    lineHeight: 28,
  },
  verticalDivider: {
    width: 2,
    marginHorizontal: 9,
  },
  alignmentInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  infoText: {
    fontSize: 12,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
});
