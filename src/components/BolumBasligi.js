import { View, Text, StyleSheet } from 'react-native';
import { renkler, bosluk } from '../constants/theme';

export default function BolumBasligi({ baslik, sag, style }) {
  return (
    <View style={[styles.satir, style]}>
      <Text style={styles.baslik}>{baslik}</Text>
      {sag}
    </View>
  );
}

const styles = StyleSheet.create({
  satir: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: bosluk.l,
    marginBottom: bosluk.s,
  },
  baslik: { fontSize: 18, fontWeight: '800', color: renkler.yazi },
});
