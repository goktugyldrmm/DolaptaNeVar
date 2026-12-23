// Zustand persist middleware'inin kullanacağı depolama.
// Veriler JSON'a çevrilip AsyncStorage'a yazılır; uygulama açılınca geri okunur.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

export const asyncDepolama = createJSONStorage(() => AsyncStorage);

// ---- Yükleme hatalarının takibi ----
// AsyncStorage okunamazsa ya da içindeki JSON bozuksa Zustand persist,
// onRehydrateStorage ile verdiğimiz fonksiyonu "hata" parametresiyle çağırır.
// Hangi deponun hangi türde hata verdiğini burada tutuyoruz:
//   'bozuk' -> kayıt okundu ama JSON çözülemedi (SyntaxError). Kalıcı sorun, sıfırlanabilir.
//   'okuma' -> kayıt hiç okunamadı (geçici olabilir). Asla silinmez, sadece Tekrar Dene.
// (Zaman aşımı burada tutulmaz; hook'ta ayrıca ele alınır ve o da asla silinmez.)
const hataliDepolar = new Map(); // depoAdi -> 'bozuk' | 'okuma'
const dinleyiciler = new Set();

// Ekranda gösterilecek anlaşılır adlar
export const DEPO_ADLARI = {
  'dolap-deposu': 'Dolap',
  'tarif-deposu': 'Tarifler ve favoriler',
  'alisveris-deposu': 'Alışveriş listesi',
  'ayar-deposu': 'Ayarlar',
};

// Her store'un persist ayarlarına: onRehydrateStorage: yuklemeyiIzle('depo-adi')
export function yuklemeyiIzle(depoAdi) {
  return () => (_yuklenenVeri, hata) => {
    if (hata) {
      console.warn(`"${depoAdi}" yüklenemedi:`, hata);
      hataliDepolar.set(depoAdi, hata instanceof SyntaxError ? 'bozuk' : 'okuma');
    } else {
      hataliDepolar.delete(depoAdi);
    }
    dinleyiciler.forEach((dinleyici) => dinleyici());
  };
}

export const yuklemeHatasiVarMi = () => hataliDepolar.size > 0;

// JSON'u bozuk olduğu kesin olan depoların adları
export const bozukDepolar = () => [...hataliDepolar].filter(([, tur]) => tur === 'bozuk').map(([ad]) => ad);

// Hata durumu değişince haber al; geri dönen fonksiyon aboneliği iptal eder.
export function yuklemeHatasiniDinle(dinleyici) {
  dinleyiciler.add(dinleyici);
  return () => dinleyiciler.delete(dinleyici);
}

// Yalnızca kullanıcı onay verirse ve sadece bozuk depolar için çağrılır: kaydı AsyncStorage'dan siler.
export const depoyuSil = (depoAdi) => AsyncStorage.removeItem(depoAdi);
