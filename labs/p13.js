window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p13"] = (function () {
  const state = {
    youngsModulusGPa: 200, // Steel wire ~ 200 GPa, Copper ~ 110 GPa, Brass ~ 90 GPa
    wireLenM: 2.0, // Original wire length L (m)
    wireDiamMm: 0.6, // Wire diameter d (mm)
    loadMassKg: 4.0 // Added mass M (kg)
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

    const g = 9.81;
    const forceN = state.loadMassKg * g;
    const radiusM = (state.wireDiamMm * 1e-3) / 2;
    const areaM2 = Math.PI * radiusM * radiusM;
    const ePa = state.youngsModulusGPa * 1e9;

    // e = (F * L) / (A * Y)
    const extM = (forceN * state.wireLenM) / ((areaM2 || 1e-12) * (ePa || 1));
    const extMm = extM * 1e3;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ sliders වෙනස් කර ස්කන්ධය (M) යොදා දිගුව (e in mm) මැන Auto-Graph වගුවට ඇතුළත් කරන්න"
        : "Drag on the canvas or use sliders to vary load mass M, read extension e (mm), and log into the graph table";
    ui.mainTitleEl.textContent =
      lang === "si" ? "දිගුව (EXTENSION e)" : "EXTENSION (e)";
    ui.mainValEl.textContent = `${extMm.toFixed(2)} mm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "යෙදූ ස්කන්ධය (MASS M)" : "LOAD MASS (M)"}</small>
        <strong>${state.loadMassKg.toFixed(1)} kg (${forceN.toFixed(1)} N)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "හරස්කඩ වර්ගඵලය (A)" : "CROSS-SECTION (A)"}</small>
        <strong>${(areaM2 * 1e6).toFixed(3)} mm²</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "යං මාපාංකය (Y)" : "YOUNG'S MODULUS (Y)"}</small>
        <strong>${state.youngsModulusGPa} GPa</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p13Init) {
      ui.controlsEl.dataset.p13Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "කම්බි ද්‍රව්‍යය (Wire Material)" : "Wire Material"}</span>
          <select id="p13MatSel">
            <option value="200" selected>Steel Wire (Y ≈ 200 GPa)</option>
            <option value="110">Copper Wire (Y ≈ 110 GPa)</option>
            <option value="90">Brass Wire (Y ≈ 90 GPa)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "විෂ්කම්භය d (mm)" : "Diameter d (mm)"}</span>
          <select id="p13DiamSel">
            <option value="0.5">0.50 mm</option>
            <option value="0.6" selected>0.60 mm</option>
            <option value="0.8">0.80 mm</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "ස්කන්ධය M (1.0 – 12.0 kg)" : "Load Mass M (1.0 – 12.0 kg)"}</span>
          <input id="p13MassSlider" type="range" min="1" max="12" step="0.5" value="${state.loadMassKg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p13MatSel").addEventListener("change", (e) => {
        state.youngsModulusGPa = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p13DiamSel").addEventListener("change", (e) => {
        state.wireDiamMm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p13MassSlider").addEventListener("input", (e) => {
        state.loadMassKg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const matSel = ui.controlsEl.querySelector("#p13MatSel");
    const diamSel = ui.controlsEl.querySelector("#p13DiamSel");
    const mSlider = ui.controlsEl.querySelector("#p13MassSlider");
    if (matSel) matSel.value = String(state.youngsModulusGPa);
    if (diamSel) diamSel.value = String(state.wireDiamMm);
    if (mSlider) mSlider.value = state.loadMassKg;

    // Overhead support, reference wire & test wire with vernier scale on left
    const topY = 34;
    const baseWireH = 148;
    const visualExtPx = clamp(extMm * 4.5, 1, 42);
    const testWireBottomY = topY + baseWireH + visualExtPx;

    // Ceiling beam
    ctx.fillStyle = "#475569";
    ctx.fillRect(100, topY - 10, 260, 10);

    // Reference wire (left)
    const refX = 165;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(refX, topY);
    ctx.lineTo(refX, topY + baseWireH);
    ctx.stroke();

    // Test wire under tension (right)
    const testX = 250;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(testX, topY);
    ctx.lineTo(testX, testWireBottomY);
    ctx.stroke();

    // Slotted mass hanger at bottom of test wire
    const hangerH = clamp(16 + state.loadMassKg * 2.2, 18, 44);
    ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.fillRect(testX - 20, testWireBottomY, 40, hangerH);
    ctx.strokeRect(testX - 20, testWireBottomY, 40, hangerH);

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
      lang === "si" ? "යං මාපාංක සූත්‍රය (Y = (F·L) / (A·e))" : "YOUNG'S MODULUS FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Length L = ${state.wireLenM.toFixed(2)} m  |  Diam d = ${state.wireDiamMm.toFixed(2)} mm`, cardX + 16, cardY + 64);
    ctx.fillText(`Mass M = ${state.loadMassKg.toFixed(1)} kg  |  Force F = ${forceN.toFixed(2)} N`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Extension e = ${extMm.toFixed(2)} mm  (${extM.toExponential(3)} m)`, cardX + 16, cardY + 126);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "M ට එරෙහිව e ප්‍රස්තාරයේ අනුක්‍රමණයෙන් Y = (g·L)/(A·slope) සොයන්න."
        : "Use gradient of (M vs e) to compute Y = (g · L) / (A · gradient).",
      cardX + 16,
      cardY + 160
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 140) / 240, 0, 1);
    state.loadMassKg = Math.round(clamp(1.0 + ratio * 11.0, 1.0, 12.0) * 2) / 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
