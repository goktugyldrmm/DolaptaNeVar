// TARİF EKLE / DÜZENLE
// /tarif/form            -> yeni tarif
// /tarif/form?id=xxx     -> mevcut (kullanıcıya ait) tarifi düzenle (parametre aktarımı)

import { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTarifStore } from '../../src/store/useTarifStore';
import { useKatalog, useTumTarifler } from '../../src/hooks/useVeriler';
import { tarifDogrula, hataVarMi } from '../../src/utils/dogrulama';
import { iceriyor } from '../../src/utils/yardimci';
import Girdi from '../../src/components/Girdi';
import Buton from '../../src/components/Buton';
import BosDurum from '../../src/components/BosDurum';
import FiltreCipleri from '../../src/components/FiltreCipleri';
import BolumBasligi from '../../src/components/BolumBasligi';
import AramaCubugu from '../../src/components/AramaCubugu';
import {
  renkler,
  bosluk,
  yaricap,
  TARIF_KATEGORILERI,
  ZORLUKLAR,
  TARIF_EMOJILERI,
  golge,
} from '../../src/constants/theme';

const BOS_FORM = {
  ad: '',
  emoji: '🍲',
  kategori: null,
  sure: '',
  porsiyon: '2',
  zorluk: 'Kolay',
  malzemeler: [],
  adimlar: [{ metin: '', sure: '' }],
};

// Store'daki tarifi form state'ine çevirir (sayılar metin kutularında string tutulur)
function tariftenForm(t) {
  return {
    ad: t.ad,
    emoji: t.emoji || '🍲',
    kategori: t.kategori,
    sure: String(t.sure),
    porsiyon: String(t.porsiyon),
    zorluk: t.zorluk || 'Kolay',
    malzemeler: t.malzemeler.map((m) => ({ ...m })),
    adimlar: t.adimlar.map((a) => ({ metin: a.metin, sure: a.sure ? String(a.sure) : '' })),
  };
}

export default function TarifFormEkrani() {
  const { id } = useLocalSearchParams();
  const duzenleme = Boolean(id);

  const tumTarifler = useTumTarifler();
  const mevcut = duzenleme ? tumTarifler.find((t) => t.id === id) : null;
  const tarifEkle = useTarifStore((s) => s.tarifEkle);
  const tarifGuncelle = useTarifStore((s) => s.tarifGuncelle);
  const { liste: katalog, harita } = useKatalog();

  const [form, setForm] = useState(() => (mevcut ? tariftenForm(mevcut) : BOS_FORM));
  const [hatalar, setHatalar] = useState({});
  const [malzemeArama, setMalzemeArama] = useState('');

  // Bir alanı güncelleyip o alanın hatasını temizleyen yardımcı
  const alanGuncelle = (alan, deger) => {
    setForm((f) => ({ ...f, [alan]: deger }));
    setHatalar((h) => ({ ...h, [alan]: undefined }));
  };

  const eklenmisIdler = useMemo(() => new Set(form.malzemeler.map((m) => m.id)), [form.malzemeler]);
  const aramaSonuclari = useMemo(() => {
    if (!malzemeArama.trim()) return [];
    return katalog.filter((m) => !eklenmisIdler.has(m.id) && iceriyor(m.ad, malzemeArama)).slice(0, 6);
  }, [katalog, eklenmisIdler, malzemeArama]);

  if (duzenleme && (!mevcut || mevcut.yerlesik)) {
    return (
      <BosDurum
        emoji="🔒"
        baslik="Bu tarif düzenlenemez"
        mesaj="Tarif bulunamadı ya da uygulamayla birlikte gelen bir tarif."
        aksiyonBaslik="Geri dön"
        onAksiyon={() => router.back()}
      />
    );
  }

  // --- Malzeme işlemleri ---
  const malzemeEkle = (malzemeId) => {
    alanGuncelle('malzemeler', [...form.malzemeler, { id: malzemeId, miktar: '', opsiyonel: false }]);
    setMalzemeArama('');
  };
  const malzemeDegistir = (index, degisiklik) =>
    alanGuncelle(
      'malzemeler',
      form.malzemeler.map((m, i) => (i === index ? { ...m, ...degisiklik } : m))
    );
  const malzemeSil = (index) => alanGuncelle('malzemeler', form.malzemeler.filter((_, i) => i !== index));

  // --- Adım işlemleri ---
  const adimDegistir = (index, degisiklik) =>
    alanGuncelle(
      'adimlar',
      form.adimlar.map((a, i) => (i === index ? { ...a, ...degisiklik } : a))
    );
  const adimEkle = () => alanGuncelle('adimlar', [...form.adimlar, { metin: '', sure: '' }]);
  const adimSil = (index) => alanGuncelle('adimlar', form.adimlar.filter((_, i) => i !== index));

  const kaydet = () => {
    const h = tarifDogrula(form, tumTarifler, id);
    setHatalar(h);
    if (hataVarMi(h)) return;

    const veri = {
      ad: form.ad.trim(),
      emoji: form.emoji,
      kategori: form.kategori,
      sure: Number(form.sure),
      porsiyon: Number(form.porsiyon),
      zorluk: form.zorluk,
      malzemeler: form.malzemeler.map((m) => ({ id: m.id, miktar: m.miktar.trim(), opsiyonel: m.opsiyonel })),
      adimlar: form.adimlar.map((a) => (a.sure ? { metin: a.metin.trim(), sure: Number(a.sure) } : { metin: a.metin.trim() })),
    };

    if (duzenleme) {
      tarifGuncelle(id, veri);
      router.back();
    } else {
      const yeniId = tarifEkle(veri);
      router.replace(`/tarif/${yeniId}`);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: duzenleme ? 'Tarifi Düzenle' : 'Yeni Tarif' }} />
      <ScrollView contentContainerStyle={styles.icerik} keyboardShouldPersistTaps="handled">
        {/* Emoji seçimi */}
        <Text style={styles.etiket}>Simge</Text>
        <View style={styles.emojiSatiri}>
          {TARIF_EMOJILERI.map((e) => (
            <Pressable
              key={e}
              onPress={() => alanGuncelle('emoji', e)}
              style={[styles.emojiKutu, form.emoji === e && styles.seciliEmoji]}
            >
              <Text style={{ fontSize: 24 }}>{e}</Text>
            </Pressable>
          ))}
        </View>

        <Girdi
          etiket="Tarif adı"
          placeholder="Ör. Annemin patates salatası"
          value={form.ad}
          onChangeText={(t) => alanGuncelle('ad', t)}
          hata={hatalar.ad}
          maxLength={45}
        />

        <Text style={styles.etiket}>Kategori</Text>
        <FiltreCipleri secenekler={TARIF_KATEGORILERI} secili={form.kategori} onSec={(k) => alanGuncelle('kategori', k)} />
        {hatalar.kategori ? <Text style={styles.hata}>{hatalar.kategori}</Text> : null}

        <View style={styles.ikiliSatir}>
          <Girdi
            style={{ flex: 1 }}
            etiket="Süre (dk)"
            placeholder="30"
            keyboardType="number-pad"
            value={form.sure}
            onChangeText={(t) => alanGuncelle('sure', t.replace(/[^0-9]/g, ''))}
            hata={hatalar.sure}
            maxLength={3}
          />
          <Girdi
            style={{ flex: 1 }}
            etiket="Porsiyon"
            placeholder="2"
            keyboardType="number-pad"
            value={form.porsiyon}
            onChangeText={(t) => alanGuncelle('porsiyon', t.replace(/[^0-9]/g, ''))}
            hata={hatalar.porsiyon}
            maxLength={2}
          />
        </View>

        <Text style={styles.etiket}>Zorluk</Text>
        <FiltreCipleri secenekler={ZORLUKLAR} secili={form.zorluk} onSec={(z) => alanGuncelle('zorluk', z)} />

        {/* MALZEMELER */}
        <BolumBasligi baslik={`Malzemeler (${form.malzemeler.length})`} />
        <AramaCubugu value={malzemeArama} onChangeText={setMalzemeArama} placeholder="Malzeme ara ve ekle" />
        {aramaSonuclari.length > 0 ? (
          <View style={styles.sonuclar}>
            {aramaSonuclari.map((m) => (
              <Pressable key={m.id} onPress={() => malzemeEkle(m.id)} style={styles.sonucSatiri}>
                <Ionicons name="add-circle" size={20} color={renkler.birincil} />
                <Text style={styles.sonucYazi}>{m.ad}</Text>
              </Pressable>
            ))}
          </View>
        ) : malzemeArama.trim() ? (
          <Text style={styles.ipucu}>Eşleşen malzeme yok. Yeni malzemeleri "Malzeme Ekle" ekranından tanımlayabilirsin.</Text>
        ) : null}

        {form.malzemeler.map((m, i) => (
          <View key={m.id} style={styles.malzemeKart}>
            <View style={styles.malzemeUst}>
              <Text style={styles.malzemeAd}>{harita[m.id]?.ad || m.id}</Text>
              <Pressable onPress={() => malzemeSil(i)} hitSlop={10} accessibilityLabel="Malzemeyi kaldır">
                <Ionicons name="close" size={22} color={renkler.yaziIkincil} />
              </Pressable>
            </View>
            <Girdi
              placeholder="Miktar (ör. 2 adet)"
              value={m.miktar}
              onChangeText={(t) => malzemeDegistir(i, { miktar: t })}
              style={{ marginBottom: bosluk.s }}
              maxLength={40}
            />
            <View style={styles.opsiyonelSatir}>
              <Text style={styles.opsiyonelYazi}>İsteğe bağlı malzeme</Text>
              <Switch
                value={m.opsiyonel}
                onValueChange={(v) => malzemeDegistir(i, { opsiyonel: v })}
                trackColor={{ true: renkler.birincil }}
              />
            </View>
          </View>
        ))}
        {hatalar.malzemeler ? <Text style={styles.hata}>{hatalar.malzemeler}</Text> : null}

        {/* ADIMLAR */}
        <BolumBasligi
          baslik="Hazırlanışı"
          sag={<Buton baslik="Adım ekle" tur="hayalet" ikon="add" kucuk onPress={adimEkle} />}
        />
        {form.adimlar.map((a, i) => (
          <View key={i} style={styles.adimKart}>
            <View style={styles.malzemeUst}>
              <Text style={styles.adimBaslik}>Adım {i + 1}</Text>
              {form.adimlar.length > 1 ? (
                <Pressable onPress={() => adimSil(i)} hitSlop={10} accessibilityLabel="Adımı sil">
                  <Ionicons name="trash-outline" size={20} color={renkler.yaziIkincil} />
                </Pressable>
              ) : null}
            </View>
            <Girdi
              placeholder="Ne yapılacak?"
              value={a.metin}
              onChangeText={(t) => adimDegistir(i, { metin: t })}
              multiline
              girdiStili={{ minHeight: 70, textAlignVertical: 'top' }}
              style={{ marginBottom: bosluk.s }}
            />
            <Girdi
              placeholder="Süre (dk, isteğe bağlı)"
              keyboardType="number-pad"
              value={a.sure}
              onChangeText={(t) => adimDegistir(i, { sure: t.replace(/[^0-9]/g, '') })}
              style={{ marginBottom: 0 }}
              maxLength={3}
            />
          </View>
        ))}
        {hatalar.adimlar ? <Text style={styles.hata}>{hatalar.adimlar}</Text> : null}

        {Object.values(hatalar).some(Boolean) ? (
          <View style={styles.hataKutu}>
            <Text style={styles.hataKutuYazi}>Kaydetmeden önce kırmızı alanları düzelt.</Text>
          </View>
        ) : null}

        <Buton
          baslik={duzenleme ? 'Değişiklikleri Kaydet' : 'Tarifi Kaydet'}
          ikon="save-outline"
          onPress={kaydet}
          style={{ marginTop: bosluk.l }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  icerik: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: bosluk.l, paddingBottom: 60 },
  etiket: { fontSize: 14, fontWeight: '600', color: renkler.yazi, marginBottom: 6, marginTop: bosluk.xs },
  hata: { color: renkler.tehlike, fontSize: 13, marginTop: 4, marginBottom: bosluk.s },
  ipucu: { color: renkler.yaziIkincil, fontSize: 13, marginTop: 6 },
  emojiSatiri: { flexDirection: 'row', flexWrap: 'wrap', gap: bosluk.s, marginBottom: bosluk.m },
  emojiKutu: {
    width: 46,
    height: 46,
    borderRadius: yaricap.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: renkler.kart,
    borderWidth: 1.5,
    borderColor: renkler.kenar,
  },
  seciliEmoji: { borderColor: renkler.birincil, backgroundColor: renkler.birincilAcik },
  ikiliSatir: { flexDirection: 'row', gap: bosluk.m, marginTop: bosluk.m },
  sonuclar: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.m,
    marginTop: bosluk.s,
    ...golge,
  },
  sonucSatiri: { flexDirection: 'row', alignItems: 'center', gap: bosluk.s, padding: bosluk.m },
  sonucYazi: { fontSize: 15, color: renkler.yazi },
  malzemeKart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.m,
    padding: bosluk.m,
    marginTop: bosluk.s,
    ...golge,
  },
  malzemeUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: bosluk.s },
  malzemeAd: { fontSize: 16, fontWeight: '700', color: renkler.yazi },
  opsiyonelSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  opsiyonelYazi: { color: renkler.yaziIkincil, fontSize: 14 },
  adimKart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.m,
    padding: bosluk.m,
    marginBottom: bosluk.s,
    ...golge,
  },
  adimBaslik: { fontWeight: '800', color: renkler.birincil },
  hataKutu: { backgroundColor: renkler.tehlikeAcik, padding: bosluk.m, borderRadius: yaricap.m, marginTop: bosluk.m },
  hataKutuYazi: { color: renkler.tehlike, fontWeight: '600', textAlign: 'center' },
});
