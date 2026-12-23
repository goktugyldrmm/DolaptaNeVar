# Dolapta Ne Var? 🍳

Evdeki malzemelere göre ne pişirebileceğini söyleyen, tarifi adım adım anlatan bir React Native (Expo) mobil uygulaması.

## Amaç

"Akşam ne pişirsem?" sorusu çoğu zaman evde ne olduğunu bilmeden markete gitmekle ya da bozulan malzemeleri çöpe atmakla sonuçlanır. Bu uygulama:

- Evde hangi malzemelerin olduğunu takip eder,
- Bu malzemelerle hangi tarifleri ne kadar yapabileceğini yüzde olarak hesaplar,
- Son kullanma tarihi yaklaşan malzemeleri kullanan tarifleri öne çıkararak gıda israfını azaltmayı hedefler.

## Temel Özellikler

| Özellik | Açıklama |
|---|---|
| **Dolabım** | Evdeki malzemeleri ekle, miktar ve son kullanma tarihi (SKT) gir. Tarihi yaklaşanlar turuncu, tarihi geçenler kırmızı etiketle gösterilir. Tarihi geçen malzemeler otomatik silinmez ama tarif önerilerinde kullanılmaz. |
| **Ne Pişirsem?** | Tüm tarifler dolabındaki malzemelere göre **uyum yüzdesiyle** sıralanır (ör. "%88 · Eksik: yoğurt"). |
| **İkame (yerine kullanma) sistemi** | Eksik bir malzemenin yerine geçebilecek bir şey varsa (krema → süt + tereyağı gibi) tarif yine yapılabilir sayılır. |
| **SKT önceliği** | Tarihi yaklaşan malzemeni kullanan tarifler eşit puanda öne alınır ve "⏳" ile işaretlenir. |
| **Tarif detayı** | Her malzeme için var / ikame / eksik durumu. Eksikler tek dokunuşla alışveriş listesine eklenir. |
| **Pişirme modu** | Tarif adım adım, büyük yazıyla gösterilir. Süreli adımlarda geri sayım sayacı ve titreşimli uyarı vardır. Yemek bitince kullanılan malzemeler listelenir; ikameyle yapılan tariflerde yerine kullanılan malzemeler (ör. krema yerine süt ve tereyağı) gösterilir. Kullanıcı hangilerinin bittiğini seçer, yalnızca onayladıkları dolaptan düşülür. |
| **Alışveriş listesi** | Alınanları işaretle, "Alınanları dolaba ekle" ile otomatik olarak dolaba aktar. |
| **Kendi tariflerin** | Tarif ekle, düzenle, sil. Favorilere al. |
| **Ayarlar** | "Temel malzemeleri (tuz, su, yağ, karabiber) var say" seçeneği, örnek dolap yükleme, tüm verileri silme (tercihler de varsayılana döner; hazır tarifler ve malzeme kataloğu silinmez). |

Uygulama 56 malzemelik bir katalog ve 24 Türk ev yemeği tarifiyle birlikte gelir.

## Kullanılan Teknolojiler

- **React Native + Expo** (SDK 58), web desteği için **react-native-web**
- **Expo Router**: dosya tabanlı navigasyon (Stack + Tabs, dinamik rotalar)
- **Zustand**: global state yönetimi
- **Zustand `persist` + AsyncStorage**: kalıcı veri saklama
- **@expo/vector-icons**: ikonlar

Harici bir API, sunucu veya gizli anahtar kullanılmaz; tüm veriler cihazda saklanır.

## Navigasyon Yapısı

```
app/
├── _layout.js              → Kök Stack
├── (tabs)/                 → Alt sekmeler (Stack içinde iç içe Tabs)
│   ├── _layout.js
│   ├── index.js            → Dolabım
│   ├── oneriler.js         → Ne Pişirsem?
│   ├── tarifler.js         → Tarifler
│   └── alisveris.js        → Alışveriş listesi
├── malzeme/
│   ├── ekle.js             → Malzeme ekle (katalogdan çoklu seçim + özel malzeme)
│   └── [id].js             → Dinamik rota: dolaptaki malzemeyi düzenle
├── tarif/
│   ├── form.js             → Tarif ekle / düzenle (?id= parametresiyle düzenleme)
│   └── [id]/
│       ├── index.js        → Dinamik rota: tarif detayı
│       └── pisir.js        → İç içe dinamik rota: pişirme modu
└── ayarlar.js
```

## Klasör Yapısı

```
src/
├── components/   → Tekrar kullanılabilir bileşenler (Buton, Girdi, TarifKarti, BosDurum, Rozet...)
├── constants/    → Renkler, boşluklar, kategori listeleri
├── data/         → Malzeme kataloğu, ikameler, yerleşik tarifler, örnek veri
├── hooks/        → useKatalog, useTumTarifler, useEslestirmeBaglami, useVeriYukleme, useSutunSayisi
├── store/        → Zustand store'ları (dolap, tarif, alışveriş, ayar)
└── utils/        → Eşleştirme algoritması, doğrulama, tarih, platforma uygun uyarı (uyari.js) ve yardımcı fonksiyonlar
```

## State Yönetimi ve Kalıcılık

- **Local state (useState):** Arama metinleri, seçili filtreler, form alanları, pişirme modundaki adım ve sayaç.
- **Global state (Zustand):** Ekranlar arasında paylaşılan veriler.
  - `useDolapStore`: dolaptaki malzemeler + kullanıcının eklediği özel malzemeler
  - `useTarifStore`: kullanıcının tarifleri + favoriler
  - `useAlisverisStore`: alışveriş listesi
  - `useAyarStore`: tercihler
- **Kalıcılık:** Dört store da `persist` middleware'i ile AsyncStorage'a JSON olarak yazılır. Uygulama açılırken `useVeriYukleme` hook'u tüm store'ların geri yüklenmesini bekler ve bu sırada yükleme ekranı gösterir.
- **Yükleme hataları:** Her store'un `onRehydrateStorage` ayarı, okuma başarısız olursa (ör. bozuk JSON) bunu `src/store/depolama.js` içinde kaydeder. Bu durumda ya da okuma 10 saniyede bitmezse uygulama sonsuz yükleme ekranında kalmaz; Türkçe bir hata ekranı ve **Tekrar Dene** butonu gösterilir. Tekrar Dene, yüklenemeyen store'ları AsyncStorage'dan yeniden okur. Hata ekranı açıkken uygulama kullanılamadığı için bozuk verinin üzerine boş başlangıç verisi yazılmaz. Hata türleri ayrılır: JSON'u bozuk olan kayıtlar için ayrıca "Bozuk kayıtları sıfırla" seçeneği sunulur ve yalnızca kullanıcı onaylarsa sadece bu kayıtlar silinir (diğer veriler korunur). Zaman aşımı ya da geçici okuma hatasında veriler asla silinmez, yalnızca Tekrar Dene sunulur.

## Eşleştirme Algoritması (`src/utils/eslestirme.js`)

Uyum yüzdesi yalnızca malzemelerin **bulunup bulunmadığına** göre hesaplanır. Dolapta girilen miktarlar (ör. "6 adet", "500 g") bilgilendirme amacıyla saklanır; algoritma gram, kilogram, litre veya adet bazında miktarın tarif için yetip yetmediğini hesaplamaz.

1. Tarifteki her **zorunlu** malzeme için durum belirlenir:
   - Dolapta varsa (ya da temel malzemeyse ve ayar açıksa) → **var**
   - Yoksa ama bir ikame grubunun tüm malzemeleri varsa → **ikame**
   - Hiçbiri yoksa → **eksik**
   - Son kullanma tarihi **geçmiş** malzeme dolapta olsa bile yok sayılır: ne "var" ne de ikame olarak kullanılır, temel malzeme olsa bile "var say" ayarı onu kullanılabilir yapmaz. Tarif detayında "Dolabındakinin tarihi geçmiş" notuyla eksik gösterilir. Tarihi bugün dolan malzeme gün sonuna kadar kullanılabilir sayılır. SKT girilmemiş malzemeler her zaman kullanılabilir kabul edilir.
2. `uyum = (var + ikame × 0,75) / zorunlu malzeme sayısı`
3. Tarifler önce uyum yüzdesine, eşitse SKT'si yaklaşan (bugün dahil, en fazla 3 gün kalan; geçmişler hariç) malzeme kullanma sayısına, sonra süreye göre sıralanır.
4. İsteğe bağlı (opsiyonel) malzemeler puanı etkilemez, yalnızca gösterilir.

## Doğrulama ve Geri Bildirim

- Tarif formu: ad uzunluğu ve benzersizliği, kategori seçimi, süre (1–600) ve porsiyon (1–20) aralıkları, en az 2 malzeme, miktarların doluluğu, en az bir adım.
- SKT: `GG.AA.YYYY` biçimi ve geçerli bir tarih olması (31.02 gibi tarihler reddedilir).
- Özel malzeme: ad uzunluğu, katalogda tekrar olmaması, kategori seçimi.
- Alışveriş listesi: boş veya tekrar eden ürün eklenemez. Tekrar kontrolü hem elle eklenen hem tarif detayından eklenen ürünlerde, büyük/küçük harf ve baştaki/sondaki boşluklardan bağımsız yapılır. Daha önce alınmış (işaretlenmiş) bir ürün yeniden eklenebilir. Alınanlar dolaba aktarılırken aynı isimde ikinci bir özel malzeme oluşturulmaz; dolaptaki kaydın tarihi geçmişse yenisiyle değiştirilir.
- Tüm listelerde boş durum ve "sonuç bulunamadı" mesajları; silme işlemlerinde onay penceresi.

## Kurulum ve Çalıştırma

Gereksinimler: Node.js (LTS), telefonda **Expo Go** uygulaması.

```bash
npm install
npx expo start
```

Terminalde çıkan QR kodu Expo Go ile okut (Android) veya iPhone kamerasıyla aç. iOS'ta Expo Go ile bilgisayardaki Expo CLI'da (`npx expo login`) aynı Expo hesabıyla giriş yapılmış olmalıdır.

Web'de açmak için `npx expo start` sonrası terminalde `w` tuşuna bas. Uygulama geniş ekranda sütun sayısını otomatik ayarlar (`src/hooks/useSutunSayisi.js`); onay pencereleri web'de tarayıcı penceresiyle gösterilir (`src/utils/uyari.js`).

> Expo Go "SDK uyumsuz" uyarısı verirse projeyi telefondaki Expo Go sürümüne yükseltmek için:
> ```bash
> npx expo install expo@latest
> npx expo install --fix
> ```

İpucu: Uygulamayı hızlıca denemek için sağ üstteki ⚙️ → **Örnek dolap yükle**.

## Yapay Zekâ Kullanımı

Bu projede yapay zekâ aracı olarak Claude'u (Anthropic) kullandım.

**Fikir bulma:** Proje konusunu Claude ile konuşarak belirledim. Evdeki malzemelere göre ne pişirebileceğini söyleyen bir uygulamada karar kıldım, çünkü bu benim de gerçekten yaşadığım bir dert. İkame sistemi ve son kullanma tarihi yaklaşan malzemeleri öne çıkarma fikirleri de bu konuşmalarda ortaya çıktı.

**Kodlama:** Kodun büyük kısmını Claude yazdı: proje yapısı, ekranlar, Zustand store'ları, eşleştirme algoritması ve hazır tarif verileri. Ben projeyi kendi bilgisayarımda kurup çalıştırdım, her ekranı hem webde hem telefonda (Expo Go) tek tek denedim ve gördüğüm eksikleri söyleyerek değiştirttim.

**Hataların giderilmesi:** Test ederken karşılaştığım sorunları ekran görüntüsü ve konsol hatalarıyla Claude'a gösterip birlikte çözdük. Örneğin:
- Webde sayfa bomboş açılıyordu. Konsolda `import.meta` hatası vardı. Sebebi Zustand'ın web sürümüydü, `metro.config.js` ile çözüldü.
- Ayarlar'daki "Tüm verileri sil" ve "Örnek dolap yükle" butonları webde çalışmıyordu. `Alert.alert` webde hiçbir şey göstermediği için `src/utils/uyari.js` yazıldı.
- Alt menüdeki yazılar kesiliyordu, webde uygulama da çok dar görünüyordu. Bunlar düzeltildi ve ekran genişliğine göre sütun sayısı ayarlandı.
- Expo Go'nun istediği sürüm farklı olduğu için projeyi SDK 58'e yükselttim.

**Tasarım:** Arayüzün genel havasını (krem zemin, turuncu vurgular, kart ızgarası) ben seçtim, uygulanmasını Claude yaptı.

Uygulamanın içinde yapay zekâyla çalışan bir özellik yok; tarif önerileri tamamen kural tabanlı bir algoritmayla yapılıyor. Kaynak kodda API anahtarı ya da kişisel veri bulunmuyor.

Teslim öncesinde ChatGPT'den proje gereksinimlerinin kontrol edilmesi, kaynak kodların incelenmesi ve olası mantık hatalarının belirlenmesi amacıyla destek aldım. Tespit edilen sorunların düzeltilmesi aşamasında Claude'dan destek aldım.
