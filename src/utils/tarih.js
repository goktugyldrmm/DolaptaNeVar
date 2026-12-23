// Tarih işlemleri. Ek bir kütüphane kullanmamak için tarihler
// "GG.AA.YYYY" biçiminde metin olarak alınır ve ISO metni olarak saklanır.

import { SKT_UYARI_GUN, renkler } from '../constants/theme';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

// "25.12.2026" -> Date | null (geçersizse null)
export function tarihMetniniCoz(metin) {
  const eslesme = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec((metin || '').trim());
  if (!eslesme) return null;
  const gun = Number(eslesme[1]);
  const ay = Number(eslesme[2]);
  const yil = Number(eslesme[3]);
  const tarih = new Date(yil, ay - 1, gun);
  // 31.02.2026 gibi tarihler JavaScript'te Mart'a kayar; bunu yakalıyoruz.
  if (tarih.getFullYear() !== yil || tarih.getMonth() !== ay - 1 || tarih.getDate() !== gun) {
    return null;
  }
  return tarih;
}

// ISO -> "25.12.2026" (form alanlarını doldurmak için)
export function tarihMetnineCevir(iso) {
  if (!iso) return '';
  const t = new Date(iso);
  const gg = String(t.getDate()).padStart(2, '0');
  const aa = String(t.getMonth() + 1).padStart(2, '0');
  return `${gg}.${aa}.${t.getFullYear()}`;
}

// ISO -> "25 Ara 2026"
export function tarihGoster(iso) {
  if (!iso) return '';
  const t = new Date(iso);
  return `${t.getDate()} ${AYLAR[t.getMonth()]} ${t.getFullYear()}`;
}

// Bugünden itibaren kaç gün kaldı? (geçmişse negatif)
export function kalanGun(iso, bugun = new Date()) {
  if (!iso) return null;
  const hedef = new Date(iso);
  const a = Date.UTC(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
  const b = Date.UTC(hedef.getFullYear(), hedef.getMonth(), hedef.getDate());
  return Math.round((b - a) / 86400000);
}

// Son kullanma tarihi geçti mi? (dün veya daha önce)
// Bugün biten malzeme gün boyunca kullanılabilir sayılır, yani geçmiş değildir.
export function sktGectiMi(iso) {
  const k = kalanGun(iso);
  return k !== null && k < 0;
}

// Son kullanma tarihi yaklaşıyor mu? (bugün dahil, 0 ile SKT_UYARI_GUN gün arası)
// Tarihi geçmiş malzemeler burada sayılmaz; onlar için sktGectiMi kullanılır.
export function sktYaklasiyor(iso) {
  const k = kalanGun(iso);
  return k !== null && k >= 0 && k <= SKT_UYARI_GUN;
}

// SKT rozetinde gösterilecek metin ve renkler
export function sktEtiketi(iso) {
  const k = kalanGun(iso);
  if (k === null) return null;
  if (k < 0) return { metin: `Tarihi geçti (${-k} gün)`, renk: renkler.tehlike, zemin: renkler.tehlikeAcik };
  if (k === 0) return { metin: 'Bugün son gün', renk: renkler.uyari, zemin: renkler.uyariAcik };
  if (k <= SKT_UYARI_GUN) return { metin: `${k} gün kaldı`, renk: renkler.uyari, zemin: renkler.uyariAcik };
  return { metin: tarihGoster(iso), renk: renkler.yaziIkincil, zemin: renkler.arkaPlan };
}

// Bugünden n gün sonrasının ISO metni (örnek veri için)
export function gunSonra(n) {
  const t = new Date();
  t.setHours(12, 0, 0, 0);
  t.setDate(t.getDate() + n);
  return t.toISOString();
}
