// Kök layout: Stack navigasyonu.
// (tabs) grubu Stack'in ilk ekranıdır; detay ve form ekranları sekmelerin üzerine açılır.

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text, StyleSheet, Platform } from 'react-native';
import { useVeriYukleme } from '../src/hooks/useVeriler';
import { uyar } from '../src/utils/uyari';
import { DEPO_ADLARI } from '../src/store/depolama';
import Buton from '../src/components/Buton';
import { renkler, WEB_MAX_GENISLIK } from '../src/constants/theme';

export default function KokLayout() {
  // AsyncStorage'dan veriler okunana kadar üstte bir yükleme katmanı,
  // okuma başarısız olursa hata ekranı gösteriyoruz.
  const { durum, bozuklar, tekrarDene, bozukVerileriSil } = useVeriYukleme();
  const bozukAdlari = bozuklar.map((ad) => DEPO_ADLARI[ad] || ad).join(', ');

  const sifirla = async () => {
    const basarili = await bozukVerileriSil();
    if (!basarili) {
      uyar('Silinemedi', 'Bozuk kayıtlar silinemedi. Uygulamayı kapatıp yeniden açmayı ya da Tekrar Dene\'yi deneyebilirsin.');
    }
  };

  // Sıfırlama sadece JSON'u bozuk olan kayıtlar için sunulur; onay mesajı neyin silineceğini açıkça söyler.
  const sifirlamaOnayi = () =>
    uyar(
      'Bozuk kayıtları sıfırla',
      `Yalnızca bozuk kayıtlar silinecek: ${bozukAdlari}. Diğer verilerin korunur. Bu işlem geri alınamaz. Devam edilsin mi?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sıfırla', style: 'destructive', onPress: sifirla },
      ]
    );

  return (
    // Web'de uygulama geniş ekranlarda ortalanır; telefonda bu stiller etkisizdir.
    <View style={styles.dis}>
    <View style={styles.uygulama}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: renkler.birincil },
          headerTintColor: renkler.beyaz,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          headerBackTitle: 'Geri',
          contentStyle: { backgroundColor: renkler.arkaPlan },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="malzeme/ekle" options={{ title: 'Malzeme Ekle' }} />
        <Stack.Screen name="malzeme/[id]" options={{ title: 'Malzemeyi Düzenle' }} />
        <Stack.Screen name="tarif/[id]/index" options={{ title: 'Tarif' }} />
        <Stack.Screen name="tarif/[id]/pisir" options={{ title: 'Pişirme Modu' }} />
        <Stack.Screen name="tarif/form" options={{ title: 'Tarif' }} />
        <Stack.Screen name="ayarlar" options={{ title: 'Ayarlar' }} />
      </Stack>

      {durum === 'yukleniyor' ? (
        <View style={styles.yukleniyor}>
          <ActivityIndicator size="large" color={renkler.birincil} />
          <Text style={styles.yazi}>Dolabın açılıyor...</Text>
        </View>
      ) : null}

      {durum === 'hata' ? (
        <View style={styles.yukleniyor}>
          <Text style={styles.hataEmoji}>⚠️</Text>
          <Text style={styles.hataBaslik}>Kayıtlı veriler yüklenemedi</Text>
          <Text style={styles.yazi}>
            {bozuklar.length > 0
              ? `Şu kayıtlar bozulmuş görünüyor: ${bozukAdlari}. Tekrar deneyebilir ya da yalnızca bu kayıtları sıfırlayabilirsin; diğer verilerin korunur.`
              : 'Kayıtlı veriler okunamadı ya da okuma çok uzun sürdü. Verilerin silinmedi; tekrar denemeyi seçebilirsin.'}
          </Text>
          <Buton baslik="Tekrar Dene" ikon="refresh" onPress={tekrarDene} style={styles.hataButon} />
          {bozuklar.length > 0 ? (
            <Buton baslik="Bozuk kayıtları sıfırla" tur="hayalet" kucuk onPress={sifirlamaOnayi} />
          ) : null}
        </View>
      ) : null}
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dis: { flex: 1, backgroundColor: Platform.OS === 'web' ? '#F4E4D6' : renkler.arkaPlan },
  uygulama: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? WEB_MAX_GENISLIK : undefined,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: renkler.arkaPlan,
  },
  yukleniyor: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: renkler.arkaPlan,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  yazi: { color: renkler.yaziIkincil, fontSize: 15, textAlign: 'center', paddingHorizontal: 32 },
  hataEmoji: { fontSize: 48 },
  hataBaslik: { fontSize: 20, fontWeight: '800', color: renkler.yazi, textAlign: 'center' },
  hataButon: { marginTop: 8, minWidth: 200 },
});
