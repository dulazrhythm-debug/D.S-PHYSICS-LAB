window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p34"] = (function () {
  const state = {
    rectMode: "full", // "half" (Half-Wave) or "full" (Full-Wave Bridge/Center-Tap)
    peakVoltageV: 12.0, // AC peak input voltage V_m (V)
    phaseDeg: 45 // Phase angle cursor along one cycle (0 to 360 deg)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  function inputVoltageAtDeg(deg, vm) {
    return vm * Math.sin(degToRad(deg));
  }

  function rectifiedVoltageAtDeg(deg, vm, mode) {
    const vin = inputVoltageAtDeg(deg, vm);
    if (mode === "half") {
      return Math.max(0, vin);
    }
    return Math.abs(vin);
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const isFull = state.rectMode === "full";
    const vm = state.peakVoltageV;
    const vInNow = inputVoltageAtDeg(state.phaseDeg, vm);
    const vOutNow = rectifiedVoltageAtDeg(state.phaseDeg, vm, state.rectMode);

    // Ideal DC average: V_dc = V_m / pi for half-wave, 2*V_m / pi for full-wave
    const vDcIdeal = isFull ? (2 * vm) / Math.PI : vm / Math.PI;
    // RMS value: V_rms = V_m / 2 for half-wave, V_m / sqrt(2) for full-wave
    const vRmsIdeal = isFull ? vm / Math.SQRT2 : vm / 2;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර අර්ධ/පූර්ණ තරංග සෘජුකරණය, DC සාමාන්‍යය (V_dc) සහ කලා ලක්ෂ්‍යය (θ) බලන්න"
        : "Drag on the canvas or use controls to switch Half/Full-wave rectification, vary peak V_m, and inspect V_out and V_dc";
    ui.mainTitleEl.textContent =
      lang === "si"
        ? isFull
          ? "පූර්ණ තරංග සෘජුකරණය (FULL-WAVE)"
          : "අර්ධ තරංග සෘජුකරණය (HALF-WAVE)"
        : isFull
        ? "FULL-WAVE RECTIFICATION"
        : "HALF-WAVE RECTIFICATION";
    ui.mainValEl.textContent = `V_out = ${vOutNow.toFixed(1)} V  |  V_dc = ${vDcIdeal.toFixed(2)} V`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "AC යෙදවුම (V_in @ θ)" : "AC INPUT (V_in @ θ)"}</small>
        <strong>${vInNow.toFixed(1)} V (${state.phaseDeg.toFixed(0)}°)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "DC සාමාන්‍යය (V_dc)" : "DC AVERAGE (V_dc)"}</small>
        <strong style="color:#34d399">${vDcIdeal.toFixed(2)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "RMS අගය (V_rms)" : "RMS VALUE (V_rms)"}</small>
        <strong>${vRmsIdeal.toFixed(2)} V</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p34Init) {
      ui.controlsEl.dataset.p34Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සෘජුකරණ ආකාරය" : "Rectifier Mode"}</span>
          <select id="p34ModeSel">
            <option value="full" selected>Full-Wave Rectifier (V_dc = 2V_m/π)</option>
            <option value="half">Half-Wave Rectifier (V_dc = V_m/π)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "උපරිම වෝල්ටීයතාව (V_m)" : "Peak Voltage (V_m)"}</span>
          <select id="p34VmSel">
            <option value="6.0">V_m = 6.0 V</option>
            <option value="12.0" selected>V_m = 12.0 V</option>
            <option value="24.0">V_m = 24.0 V</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "කලා කෝණය θ (0° – 360°)" : "Phase Angle θ (0° – 360°)"}</span>
          <input id="p34PhaseSlider" type="range" min="0" max="360" step="5" value="${state.phaseDeg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p34ModeSel").addEventListener("change", (e) => {
        state.rectMode = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p34VmSel").addEventListener("change", (e) => {
        state.peakVoltageV = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p34PhaseSlider").addEventListener("input", (e) => {
        state.phaseDeg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p34ModeSel");
    const vmSel = ui.controlsEl.querySelector("#p34VmSel");
    const pSlider = ui.controlsEl.querySelector("#p34PhaseSlider");
    if (mSel) mSel.value = state.rectMode;
    if (vmSel) vmSel.value = String(state.peakVoltageV);
    if (pSlider) pSlider.value = state.phaseDeg;

    // Input vs Rectified waveform plot on left
    const plotX = 85;
    const plotY = 44;
    const plotW = 345;
    const plotH = 195;

    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(plotX, plotY, plotW, plotH);
    ctx.strokeRect(plotX, plotY, plotW, plotH);

    const innerW = plotW - 36;
    const innerH = plotH - 32;
    const zeroY = plotY + 16 + innerH * 0.56;
    const scaleY = (innerH * 0.44) / Math.max(6, vm);

    // Zero voltage axis
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(plotX + 18, zeroY);
    ctx.lineTo(plotX + plotW - 18, zeroY);
    ctx.stroke();

    const degToX = (d) => plotX + 18 + (d / 360) * innerW;
    const vToY = (volt) => zeroY - volt * scaleY;

    // AC input waveform (dashed)
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let d = 0; d <= 360; d += 6) {
      const px = degToX(d);
      const py = vToY(inputVoltageAtDeg(d, vm));
      if (d === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Rectified output waveform
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let d = 0; d <= 360; d += 6) {
      const px = degToX(d);
      const py = vToY(rectifiedVoltageAtDeg(d, vm, state.rectMode));
      if (d === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active phase cursor
    const curX = degToX(state.phaseDeg);
    const curY = vToY(vOutNow);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(curX, plotY + 12);
    ctx.lineTo(curX, plotY + plotH - 12);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(curX, curY, 5, 0, Math.PI * 2);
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
      lang === "si" ? "සෘජුකරණ ප්‍රතිදාන විස්තර" : "RECTIFICATION SUMMARY",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      isFull ? "Full-Wave: V_dc = 2·V_m / π" : "Half-Wave: V_dc = V_m / π",
      cardX + 16,
      cardY + 62
    );
    ctx.fillText(`Peak V_m = ${vm.toFixed(1)} V   |   θ = ${state.phaseDeg.toFixed(0)}°`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`V_out(θ) = ${vOutNow.toFixed(1)} V   |   V_dc = ${vDcIdeal.toFixed(2)} V`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "පූර්ණ තරංග සෘජුකරණයේදී DC සාමාන්‍යය සහ රැළි සංඛ්‍යාතය දෙගුණ වේ."
        : "Full-wave rectification doubles DC average and ripple frequency.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 103;
    const plotSpan = 309;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.phaseDeg = Math.round(clamp(ratio * 360, 0, 360) / 5) * 5;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
