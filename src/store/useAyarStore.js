// Kullanıcı tercihleri.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { asyncDepolama, yuklemeyiIzle } from './depolama';

export const useAyarStore = create(
  persist(
    (set) => ({
      // Tuz, su, sıvı yağ, karabiber gibi temel malzemeler dolapta seçili olmasa da var sayılsın mı?
      temelleriVarSay: true,
      temelleriVarSayDegistir: () => set((s) => ({ temelleriVarSay: !s.temelleriVarSay })),
      // Varsayılan tercihlere döner (Tüm verileri sil işleminde kullanılır)
      sifirla: () => set({ temelleriVarSay: true }),
    }),
    {
      name: 'ayar-deposu',
      storage: asyncDepolama,
      version: 1,
      onRehydrateStorage: yuklemeyiIzle('ayar-deposu'),
    }
  )
);
