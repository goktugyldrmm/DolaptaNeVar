// DOLABIM: evdeki malzemeler, iki sütunlu kart ızgarası olarak.
// Üstte karşılama kartı: kaç malzeme var, kaç tarif hemen yapılabilir.
// FlatList + arama + kategori filtresi. Tarihi yaklaşanlar en önde.

import { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { uyar } from '../../src/utils/uyari';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDolapStore } from '../../src/store/useDolapStore';
import { useKatalog, useTumTarifler, useEslestirmeBaglami } from '../../src/hooks/useVeriler';
import { tarifUyumu } from '../../src/utils/eslestirme';
import { malzemeEmojisi } from '../../src/data/malzemeler';
import AramaCubugu from '../../src/components/AramaCubugu';
import FiltreCipleri from '../../src/components/FiltreCipleri';
import BosDurum from '../../src/components/BosDurum';
import YuzenButon from '../../src/components/YuzenButon';
import { SktRozeti } from '../../src/components/Rozet';
import { renkler, bosluk, yaricap, golge, MALZEME_KATEGORILERI } from '../../src/constants/theme';
import { iceriyor } from '../../src/utils/yardimci';
import { useSutunSayisi, izgarayiTamamla } from '../../src/hooks/useSutunSayisi';
import { kalanGun, sktYaklasiyor, sktGectiMi } from '../../src/utils/tarih';

const TUMU = 'Tümü';

function selamlama() {
  const saat = new Date().getHours();
  if (saat < 11) return 'Günaydın ☀️';
  if (saat < 18) return 'Merhaba 👋';
  return 'İyi akşamlar 🌙';
}

export default function DolabimEkrani() {
  const dolap = useDolapStore((s) => s.dolap);
  const dolaptanCikar = useDolapStore((s) => s.dolaptanCikar);
  const { harita } = useKatalog();
  const tarifler = useTumTarifler();
  const baglam = useEslestirmeBaglami();

  // Ekrana özel (local) state: arama metni ve seçili kategori
  const [arama, setArama] = useState('');
  const [kategori, setKategori] = useState(TUMU);

  // Telefonda 2, geniş ekranda 3–4 sütun
  const sutun = useSutunSayisi(200, { min: 2 });

  // Hemen yapılabilecek (zorunlu eksiği olmayan) tarif sayısı
  const hazirTarifSayisi = useMemo(
    () => tarifler.filter((t) => tarifUyumu(t, baglam).eksikler.length === 0).length,
    [tarifler, baglam]
  );
  // Yaklaşanlar (bugün dahil) ve tarihi geçenler ayrı sayılır
  const yaklasanSayisi = useMemo(() => dolap.filter((d) => sktYaklasiyor(d.skt)).length, [dolap]);
  const gecmisSayisi = useMemo(() => dolap.filter((d) => sktGectiMi(d.skt)).length, [dolap]);

  const gosterilenler = useMemo(() => {
    return dolap
      .map((kayit) => ({ ...kayit, malzeme: harita[kayit.malzemeId] }))
      .filter((k) => k.malzeme) // katalogda karşılığı olmayan kayıtları atla
      .filter((k) => kategori === TUMU || k.malzeme.kategori === kategori)
      .filter((k) => iceriyor(k.malzeme.ad, arama))
      .sort((a, b) => {
        // Tarihi olanlar kalan güne göre önce, tarihsizler alfabetik sonra
        const ka = a.skt ? kalanGun(a.skt) ?? Infinity : Infinity;
        const kb = b.skt ? kalanGun(b.skt) ?? Infinity : Infinity;
        if (ka !== kb) return ka - kb;
        return a.malzeme.ad.localeCompare(b.malzeme.ad, 'tr');
      });
  }, [dolap, harita, kategori, arama]);

  // Son satır yarım kalırsa görünmez hücrelerle tamamla (son kart tüm satırı kaplamasın)
  const izgaraVerisi = izgarayiTamamla(gosterilenler, sutun);

  const silOnayi = (kayit) => {
    uyar('Dolaptan çıkar', `${kayit.malzeme.ad} dolabından çıkarılsın mı?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkar', style: 'destructive', onPress: () => dolaptanCikar(kayit.id) },
    ]);
  };

  const kartCiz = ({ item }) => {
    if (item.bos) return <View style={styles.bosHucre} />;
    const yaklasiyor = sktYaklasiyor(item.skt);
    const gecti = sktGectiMi(item.skt);
    return (
      <Pressable
        onPress={() => router.push(`/malzeme/${item.id}`)}
        onLongPress={() => silOnayi(item)}
        style={({ pressed }) => [
          styles.kart,
          yaklasiyor && styles.yaklasanKart,
          gecti && styles.gecmisKart,
          pressed && styles.basili,
        ]}
      >
        <View style={styles.kartUst}>
          <View
            style={[
              styles.emojiDaire,
              yaklasiyor && { backgroundColor: renkler.uyariAcik },
              gecti && { backgroundColor: renkler.tehlikeAcik },
            ]}
          >
            <Text style={styles.emoji}>{malzemeEmojisi(item.malzeme)}</Text>
          </View>
          <Pressable onPress={() => silOnayi(item)} hitSlop={10} accessibilityLabel={`${item.malzeme.ad} sil`}>
            <Ionicons name="close" size={18} color={renkler.yaziIkincil} />
          </Pressable>
        </View>
        <Text style={styles.ad} numberOfLines={1}>
          {item.malzeme.ad}
        </Text>
        <Text style={styles.alt} numberOfLines={1}>
          {item.miktar ? item.miktar : item.malzeme.kategori}
        </Text>
        {item.skt ? <SktRozeti skt={item.skt} style={{ marginTop: bosluk.s }} /> : null}
      </Pressable>
    );
  };

  const ust = (
    <View style={{ gap: bosluk.m, marginBottom: bosluk.m }}>
      {/* Karşılama kartı */}
      <View style={styles.selamKart}>
        <Text style={styles.selam}>{selamlama()}</Text>
        <Text style={styles.selamAlt}>
          {dolap.length ? `Dolabında ${dolap.length} malzeme var.` : 'Dolabın henüz boş.'}
        </Text>
        {dolap.length ? (
          <Pressable style={styles.hazirKart} onPress={() => router.push('/oneriler')}>
            <Text style={styles.hazirEmoji}>🍳</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.hazirSayi}>{hazirTarifSayisi} tarif</Text>
              <Text style={styles.hazirYazi}>şu an elindekilerle hemen yapılabilir</Text>
            </View>
            <Ionicons name="arrow-forward-circle" size={32} color={renkler.beyaz} />
          </Pressable>
        ) : null}
      </View>

      {gecmisSayisi > 0 ? (
        <View style={styles.gecmisUyari}>
          <Text style={styles.gecmisUyariYazi}>
            ⚠️ {gecmisSayisi} malzemenin tarihi geçmiş. Bunlar tarif önerilerinde kullanılmıyor.
          </Text>
        </View>
      ) : null}

      {yaklasanSayisi > 0 ? (
        <Pressable style={styles.uyari} onPress={() => router.push('/oneriler')}>
          <Text style={styles.uyariYazi}>
            ⏳ {yaklasanSayisi} malzemenin tarihi yaklaşıyor, onları kullanan tariflere bak →
          </Text>
        </Pressable>
      ) : null}

      <AramaCubugu value={arama} onChangeText={setArama} placeholder="Dolabında ara" />
      <FiltreCipleri secenekler={[TUMU, ...MALZEME_KATEGORILERI]} secili={kategori} onSec={setKategori} />
      {dolap.length > 0 ? (
        <Text style={styles.sayac}>
          {gosterilenler.length} malzeme · düzenlemek için dokun, silmek için basılı tut
        </Text>
      ) : null}
    </View>
  );

  const bosIcerik =
    dolap.length === 0 ? (
      <BosDurum
        emoji="🧺"
        baslik="Hadi dolabını dolduralım"
        mesaj="Evde olan malzemeleri ekle, sana neler pişirebileceğini söyleyelim."
        aksiyonBaslik="Malzeme Ekle"
        onAksiyon={() => router.push('/malzeme/ekle')}
      />
    ) : (
      <BosDurum emoji="🔍" baslik="Eşleşen malzeme yok" mesaj="Aramayı ya da kategori filtresini değiştirmeyi dene." />
    );

  return (
    <View style={styles.ekran}>
      <FlatList
        data={izgaraVerisi}
        keyExtractor={(item) => item.id}
        renderItem={kartCiz}
        key={`dolap-${sutun}`}
        numColumns={sutun}
        columnWrapperStyle={{ gap: bosluk.m }}
        contentContainerStyle={styles.liste}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={ust}
        ListEmptyComponent={bosIcerik}
        ItemSeparatorComponent={() => <View style={{ height: bosluk.m }} />}
      />
      <YuzenButon onPress={() => router.push('/malzeme/ekle')} etiket="Malzeme ekle" />
    </View>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  liste: { padding: bosluk.l, paddingBottom: 110 },
  selamKart: {
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    padding: bosluk.l,
    ...golge,
  },
  selam: { fontSize: 24, fontWeight: '800', color: renkler.yazi },
  selamAlt: { fontSize: 15, color: renkler.yaziIkincil, marginTop: 4 },
  hazirKart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: bosluk.m,
    backgroundColor: renkler.birincil,
    borderRadius: yaricap.m,
    padding: bosluk.l,
    marginTop: bosluk.l,
  },
  hazirEmoji: { fontSize: 34 },
  hazirSayi: { fontSize: 20, fontWeight: '800', color: renkler.beyaz },
  hazirYazi: { fontSize: 14, color: renkler.beyaz, opacity: 0.9 },
  uyari: { backgroundColor: renkler.uyariAcik, padding: bosluk.m, borderRadius: yaricap.m },
  uyariYazi: { color: renkler.uyari, fontWeight: '700', fontSize: 14 },
  sayac: { color: renkler.yaziIkincil, fontSize: 13 },
  kart: {
    flex: 1,
    backgroundColor: renkler.kart,
    borderRadius: yaricap.l,
    padding: bosluk.m,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...golge,
  },
  yaklasanKart: { borderColor: renkler.uyariAcik },
  gecmisKart: { borderColor: renkler.tehlikeAcik },
  gecmisUyari: { backgroundColor: renkler.tehlikeAcik, padding: bosluk.m, borderRadius: yaricap.m },
  gecmisUyariYazi: { color: renkler.tehlike, fontWeight: '700', fontSize: 14 },
  basili: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  bosHucre: { flex: 1 },
  kartUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  emojiDaire: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: renkler.kremKoyu,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: bosluk.s,
  },
  emoji: { fontSize: 28 },
  ad: { fontSize: 16, fontWeight: '700', color: renkler.yazi },
  alt: { fontSize: 13, color: renkler.yaziIkincil, marginTop: 2 },
});
