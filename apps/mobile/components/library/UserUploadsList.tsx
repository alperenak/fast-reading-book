import { StyleSheet, View, Text, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { UploadCard } from './UploadCard';
import type { UploadedBook } from '../../stores/library-store';
import { useSettingsStore } from '../../stores/settings-store';

interface UserUploadsListProps {
  uploads: UploadedBook[];
  isLoading: boolean;
  onRefresh: () => void;
  onDelete: (bookId: string) => void;
}

function EmptyState() {
  const router = useRouter();
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View style={styles.emptyContainer}>
      <Ionicons name="cloud-upload-outline" size={56} color={colors.border} />
      <Text style={[styles.emptyTitle, { color: colors.textTertiary }]}>Henüz dosya yüklemediniz</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
        PDF, TXT veya EPUB dosyalarınızı yükleyerek hızlı okuma ile okuyabilirsiniz.
      </Text>
      <TouchableOpacity
        style={[styles.uploadButton, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/upload')}
      >
        <Ionicons name="add-circle-outline" size={20} color="#fff" />
        <Text style={styles.uploadButtonText}>Dosya Yükle</Text>
      </TouchableOpacity>
    </View>
  );
}

function LoadingSkeleton() {
  const colors = useSettingsStore((s) => s.colors);

  return (
    <View>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.skeletonCard}>
          <View style={[styles.skeletonIcon, { backgroundColor: colors.border }]} />
          <View style={styles.skeletonLines}>
            <View style={[styles.skeletonLine, { backgroundColor: colors.border }]} />
            <View style={[styles.skeletonLine, { width: '60%', backgroundColor: colors.border }]} />
            <View style={[styles.skeletonLine, { width: '40%', backgroundColor: colors.border }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function UserUploadsList({ uploads, isLoading, onRefresh, onDelete }: UserUploadsListProps) {
  const colors = useSettingsStore((s) => s.colors);
  if (isLoading && uploads.length === 0) {
    return <LoadingSkeleton />;
  }

  return (
    <FlatList
      data={uploads}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[
        styles.listContent,
        uploads.length === 0 && styles.emptyContent,
      ]}
      renderItem={({ item }) => (
        <UploadCard upload={item} onDelete={onDelete} />
      )}
      ListEmptyComponent={<EmptyState />}
      refreshControl={
        <RefreshControl
          refreshing={isLoading && uploads.length > 0}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: 20 },
  emptyContent: { flex: 1 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 20,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  // Skeleton
  skeletonCard: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 4,
  },
  skeletonIcon: {
    width: 56,
    height: 68,
    borderRadius: 10,
  },
  skeletonLines: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
    gap: 8,
  },
  skeletonLine: {
    width: '80%',
    height: 12,
    borderRadius: 6,
  },
});
