/**
 * Panel Pembelajaran Alkitab Interaktif:
 * - Garis Waktu 13 Era (Kejadian–Wahyu)
 * - Ensiklopedia 32 Tokoh Alkitab (dengan pencarian & filter era)
 * - Catatan Refleksi Pribadi (tersimpan lokal & ikut tersinkron ke Firestore)
 */

import { bibleProvider } from "../data/bibleProvider.js";
import { BIBLICAL_CHARACTERS } from "../data/characters.js";
import { BIBLICAL_ERAS, getEraById } from "../data/eras.js";
import { getLocationById } from "../data/locations.js";
import { saveManager } from "../engine/saveManager.js";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderStudyModal(ui, tab = "timeline", filterQuery = "") {
  const tabsHtml = `
    <div class="tabs">
      <button class="btn btn-sm ${tab === "timeline" ? "btn-primary" : ""}" data-stab="timeline">Garis Waktu (13 Era)</button>
      <button class="btn btn-sm ${tab === "characters" ? "btn-primary" : ""}" data-stab="characters">Tokoh (${BIBLICAL_CHARACTERS.length})</button>
      <button class="btn btn-sm ${tab === "notes" ? "btn-primary" : ""}" data-stab="notes">Catatan Refleksi</button>
      <button class="btn btn-sm ${tab === "memorize" ? "btn-primary" : ""}" data-stab="memorize">Hafalan</button>
    </div>
  `;

  let bodyHtml = "";
  if (tab === "timeline") {
    bodyHtml = BIBLICAL_ERAS.map((era) => {
      const locs = era.primaryLocations
        .map((id) => {
          const l = getLocationById(id);
          return `<button class="btn btn-sm" style="margin:2px;" data-sgo="${l.id}">${esc(l.name)}</button>`;
        })
        .join("");
      return `
        <div class="card-item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong>Era ${era.number}: ${esc(era.title)}</strong>
            <span class="badge badge-info">${esc(era.range)}</span>
          </div>
          <div class="hud-meta" style="margin:3px 0 5px;">${esc(era.periodLabel)}</div>
          <p style="margin-bottom:6px;">${esc(era.summary)}</p>
          <div>${locs}</div>
        </div>
      `;
    }).join("");
  } else if (tab === "characters") {
    const q = String(filterQuery || "").trim().toLowerCase();
    const list = BIBLICAL_CHARACTERS.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q)
    );
    const items = list
      .map((c) => {
        const era = getEraById(c.eraId);
        return `
          <div class="card-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>${esc(c.name)} — ${esc(c.role)}</strong>
              <span class="badge badge-missing">${era ? `Era ${era.number}` : ""}</span>
            </div>
            <p style="margin:5px 0;">${esc(c.bio)}</p>
            <div class="hud-meta">Rujukan: ${esc(c.refs.join(", "))}</div>
          </div>
        `;
      })
      .join("");

    bodyHtml = `
      <div class="field">
        <label>Cari Tokoh Alkitab</label>
        <input id="inpCharSearch" class="input" placeholder="Mis. Musa, Daud, Maria, Paulus..." value="${esc(filterQuery)}" />
      </div>
      ${items || `<p class="hud-meta">Tidak ada tokoh cocok dengan pencarian.</p>`}
    `;
  } else if (tab === "notes") {
    if (!Array.isArray(saveManager.data.reflectionNotes)) {
      saveManager.data.reflectionNotes = [];
    }
    const notesList = saveManager.data.reflectionNotes.length
      ? saveManager.data.reflectionNotes
          .map(
            (n, i) => `
            <div class="card-item">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${esc(n.ref)}</strong>
                <button class="btn btn-sm btn-danger" data-delnote="${i}">Hapus</button>
              </div>
              <p style="margin-top:5px;">${esc(n.text)}</p>
              <div class="hud-meta" style="margin-top:4px;">${new Date(n.createdAt).toLocaleString("id-ID")}</div>
            </div>
          `
          )
          .join("")
      : `<p class="hud-meta">Belum ada catatan refleksi tersimpan.</p>`;

    bodyHtml = `
      <div class="card-item">
        <div class="field">
          <label>Referensi (opsional, mis. Kejadian 1 atau Mazmur 23)</label>
          <input id="inpNoteRef" class="input" placeholder="Contoh: Mazmur 23" />
        </div>
        <div class="field">
          <label>Catatan Refleksi / Pertanyaan Pribadi</label>
          <textarea id="inpNoteText" class="textarea" rows="3" placeholder="Tuliskan perenungan atau hal yang dipelajari..."></textarea>
        </div>
        <button id="btnSaveNote" class="btn btn-primary btn-sm">Simpan Catatan</button>
      </div>
      ${notesList}
    `;
  } else if (tab === "memorize") {
    const importedKeys = Array.from(bibleProvider.importedChapters.keys());
    if (!importedKeys.length) {
      bodyHtml = `
        <div class="card-item" style="border-color:rgba(230,191,108,0.5);">
          <span class="badge badge-missing">Teks TB2 Belum Diimpor</span>
          <p style="margin-top:8px;">
            Latihan hafalan ayat menggunakan teks Alkitab terverifikasi yang telah Anda impor.
            Silakan impor berkas JSON TB2 resmi/berlisensi melalui <strong>Pustaka Alkitab → Impor TB2</strong>.
          </p>
          <button id="btnGoImportFromMem" class="btn btn-primary btn-sm" style="margin-top:8px;">Buka Impor TB2</button>
        </div>
      `;
    } else {
      const pickKey = importedKeys[Math.floor(Math.random() * importedKeys.length)];
      const [bId, chStr] = pickKey.split(":");
      const chData = bibleProvider.getChapter(bId, Number(chStr));
      const vObj = chData.verses[Math.floor(Math.random() * chData.verses.length)];
      const words = vObj.text.split(/\s+/);
      const masked = words.map((w, idx) => (idx % 3 === 1 && w.length > 2 ? "_____" : w)).join(" ");
      bodyHtml = `
        <div class="card-item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong>${esc(chData.book.name)} ${chData.chapter}:${vObj.verse}</strong>
            <span class="badge badge-verified">Teks Impor</span>
          </div>
          <p style="margin-top:8px;line-height:1.6;">${esc(masked)}</p>
          <p id="memReveal" class="hidden" style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);color:#9ef0c0;">
            ${esc(vObj.text)}
          </p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
            <button id="btnMemReveal" class="btn btn-sm">Tampilkan Ayat Penuh</button>
            <button id="btnMemDone" class="btn btn-sm btn-primary">Sudah Hafal (+10 XP)</button>
            <button id="btnMemNext" class="btn btn-sm">Ayat Acak Lain</button>
          </div>
        </div>
      `;
    }
  }

  ui.openModal("Pusat Belajar Alkitab", tabsHtml + bodyHtml);

  ui.modalBody.querySelectorAll("[data-stab]").forEach((btn) => {
    btn.addEventListener("click", () => renderStudyModal(ui, btn.dataset.stab));
  });
  ui.modalBody.querySelectorAll("[data-sgo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.closeModal();
      if (ui.onTravel) ui.onTravel(btn.dataset.sgo);
    });
  });

  if (tab === "characters") {
    const inp = document.getElementById("inpCharSearch");
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") renderStudyModal(ui, "characters", inp.value);
    });
  } else if (tab === "notes") {
    document.getElementById("btnSaveNote").addEventListener("click", () => {
      const ref = document.getElementById("inpNoteRef").value.trim() || "Catatan Umum";
      const text = document.getElementById("inpNoteText").value.trim();
      if (!text) {
        ui.toast("Isi catatan refleksi terlebih dahulu.");
        return;
      }
      if (!Array.isArray(saveManager.data.reflectionNotes)) {
        saveManager.data.reflectionNotes = [];
      }
      saveManager.data.reflectionNotes.unshift({ ref, text, createdAt: Date.now() });
      saveManager.saveLocal();
      ui.toast("Catatan refleksi disimpan.");
      renderStudyModal(ui, "notes");
    });
    ui.modalBody.querySelectorAll("[data-delnote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.delnote);
        saveManager.data.reflectionNotes.splice(idx, 1);
        saveManager.saveLocal();
        renderStudyModal(ui, "notes");
      });
    });
  } else if (tab === "memorize") {
    const goImp = document.getElementById("btnGoImportFromMem");
    if (goImp) {
      goImp.addEventListener("click", () => ui.openBibleLibrary("import"));
    }
    const revBtn = document.getElementById("btnMemReveal");
    if (revBtn) {
      revBtn.addEventListener("click", () => {
        document.getElementById("memReveal")?.classList.remove("hidden");
      });
    }
    const doneBtn = document.getElementById("btnMemDone");
    if (doneBtn) {
      doneBtn.addEventListener("click", () => {
        saveManager.addXp(10);
        ui.toast("Hebat! +10 XP latihan hafalan.");
        renderStudyModal(ui, "memorize");
      });
    }
    const nextBtn = document.getElementById("btnMemNext");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => renderStudyModal(ui, "memorize"));
    }
  }
}
