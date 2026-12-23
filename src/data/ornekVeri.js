// Ayarlar ekranındaki "Örnek dolap yükle" butonu için hazır veri.
// Canlı sunumda uygulamayı hızlıca dolu göstermek için kullanılır.

import { gunSonra } from '../utils/tarih';
import { idUret } from '../utils/yardimci';

export function ornekDolapOlustur() {
  const kayitlar = [
    ['yumurta', '6 adet', 5],
    ['domates', '4 adet', 2],
    ['biber', '5 adet', 1],
    ['sogan', '3 adet', null],
    ['patates', '1 kg', null],
    ['tavuk-gogus', '500 g', 1],
    ['sut', '1 litre', 3],
    ['tereyagi', '1 paket', 20],
    ['beyaz-peynir', '250 g', 6],
    ['makarna', '1 paket', null],
    ['pirinc', '1 kg', null],
    ['kirmizi-mercimek', '500 g', null],
    ['salca', '1 kavanoz', 30],
    ['un', '1 kg', null],
    ['nane', '1 paket', null],
    ['pul-biber', '1 paket', null],
  ];

  return kayitlar.map(([malzemeId, miktar, gun]) => ({
    id: idUret() + malzemeId,
    malzemeId,
    miktar,
    skt: gun === null ? null : gunSonra(gun),
    eklenme: new Date().toISOString(),
  }));
}
