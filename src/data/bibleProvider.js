/**
 * Penyedia Database Alkitab (TB2 Indonesia) & Sistem Impor Terverifikasi
 *
 * ATURAN AKURASI ALKITAB:
 * - JANGAN PERNAH mengarang atau memalsukan ayat Alkitab.
 * - Setiap dari 66 kitab & 1.189 pasal direpresentasikan secara struktural.
 * - Pasal yang belum memiliki teks resmi TB2 ditandai jelas sebagai "Belum Diimpor".
 * - Aplikasi membedakan secara tegas: Teks Alkitab Terverifikasi, Ringkasan Narasi,
 *   Penjelasan Sejarah, dan Interpretasi Teologis.
 */

import { BIBLE_CANON, getBookById, parseBibleReference } from "./bibleCanon.js";

const STORAGE_KEY_VERSES = "bwa_imported_tb2_v1";
const STORAGE_KEY_META = "bwa_bible_source_meta_v1";

// Rujukan silang historis/struktural (bukan kutipan ayat)
export const CROSS_REFERENCES = {
  "GEN:1": ["JHN:1", "REV:21", "PSA:19"],
  "GEN:2": ["REV:22", "MAT:19"],
  "GEN:3": ["ROM:5", "REV:20"],
  "GEN:12": ["GAL:3", "HEB:11"],
  "EXO:12": ["1CO:5", "JHN:1"],
  "EXO:20": ["MAT:5", "ROM:13"],
  "JOS:6": ["HEB:11"],
  "2SA:7": ["LUK:1", "ACT:2"],
  "ISA:53": ["1PE:2", "ACT:8"],
  "DAN:6": ["HEB:11"],
  "JHN:1": ["GEN:1", "1JN:1"],
  "JHN:20": ["1CO:15", "MAT:28"],
  "ACT:2": ["JOL:2"],
  "REV:21": ["GEN:1", "ISA:65"]
};

class BibleProvider {
  constructor() {
    this.importedChapters = new Map(); // key: "GEN:1" => { verses: [{ verse, text }], source, translation }
    this.sourceMeta = {
      translation: "TB2 (Terjemahan Baru 2 - Indonesia)",
      status: "Struktur kanon lengkap (66 kitab / 1.189 pasal). Impor berkas TB2 berlisensi untuk menampilkan teks ayat lengkap.",
      importedChapterCount: 0,
      importedVerseCount: 0,
      lastImportedAt: null,
      sourceName: null
    };
    this._loadFromLocalStorage();
  }

  _loadFromLocalStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VERSES);
      if (raw) {
        const parsed = JSON.parse(raw);
        for (const [key, value] of Object.entries(parsed)) {
          if (Array.isArray(value?.verses)) {
            this.importedChapters.set(key, value);
          }
        }
      }
      const metaRaw = localStorage.getItem(STORAGE_KEY_META);
      if (metaRaw) {
        this.sourceMeta = { ...this.sourceMeta, ...JSON.parse(metaRaw) };
      }
      this._recountStats();
    } catch (err) {
      console.warn("Gagal memuat cache Alkitab lokal:", err);
    }
  }

  _persistToLocalStorage() {
    try {
      const serialized = {};
      for (const [key, val] of this.importedChapters.entries()) {
        serialized[key] = val;
      }
      localStorage.setItem(STORAGE_KEY_VERSES, JSON.stringify(serialized));
      localStorage.setItem(STORAGE_KEY_META, JSON.stringify(this.sourceMeta));
    } catch (err) {
      console.warn("Penyimpanan lokal penuh untuk cache Alkitab; gunakan Firestore untuk koleksi penuh.", err);
    }
  }

  _recountStats() {
    let verseTotal = 0;
    for (const entry of this.importedChapters.values()) {
      verseTotal += entry.verses.length;
    }
    this.sourceMeta.importedChapterCount = this.importedChapters.size;
    this.sourceMeta.importedVerseCount = verseTotal;
  }

  getSourceMeta() {
    return { ...this.sourceMeta };
  }

  getCrossReferences(bookId, chapter) {
    const key = `${String(bookId).toUpperCase()}:${chapter}`;
    return (CROSS_REFERENCES[key] || []).map((refKey) => {
      const [bId, ch] = refKey.split(":");
      const book = getBookById(bId);
      return {
        key: refKey,
        bookId: bId,
        chapter: Number(ch),
        label: book ? `${book.name} ${ch}` : refKey
      };
    });
  }

  /**
   * Mengambil data sebuah pasal.
   * Jika teks TB2 resmi belum diimpor, `status` adalah "missing_scripture"
   * dan tidak ada ayat palsu yang dikembalikan.
   */
  getChapter(bookId, chapterNum) {
    const book = getBookById(bookId);
    const ch = Number(chapterNum);
    if (!book || ch < 1 || ch > book.chapters) {
      return null;
    }
    const key = `${book.id}:${ch}`;
    const imported = this.importedChapters.get(key);
    const crossRefs = this.getCrossReferences(book.id, ch);

    if (imported && imported.verses?.length > 0) {
      return {
        key,
        book,
        chapter: ch,
        status: "verified_scripture",
        statusLabel: (imported.translation || "").includes("AYT") ? "AYT (Alkitab Yang Terbuka · Gratis)" : "Teks Alkitab Terverifikasi (Impor)",
        translation: imported.translation || "TB2",
        source: imported.source || this.sourceMeta.sourceName || "Paket Impor Pengguna",
        verses: imported.verses,
        crossRefs,
        narrativeSummary: `Bagian struktural ${book.name} pasal ${ch} dalam kategori ${book.category} (${book.testament === "OT" ? "Perjanjian Lama" : "Perjanjian Baru"}).`,
        historicalNote: (imported.translation || "").includes("AYT") ? "Teks ayat di atas berasal dari Alkitab Yang Terbuka (AYT) melalui Free Use Bible API (bible.helloao.org) yang bebas digunakan." : "Teks ayat di atas berasal dari paket sumber yang Anda impor ke sistem. Pastikan sumber memiliki izin distribusi/penggunaan resmi.",
        theologicalNote: "Interpretasi teologis tidak dicampur dengan teks ayat; gunakan catatan renungan atau pendalaman pribadi secara terpisah."
      };
    }

    return {
      key,
      book,
      chapter: ch,
      status: "missing_scripture",
      statusLabel: "Teks TB2 Belum Diimpor",
      translation: "TB2 (Menunggu Impor)",
      source: null,
      verses: [],
      crossRefs,
      narrativeSummary: `${book.name} pasal ${ch} merupakan bagian resmi dari kanon 66 kitab (total ${book.chapters} pasal dalam kitab ${book.name}).`,
      historicalNote: `Demi akurasi penuh dan penghormatan terhadap hak cipta Lembaga Alkitab Indonesia (LAI) untuk Terjemahan Baru 2 (TB2), teks ayat ${book.name} ${ch} belum disertakan secara bawaan.`,
      theologicalNote: "Gunakan tombol 'Impor Berkas Alkitab (JSON)' untuk memuat basis data TB2 resmi/berlisensi milik Anda secara lokal atau sinkronkan melalui Firestore."
    };
  }


  /**
   * Mengambil satu pasal TB2 terverifikasi dari Cloud Firestore (jika sudah diunggah via CLI admin)
   * dan menyimpannya ke cache lokal agar cepat dibuka kembali.
   */
  async fetchChapterFromFirestore(firebaseService, bookId, chapterNum) {
    const book = getBookById(bookId);
    const ch = Number(chapterNum);
    if (!book || ch < 1 || ch > book.chapters) return null;
    if (!firebaseService || firebaseService.status !== "ready" || !firebaseService.user) {
      return null;
    }
    const remote = await firebaseService.loadBibleChapter(book.id, ch);
    if (!remote || !Array.isArray(remote.verses) || remote.verses.length === 0) {
      return null;
    }
    const key = `${book.id}:${ch}`;
    this.importedChapters.set(key, {
      verses: remote.verses,
      translation: remote.translation || "TB2",
      source: remote.source || "Cloud Firestore (Terverifikasi)"
    });
    this.sourceMeta.translation = remote.translation || this.sourceMeta.translation;
    this.sourceMeta.sourceName = remote.source || this.sourceMeta.sourceName;
    this._recountStats();
    this._persistToLocalStorage();
    return this.getChapter(book.id, ch);
  }

  /**
   * Mengambil teks Alkitab Bahasa Indonesia terbuka (Alkitab Yang Terbuka / AYT)
   * dari Free Use Bible API (bible.helloao.org) tanpa API key, lalu menyimpannya
   * di cache lokal agar cepat dibuka kembali dan hemat kuota.
   */
  async fetchChapterFromFreeApi(bookId, chapterNum, translationId = "ind_ayt") {
    const book = getBookById(bookId);
    const ch = Number(chapterNum);
    if (!book || ch < 1 || ch > book.chapters) return null;

    const url = `https://bible.helloao.org/api/${translationId}/${book.id}/${ch}.simple.json`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`API mengembalikan HTTP ${res.status}`);
    }
    const json = await res.json();
    const content = json?.chapter?.content;
    if (!Array.isArray(content)) {
      throw new Error("Format respons API Alkitab tidak dikenali.");
    }

    const verses = [];
    for (const item of content) {
      if (item?.type === "verse" && item.number != null) {
        const cleanText = String(
          Array.isArray(item.content) ? item.content.join(" ") : (item.text ?? "")
        ).replace(/\s+/g, " ").trim();
        if (cleanText) {
          verses.push({ verse: Number(item.number), text: cleanText });
        }
      }
    }
    if (verses.length === 0) {
      throw new Error("Tidak ada ayat yang ditemukan untuk pasal ini.");
    }

    const key = `${book.id}:${ch}`;
    this.importedChapters.set(key, {
      verses,
      translation: translationId === "ind_ayt" ? "AYT (Alkitab Yang Terbuka)" : translationId.toUpperCase(),
      source: `Free Use Bible API (bible.helloao.org · ${translationId})`
    });
    this._recountStats();
    this._persistToLocalStorage();
    return this.getChapter(book.id, ch);
  }

  /**
   * Mengimpor paket Alkitab JSON yang valid.
   * Format yang didukung:
   * 1) { translation, source, books: [{ id: "GEN", chapters: { "1": [{ verse: 1, text: "..." }] } }] }
   * 2) { translation, source, chapters: { "GEN:1": [{ verse: 1, text: "..." }] } }
   * 3) Array baris ayat: [{ bookId: "GEN", chapter: 1, verse: 1, text: "..." }]
   */
  importScripturePackage(jsonData, sourceName = "Berkas Impor TB2") {
    if (!jsonData || typeof jsonData !== "object") {
      throw new Error("Format berkas JSON tidak valid.");
    }

    const translation = jsonData.translation || "TB2";
    const source = jsonData.source || sourceName;
    let addedChapters = 0;
    let addedVerses = 0;

    const addVerse = (bookId, chNum, verseNum, text) => {
      const book = getBookById(bookId);
      const ch = Number(chNum);
      const v = Number(verseNum);
      const cleanText = String(text || "").trim();
      if (!book || ch < 1 || ch > book.chapters || v < 1 || !cleanText) return false;
      const key = `${book.id}:${ch}`;
      let entry = this.importedChapters.get(key);
      if (!entry) {
        entry = { verses: [], translation, source };
        this.importedChapters.set(key, entry);
        addedChapters++;
      }
      const existingIdx = entry.verses.findIndex((item) => item.verse === v);
      if (existingIdx >= 0) {
        entry.verses[existingIdx].text = cleanText;
      } else {
        entry.verses.push({ verse: v, text: cleanText });
        addedVerses++;
      }
      entry.verses.sort((a, b) => a.verse - b.verse);
      return true;
    };

    if (Array.isArray(jsonData)) {
      for (const row of jsonData) {
        addVerse(row.bookId || row.book, row.chapter, row.verse, row.text);
      }
    } else if (Array.isArray(jsonData.books)) {
      for (const b of jsonData.books) {
        const chMap = b.chapters || {};
        for (const [chNum, verses] of Object.entries(chMap)) {
          if (Array.isArray(verses)) {
            for (const row of verses) {
              addVerse(b.id, chNum, row.verse ?? row.v, row.text ?? row.t);
            }
          }
        }
      }
    } else if (jsonData.chapters && typeof jsonData.chapters === "object") {
      for (const [chKey, verses] of Object.entries(jsonData.chapters)) {
        const [bId, chNum] = chKey.split(":");
        if (Array.isArray(verses)) {
          for (const row of verses) {
            addVerse(bId, chNum, row.verse ?? row.v, row.text ?? row.t);
          }
        }
      }
    } else {
      throw new Error("Skema JSON tidak dikenali. Gunakan format 'books', 'chapters', atau array ayat.");
    }

    if (addedVerses === 0 && addedChapters === 0) {
      throw new Error("Tidak ada ayat valid yang dapat diimpor dari berkas tersebut.");
    }

    this.sourceMeta.translation = translation;
    this.sourceMeta.sourceName = source;
    this.sourceMeta.lastImportedAt = new Date().toISOString();
    this._recountStats();
    this._persistToLocalStorage();

    return {
      addedChapters,
      addedVerses,
      totalChaptersImported: this.sourceMeta.importedChapterCount,
      totalVersesImported: this.sourceMeta.importedVerseCount
    };
  }

  /**
   * Pencarian referensi & kata kunci penuh di antara ayat yang telah diimpor
   * serta nama kitab di seluruh kanon 66 kitab.
   */
  search(query, limit = 40) {
    const q = String(query || "").trim();
    if (!q) return { refMatch: null, bookMatches: [], verseMatches: [] };

    const refMatch = parseBibleReference(q);
    const lower = q.toLowerCase();

    const bookMatches = BIBLE_CANON.filter(
      (b) =>
        b.name.toLowerCase().includes(lower) ||
        b.abbr.toLowerCase().includes(lower) ||
        b.english.toLowerCase().includes(lower) ||
        b.category.toLowerCase().includes(lower)
    ).slice(0, 12);

    const verseMatches = [];
    for (const [key, entry] of this.importedChapters.entries()) {
      const [bookId, chStr] = key.split(":");
      const book = getBookById(bookId);
      if (!book) continue;
      for (const v of entry.verses) {
        if (v.text.toLowerCase().includes(lower)) {
          verseMatches.push({
            bookId,
            bookName: book.name,
            chapter: Number(chStr),
            verse: v.verse,
            text: v.text,
            source: entry.source
          });
          if (verseMatches.length >= limit) break;
        }
      }
      if (verseMatches.length >= limit) break;
    }

    return { refMatch, bookMatches, verseMatches };
  }
}

export const bibleProvider = new BibleProvider();
