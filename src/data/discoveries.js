/**
 * Gulungan Penemuan Sejarah Tersembunyi (Collectible) per Lokasi
 * Setiap lokasi memiliki 1 gulungan tambahan yang dapat ditemukan di dunia 3D
 * untuk meningkatkan eksplorasi, inventaris, dan wawasan sejarah Alkitab.
 * Catatan: Semua isi merupakan fakta/ringkasan sejarah umum, bukan kutipan ayat.
 */

import { BIBLICAL_LOCATIONS } from "./locations.js";

export const LOCATION_DISCOVERIES = BIBLICAL_LOCATIONS.map((loc, idx) => ({
  id: `scroll_${loc.id}`,
  locationId: loc.id,
  name: `Gulungan ${loc.name}`,
  eraId: loc.eraId,
  xpReward: 30,
  category: loc.testament === "OT" ? "Arsip Perjanjian Lama" : "Arsip Perjanjian Baru",
  note: loc.historicalNote,
  offset: {
    x: Math.cos((idx + 1) * 1.7) * 10.5,
    z: Math.sin((idx + 1) * 1.7) * 9.5 + 2.0
  }
}));

export function getDiscoveryByLocation(locationId) {
  return LOCATION_DISCOVERIES.find((d) => d.locationId === locationId) || null;
}
