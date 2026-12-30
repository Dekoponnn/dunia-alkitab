/**
 * Kanon Alkitab Lengkap (66 Kitab, 1.189 Pasal)
 * Penamaan default mengikuti Terjemahan Baru 2 (TB2) - Bahasa Indonesia.
 * Catatan: Berkas ini menyimpan METADATA struktur kanon, urutan kitab, dan jumlah pasal.
 * Teks ayat Alkitab TIDAK dikarang di sini dan harus diimpor dari sumber TB2 resmi/berlisensi.
 */

export const BIBLE_CANON = [
  // === PERJANJIAN LAMA (39 Kitab) ===
  { order: 1, id: "GEN", name: "Kejadian", abbr: "Kej", english: "Genesis", testament: "OT", category: "Pentateukh", chapters: 50, era: "era-1" },
  { order: 2, id: "EXO", name: "Keluaran", abbr: "Kel", english: "Exodus", testament: "OT", category: "Pentateukh", chapters: 40, era: "era-3" },
  { order: 3, id: "LEV", name: "Imamat", abbr: "Im", english: "Leviticus", testament: "OT", category: "Pentateukh", chapters: 27, era: "era-4" },
  { order: 4, id: "NUM", name: "Bilangan", abbr: "Bil", english: "Numbers", testament: "OT", category: "Pentateukh", chapters: 36, era: "era-4" },
  { order: 5, id: "DEU", name: "Ulangan", abbr: "Ul", english: "Deuteronomy", testament: "OT", category: "Pentateukh", chapters: 34, era: "era-4" },
  { order: 6, id: "JOS", name: "Yosua", abbr: "Yos", english: "Joshua", testament: "OT", category: "Sejarah", chapters: 24, era: "era-4" },
  { order: 7, id: "JDG", name: "Hakim-hakim", abbr: "Hak", english: "Judges", testament: "OT", category: "Sejarah", chapters: 21, era: "era-5" },
  { order: 8, id: "RUT", name: "Rut", abbr: "Rut", english: "Ruth", testament: "OT", category: "Sejarah", chapters: 4, era: "era-5" },
  { order: 9, id: "1SA", name: "1 Samuel", abbr: "1Sam", english: "1 Samuel", testament: "OT", category: "Sejarah", chapters: 31, era: "era-6" },
  { order: 10, id: "2SA", name: "2 Samuel", abbr: "2Sam", english: "2 Samuel", testament: "OT", category: "Sejarah", chapters: 24, era: "era-6" },
  { order: 11, id: "1KI", name: "1 Raja-raja", abbr: "1Raj", english: "1 Kings", testament: "OT", category: "Sejarah", chapters: 22, era: "era-7" },
  { order: 12, id: "2KI", name: "2 Raja-raja", abbr: "2Raj", english: "2 Kings", testament: "OT", category: "Sejarah", chapters: 25, era: "era-7" },
  { order: 13, id: "1CH", name: "1 Tawarikh", abbr: "1Taw", english: "1 Chronicles", testament: "OT", category: "Sejarah", chapters: 29, era: "era-6" },
  { order: 14, id: "2CH", name: "2 Tawarikh", abbr: "2Taw", english: "2 Chronicles", testament: "OT", category: "Sejarah", chapters: 36, era: "era-7" },
  { order: 15, id: "EZR", name: "Ezra", abbr: "Ezr", english: "Ezra", testament: "OT", category: "Sejarah", chapters: 10, era: "era-8" },
  { order: 16, id: "NEH", name: "Nehemia", abbr: "Neh", english: "Nehemiah", testament: "OT", category: "Sejarah", chapters: 13, era: "era-8" },
  { order: 17, id: "EST", name: "Ester", abbr: "Est", english: "Esther", testament: "OT", category: "Sejarah", chapters: 10, era: "era-8" },
  { order: 18, id: "JOB", name: "Ayub", abbr: "Ayb", english: "Job", testament: "OT", category: "Puisi & Hikmat", chapters: 42, era: "era-2" },
  { order: 19, id: "PSA", name: "Mazmur", abbr: "Mzm", english: "Psalms", testament: "OT", category: "Puisi & Hikmat", chapters: 150, era: "era-6" },
  { order: 20, id: "PRO", name: "Amsal", abbr: "Ams", english: "Proverbs", testament: "OT", category: "Puisi & Hikmat", chapters: 31, era: "era-6" },
  { order: 21, id: "ECC", name: "Pengkhotbah", abbr: "Pkh", english: "Ecclesiastes", testament: "OT", category: "Puisi & Hikmat", chapters: 12, era: "era-6" },
  { order: 22, id: "SNG", name: "Kidung Agung", abbr: "Kid", english: "Song of Solomon", testament: "OT", category: "Puisi & Hikmat", chapters: 8, era: "era-6" },
  { order: 23, id: "ISA", name: "Yesaya", abbr: "Yes", english: "Isaiah", testament: "OT", category: "Nabi-nabi Besar", chapters: 66, era: "era-7" },
  { order: 24, id: "JER", name: "Yeremia", abbr: "Yer", english: "Jeremiah", testament: "OT", category: "Nabi-nabi Besar", chapters: 52, era: "era-7" },
  { order: 25, id: "LAM", name: "Ratapan", abbr: "Rat", english: "Lamentations", testament: "OT", category: "Nabi-nabi Besar", chapters: 5, era: "era-8" },
  { order: 26, id: "EZK", name: "Yehezkiel", abbr: "Yeh", english: "Ezekiel", testament: "OT", category: "Nabi-nabi Besar", chapters: 48, era: "era-8" },
  { order: 27, id: "DAN", name: "Daniel", abbr: "Dan", english: "Daniel", testament: "OT", category: "Nabi-nabi Besar", chapters: 12, era: "era-8" },
  { order: 28, id: "HOS", name: "Hosea", abbr: "Hos", english: "Hosea", testament: "OT", category: "Nabi-nabi Kecil", chapters: 14, era: "era-7" },
  { order: 29, id: "JOL", name: "Yoel", abbr: "Yl", english: "Joel", testament: "OT", category: "Nabi-nabi Kecil", chapters: 3, era: "era-7" },
  { order: 30, id: "AMO", name: "Amos", abbr: "Am", english: "Amos", testament: "OT", category: "Nabi-nabi Kecil", chapters: 9, era: "era-7" },
  { order: 31, id: "OBA", name: "Obaja", abbr: "Ob", english: "Obadiah", testament: "OT", category: "Nabi-nabi Kecil", chapters: 1, era: "era-8" },
  { order: 32, id: "JON", name: "Yunus", abbr: "Yun", english: "Jonah", testament: "OT", category: "Nabi-nabi Kecil", chapters: 4, era: "era-7" },
  { order: 33, id: "MIC", name: "Mikha", abbr: "Mi", english: "Micah", testament: "OT", category: "Nabi-nabi Kecil", chapters: 7, era: "era-7" },
  { order: 34, id: "NAM", name: "Nahum", abbr: "Nah", english: "Nahum", testament: "OT", category: "Nabi-nabi Kecil", chapters: 3, era: "era-7" },
  { order: 35, id: "HAB", name: "Habakuk", abbr: "Hab", english: "Habakkuk", testament: "OT", category: "Nabi-nabi Kecil", chapters: 3, era: "era-7" },
  { order: 36, id: "ZEP", name: "Zefanya", abbr: "Zef", english: "Zephaniah", testament: "OT", category: "Nabi-nabi Kecil", chapters: 3, era: "era-7" },
  { order: 37, id: "HAG", name: "Hagai", abbr: "Hag", english: "Haggai", testament: "OT", category: "Nabi-nabi Kecil", chapters: 2, era: "era-8" },
  { order: 38, id: "ZEC", name: "Zakharia", abbr: "Za", english: "Zechariah", testament: "OT", category: "Nabi-nabi Kecil", chapters: 14, era: "era-8" },
  { order: 39, id: "MAL", name: "Maleakhi", abbr: "Mal", english: "Malachi", testament: "OT", category: "Nabi-nabi Kecil", chapters: 4, era: "era-8" },

  // === PERJANJIAN BARU (27 Kitab) ===
  { order: 40, id: "MAT", name: "Matius", abbr: "Mat", english: "Matthew", testament: "NT", category: "Injil", chapters: 28, era: "era-9" },
  { order: 41, id: "MRK", name: "Markus", abbr: "Mrk", english: "Mark", testament: "NT", category: "Injil", chapters: 16, era: "era-9" },
  { order: 42, id: "LUK", name: "Lukas", abbr: "Luk", english: "Luke", testament: "NT", category: "Injil", chapters: 24, era: "era-9" },
  { order: 43, id: "JHN", name: "Yohanes", abbr: "Yoh", english: "John", testament: "NT", category: "Injil", chapters: 21, era: "era-10" },
  { order: 44, id: "ACT", name: "Kisah Para Rasul", abbr: "Kis", english: "Acts", testament: "NT", category: "Sejarah Gereja", chapters: 28, era: "era-11" },
  { order: 45, id: "ROM", name: "Roma", abbr: "Rm", english: "Romans", testament: "NT", category: "Surat Paulus", chapters: 16, era: "era-12" },
  { order: 46, id: "1CO", name: "1 Korintus", abbr: "1Kor", english: "1 Corinthians", testament: "NT", category: "Surat Paulus", chapters: 16, era: "era-12" },
  { order: 47, id: "2CO", name: "2 Korintus", abbr: "2Kor", english: "2 Corinthians", testament: "NT", category: "Surat Paulus", chapters: 13, era: "era-12" },
  { order: 48, id: "GAL", name: "Galatia", abbr: "Gal", english: "Galatians", testament: "NT", category: "Surat Paulus", chapters: 6, era: "era-12" },
  { order: 49, id: "EPH", name: "Efesus", abbr: "Ef", english: "Ephesians", testament: "NT", category: "Surat Paulus", chapters: 6, era: "era-12" },
  { order: 50, id: "PHP", name: "Filipi", abbr: "Flp", english: "Philippians", testament: "NT", category: "Surat Paulus", chapters: 4, era: "era-12" },
  { order: 51, id: "COL", name: "Kolose", abbr: "Kol", english: "Colossians", testament: "NT", category: "Surat Paulus", chapters: 4, era: "era-12" },
  { order: 52, id: "1TH", name: "1 Tesalonika", abbr: "1Tes", english: "1 Thessalonians", testament: "NT", category: "Surat Paulus", chapters: 5, era: "era-12" },
  { order: 53, id: "2TH", name: "2 Tesalonika", abbr: "2Tes", english: "2 Thessalonians", testament: "NT", category: "Surat Paulus", chapters: 3, era: "era-12" },
  { order: 54, id: "1TI", name: "1 Timotius", abbr: "1Tim", english: "1 Timothy", testament: "NT", category: "Surat Paulus", chapters: 6, era: "era-12" },
  { order: 55, id: "2TI", name: "2 Timotius", abbr: "2Tim", english: "2 Timothy", testament: "NT", category: "Surat Paulus", chapters: 4, era: "era-12" },
  { order: 56, id: "TIT", name: "Titus", abbr: "Tit", english: "Titus", testament: "NT", category: "Surat Paulus", chapters: 3, era: "era-12" },
  { order: 57, id: "PHM", name: "Filemon", abbr: "Flm", english: "Philemon", testament: "NT", category: "Surat Paulus", chapters: 1, era: "era-12" },
  { order: 58, id: "HEB", name: "Ibrani", abbr: "Ibr", english: "Hebrews", testament: "NT", category: "Surat Umum", chapters: 13, era: "era-12" },
  { order: 59, id: "JAS", name: "Yakobus", abbr: "Yak", english: "James", testament: "NT", category: "Surat Umum", chapters: 5, era: "era-11" },
  { order: 60, id: "1PE", name: "1 Petrus", abbr: "1Ptr", english: "1 Peter", testament: "NT", category: "Surat Umum", chapters: 5, era: "era-12" },
  { order: 61, id: "2PE", name: "2 Petrus", abbr: "2Ptr", english: "2 Peter", testament: "NT", category: "Surat Umum", chapters: 3, era: "era-12" },
  { order: 62, id: "1JN", name: "1 Yohanes", abbr: "1Yoh", english: "1 John", testament: "NT", category: "Surat Umum", chapters: 5, era: "era-13" },
  { order: 63, id: "2JN", name: "2 Yohanes", abbr: "2Yoh", english: "2 John", testament: "NT", category: "Surat Umum", chapters: 1, era: "era-13" },
  { order: 64, id: "3JN", name: "3 Yohanes", abbr: "3Yoh", english: "3 John", testament: "NT", category: "Surat Umum", chapters: 1, era: "era-13" },
  { order: 65, id: "JUD", name: "Yudas", abbr: "Yud", english: "Jude", testament: "NT", category: "Surat Umum", chapters: 1, era: "era-12" },
  { order: 66, id: "REV", name: "Wahyu", abbr: "Why", english: "Revelation", testament: "NT", category: "Nubuat", chapters: 22, era: "era-13" }
];

export const TOTAL_BOOKS = BIBLE_CANON.length;
export const TOTAL_CHAPTERS = BIBLE_CANON.reduce((acc, b) => acc + b.chapters, 0);

export function getBookById(bookId) {
  return BIBLE_CANON.find((b) => b.id === String(bookId).toUpperCase()) || null;
}

export function findBookByQuery(rawName) {
  const q = String(rawName || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return null;
  return (
    BIBLE_CANON.find(
      (b) =>
        b.id.toLowerCase() === q ||
        b.name.toLowerCase() === q ||
        b.abbr.toLowerCase() === q ||
        b.english.toLowerCase() === q
    ) ||
    BIBLE_CANON.find(
      (b) =>
        b.name.toLowerCase().startsWith(q) ||
        b.english.toLowerCase().startsWith(q) ||
        b.abbr.toLowerCase().startsWith(q)
    ) ||
    null
  );
}

/**
 * Mengurai string referensi Alkitab seperti:
 * "Kej 1:1", "Kejadian 1", "Yohanes 3:16-17", "1 Kor 13:4", "GEN 1:1"
 */
export function parseBibleReference(input) {
  const text = String(input || "").trim();
  const match = text.match(/^([1-3]?\s*[A-Za-zÀ-ÿ-]+)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/);
  if (!match) return null;
  const book = findBookByQuery(match[1]);
  if (!book) return null;
  const chapter = parseInt(match[2], 10);
  if (chapter < 1 || chapter > book.chapters) return null;
  const verseStart = match[3] ? parseInt(match[3], 10) : null;
  const verseEnd = match[4] ? parseInt(match[4], 10) : verseStart;
  return {
    bookId: book.id,
    bookName: book.name,
    chapter,
    verseStart,
    verseEnd,
    label: verseStart
      ? `${book.name} ${chapter}:${verseStart}${verseEnd && verseEnd !== verseStart ? "-" + verseEnd : ""}`
      : `${book.name} ${chapter}`
  };
}
