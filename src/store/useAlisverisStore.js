// Alışveriş listesi store'u.
// Öğe: { id, ad, malzemeId (katalogdan geldiyse) | null, alindi: bool }

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { asyncDepolama, yuklemeyiIzle } from './depolama';
import { idUret, normalize } from '../utils/yardimci';

export const useAlisverisStore = create(
  persist(
    (set, get) => ({
      liste: [],

      ogeEkle: (ad, malzemeId = null) =>
        set((s) => ({ liste: [{ id: idUret(), ad: ad.trim(), malzemeId, alindi: false }, ...s.liste] })),

      // Tarif detayından gelen eksik malzemeleri ekler; listede (alınmamış olarak) olanları atlar.
      // Tekrar kontrolü hem malzeme id'sine hem de normalize edilmiş isme göre yapılır;
      // böylece elle "domates " yazılmış bir ürün tarifteki "Domates" ile çakışmaz.
      // Alınmış (işaretli) ürünler kontrol dışıdır, yani aynı ürün yeniden alınabilir.
      // [{ id, ad }] alır, eklenen sayısını döndürür.
      malzemeleriEkle: (malzemeler) => {
        const alinmamislar = get().liste.filter((x) => !x.alindi);
        const mevcutIdler = new Set(alinmamislar.map((x) => x.malzemeId));
        const mevcutAdlar = new Set(alinmamislar.map((x) => normalize(x.ad)));
        const yeniler = [];
        for (const m of malzemeler) {
          if (mevcutIdler.has(m.id) || mevcutAdlar.has(normalize(m.ad))) continue;
          mevcutIdler.add(m.id); // aynı çağrıda iki kez gelirse de tekrar eklenmesin
          mevcutAdlar.add(normalize(m.ad));
          yeniler.push({ id: idUret() + m.id, ad: m.ad, malzemeId: m.id, alindi: false });
        }
        set((s) => ({ liste: [...yeniler, ...s.liste] }));
        return yeniler.length;
      },

      // Alındı işaretini değiştirir. Alınmış bir ürünün işareti kaldırılırken listede aynı ürün
      // zaten alınmamış olarak duruyorsa değişiklik yapılmaz ve false döner (ekran uyarı gösterir).
      alindiDegistir: (id) => {
        const liste = get().liste;
        const oge = liste.find((x) => x.id === id);
        if (!oge) return false;
        if (oge.alindi) {
          const ayniUrunVar = liste.some(
            (x) =>
              x.id !== id &&
              !x.alindi &&
              ((oge.malzemeId && x.malzemeId === oge.malzemeId) || normalize(x.ad) === normalize(oge.ad))
          );
          if (ayniUrunVar) return false;
        }
        set((s) => ({ liste: s.liste.map((x) => (x.id === id ? { ...x, alindi: !x.alindi } : x)) }));
        return true;
      },

      ogeSil: (id) => set((s) => ({ liste: s.liste.filter((x) => x.id !== id) })),

      alinanlariTemizle: () => set((s) => ({ liste: s.liste.filter((x) => !x.alindi) })),

      sifirla: () => set({ liste: [] }),
    }),
    {
      name: 'alisveris-deposu',
      storage: asyncDepolama,
      version: 1,
      onRehydrateStorage: yuklemeyiIzle('alisveris-deposu'),
    }
  )
);
