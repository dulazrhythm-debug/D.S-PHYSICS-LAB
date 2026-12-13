window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p12"] = (function () {
  const state = {
    springK: 40.0, // Spring constant k (N/m)
    loadN: 2.0 // Applied load F (N)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    // F = k * e  =>  extension e (m) = F / k
    const extM = state.loadN / (state.springK || 1);
    const extCm = extM * 100;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ sliders වෙනස් කර බර (F) යොදා දිගුව (e) මැන Auto-Graph වගුවට ඇතුළත් කරන්න"
        : "Drag on the canvas or use sliders to vary load F, measure extension e, and log into the graph table";
    ui.mainTitleEl.textContent =
      lang === "si" ? "දිගුව (EXTENSION e)" : "EXTENSION (e)";
    ui.mainValEl.textContent = `${extCm.toFixed(2)} cm  (${extM.toFixed(4)} m)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "යෙදූ බර (LOAD F)" : "APPLIED LOAD (F)"}</small>
        <strong>${state.loadN.toFixed(2)} N</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ස්ප්‍රින්ග නියතය (k)" : "SPRING CONSTANT (k)"}</small>
        <strong>${state.springK.toFixed(1)} N/m</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රත්‍යාස්ථ විභව ශක්තිය" : "ELASTIC PE (½ke²)"}</small>
        <strong>${(0.5 * state.springK * extM * extM).toFixed(3)} J</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p12Init) {
      ui.controlsEl.dataset.p12Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ස්ප්‍රින්ගය (Spring k)" : "Spring Constant (k)"}</span>
          <select id="p12KSel">
            <option value="25">Soft Spring (k = 25.0 N/m)</option>
            <option value="40" selected>Medium Spring (k = 40.0 N/m)</option>
            <option value="65">Stiff Spring (k = 65.0 N/m)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "බර F (0.5 – 6.0 N)" : "Load F (0.5 – 6.0 N)"}</span>
          <input id="p12LoadSlider" type="range" min="0.5" max="6.0" step="0.1" value="${state.loadN}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p12KSel").addEventListener("change", (e) => {
        state.springK = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p12LoadSlider").addEventListener("input", (e) => {
        state.loadN = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const kSel = ui.controlsEl.querySelector("#p12KSel");
    const lSlider = ui.controlsEl.querySelector("#p12LoadSlider");
    if (kSel) kSel.value = String(state.springK);
    if (lSlider) lSlider.value = state.loadN;

    // Retort stand, coiled spring & scale ruler on left
    const topX = 210;
    const topY = 36;
    const unstretchedLen = 56;
    const stretchPx = clamp(extCm * 7.5, 4, 130);
    const bottomCoilY = topY + unstretchedLen + stretchPx;

    // Clamp & support bar
    ctx.fillStyle = "#475569";
    ctx.fillRect(topX - 45, topY - 10, 90, 10);

    // Draw zig-zag spring coils
    const coils = 9;
    const spanH = bottomCoilY - topY;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    for (let i = 1; i < coils; i++) {
      const cy = topY + (spanH * i) / coils;
      const cx = topX + (i % 2 === 0 ? -16 : 16);
      ctx.lineTo(cx, cy);
    }
    ctx.lineTo(topX, bottomCoilY);
    ctx.stroke();

    // Pointer & slotted mass hanger
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topX, bottomCoilY);
    ctx.lineTo(topX + 42, bottomCoilY);
    ctx.stroke();

    const massH = clamp(16 + state.loadN * 5, 18, 46);
    ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
    ctx.strokeStyle = "#34d399";
    ctx.fillRect(topX - 18, bottomCoilY + 6, 36, massH);
    ctx.strokeRect(topX - 18, bottomCoilY + 6, 36, massH);

    // Vertical reference scale beside spring
    const scaleX = topX + 62;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(scaleX, topY, 26, 210);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "9px monospace";
    ctx.textAlign = "left";
    for (let cm = 0; cm <= 24; cm += 4) {
      const sy = topY + cm * 7.5;
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(scaleX, sy);
      ctx.lineTo(scaleX + 7, sy);
      ctx.stroke();
      ctx.fillText(String(cm), scaleX + 9, sy + 3);
    }

    // Hooke's law summary card on right
    const cardX = 430;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 425, 184);
    ctx.strokeRect(cardX, cardY, 425, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "හුක්ගේ නියමය (F = k · e)" : "HOOKE'S LAW (F = k · e)",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Load F = ${state.loadN.toFixed(2)} N  |  Spring k = ${state.springK.toFixed(1)} N/m`, cardX + 16, cardY + 64);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`Extension e = ${extCm.toFixed(2)} cm (${extM.toFixed(4)} m)`, cardX + 16, cardY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ප්‍රත්‍යාස්ථ සීමාව තුළ F ට එරෙහිව e රේඛීය ප්‍රස්තාරයකින් k සොයන්න."
        : "Within the elastic limit, plot F vs e to determine k from gradient.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "අනුක්‍රමණය (Slope of F vs e) = k (N/m)."
        : "Gradient of (F vs e) equals spring constant k (N/m).",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 160) / 260, 0, 1);
    state.loadN = Math.round(clamp(0.5 + ratio * 5.5, 0.5, 6.0) * 10) / 10;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
