// Uygulama genelindeki renkler, boşluklar ve sabit listeler tek yerde tutulur.
// Böylece tasarım tutarlı kalır ve bir rengi değiştirmek tek satırlık iş olur.

export const renkler = {
  birincil: '#E4572E', // domates kırmızısı
  birincilKoyu: '#B83E1C',
  birincilAcik: '#FDE8E1',
  arkaPlan: '#FFF8F2',
  kart: '#FFFFFF',
  yazi: '#2B2118',
  yaziIkincil: '#7A6A5C',
  kenar: '#F1E6DB',
  kremKoyu: '#F6EADF', // kart içi vurgu zeminleri
  basari: '#2E9E5B',
  basariAcik: '#E3F4EA',
  uyari: '#D98E04',
  uyariAcik: '#FDF3DC',
  tehlike: '#D64545',
  tehlikeAcik: '#FBE9E9',
  beyaz: '#FFFFFF',
};

export const bosluk = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };

export const yaricap = { s: 10, m: 14, l: 20, tam: 999 };

// Kartlara yumuşak gölge (iOS shadow* + Android elevation + web boxShadow)
export const golge = {
  shadowColor: '#8A4B2A',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

// Web'de içerik telefon genişliğinde ortalanır
export const WEB_MAX_GENISLIK = 1100;

// Malzeme kategorileri ve her birinin emojisi
export const MALZEME_KATEGORILERI = [
  'Sebze & Meyve',
  'Et & Tavuk',
  'Süt & Kahvaltılık',
  'Bakliyat & Tahıl',
  'Baharat & Sos',
  'Diğer',
];

export const KATEGORI_EMOJI = {
  'Sebze & Meyve': '🥕',
  'Et & Tavuk': '🍗',
  'Süt & Kahvaltılık': '🧀',
  'Bakliyat & Tahıl': '🌾',
  'Baharat & Sos': '🧂',
  Diğer: '🛒',
};

export const TARIF_KATEGORILERI = [
  'Kahvaltı',
  'Çorba',
  'Ana Yemek',
  'Pilav & Makarna',
  'Salata & Meze',
  'Tatlı',
];

export const ZORLUKLAR = ['Kolay', 'Orta', 'Zor'];

export const TARIF_EMOJILERI = ['🍳', '🥣', '🍲', '🍝', '🥗', '🍮', '🥘', '🍗', '🥞', '🍚', '🧆', '🥙'];

// Son kullanma tarihine kaç gün kala "yaklaşıyor" sayılacağı
export const SKT_UYARI_GUN = 3;

// İkame ile karşılanan malzeme, tam puanın bu oranı kadar sayılır
export const IKAME_KATSAYISI = 0.75;
