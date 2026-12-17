window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p32"] = (function () {
  const state = {
    voltageV: 0.65, // Diode bias voltage V_D (V), from -5.0 V (reverse) to +1.0 V (forward)
    kneeVoltageV: 0.65, // Barrier / knee potential V_k (~0.65 V Si, ~0.25 V Ge)
    seriesROhm: 25.0 // Dynamic / series limit resistance (Ohms)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // Shockley-style smooth I-V model with knee region and reverse leakage
  function diodeCurrentMa(v) {
    const vk = state.kneeVoltageV;
    if (v >= 0) {
      // Smooth exponential onset near knee voltage vk, then series-limited slope
      const vt = 0.085;
      const iSatMa = 0.04;
      const expTerm = iSatMa * (Math.exp(clamp((v / vk) * 6.5, 0, 12)) - 1);
      const linearBoost = Math.max(0, v - vk) * (1000 / state.seriesROhm);
      return clamp(expTerm + linearBoost, 0, 80);
    } else {
      // Small reverse saturation current in microamps converted to mA
      const absV = Math.abs(v);
      const revMa = (vk < 0.4 ? 0.015 : 0.004) * (1 + 0.08 * absV);
      return -clamp(revMa, 0, 0.25);
    }
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const v = clamp(state.voltageV, -5.0, 1.0);
    const iMa = diodeCurrentMa(v);
    const isForward = v >= 0;
    const biasLabel =
      v > 0.05
        ? lang === "si"
          ? "ඉදිරි නැඹුරුව (Forward Bias)"
          : "Forward Bias"
        : v < -0.05
        ? lang === "si"
          ? "ප්‍රතිලෝම නැඹුරුව (Reverse Bias)"
          : "Reverse Bias"
        : lang === "si"
        ? "ශුන්‍ය නැඹුරුව (Zero Bias)"
        : "Zero Bias";

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර ඩයෝඩ වෝල්ටීයතාව (V_D) වෙනස් කර ධාරාව (I_D) සහ දණහිස් වෝල්ටීයතාව බලන්න"
        : "Drag on the canvas or use controls to vary diode voltage V_D and inspect current I_D and knee behavior";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ඩයෝඩ ධාරාව (DIODE CURRENT I_D)" : "DIODE CURRENT (I_D)";
    ui.mainValEl.textContent =
      Math.abs(iMa) < 0.05
        ? `${(iMa * 1000).toFixed(1)} µA  (${biasLabel})`
        : `${iMa.toFixed(2)} mA  (${biasLabel})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ඩයෝඩ වෝල්ටීයතාව (V_D)" : "DIODE VOLTAGE (V_D)"}</small>
        <strong>${v.toFixed(2)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "දණහිස් වෝල්ටීයතාව (V_k)" : "KNEE VOLTAGE (V_k)"}</small>
        <strong>${state.kneeVoltageV.toFixed(2)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "නැඹුරු තත්ත්වය" : "BIAS REGION"}</small>
        <strong style="color:${isForward && v >= state.kneeVoltageV ? "#34d399" : "#38bdf8"}">${biasLabel}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p32Init) {
      ui.controlsEl.dataset.p32Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "අර්ධ සන්නායක වර්ගය" : "Semiconductor Type"}</span>
          <select id="p32SemiSel">
            <option value="0.65" selected>Silicon (Knee ≈ 0.65 V)</option>
            <option value="0.25">Germanium (Knee ≈ 0.25 V)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "වෝල්ටීයතාව V_D (-5.0 V to +1.0 V)" : "Bias Voltage V_D (-5.0 V to +1.0 V)"}</span>
          <input id="p32VSlider" type="range" min="-5" max="1" step="0.05" value="${state.voltageV}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p32SemiSel").addEventListener("change", (e) => {
        state.kneeVoltageV = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p32VSlider").addEventListener("input", (e) => {
        state.voltageV = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const sSel = ui.controlsEl.querySelector("#p32SemiSel");
    const vSlider = ui.controlsEl.querySelector("#p32VSlider");
    if (sSel) sSel.value = String(state.kneeVoltageV);
    if (vSlider) vSlider.value = v;

    // I-V characteristic plot on left (-5V to +1V on X; current on Y)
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
    const originX = plotX + 34 + (5 / 6) * innerW; // V = 0 line
    const originY = plotY + 12 + innerH * 0.78; // I = 0 line

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(plotX + 34, originY);
    ctx.lineTo(plotX + plotW - 14, originY);
    ctx.moveTo(originX, plotY + 12);
    ctx.lineTo(originX, plotY + plotH - 24);
    ctx.stroke();

    const vToX = (volt) => originX + (volt / 6) * innerW;
    const iToY = (currMa) => clamp(originY - (currMa / 65) * (innerH * 0.72), plotY + 12, plotY + plotH - 24);

    // Plot I-V curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 80; step++) {
      const vVal = -5 + (step / 80) * 6;
      const px = vToX(vVal);
      const py = iToY(diodeCurrentMa(vVal));
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active operating point marker
    const ptX = vToX(v);
    const ptY = iToY(iMa);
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
      lang === "si" ? "PN සන්ධි ඩයෝඩ I–V ලාක්ෂණිකය" : "PN JUNCTION DIODE I–V CURVE",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Bias V_D = ${v.toFixed(2)} V   |   Knee V_k ≈ ${state.kneeVoltageV.toFixed(2)} V`, cardX + 16, cardY + 62);
    ctx.fillStyle = "#34d399";
    ctx.fillText(
      Math.abs(iMa) < 0.05
        ? `Current I_D = ${(iMa * 1000).toFixed(1)} µA`
        : `Current I_D = ${iMa.toFixed(2)} mA`,
      cardX + 16,
      cardY + 94
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ඉදිරි නැඹුරුවේදී දණහිස් වෝල්ටීයතාව ඉක්මවූ පසු ධාරාව වේගයෙන් වැඩි වේ."
        : "In forward bias, current rises sharply once voltage exceeds knee potential.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "ප්‍රතිලෝම නැඹුරුවේදී පවතින්නේ ඉතා කුඩා කාන්දු ධාරාවකි."
        : "In reverse bias, only a tiny leakage current flows.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.voltageV = Math.round((-5 + ratio * 6) * 20) / 20;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
