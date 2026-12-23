import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { renkler, bosluk, yaricap } from '../constants/theme';

// Yatay kaydırılabilir filtre çipleri.
// secenekler: ['A', 'B'] ya da [{ deger, etiket }]
export default function FiltreCipleri({ secenekler, secili, onSec, style }) {
  const liste = secenekler.map((s) => (typeof s === 'string' ? { deger: s, etiket: s } : s));
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.icerik}
      style={style}
      keyboardShouldPersistTaps="handled"
    >
      {liste.map(({ deger, etiket }) => {
        const aktif = deger === secili;
        return (
          <Pressable
            key={String(deger)}
            onPress={() => onSec(deger)}
            style={[styles.cip, aktif && styles.aktifCip]}
            accessibilityRole="button"
            accessibilityState={{ selected: aktif }}
          >
            <Text style={[styles.yazi, aktif && styles.aktifYazi]}>{etiket}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  icerik: { gap: bosluk.s, paddingVertical: 2 },
  cip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: yaricap.tam,
    backgroundColor: renkler.kremKoyu,
  },
  aktifCip: { backgroundColor: renkler.birincil },
  yazi: { fontSize: 14, color: renkler.yaziIkincil, fontWeight: '700' },
  aktifYazi: { color: renkler.beyaz },
});
