// ALIŞVERİŞ LİSTESİ: elle ya da tarif detayından eksik malzemelerle doldurulur.
// "Alınanları dolaba ekle" ile satın alınan ürünler otomatik olarak dolaba geçer.

import { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { uyar } from '../../src/utils/uyari';
import { Ionicons } from '@expo/vector-icons';
import { useAlisverisStore } from '../../src/store/useAlisverisStore';
import { useDolapStore } from '../../src/store/useDolapStore';
import { useKatalog } from '../../src/hooks/useVeriler';
import { alisverisDogrula } from '../../src/utils/dogrulama';
import { normalize } from '../../src/utils/yardimci';
import Girdi from '../../src/components/Girdi';
import Buton from '../../src/components/Buton';
import OnayKutusu from '../../src/components/OnayKutusu';
import BosDurum from '../../src/components/BosDurum';
import { renkler, bosluk, yaricap, golge } from '../../src/constants/theme';

export default function AlisverisEkrani() {
  const liste = useAlisverisStore((s) => s.liste);
  const { ogeEkle, alindiDegistir, ogeSil, alinanlariTemizle } = useAlisverisStore.getState();
  const malzemeleriEkle = useDolapStore((s) => s.malzemeleriEkle);
  const ozelMalzemeEkle = useDolapStore((s) => s.ozelMalzemeEkle);
  const { liste: katalog } = useKatalog();

  const [yeniAd, setYeniAd] = useState('');
  const [hata, setHata] = useState(null);

  // Alınmamışlar üstte, alınanlar altta
  const sirali = useMemo(() => [...liste].sort((a, b) => Number(a.alindi) - Number(b.alindi)), [liste]);
  const alinanlar = liste.filter((x) => x.alindi);

  const ekle = () => {
    const h = alisverisDogrula(yeniAd, liste);
    if (h) {
      setHata(h);
      return;
    }
    // Yazılan isim katalogdaki bir malzemeyle aynıysa ona bağla (dolaba eklerken lazım olacak)
    const eslesen = katalog.find((m) => normalize(m.ad) === normalize(yeniAd));
    ogeEkle(eslesen ? eslesen.ad : yeniAd, eslesen ? eslesen.id : null);
    setYeniAd('');
    setHata(null);
  };

  const alinanlariDolabaEkle = () => {
    const idler = alinanlar.map((oge) => {
      if (oge.malzemeId) return oge.malzemeId;
      // Katalogda olmayan bir ürünse önce "Diğer" kategorisinde özel malzeme olarak oluştur
      const varOlan = katalog.find((m) => normalize(m.ad) === normalize(oge.ad));
      return varOlan ? varOlan.id : ozelMalzemeEkle({ ad: oge.ad, kategori: 'Diğer' });
    });
    const eklenen = malzemeleriEkle(idler);
    alinanlariTemizle();
    uyar('Dolaba eklendi', `${eklenen} yeni malzeme dolabına eklendi.`);
  };

  const alindiIsaretle = (oge) => {
    if (!alindiDegistir(oge.id)) {
      uyar('Zaten listede', 'Bu ürün zaten alışveriş listesinde bulunuyor.');
    }
  };

  const silOnayi = (oge) =>
    uyar('Listeden sil', `"${oge.ad}" listeden silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => ogeSil(oge.id) },
    ]);

  return (
    <FlatList
      data={sirali}
      keyExtractor={(x) => x.id}
      contentContainerStyle={styles.liste}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={{ marginBottom: bosluk.s }}>
          <View style={styles.ekleSatiri}>
            <Girdi
              style={{ flex: 1, marginBottom: 0 }}
              placeholder="Ör. Yoğurt"
              value={yeniAd}
              onChangeText={(t) => {
                setYeniAd(t);
                if (hata) setHata(null);
              }}
              onSubmitEditing={ekle}
              returnKeyType="done"
              hata={null}
            />
            <Pressable style={styles.ekleButon} onPress={ekle} accessibilityLabel="Listeye ekle">
              <Ionicons name="add" size={26} color={renkler.beyaz} />
            </Pressable>
          </View>
          {hata ? <Text style={styles.hata}>{hata}</Text> : null}

          {alinanlar.length > 0 ? (
            <View style={styles.aksiyonlar}>
              <Buton
                baslik={`Alınanları dolaba ekle (${alinanlar.length})`}
                ikon="file-tray-full-outline"
                onPress={alinanlariDolabaEkle}
              />
              <Buton baslik="Alınanları sadece listeden sil" tur="hayalet" kucuk onPress={alinanlariTemizle} />
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <BosDurum
          emoji="🛒"
          baslik="Alışveriş listen boş"
          mesaj="Yukarıdan ürün ekleyebilir ya da bir tarifin eksik malzemelerini tek dokunuşla buraya atabilirsin."
        />
      }
      renderItem={({ item }) => (
        <View style={styles.oge}>
          <OnayKutusu
            secili={item.alindi}
            onPress={() => alindiIsaretle(item)}
            baslik={item.ad}
            ustuCizili
            sag={
              <Pressable onPress={() => silOnayi(item)} hitSlop={10} accessibilityLabel={`${item.ad} sil`}>
                <Ionicons name="trash-outline" size={20} color={renkler.yaziIkincil} />
              </Pressable>
            }
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  liste: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.l, paddingBottom: 40 },
  ekleSatiri: { flexDirection: 'row', gap: bosluk.s, alignItems: 'center' },
  ekleButon: {
    width: 50,
    height: 50,
    borderRadius: yaricap.m,
    backgroundColor: renkler.birincil,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hata: { color: renkler.tehlike, fontSize: 13, marginTop: 4 },
  aksiyonlar: { marginTop: bosluk.m, gap: bosluk.xs },
  oge: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.m,
    paddingHorizontal: bosluk.m,
    marginTop: bosluk.s,
    ...golge,
  },
});
