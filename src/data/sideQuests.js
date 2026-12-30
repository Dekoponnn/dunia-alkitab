/**
 * Misi Sampingan & Penemuan Sejarah Tambahan (Opsional / Replayability)
 * Seluruh teks adalah ringkasan historis & edukatif, bukan kutipan ayat langsung.
 */

export const SIDE_QUESTS = [
  {
    id: "sq-babel-ziggurat",
    locationId: "babel",
    title: "Rahasia Ziggurat Sinear",
    refs: ["Kejadian 11"],
    xpReward: 90,
    summary: "Pelajari mengapa konstruksi bata berundak di Mesopotamia menggunakan batu bata bakar dan aspal sebagai perekat.",
    objective: "Periksa prasasti Menara Babel dan buka Kejadian 11 di Pustaka Alkitab."
  },
  {
    id: "sq-noah-covenant",
    locationId: "noah_world",
    title: "Tanda Perjanjian Pelangi",
    refs: ["Kejadian 8", "Kejadian 9"],
    xpReward: 90,
    summary: "Amati struktur bahtera kayu di lereng lembah dan temukan kaitan antara air bah dan perjanjian pemulihan.",
    objective: "Berbicara dengan Nuh dan kunjungi ulang Dunia Zaman Nuh."
  },
  {
    id: "sq-goshen-passover",
    locationId: "goshen",
    title: "Malam Paskah Pertama",
    refs: ["Keluaran 12"],
    xpReward: 110,
    summary: "Telusuri wilayah timur Delta Nil tempat umat Israel bersiap meninggalkan perbudakan.",
    objective: "Jelajahi Gosyen dan catat rujukan Keluaran 12 di Pustaka Alkitab."
  },
  {
    id: "sq-jordan-crossing",
    locationId: "jordan_river",
    title: "Dua Peristiwa di Sungai Yordan",
    refs: ["Yosua 3", "Matius 3"],
    xpReward: 120,
    summary: "Bandingkan peristiwa penyeberangan Israel bersama Yosua dan pembaptisan Yesus oleh Yohanes Pembaptis di sungai yang sama.",
    objective: "Kunjungi Sungai Yordan dan bicara dengan Yosua atau Yohanes Pembaptis."
  },
  {
    id: "sq-bethlehem-lineage",
    locationId: "bethlehem",
    title: "Dari Rut hingga Betlehem",
    refs: ["Rut 1", "1 Samuel 16", "Lukas 2"],
    xpReward: 110,
    summary: "Temukan benang merah sejarah kota kecil Betlehem sebagai kampung halaman Rut, Daud, dan tempat kelahiran Yesus.",
    objective: "Kunjungi Betlehem dan bicara dengan Maria atau Daud."
  },
  {
    id: "sq-susa-courage",
    locationId: "susa",
    title: "Keberanian di Puri Susan",
    refs: ["Ester 4", "Nehemia 1"],
    xpReward: 110,
    summary: "Pelajari peran strategis Puri Susan sebagai salah satu ibu kota Persia dalam kisah Ester dan doa Nehemia.",
    objective: "Temui Ratu Ester di Susan."
  },
  {
    id: "sq-galilee-storms",
    locationId: "galilee",
    title: "Angin di Danau Galilea",
    refs: ["Markus 4", "Matius 14"],
    xpReward: 110,
    summary: "Pahami mengapa letak geografis Danau Galilea (~210 m di bawah permukaan laut) sering menimbulkan angin kencang mendadak.",
    objective: "Kunjungi Danau Galilea dan periksa perahu/dermaga."
  },
  {
    id: "sq-rome-roads",
    locationId: "rome",
    title: "Jaringan Jalan Romawi",
    refs: ["Kisah Para Rasul 28", "Roma 1"],
    xpReward: 130,
    summary: "Amati bagaimana infrastruktur jalan Romawi dan bahasa Yunani Koine mempercepat penyebaran surat-surat para rasul.",
    objective: "Kunjungi Roma dan bicara dengan Paulus atau Petrus."
  }
];
