// MALZEME DÜZENLE (dinamik rota: /malzeme/[id])
// URL'deki id, dolaptaki kaydın id'sidir. Miktar ve son kullanma tarihi düzenlenir.

import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { uyar } from '../../src/utils/uyari';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { useDolapStore } from '../../src/store/useDolapStore';
import { useKatalog } from '../../src/hooks/useVeriler';
import { dolapKaydiDogrula, hataVarMi } from '../../src/utils/dogrulama';
import { tarihMetniniCoz, tarihMetnineCevir } from '../../src/utils/tarih';
import Girdi from '../../src/components/Girdi';
import Buton from '../../src/components/Buton';
import BosDurum from '../../src/components/BosDurum';
import { SktRozeti } from '../../src/components/Rozet';
import { renkler, bosluk, yaricap, golge } from '../../src/constants/theme';
import { malzemeEmojisi } from '../../src/data/malzemeler';

export default function MalzemeDuzenleEkrani() {
  const { id } = useLocalSearchParams();
  const kayit = useDolapStore((s) => s.dolap.find((d) => d.id === id));
  const dolapKaydiGuncelle = useDolapStore((s) => s.dolapKaydiGuncelle);
  const dolaptanCikar = useDolapStore((s) => s.dolaptanCikar);
  const { harita } = useKatalog();

  const [miktar, setMiktar] = useState(kayit?.miktar || '');
  const [skt, setSkt] = useState(tarihMetnineCevir(kayit?.skt));
  const [hatalar, setHatalar] = useState({});

  if (!kayit) {
    return (
      <BosDurum
        emoji="🤷"
        baslik="Malzeme bulunamadı"
        mesaj="Bu malzeme dolabından çıkarılmış olabilir."
        aksiyonBaslik="Geri dön"
        onAksiyon={() => router.back()}
      />
    );
  }

  const malzeme = harita[kayit.malzemeId];

  const kaydet = () => {
    const h = dolapKaydiDogrula({ miktar, skt });
    setHatalar(h);
    if (hataVarMi(h)) return;

    const tarih = skt.trim() ? tarihMetniniCoz(skt) : null;
    dolapKaydiGuncelle(kayit.id, {
      miktar: miktar.trim(),
      skt: tarih ? tarih.toISOString() : null,
    });
    router.back();
  };

  const sil = () =>
    uyar('Dolaptan çıkar', `${malzeme?.ad} dolabından çıkarılsın mı?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkar',
        style: 'destructive',
        onPress: () => {
          router.back();
          dolaptanCikar(kayit.id);
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: malzeme?.ad || 'Malzeme' }} />
      <ScrollView contentContainerStyle={styles.icerik} keyboardShouldPersistTaps="handled">
        <View style={styles.baslikKart}>
          <Text style={styles.emoji}>{malzemeEmojisi(malzeme)}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.ad}>{malzeme?.ad}</Text>
            <Text style={styles.kategori}>{malzeme?.kategori}</Text>
          </View>
          <SktRozeti skt={kayit.skt} />
        </View>

        <Girdi
          etiket="Miktar (isteğe bağlı)"
          placeholder="Ör. 6 adet, 500 g, yarım paket"
          value={miktar}
          onChangeText={(t) => {
            setMiktar(t);
            setHatalar((h) => ({ ...h, miktar: undefined }));
          }}
          hata={hatalar.miktar}
          maxLength={40}
        />

        <Girdi
          etiket="Son kullanma tarihi (isteğe bağlı)"
          placeholder="GG.AA.YYYY"
          value={skt}
          onChangeText={(t) => {
            setSkt(t);
            setHatalar((h) => ({ ...h, skt: undefined }));
          }}
          keyboardType="numbers-and-punctuation"
          hata={hatalar.skt}
          ipucu="Tarihi yaklaşan malzemeler, onları kullanan tariflerde öne çıkar."
          maxLength={10}
        />

        <Buton baslik="Kaydet" ikon="save-outline" onPress={kaydet} style={{ marginTop: bosluk.s }} />
        <Buton baslik="Dolaptan çıkar" tur="tehlike" ikon="trash-outline" onPress={sil} style={{ marginTop: bosluk.m }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  icerik: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.l },
  baslikKart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: bosluk.m,
    backgroundColor: renkler.kart,
    padding: bosluk.l,
    borderRadius: yaricap.l,
    marginBottom: bosluk.l,
    ...golge,
  },
  emoji: { fontSize: 36 },
  ad: { fontSize: 20, fontWeight: '800', color: renkler.yazi },
  kategori: { fontSize: 14, color: renkler.yaziIkincil, marginTop: 2 },
});
