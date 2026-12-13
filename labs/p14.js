window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p14"] = (function () {
  const state = {
    lengthM: 0.8, // Effective pendulum length l (0.20 m to 1.50 m)
    gravityMs2: 9.81, // Gravitational acceleration g (m/s^2)
    ampDeg: 8 // Small amplitude angle (< 10 deg for SHM)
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

    // T = 2 * pi * sqrt(l / g)
    const periodS = 2 * Math.PI * Math.sqrt(state.lengthM / (state.gravityMs2 || 9.81));
    const tSquared = periodS * periodS;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් දිග (l) වෙනස් කර ආවර්ත කාලය (T) හා T² අගයන් Auto-Graph වගුවට ඇතුළත් කරන්න"
        : "Drag on the canvas or use the slider to vary length l, read period T and T², and log into the graph table";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ආවර්ත කාලය (PERIOD T)" : "PERIOD (T)";
    ui.mainValEl.textContent = `${periodS.toFixed(3)} s  (T² = ${tSquared.toFixed(3)} s²)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "අවලම්බ දිග (LENGTH l)" : "PENDULUM LENGTH (l)"}</small>
        <strong>${state.lengthM.toFixed(2)} m (${(state.lengthM * 100).toFixed(0)} cm)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ආවර්ත වර්ගය (T²)" : "PERIOD SQUARED (T²)"}</small>
        <strong>${tSquared.toFixed(3)} s²</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "දෝලන කෝණය (Amplitude)" : "AMPLITUDE"}</small>
        <strong>${state.ampDeg.toFixed(0)}° (SHM)</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p14Init) {
      ui.controlsEl.dataset.p14Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ස්ථානය / g අගය" : "Location / g (m/s²)"}</span>
          <select id="p14GSel">
            <option value="9.81" selected>Colombo / Standard (g = 9.81 m/s²)</option>
            <option value="9.78">Equator Reference (g = 9.78 m/s²)</option>
            <option value="9.83">High Latitude (g = 9.83 m/s²)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "දිග l (0.20 – 1.50 m)" : "Length l (0.20 – 1.50 m)"}</span>
          <input id="p14LenSlider" type="range" min="0.2" max="1.5" step="0.05" value="${state.lengthM}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p14GSel").addEventListener("change", (e) => {
        state.gravityMs2 = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p14LenSlider").addEventListener("input", (e) => {
        state.lengthM = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const gSel = ui.controlsEl.querySelector("#p14GSel");
    const lSlider = ui.controlsEl.querySelector("#p14LenSlider");
    if (gSel) gSel.value = String(state.gravityMs2);
    if (lSlider) lSlider.value = state.lengthM;

    // Pendulum schematic on left
    const pivotX = 220;
    const pivotY = 34;
    const cordPx = clamp(65 + state.lengthM * 115, 75, 225);
    const swingRad = (state.ampDeg * Math.PI) / 180;

    // Support clamp & split cork jaws
    ctx.fillStyle = "#475569";
    ctx.fillRect(pivotX - 45, pivotY - 12, 90, 12);

    // Vertical reference dashed line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX, pivotY + cordPx + 14);
    ctx.stroke();
    ctx.restore();

    // Displaced string & bob
    const bobX = pivotX + cordPx * Math.sin(swingRad);
    const bobY = pivotY + cordPx * Math.cos(swingRad);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Formula summary card on right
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
      lang === "si" ? "සරල අවලම්බ සූත්‍රය (T = 2π√(l/g))" : "SIMPLE PENDULUM FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Length l = ${state.lengthM.toFixed(2)} m  |  Period T = ${periodS.toFixed(3)} s`, cardX + 16, cardY + 64);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`T² = ${tSquared.toFixed(3)} s²  |  (l vs T²) Gradient = 4π² / g ≈ ${(4 * Math.PI * Math.PI / state.gravityMs2).toFixed(3)}`, cardX + 16, cardY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "l ට එරෙහිව T² ප්‍රස්තාරයේ අනුක්‍රමණය m වේ නම් g = 4π² / m වේ."
        : "If m is the gradient of (T² vs l), then g = 4π² / m.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "කුඩා දෝලන කෝණ (< 10°) පමණක් භාවිතා කරන්න."
        : "Keep angular amplitude small (< 10°) for simple harmonic motion.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 150) / 240, 0, 1);
    state.lengthM = Math.round(clamp(0.2 + ratio * 1.3, 0.2, 1.5) * 20) / 20;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
