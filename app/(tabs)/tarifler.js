// TARİFLER: tüm tarifler (yerleşik + kullanıcı). Favori ve "benim tariflerim" filtreleri.

import { useMemo, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTarifStore } from '../../src/store/useTarifStore';
import { useTumTarifler } from '../../src/hooks/useVeriler';
import { iceriyor } from '../../src/utils/yardimci';
import { useSutunSayisi, izgarayiTamamla } from '../../src/hooks/useSutunSayisi';
import AramaCubugu from '../../src/components/AramaCubugu';
import FiltreCipleri from '../../src/components/FiltreCipleri';
import TarifKarti from '../../src/components/TarifKarti';
import BosDurum from '../../src/components/BosDurum';
import YuzenButon from '../../src/components/YuzenButon';
import { bosluk, TARIF_KATEGORILERI } from '../../src/constants/theme';

const KAYNAKLAR = [
  { deger: 'tumu', etiket: 'Tümü' },
  { deger: 'favori', etiket: '❤️ Favoriler' },
  { deger: 'benim', etiket: '✍️ Benim tariflerim' },
];

export default function TariflerEkrani() {
  const tarifler = useTumTarifler();
  const favoriler = useTarifStore((s) => s.favoriler);

  const [arama, setArama] = useState('');
  const sutun = useSutunSayisi(400, { max: 3 });
  const [kaynak, setKaynak] = useState('tumu');
  const [kategori, setKategori] = useState('Tümü');

  const gosterilenler = useMemo(
    () =>
      tarifler
        .filter((t) => (kaynak === 'favori' ? favoriler.includes(t.id) : kaynak === 'benim' ? !t.yerlesik : true))
        .filter((t) => kategori === 'Tümü' || t.kategori === kategori)
        .filter((t) => iceriyor(t.ad, arama))
        .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    [tarifler, favoriler, kaynak, kategori, arama]
  );

  const bosMesaj =
    kaynak === 'favori'
      ? { emoji: '🤍', baslik: 'Henüz favorin yok', mesaj: 'Tarif detayındaki kalbe dokunarak favorilere ekleyebilirsin.' }
      : kaynak === 'benim'
      ? { emoji: '✍️', baslik: 'Henüz kendi tarifin yok', mesaj: 'Sağ alttaki + butonuyla ilk tarifini ekle.' }
      : { emoji: '🔍', baslik: 'Tarif bulunamadı', mesaj: 'Aramayı ya da filtreleri değiştir.' };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        key={`liste-${sutun}`}
      numColumns={sutun}
      columnWrapperStyle={sutun > 1 ? { gap: bosluk.m } : undefined}
      data={izgarayiTamamla(gosterilenler, sutun)}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.liste}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={{ height: bosluk.s }} />}
        ListHeaderComponent={
          <View style={{ gap: bosluk.m, marginBottom: bosluk.m }}>
            <AramaCubugu value={arama} onChangeText={setArama} placeholder="Tarif ara" />
            <FiltreCipleri secenekler={KAYNAKLAR} secili={kaynak} onSec={setKaynak} />
            <FiltreCipleri secenekler={['Tümü', ...TARIF_KATEGORILERI]} secili={kategori} onSec={setKategori} />
          </View>
        }
        ListEmptyComponent={<BosDurum {...bosMesaj} />}
        renderItem={({ item }) =>
          item.bos ? (
            <View style={{ flex: 1 }} />
          ) : (
            <View style={{ flex: 1 }}>
              <TarifKarti
                tarif={item}
                favori={favoriler.includes(item.id)}
                onPress={() => router.push(`/tarif/${item.id}`)}
              />
            </View>
          )
        }
      />
      <YuzenButon onPress={() => router.push('/tarif/form')} etiket="Tarif ekle" />
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { padding: bosluk.l, paddingBottom: 100 },
});
