/**
 * Kampanye Misi Kronologis (13 Era dari Kejadian sampai Wahyu)
 * Setiap misi memiliki objektif interaktif nyata: berbicara dengan NPC,
 * memeriksa artefak/prasasti di dunia 3D, menjawab kuis Alkitab,
 * membuka pasal di Pustaka Alkitab, atau mengaktifkan pelat kooperatif 2 pemain.
 */

export const BIBLICAL_MISSIONS = [
  {
    id: "m-era-1",
    eraId: "era-1",
    title: "Awal Penciptaan di Taman Eden",
    locationId: "eden",
    refs: ["Kejadian 1", "Kejadian 2"],
    intro: "Jelajahi Taman Eden, temui Adam atau Hawa, dan periksa prasasti pengantar Kejadian 1–2 untuk memulai perjalanan kronologis.",
    xpReward: 150,
    objectives: [
      { id: "talk-adam", type: "talk", target: "adam", label: "Berbicara dengan Adam di Taman Eden" },
      { id: "inspect-eden-stone", type: "inspect", target: "artifact_1", label: "Periksa Prasasti Penciptaan" },
      { id: "read-gen1", type: "read", target: "GEN:1", label: "Buka Kejadian 1 di Pustaka Alkitab" }
    ],
    quiz: {
      question: "Kitab apakah yang mengawali seluruh kanon Alkitab Perjanjian Lama?",
      options: ["Keluaran", "Kejadian", "Mazmur", "Imamat"],
      answerIndex: 1,
      explanation: "Kejadian (50 pasal) merupakan kitab pertama dalam Pentateukh dan seluruh kanon Alkitab."
    }
  },
  {
    id: "m-era-2",
    eraId: "era-2",
    title: "Panggilan Abraham dari Ur",
    locationId: "ur",
    refs: ["Kejadian 12", "Kejadian 15"],
    intro: "Perjalanan para bapa leluhur dimulai di Ur Kasdim. Pelajari jalur kafilah menuju Haran dan Kanaan.",
    xpReward: 180,
    objectives: [
      { id: "visit-ur", type: "visit", target: "ur", label: "Kunjungi Ur Kasdim" },
      { id: "talk-abraham", type: "talk", target: "abraham", label: "Temui Abraham" },
      { id: "inspect-ur", type: "inspect", target: "artifact_1", label: "Amati Monumen Perjanjian" }
    ],
    quiz: {
      question: "Dari kota kuno manakah Abraham memulai perjalanan menuju tanah Kanaan menurut Kejadian 11–12?",
      options: ["Yerikho", "Ur Kasdim", "Roma", "Korintus"],
      answerIndex: 1,
      explanation: "Kejadian 11:31 mencatat keluarga Terah dan Abram berangkat dari Ur Kasdim menuju Haran lalu ke Kanaan."
    }
  },
  {
    id: "m-era-3",
    eraId: "era-3",
    title: "Perjalanan Keluaran & Gunung Sinai",
    locationId: "sinai",
    refs: ["Keluaran 3", "Keluaran 19", "Keluaran 20"],
    intro: "Ikuti jejak Musa dari Gosyen hingga kaki Gunung Sinai untuk mempelajari konteks pembebasan dari Mesir.",
    xpReward: 200,
    objectives: [
      { id: "visit-sinai", type: "visit", target: "sinai", label: "Tiba di Gunung Sinai" },
      { id: "talk-moses", type: "talk", target: "moses", label: "Berbicara dengan Musa" },
      { id: "read-exo20", type: "read", target: "EXO:20", label: "Buka Keluaran 20 di Pustaka Alkitab" }
    ],
    quiz: {
      question: "Berapa jumlah pasal dalam kitab Keluaran?",
      options: ["27 pasal", "34 pasal", "40 pasal", "50 pasal"],
      answerIndex: 2,
      explanation: "Kitab Keluaran terdiri dari 40 pasal yang mencakup perbudakan, pembebasan, dan pemberian hukum."
    }
  },
  {
    id: "m-era-4",
    eraId: "era-4",
    title: "Menyeberangi Sungai Yordan menuju Yerikho",
    locationId: "jericho",
    refs: ["Yosua 3", "Yosua 6"],
    intro: "Di bawah pimpinan Yosua, bangsa Israel melangkah masuk ke Tanah Perjanjian melalui lembah Yordan dan Yerikho.",
    xpReward: 200,
    objectives: [
      { id: "visit-jericho", type: "visit", target: "jericho", label: "Kunjungi Kota Yerikho" },
      { id: "talk-joshua", type: "talk", target: "joshua", label: "Temui Yosua" },
      { id: "inspect-jericho", type: "inspect", target: "artifact_1", label: "Periksa Tembok Kuno Yerikho" }
    ],
    quiz: {
      question: "Siapakah pemimpin Israel yang menggantikan Musa memimpin penyeberangan Sungai Yordan?",
      options: ["Gideon", "Yosua", "Daud", "Ezra"],
      answerIndex: 1,
      explanation: "Yosua anak Nun memimpin Israel memasuki Kanaan sebagaimana dicatat dalam kitab Yosua."
    }
  },
  {
    id: "m-era-5",
    eraId: "era-5",
    title: "Masa Para Hakim di Kanaan",
    locationId: "canaan",
    refs: ["Hakim-hakim 4", "Rut 1"],
    intro: "Temui Debora atau Gideon untuk memahami dinamika kepemimpinan suku-suku Israel sebelum era kerajaan.",
    xpReward: 180,
    objectives: [
      { id: "talk-deborah", type: "talk", target: "deborah", label: "Berbicara dengan Debora di Kanaan" },
      { id: "read-jdg4", type: "read", target: "JDG:4", label: "Buka Hakim-hakim 4 di Pustaka" }
    ],
    quiz: {
      question: "Kitab manakah yang berlatar masa para hakim dan menceritakan kesetiaan keluarga di Betlehem?",
      options: ["Ester", "Rut", "Hagai", "Obaja"],
      answerIndex: 1,
      explanation: "Kitab Rut terdiri dari 4 pasal dan berlatar pada zaman para hakim."
    }
  },
  {
    id: "m-era-6",
    eraId: "era-6",
    title: "Yerusalem dan Kerajaan Bersatu",
    locationId: "jerusalem",
    refs: ["2 Samuel 5", "1 Raja-raja 8", "Mazmur 122"],
    intro: "Jelajahi Yerusalem masa Daud dan Salomo, pusat pemerintahan dan Bait Suci pertama.",
    xpReward: 220,
    objectives: [
      { id: "visit-jerusalem", type: "visit", target: "jerusalem", label: "Kunjungi Yerusalem" },
      { id: "talk-david", type: "talk", target: "david", label: "Berbicara dengan Daud" },
      { id: "coop-altar", type: "coop", target: "altar_pair", label: "Aktifkan Segel Batu (Sendiri/Kooperatif)" }
    ],
    quiz: {
      question: "Kitab manakah yang memiliki jumlah pasal terbanyak di seluruh Alkitab (150 pasal)?",
      options: ["Yesaya", "Mazmur", "Kejadian", "Yeremia"],
      answerIndex: 1,
      explanation: "Kitab Mazmur memiliki 150 pasal berisi doa, pujian, ratapan, dan nyanyian ziarah."
    }
  },
  {
    id: "m-era-7",
    eraId: "era-7",
    title: "Suara Para Nabi di Kerajaan Terpecah",
    locationId: "samaria",
    refs: ["1 Raja-raja 16", "Yesaya 6"],
    intro: "Pahami peringatan para nabi kepada Israel Utara dan Yehuda Selatan agar kembali pada keadilan dan kesetiaan.",
    xpReward: 200,
    objectives: [
      { id: "visit-samaria", type: "visit", target: "samaria", label: "Kunjungi Samaria" },
      { id: "talk-elijah", type: "talk", target: "elijah", label: "Temui Nabi Elia" }
    ],
    quiz: {
      question: "Siapakah nabi besar yang kitabnya memiliki 66 pasal?",
      options: ["Yeremia", "Yesaya", "Daniel", "Amos"],
      answerIndex: 1,
      explanation: "Kitab Yesaya terdiri dari 66 pasal dalam kanon Alkitab."
    }
  },
  {
    id: "m-era-8",
    eraId: "era-8",
    title: "Kesetiaan di Babel dan Susan",
    locationId: "babylon",
    refs: ["Daniel 6", "Ester 4", "Nehemia 2"],
    intro: "Jelajahi masa pembuangan di Babel hingga puri kerajaan Susan pada era Persia.",
    xpReward: 220,
    objectives: [
      { id: "visit-babylon", type: "visit", target: "babylon", label: "Kunjungi Babel" },
      { id: "talk-daniel", type: "talk", target: "daniel", label: "Berbicara dengan Daniel" },
      { id: "read-dan6", type: "read", target: "DAN:6", label: "Buka Daniel 6 di Pustaka" }
    ],
    quiz: {
      question: "Kota manakah yang menjadi latar utama kisah keberanian Ratu Ester?",
      options: ["Korintus", "Susan", "Kapernaum", "Nazaret"],
      answerIndex: 1,
      explanation: "Kitab Ester berlatar di Puri Susan, salah satu ibu kota Kerajaan Persia."
    }
  },
  {
    id: "m-era-9",
    eraId: "era-9",
    title: "Pelayanan di Tepi Danau Galilea",
    locationId: "capernaum",
    refs: ["Matius 4", "Markus 4", "Lukas 2"],
    intro: "Ikuti perjalanan awal Yesus dari Betlehem dan Nazaret menuju Kapernaum di tepi Danau Galilea.",
    xpReward: 250,
    objectives: [
      { id: "visit-capernaum", type: "visit", target: "capernaum", label: "Tiba di Kapernaum" },
      { id: "talk-peter", type: "talk", target: "peter", label: "Temui Petrus di Kapernaum" },
      { id: "inspect-galilee", type: "inspect", target: "artifact_1", label: "Periksa Dermaga Galilea" }
    ],
    quiz: {
      question: "Berapa jumlah kitab Injil dalam Perjanjian Baru?",
      options: ["3 kitab", "4 kitab", "5 kitab", "7 kitab"],
      answerIndex: 1,
      explanation: "Empat Injil kanonik adalah Matius, Markus, Lukas, dan Yohanes."
    }
  },
  {
    id: "m-era-10",
    eraId: "era-10",
    title: "Fajar di Kubur Kosong",
    locationId: "empty_tomb",
    refs: ["Matius 28", "Lukas 24", "Yohanes 20"],
    intro: "Renungkan rangkaian peristiwa Bukit Zaitun, Golgota, hingga pagi kebangkitan di Kubur Kosong.",
    xpReward: 260,
    objectives: [
      { id: "visit-tomb", type: "visit", target: "empty_tomb", label: "Kunjungi Taman Kubur Kosong" },
      { id: "talk-mary", type: "talk", target: "mary", label: "Berbicara dengan Maria" },
      { id: "read-jhn20", type: "read", target: "JHN:20", label: "Buka Yohanes 20 di Pustaka" }
    ],
    quiz: {
      question: "Berapa jumlah pasal dalam Injil Yohanes?",
      options: ["16 pasal", "21 pasal", "24 pasal", "28 pasal"],
      answerIndex: 1,
      explanation: "Injil Yohanes terdiri dari 21 pasal."
    }
  },
  {
    id: "m-era-11",
    eraId: "era-11",
    title: "Gereja Mula-mula di Antiokhia",
    locationId: "antioch",
    refs: ["Kisah Para Rasul 2", "Kisah Para Rasul 11"],
    intro: "Telusuri pertumbuhan persekutuan jemaat perdana dari Yerusalem menuju Antiokhia.",
    xpReward: 240,
    objectives: [
      { id: "visit-antioch", type: "visit", target: "antioch", label: "Kunjungi Antiokhia" },
      { id: "talk-paul-ant", type: "talk", target: "paul", label: "Temui Rasul Paulus" }
    ],
    quiz: {
      question: "Di kota manakah para murid pertama kali disebut orang Kristen menurut Kisah Para Rasul 11?",
      options: ["Efesus", "Antiokhia", "Damsyik", "Yerikho"],
      answerIndex: 1,
      explanation: "Kisah Para Rasul 11:26 mencatat bahwa di Antiokhialah para murid pertama kali disebut Kristen."
    }
  },
  {
    id: "m-era-12",
    eraId: "era-12",
    title: "Perjalanan Misi Mediterania",
    locationId: "ephesus",
    refs: ["Kisah Para Rasul 19", "Roma 1", "1 Korintus 13"],
    intro: "Ikuti jejak penyebaran Injil melalui Efesus, Korintus, hingga ibu kota Kekaisaran Romawi.",
    xpReward: 260,
    objectives: [
      { id: "visit-ephesus", type: "visit", target: "ephesus", label: "Kunjungi Kota Efesus" },
      { id: "inspect-ephesus", type: "inspect", target: "artifact_1", label: "Periksa Prasasti Surat Jemaat" },
      { id: "read-rom1", type: "read", target: "ROM:1", label: "Buka Roma 1 di Pustaka" }
    ],
    quiz: {
      question: "Kitab manakah yang mencatat sejarah gereja mula-mula dan perjalanan misi Paulus?",
      options: ["Wahyu", "Kisah Para Rasul", "Ibrani", "Yudas"],
      answerIndex: 1,
      explanation: "Kisah Para Rasul (28 pasal) ditulis oleh Lukas sebagai kelanjutan Injil Lukas."
    }
  },
  {
    id: "m-era-13",
    eraId: "era-13",
    title: "Penglihatan Patmos & Yerusalem Baru",
    locationId: "patmos",
    refs: ["Wahyu 1", "Wahyu 21", "Wahyu 22"],
    intro: "Tutup perjalanan kanon dari Kejadian sampai Wahyu di Pulau Patmos dan lihat visi artistik Yerusalem Baru.",
    xpReward: 350,
    objectives: [
      { id: "visit-patmos", type: "visit", target: "patmos", label: "Kunjungi Pulau Patmos" },
      { id: "talk-john", type: "talk", target: "john", label: "Berbicara dengan Rasul Yohanes" },
      { id: "visit-new-jerusalem", type: "visit", target: "new_jerusalem", label: "Masuki Visi Yerusalem Baru" },
      { id: "read-rev21", type: "read", target: "REV:21", label: "Buka Wahyu 21 di Pustaka" }
    ],
    quiz: {
      question: "Total berapa kitab dan pasal yang terdapat dalam kanon Alkitab lengkap?",
      options: ["60 kitab, 1.000 pasal", "66 kitab, 1.189 pasal", "70 kitab, 1.200 pasal", "66 kitab, 1.120 pasal"],
      answerIndex: 1,
      explanation: "Alkitab Protestan/TB2 terdiri dari 66 kitab (39 PL + 27 PB) dengan total 1.189 pasal."
    }
  }
];

export function getMissionById(id) {
  return BIBLICAL_MISSIONS.find((m) => m.id === id) || null;
}

export function getMissionByLocation(locationId) {
  return BIBLICAL_MISSIONS.find((m) => m.locationId === locationId) || null;
}
