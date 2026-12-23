// Dolaptaki malzemeleri ve kullanıcının kataloğa eklediği özel malzemeleri tutan global store.
//
// dolap kaydı:        { id, malzemeId, miktar, skt (ISO | null), eklenme }
// özel malzeme:       { id, ad, kategori, ozel: true }
//
// persist sayesinde her değişiklik AsyncStorage'a ("dolap-deposu" anahtarıyla) yazılır.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { asyncDepolama, yuklemeyiIzle } from './depolama';
import { idUret, normalize } from '../utils/yardimci';
import { sktGectiMi } from '../utils/tarih';

export const useDolapStore = create(
  persist(
    (set, get) => ({
      dolap: [],
      ozelMalzemeler: [],

      // Birden fazla malzemeyi dolaba ekler; zaten dolapta olanları atlar.
      // Dolaptaki kaydın tarihi geçmişse (ör. yenisi satın alındıysa) eski kayıt yenisiyle değiştirilir.
      // Kaç tane eklendiğini döndürür.
      malzemeleriEkle: (malzemeIdleri) => {
        const gecerliler = new Set(get().dolap.filter((d) => !sktGectiMi(d.skt)).map((d) => d.malzemeId));
        const eklenecekler = [...new Set(malzemeIdleri)].filter((id) => !gecerliler.has(id));
        const yeniler = eklenecekler.map((malzemeId) => ({
          id: idUret() + malzemeId,
          malzemeId,
          miktar: '',
          skt: null,
          eklenme: new Date().toISOString(),
        }));
        const yenilenecek = new Set(eklenecekler); // bunların tarihi geçmiş eski kayıtları çıkarılır
        set((s) => ({ dolap: [...yeniler, ...s.dolap.filter((d) => !yenilenecek.has(d.malzemeId))] }));
        return yeniler.length;
      },

      // Dolaptaki bir kaydın miktarını / son kullanma tarihini günceller.
      dolapKaydiGuncelle: (id, veri) =>
        set((s) => ({ dolap: s.dolap.map((d) => (d.id === id ? { ...d, ...veri } : d)) })),

      dolaptanCikar: (id) => set((s) => ({ dolap: s.dolap.filter((d) => d.id !== id) })),

      // Pişirme bittiğinde kullanılan malzemeleri malzemeId'ye göre dolaptan düşer.
      malzemeleriTuket: (malzemeIdleri) => {
        const silinecek = new Set(malzemeIdleri);
        set((s) => ({ dolap: s.dolap.filter((d) => !silinecek.has(d.malzemeId)) }));
      },

      // Kataloğa yeni bir malzeme ekler ve id'sini döndürür.
      // Aynı isimde özel malzeme zaten varsa yenisini oluşturmaz, var olanın id'sini döndürür.
      ozelMalzemeEkle: ({ ad, kategori }) => {
        const varOlan = get().ozelMalzemeler.find((m) => normalize(m.ad) === normalize(ad));
        if (varOlan) return varOlan.id;
        const id = 'ozel-' + idUret();
        set((s) => ({ ozelMalzemeler: [...s.ozelMalzemeler, { id, ad: ad.trim(), kategori, ozel: true }] }));
        return id;
      },

      dolabiDoldur: (kayitlar) => set({ dolap: kayitlar }),

      sifirla: () => set({ dolap: [], ozelMalzemeler: [] }),
    }),
    {
      name: 'dolap-deposu',
      storage: asyncDepolama,
      version: 1,
      onRehydrateStorage: yuklemeyiIzle('dolap-deposu'),
    }
  )
);
