import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluk } from '../constants/theme';

// Seçilebilir satır (checkbox + metin + isteğe bağlı sağ içerik).
export default function OnayKutusu({ secili, onPress, baslik, altBaslik, sag, ustuCizili = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.satir, pressed && { opacity: 0.7 }]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: secili }}
    >
      <View style={[styles.kutu, secili && styles.seciliKutu]}>
        {secili ? <Ionicons name="checkmark" size={16} color={renkler.beyaz} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.baslik, ustuCizili && secili && styles.cizili]}>{baslik}</Text>
        {altBaslik ? <Text style={styles.alt}>{altBaslik}</Text> : null}
      </View>
      {sag}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: bosluk.m, paddingVertical: 10 },
  kutu: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: renkler.kenar,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: renkler.kart,
  },
  seciliKutu: { backgroundColor: renkler.birincil, borderColor: renkler.birincil },
  baslik: { fontSize: 16, color: renkler.yazi },
  cizili: { textDecorationLine: 'line-through', color: renkler.yaziIkincil },
  alt: { fontSize: 13, color: renkler.yaziIkincil, marginTop: 2 },
});
