import { KATEGORI_EMOJI } from '../constants/theme';

// Uygulamayla birlikte gelen malzeme kataloğu.
// temel: true olanlar (tuz, su, sıvı yağ, karabiber) neredeyse her evde bulunur;
// Ayarlar'dan "temel malzemeleri var say" açıksa eşleştirmede otomatik olarak var kabul edilir.

export const MALZEMELER = [
  // Sebze & Meyve
  { id: 'domates', ad: 'Domates', kategori: 'Sebze & Meyve' },
  { id: 'sogan', ad: 'Kuru soğan', kategori: 'Sebze & Meyve' },
  { id: 'yesil-sogan', ad: 'Yeşil soğan', kategori: 'Sebze & Meyve' },
  { id: 'sarimsak', ad: 'Sarımsak', kategori: 'Sebze & Meyve' },
  { id: 'biber', ad: 'Yeşil biber', kategori: 'Sebze & Meyve' },
  { id: 'kirmizi-biber', ad: 'Kapya biber', kategori: 'Sebze & Meyve' },
  { id: 'patates', ad: 'Patates', kategori: 'Sebze & Meyve' },
  { id: 'havuc', ad: 'Havuç', kategori: 'Sebze & Meyve' },
  { id: 'kabak', ad: 'Kabak', kategori: 'Sebze & Meyve' },
  { id: 'patlican', ad: 'Patlıcan', kategori: 'Sebze & Meyve' },
  { id: 'mantar', ad: 'Mantar', kategori: 'Sebze & Meyve' },
  { id: 'ispanak', ad: 'Ispanak', kategori: 'Sebze & Meyve' },
  { id: 'marul', ad: 'Marul', kategori: 'Sebze & Meyve' },
  { id: 'salatalik', ad: 'Salatalık', kategori: 'Sebze & Meyve' },
  { id: 'maydanoz', ad: 'Maydanoz', kategori: 'Sebze & Meyve' },
  { id: 'dereotu', ad: 'Dereotu', kategori: 'Sebze & Meyve' },
  { id: 'limon', ad: 'Limon', kategori: 'Sebze & Meyve' },
  { id: 'misir', ad: 'Mısır (konserve)', kategori: 'Sebze & Meyve' },

  // Et & Tavuk
  { id: 'kiyma', ad: 'Kıyma', kategori: 'Et & Tavuk' },
  { id: 'tavuk-gogus', ad: 'Tavuk göğsü', kategori: 'Et & Tavuk' },
  { id: 'tavuk-but', ad: 'Tavuk but', kategori: 'Et & Tavuk' },
  { id: 'sucuk', ad: 'Sucuk', kategori: 'Et & Tavuk' },
  { id: 'ton-baligi', ad: 'Ton balığı (konserve)', kategori: 'Et & Tavuk' },

  // Süt & Kahvaltılık
  { id: 'yumurta', ad: 'Yumurta', kategori: 'Süt & Kahvaltılık' },
  { id: 'sut', ad: 'Süt', kategori: 'Süt & Kahvaltılık' },
  { id: 'tereyagi', ad: 'Tereyağı', kategori: 'Süt & Kahvaltılık' },
  { id: 'yogurt', ad: 'Yoğurt', kategori: 'Süt & Kahvaltılık' },
  { id: 'krema', ad: 'Krema', kategori: 'Süt & Kahvaltılık' },
  { id: 'beyaz-peynir', ad: 'Beyaz peynir', kategori: 'Süt & Kahvaltılık' },
  { id: 'kasar', ad: 'Kaşar peyniri', kategori: 'Süt & Kahvaltılık' },
  { id: 'ekmek', ad: 'Ekmek', kategori: 'Süt & Kahvaltılık' },

  // Bakliyat & Tahıl
  { id: 'pirinc', ad: 'Pirinç', kategori: 'Bakliyat & Tahıl' },
  { id: 'bulgur', ad: 'Bulgur', kategori: 'Bakliyat & Tahıl' },
  { id: 'kirmizi-mercimek', ad: 'Kırmızı mercimek', kategori: 'Bakliyat & Tahıl' },
  { id: 'kuru-fasulye', ad: 'Kuru fasulye', kategori: 'Bakliyat & Tahıl' },
  { id: 'nohut', ad: 'Nohut', kategori: 'Bakliyat & Tahıl' },
  { id: 'makarna', ad: 'Makarna', kategori: 'Bakliyat & Tahıl' },
  { id: 'sehriye', ad: 'Şehriye', kategori: 'Bakliyat & Tahıl' },
  { id: 'un', ad: 'Un', kategori: 'Bakliyat & Tahıl' },
  { id: 'irmik', ad: 'İrmik', kategori: 'Bakliyat & Tahıl' },

  // Baharat & Sos
  { id: 'tuz', ad: 'Tuz', kategori: 'Baharat & Sos', temel: true },
  { id: 'karabiber', ad: 'Karabiber', kategori: 'Baharat & Sos', temel: true },
  { id: 'sivi-yag', ad: 'Sıvı yağ', kategori: 'Baharat & Sos', temel: true },
  { id: 'su', ad: 'Su', kategori: 'Baharat & Sos', temel: true },
  { id: 'zeytinyagi', ad: 'Zeytinyağı', kategori: 'Baharat & Sos' },
  { id: 'salca', ad: 'Domates salçası', kategori: 'Baharat & Sos' },
  { id: 'biber-salcasi', ad: 'Biber salçası', kategori: 'Baharat & Sos' },
  { id: 'pul-biber', ad: 'Pul biber', kategori: 'Baharat & Sos' },
  { id: 'kimyon', ad: 'Kimyon', kategori: 'Baharat & Sos' },
  { id: 'kekik', ad: 'Kekik', kategori: 'Baharat & Sos' },
  { id: 'nane', ad: 'Kuru nane', kategori: 'Baharat & Sos' },
  { id: 'nar-eksisi', ad: 'Nar ekşisi', kategori: 'Baharat & Sos' },
  { id: 'seker', ad: 'Toz şeker', kategori: 'Baharat & Sos' },
  { id: 'tarcin', ad: 'Tarçın', kategori: 'Baharat & Sos' },
  { id: 'vanilin', ad: 'Vanilin', kategori: 'Baharat & Sos' },
  { id: 'kabartma-tozu', ad: 'Kabartma tozu', kategori: 'Baharat & Sos' },
];

// Bir malzeme yoksa yerine hangi malzeme(ler) kullanılabilir?
// Her seçenek bir dizi: dizideki malzemelerin HEPSİ varsa ikame mümkündür.
export const IKAMELER = {
  krema: [['sut', 'tereyagi']],
  tereyagi: [['sivi-yag'], ['zeytinyagi']],
  zeytinyagi: [['sivi-yag']],
  'sivi-yag': [['zeytinyagi'], ['tereyagi']],
  kasar: [['beyaz-peynir']],
  'beyaz-peynir': [['kasar']],
  'biber-salcasi': [['salca', 'pul-biber'], ['salca']],
  salca: [['domates']],
  'tavuk-gogus': [['tavuk-but']],
  'tavuk-but': [['tavuk-gogus']],
  maydanoz: [['dereotu']],
  dereotu: [['maydanoz']],
  'yesil-sogan': [['sogan']],
  sogan: [['yesil-sogan']],
  biber: [['kirmizi-biber']],
  'kirmizi-biber': [['biber']],
  limon: [['nar-eksisi']],
  'nar-eksisi': [['limon']],
  sehriye: [['makarna']],
  nane: [['kekik']],
};

// Her malzemenin kendi emojisi. Listede olmayanlar (ör. kullanıcının eklediği
// özel malzemeler) kategorisinin emojisini kullanır.
export const MALZEME_EMOJI = {
  domates: '🍅', sogan: '🧅', 'yesil-sogan': '🌱', sarimsak: '🧄', biber: '🫑',
  'kirmizi-biber': '🌶️', patates: '🥔', havuc: '🥕', kabak: '🥒', patlican: '🍆',
  mantar: '🍄', ispanak: '🥬', marul: '🥬', salatalik: '🥒', maydanoz: '🌿',
  dereotu: '🌿', limon: '🍋', misir: '🌽',
  kiyma: '🥩', 'tavuk-gogus': '🍗', 'tavuk-but': '🍗', sucuk: '🌭', 'ton-baligi': '🐟',
  yumurta: '🥚', sut: '🥛', tereyagi: '🧈', yogurt: '🥣', krema: '🥛',
  'beyaz-peynir': '🧀', kasar: '🧀', ekmek: '🍞',
  pirinc: '🍚', bulgur: '🌾', 'kirmizi-mercimek': '🫘', 'kuru-fasulye': '🫘', nohut: '🫘',
  makarna: '🍝', sehriye: '🍜', un: '🌾', irmik: '🌾',
  tuz: '🧂', karabiber: '🧂', 'sivi-yag': '🫗', su: '💧', zeytinyagi: '🫒',
  salca: '🥫', 'biber-salcasi': '🥫', 'pul-biber': '🌶️', kimyon: '🧂', kekik: '🌿',
  nane: '🌿', 'nar-eksisi': '🫙', seker: '🍬', tarcin: '🪵', vanilin: '🍦',
  'kabartma-tozu': '🧁',
};

export function malzemeEmojisi(malzeme) {
  if (!malzeme) return '🛒';
  return MALZEME_EMOJI[malzeme.id] || KATEGORI_EMOJI[malzeme.kategori] || '🛒';
}
