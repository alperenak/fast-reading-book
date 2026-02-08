import { useRef, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';
import { useSettingsStore } from '../../stores/settings-store';

interface OTPInputProps {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  onComplete: (code: string) => void;
  error?: boolean;
  disabled?: boolean;
}

export function OTPInput({
  length = 6,
  value,
  onChange,
  onComplete,
  error = false,
  disabled = false,
}: OTPInputProps) {
  const inputs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const colors = useSettingsStore((s) => s.colors);

  const digits = value.split('').concat(Array(length).fill('')).slice(0, length);

  function handleChange(text: string, index: number) {
    // Handle paste: if text has multiple characters, fill boxes
    if (text.length > 1) {
      const cleaned = text.replace(/\D/g, '').slice(0, length);
      onChange(cleaned);
      if (cleaned.length === length) {
        inputs.current[length - 1]?.blur();
        onComplete(cleaned);
      } else {
        inputs.current[cleaned.length]?.focus();
      }
      return;
    }

    const cleaned = text.replace(/\D/g, '');
    const newDigits = [...digits];
    newDigits[index] = cleaned;
    const newCode = newDigits.join('');
    onChange(newCode);

    if (cleaned && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }

    if (cleaned && index === length - 1) {
      const fullCode = newDigits.join('');
      if (fullCode.length === length) {
        inputs.current[index]?.blur();
        onComplete(fullCode);
      }
    }
  }

  function handleKeyPress(
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      const newDigits = [...digits];
      newDigits[index - 1] = '';
      onChange(newDigits.join(''));
      inputs.current[index - 1]?.focus();
    }
  }

  return (
    <View style={styles.container}>
      {Array.from({ length }, (_, i) => {
        const isFocused = focusedIndex === i;
        const hasValue = !!digits[i];

        return (
          <TextInput
            key={i}
            ref={(ref) => {
              inputs.current[i] = ref;
            }}
            style={[
              styles.box,
              { backgroundColor: colors.surfaceSecondary, borderColor: colors.border, color: colors.text },
              isFocused && { borderColor: colors.primary, backgroundColor: colors.surface },
              hasValue && !error && { borderColor: colors.border, backgroundColor: colors.surface },
              error && { borderColor: colors.error },
            ]}
            value={digits[i]}
            onChangeText={(text) => handleChange(text, i)}
            onKeyPress={(e) => handleKeyPress(e, i)}
            onFocus={() => setFocusedIndex(i)}
            onBlur={() => setFocusedIndex(-1)}
            keyboardType="number-pad"
            maxLength={i === 0 ? length : 1}
            textContentType="oneTimeCode"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            editable={!disabled}
            selectTextOnFocus
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  box: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderRadius: 12,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  
});
