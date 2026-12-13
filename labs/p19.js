window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p19"] = (function () {
  const state = {
    timeMin: 6.0, // Elapsed cooling time t (0 to 20 min)
    initialTempC: 85.0, // Initial hot liquid temp T_0 (°C)
    ambientTempC: 28.0, // Room / surrounding temp T_a (°C)
    coolingConstK: 0.085 // Cooling rate constant k (min^-1)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function tempAtTime(tMin) {
    return (
      state.ambientTempC +
      (state.initialTempC - state.ambientTempC) * Math.exp(-state.coolingConstK * tMin)
    );
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const tempC = tempAtTime(state.timeMin);
    const excessTempC = tempC - state.ambientTempC;
    // dT/dt = -k * (T - T_a)
    const coolingRateCPerMin = state.coolingConstK * excessTempC;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් කාලය (t) වෙනස් කර උෂ්ණත්වය (T) හා සිසිලන ශීඝ්‍රතාව (dT/dt) බලන්න"
        : "Drag on the canvas or use the slider to vary time t and inspect temperature T and cooling rate dT/dt";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ද්‍රව උෂ්ණත්වය (TEMPERATURE T)" : "LIQUID TEMPERATURE (T)";
    ui.mainValEl.textContent = `${tempC.toFixed(1)} °C  (t = ${state.timeMin.toFixed(1)} min)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "අතිරික්ත උෂ්ණත්වය (T - T_a)" : "EXCESS TEMP (T - T_a)"}</small>
        <strong>${excessTempC.toFixed(1)} °C</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සිසිලන ශීඝ්‍රතාව (-dT/dt)" : "COOLING RATE (-dT/dt)"}</small>
        <strong>${coolingRateCPerMin.toFixed(2)} °C/min</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "පරිසර උෂ්ණත්වය (T_a)" : "AMBIENT TEMP (T_a)"}</small>
        <strong>${state.ambientTempC.toFixed(0)} °C</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p19Init) {
      ui.controlsEl.dataset.p19Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "භාජන වර්ගය (Vessel)" : "Vessel Type"}</span>
          <select id="p19VesSel">
            <option value="0.085" selected>Uninsulated Metal Cup (k = 0.085/min)</option>
            <option value="0.055">Covered / Slow Cooling (k = 0.055/min)</option>
            <option value="0.120">Fan / Fast Cooling (k = 0.120/min)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "කාලය t (0.0 – 20.0 min)" : "Time t (0.0 – 20.0 min)"}</span>
          <input id="p19TimeSlider" type="range" min="0" max="20" step="0.5" value="${state.timeMin}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p19VesSel").addEventListener("change", (e) => {
        state.coolingConstK = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p19TimeSlider").addEventListener("input", (e) => {
        state.timeMin = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const vSel = ui.controlsEl.querySelector("#p19VesSel");
    const tSlider = ui.controlsEl.querySelector("#p19TimeSlider");
    if (vSel) vSel.value = String(state.coolingConstK);
    if (tSlider) tSlider.value = state.timeMin;

    // Cooling curve plot (T vs t) on left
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
    ctx.moveTo(plotX + 36, plotY + 14);
    ctx.lineTo(plotX + 36, plotY + plotH - 26);
    ctx.lineTo(plotX + plotW - 14, plotY + plotH - 26);
    ctx.stroke();

    const innerW = plotW - 54;
    const innerH = plotH - 44;
    const tToX = (t) => plotX + 36 + (t / 20) * innerW;
    const tempToY = (temp) =>
      plotY + 14 + innerH - ((temp - 20) / 75) * innerH;

    // Exponential cooling curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 40; step++) {
      const tVal = (step / 40) * 20;
      const px = tToX(tVal);
      const py = tempToY(tempAtTime(tVal));
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active marker at state.timeMin
    const activeX = tToX(state.timeMin);
    const activeY = tempToY(tempC);
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(activeX, activeY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Newton's law summary card on right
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
      lang === "si" ? "නිව්ටන්ගේ සිසිලන නියමය" : "NEWTON'S LAW OF COOLING",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("-dT / dt ∝ (T - T_a)", cardX + 16, cardY + 62);
    ctx.fillText(`t = ${state.timeMin.toFixed(1)} min  |  T = ${tempC.toFixed(1)} °C  |  T_a = ${state.ambientTempC.toFixed(0)} °C`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Cooling Rate (-dT/dt) = ${coolingRateCPerMin.toFixed(2)} °C/min`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "අතිරික්ත උෂ්ණත්වය අඩු වන විට සිසිලන ශීඝ්‍රතාව ද අඩු වේ."
        : "Cooling rate decreases as excess temperature (T - T_a) drops.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotX = 121;
    const ratio = clamp((x - plotX) / 291, 0, 1);
    state.timeMin = Math.round(ratio * 20 * 2) / 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
