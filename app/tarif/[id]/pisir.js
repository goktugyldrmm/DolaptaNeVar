// PİŞİRME MODU (iç içe dinamik rota: /tarif/[id]/pisir)
// Tarifi adım adım gösterir. Süresi olan adımlarda geri sayım sayacı vardır.
// Sonunda kullanılan malzemeler dolaptan düşülebilir.

import { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Vibration, StyleSheet } from 'react-native';
import { uyar } from '../../../src/utils/uyari';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { useDolapStore } from '../../../src/store/useDolapStore';
import { useKatalog, useTumTarifler, useEslestirmeBaglami } from '../../../src/hooks/useVeriler';
import { kullanilanMalzemeler } from '../../../src/utils/eslestirme';
import Buton from '../../../src/components/Buton';
import BosDurum from '../../../src/components/BosDurum';
import OnayKutusu from '../../../src/components/OnayKutusu';
import { renkler, bosluk, yaricap, golge } from '../../../src/constants/theme';

function sureYaz(saniye) {
  const dk = Math.floor(saniye / 60);
  const sn = saniye % 60;
  return `${String(dk).padStart(2, '0')}:${String(sn).padStart(2, '0')}`;
}

export default function PisirmeEkrani() {
  const { id } = useLocalSearchParams();
  const tarif = useTumTarifler().find((t) => t.id === id);
  const malzemeleriTuket = useDolapStore((s) => s.malzemeleriTuket);
  const { harita } = useKatalog();
  const baglam = useEslestirmeBaglami();

  // Local state: hangi adımdayız, bitti mi, sayaç
  const [adimNo, setAdimNo] = useState(0);
  const [bitti, setBitti] = useState(false);
  const [kalan, setKalan] = useState(0); // saniye
  const [calisiyor, setCalisiyor] = useState(false);

  const adim = tarif?.adimlar[adimNo];

  // Adım değişince sayacı o adımın süresine göre sıfırla
  useEffect(() => {
    setCalisiyor(false);
    setKalan(adim?.sure ? adim.sure * 60 : 0);
  }, [adimNo, adim?.sure]);

  // Sayaç çalışırken her saniye 1 azalt; ekrandan çıkınca interval temizlenir
  useEffect(() => {
    if (!calisiyor) return undefined;
    const zamanlayici = setInterval(() => setKalan((k) => Math.max(k - 1, 0)), 1000);
    return () => clearInterval(zamanlayici);
  }, [calisiyor]);

  // Süre dolunca titreşim + uyarı
  useEffect(() => {
    if (calisiyor && kalan === 0) {
      setCalisiyor(false);
      Vibration.vibrate([0, 500, 250, 500]);
      uyar('⏰ Süre doldu', 'Bu adımın süresi bitti. Hazırsan sonraki adıma geç.');
    }
  }, [kalan, calisiyor]);

  // Pişirmede gerçekten kullanılan ve dolaptan düşülebilecek malzemeler
  // (ikameyle kullanılanlar dahil). Hesap: src/utils/eslestirme.js -> kullanilanMalzemeler
  const kullanilanlar = useMemo(
    () => (tarif ? kullanilanMalzemeler(tarif, baglam, harita) : []),
    [tarif, baglam, harita]
  );

  const kullanilanIdler = kullanilanlar.map((k) => k.id);
  const [dusulecekler, setDusulecekler] = useState(null); // null = henüz seçilmedi -> hepsi seçili say
  const seciliListe = dusulecekler ?? kullanilanIdler;

  if (!tarif) {
    return <BosDurum emoji="📭" baslik="Tarif bulunamadı" aksiyonBaslik="Geri dön" onAksiyon={() => router.back()} />;
  }

  const toplam = tarif.adimlar.length;

  // ---- BİTİŞ EKRANI ----
  if (bitti) {
    const secimDegistir = (mid) =>
      setDusulecekler(seciliListe.includes(mid) ? seciliListe.filter((x) => x !== mid) : [...seciliListe, mid]);

    return (
      <ScrollView contentContainerStyle={styles.icerik}>
        <Stack.Screen options={{ title: 'Afiyet olsun!' }} />
        <Text style={styles.bitisEmoji}>🎉</Text>
        <Text style={styles.bitisBaslik}>{tarif.ad} hazır!</Text>

        {kullanilanlar.length > 0 ? (
          <>
            <Text style={styles.bitisAciklama}>
              Biten malzemeleri dolabından düşelim mi? Hâlâ elinde kalanların işaretini kaldır.
            </Text>
            <View style={styles.kart}>
              {kullanilanlar.map(({ id: mid, yerineGectigi }) => (
                <OnayKutusu
                  key={mid}
                  secili={seciliListe.includes(mid)}
                  onPress={() => secimDegistir(mid)}
                  baslik={harita[mid]?.ad || mid}
                  altBaslik={yerineGectigi ? `${harita[yerineGectigi]?.ad || yerineGectigi} yerine kullanıldı` : null}
                />
              ))}
            </View>
            <Buton
              baslik={`Seçilenleri dolaptan düş (${seciliListe.length})`}
              ikon="checkmark-done"
              devreDisi={seciliListe.length === 0}
              onPress={() => {
                malzemeleriTuket(seciliListe);
                router.back();
              }}
              style={{ marginTop: bosluk.l }}
            />
          </>
        ) : null}
        <Buton baslik="Dolaba dokunmadan bitir" tur="hayalet" onPress={() => router.back()} style={{ marginTop: bosluk.s }} />
      </ScrollView>
    );
  }

  // ---- ADIM EKRANI ----
  return (
    <View style={styles.ekran}>
      <Stack.Screen options={{ title: tarif.ad }} />

      <View style={styles.ilerlemeArka}>
        <View style={[styles.ilerleme, { width: `${((adimNo + 1) / toplam) * 100}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.icerik}>
        <Text style={styles.adimSayaci}>
          Adım {adimNo + 1} / {toplam}
        </Text>
        <Text style={styles.adimMetin}>{adim.metin}</Text>

        {adim.sure ? (
          <View style={styles.sayacKart}>
            <Text style={[styles.sayac, kalan === 0 && { color: renkler.basari }]}>{sureYaz(kalan)}</Text>
            <View style={styles.sayacButonlari}>
              <Buton
                baslik={calisiyor ? 'Duraklat' : kalan === 0 ? 'Bitti' : 'Başlat'}
                ikon={calisiyor ? 'pause' : 'play'}
                devreDisi={kalan === 0}
                kucuk
                onPress={() => setCalisiyor((c) => !c)}
              />
              <Buton
                baslik="Sıfırla"
                tur="ikincil"
                ikon="refresh"
                kucuk
                onPress={() => {
                  setCalisiyor(false);
                  setKalan(adim.sure * 60);
                }}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.altBar}>
        <Buton
          baslik="Önceki"
          tur="ikincil"
          ikon="arrow-back"
          devreDisi={adimNo === 0}
          onPress={() => setAdimNo((n) => n - 1)}
          style={{ flex: 1 }}
        />
        {adimNo < toplam - 1 ? (
          <Buton baslik="Sonraki" ikon="arrow-forward" onPress={() => setAdimNo((n) => n + 1)} style={{ flex: 1 }} />
        ) : (
          <Buton baslik="Bitir" ikon="checkmark" onPress={() => setBitti(true)} style={{ flex: 1 }} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  ilerlemeArka: { height: 6, backgroundColor: renkler.birincilAcik },
  ilerleme: { height: 6, backgroundColor: renkler.birincil },
  icerik: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.xl, paddingBottom: 40 },
  adimSayaci: { fontSize: 15, color: renkler.birincil, fontWeight: '800', marginBottom: bosluk.m },
  adimMetin: { fontSize: 24, lineHeight: 34, color: renkler.yazi, fontWeight: '600' },
  sayacKart: {
    marginTop: bosluk.xl,
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    padding: bosluk.l,
    alignItems: 'center',
    ...golge,
  },
  sayac: { fontSize: 56, fontWeight: '800', color: renkler.yazi, fontVariant: ['tabular-nums'] },
  sayacButonlari: { flexDirection: 'row', gap: bosluk.m, marginTop: bosluk.m },
  altBar: {
    flexDirection: 'row',
    gap: bosluk.m,
    padding: bosluk.l,
    backgroundColor: renkler.kart,
    borderTopWidth: 1,
    borderTopColor: renkler.kenar,
  },
  bitisEmoji: { fontSize: 64, textAlign: 'center' },
  bitisBaslik: { fontSize: 26, fontWeight: '800', color: renkler.yazi, textAlign: 'center', marginTop: bosluk.s },
  bitisAciklama: { fontSize: 15, color: renkler.yaziIkincil, textAlign: 'center', marginVertical: bosluk.l, lineHeight: 21 },
  kart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    paddingHorizontal: bosluk.l,
    paddingVertical: bosluk.s,
    ...golge,
  },
});
