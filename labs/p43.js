window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p43"] = (function () {
  const state = {
    freqHz: 159.2, // Driving AC frequency f (Hz), 20 to 500 Hz
    resistanceOhm: 25.0, // Series resistance R (Ohms)
    inductanceMh: 100.0, // Inductance L (millihenries) -> 0.100 H
    capacitanceUf: 10.0, // Capacitance C (microfarads) -> 10e-6 F
    sourceVoltageV: 10.0 // RMS source voltage V_rms (V)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function resonantFreqHz(lMh, cUf) {
    const lH = Math.max(1e-6, lMh * 1e-3);
    const cF = Math.max(1e-12, cUf * 1e-6);
    return 1 / (2 * Math.PI * Math.sqrt(lH * cF));
  }

  function impedanceOhm(fHz, rOhm, lMh, cUf) {
    const f = Math.max(1, fHz);
    const omega = 2 * Math.PI * f;
    const xl = omega * (lMh * 1e-3);
    const xc = 1 / (omega * (cUf * 1e-6));
    const z = Math.sqrt(rOhm * rOhm + Math.pow(xl - xc, 2));
    return { z, xl, xc };
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const fHz = clamp(state.freqHz, 20, 500);
    const rOhm = state.resistanceOhm;
    const lMh = state.inductanceMh;
    const cUf = state.capacitanceUf;
    const vRms = state.sourceVoltageV;

    const f0Hz = resonantFreqHz(lMh, cUf);
    const { z, xl, xc } = impedanceOhm(fHz, rOhm, lMh, cUf);
    const iRmsMa = (vRms / z) * 1000;
    const iMaxMa = (vRms / rOhm) * 1000;
    const isResonant = Math.abs(fHz - f0Hz) < 6.0;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර සංඛ්‍යාතය (f) හා ප්‍රතිරෝධය (R) අනුව සම්බාධනය (Z), ධාරාව (I) සහ අනුනාද සංඛ්‍යාතය (f₀) බලන්න"
        : "Drag on the canvas or use controls to vary frequency f and resistance R to inspect impedance Z, current I, and resonance f₀";
    ui.mainTitleEl.textContent =
      lang === "si" ? "පරිපථ ධාරාව (AC CURRENT I_rms)" : "CIRCUIT CURRENT (I_rms)";
    ui.mainValEl.textContent = `${iRmsMa.toFixed(1)} mA  (Z = ${z.toFixed(1)} Ω)${isResonant ? " [RESONANCE]" : ""}`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "සංඛ්‍යාතය (FREQ f)" : "FREQUENCY (f)"}</small>
        <strong>${fHz.toFixed(1)} Hz</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "අනුනාදය (RESONANT f₀)" : "RESONANT (f₀)"}</small>
        <strong style="color:#34d399">${f0Hz.toFixed(1)} Hz</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රේරක / ධාරිත්‍රක X_L, X_C" : "REACTANCES (X_L, X_C)"}</small>
        <strong>${xl.toFixed(0)} Ω / ${xc.toFixed(0)} Ω</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p43Init) {
      ui.controlsEl.dataset.p43Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ප්‍රතිරෝධය R (Ω)" : "Resistance R (Ω)"}</span>
          <select id="p43RSel">
            <option value="15">R = 15 Ω (Sharp Peak)</option>
            <option value="25" selected>R = 25 Ω</option>
            <option value="50">R = 50 Ω (Broad Peak)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "සංඛ්‍යාතය f (20 – 500 Hz)" : "Frequency f (20 – 500 Hz)"}</span>
          <input id="p43FSlider" type="range" min="20" max="500" step="1" value="${state.freqHz}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p43RSel").addEventListener("change", (e) => {
        state.resistanceOhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p43FSlider").addEventListener("input", (e) => {
        state.freqHz = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const rSel = ui.controlsEl.querySelector("#p43RSel");
    const fSlider = ui.controlsEl.querySelector("#p43FSlider");
    if (rSel) rSel.value = String(rOhm);
    if (fSlider) fSlider.value = fHz;

    // Resonance current vs frequency plot on left (20 to 500 Hz)
    const plotX = 85;
    const plotY = 44;
    const plotW = 345;
    const plotH = 195;

    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(plotX, plotY, plotW, plotH);
    ctx.strokeRect(plotX, plotY, plotW, plotH);

    const innerW = plotW - 48;
    const innerH = plotH - 36;
    const originX = plotX + 34;
    const originY = plotY + 12 + innerH;

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(originX, plotY + 12);
    ctx.lineTo(originX, originY);
    ctx.lineTo(plotX + plotW - 14, originY);
    ctx.stroke();

    const maxScaleMa = Math.max(100, (vRms / 15) * 1000);
    const fToX = (freqVal) => originX + ((clamp(freqVal, 20, 500) - 20) / 480) * innerW;
    const iToY = (currMa) => originY - clamp(currMa / maxScaleMa, 0, 1) * innerH;

    // Resonance curve I_rms vs f
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 80; step++) {
      const ff = 20 + (step / 80) * 480;
      const zStep = impedanceOhm(ff, rOhm, lMh, cUf).z;
      const iStepMa = (vRms / zStep) * 1000;
      const px = fToX(ff);
      const py = iToY(iStepMa);
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active operating point marker
    const ptX = fToX(fHz);
    const ptY = iToY(iRmsMa);
    ctx.fillStyle = isResonant ? "#34d399" : "#fbbf24";
    ctx.beginPath();
    ctx.arc(ptX, ptY, 5, 0, Math.PI * 2);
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
      lang === "si" ? "ශ්‍රේණි LCR අනුනාදය" : "SERIES LCR RESONANCE",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("f₀ = 1 / [2π·√(L·C)]   |   Z = √[R² + (X_L - X_C)²]", cardX + 16, cardY + 62);
    ctx.fillText(`f = ${fHz.toFixed(1)} Hz  |  f₀ = ${f0Hz.toFixed(1)} Hz  |  Z = ${z.toFixed(1)} Ω`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Current I_rms = ${iRmsMa.toFixed(1)} mA  (Peak I₀ @ f₀ = ${iMaxMa.toFixed(1)} mA)`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "අනුනාදයේදී X_L = X_C වන බැවින් Z අවම (Z = R) වී ධාරාව උපරිම වේ."
        : "At resonance (X_L = X_C), impedance reaches minimum Z = R and current peaks.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.freqHz = Math.round(clamp(20 + ratio * 480, 20, 500));
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
