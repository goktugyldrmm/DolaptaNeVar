// TARİF DETAYI (dinamik rota: /tarif/[id])
// Malzemelerin dolaptaki durumu (var / ikame / eksik), eksikleri alışveriş listesine ekleme,
// adımlar, favori, pişirme moduna geçiş ve (kullanıcı tarifiyse) düzenle / sil.

import { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { uyar } from '../../../src/utils/uyari';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTarifStore } from '../../../src/store/useTarifStore';
import { useAlisverisStore } from '../../../src/store/useAlisverisStore';
import { useKatalog, useTumTarifler, useEslestirmeBaglami } from '../../../src/hooks/useVeriler';
import { tarifUyumu } from '../../../src/utils/eslestirme';
import { malzemeEmojisi } from '../../../src/data/malzemeler';
import { basHarfBuyuk } from '../../../src/utils/yardimci';
import Buton from '../../../src/components/Buton';
import BosDurum from '../../../src/components/BosDurum';
import BolumBasligi from '../../../src/components/BolumBasligi';
import { UyumRozeti } from '../../../src/components/Rozet';
import { renkler, bosluk, yaricap, golge } from '../../../src/constants/theme';

const DURUM_GORUNUMU = {
  var: { ikon: 'checkmark-circle', renk: renkler.basari },
  ikame: { ikon: 'swap-horizontal', renk: renkler.uyari },
  eksik: { ikon: 'close-circle', renk: renkler.tehlike },
};

export default function TarifDetayEkrani() {
  const { id } = useLocalSearchParams();
  const tarifler = useTumTarifler();
  const tarif = tarifler.find((t) => t.id === id);

  const favori = useTarifStore((s) => s.favoriler.includes(id));
  const favoriDegistir = useTarifStore((s) => s.favoriDegistir);
  const tarifSil = useTarifStore((s) => s.tarifSil);
  const alisverisineEkle = useAlisverisStore((s) => s.malzemeleriEkle);

  const baglam = useEslestirmeBaglami();
  const { harita } = useKatalog();
  const uyum = useMemo(() => (tarif ? tarifUyumu(tarif, baglam) : null), [tarif, baglam]);

  if (!tarif) {
    return (
      <BosDurum
        emoji="📭"
        baslik="Tarif bulunamadı"
        mesaj="Bu tarif silinmiş olabilir."
        aksiyonBaslik="Tariflere dön"
        onAksiyon={() => router.back()}
      />
    );
  }

  const adGetir = (malzemeId) => harita[malzemeId]?.ad || 'Bilinmeyen malzeme';

  // Önce zorunlu eksikler; hepsi tamamsa isteğe bağlı eksikler listeye eklenebilir.
  const zorunluEksikler = uyum.eksikler;
  const tumEksikler = tarif.malzemeler.filter((m) => uyum.durumlar[m.id]?.durum === 'eksik').map((m) => m.id);
  const eklenecekEksikler = zorunluEksikler.length ? zorunluEksikler : tumEksikler;

  const eksikleriListeyeEkle = (idler) => {
    const eklenen = alisverisineEkle(idler.map((mid) => ({ id: mid, ad: adGetir(mid) })));
    uyar(
      'Alışveriş listesi',
      eklenen > 0 ? `${eklenen} malzeme alışveriş listene eklendi.` : 'Bu malzemeler zaten listende.'
    );
  };

  const silOnayi = () =>
    uyar('Tarifi sil', `"${tarif.ad}" kalıcı olarak silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          router.back();
          tarifSil(tarif.id);
        },
      },
    ]);

  return (
    <>
      <Stack.Screen
        options={{
          title: tarif.ad,
          headerRight: () => (
            <Pressable onPress={() => favoriDegistir(tarif.id)} hitSlop={12} accessibilityLabel="Favori">
              <Ionicons name={favori ? 'heart' : 'heart-outline'} size={24} color={renkler.beyaz} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.icerik}>
        {/* Üst bilgi kartı */}
        <View style={styles.ustKart}>
          <Text style={styles.buyukEmoji}>{tarif.emoji || '🍽️'}</Text>
          <Text style={styles.ad}>{tarif.ad}</Text>
          <View style={styles.bilgiSatiri}>
            <Bilgi ikon="time-outline" metin={`${tarif.sure} dk`} />
            <Bilgi ikon="people-outline" metin={`${tarif.porsiyon} kişilik`} />
            <Bilgi ikon="speedometer-outline" metin={tarif.zorluk} />
          </View>
          <View style={styles.uyumKutu}>
            <UyumRozeti yuzde={uyum.yuzde} />
            <Text style={styles.uyumYazi}>
              {uyum.zorunluSayisi} zorunlu malzemeden {uyum.varSayisi} tanesi var
              {uyum.ikameSayisi ? `, ${uyum.ikameSayisi} tanesi ikameyle karşılanıyor` : ''}.
            </Text>
          </View>
        </View>

        {/* Malzemeler */}
        <BolumBasligi baslik="Malzemeler" />
        <View style={styles.kart}>
          {tarif.malzemeler.map((m) => {
            const d = uyum.durumlar[m.id] || { durum: 'eksik' };
            const gorunum = DURUM_GORUNUMU[d.durum];
            return (
              <View key={m.id} style={styles.malzemeSatiri}>
                <Ionicons name={gorunum.ikon} size={22} color={gorunum.renk} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.malzemeAd}>
                    {malzemeEmojisi(harita[m.id])} {adGetir(m.id)}
                    {m.opsiyonel ? <Text style={styles.opsiyonel}>  (isteğe bağlı)</Text> : null}
                  </Text>
                  {d.durum === 'ikame' ? (
                    <Text style={styles.ikame}>Yerine: {d.yerine.map(adGetir).join(' + ')}</Text>
                  ) : null}
                  {d.tarihiGecti ? <Text style={styles.gecmis}>Dolabındakinin tarihi geçmiş</Text> : null}
                </View>
                <Text style={styles.miktar}>{basHarfBuyuk(m.miktar)}</Text>
              </View>
            );
          })}
        </View>

        {eklenecekEksikler.length > 0 ? (
          <Buton
            baslik={
              zorunluEksikler.length
                ? `Eksikleri alışveriş listesine ekle (${eklenecekEksikler.length})`
                : `İsteğe bağlı eksikleri listeye ekle (${eklenecekEksikler.length})`
            }
            tur="ikincil"
            ikon="cart-outline"
            onPress={() => eksikleriListeyeEkle(eklenecekEksikler)}
            style={{ marginTop: bosluk.m }}
          />
        ) : null}

        {/* Adımlar */}
        <BolumBasligi baslik="Hazırlanışı" />
        <View style={styles.kart}>
          {tarif.adimlar.map((adim, i) => (
            <View key={i} style={styles.adimSatiri}>
              <View style={styles.adimNo}>
                <Text style={styles.adimNoYazi}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.adimMetin}>{adim.metin}</Text>
                {adim.sure ? <Text style={styles.adimSure}>⏱ {adim.sure} dk</Text> : null}
              </View>
            </View>
          ))}
        </View>

        <Buton
          baslik="Pişirmeye Başla"
          ikon="flame"
          onPress={() => router.push(`/tarif/${tarif.id}/pisir`)}
          style={{ marginTop: bosluk.l }}
        />

        {!tarif.yerlesik ? (
          <View style={styles.sahipButonlari}>
            <Buton
              baslik="Düzenle"
              tur="ikincil"
              ikon="create-outline"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/tarif/form', params: { id: tarif.id } })}
            />
            <Buton baslik="Sil" tur="tehlike" ikon="trash-outline" style={{ flex: 1 }} onPress={silOnayi} />
          </View>
        ) : null}
      </ScrollView>
    </>
  );
}

function Bilgi({ ikon, metin }) {
  return (
    <View style={styles.bilgi}>
      <Ionicons name={ikon} size={16} color={renkler.yaziIkincil} />
      <Text style={styles.bilgiYazi}>{metin}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  icerik: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.l, paddingBottom: 48 },
  ustKart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    padding: bosluk.l,
    alignItems: 'center',
    ...golge,
  },
  buyukEmoji: { fontSize: 56 },
  ad: { fontSize: 24, fontWeight: '800', color: renkler.yazi, marginTop: bosluk.s, textAlign: 'center' },
  bilgiSatiri: { flexDirection: 'row', gap: bosluk.l, marginTop: bosluk.m },
  bilgi: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bilgiYazi: { color: renkler.yaziIkincil, fontSize: 14 },
  uyumKutu: { flexDirection: 'row', alignItems: 'center', gap: bosluk.s, marginTop: bosluk.m },
  uyumYazi: { flex: 1, color: renkler.yaziIkincil, fontSize: 13 },
  kart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    paddingHorizontal: bosluk.l,
    paddingVertical: bosluk.s,
    ...golge,
  },
  malzemeSatiri: { flexDirection: 'row', alignItems: 'center', gap: bosluk.m, paddingVertical: 10 },
  malzemeAd: { fontSize: 16, color: renkler.yazi, fontWeight: '600' },
  opsiyonel: { fontSize: 13, color: renkler.yaziIkincil, fontWeight: '400' },
  ikame: { fontSize: 13, color: renkler.uyari, marginTop: 2 },
  gecmis: { fontSize: 13, color: renkler.tehlike, marginTop: 2 },
  miktar: { fontSize: 13, color: renkler.yaziIkincil, maxWidth: 130, textAlign: 'right' },
  not: { fontSize: 12, color: renkler.yaziIkincil, marginTop: 6, textAlign: 'center' },
  adimSatiri: { flexDirection: 'row', gap: bosluk.m, paddingVertical: 10 },
  adimNo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: renkler.birincilAcik,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adimNoYazi: { color: renkler.birincil, fontWeight: '800' },
  adimMetin: { fontSize: 15, color: renkler.yazi, lineHeight: 22 },
  adimSure: { fontSize: 13, color: renkler.yaziIkincil, marginTop: 4 },
  sahipButonlari: { flexDirection: 'row', gap: bosluk.m, marginTop: bosluk.m },
});
