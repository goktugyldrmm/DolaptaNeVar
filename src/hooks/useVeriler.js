// Birden fazla ekranda kullanılan türetilmiş veriler için özel hook'lar.
// Store'lardan ham veriyi seçip useMemo ile hesaplıyoruz; böylece
// her render'da yeni dizi üretilmez ve gereksiz yeniden çizim olmaz.

import { useEffect, useMemo, useState } from 'react';
import { MALZEMELER } from '../data/malzemeler';
import { YERLESIK_TARIFLER } from '../data/tarifler';
import { useDolapStore } from '../store/useDolapStore';
import { useTarifStore } from '../store/useTarifStore';
import { useAyarStore } from '../store/useAyarStore';
import { useAlisverisStore } from '../store/useAlisverisStore';
import { baglamOlustur } from '../utils/eslestirme';
import { yuklemeHatasiVarMi, yuklemeHatasiniDinle, depoyuSil, bozukDepolar } from '../store/depolama';

// Yerleşik + kullanıcının eklediği malzemeler
export function useKatalog() {
  const ozelMalzemeler = useDolapStore((s) => s.ozelMalzemeler);
  return useMemo(() => {
    const liste = [...MALZEMELER, ...ozelMalzemeler];
    const harita = Object.fromEntries(liste.map((m) => [m.id, m]));
    return { liste, harita };
  }, [ozelMalzemeler]);
}

// Yerleşik + kullanıcı tarifleri
export function useTumTarifler() {
  const kullaniciTarifleri = useTarifStore((s) => s.kullaniciTarifleri);
  return useMemo(() => [...kullaniciTarifleri, ...YERLESIK_TARIFLER], [kullaniciTarifleri]);
}

// Eşleştirme algoritmasının ihtiyaç duyduğu bağlam
export function useEslestirmeBaglami() {
  const dolap = useDolapStore((s) => s.dolap);
  const temelleriVarSay = useAyarStore((s) => s.temelleriVarSay);
  const { liste } = useKatalog();
  return useMemo(
    () => baglamOlustur({ dolap, katalog: liste, temelleriVarSay }),
    [dolap, liste, temelleriVarSay]
  );
}

// ---- VERİ YÜKLEME DURUMU ----
// Uygulama açılırken 4 store'un verisi AsyncStorage'dan okunur. Bu hook üç durumdan birini verir:
//   'yukleniyor' -> okuma sürüyor (yükleme ekranı gösterilir)
//   'tamam'      -> hepsi başarıyla yüklendi
//   'hata'       -> en az biri okunamadı/bozuk ya da okuma 10 saniyede bitmedi
// Hata durumunda uygulama açılmaz; böylece bozuk verinin üzerine yanlışlıkla
// boş başlangıç verisi yazılmaz. Kullanıcı her durumda "Tekrar Dene" diyebilir.
// Sıfırlama yalnızca JSON'u bozuk olduğu kesin olan depolar için sunulur (bozukDepolar);
// zaman aşımı ya da geçici okuma hatası yaşayan depolar asla silinmez.
const STORELAR = [useDolapStore, useTarifStore, useAlisverisStore, useAyarStore];
const ZAMAN_ASIMI_MS = 10000;

function durumuHesapla() {
  if (yuklemeHatasiVarMi()) return 'hata';
  return STORELAR.every((s) => s.persist.hasHydrated()) ? 'tamam' : 'yukleniyor';
}

export function useVeriYukleme() {
  const [durum, setDurum] = useState(durumuHesapla);
  const [denemeNo, setDenemeNo] = useState(0); // her "Tekrar Dene"de artar, zaman aşımını yeniden başlatır
  const [bozuklar, setBozuklar] = useState(bozukDepolar);

  // Store'lar yüklendikçe ya da hata bildirdikçe durumu güncelle
  useEffect(() => {
    const guncelle = () => {
      setDurum(durumuHesapla());
      setBozuklar(bozukDepolar());
    };
    const iptaller = [
      ...STORELAR.map((s) => s.persist.onFinishHydration(guncelle)),
      yuklemeHatasiniDinle(guncelle),
    ];
    guncelle();
    return () => iptaller.forEach((iptal) => iptal());
  }, []);

  // Okuma hiç bitmezse sonsuza kadar beklememek için zaman aşımı
  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      setDurum((onceki) => (onceki === 'yukleniyor' ? 'hata' : onceki));
    }, ZAMAN_ASIMI_MS);
    return () => clearTimeout(zamanlayici);
  }, [denemeNo]);

  // Yüklenemeyen store'ları AsyncStorage'dan yeniden okumayı dener
  const tekrarDene = async () => {
    setDurum('yukleniyor');
    setDenemeNo((n) => n + 1);
    const yuklenmeyenler = STORELAR.filter((s) => !s.persist.hasHydrated());
    await Promise.all(yuklenmeyenler.map((s) => s.persist.rehydrate()));
    setDurum(durumuHesapla());
    setBozuklar(bozukDepolar());
  };

  // Yalnızca kullanıcı onay verince: SADECE bozuk olduğu kesin depoların kaydını siler,
  // sonra o depoları yeniden yükler. Başarıyla yüklenmiş depolara dokunulmaz.
  // Silme başarısız olursa false döner (ekran kullanıcıya hata mesajı gösterir).
  const bozukVerileriSil = async () => {
    const silinecekAdlar = bozukDepolar();
    const silinecekler = STORELAR.filter(
      (s) => !s.persist.hasHydrated() && silinecekAdlar.includes(s.persist.getOptions().name)
    );
    try {
      await Promise.all(silinecekler.map((s) => depoyuSil(s.persist.getOptions().name)));
    } catch (hata) {
      console.warn('Bozuk kayıtlar silinemedi:', hata);
      return false;
    }
    setDurum('yukleniyor');
    setDenemeNo((n) => n + 1);
    await Promise.all(silinecekler.map((s) => s.persist.rehydrate()));
    setDurum(durumuHesapla());
    setBozuklar(bozukDepolar());
    return true;
  };

  return { durum, bozuklar, tekrarDene, bozukVerileriSil };
}
