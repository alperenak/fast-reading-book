import { StyleSheet, Text, View } from 'react-native';

export default function CalibrationScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kalibrasyon</Text>
      <Text style={styles.subtitle}>Okuma hızınızı ölçeceğiz</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});
