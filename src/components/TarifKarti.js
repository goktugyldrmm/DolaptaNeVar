import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UyumRozeti } from './Rozet';
import { renkler, bosluk, yaricap, golge } from '../constants/theme';

// Tarif listelerinde kullanılan kart.
// uyum verilirse yüzde rozeti ve eksik malzeme özeti gösterilir.
export default function TarifKarti({ tarif, uyum, katalogHaritasi, favori, onPress }) {
  const eksikAdlari = uyum ? uyum.eksikler.map((id) => katalogHaritasi[id]?.ad || id) : [];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.kart, pressed && { opacity: 0.85 }]}>
      <View style={styles.emojiKutu}>
        <Text style={styles.emoji}>{tarif.emoji || '🍽️'}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <View style={styles.ustSatir}>
          <Text style={styles.ad} numberOfLines={1}>
            {tarif.ad}
          </Text>
          {favori ? <Ionicons name="heart" size={16} color={renkler.birincil} /> : null}
        </View>

        <Text style={styles.bilgi}>
          {tarif.kategori} · {tarif.sure} dk · {tarif.porsiyon} kişilik
          {!tarif.yerlesik ? ' · Benim tarifim' : ''}
        </Text>

        {uyum ? (
          <View style={styles.uyumSatiri}>
            <UyumRozeti yuzde={uyum.yuzde} />
            <Text style={styles.eksik} numberOfLines={1}>
              {uyum.eksikler.length === 0
                ? uyum.ikameSayisi > 0
                  ? `Hepsi var (${uyum.ikameSayisi} ikameyle)`
                  : 'Tüm malzemeler var'
                : `Eksik: ${eksikAdlari.join(', ')}`}
            </Text>
          </View>
        ) : null}

        {uyum && uyum.sktKullanilan.length > 0 ? (
          <Text style={styles.skt}>⏳ Tarihi yaklaşan malzemeni kullanır</Text>
        ) : null}
      </View>

      <Ionicons name="chevron-forward" size={20} color={renkler.yaziIkincil} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: bosluk.m,
    backgroundColor: renkler.kart,
    padding: bosluk.m,
    borderRadius: yaricap.l,
    ...golge,
  },
  emojiKutu: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: renkler.kremKoyu,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 28 },
  ustSatir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ad: { fontSize: 17, fontWeight: '700', color: renkler.yazi, flexShrink: 1 },
  bilgi: { fontSize: 13, color: renkler.yaziIkincil, marginTop: 2 },
  uyumSatiri: { flexDirection: 'row', alignItems: 'center', gap: bosluk.s, marginTop: 6 },
  eksik: { fontSize: 13, color: renkler.yaziIkincil, flex: 1 },
  skt: { fontSize: 12, color: renkler.uyari, fontWeight: '600', marginTop: 4 },
});
