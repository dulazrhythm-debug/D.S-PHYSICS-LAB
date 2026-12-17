window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p35"] = (function () {
  const state = {
    baseCurrentUa: 40, // Base current I_B (microamperes), 10 to 100 uA
    collectorEmitterV: 6.0, // Collector-emitter voltage V_CE (V), 0 to 12 V
    betaDc: 120 // DC current gain h_FE (beta)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // Common-emitter output collector current I_C (mA) with saturation & Early-like slope
  function collectorCurrentMa(ibUa, vceV, beta) {
    const activeMa = (beta * ibUa) / 1000;
    const satFactor = 1 - Math.exp(-clamp(vceV / 0.35, 0, 12));
    const earlyFactor = 1 + 0.015 * clamp(vceV, 0, 12);
    return activeMa * satFactor * earlyFactor;
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const ib = clamp(state.baseCurrentUa, 10, 100);
    const vce = clamp(state.collectorEmitterV, 0, 12);
    const icMa = collectorCurrentMa(ib, vce, state.betaDc);
    const region =
      vce < 0.35
        ? lang === "si"
          ? "සංතෘප්ත කලාපය (Saturation)"
          : "Saturation"
        : lang === "si"
        ? "ක්‍රියාකාරී කලාපය (Active)"
        : "Active Region";

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර V_CE හා I_B වෙනස් කර සංග්‍රාහක ධාරාව (I_C) බලන්න"
        : "Drag on the canvas or use controls to vary V_CE and base current I_B to inspect collector current I_C";
    ui.mainTitleEl.textContent =
      lang === "si" ? "සංග්‍රාහක ධාරාව (COLLECTOR I_C)" : "COLLECTOR CURRENT (I_C)";
    ui.mainValEl.textContent = `${icMa.toFixed(2)} mA  (${region})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "පාදක ධාරාව (BASE I_B)" : "BASE CURRENT (I_B)"}</small>
        <strong>${ib.toFixed(0)} µA</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "වෝල්ටීයතාව (V_CE)" : "VOLTAGE (V_CE)"}</small>
        <strong>${vce.toFixed(1)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ධාරා ලාභය (β = I_C / I_B)" : "CURRENT GAIN (β)"}</small>
        <strong>${state.betaDc.toFixed(0)}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p35Init) {
      ui.controlsEl.dataset.p35Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "පාදක ධාරාව I_B (µA)" : "Base Current I_B (µA)"}</span>
          <select id="p35IbSel">
            <option value="20">I_B = 20 µA</option>
            <option value="40" selected>I_B = 40 µA</option>
            <option value="60">I_B = 60 µA</option>
            <option value="80">I_B = 80 µA</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "වෝල්ටීයතාව V_CE (0 – 12 V)" : "Collector Voltage V_CE (0 – 12 V)"}</span>
          <input id="p35VceSlider" type="range" min="0" max="12" step="0.2" value="${state.collectorEmitterV}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p35IbSel").addEventListener("change", (e) => {
        state.baseCurrentUa = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p35VceSlider").addEventListener("input", (e) => {
        state.collectorEmitterV = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const ibSel = ui.controlsEl.querySelector("#p35IbSel");
    const vceSlider = ui.controlsEl.querySelector("#p35VceSlider");
    if (ibSel) ibSel.value = String(ib);
    if (vceSlider) vceSlider.value = vce;

    // Output characteristic I_C vs V_CE family on left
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

    const maxIcMa = 14;
    const vToX = (volt) => originX + (volt / 12) * innerW;
    const iToY = (curr) => originY - clamp(curr / maxIcMa, 0, 1) * innerH;

    // Draw family of curves for sample I_B steps
    [20, 40, 60, 80, 100].forEach((ibCurve) => {
      const isSelected = Math.abs(ibCurve - ib) < 5;
      ctx.strokeStyle = isSelected ? "#34d399" : "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = isSelected ? 2.4 : 1.3;
      ctx.beginPath();
      for (let step = 0; step <= 48; step++) {
        const vv = (step / 48) * 12;
        const px = vToX(vv);
        const py = iToY(collectorCurrentMa(ibCurve, vv, state.betaDc));
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    // Active operating point marker
    const ptX = vToX(vce);
    const ptY = iToY(icMa);
    ctx.fillStyle = "#fbbf24";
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
      lang === "si" ? "පොදු විමෝචක (CE) ලාක්ෂණික" : "COMMON-EMITTER CHARACTERISTICS",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`V_CE = ${vce.toFixed(1)} V   |   I_B = ${ib.toFixed(0)} µA`, cardX + 16, cardY + 62);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`Collector Current I_C = ${icMa.toFixed(2)} mA`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ක්‍රියාකාරී කලාපයේදී I_C ප්‍රධාන වශයෙන් I_B මත රඳා පවතී (I_C ≈ β·I_B)."
        : "In the active region, collector current is controlled by base current I_B.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "එක් එක් I_B අගය සඳහා වෙනම ලාක්ෂණික වක්‍රයක් ලැබේ."
        : "Each base current level traces a distinct output curve.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.collectorEmitterV = Math.round(clamp(ratio * 12, 0, 12) * 5) / 5;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
