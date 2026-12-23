// Form doğrulama fonksiyonları.
// Her fonksiyon { alanAdi: 'hata mesajı' } biçiminde bir nesne döndürür.
// Nesne boşsa form geçerlidir.

import { normalize } from './yardimci';
import { tarihMetniniCoz } from './tarih';

export const hataVarMi = (hatalar) => Object.keys(hatalar).length > 0;

// Dolaptaki bir malzemenin düzenlenmesi (miktar + son kullanma tarihi)
export function dolapKaydiDogrula({ miktar, skt }) {
  const hatalar = {};
  if (miktar && miktar.trim().length > 30) {
    hatalar.miktar = 'Miktar en fazla 30 karakter olabilir.';
  }
  if (skt && skt.trim()) {
    const tarih = tarihMetniniCoz(skt);
    if (!tarih) {
      hatalar.skt = 'Tarihi GG.AA.YYYY biçiminde gir (ör. 25.12.2026).';
    } else if (tarih.getFullYear() > new Date().getFullYear() + 10) {
      hatalar.skt = 'Bu tarih çok ileride görünüyor, kontrol eder misin?';
    }
  }
  return hatalar;
}

// Kataloğa yeni (özel) malzeme ekleme
export function ozelMalzemeDogrula({ ad, kategori }, katalog) {
  const hatalar = {};
  const temiz = (ad || '').trim();
  if (temiz.length < 2) hatalar.ad = 'Malzeme adı en az 2 karakter olmalı.';
  else if (temiz.length > 30) hatalar.ad = 'Malzeme adı en fazla 30 karakter olabilir.';
  else if (katalog.some((m) => normalize(m.ad) === normalize(temiz))) {
    hatalar.ad = 'Bu malzeme zaten listede var, aramadan seçebilirsin.';
  }
  if (!kategori) hatalar.kategori = 'Bir kategori seç.';
  return hatalar;
}

// Tarif ekleme / düzenleme formu
export function tarifDogrula(form, tumTarifler, duzenlenenId) {
  const hatalar = {};
  const ad = (form.ad || '').trim();

  if (ad.length < 3) hatalar.ad = 'Tarif adı en az 3 karakter olmalı.';
  else if (ad.length > 40) hatalar.ad = 'Tarif adı en fazla 40 karakter olabilir.';
  else if (tumTarifler.some((t) => t.id !== duzenlenenId && normalize(t.ad) === normalize(ad))) {
    hatalar.ad = 'Bu isimde bir tarif zaten var.';
  }

  if (!form.kategori) hatalar.kategori = 'Bir kategori seç.';

  const sure = Number(form.sure);
  if (!form.sure || !Number.isInteger(sure) || sure < 1 || sure > 600) {
    hatalar.sure = 'Süre 1–600 dakika arasında tam sayı olmalı.';
  }

  const porsiyon = Number(form.porsiyon);
  if (!form.porsiyon || !Number.isInteger(porsiyon) || porsiyon < 1 || porsiyon > 20) {
    hatalar.porsiyon = 'Porsiyon 1–20 arasında olmalı.';
  }

  const zorunlular = form.malzemeler.filter((m) => !m.opsiyonel);
  if (form.malzemeler.length < 2) hatalar.malzemeler = 'En az 2 malzeme ekle.';
  else if (zorunlular.length === 0) hatalar.malzemeler = 'En az bir malzeme zorunlu olmalı.';
  else if (form.malzemeler.some((m) => !m.miktar.trim())) {
    hatalar.malzemeler = 'Her malzemenin miktarını yaz (ör. "2 adet").';
  }

  const doluAdimlar = form.adimlar.filter((a) => a.metin.trim());
  if (doluAdimlar.length === 0) hatalar.adimlar = 'En az bir hazırlanış adımı yaz.';
  else if (form.adimlar.some((a) => !a.metin.trim())) {
    hatalar.adimlar = 'Boş adımları doldur ya da sil.';
  } else if (
    form.adimlar.some((a) => {
      if (!a.sure) return false;
      const s = Number(a.sure);
      return !Number.isInteger(s) || s < 1 || s > 300;
    })
  ) {
    hatalar.adimlar = 'Adım süreleri 1–300 dakika arasında tam sayı olmalı (boş bırakabilirsin).';
  }

  return hatalar;
}

// Alışveriş listesine elle ekleme
export function alisverisDogrula(ad, liste) {
  const temiz = (ad || '').trim();
  if (temiz.length < 2) return 'En az 2 karakter yaz.';
  if (temiz.length > 40) return 'En fazla 40 karakter yazabilirsin.';
  if (liste.some((x) => !x.alindi && normalize(x.ad) === normalize(temiz))) {
    return 'Bu ürün zaten listede.';
  }
  return null;
}
