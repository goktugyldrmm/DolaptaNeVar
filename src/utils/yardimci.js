// Küçük, genel amaçlı yardımcı fonksiyonlar.

// Benzersiz kimlik üretir (zaman damgası + rastgele kısım).
export function idUret() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Türkçe karakterlere uygun küçük harfe çevirir (I -> ı, İ -> i).
// Böylece "SOĞAN" araması "soğan" ile eşleşir.
export function normalize(metin = '') {
  return metin.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().trim();
}

// Aranan metin, hedef metnin içinde geçiyor mu? (Türkçe duyarlı)
export function iceriyor(hedef, aranan) {
  const a = normalize(aranan);
  if (!a) return true;
  return normalize(hedef).includes(a);
}

// "3 adet" gibi bir metindeki ilk harfi büyütür.
export function basHarfBuyuk(metin = '') {
  if (!metin) return metin;
  const ilk = metin.charAt(0);
  const buyuk = ilk === 'i' ? 'İ' : ilk === 'ı' ? 'I' : ilk.toUpperCase();
  return buyuk + metin.slice(1);
}
