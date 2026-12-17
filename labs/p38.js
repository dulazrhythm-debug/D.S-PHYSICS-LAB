window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p38"] = (function () {
  const state = {
    tempC: 45, // Bath temperature T (Celsius), 20 to 100 C
    refTempC: 25, // Reference temperature T0 (Celsius)
    refROhm: 2000, // Thermistor resistance R0 at T0 (Ohms)
    betaK: 3400 // Material constant beta (Kelvin) for NTC thermistor: R(T) = R0 * exp(beta * (1/T_K - 1/T0_K))
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function thermistorResistanceOhm(tC, t0C, r0Ohm, beta) {
    const tK = tC + 273.15;
    const t0K = t0C + 273.15;
    return r0Ohm * Math.exp(beta * (1 / tK - 1 / t0K));
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const tC = clamp(state.tempC, 20, 100);
    const rOhm = thermistorResistanceOhm(tC, state.refTempC, state.refROhm, state.betaK);
    const rKOhm = rOhm / 1000;
    const invTK = 1 / (tC + 273.15);
    const lnR = Math.log(rOhm);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර උෂ්ණත්වය (°C) සහ β අගය අනුව තාප ප්‍රතිරෝධක ප්‍රතිරෝධය (R) බලන්න"
        : "Drag on the canvas or use controls to vary temperature (°C) and beta to inspect NTC thermistor resistance R";
    ui.mainTitleEl.textContent =
      lang === "si" ? "තාප ප්‍රතිරෝධය (THERMISTOR R)" : "THERMISTOR RESISTANCE (R)";
    ui.mainValEl.textContent = `${rKOhm.toFixed(2)} kΩ  (${Math.round(rOhm)} Ω)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "උෂ්ණත්වය (TEMP T)" : "TEMPERATURE (T)"}</small>
        <strong>${tC.toFixed(0)} °C (${(tC + 273.15).toFixed(1)} K)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "1 / T (K⁻¹)" : "INVERSE TEMP (1/T)"}</small>
        <strong>${(invTK * 1000).toFixed(3)} ×10⁻³ K⁻¹</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ln(R) අගය" : "LOG RESISTANCE ln(R)"}</small>
        <strong style="color:#34d399">${lnR.toFixed(2)}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p38Init) {
      ui.controlsEl.dataset.p38Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ද්‍රව්‍ය නියතය (β)" : "Material Constant (β)"}</span>
          <select id="p38BetaSel">
            <option value="2800">β = 2800 K</option>
            <option value="3400" selected>β = 3400 K</option>
            <option value="4000">β = 4000 K</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "උෂ්ණත්වය T (20 – 100 °C)" : "Temperature T (20 – 100 °C)"}</span>
          <input id="p38TSlider" type="range" min="20" max="100" step="1" value="${state.tempC}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p38BetaSel").addEventListener("change", (e) => {
        state.betaK = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p38TSlider").addEventListener("input", (e) => {
        state.tempC = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const bSel = ui.controlsEl.querySelector("#p38BetaSel");
    const tSlider = ui.controlsEl.querySelector("#p38TSlider");
    if (bSel) bSel.value = String(state.betaK);
    if (tSlider) tSlider.value = tC;

    // R vs Temperature curve plot on left (20 C to 100 C)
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

    const rMaxKOhm = thermistorResistanceOhm(20, state.refTempC, state.refROhm, state.betaK) / 1000;
    const tToX = (temp) => originX + ((clamp(temp, 20, 100) - 20) / 80) * innerW;
    const rToY = (rK) => originY - clamp(rK / Math.max(1, rMaxKOhm), 0, 1) * innerH;

    // NTC exponential curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 60; step++) {
      const tt = 20 + (step / 60) * 80;
      const rk = thermistorResistanceOhm(tt, state.refTempC, state.refROhm, state.betaK) / 1000;
      const px = tToX(tt);
      const py = rToY(rk);
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active operating point marker
    const ptX = tToX(tC);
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
      lang === "si" ? "NTC තාප ප්‍රතිරෝධක සමීකරණය" : "NTC THERMISTOR RELATION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("R(T) = R₀ · exp[ β · (1/T - 1/T₀) ]", cardX + 16, cardY + 62);
    ctx.fillText(`T = ${tC.toFixed(0)} °C   |   β = ${state.betaK.toFixed(0)} K`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Resistance R = ${rKOhm.toFixed(2)} kΩ  (ln R = ${lnR.toFixed(2)})`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "NTC තාප ප්‍රතිරෝධකයක උෂ්ණත්වය වැඩි වන විට ප්‍රතිරෝධය අඩු වේ."
        : "For an NTC thermistor, resistance decreases non-linearly as temperature rises.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.tempC = Math.round(clamp(20 + ratio * 80, 20, 100));
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
