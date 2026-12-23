import { Pressable, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluk, yaricap } from '../constants/theme';

// Uygulamanın her yerinde kullanılan buton.
// tur: 'birincil' | 'ikincil' | 'tehlike' | 'hayalet'
const TURLER = {
  birincil: { zemin: renkler.birincil, yazi: renkler.beyaz, kenar: renkler.birincil },
  ikincil: { zemin: renkler.kart, yazi: renkler.birincil, kenar: renkler.birincil },
  tehlike: { zemin: renkler.kart, yazi: renkler.tehlike, kenar: renkler.tehlike },
  hayalet: { zemin: 'transparent', yazi: renkler.birincil, kenar: 'transparent' },
};

export default function Buton({ baslik, onPress, tur = 'birincil', ikon, devreDisi = false, kucuk = false, style }) {
  const t = TURLER[tur];
  return (
    <Pressable
      onPress={onPress}
      disabled={devreDisi}
      accessibilityRole="button"
      accessibilityState={{ disabled: devreDisi }}
      style={({ pressed }) => [
        styles.buton,
        kucuk && styles.kucuk,
        { backgroundColor: t.zemin, borderColor: t.kenar, opacity: devreDisi ? 0.45 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <View style={styles.icerik}>
        {ikon ? <Ionicons name={ikon} size={kucuk ? 16 : 19} color={t.yazi} /> : null}
        <Text style={[styles.yazi, kucuk && styles.kucukYazi, { color: t.yazi }]}>{baslik}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    borderWidth: 1.5,
    borderRadius: yaricap.m,
    paddingVertical: 13,
    paddingHorizontal: bosluk.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kucuk: { paddingVertical: 8, paddingHorizontal: bosluk.m, borderRadius: yaricap.s },
  icerik: { flexDirection: 'row', alignItems: 'center', gap: bosluk.s },
  yazi: { fontSize: 16, fontWeight: '700' },
  kucukYazi: { fontSize: 14 },
});
