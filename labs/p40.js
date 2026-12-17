window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p40"] = (function () {
  const state = {
    inputVoltageV: 9.0, // Unregulated DC input voltage V_in (0 to 16 V)
    zenerVoltageV: 5.1, // Zener breakdown voltage V_Z (V)
    seriesROhm: 220.0, // Series limiting resistor R_s (Ohms)
    loadROhm: 1000.0 // Load resistor R_L (Ohms)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // Zener regulator model with smooth knee transition around V_Z
  function regulatedOutputVoltage(vin, vz, rs, rl) {
    const rParallel = (rs * rl) / (rs + rl);
    const dividerV = vin * (rl / (rs + rl));
    if (vin <= vz - 0.35) {
      return dividerV;
    }
    const blend = clamp((vin - (vz - 0.35)) / 0.7, 0, 1);
    const zenerClampedV = vz + Math.max(0, vin - vz) * 0.04;
    return dividerV * (1 - blend) + zenerClampedV * blend;
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const vin = clamp(state.inputVoltageV, 0, 16);
    const vz = state.zenerVoltageV;
    const rs = state.seriesROhm;
    const rl = state.loadROhm;

    const vout = regulatedOutputVoltage(vin, vz, rs, rl);
    const iSeriesMa = ((vin - vout) / rs) * 1000;
    const iLoadMa = (vout / rl) * 1000;
    const iZenerMa = Math.max(0, iSeriesMa - iLoadMa);
    const isRegulating = vin >= vz;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර යෙදවුම් වෝල්ටීයතාව (V_in) හා V_Z අනුව නියාමිත ප්‍රතිදානය (V_out) සහ සෙනර් ධාරාව (I_Z) බලන්න"
        : "Drag on the canvas or use controls to vary unregulated input V_in and Zener V_Z to inspect regulated output V_out and I_Z";
    ui.mainTitleEl.textContent =
      lang === "si" ? "නියාමිත ප්‍රතිදානය (REGULATED V_out)" : "REGULATED OUTPUT (V_out)";
    ui.mainValEl.textContent = `${vout.toFixed(2)} V  (${isRegulating ? "Regulating" : "Below V_Z"})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "යෙදවුම (INPUT V_in)" : "INPUT (V_in)"}</small>
        <strong>${vin.toFixed(1)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සෙනර් ධාරාව (ZENER I_Z)" : "ZENER CURRENT (I_Z)"}</small>
        <strong style="color:#34d399">${iZenerMa.toFixed(1)} mA</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "භාර ධාරාව (LOAD I_L)" : "LOAD CURRENT (I_L)"}</small>
        <strong>${iLoadMa.toFixed(1)} mA</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p40Init) {
      ui.controlsEl.dataset.p40Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සෙනර් වෝල්ටීයතාව (V_Z)" : "Zener Voltage (V_Z)"}</span>
          <select id="p40VzSel">
            <option value="3.3">V_Z = 3.3 V</option>
            <option value="5.1" selected>V_Z = 5.1 V</option>
            <option value="9.1">V_Z = 9.1 V</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "භාර ප්‍රතිරෝධය (R_L)" : "Load Resistor (R_L)"}</span>
          <select id="p40RlSel">
            <option value="500">R_L = 500 Ω</option>
            <option value="1000" selected>R_L = 1000 Ω</option>
            <option value="2000">R_L = 2000 Ω</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "යෙදවුම් V_in (0 – 16 V)" : "Input V_in (0 – 16 V)"}</span>
          <input id="p40VinSlider" type="range" min="0" max="16" step="0.2" value="${state.inputVoltageV}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p40VzSel").addEventListener("change", (e) => {
        state.zenerVoltageV = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p40RlSel").addEventListener("change", (e) => {
        state.loadROhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p40VinSlider").addEventListener("input", (e) => {
        state.inputVoltageV = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const vzSel = ui.controlsEl.querySelector("#p40VzSel");
    const rlSel = ui.controlsEl.querySelector("#p40RlSel");
    const vinSlider = ui.controlsEl.querySelector("#p40VinSlider");
    if (vzSel) vzSel.value = String(vz);
    if (rlSel) rlSel.value = String(rl);
    if (vinSlider) vinSlider.value = vin;

    // Regulation curve V_out vs V_in plot on left (0 to 16 V)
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

    const vInToX = (v) => originX + (clamp(v, 0, 16) / 16) * innerW;
    const vOutToY = (v) => originY - (clamp(v, 0, 14) / 14) * innerH;

    // Unregulated reference line (V_out = V_in)
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(vInToX(0), vOutToY(0));
    ctx.lineTo(vInToX(14), vOutToY(14));
    ctx.stroke();
    ctx.restore();

    // Regulated V_out vs V_in curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 64; step++) {
      const vv = (step / 64) * 16;
      const px = vInToX(vv);
      const py = vOutToY(regulatedOutputVoltage(vv, vz, rs, rl));
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active operating point marker
    const ptX = vInToX(vin);
    const ptY = vOutToY(vout);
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
      lang === "si" ? "සෙනර් වෝල්ටීයතා නියාමනය" : "ZENER VOLTAGE REGULATION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`V_in = ${vin.toFixed(1)} V   |   V_Z = ${vz.toFixed(1)} V   |   R_s = ${rs.toFixed(0)} Ω`, cardX + 16, cardY + 62);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`Regulated V_out = ${vout.toFixed(2)} V   |   I_Z = ${iZenerMa.toFixed(1)} mA`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "බිඳවැටුම් කලාපයේදී V_in වැඩි වුවද V_out ආසන්න වශයෙන් නියතව පවතී."
        : "In breakdown, excess current shunts through the Zener to hold V_out steady.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "ශ්‍රේණි ප්‍රතිරෝධය (R_s) සෙනර් උපරිම ක්ෂමතාව (P_Zmax) ආරක්ෂා කරයි."
        : "Series resistor R_s limits Zener current within safe power dissipation.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.inputVoltageV = Math.round(clamp(ratio * 16, 0, 16) * 5) / 5;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
