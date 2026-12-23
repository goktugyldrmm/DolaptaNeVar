// Kullanıcının eklediği tarifleri ve favori listesini tutan global store.
// Yerleşik tarifler src/data/tarifler.js içindedir ve değiştirilemez;
// burada yalnızca kullanıcıya ait veriler saklanır.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { asyncDepolama, yuklemeyiIzle } from './depolama';
import { idUret } from '../utils/yardimci';

export const useTarifStore = create(
  persist(
    (set) => ({
      kullaniciTarifleri: [],
      favoriler: [], // tarif id'leri

      tarifEkle: (veri) => {
        const id = 'tarif-' + idUret();
        set((s) => ({
          kullaniciTarifleri: [{ ...veri, id, yerlesik: false, olusturma: new Date().toISOString() }, ...s.kullaniciTarifleri],
        }));
        return id;
      },

      tarifGuncelle: (id, veri) =>
        set((s) => ({
          kullaniciTarifleri: s.kullaniciTarifleri.map((t) => (t.id === id ? { ...t, ...veri } : t)),
        })),

      // Tarif silinince favorilerden de çıkarılır.
      tarifSil: (id) =>
        set((s) => ({
          kullaniciTarifleri: s.kullaniciTarifleri.filter((t) => t.id !== id),
          favoriler: s.favoriler.filter((f) => f !== id),
        })),

      favoriDegistir: (id) =>
        set((s) => ({
          favoriler: s.favoriler.includes(id) ? s.favoriler.filter((f) => f !== id) : [...s.favoriler, id],
        })),

      sifirla: () => set({ kullaniciTarifleri: [], favoriler: [] }),
    }),
    {
      name: 'tarif-deposu',
      storage: asyncDepolama,
      version: 1,
      onRehydrateStorage: yuklemeyiIzle('tarif-deposu'),
    }
  )
);
