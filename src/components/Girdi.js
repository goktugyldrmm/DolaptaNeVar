import { View, Text, TextInput, StyleSheet } from 'react-native';
import { renkler, bosluk, yaricap } from '../constants/theme';

// Etiketli metin kutusu. "hata" verilirse kırmızı çerçeve ve mesaj gösterir.
export default function Girdi({ etiket, hata, ipucu, style, girdiStili, ...props }) {
  return (
    <View style={[styles.kapsayici, style]}>
      {etiket ? <Text style={styles.etiket}>{etiket}</Text> : null}
      <TextInput
        placeholderTextColor={renkler.yaziIkincil}
        style={[styles.girdi, hata && styles.hataliGirdi, girdiStili]}
        {...props}
      />
      {hata ? <Text style={styles.hata}>{hata}</Text> : ipucu ? <Text style={styles.ipucu}>{ipucu}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: { marginBottom: bosluk.m },
  etiket: { fontSize: 14, fontWeight: '600', color: renkler.yazi, marginBottom: 6 },
  girdi: {
    backgroundColor: renkler.kart,
    borderWidth: 1.5,
    borderColor: renkler.kenar,
    borderRadius: yaricap.m,
    paddingHorizontal: bosluk.m,
    paddingVertical: 11,
    fontSize: 16,
    color: renkler.yazi,
  },
  hataliGirdi: { borderColor: renkler.tehlike, backgroundColor: renkler.tehlikeAcik },
  hata: { color: renkler.tehlike, fontSize: 13, marginTop: 4 },
  ipucu: { color: renkler.yaziIkincil, fontSize: 13, marginTop: 4 },
});
