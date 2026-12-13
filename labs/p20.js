window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p20"] = (function () {
  const state = {
    tempC: 60, // Water bath temperature T (°C), range 20°C to 100°C
    barometricMmHg: 760 // Atmospheric pressure H (mmHg)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // Antoine-like saturation vapour pressure approximation for water in mmHg
  function vapourPressureMmHg(tempC) {
    const p = 10 ** (8.07131 - 1730.63 / (233.426 + tempC));
    return clamp(p, 0, 760);
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const vpMmHg = vapourPressureMmHg(state.tempC);
    const mercuryDiffMmHg = Math.max(0, state.barometricMmHg - vpMmHg);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් ජල ස්නානයේ උෂ්ණත්වය (°C) වෙනස් කර සංතෘප්ත වාෂ්ප පීඩනය (mmHg) බලන්න"
        : "Drag on the canvas or use the slider to vary bath temperature (°C) and inspect saturated vapour pressure (mmHg)";
    ui.mainTitleEl.textContent =
      lang === "si" ? "වාෂ්ප පීඩනය (VAPOUR PRESSURE)" : "SATURATED VAPOUR PRESSURE";
    ui.mainValEl.textContent = `${vpMmHg.toFixed(1)} mmHg`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "උෂ්ණත්වය (TEMP T)" : "TEMPERATURE (T)"}</small>
        <strong>${state.tempC.toFixed(0)} °C (${(state.tempC + 273.15).toFixed(1)} K)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "රසදිය කඳේ උස (H - p)" : "MERCURY HEIGHT (H - p)"}</small>
        <strong>${mercuryDiffMmHg.toFixed(1)} mmHg</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "වායුගෝලීය පීඩනය (H)" : "BAROMETRIC (H)"}</small>
        <strong>${state.barometricMmHg.toFixed(0)} mmHg</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p20Init) {
      ui.controlsEl.dataset.p20Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "වායුගෝලීය පීඩනය H" : "Barometric H (mmHg)"}</span>
          <select id="p20BarSel">
            <option value="760" selected>760 mmHg (Standard)</option>
            <option value="752">752 mmHg</option>
            <option value="765">765 mmHg</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "උෂ්ණත්වය T (20°C – 100°C)" : "Temperature T (20°C – 100°C)"}</span>
          <input id="p20TempSlider" type="range" min="20" max="100" step="1" value="${state.tempC}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p20BarSel").addEventListener("change", (e) => {
        state.barometricMmHg = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p20TempSlider").addEventListener("input", (e) => {
        state.tempC = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const bSel = ui.controlsEl.querySelector("#p20BarSel");
    const tSlider = ui.controlsEl.querySelector("#p20TempSlider");
    if (bSel) bSel.value = String(state.barometricMmHg);
    if (tSlider) tSlider.value = state.tempC;

    // P vs T curve plot on left
    const plotX = 85;
    const plotY = 44;
    const plotW = 345;
    const plotH = 195;

    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(plotX, plotY, plotW, plotH);
    ctx.strokeRect(plotX, plotY, plotW, plotH);

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(plotX + 42, plotY + 14);
    ctx.lineTo(plotX + 42, plotY + plotH - 26);
    ctx.lineTo(plotX + plotW - 14, plotY + plotH - 26);
    ctx.stroke();

    const innerW = plotW - 60;
    const innerH = plotH - 44;
    const tToX = (temp) => plotX + 42 + ((temp - 20) / 80) * innerW;
    const pToY = (pVal) => plotY + 14 + innerH - (pVal / 760) * innerH;

    // Saturation vapour pressure curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 40; step++) {
      const tVal = 20 + (step / 40) * 80;
      const px = tToX(tVal);
      const py = pToY(vapourPressureMmHg(tVal));
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active marker
    const activeX = tToX(state.tempC);
    const activeY = pToY(vpMmHg);
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(activeX, activeY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Summary card on right
    const cardX = 455;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 400, 184);
    ctx.strokeRect(cardX, cardY, 400, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "සංතෘප්ත වාෂ්ප පීඩනය (SVP)" : "SATURATED VAPOUR PRESSURE",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Temp T = ${state.tempC.toFixed(0)} °C   |   Barometer H = ${state.barometricMmHg.toFixed(0)} mmHg`, cardX + 16, cardY + 62);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`Vapour Pressure p = ${vpMmHg.toFixed(1)} mmHg`, cardX + 16, cardY + 94);
    ctx.fillStyle = "#f1f5f9";
    ctx.fillText(`Mercury Column (H - p) = ${mercuryDiffMmHg.toFixed(1)} mmHg`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "100°C හිදී ජල වාෂ්ප පීඩනය වායුගෝලීය පීඩනයට සමාන වේ."
        : "At 100°C, water vapour pressure reaches atmospheric pressure.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotX = 127;
    const ratio = clamp((x - plotX) / 285, 0, 1);
    state.tempC = Math.round(20 + ratio * 80);
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
