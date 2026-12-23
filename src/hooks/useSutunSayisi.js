// Ekran genişliğine göre bir ızgarada kaç sütun olacağını hesaplar.
// Telefonda genelde 1–2, geniş web ekranında 3–4 sütun çıkar.
// FlatList'in numColumns değeri değişince liste yeniden kurulmalıdır;
// bu yüzden ekranlarda key={`liste-${sutun}`} kullanıyoruz.

import { Platform, useWindowDimensions } from 'react-native';
import { WEB_MAX_GENISLIK, bosluk } from '../constants/theme';

export function useSutunSayisi(minKartGenisligi, { min = 1, max = 4 } = {}) {
  const { width } = useWindowDimensions();
  const icerikGenisligi = Math.min(width, Platform.OS === 'web' ? WEB_MAX_GENISLIK : width) - bosluk.l * 2;
  const sutun = Math.floor(icerikGenisligi / minKartGenisligi);
  return Math.max(min, Math.min(max, sutun));
}

// Son satır yarım kalırsa görünmez hücrelerle tamamlar (kartlar eşit genişlikte kalsın).
export const BOS_HUCRE = '__bos__';
export function izgarayiTamamla(veri, sutun, anahtar = 'id') {
  const eksik = (sutun - (veri.length % sutun)) % sutun;
  if (!veri.length || eksik === 0) return veri;
  return [...veri, ...Array.from({ length: eksik }, (_, i) => ({ [anahtar]: `${BOS_HUCRE}${i}`, bos: true }))];
}
