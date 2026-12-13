window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p01"] = (function () {
  const state = {
    mode: "external", // external | internal | depth
    readingCm: 2.34,
    sampleValue: 2.34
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

    const msr = Math.floor(state.readingCm * 10) / 10;
    const vsd = Math.round((state.readingCm - msr) * 100);

    ui.hintEl.textContent =
      lang === "si"
        ? "වර්නියර් පරිමාණය Canvas එක මත drag කර හෝ slider එකෙන් චලනය කරන්න"
        : "Drag the vernier scale directly on the canvas or use the slider";
    ui.mainTitleEl.textContent = lang === "si" ? "මුළු පාඨාංකය (TOTAL READING)" : "TOTAL READING";
    ui.mainValEl.textContent = `${state.readingCm.toFixed(2)} cm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රධාන පරිමාණය (MSR)" : "MAIN SCALE (MSR)"}</small>
        <strong>${msr.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සමපාත වර්නියර් (VSD)" : "VERNIER COINCIDENCE (VSD)"}</small>
        <strong>${vsd} × 0.01 = ${(vsd * 0.01).toFixed(2)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p01Init) {
      ui.controlsEl.dataset.p01Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "මිනුම් ක්‍රමය (Mode)" : "Measurement Mode"}</span>
          <select id="p01ModeSel">
            <option value="external">External Jaws (බාහිර විෂ්කම්භය)</option>
            <option value="internal">Internal Jaws (අභ්‍යන්තර විෂ්කම්භය)</option>
            <option value="depth">Depth Rod (ගැඹුර)</option>
          </select>
        </label>
        <label style="flex:1;min-width:200px;">
          <span>${lang === "si" ? "සියුම් සීරුමාරුව (Fine Adjust)" : "Fine Position"}</span>
          <input id="p01Slider" type="range" min="0" max="6" step="0.01" value="${state.readingCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p01ModeSel").addEventListener("change", (e) => {
        state.mode = e.target.value;
        state.sampleValue =
          state.mode === "external" ? 2.34 : state.mode === "internal" ? 1.86 : 3.15;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p01Slider").addEventListener("input", (e) => {
        state.readingCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const slider = ui.controlsEl.querySelector("#p01Slider");
    if (slider) slider.value = state.readingCm;

    // Main Scale Beam
    const startX = 110;
    const beamY = 125;
    const pxPerCm = 110;

    ctx.fillStyle = "#334155";
    ctx.fillRect(startX - 20, beamY, 720, 44);
    ctx.strokeStyle = "#64748b";
    ctx.strokeRect(startX - 20, beamY, 720, 44);

    // Fixed External Jaw
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(startX - 20, beamY + 44);
    ctx.lineTo(startX, beamY + 44);
    ctx.lineTo(startX, beamY + 135);
    ctx.lineTo(startX - 20, beamY + 115);
    ctx.closePath();
    ctx.fill();

    // Fixed Internal Jaw
    ctx.beginPath();
    ctx.moveTo(startX - 15, beamY);
    ctx.lineTo(startX, beamY);
    ctx.lineTo(startX, beamY - 48);
    ctx.lineTo(startX - 15, beamY - 35);
    ctx.closePath();
    ctx.fill();

    // Main Scale Ticks (0 to 6 cm)
    ctx.strokeStyle = "#f8fafc";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "12px monospace";
    ctx.textAlign = "center";
    for (let mm = 0; mm <= 60; mm++) {
      const tx = startX + (mm / 10) * pxPerCm;
      const tickH = mm % 10 === 0 ? 18 : mm % 5 === 0 ? 13 : 8;
      ctx.beginPath();
      ctx.moveTo(tx, beamY + 44);
      ctx.lineTo(tx, beamY + 44 - tickH);
      ctx.stroke();
      if (mm % 10 === 0) {
        ctx.fillText(String(mm / 10), tx, beamY + 20);
      }
    }

    // Specimen Indicator
    const samplePx = state.sampleValue * pxPerCm;
    if (state.mode === "external") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.strokeStyle = "#38bdf8";
      ctx.fillRect(startX, beamY + 60, samplePx, 55);
      ctx.strokeRect(startX, beamY + 60, samplePx, 55);
    } else if (state.mode === "internal") {
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.strokeRect(startX - 12, beamY - 46, samplePx + 24, 34);
      ctx.lineWidth = 1;
    } else {
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.strokeRect(startX + 700, beamY + 4, samplePx, 36);
      ctx.lineWidth = 1;
    }

    // Sliding Vernier Carriage
    const slideOffset = state.readingCm * pxPerCm;
    const vx = startX + slideOffset;

    // Depth rod
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(startX + 700, beamY + 18, slideOffset, 8);

    // Vernier scale box
    ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.fillRect(vx, beamY + 44, 115, 42);
    ctx.strokeRect(vx, beamY + 44, 115, 42);

    // Movable External Jaw
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(vx, beamY + 44);
    ctx.lineTo(vx + 22, beamY + 44);
    ctx.lineTo(vx + 22, beamY + 115);
    ctx.lineTo(vx, beamY + 135);
    ctx.closePath();
    ctx.fill();

    // Movable Internal Jaw
    ctx.beginPath();
    ctx.moveTo(vx, beamY);
    ctx.lineTo(vx + 15, beamY);
    ctx.lineTo(vx + 15, beamY - 35);
    ctx.lineTo(vx, beamY - 48);
    ctx.closePath();
    ctx.fill();

    // Vernier Ticks (10 divisions = 9 mm)
    ctx.strokeStyle = "#38bdf8";
    ctx.fillStyle = "#38bdf8";
    ctx.font = "10px monospace";
    for (let v = 0; v <= 10; v++) {
      const vtx = vx + v * (0.09 * pxPerCm);
      ctx.beginPath();
      ctx.moveTo(vtx, beamY + 44);
      ctx.lineTo(vtx, beamY + 58);
      ctx.stroke();
      if (v === 0 || v === 5 || v === 10) {
        ctx.fillText(String(v), vtx, beamY + 72);
      }
    }
  }

  function onDragX(x, lang, ui) {
    const startX = 110;
    const pxPerCm = 110;
    const rawCm = (x - startX) / pxPerCm;
    state.readingCm = Math.round(clamp(rawCm, 0, 6) * 100) / 100;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
