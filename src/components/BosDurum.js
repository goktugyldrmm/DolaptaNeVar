import { View, Text, StyleSheet } from 'react-native';
import Buton from './Buton';
import { renkler, bosluk } from '../constants/theme';

// Liste boşken ya da bir kayıt bulunamadığında gösterilen bilgilendirme alanı.
export default function BosDurum({ emoji = '🍽️', baslik, mesaj, aksiyonBaslik, onAksiyon }) {
  return (
    <View style={styles.kapsayici}>
      <View style={styles.emojiDaire}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <Text style={styles.baslik}>{baslik}</Text>
      {mesaj ? <Text style={styles.mesaj}>{mesaj}</Text> : null}
      {aksiyonBaslik && onAksiyon ? (
        <Buton baslik={aksiyonBaslik} onPress={onAksiyon} style={{ marginTop: bosluk.l }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: bosluk.xl },
  emojiDaire: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: renkler.kremKoyu,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: bosluk.l,
  },
  emoji: { fontSize: 50 },
  baslik: { fontSize: 18, fontWeight: '700', color: renkler.yazi, textAlign: 'center' },
  mesaj: { fontSize: 15, color: renkler.yaziIkincil, textAlign: 'center', marginTop: bosluk.s, lineHeight: 21 },
});
