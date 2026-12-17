window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p39"] = (function () {
  const state = {
    lux: 250, // Illuminance E (lux), 10 to 1000 lux
    darkKOhm: 120.0, // Reference resistance at 10 lux (kOhm)
    gamma: 0.72 // Power-law sensitivity exponent: R = R_ref * (E_ref / E)^gamma
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function ldrResistanceKOhm(luxVal, darkK, gamma) {
    const e = clamp(luxVal, 10, 1000);
    return darkK * Math.pow(10 / e, gamma);
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const luxVal = clamp(state.lux, 10, 1000);
    const rKOhm = ldrResistanceKOhm(luxVal, state.darkKOhm, state.gamma);
    const invLux = 1 / luxVal;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර ආලෝක ප්‍රදීප්තිය (Lux) හා γ අනුව LDR ප්‍රතිරෝධය (R) බලන්න"
        : "Drag on the canvas or use controls to vary illuminance (lux) and sensitivity exponent γ to inspect LDR resistance R";
    ui.mainTitleEl.textContent =
      lang === "si" ? "LDR ප්‍රතිරෝධය (RESISTANCE R)" : "LDR RESISTANCE (R)";
    ui.mainValEl.textContent =
      rKOhm >= 1
        ? `${rKOhm.toFixed(1)} kΩ  (@ ${luxVal.toFixed(0)} lx)`
        : `${(rKOhm * 1000).toFixed(0)} Ω  (@ ${luxVal.toFixed(0)} lx)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ආලෝක ප්‍රදීප්තිය (LUX E)" : "ILLUMINANCE (E)"}</small>
        <strong>${luxVal.toFixed(0)} lx</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රතිරෝධය (kΩ)" : "RESISTANCE (kΩ)"}</small>
        <strong style="color:#34d399">${rKOhm.toFixed(2)} kΩ</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "1 / E (lx⁻¹)" : "INVERSE LUX (1/E)"}</small>
        <strong>${(invLux * 1000).toFixed(2)} ×10⁻³ lx⁻¹</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p39Init) {
      ui.controlsEl.dataset.p39Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සංවේදීතා දර්ශකය (γ)" : "Exponent (γ)"}</span>
          <select id="p39GammaSel">
            <option value="0.55">γ = 0.55</option>
            <option value="0.72" selected>γ = 0.72</option>
            <option value="0.90">γ = 0.90</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "ප්‍රදීප්තිය E (10 – 1000 lx)" : "Illuminance E (10 – 1000 lx)"}</span>
          <input id="p39LuxSlider" type="range" min="10" max="1000" step="10" value="${state.lux}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p39GammaSel").addEventListener("change", (e) => {
        state.gamma = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p39LuxSlider").addEventListener("input", (e) => {
        state.lux = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const gSel = ui.controlsEl.querySelector("#p39GammaSel");
    const lSlider = ui.controlsEl.querySelector("#p39LuxSlider");
    if (gSel) gSel.value = String(state.gamma);
    if (lSlider) lSlider.value = luxVal;

    // R vs Illuminance curve plot on left (10 to 1000 lux)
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

    const maxRk = state.darkKOhm;
    const eToX = (val) => originX + ((clamp(val, 10, 1000) - 10) / 990) * innerW;
    const rToY = (rk) => originY - clamp(rk / Math.max(1, maxRk), 0, 1) * innerH;

    // R vs Lux curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 60; step++) {
      const ee = 10 + (step / 60) * 990;
      const rk = ldrResistanceKOhm(ee, state.darkKOhm, state.gamma);
      const px = eToX(ee);
      const py = rToY(rk);
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active operating point marker
    const ptX = eToX(luxVal);
    const ptY = rToY(rKOhm);
    ctx.fillStyle = "#34d399";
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
      lang === "si" ? "LDR ප්‍රදීප්ති–ප්‍රතිරෝධ සම්බන්ධය" : "LDR ILLUMINANCE RELATION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("R = R₁₀ · (10 / E)^γ", cardX + 16, cardY + 62);
    ctx.fillText(`Illuminance E = ${luxVal.toFixed(0)} lx   |   γ = ${state.gamma.toFixed(2)}`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Resistance R = ${rKOhm.toFixed(2)} kΩ`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ආලෝක ප්‍රදීප්තිය වැඩි වන විට LDR ප්‍රතිරෝධය වේගයෙන් අඩු වේ."
        : "Higher illuminance liberates more charge carriers, dropping LDR resistance.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.lux = Math.round(clamp(10 + ratio * 990, 10, 1000) / 10) * 10;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
