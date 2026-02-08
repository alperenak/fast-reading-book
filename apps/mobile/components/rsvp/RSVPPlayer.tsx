import { useEffect } from 'react';
import { StyleSheet, View, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRSVP } from '../../hooks/useRSVP';
import { WordDisplay, WordDisplayProps } from './WordDisplay';
import { PacerConfig } from '../../lib/rsvp/pacer';
import { useSettingsStore } from '../../stores/settings-store';

export interface RSVPPlayerProps {
  text: string;
  wpm?: number;
  pacerConfig?: PacerConfig;
  fullScreen?: boolean;
  displayProps?: Omit<WordDisplayProps, 'word'>;
  children?: (controls: ReturnType<typeof useRSVP>) => React.ReactNode;
}

export function RSVPPlayer({
  text,
  wpm,
  pacerConfig,
  fullScreen = false,
  displayProps,
  children,
}: RSVPPlayerProps) {
  const colors = useSettingsStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const rsvp = useRSVP({ text, wpm, pacerConfig });

  useEffect(() => {
    if (fullScreen) {
      StatusBar.setHidden(true, 'fade');
      return () => StatusBar.setHidden(false, 'fade');
    }
  }, [fullScreen]);

  

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
        fullScreen && {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <WordDisplay
        word={rsvp.currentToken?.cleaned_text ?? null}
        {...displayProps}
      />

      {children?.(rsvp)}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
