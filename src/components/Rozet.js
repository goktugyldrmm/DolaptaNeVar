import { View, Text, StyleSheet } from 'react-native';
import { renkler, yaricap } from '../constants/theme';
import { sktEtiketi } from '../utils/tarih';

// Küçük renkli etiket.
export default function Rozet({ metin, renk = renkler.yaziIkincil, zemin = renkler.arkaPlan, style }) {
  return (
    <View style={[styles.rozet, { backgroundColor: zemin }, style]}>
      <Text style={[styles.yazi, { color: renk }]}>{metin}</Text>
    </View>
  );
}

// Uyum yüzdesine göre renklenen rozet: %100 yeşil, %70+ turuncu, altı kırmızı
export function UyumRozeti({ yuzde, style }) {
  const [renk, zemin] =
    yuzde === 100
      ? [renkler.basari, renkler.basariAcik]
      : yuzde >= 70
      ? [renkler.uyari, renkler.uyariAcik]
      : [renkler.tehlike, renkler.tehlikeAcik];
  return <Rozet metin={`%${yuzde}`} renk={renk} zemin={zemin} style={style} />;
}

// Son kullanma tarihi rozeti
export function SktRozeti({ skt, style }) {
  const etiket = sktEtiketi(skt);
  if (!etiket) return null;
  return <Rozet metin={etiket.metin} renk={etiket.renk} zemin={etiket.zemin} style={style} />;
}

const styles = StyleSheet.create({
  rozet: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: yaricap.tam, alignSelf: 'flex-start' },
  yazi: { fontSize: 12, fontWeight: '700' },
});
