// UYGULAMANIN ÇEKİRDEK ALGORİTMASI
// Bir tarifin dolaptaki malzemelerle ne kadar yapılabilir olduğunu hesaplar.
//
// Kurallar:
// 1) Opsiyonel malzemeler puana katılmaz (yalnızca gösterilir).
// 2) Zorunlu her malzeme için durum:
//    - 'var'   : dolapta var (ya da temel malzeme ve "temelleri var say" açık)
//    - 'ikame' : dolapta yok ama IKAMELER listesindeki bir seçeneğin tüm malzemeleri var
//    - 'eksik' : hiçbiri yok
// 3) Uyum yüzdesi = (var + ikame × 0,75) / zorunlu malzeme sayısı
// 4) Tarifte son kullanma tarihi yaklaşan bir malzeme kullanılıyorsa
//    tarif sıralamada öne alınır (israfı azaltmak için).
// 5) Son kullanma tarihi GEÇMİŞ malzemeler hiç yokmuş gibi değerlendirilir:
//    ne "var" ne de ikame sayılır. Temel malzeme olsa bile var kabul edilmez.
// Not: Hesap yalnızca malzemenin bulunup bulunmadığına bakar;
//      miktarın (gram, adet...) tarif için yetip yetmediğini hesaplamaz.

import { IKAMELER } from '../data/malzemeler';
import { IKAME_KATSAYISI } from '../constants/theme';
import { sktGectiMi, sktYaklasiyor } from './tarih';

// Bir malzeme "var" sayılır mı?
function varMi(malzemeId, baglam) {
  if (baglam.gecmisIdler.has(malzemeId)) return false; // tarihi geçmiş -> kullanılamaz
  if (baglam.dolapIdleri.has(malzemeId)) return true;
  return baglam.temelleriVarSay && baglam.temelIdler.has(malzemeId);
}

// Eksik malzemenin yerine kullanılabilecek ilk uygun ikame grubunu bulur.
function ikameBul(malzemeId, baglam) {
  const secenekler = IKAMELER[malzemeId] || [];
  return secenekler.find((grup) => grup.every((id) => varMi(id, baglam))) || null;
}

// Girdi:
//   tarif  -> tarif nesnesi
//   baglam -> dolapIdleri (Set, tarihi geçmemiş malzemeler), gecmisIdler (Set),
//             temelIdler (Set), temelleriVarSay (bool), sktYakinIdler (Set)
// Çıktı:
//   yuzde, zorunluSayisi, varSayisi, ikameSayisi,
//   eksikler (zorunlu eksik malzeme id'leri),
//   durumlar ({ malzemeId: { durum: 'var' | 'ikame' | 'eksik', yerine?: [id], tarihiGecti?: true } }),
//   sktKullanilan (tarifte kullanılan, tarihi yaklaşan malzeme id'leri)
export function tarifUyumu(tarif, baglam) {
  const durumlar = {};
  const eksikler = [];
  const sktKullanilan = [];
  let varSayisi = 0;
  let ikameSayisi = 0;
  let zorunluSayisi = 0;

  for (const malzeme of tarif.malzemeler) {
    const { id, opsiyonel } = malzeme;

    if (baglam.sktYakinIdler.has(id)) sktKullanilan.push(id);

    if (varMi(id, baglam)) {
      durumlar[id] = { durum: 'var' };
      if (!opsiyonel) {
        zorunluSayisi++;
        varSayisi++;
      }
      continue;
    }

    const ikame = ikameBul(id, baglam);
    if (ikame) {
      durumlar[id] = { durum: 'ikame', yerine: ikame };
      if (!opsiyonel) {
        zorunluSayisi++;
        ikameSayisi++;
      }
      continue;
    }

    // Eksik; dolapta olup tarihi geçtiyse bunu da işaretle (tarif detayında gösterilir)
    durumlar[id] = baglam.gecmisIdler.has(id) ? { durum: 'eksik', tarihiGecti: true } : { durum: 'eksik' };
    if (!opsiyonel) {
      zorunluSayisi++;
      eksikler.push(id);
    }
  }

  const puan = zorunluSayisi === 0 ? 1 : (varSayisi + ikameSayisi * IKAME_KATSAYISI) / zorunluSayisi;

  return {
    yuzde: Math.round(puan * 100),
    zorunluSayisi,
    varSayisi,
    ikameSayisi,
    eksikler,
    durumlar,
    sktKullanilan,
  };
}

// Tüm tarifleri uyumlarıyla birlikte hesaplar ve sıralar.
// Sıra: önce uyum yüzdesi, eşitse SKT yaklaşan malzeme kullananlar, sonra kısa süreli olanlar.
export function tarifleriSirala(tarifler, baglam) {
  return tarifler
    .map((tarif) => ({ tarif, uyum: tarifUyumu(tarif, baglam) }))
    .sort((a, b) => {
      if (b.uyum.yuzde !== a.uyum.yuzde) return b.uyum.yuzde - a.uyum.yuzde;
      if (b.uyum.sktKullanilan.length !== a.uyum.sktKullanilan.length) {
        return b.uyum.sktKullanilan.length - a.uyum.sktKullanilan.length;
      }
      return a.tarif.sure - b.tarif.sure;
    });
}

// Ekranlarda kullanılacak eşleştirme bağlamını store verilerinden üretir.
// SKT girilmemiş malzemeler her zaman kullanılabilir kabul edilir.
export function baglamOlustur({ dolap, katalog, temelleriVarSay }) {
  const gecerliler = dolap.filter((d) => !sktGectiMi(d.skt));
  const gecmisler = dolap.filter((d) => sktGectiMi(d.skt));
  return {
    dolapIdleri: new Set(gecerliler.map((d) => d.malzemeId)),
    gecmisIdler: new Set(gecmisler.map((d) => d.malzemeId)),
    temelIdler: new Set(katalog.filter((m) => m.temel).map((m) => m.id)),
    temelleriVarSay,
    sktYakinIdler: new Set(gecerliler.filter((d) => sktYaklasiyor(d.skt)).map((d) => d.malzemeId)),
  };
}

// Pişirme sonunda dolaptan düşülebilecek malzemeleri bulur.
// tarifUyumu'nun sonucuna bakar:
//  - durum 'var'   -> malzemenin kendisi kullanıldı
//  - durum 'ikame' -> yerine geçen malzemeler kullanıldı (ör. krema yerine süt + tereyağı)
//  - durum 'eksik' -> hiçbir şey kullanılmadı
// Yalnızca dolapta olan ve tarihi geçmemiş malzemeler döner (baglam.dolapIdleri);
// temel malzemeler (tuz, su, yağ...) listeye alınmaz.
// Aynı malzeme iki kez gelirse (iki farklı malzemenin ikamesi olarak) Map sayesinde bir kez yazılır.
// Çıktı: [{ id, yerineGectigi }]  (yerineGectigi: ikameyse asıl malzemenin id'si, değilse null)
export function kullanilanMalzemeler(tarif, baglam, katalogHaritasi) {
  const uyum = tarifUyumu(tarif, baglam);
  const liste = new Map();

  // Bir malzemeyi listeye ekler (dolapta yoksa, temel malzemeyse ya da zaten eklendiyse atlar)
  const ekle = (id, yerineGectigi) => {
    if (!baglam.dolapIdleri.has(id) || katalogHaritasi[id]?.temel || liste.has(id)) return;
    liste.set(id, yerineGectigi);
  };

  // Önce tarifin kendi malzemeleri, sonra ikameler eklenir.
  // Böylece tereyağı hem tarifte hem kremanın ikamesinde geçiyorsa "tarifin kendi malzemesi" olarak görünür.
  for (const m of tarif.malzemeler) {
    if (uyum.durumlar[m.id]?.durum === 'var') ekle(m.id, null);
  }
  for (const m of tarif.malzemeler) {
    const d = uyum.durumlar[m.id];
    if (d?.durum === 'ikame') d.yerine.forEach((id) => ekle(id, m.id));
  }
  return [...liste].map(([id, yerineGectigi]) => ({ id, yerineGectigi }));
}
