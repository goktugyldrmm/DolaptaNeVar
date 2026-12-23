// MALZEME EKLE: katalogdan çoklu seçim + listede olmayan özel malzeme ekleme.

import { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { uyar } from '../../src/utils/uyari';
import { router } from 'expo-router';
import { useDolapStore } from '../../src/store/useDolapStore';
import { useKatalog } from '../../src/hooks/useVeriler';
import { iceriyor } from '../../src/utils/yardimci';
import { sktGectiMi } from '../../src/utils/tarih';
import { ozelMalzemeDogrula, hataVarMi } from '../../src/utils/dogrulama';
import AramaCubugu from '../../src/components/AramaCubugu';
import FiltreCipleri from '../../src/components/FiltreCipleri';
import OnayKutusu from '../../src/components/OnayKutusu';
import Girdi from '../../src/components/Girdi';
import Buton from '../../src/components/Buton';
import BosDurum from '../../src/components/BosDurum';
import { renkler, bosluk, yaricap, MALZEME_KATEGORILERI, golge } from '../../src/constants/theme';
import { malzemeEmojisi } from '../../src/data/malzemeler';

export default function MalzemeEkleEkrani() {
  const dolap = useDolapStore((s) => s.dolap);
  const malzemeleriEkle = useDolapStore((s) => s.malzemeleriEkle);
  const ozelMalzemeEkle = useDolapStore((s) => s.ozelMalzemeEkle);
  const { liste: katalog, harita } = useKatalog();

  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState('Tümü');
  const [secilenler, setSecilenler] = useState([]); // seçilen malzeme id'leri

  // Özel malzeme formu
  const [ozelAcik, setOzelAcik] = useState(false);
  const [ozelAd, setOzelAd] = useState('');
  const [ozelKategori, setOzelKategori] = useState(null);
  const [ozelHatalar, setOzelHatalar] = useState({});

  // Dolapta geçerli (tarihi geçmemiş ya da SKT'siz) olanları listede göstermiyoruz.
  // Tarihi geçmiş olanlar listede kalır; seçilirse eski kayıt yenisiyle değiştirilir.
  const dolaptakiler = useMemo(
    () => new Set(dolap.filter((d) => !sktGectiMi(d.skt)).map((d) => d.malzemeId)),
    [dolap]
  );
  const tarihiGecenler = useMemo(
    () => new Set(dolap.filter((d) => sktGectiMi(d.skt)).map((d) => d.malzemeId)),
    [dolap]
  );

  const gosterilenler = useMemo(
    () =>
      katalog
        .filter((m) => !dolaptakiler.has(m.id))
        .filter((m) => kategori === 'Tümü' || m.kategori === kategori)
        .filter((m) => iceriyor(m.ad, arama))
        .sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    [katalog, dolaptakiler, kategori, arama]
  );

  const secimDegistir = (id) =>
    setSecilenler((onceki) => (onceki.includes(id) ? onceki.filter((x) => x !== id) : [...onceki, id]));

  const ekleVeDon = () => {
    malzemeleriEkle(secilenler); // tarihi geçmiş eski kayıtları yenisiyle değiştirir
    router.back();
  };

  const kaydet = () => {
    const yenilenecekler = secilenler.filter((id) => tarihiGecenler.has(id));
    if (yenilenecekler.length === 0) {
      ekleVeDon();
      return;
    }
    const adlar = yenilenecekler.map((id) => harita[id]?.ad || id).join(', ');
    uyar(
      'Tarihi geçmiş kayıt',
      `${adlar} dolabında tarihi geçmiş olarak duruyor. Eski kayıt silinip miktarı ve son kullanma tarihi boş yeni bir kayıtla değiştirilecek. Devam edilsin mi?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Değiştir', onPress: ekleVeDon },
      ]
    );
  };

  const ozelMalzemeKaydet = () => {
    const hatalar = ozelMalzemeDogrula({ ad: ozelAd, kategori: ozelKategori }, katalog);
    setOzelHatalar(hatalar);
    if (hataVarMi(hatalar)) return;

    const id = ozelMalzemeEkle({ ad: ozelAd, kategori: ozelKategori });
    setSecilenler((onceki) => [...onceki, id]); // yeni malzemeyi otomatik seç
    setOzelAd('');
    setOzelKategori(null);
    setOzelAcik(false);
    setArama('');
    uyar('Eklendi', `"${ozelAd.trim()}" listeye eklendi ve seçildi.`);
  };

  const ozelForm = ozelAcik ? (
    <View style={styles.ozelKart}>
      <Text style={styles.ozelBaslik}>Listede olmayan malzeme</Text>
      <Girdi
        etiket="Malzeme adı"
        placeholder="Ör. Hindistan cevizi"
        value={ozelAd}
        onChangeText={(t) => {
          setOzelAd(t);
          setOzelHatalar((h) => ({ ...h, ad: undefined }));
        }}
        hata={ozelHatalar.ad}
      />
      <Text style={styles.etiket}>Kategori</Text>
      <FiltreCipleri secenekler={MALZEME_KATEGORILERI} secili={ozelKategori} onSec={setOzelKategori} />
      {ozelHatalar.kategori ? <Text style={styles.hata}>{ozelHatalar.kategori}</Text> : null}
      <View style={styles.ozelButonlar}>
        <Buton baslik="Vazgeç" tur="hayalet" kucuk onPress={() => setOzelAcik(false)} />
        <Buton baslik="Ekle ve seç" kucuk onPress={ozelMalzemeKaydet} />
      </View>
    </View>
  ) : (
    <Pressable onPress={() => setOzelAcik(true)} style={styles.ozelLink}>
      <Text style={styles.ozelLinkYazi}>Aradığın malzeme listede yok mu? Kendin ekle +</Text>
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        data={gosterilenler}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.liste}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: bosluk.m, marginBottom: bosluk.s }}>
            <AramaCubugu value={arama} onChangeText={setArama} placeholder="Malzeme ara (ör. domates)" />
            <FiltreCipleri secenekler={['Tümü', ...MALZEME_KATEGORILERI]} secili={kategori} onSec={setKategori} />
            {ozelForm}
          </View>
        }
        ListEmptyComponent={
          <BosDurum
            emoji="🔍"
            baslik="Malzeme bulunamadı"
            mesaj="Bu malzeme dolabında olabilir ya da listede yoktur. Yukarıdan kendin ekleyebilirsin."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.satir}>
            <OnayKutusu
              secili={secilenler.includes(item.id)}
              onPress={() => secimDegistir(item.id)}
              baslik={`${malzemeEmojisi(item)}  ${item.ad}`}
              altBaslik={
                tarihiGecenler.has(item.id)
                  ? 'Dolabındakinin tarihi geçmiş · yenisiyle değiştirilir'
                  : item.ozel
                  ? `${item.kategori} · senin eklediğin`
                  : item.kategori
              }
            />
          </View>
        )}
      />
      <View style={styles.altBar}>
        <Buton
          baslik={secilenler.length ? `Dolaba ekle (${secilenler.length})` : 'Malzeme seç'}
          ikon="checkmark"
          devreDisi={secilenler.length === 0}
          onPress={kaydet}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  liste: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.l, paddingBottom: 24 },
  satir: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.m,
    paddingHorizontal: bosluk.m,
    marginBottom: bosluk.s,
    ...golge,
  },
  altBar: {
    padding: bosluk.l,
    backgroundColor: renkler.kart,
    borderTopWidth: 1,
    borderTopColor: renkler.kenar,
  },
  ozelLink: { paddingVertical: 4 },
  ozelLinkYazi: { color: renkler.birincil, fontWeight: '700' },
  ozelKart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    padding: bosluk.l,
    borderWidth: 1.5,
    borderColor: renkler.birincilAcik,
  },
  ozelBaslik: { fontSize: 16, fontWeight: '800', color: renkler.yazi, marginBottom: bosluk.m },
  etiket: { fontSize: 14, fontWeight: '600', color: renkler.yazi, marginBottom: 6 },
  hata: { color: renkler.tehlike, fontSize: 13, marginTop: 4 },
  ozelButonlar: { flexDirection: 'row', justifyContent: 'flex-end', gap: bosluk.s, marginTop: bosluk.m },
});
