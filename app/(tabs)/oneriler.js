// NE PİŞİRSEM?: tarifler dolaptaki malzemelere göre uyum yüzdesiyle sıralanır.
// Sıralama algoritması: src/utils/eslestirme.js

import { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useDolapStore } from '../../src/store/useDolapStore';
import { useTarifStore } from '../../src/store/useTarifStore';
import { useKatalog, useTumTarifler, useEslestirmeBaglami } from '../../src/hooks/useVeriler';
import { tarifleriSirala } from '../../src/utils/eslestirme';
import { iceriyor } from '../../src/utils/yardimci';
import { useSutunSayisi, izgarayiTamamla } from '../../src/hooks/useSutunSayisi';
import AramaCubugu from '../../src/components/AramaCubugu';
import FiltreCipleri from '../../src/components/FiltreCipleri';
import TarifKarti from '../../src/components/TarifKarti';
import BosDurum from '../../src/components/BosDurum';
import { renkler, bosluk, TARIF_KATEGORILERI } from '../../src/constants/theme';

const DURUM_FILTRELERI = [
  { deger: 'hepsi', etiket: 'Hepsi' },
  { deger: 'hazir', etiket: '✅ Hemen yapılabilir' },
  { deger: 'az-eksik', etiket: '1–2 eksik' },
  { deger: 'skt', etiket: '⏳ Tarihi yaklaşanlar' },
  { deger: 'hizli', etiket: '⚡ 20 dk ve altı' },
];

export default function OnerilerEkrani() {
  const dolapBos = useDolapStore((s) => s.dolap.length === 0);
  const favoriler = useTarifStore((s) => s.favoriler);
  const tarifler = useTumTarifler();
  const baglam = useEslestirmeBaglami();
  const { harita } = useKatalog();

  const [arama, setArama] = useState('');
  const sutun = useSutunSayisi(400, { max: 3 });
  const [durum, setDurum] = useState('hepsi');
  const [kategori, setKategori] = useState('Tümü');

  // Algoritma yalnızca dolap / tarifler / ayar değişince yeniden çalışır.
  const siraliTarifler = useMemo(() => tarifleriSirala(tarifler, baglam), [tarifler, baglam]);

  const gosterilenler = useMemo(
    () =>
      siraliTarifler.filter(({ tarif, uyum }) => {
        if (uyum.yuzde === 0) return false;
        if (kategori !== 'Tümü' && tarif.kategori !== kategori) return false;
        if (!iceriyor(tarif.ad, arama)) return false;
        switch (durum) {
          case 'hazir':
            return uyum.eksikler.length === 0;
          case 'az-eksik':
            return uyum.eksikler.length >= 1 && uyum.eksikler.length <= 2;
          case 'skt':
            return uyum.sktKullanilan.length > 0;
          case 'hizli':
            return tarif.sure <= 20;
          default:
            return true;
        }
      }),
    [siraliTarifler, kategori, arama, durum]
  );

  const hazirSayisi = siraliTarifler.filter((x) => x.uyum.eksikler.length === 0).length;

  if (dolapBos) {
    return (
      <BosDurum
        emoji="🤔"
        baslik="Önce dolabını doldur"
        mesaj="Evde hangi malzemeler olduğunu söylersen, onlarla yapabileceğin tarifleri burada sıralarız."
        aksiyonBaslik="Malzeme Ekle"
        onAksiyon={() => router.push('/malzeme/ekle')}
      />
    );
  }

  return (
    <FlatList
      key={`liste-${sutun}`}
      numColumns={sutun}
      columnWrapperStyle={sutun > 1 ? { gap: bosluk.m } : undefined}
      data={izgarayiTamamla(gosterilenler, sutun)}
      keyExtractor={(x) => (x.bos ? x.id : x.tarif.id)}
      contentContainerStyle={styles.liste}
      keyboardShouldPersistTaps="handled"
      ItemSeparatorComponent={() => <View style={{ height: bosluk.s }} />}
      ListHeaderComponent={
        <View style={{ gap: bosluk.m, marginBottom: bosluk.m }}>
          <View style={styles.ozet}>
            <Text style={styles.ozetSayi}>{hazirSayisi}</Text>
            <Text style={styles.ozetYazi}>tarifi şu an elindeki malzemelerle hemen yapabilirsin.</Text>
          </View>
          <AramaCubugu value={arama} onChangeText={setArama} placeholder="Tarif ara" />
          <FiltreCipleri secenekler={DURUM_FILTRELERI} secili={durum} onSec={setDurum} />
          <FiltreCipleri secenekler={['Tümü', ...TARIF_KATEGORILERI]} secili={kategori} onSec={setKategori} />
        </View>
      }
      ListEmptyComponent={
        <BosDurum emoji="🍳" baslik="Bu filtreye uyan tarif yok" mesaj="Filtreleri değiştir ya da dolabına malzeme ekle." />
      }
      renderItem={({ item }) =>
        item.bos ? (
          <View style={{ flex: 1 }} />
        ) : (
          <View style={{ flex: 1 }}>
            <TarifKarti
              tarif={item.tarif}
              uyum={item.uyum}
              katalogHaritasi={harita}
              favori={favoriler.includes(item.tarif.id)}
              onPress={() => router.push(`/tarif/${item.tarif.id}`)}
            />
          </View>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  liste: { padding: bosluk.l, paddingBottom: 40 },
  ozet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: bosluk.m,
    backgroundColor: renkler.basariAcik,
    padding: bosluk.m,
    borderRadius: 14,
  },
  ozetSayi: { fontSize: 32, fontWeight: '800', color: renkler.basari },
  ozetYazi: { flex: 1, color: renkler.basari, fontWeight: '600', fontSize: 15 },
});
