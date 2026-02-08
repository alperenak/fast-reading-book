/**
 * Custom Mode Builder Component - Visual drag-and-drop configurator
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useSettingsStore } from '../../stores/settings-store';
import {
  CustomModeBuilder as Builder,
  FeatureType,
  FeatureConfig,
  CustomModePreset,
  FEATURE_DEFINITIONS,
  BUILT_IN_PRESETS,
} from '../../lib/reading-modes/custom-mode-builder';

interface Props {
  onSave?: (preset: CustomModePreset) => void;
  onCancel?: () => void;
  editingPreset?: CustomModePreset;
}

export function CustomModeBuilderUI({ onSave, onCancel, editingPreset }: Props) {
  const colors = useSettingsStore(s => s.colors);
  const [builder] = useState(() => new Builder());

  const [name, setName] = useState(editingPreset?.name || '');
  const [description, setDescription] = useState(editingPreset?.description || '');
  const [baseWPM, setBaseWPM] = useState(editingPreset?.baseWPM || 250);
  const [features, setFeatures] = useState<FeatureConfig[]>(
    editingPreset?.features || []
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showFeatureDetail, setShowFeatureDetail] = useState<FeatureType | null>(null);

  const categories = ['all', 'rsvp', 'typography', 'eye-training', 'focus', 'accessibility', 'display', 'animation'];

  const getFilteredFeatures = useCallback(() => {
    const allFeatures = Object.values(FEATURE_DEFINITIONS);
    if (selectedCategory === 'all') return allFeatures;
    return allFeatures.filter(f => f.category === selectedCategory);
  }, [selectedCategory]);

  const isFeatureEnabled = useCallback((type: FeatureType) => {
    return features.some(f => f.type === type && f.enabled);
  }, [features]);

  const toggleFeature = useCallback((type: FeatureType) => {
    setFeatures(prev => {
      const existing = prev.find(f => f.type === type);
      if (existing) {
        return prev.map(f =>
          f.type === type ? { ...f, enabled: !f.enabled } : f
        );
      } else {
        const definition = FEATURE_DEFINITIONS[type];
        return [...prev, {
          type,
          enabled: true,
          settings: { ...definition.defaultSettings },
        }];
      }
    });
  }, []);

  const updateFeatureSetting = useCallback((type: FeatureType, key: string, value: any) => {
    setFeatures(prev =>
      prev.map(f =>
        f.type === type
          ? { ...f, settings: { ...f.settings, [key]: value } }
          : f
      )
    );
  }, []);

  const handleSave = useCallback(() => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name for your custom mode');
      return;
    }

    try {
      const incompatibilities = builder.validateFeatureCompatibility(features);
      if (incompatibilities.length > 0) {
        Alert.alert(
          'Incompatible Features',
          incompatibilities.join('\n\n'),
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Continue Anyway', onPress: () => savePreset() },
          ]
        );
      } else {
        savePreset();
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  }, [name, description, features, baseWPM]);

  const savePreset = useCallback(() => {
    const preset = builder.createPreset(
      name,
      description,
      features.filter(f => f.enabled),
      baseWPM
    );
    onSave?.(preset);
  }, [name, description, features, baseWPM]);

  const loadPreset = useCallback((preset: CustomModePreset) => {
    setName(preset.name + ' (Copy)');
    setDescription(preset.description);
    setBaseWPM(preset.baseWPM);
    setFeatures([...preset.features]);
  }, []);

  const renderFeatureSetting = (feature: FeatureConfig, schema: any) => {
    const value = feature.settings[schema.key] ?? schema.defaultValue;

    switch (schema.type) {
      case 'boolean':
        return (
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {schema.label}
            </Text>
            <Switch
              value={value}
              onValueChange={(v) => updateFeatureSetting(feature.type, schema.key, v)}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        );

      case 'slider':
        return (
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {schema.label}: {value}
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={schema.min}
              maximumValue={schema.max}
              step={schema.step}
              value={value}
              onValueChange={(v) => updateFeatureSetting(feature.type, schema.key, v)}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
            />
          </View>
        );

      case 'select':
        return (
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {schema.label}
            </Text>
            <View style={styles.selectOptions}>
              {schema.options?.map((opt: any) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.selectOption,
                    {
                      backgroundColor: value === opt.value ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => updateFeatureSetting(feature.type, schema.key, opt.value)}
                >
                  <Text
                    style={{
                      color: value === opt.value ? '#FFF' : colors.text,
                      fontSize: 12,
                    }}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'color':
        return (
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {schema.label}
            </Text>
            <View style={[styles.colorPreview, { backgroundColor: value }]} />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Custom Mode Builder</Text>
        <TouchableOpacity onPress={handleSave}>
          <Ionicons name="checkmark" size={28} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Basic Information</Text>

          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            placeholder="Mode Name"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
          />

          <TextInput
            style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.border }]}
            placeholder="Description"
            placeholderTextColor={colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          <View style={styles.wpmContainer}>
            <Text style={[styles.label, { color: colors.text }]}>Base WPM: {baseWPM}</Text>
            <Slider
              style={styles.wpmSlider}
              minimumValue={100}
              maximumValue={800}
              step={10}
              value={baseWPM}
              onValueChange={setBaseWPM}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
            />
          </View>
        </View>

        {/* Load Preset */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Start</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {BUILT_IN_PRESETS.map(preset => (
              <TouchableOpacity
                key={preset.id}
                style={[styles.presetCard, { borderColor: colors.border }]}
                onPress={() => loadPreset(preset)}
              >
                <Ionicons name={preset.icon as any} size={32} color={colors.primary} />
                <Text style={[styles.presetName, { color: colors.text }]}>{preset.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Category Filter */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBtn,
                  {
                    backgroundColor: selectedCategory === cat ? colors.primary : colors.surface,
                  },
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={{
                    color: selectedCategory === cat ? '#FFF' : colors.text,
                    textTransform: 'capitalize',
                  }}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Features</Text>

          {getFilteredFeatures().map(definition => {
            const enabled = isFeatureEnabled(definition.type);
            const feature = features.find(f => f.type === definition.type);

            return (
              <View key={definition.type} style={[styles.featureCard, { borderColor: colors.border }]}>
                <View style={styles.featureHeader}>
                  <View style={styles.featureInfo}>
                    <Ionicons name={definition.icon as any} size={24} color={colors.primary} />
                    <View style={styles.featureText}>
                      <Text style={[styles.featureName, { color: colors.text }]}>
                        {definition.name}
                      </Text>
                      <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                        {definition.description}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={enabled}
                    onValueChange={() => toggleFeature(definition.type)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                  />
                </View>

                {enabled && feature && definition.settingsSchema.length > 0 && (
                  <View style={styles.featureSettings}>
                    {definition.settingsSchema.map(schema => (
                      <View key={schema.key}>
                        {renderFeatureSetting(feature, schema)}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Active Features Summary */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Active Features ({features.filter(f => f.enabled).length})
          </Text>
          <View style={styles.activeFeaturesContainer}>
            {features.filter(f => f.enabled).map(f => {
              const def = FEATURE_DEFINITIONS[f.type];
              return (
                <View key={f.type} style={[styles.activeFeatureChip, { backgroundColor: colors.surface }]}>
                  <Ionicons name={def.icon as any} size={16} color={colors.primary} />
                  <Text style={[styles.activeFeatureText, { color: colors.text }]}>
                    {def.name}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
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
    padding: 16,
    paddingTop: 60,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  wpmContainer: {
    marginTop: 8,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  wpmSlider: {
    width: '100%',
    height: 40,
  },
  presetCard: {
    width: 100,
    height: 100,
    borderWidth: 1,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  presetName: {
    fontSize: 12,
    textAlign: 'center',
  },
  categoryScroll: {
    marginBottom: 12,
  },
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  featureCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featureInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  featureText: {
    flex: 1,
  },
  featureName: {
    fontSize: 16,
    fontWeight: '600',
  },
  featureDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  featureSettings: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  settingRow: {
    marginBottom: 12,
  },
  settingLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  selectOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  selectOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginTop: 8,
  },
  activeFeaturesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  activeFeatureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  activeFeatureText: {
    fontSize: 12,
  },
});
