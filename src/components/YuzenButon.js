import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler } from '../constants/theme';

// Ekranın sağ altında duran yuvarlak "ekle" butonu.
export default function YuzenButon({ onPress, ikon = 'add', etiket }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiket}
      style={({ pressed }) => [styles.buton, pressed && { transform: [{ scale: 0.94 }] }]}
    >
      <Ionicons name={ikon} size={30} color={renkler.beyaz} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: renkler.birincil,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: renkler.birincil,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
});
