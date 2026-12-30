/**
 * Manajer Antarmuka Pengguna (Bahasa Indonesia)
 * Mengelola seluruh modal: Pustaka Alkitab (66 kitab / 1.189 pasal), Peta Dunia,
 * Jurnal Misi & Kuis, Multipemain 2 Pemain, Profil/Inventaris/Pencapaian,
 * Dialog NPC, Inspeksi Artefak, serta Pengaturan & Konfigurasi Firebase.
 */

import { BIBLE_CANON, TOTAL_BOOKS, TOTAL_CHAPTERS, getBookById } from "../data/bibleCanon.js";
import { bibleProvider } from "../data/bibleProvider.js";
import { BIBLICAL_ERAS, getEraById } from "../data/eras.js";
import { BIBLICAL_LOCATIONS, getLocationById } from "../data/locations.js";
import { BIBLICAL_MISSIONS, getMissionById, getMissionByLocation } from "../data/missions.js";
import { SIDE_QUESTS } from "../data/sideQuests.js";
import { renderStudyModal } from "./studyPanel.js";
import { saveManager } from "../engine/saveManager.js";
import { firebaseService } from "../services/firebaseService.js";
import {
  clearFirebaseConfigOverride,
  getFirebaseConfig,
  isFirebaseConfigured,
  saveFirebaseConfigOverride
} from "../services/firebaseConfig.js";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export class UIManager {
  constructor({ onTravel, onChapterOpened, onQualityChange, onAudioChange, onDayCycleChange, multiplayer }) {
    this.onTravel = onTravel;
    this.onChapterOpened = onChapterOpened;
    this.onQualityChange = onQualityChange;
    this.onAudioChange = onAudioChange;
    this.onDayCycleChange = onDayCycleChange;
    this.multiplayer = multiplayer;

    this.modalBackdrop = document.getElementById("modalBackdrop");
    this.modalTitle = document.getElementById("modalTitle");
    this.modalBody = document.getElementById("modalBody");
    this.toastEl = document.getElementById("toast");
    this._toastTimer = null;

    this.currentBookId = "GEN";
    this.currentChapter = 1;
    this.chatLog = [];

    document.getElementById("btnCloseModal").addEventListener("click", () => this.closeModal());
    this.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === this.modalBackdrop) this.closeModal();
    });
  }

  toast(message) {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove("hidden");
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.toastEl.classList.add("hidden"), 2900);
  }

  openModal(title, html) {
    this.modalTitle.textContent = title;
    this.modalBody.innerHTML = html;
    this.modalBackdrop.classList.remove("hidden");
  }

  closeModal() {
    this.modalBackdrop.classList.add("hidden");
  }

  isModalOpen() {
    return !this.modalBackdrop.classList.contains("hidden");
  }

  pushChatMessage(msg) {
    this.chatLog.push(msg);
    if (this.chatLog.length > 60) this.chatLog.shift();
    const box = document.getElementById("mpChatBox");
    if (box) {
      box.innerHTML = this._renderChatHtml();
      box.scrollTop = box.scrollHeight;
    }
  }

  _renderChatHtml() {
    if (!this.chatLog.length) {
      return `<div class="hud-meta">Belum ada pesan di ruang ini.</div>`;
    }
    return this.chatLog
      .map((m) => `<div class="chat-msg"><b>${esc(m.sender)}:</b> ${esc(m.text)}</div>`)
      .join("");
  }

  updateHud(locationId, mpStatus) {
    const loc = getLocationById(locationId);
    const d = saveManager.data;
    document.getElementById("hudLocation").textContent = loc.name;
    document.getElementById("hudLevel").textContent = `Level ${d.level} • ${d.xp} XP`;

    const connEl = document.getElementById("hudConn");
    if (mpStatus.status === "connected") {
      connEl.innerHTML = `<span class="status-dot connected"></span>Ruang ${esc(mpStatus.roomCode)} (${mpStatus.peerCount + 1}/2)`;
    } else if (mpStatus.status === "connecting") {
      connEl.innerHTML = `<span class="status-dot connecting"></span>Menghubungkan...`;
    } else if (mpStatus.status === "error") {
      connEl.innerHTML = `<span class="status-dot error"></span>Gagal Koneksi`;
    } else {
      connEl.innerHTML = `<span class="status-dot"></span>Offline`;
    }

    const mission = getMissionByLocation(locationId) || BIBLICAL_MISSIONS.find((m) => !d.completedMissions.includes(m.id));
    const qt = document.getElementById("questTrackerBody");
    if (mission) {
      const done = d.completedObjectives[mission.id] || [];
      const pct = `${done.length}/${mission.objectives.length}`;
      const isComplete = d.completedMissions.includes(mission.id);
      qt.textContent = isComplete
        ? `✓ ${mission.title} (Selesai)`
        : `${mission.title} (${pct})`;
    }
  }

  // === DIALOG NPC & INSPEKSI ARTEFAK ===
  openNpcDialogue(char, onCompleteTalk) {
    const lines = char.dialogue.map((l) => `<p style="margin-bottom:8px;">“${esc(l)}”</p>`).join("");
    const refs = char.refs.map((r) => `<span class="badge badge-info">${esc(r)}</span>`).join("");
    this.openModal(
      `${char.name} — ${char.role}`,
      `
        <div class="card-item">
          <div style="margin-bottom:6px;"><span class="badge badge-missing">Ringkasan Narasi / Edukatif</span></div>
          ${lines}
          <p class="hud-meta" style="margin-top:8px;">Catatan latar: ${esc(char.bio)}</p>
          <div style="margin-top:8px;">${refs}</div>
        </div>
        <button id="btnNpcOpenBible" class="btn btn-primary" style="width:100%;">Buka Rujukan di Pustaka Alkitab</button>
      `
    );
    document.getElementById("btnNpcOpenBible").addEventListener("click", () => {
      const loc = getLocationById(saveManager.data.currentLocation);
      const firstRef = loc.scriptureRefs[0] || "Kejadian 1";
      this.openBibleLibraryByRef(firstRef);
    });
    if (onCompleteTalk) onCompleteTalk(char.id);
  }

  openArtifactModal(payload, onCompleteInspect) {
    const refs = (payload.scriptureRefs || [])
      .map((r) => `<button class="btn btn-sm" data-ref="${esc(r)}">${esc(r)}</button>`)
      .join(" ");
    this.openModal(
      payload.title,
      `
        <div class="card-item">
          <span class="badge badge-info">Penjelasan Sejarah</span>
          <p style="margin-top:6px;">${esc(payload.historicalNote)}</p>
        </div>
        <div class="card-item">
          <span class="badge badge-missing">Ringkasan Lokasi</span>
          <p style="margin-top:6px;">${esc(payload.description)}</p>
        </div>
        <p class="hud-meta" style="margin-bottom:6px;">Rujukan terkait:</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">${refs}</div>
      `
    );
    this.modalBody.querySelectorAll("[data-ref]").forEach((btn) => {
      btn.addEventListener("click", () => this.openBibleLibraryByRef(btn.dataset.ref));
    });
    if (onCompleteInspect) onCompleteInspect();
  }

  // === PUSTAKA ALKITAB (66 Kitab, 1.189 Pasal, TB2 Impor, Pencarian, Bookmark) ===
  openBibleLibraryByRef(refText) {
    const found = bibleProvider.search(refText).refMatch;
    if (found) {
      this.currentBookId = found.bookId;
      this.currentChapter = found.chapter;
    }
    this.openBibleLibrary("reader");
  }

  openBibleLibrary(tab = "reader") {
    const meta = bibleProvider.getSourceMeta();
    const readPct = saveManager.getGlobalBibleProgressPercent().toFixed(2);
    const tabsHtml = `
      <div class="tabs">
        <button class="btn btn-sm ${tab === "reader" ? "btn-primary" : ""}" data-btab="reader">Baca (${TOTAL_BOOKS} Kitab)</button>
        <button class="btn btn-sm ${tab === "search" ? "btn-primary" : ""}" data-btab="search">Pencarian</button>
        <button class="btn btn-sm ${tab === "bookmarks" ? "btn-primary" : ""}" data-btab="bookmarks">Bookmark (${saveManager.data.bookmarks.length})</button>
        <button class="btn btn-sm ${tab === "progress" ? "btn-primary" : ""}" data-btab="progress">Progres</button>
        <button class="btn btn-sm ${tab === "import" ? "btn-primary" : ""}" data-btab="import">Impor TB2</button>
      </div>
      <div class="hud-meta" style="margin-bottom:10px;">
        Progres Baca: ${saveManager.data.readChapters.length}/${TOTAL_CHAPTERS} pasal (${readPct}%) ·
        Teks tersimpan: ${meta.importedChapterCount} pasal (${meta.importedVerseCount} ayat)
      </div>
    `;

    let content = "";
    if (tab === "reader") {
      const chData = bibleProvider.getChapter(this.currentBookId, this.currentChapter);
      const bookOptions = BIBLE_CANON.map(
        (b) => `<option value="${b.id}" ${b.id === this.currentBookId ? "selected" : ""}>${b.order}. ${esc(b.name)} (${b.chapters})</option>`
      ).join("");
      const chOptions = Array.from({ length: chData.book.chapters }, (_, i) => i + 1)
        .map((n) => `<option value="${n}" ${n === this.currentChapter ? "selected" : ""}>Pasal ${n}</option>`)
        .join("");

      const isBm = saveManager.isBookmarked(chData.book.id, chData.chapter);
      const crossHtml = chData.crossRefs.length
        ? chData.crossRefs.map((r) => `<button class="btn btn-sm" data-jump="${r.bookId}:${r.chapter}">${esc(r.label)}</button>`).join(" ")
        : `<span class="hud-meta">Tidak ada rujukan silang cepat untuk pasal ini.</span>`;

      const versesHtml =
        chData.status === "verified_scripture"
          ? chData.verses
              .map((v) => `<div class="verse-row"><span class="verse-num">${v.verse}</span>${esc(v.text)}</div>`)
              .join("")
          : `
            <div class="card-item" style="border-color:rgba(230,191,108,0.5);">
              <span class="badge badge-missing">${esc(chData.statusLabel)}</span>
              <p style="margin-top:8px;">${esc(chData.historicalNote)}</p>
              <p class="hud-meta" style="margin-top:6px;">${esc(chData.theologicalNote)}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <button id="btnFetchFreeApiCh" class="btn btn-sm btn-primary">Muat Teks Indonesia Gratis (AYT)</button>
                ${firebaseService.status === "ready" && firebaseService.user ? `<button id="btnFetchFirestoreCh" class="btn btn-sm">Ambil TB2 dari Firestore</button>` : ""}
              </div>
              <p id="freeApiStatus" class="hud-meta" style="margin-top:6px;"></p>
            </div>
          `;

      content = `
        <div class="grid-2" style="margin-bottom:10px;">
          <select id="selBibleBook" class="select">${bookOptions}</select>
          <select id="selBibleChapter" class="select">${chOptions}</select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button id="btnPrevCh" class="btn btn-sm">← Prev</button>
          <button id="btnNextCh" class="btn btn-sm">Next →</button>
          <button id="btnMarkRead" class="btn btn-sm btn-primary">Tandai Selesai Dibaca</button>
          <button id="btnToggleBm" class="btn btn-sm">${isBm ? "★ Hapus Bookmark" : "☆ Bookmark"}</button>
        </div>
        <div class="card-item">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:4px;">
            <strong>${esc(chData.book.name)} ${chData.chapter}</strong>
            <span class="badge ${chData.status === "verified_scripture" ? "badge-verified" : "badge-missing"}">${esc(chData.statusLabel)}</span>
          </div>
          ${versesHtml}
        </div>
        <div class="card-item">
          <span class="badge badge-info">Ringkasan Narasi</span>
          <p style="margin-top:5px;">${esc(chData.narrativeSummary)}</p>
          <p class="hud-meta" style="margin-top:8px;">Rujukan Silang:</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">${crossHtml}</div>
        </div>
      `;
    } else if (tab === "search") {
      content = `
        <div class="field">
          <label>Cari referensi (mis. "Yohanes 3:16", "Kej 1") atau kata kunci (pada teks terimpor)</label>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <input id="inpBibleSearch" class="input" style="margin-top:0;" placeholder="Ketik pencarian..." />
            <button id="btnRunSearch" class="btn btn-primary btn-sm">Cari</button>
          </div>
        </div>
        <div id="searchResults"></div>
      `;
    } else if (tab === "bookmarks") {
      const bmList = saveManager.data.bookmarks.length
        ? saveManager.data.bookmarks
            .map((b) => `<button class="btn btn-sm" style="margin:3px;" data-jump="${b.key}">★ ${esc(b.label)}</button>`)
            .join("")
        : `<p class="hud-meta">Belum ada bookmark tersimpan.</p>`;
      const histList = saveManager.data.readingHistory.length
        ? saveManager.data.readingHistory
            .slice(0, 14)
            .map((h) => `<button class="btn btn-sm" style="margin:3px;" data-jump="${h.key}">${esc(h.label)}</button>`)
            .join("")
        : `<p class="hud-meta">Belum ada riwayat baca.</p>`;
      content = `
        <div class="card-item"><strong>Bookmark</strong><div style="margin-top:6px;">${bmList}</div></div>
        <div class="card-item"><strong>Riwayat Baca Terakhir</strong><div style="margin-top:6px;">${histList}</div></div>
      `;
    } else if (tab === "progress") {
      const readSet = new Set(saveManager.data.readChapters);
      const rows = BIBLE_CANON.map((b) => {
        let count = 0;
        for (let c = 1; c <= b.chapters; c++) {
          if (readSet.has(`${b.id}:${c}`)) count++;
        }
        const pct = Math.round((count / b.chapters) * 100);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);gap:8px;">
            <button class="btn btn-sm" data-jump="${b.id}:1" style="min-width:130px;text-align:left;">${b.order}. ${esc(b.name)}</button>
            <div style="flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:99px;overflow:hidden;">
              <div style="width:${pct}%;height:100%;background:var(--accent-green);"></div>
            </div>
            <span class="hud-meta" style="min-width:74px;text-align:right;">${count}/${b.chapters} (${pct}%)</span>
          </div>
        `;
      }).join("");
      content = `
        <div class="card-item">
          <strong>Progres Baca Seluruh 66 Kitab (${saveManager.data.readChapters.length}/${TOTAL_CHAPTERS} pasal · ${readPct}%)</strong>
          <div style="margin-top:8px;">${rows}</div>
        </div>
      `;
    } else if (tab === "import") {
      content = `
        <div class="card-item">
          <span class="badge badge-info">Sistem Impor TB2 Terverifikasi</span>
          <p style="margin-top:6px;">
            Aplikasi ini mendukung impor berkas JSON Alkitab Terjemahan Baru 2 (TB2) resmi/berlisensi milik Anda secara lokal.
            Format yang didukung: <code>{ translation, source, books: [{ id: "GEN", chapters: { "1": [{ verse: 1, text: "..." }] } }] }</code>
            atau array baris <code>[{ bookId, chapter, verse, text }]</code>.
          </p>
        </div>
        <div class="field">
          <label>Pilih Berkas JSON Alkitab</label>
          <input id="inpBibleFile" type="file" accept=".json,application/json" class="input" />
        </div>
        <div id="importStatus" class="hud-meta"></div>
      `;
    }

    this.openModal("Pustaka Alkitab (66 Kitab)", tabsHtml + content);

    // Event bindings
    this.modalBody.querySelectorAll("[data-btab]").forEach((btn) => {
      btn.addEventListener("click", () => this.openBibleLibrary(btn.dataset.btab));
    });
    this.modalBody.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [bId, ch] = btn.dataset.jump.split(":");
        this.currentBookId = bId;
        this.currentChapter = Number(ch);
        this.openBibleLibrary("reader");
      });
    });

    if (tab === "reader") {
      const bookSel = document.getElementById("selBibleBook");
      const chSel = document.getElementById("selBibleChapter");
      bookSel.addEventListener("change", () => {
        this.currentBookId = bookSel.value;
        this.currentChapter = 1;
        this.openBibleLibrary("reader");
      });
      chSel.addEventListener("change", () => {
        this.currentChapter = Number(chSel.value);
        this.openBibleLibrary("reader");
      });
      document.getElementById("btnPrevCh").addEventListener("click", () => {
        if (this.currentChapter > 1) {
          this.currentChapter--;
        } else {
          const idx = BIBLE_CANON.findIndex((b) => b.id === this.currentBookId);
          if (idx > 0) {
            this.currentBookId = BIBLE_CANON[idx - 1].id;
            this.currentChapter = BIBLE_CANON[idx - 1].chapters;
          }
        }
        this.openBibleLibrary("reader");
      });
      document.getElementById("btnNextCh").addEventListener("click", () => {
        const book = getBookById(this.currentBookId);
        if (this.currentChapter < book.chapters) {
          this.currentChapter++;
        } else {
          const idx = BIBLE_CANON.findIndex((b) => b.id === this.currentBookId);
          if (idx < BIBLE_CANON.length - 1) {
            this.currentBookId = BIBLE_CANON[idx + 1].id;
            this.currentChapter = 1;
          }
        }
        this.openBibleLibrary("reader");
      });
      document.getElementById("btnMarkRead").addEventListener("click", () => {
        const book = getBookById(this.currentBookId);
        const label = `${book.name} ${this.currentChapter}`;
        saveManager.markChapterRead(book.id, this.currentChapter, label);
        if (this.onChapterOpened) this.onChapterOpened(`${book.id}:${this.currentChapter}`);
        this.toast(`Ditandai selesai dibaca: ${label} (+15 XP)`);
        this.openBibleLibrary("reader");
      });
      const btnFree = document.getElementById("btnFetchFreeApiCh");
      const freeStatus = document.getElementById("freeApiStatus");
      if (btnFree) {
        const loadAyt = async (silentAuto = false) => {
          btnFree.disabled = true;
          btnFree.textContent = "Memuat ayat AYT...";
          if (freeStatus) freeStatus.textContent = "Mengambil teks Indonesia terbuka (AYT) dari bible.helloao.org...";
          try {
            const loaded = await bibleProvider.fetchChapterFromFreeApi(this.currentBookId, this.currentChapter, "ind_ayt");
            if (loaded && this.isModalOpen()) {
              if (!silentAuto) this.toast("Teks Alkitab (AYT) berhasil dimuat.");
              this.openBibleLibrary("reader");
            }
          } catch (err) {
            if (freeStatus) freeStatus.textContent = `Gagal memuat AYT: ${err.message}. Ketuk tombol untuk mencoba lagi.`;
            btnFree.disabled = false;
            btnFree.textContent = "Muat Teks Indonesia Gratis (AYT)";
          }
        };
        btnFree.addEventListener("click", () => loadAyt(false));
        if (!this._triedAutoKeys) this._triedAutoKeys = new Set();
        const chKey = `${this.currentBookId}:${this.currentChapter}`;
        if (!this._triedAutoKeys.has(chKey)) {
          this._triedAutoKeys.add(chKey);
          loadAyt(true);
        }
      }
      const btnFs = document.getElementById("btnFetchFirestoreCh");
      if (btnFs) {
        btnFs.addEventListener("click", async () => {
          btnFs.disabled = true;
          btnFs.textContent = "Memuat...";
          try {
            const loaded = await bibleProvider.fetchChapterFromFirestore(firebaseService, this.currentBookId, this.currentChapter);
            if (loaded) {
              this.toast("Pasal berhasil diambil dari Cloud Firestore.");
              this.openBibleLibrary("reader");
            } else {
              this.toast("Pasal ini belum tersedia di Cloud Firestore.");
              btnFs.disabled = false;
              btnFs.textContent = "Ambil dari Cloud Firestore";
            }
          } catch (err) {
            this.toast(`Gagal memuat Firestore: ${err.message}`);
            btnFs.disabled = false;
            btnFs.textContent = "Ambil dari Cloud Firestore";
          }
        });
      }
      document.getElementById("btnToggleBm").addEventListener("click", () => {
        const book = getBookById(this.currentBookId);
        const added = saveManager.toggleBookmark(book.id, this.currentChapter, `${book.name} ${this.currentChapter}`);
        this.toast(added ? "Bookmark ditambahkan." : "Bookmark dihapus.");
        this.openBibleLibrary("reader");
      });
    } else if (tab === "search") {
      const run = () => {
        const q = document.getElementById("inpBibleSearch").value;
        const res = bibleProvider.search(q);
        const out = document.getElementById("searchResults");
        let html = "";
        if (res.refMatch) {
          html += `<div class="card-item"><strong>Rujukan Ditemukan:</strong> <button class="btn btn-sm btn-primary" data-sjump="${res.refMatch.bookId}:${res.refMatch.chapter}">Buka ${esc(res.refMatch.label)}</button></div>`;
        }
        if (res.bookMatches.length) {
          html += `<div class="card-item"><strong>Kitab Cocok:</strong><div style="margin-top:6px;">${res.bookMatches.map((b) => `<button class="btn btn-sm" style="margin:2px;" data-sjump="${b.id}:1">${esc(b.name)}</button>`).join("")}</div></div>`;
        }
        if (res.verseMatches.length) {
          html += `<div class="card-item"><strong>Ayat Terimpor (${res.verseMatches.length}):</strong>${res.verseMatches.map((v) => `<div class="verse-row"><button class="btn btn-sm" data-sjump="${v.bookId}:${v.chapter}">${esc(v.bookName)} ${v.chapter}:${v.verse}</button> ${esc(v.text)}</div>`).join("")}</div>`;
        } else if (q.trim()) {
          html += `<p class="hud-meta">Tidak ada teks ayat terimpor yang cocok. Impor berkas TB2 untuk pencarian ayat penuh.</p>`;
        }
        out.innerHTML = html;
        out.querySelectorAll("[data-sjump]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const [bId, ch] = btn.dataset.sjump.split(":");
            this.currentBookId = bId;
            this.currentChapter = Number(ch);
            this.openBibleLibrary("reader");
          });
        });
      };
      document.getElementById("btnRunSearch").addEventListener("click", run);
      document.getElementById("inpBibleSearch").addEventListener("keydown", (e) => {
        if (e.key === "Enter") run();
      });
    } else if (tab === "progress") {
      const readSet = new Set(saveManager.data.readChapters);
      const rows = BIBLE_CANON.map((b) => {
        let count = 0;
        for (let c = 1; c <= b.chapters; c++) {
          if (readSet.has(`${b.id}:${c}`)) count++;
        }
        const pct = Math.round((count / b.chapters) * 100);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);gap:8px;">
            <button class="btn btn-sm" data-jump="${b.id}:1" style="min-width:130px;text-align:left;">${b.order}. ${esc(b.name)}</button>
            <div style="flex:1;height:8px;background:rgba(255,255,255,0.08);border-radius:99px;overflow:hidden;">
              <div style="width:${pct}%;height:100%;background:var(--accent-green);"></div>
            </div>
            <span class="hud-meta" style="min-width:74px;text-align:right;">${count}/${b.chapters} (${pct}%)</span>
          </div>
        `;
      }).join("");
      content = `
        <div class="card-item">
          <strong>Progres Baca Seluruh 66 Kitab (${saveManager.data.readChapters.length}/${TOTAL_CHAPTERS} pasal · ${readPct}%)</strong>
          <div style="margin-top:8px;">${rows}</div>
        </div>
      `;
    } else if (tab === "import") {
      document.getElementById("inpBibleFile").addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        const statusEl = document.getElementById("importStatus");
        if (!file) return;
        try {
          const text = await file.text();
          const json = JSON.parse(text);
          const result = bibleProvider.importScripturePackage(json, file.name);
          statusEl.textContent = `Berhasil mengimpor ${result.addedChapters} pasal dan ${result.addedVerses} ayat baru.`;
          this.toast("Paket Alkitab berhasil diimpor.");
        } catch (err) {
          statusEl.textContent = `Gagal impor: ${err.message}`;
        }
      });
    }
  }

  // === PETA DUNIA & PERJALANAN CEPAT ===
  openWorldMap(eraFilter = "all") {
    const matchEra = (l) => eraFilter === "all" || l.eraId === eraFilter;
    const ot = BIBLICAL_LOCATIONS.filter((l) => l.testament === "OT" && matchEra(l));
    const nt = BIBLICAL_LOCATIONS.filter((l) => l.testament === "NT" && matchEra(l));
    const eraOpts = [`<option value="all" ${eraFilter === "all" ? "selected" : ""}>Semua Era (1–13)</option>`]
      .concat(BIBLICAL_ERAS.map((er) => `<option value="${er.id}" ${eraFilter === er.id ? "selected" : ""}>Era ${er.number}: ${esc(er.title)}</option>`))
      .join("");
    const renderBtn = (l) => {
      const discovered = saveManager.data.discoveredLocations.includes(l.id);
      const isHere = saveManager.data.currentLocation === l.id;
      return `<button class="btn btn-sm ${isHere ? "btn-primary" : ""}" data-loc="${l.id}" style="text-align:left;">
        ${discovered ? "✓ " : ""}${esc(l.name)}
      </button>`;
    };
    this.openModal(
      "Peta Dunia Alkitab & Perjalanan Cepat",
      `
        <div class="field">
          <label>Filter Era Kronologis</label>
          <select id="selMapEra" class="select">${eraOpts}</select>
        </div>
        <p class="hud-meta" style="margin-bottom:10px;">
          Lokasi ditemukan: ${saveManager.data.discoveredLocations.length}/${BIBLICAL_LOCATIONS.length}. Pilih lokasi untuk berpindah.
        </p>
        ${ot.length ? `<div class="card-item"><strong>Perjanjian Lama (${ot.length} Lokasi)</strong><div class="grid-3" style="margin-top:8px;">${ot.map(renderBtn).join("")}</div></div>` : ""}
        ${nt.length ? `<div class="card-item"><strong>Perjanjian Baru (${nt.length} Lokasi)</strong><div class="grid-3" style="margin-top:8px;">${nt.map(renderBtn).join("")}</div></div>` : ""}
      `
    );
    document.getElementById("selMapEra").addEventListener("change", (e) => {
      this.openWorldMap(e.target.value);
    });
    this.modalBody.querySelectorAll("[data-loc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.loc;
        this.closeModal();
        if (this.onTravel) this.onTravel(id);
      });
    });
  }

  openStudyHub(tab = 'timeline') {
    renderStudyModal(this, tab);
  }

  // === JURNAL MISI 13 ERA & KUIS ===
  openQuests(tab = "main") {
    const d = saveManager.data;
    const tabsHtml = `
      <div class="tabs">
        <button class="btn btn-sm ${tab === "main" ? "btn-primary" : ""}" data-qtab="main">Kampanye Utama (${BIBLICAL_MISSIONS.length})</button>
        <button class="btn btn-sm ${tab === "side" ? "btn-primary" : ""}" data-qtab="side">Misi Sampingan (${SIDE_QUESTS.length})</button>
      </div>
    `;
    let bodyHtml = "";
    if (tab === "side") {
      bodyHtml = SIDE_QUESTS.map((sq) => {
        const loc = getLocationById(sq.locationId);
        const isDone = d.completedMissions.includes(sq.id);
        return `
          <div class="card-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>${esc(sq.title)}</strong>
              <span class="badge ${isDone ? "badge-verified" : "badge-info"}">${isDone ? "Selesai" : `${sq.xpReward} XP`}</span>
            </div>
            <p class="hud-meta" style="margin:4px 0;">${esc(loc.name)} · ${esc(sq.refs.join(", "))}</p>
            <p style="margin-bottom:4px;">${esc(sq.summary)}</p>
            <p class="hud-meta" style="margin-bottom:8px;">Objektif: ${esc(sq.objective)}</p>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm" data-mgo="${sq.locationId}">Ke Lokasi</button>
              <button class="btn btn-sm btn-primary" data-sqclaim="${sq.id}" ${isDone ? "disabled" : ""}>${isDone ? "Sudah Diklaim" : "Tandai Selesai"}</button>
            </div>
          </div>
        `;
      }).join("");
    } else {
      bodyHtml = BIBLICAL_MISSIONS.map((m) => {
        const era = getEraById(m.eraId);
        const loc = getLocationById(m.locationId);
        const isDone = d.completedMissions.includes(m.id);
        const objDone = d.completedObjectives[m.id] || [];
        const objs = m.objectives
          .map((o) => `<div>${objDone.includes(o.id) ? "✓" : "○"} ${esc(o.label)}</div>`)
          .join("");
        return `
          <div class="card-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>Era ${era.number}: ${esc(m.title)}</strong>
              <span class="badge ${isDone ? "badge-verified" : "badge-missing"}">${isDone ? "Selesai" : `${m.xpReward} XP`}</span>
            </div>
            <p class="hud-meta" style="margin:4px 0;">${esc(loc.name)} · ${esc(m.refs.join(", "))}</p>
            <p style="margin-bottom:6px;">${esc(m.intro)}</p>
            <div class="hud-meta" style="margin-bottom:8px;">${objs}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm" data-mgo="${m.locationId}">Ke Lokasi</button>
              <button class="btn btn-sm btn-primary" data-mquiz="${m.id}">${isDone ? "Ulangi Kuis" : "Kuis & Klaim XP"}</button>
            </div>
          </div>
        `;
      }).join("");
    }

    this.openModal("Jurnal Kampanye & Misi Sampingan", tabsHtml + bodyHtml);
    this.modalBody.querySelectorAll("[data-qtab]").forEach((btn) => {
      btn.addEventListener("click", () => this.openQuests(btn.dataset.qtab));
    });
    this.modalBody.querySelectorAll("[data-mgo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.closeModal();
        if (this.onTravel) this.onTravel(btn.dataset.mgo);
      });
    });
    this.modalBody.querySelectorAll("[data-mquiz]").forEach((btn) => {
      btn.addEventListener("click", () => this.openMissionQuiz(btn.dataset.mquiz));
    });
    this.modalBody.querySelectorAll("[data-sqclaim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sq = SIDE_QUESTS.find((q) => q.id === btn.dataset.sqclaim);
        if (sq && saveManager.completeMission(sq.id, sq.xpReward)) {
          this.toast(`Misi sampingan selesai: ${sq.title} (+${sq.xpReward} XP)`);
          this.openQuests("side");
        }
      });
    });
  }

  openMissionQuiz(missionId) {
    const m = getMissionById(missionId);
    if (!m?.quiz) return;
    const opts = m.quiz.options
      .map((o, i) => `<button class="btn" style="width:100%;text-align:left;margin-bottom:6px;" data-ans="${i}">${esc(o)}</button>`)
      .join("");
    this.openModal(
      `Kuis Pengetahuan — ${m.title}`,
      `
        <p style="margin-bottom:12px;"><strong>${esc(m.quiz.question)}</strong></p>
        <div>${opts}</div>
        <div id="quizFeedback" style="margin-top:8px;"></div>
      `
    );
    this.modalBody.querySelectorAll("[data-ans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = Number(btn.dataset.ans);
        const fb = document.getElementById("quizFeedback");
        if (picked === m.quiz.answerIndex) {
          const newlyDone = saveManager.completeMission(m.id, m.xpReward);
          fb.innerHTML = `<div class="card-item" style="border-color:var(--accent-green);">
            <span class="badge badge-verified">Benar!</span>
            <p style="margin-top:6px;">${esc(m.quiz.explanation)}</p>
            ${newlyDone ? `<p class="hud-meta" style="margin-top:4px;">+${m.xpReward} XP ditambahkan!</p>` : ""}
          </div>`;
        } else {
          fb.innerHTML = `<p style="color:var(--accent-red);">Belum tepat, coba lagi.</p>`;
        }
      });
    });
  }

  // === MULTIPEMAIN DUA PEMAIN (REAL FIREBASE RTDB) ===
  openMultiplayerModal() {
    const configured = isFirebaseConfigured();
    const mp = this.multiplayer;
    const statusLabel =
      mp.status === "connected"
        ? `Terhubung di ruang ${mp.roomCode} (${mp.remotePlayers.size + 1}/2 pemain)`
        : "Offline / Belum terhubung ke ruang";

    this.openModal(
      "Multipemain Online (2 Pemain Real-Time)",
      `
        <div class="card-item">
          <span class="badge ${configured ? "badge-verified" : "badge-missing"}">
            ${configured ? "Firebase Terkonfigurasi" : "Firebase Belum Dikonfigurasi"}
          </span>
          <p class="hud-meta" style="margin-top:6px;">
            Status saat ini: <strong>${esc(statusLabel)}</strong>.
            ${!configured ? "Untuk bermain berdua dari dua perangkat Android berbeda melalui internet, isi konfigurasi Firebase proyek Anda di menu Pengaturan." : ""}
          </p>
        </div>

        <div class="grid-2" style="margin-bottom:10px;">
          <button id="btnMpCreate" class="btn btn-primary" ${!configured ? "disabled" : ""}>Buat Ruang Baru</button>
          <button id="btnMpLeave" class="btn btn-danger" ${mp.status !== "connected" ? "disabled" : ""}>Keluar Ruang</button>
        </div>
        ${mp.status === "connected" && mp.roomCode ? `<button id="btnCopyRoomCode" class="btn btn-sm" style="width:100%;margin-bottom:10px;">Salin Kode Ruang: <strong>${esc(mp.roomCode)}</strong></button>` : ""}

        <div class="field">
          <label>Gabung Ruang (Kode Undangan 6 Karakter)</label>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <input id="inpRoomCode" class="input" style="margin-top:0;text-transform:uppercase;" maxlength="6" placeholder="Contoh: AB7K2M" />
            <button id="btnMpJoin" class="btn" ${!configured ? "disabled" : ""}>Gabung</button>
          </div>
        </div>

        <div class="card-item">
          <strong>Chat Ruang</strong>
          <div id="mpChatBox" class="chat-box" style="margin-top:6px;">${this._renderChatHtml()}</div>
          <div style="display:flex;gap:8px;">
            <input id="inpChatMsg" class="input" style="margin-top:0;" placeholder="Tulis pesan untuk rekan..." />
            <button id="btnSendChat" class="btn btn-sm btn-primary">Kirim</button>
          </div>
        </div>
      `
    );

    document.getElementById("btnMpCreate").addEventListener("click", async () => {
      try {
        const code = await this.multiplayer.createRoom(saveManager.data.displayName, saveManager.data.currentLocation);
        this.toast(`Ruang ${code} dibuat! Bagikan kode ke pemain ke-2.`);
        this.openMultiplayerModal();
      } catch (err) {
        this.toast(err.message);
      }
    });

    document.getElementById("btnMpJoin").addEventListener("click", async () => {
      try {
        const code = document.getElementById("inpRoomCode").value;
        const joined = await this.multiplayer.joinRoom(code, saveManager.data.displayName, saveManager.data.currentLocation);
        this.toast(`Berhasil bergabung ke ruang ${joined}.`);
        this.openMultiplayerModal();
      } catch (err) {
        this.toast(err.message);
      }
    });

    const copyBtn = document.getElementById("btnCopyRoomCode");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(this.multiplayer.roomCode || "");
          this.toast(`Kode ${this.multiplayer.roomCode} disalin.`);
        } catch {
          this.toast(`Salin manual kode ruang: ${this.multiplayer.roomCode}`);
        }
      });
    }
    document.getElementById("btnMpLeave").addEventListener("click", () => {
      this.multiplayer.leaveRoom();
      this.toast("Keluar dari ruang multipemain.");
      this.openMultiplayerModal();
    });

    const sendChat = async () => {
      const inp = document.getElementById("inpChatMsg");
      if (!inp.value.trim()) return;
      await this.multiplayer.sendChat(inp.value, saveManager.data.displayName);
      inp.value = "";
    };
    document.getElementById("btnSendChat").addEventListener("click", sendChat);
    document.getElementById("inpChatMsg").addEventListener("keydown", (e) => {
      if (e.key === "Enter") sendChat();
    });
  }

  // === PROFIL, INVENTARIS, PENCAPAIAN ===
  openProfile() {
    const d = saveManager.data;
    const inv = d.inventory.map((i) => `<div class="card-item"><strong>${esc(i.name)}</strong><div class="hud-meta">${esc(i.desc)}</div></div>`).join("");
    const ach = d.achievements.length
      ? d.achievements.map((a) => `<span class="badge badge-verified" style="margin:3px;">★ ${esc(a.title)}</span>`).join("")
      : `<span class="hud-meta">Belum ada pencapaian terbuka.</span>`;

    this.openModal(
      "Profil Pemain & Progres",
      `
        <div class="field">
          <label>Nama Karakter</label>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <input id="inpDisplayName" class="input" style="margin-top:0;" value="${esc(d.displayName)}" />
            <button id="btnSaveName" class="btn btn-sm btn-primary">Simpan</button>
          </div>
        </div>
        <div class="card-item grid-3">
          <div><div class="hud-meta">Level</div><strong>${d.level}</strong></div>
          <div><div class="hud-meta">XP</div><strong>${d.xp}</strong></div>
          <div><div class="hud-meta">Misi Selesai</div><strong>${d.completedMissions.length}/${BIBLICAL_MISSIONS.length}</strong></div>
          <div><div class="hud-meta">Lokasi</div><strong>${d.discoveredLocations.length}/${BIBLICAL_LOCATIONS.length}</strong></div>
          <div><div class="hud-meta">Pasal Dibaca</div><strong>${d.readChapters.length}/${TOTAL_CHAPTERS}</strong></div>
          <div><div class="hud-meta">Progres Alkitab</div><strong>${saveManager.getGlobalBibleProgressPercent().toFixed(2)}%</strong></div>
        </div>
        <div class="card-item"><strong>Pencapaian</strong><div style="margin-top:6px;">${ach}</div></div>
        <div><strong style="display:block;margin-bottom:6px;">Inventaris</strong>${inv}</div>
        <div class="card-item" style="margin-top:10px;">
          <strong>Cadangan Progres (Lokal / JSON)</strong>
          <p class="hud-meta" style="margin:4px 0 8px;">Simpan atau pulihkan progres permainan antar perangkat bahkan tanpa Firebase.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button id="btnExportSave" class="btn btn-sm btn-primary">Unduh Cadangan (.json)</button>
            <label class="btn btn-sm" style="cursor:pointer;">Pulihkan (.json)<input id="inpImportSave" type="file" accept=".json,application/json" style="display:none;" /></label>
          </div>
        </div>
      `
    );

    document.getElementById("btnExportSave").addEventListener("click", () => {
      const blob = new Blob([saveManager.exportJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cadangan-dunia-alkitab-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.toast("Berkas cadangan progres diunduh.");
    });
    document.getElementById("inpImportSave").addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        saveManager.importJson(await file.text());
        this.toast("Progres berhasil dipulihkan.");
        this.openProfile();
      } catch (err) {
        this.toast(`Gagal memulihkan: ${err.message}`);
      }
    });
    document.getElementById("btnSaveName").addEventListener("click", () => {
      const val = document.getElementById("inpDisplayName").value.trim() || "Penjelajah";
      saveManager.data.displayName = val;
      saveManager.saveLocal();
      this.toast("Nama karakter diperbarui.");
    });
  }

  // === PENGATURAN, AKUN & KONFIGURASI FIREBASE ===
  openSettings() {
    const s = saveManager.data.settings;
    const cfg = getFirebaseConfig();
    const userLabel = firebaseService.user
      ? `${firebaseService.user.email || "Anonim"} (${firebaseService.user.uid.slice(0, 8)}...)`
      : "Belum login";

    this.openModal(
      "Pengaturan, Audio, Grafis & Firebase",
      `
        <div class="card-item">
          <div class="field">
            <label>Kualitas Grafis (Adaptif untuk Android & Desktop)</label>
            <select id="selQuality" class="select">
              <option value="low" ${s.quality === "low" ? "selected" : ""}>Rendah (Hemat Baterai/GPU)</option>
              <option value="medium" ${s.quality === "medium" ? "selected" : ""}>Sedang (Direkomendasikan)</option>
              <option value="high" ${s.quality === "high" ? "selected" : ""}>Tinggi (Bayangan Lembut)</option>
            </select>
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Audio Latar</label>
              <select id="selAudio" class="select">
                <option value="1" ${s.audioEnabled ? "selected" : ""}>Aktif</option>
                <option value="0" ${!s.audioEnabled ? "selected" : ""}>Senyap</option>
              </select>
            </div>
            <div class="field">
              <label>Volume (${Math.round(s.volume * 100)}%)</label>
              <input id="rngVolume" type="range" min="0" max="1" step="0.05" value="${s.volume}" class="input" />
            </div>
          </div>
          <div class="field">
            <label>Siklus Siang-Malam Dinamis</label>
            <select id="selDayCycle" class="select">
              <option value="0" ${!s.dayCycleEnabled ? "selected" : ""}>Tetap (Sesuai Suasana Lokasi)</option>
              <option value="1" ${s.dayCycleEnabled ? "selected" : ""}>Aktif (Berjalan Otomatis)</option>
            </select>
          </div>
        </div>

        <div class="card-item">
          <strong>Akun Firebase</strong>
          <p class="hud-meta" style="margin:4px 0 8px;">Status Akun: ${esc(userLabel)} · Layanan: ${esc(firebaseService.status)}</p>
          <div class="grid-2">
            <input id="inpEmail" class="input" placeholder="Email" />
            <input id="inpPass" type="password" class="input" placeholder="Kata sandi (min 6 karakter)" />
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
            <button id="btnFbLogin" class="btn btn-sm btn-primary">Masuk</button>
            <button id="btnFbReg" class="btn btn-sm">Daftar</button>
            <button id="btnFbAnon" class="btn btn-sm">Tamu (Anonim)</button>
            <button id="btnFbLogout" class="btn btn-sm btn-danger">Keluar</button>
          </div>
        </div>

        <div class="card-item">
          <strong>Konfigurasi Web Firebase Proyek Anda</strong>
          <p class="hud-meta" style="margin:4px 0 8px;">
            Hanya gunakan Web App Config publik (bukan kunci privat/admin).
          </p>
          <div class="grid-2">
            <input id="cfgApiKey" class="input" placeholder="apiKey" value="${esc(cfg.apiKey)}" />
            <input id="cfgAuthDomain" class="input" placeholder="authDomain" value="${esc(cfg.authDomain)}" />
            <input id="cfgDbUrl" class="input" placeholder="databaseURL (RTDB)" value="${esc(cfg.databaseURL)}" />
            <input id="cfgProjectId" class="input" placeholder="projectId" value="${esc(cfg.projectId)}" />
            <input id="cfgAppId" class="input" placeholder="appId" value="${esc(cfg.appId)}" />
          </div>
          <div style="display:flex;gap:6px;margin-top:8px;">
            <button id="btnSaveFbCfg" class="btn btn-sm btn-primary">Simpan & Hubungkan</button>
            <button id="btnClearFbCfg" class="btn btn-sm btn-danger">Reset Config</button>
          </div>
        </div>
      `
    );

    document.getElementById("selQuality").addEventListener("change", (e) => {
      saveManager.data.settings.quality = e.target.value;
      saveManager.saveLocal();
      if (this.onQualityChange) this.onQualityChange(e.target.value);
    });
    document.getElementById("selAudio").addEventListener("change", (e) => {
      const enabled = e.target.value === "1";
      saveManager.data.settings.audioEnabled = enabled;
      saveManager.saveLocal();
      if (this.onAudioChange) this.onAudioChange(enabled, saveManager.data.settings.volume);
    });
    document.getElementById("selDayCycle").addEventListener("change", (e) => {
      const enabled = e.target.value === "1";
      saveManager.data.settings.dayCycleEnabled = enabled;
      saveManager.saveLocal();
      if (this.onDayCycleChange) this.onDayCycleChange(enabled);
    });
    document.getElementById("rngVolume").addEventListener("input", (e) => {
      const vol = Number(e.target.value);
      saveManager.data.settings.volume = vol;
      saveManager.saveLocal();
      if (this.onAudioChange) this.onAudioChange(saveManager.data.settings.audioEnabled, vol);
    });

    document.getElementById("btnFbLogin").addEventListener("click", async () => {
      try {
        await firebaseService.loginEmail(document.getElementById("inpEmail").value, document.getElementById("inpPass").value);
        await saveManager.pullFromCloud();
        this.toast("Berhasil masuk ke Firebase.");
        this.openSettings();
      } catch (err) {
        this.toast(err.message);
      }
    });
    document.getElementById("btnFbReg").addEventListener("click", async () => {
      try {
        await firebaseService.registerEmail(
          document.getElementById("inpEmail").value,
          document.getElementById("inpPass").value,
          saveManager.data.displayName
        );
        saveManager.scheduleCloudSync();
        this.toast("Akun berhasil dibuat.");
        this.openSettings();
      } catch (err) {
        this.toast(err.message);
      }
    });
    document.getElementById("btnFbAnon").addEventListener("click", async () => {
      try {
        await firebaseService.loginAnonymous();
        this.toast("Masuk sebagai tamu Firebase.");
        this.openSettings();
      } catch (err) {
        this.toast(err.message);
      }
    });
    document.getElementById("btnFbLogout").addEventListener("click", async () => {
      await firebaseService.logout();
      this.toast("Berhasil keluar akun.");
      this.openSettings();
    });

    document.getElementById("btnSaveFbCfg").addEventListener("click", async () => {
      const newCfg = {
        apiKey: document.getElementById("cfgApiKey").value.trim(),
        authDomain: document.getElementById("cfgAuthDomain").value.trim(),
        databaseURL: document.getElementById("cfgDbUrl").value.trim(),
        projectId: document.getElementById("cfgProjectId").value.trim(),
        appId: document.getElementById("cfgAppId").value.trim()
      };
      saveFirebaseConfigOverride(newCfg);
      const ok = await firebaseService.init();
      this.toast(ok ? "Firebase berhasil terhubung!" : `Gagal: ${firebaseService.lastError}`);
      this.openSettings();
    });
    document.getElementById("btnClearFbCfg").addEventListener("click", () => {
      clearFirebaseConfigOverride();
      this.toast("Konfigurasi Firebase dihapus. Muat ulang halaman.");
    });
  }
}
