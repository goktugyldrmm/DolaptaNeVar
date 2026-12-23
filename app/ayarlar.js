// AYARLAR: tercih, örnek veri yükleme ve tüm verileri sıfırlama.

import { View, Text, ScrollView, Switch, StyleSheet } from 'react-native';
import { uyar } from '../src/utils/uyari';
import { router } from 'expo-router';
import { useAyarStore } from '../src/store/useAyarStore';
import { useDolapStore } from '../src/store/useDolapStore';
import { useTarifStore } from '../src/store/useTarifStore';
import { useAlisverisStore } from '../src/store/useAlisverisStore';
import { ornekDolapOlustur } from '../src/data/ornekVeri';
import { MALZEMELER } from '../src/data/malzemeler';
import { normalize } from '../src/utils/yardimci';
import Buton from '../src/components/Buton';
import BolumBasligi from '../src/components/BolumBasligi';
import { renkler, bosluk, yaricap, golge } from '../src/constants/theme';

const TEMEL_ADLAR = MALZEMELER.filter((m) => m.temel).map((m) => normalize(m.ad)).join(', ');

export default function AyarlarEkrani() {
  const temelleriVarSay = useAyarStore((s) => s.temelleriVarSay);
  const temelleriVarSayDegistir = useAyarStore((s) => s.temelleriVarSayDegistir);
  const dolapSayisi = useDolapStore((s) => s.dolap.length);
  const tarifSayisi = useTarifStore((s) => s.kullaniciTarifleri.length);
  const listeSayisi = useAlisverisStore((s) => s.liste.length);

  const ornekYukle = () =>
    uyar('Örnek dolap', 'Dolabındaki mevcut malzemeler silinip örnek malzemeler yüklenecek. Devam edilsin mi?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Yükle',
        onPress: () => {
          useDolapStore.getState().dolabiDoldur(ornekDolapOlustur());
          // Sayfa web'de doğrudan /ayarlar adresinden açıldıysa geri gidilecek ekran yoktur
          if (router.canGoBack()) router.back();
          else router.replace('/');
        },
      },
    ]);

  const herSeyiSil = () =>
    uyar(
      'Tüm verileri sil',
      'Dolabın, kendi tariflerin, favorilerin, alışveriş listen ve tercihlerin (ör. "Temel malzemeleri var say") kalıcı olarak silinip varsayılana döndürülecek. Uygulamayla gelen hazır tarifler ve malzeme listesi silinmez. Bu işlem geri alınamaz.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Hepsini sil',
          style: 'destructive',
          onPress: () => {
            useDolapStore.getState().sifirla();
            useTarifStore.getState().sifirla();
            useAlisverisStore.getState().sifirla();
            useAyarStore.getState().sifirla();
          },
        },
      ]
    );

  return (
    <ScrollView contentContainerStyle={styles.icerik}>
      <BolumBasligi baslik="Eşleştirme" style={{ marginTop: 0 }} />
      <View style={styles.kart}>
        <View style={styles.satir}>
          <View style={{ flex: 1 }}>
            <Text style={styles.baslik}>Temel malzemeleri var say</Text>
            <Text style={styles.aciklama}>
              Açıkken {TEMEL_ADLAR} dolabında seçili olmasa da tariflerde var kabul edilir.
            </Text>
          </View>
          <Switch value={temelleriVarSay} onValueChange={temelleriVarSayDegistir} trackColor={{ true: renkler.birincil }} />
        </View>
      </View>

      <BolumBasligi baslik="Verilerim" />
      <View style={styles.kart}>
        <Text style={styles.istatistik}>🧺 Dolapta {dolapSayisi} malzeme</Text>
        <Text style={styles.istatistik}>✍️ {tarifSayisi} kendi tarifin</Text>
        <Text style={styles.istatistik}>🛒 Alışveriş listesinde {listeSayisi} ürün</Text>
        <Text style={styles.aciklama}>Tüm veriler telefonunda (AsyncStorage) saklanır; uygulamayı kapatıp açınca kaybolmaz.</Text>
      </View>

      <Buton baslik="Örnek dolap yükle" tur="ikincil" ikon="sparkles-outline" onPress={ornekYukle} style={{ marginTop: bosluk.l }} />
      <Buton baslik="Tüm verileri sil" tur="tehlike" ikon="trash-outline" onPress={herSeyiSil} style={{ marginTop: bosluk.m }} />

      <Text style={styles.surum}>Dolapta Ne Var? · v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  icerik: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.l, paddingBottom: 48 },
  kart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    padding: bosluk.l,
    ...golge,
    gap: bosluk.s,
  },
  satir: { flexDirection: 'row', alignItems: 'center', gap: bosluk.m },
  baslik: { fontSize: 16, fontWeight: '700', color: renkler.yazi },
  aciklama: { fontSize: 13, color: renkler.yaziIkincil, marginTop: 4, lineHeight: 19 },
  istatistik: { fontSize: 15, color: renkler.yazi },
  surum: { textAlign: 'center', color: renkler.yaziIkincil, marginTop: bosluk.xl, fontSize: 13 },
});
