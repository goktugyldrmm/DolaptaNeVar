// Platformdan bağımsız uyarı / onay penceresi.
//
// React Native'in Alert.alert fonksiyonu telefonda çalışır ama web'de hiçbir şey
// göstermez (react-native-web'de boş bir fonksiyondur). Bu yüzden web'de
// tarayıcının kendi window.alert / window.confirm pencerelerini kullanıyoruz.
// Kullanımı Alert.alert ile aynıdır: uyar(baslik, mesaj, butonlar)

import { Alert, Platform } from 'react-native';

export function uyar(baslik, mesaj = '', butonlar) {
  if (Platform.OS !== 'web') {
    Alert.alert(baslik, mesaj, butonlar);
    return;
  }

  const metin = mesaj ? `${baslik}\n\n${mesaj}` : baslik;

  // Tek butonlu ya da butonsuz uyarı: sadece bilgi ver
  if (!butonlar || butonlar.length <= 1) {
    window.alert(metin);
    butonlar?.[0]?.onPress?.();
    return;
  }

  // Onay penceresi: "Tamam" -> iptal olmayan buton, "İptal" -> cancel butonu
  const onayButonu = [...butonlar].reverse().find((b) => b.style !== 'cancel');
  const iptalButonu = butonlar.find((b) => b.style === 'cancel');
  if (window.confirm(metin)) onayButonu?.onPress?.();
  else iptalButonu?.onPress?.();
}
