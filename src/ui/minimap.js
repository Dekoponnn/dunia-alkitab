/**
 * Minimap Radar Ringan (Canvas 2D)
 * Menampilkan posisi pemain lokal, rekan multipemain ke-2 (bila di lokasi sama),
 * NPC (emas), portal (biru), prasasti (putih), dan pelat batu kooperatif (hijau/abu).
 */

export class Minimap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    this.worldRange = 36;
  }

  render({ playerPos, playerRotY, worldBuilder, remotePlayers, localLocation }) {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = (w * 0.44) / this.worldRange;

    ctx.clearRect(0, 0, w, h);

    // Latar lingkaran radar
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(12, 17, 27, 0.78)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(230, 191, 108, 0.5)";
    ctx.stroke();
    ctx.clip();

    const toScreen = (wx, wz) => ({
      x: cx + wx * scale,
      y: cy - wz * scale
    });

    // Pelat batu kooperatif
    for (const pad of worldBuilder.coopPads || []) {
      const p = toScreen(pad.position.x, pad.position.z);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = pad.active ? "#4ec785" : "#808896";
      ctx.fill();
    }

    // Interactables (portal, artefak, NPC)
    for (const item of worldBuilder.interactables || []) {
      const p = toScreen(item.position.x, item.position.z);
      if (item.type === "portal") {
        ctx.fillStyle = "#52b6f0";
        ctx.fillRect(p.x - 3.5, p.y - 3.5, 7, 7);
      } else if (item.type === "inspect") {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 5);
        ctx.lineTo(p.x + 5, p.y);
        ctx.lineTo(p.x, p.y + 5);
        ctx.lineTo(p.x - 5, p.y);
        ctx.closePath();
        ctx.fillStyle = "#fff4d1";
        ctx.fill();
      } else if (item.type === "talk") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "#e6bf6c";
        ctx.fill();
      }
    }

    // Pemain ke-2 (multipemain online nyata)
    if (remotePlayers) {
      for (const entry of remotePlayers.values()) {
        if (entry.data?.location !== localLocation) continue;
        const p = toScreen(entry.data.x || 0, entry.data.z || 0);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ff85a2";
        ctx.fill();
      }
    }

    // Pemain lokal (panah arah)
    const lp = toScreen(playerPos.x, playerPos.z);
    ctx.save();
    ctx.translate(lp.x, lp.y);
    ctx.rotate(playerRotY);
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fillStyle = "#7cf0b0";
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
