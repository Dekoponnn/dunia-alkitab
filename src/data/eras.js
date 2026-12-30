/**
 * 13 Era Kronologis Sejarah Alkitab (Kejadian sampai Wahyu)
 * Seluruh penjelasan di sini merupakan RINGKASAN NARASI & KONTEKS SEJARAH,
 * bukan kutipan langsung ayat Alkitab.
 */

export const BIBLICAL_ERAS = [
  {
    id: "era-1",
    number: 1,
    title: "Penciptaan dan Kejatuhan",
    range: "Kejadian 1–11",
    periodLabel: "Masa Awal (Prasejarah Alkitab)",
    summary: "Narasi penciptaan langit dan bumi, manusia pertama di Taman Eden, kejatuhan ke dalam dosa, air bah zaman Nuh, dan penyebaran bangsa-bangsa dari Babel.",
    primaryLocations: ["eden", "mesopotamia", "noah_world", "babel"],
    keyBooks: ["GEN"]
  },
  {
    id: "era-2",
    number: 2,
    title: "Para Bapa Leluhur",
    range: "Kejadian 12–50; Ayub",
    periodLabel: "± 2100–1800 SM (Perkiraan Tradisional)",
    summary: "Panggilan Abraham dari Ur menuju Kanaan, perjanjian dengan Allah, kisah Ishak, Yakub, dua belas suku Israel, serta penyelamatan keluarga Yakub melalui Yusuf di Mesir.",
    primaryLocations: ["ur", "haran", "canaan", "egypt"],
    keyBooks: ["GEN", "JOB"]
  },
  {
    id: "era-3",
    number: 3,
    title: "Mesir dan Keluaran",
    range: "Keluaran 1–18",
    periodLabel: "± 1500–1250 SM (Diskusi Kronologi)",
    summary: "Perbudakan Israel di Gosyen, panggilan Musa, sepuluh tulah di Mesir, penetapan Paskah, dan pembebasan melalui penyeberangan laut menuju padang gurun.",
    primaryLocations: ["goshen", "egypt", "sinai"],
    keyBooks: ["EXO"]
  },
  {
    id: "era-4",
    number: 4,
    title: "Padang Gurun dan Tanah Perjanjian",
    range: "Keluaran 19–Yosua 24",
    periodLabel: "Masa Pengembaraan & Penaklukan Kanaan",
    summary: "Pemberian Hukum Taurat di Gunung Sinai, pendirian Kemah Suci, pengembaraan selama empat puluh tahun, penyeberangan Sungai Yordan, dan masuknya Israel ke Yerikho serta Kanaan.",
    primaryLocations: ["sinai", "wilderness", "jordan_river", "jericho", "canaan"],
    keyBooks: ["EXO", "LEV", "NUM", "DEU", "JOS"]
  },
  {
    id: "era-5",
    number: 5,
    title: "Para Hakim",
    range: "Hakim-hakim–Rut",
    periodLabel: "± 1200–1050 SM",
    summary: "Masa konfederasi suku Israel sebelum monarki, ditandai oleh siklus ketidaksetiaan, penindasan, seruan, dan pembebasan melalui hakim seperti Debora, Gideon, Simson, serta kisah kesetiaan Rut.",
    primaryLocations: ["canaan", "bethlehem", "jordan_river"],
    keyBooks: ["JDG", "RUT"]
  },
  {
    id: "era-6",
    number: 6,
    title: "Kerajaan Bersatu",
    range: "1 Samuel–1 Raja-raja 11; 1 Tawarikh–2 Tawarikh 9; Mazmur; Amsal",
    periodLabel: "± 1050–930 SM",
    summary: "Peralihan ke sistem kerajaan melalui nabi Samuel: pemerintahan Saul, penaklukan Yerusalem dan masa emas Daud, serta pembangunan Bait Suci pertama oleh Salomo.",
    primaryLocations: ["bethlehem", "jerusalem"],
    keyBooks: ["1SA", "2SA", "1CH", "PSA", "PRO", "ECC", "SNG"]
  },
  {
    id: "era-7",
    number: 7,
    title: "Kerajaan Terpecah",
    range: "1 Raja-raja 12–2 Raja-raja 25; Nabi-nabi Sebelum Pembuangan",
    periodLabel: "± 930–586 SM",
    summary: "Kerajaan terbagi menjadi Israel (Utara) dan Yehuda (Selatan). Para nabi seperti Elia, Elisa, Yesaya, dan Yeremia memperingatkan bangsa tentang keadilan sosial dan kesetiaan perjanjian.",
    primaryLocations: ["jerusalem", "samaria", "babylon"],
    keyBooks: ["1KI", "2KI", "2CH", "ISA", "JER", "HOS", "JOL", "AMO", "JON", "MIC", "NAM", "HAB", "ZEP"]
  },
  {
    id: "era-8",
    number: 8,
    title: "Pembuangan dan Kepulangan",
    range: "Daniel; Ester; Ezra; Nehemia; Maleakhi",
    periodLabel: "586–± 430 SM",
    summary: "Umat Yehuda hidup di pembuangan Babel dan Persia (termasuk kisah Daniel dan Ester), lalu kembali membangun ulang Bait Suci serta tembok Yerusalem di bawah Ezra dan Nehemia.",
    primaryLocations: ["babylon", "persia", "susa", "jerusalem"],
    keyBooks: ["LAM", "EZK", "DAN", "OBA", "EZR", "NEH", "EST", "HAG", "ZEC", "MAL"]
  },
  {
    id: "era-9",
    number: 9,
    title: "Kehidupan dan Pelayanan Yesus",
    range: "Matius; Markus; Lukas; Yohanes 1–12",
    periodLabel: "± 4 SM–30 M",
    summary: "Kelahiran Yesus di Betlehem, masa muda di Nazaret, baptisan di Sungai Yordan, panggilan para murid, pengajaran, perumpamaan, dan mukjizat di sekitar Danau Galilea serta Yudea.",
    primaryLocations: ["bethlehem", "nazareth", "jordan_river", "capernaum", "galilee", "samaria"],
    keyBooks: ["MAT", "MRK", "LUK", "JHN"]
  },
  {
    id: "era-10",
    number: 10,
    title: "Penyaliban dan Kebangkitan",
    range: "Minggu Sengsara–Kenaikan",
    periodLabel: "± 30/33 M",
    summary: "Pekan terakhir pelayanan Yesus di Yerusalem: perjamuan terakhir, doa di Bukit Zaitun, penyaliban di Golgota, kebangkitan di Kubur Kosong, dan kenaikan-Nya ke surga.",
    primaryLocations: ["jerusalem", "mount_olives", "golgotha", "empty_tomb"],
    keyBooks: ["MAT", "MRK", "LUK", "JHN"]
  },
  {
    id: "era-11",
    number: 11,
    title: "Gereja Mula-mula",
    range: "Kisah Para Rasul 1–12; Yakobus",
    periodLabel: "± 30–46 M",
    summary: "Turunnya Roh Kudus pada hari Pentakosta di Yerusalem, kehidupan persekutuan jemaat mula-mula, penganiayaan, serta kesaksian Petrus dan para rasul.",
    primaryLocations: ["jerusalem", "samaria", "antioch"],
    keyBooks: ["ACT", "JAS"]
  },
  {
    id: "era-12",
    number: 12,
    title: "Perjalanan Misi",
    range: "Kisah Para Rasul 13–28; Surat-surat Paulus & Umum",
    periodLabel: "± 47–67 M",
    summary: "Pertobatan Paulus di jalan menuju Damsyik, tiga perjalanan misi melintasi Asia Kecil dan Yunani (Antiokhia, Efesus, Korintus), serta pemberitaan Injil hingga Roma.",
    primaryLocations: ["damascus", "antioch", "ephesus", "corinth", "rome"],
    keyBooks: ["ACT", "ROM", "1CO", "2CO", "GAL", "EPH", "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM", "HEB", "1PE", "2PE", "JUD"]
  },
  {
    id: "era-13",
    number: 13,
    title: "Wahyu dan Pemulihan Akhir",
    range: "1–3 Yohanes; Wahyu 1–22",
    periodLabel: "Akhir Abad ke-1 M",
    summary: "Penglihatan rasul Yohanes di Pulau Patmos mengenai pesan kepada tujuh jemaat, keteguhan di tengah penderitaan, penghakiman akhir, serta langit dan bumi baru (Yerusalem Baru).",
    primaryLocations: ["patmos", "ephesus", "new_jerusalem"],
    keyBooks: ["1JN", "2JN", "3JN", "REV"]
  }
];

export function getEraById(id) {
  return BIBLICAL_ERAS.find((e) => e.id === id) || null;
}
