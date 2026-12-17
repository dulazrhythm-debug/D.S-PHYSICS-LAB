window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p41"] = (function () {
  const state = {
    turnsN: 200, // Number of turns N in pickup coil
    fluxAmpWb: 0.004, // Peak magnetic flux linkage amplitude Phi_0 (Wb)
    freqHz: 2.0, // Oscillation frequency f (Hz) of magnet / flux variation
    phaseDeg: 30 // Phase angle theta (0 to 360 deg) within one cycle
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  // Model: Phi(theta) = Phi_0 * sin(theta)
  // Induced EMF: epsilon = -N * (dPhi/dt) = -N * omega * Phi_0 * cos(theta)
  function fluxAtDeg(deg, phi0) {
    return phi0 * Math.sin(degToRad(deg));
  }

  function inducedEmfAtDeg(deg, nTurns, phi0, freq) {
    const omega = 2 * Math.PI * freq;
    return -nTurns * omega * phi0 * Math.cos(degToRad(deg));
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const nTurns = state.turnsN;
    const phi0 = state.fluxAmpWb;
    const freq = state.freqHz;
    const deg = clamp(state.phaseDeg, 0, 360);

    const phiNowWb = fluxAtDeg(deg, phi0);
    const emfNowV = inducedEmfAtDeg(deg, nTurns, phi0, freq);
    const peakEmfV = nTurns * 2 * Math.PI * freq * phi0;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර කලා කෝණය (θ), පොට ගණන (N) හා සංඛ්‍යාතය (f) අනුව ප්‍රේරිත වි.ගා.බ. (ε) බලන්න"
        : "Drag on the canvas or use controls to vary phase angle θ, turns N, and frequency f to inspect induced EMF ε";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ප්‍රේරිත වි.ගා.බ. (INDUCED EMF ε)" : "INDUCED EMF (ε)";
    ui.mainValEl.textContent = `${emfNowV.toFixed(2)} V  (Peak = ${peakEmfV.toFixed(2)} V)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "චුම්බක ස්‍රාවය (FLUX Φ)" : "MAGNETIC FLUX (Φ)"}</small>
        <strong>${(phiNowWb * 1000).toFixed(2)} mWb</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "උපරිම වි.ගා.බ. (ε_max)" : "PEAK EMF (ε_max)"}</small>
        <strong style="color:#34d399">${peakEmfV.toFixed(2)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "පොට ගණන හා f" : "TURNS (N) & FREQ (f)"}</small>
        <strong>${nTurns} turns  |  ${freq.toFixed(1)} Hz</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p41Init) {
      ui.controlsEl.dataset.p41Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "දඟර පොට ගණන (N)" : "Coil Turns (N)"}</span>
          <select id="p41NSel">
            <option value="100">N = 100 turns</option>
            <option value="200" selected>N = 200 turns</option>
            <option value="400">N = 400 turns</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "සංඛ්‍යාතය (f)" : "Frequency (f)"}</span>
          <select id="p41FSel">
            <option value="1.0">f = 1.0 Hz</option>
            <option value="2.0" selected>f = 2.0 Hz</option>
            <option value="4.0">f = 4.0 Hz</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "කලා කෝණය θ (0° – 360°)" : "Phase Angle θ (0° – 360°)"}</span>
          <input id="p41PhaseSlider" type="range" min="0" max="360" step="5" value="${state.phaseDeg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p41NSel").addEventListener("change", (e) => {
        state.turnsN = parseInt(e.target.value, 10);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p41FSel").addEventListener("change", (e) => {
        state.freqHz = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p41PhaseSlider").addEventListener("input", (e) => {
        state.phaseDeg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const nSel = ui.controlsEl.querySelector("#p41NSel");
    const fSel = ui.controlsEl.querySelector("#p41FSel");
    const pSlider = ui.controlsEl.querySelector("#p41PhaseSlider");
    if (nSel) nSel.value = String(nTurns);
    if (fSel) fSel.value = String(freq);
    if (pSlider) pSlider.value = deg;

    // Flux Phi (dashed) and Induced EMF epsilon (solid) waveform plot on left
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
    const zeroY = plotY + 16 + innerH * 0.5;
    const maxScale = Math.max(2, 400 * 2 * Math.PI * 4 * phi0);

    // Zero axis
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(plotX + 18, zeroY);
    ctx.lineTo(plotX + plotW - 18, zeroY);
    ctx.stroke();

    const degToX = (d) => plotX + 18 + (d / 360) * innerW;
    const emfToY = (v) => zeroY - clamp(v / maxScale, -1, 1) * (innerH * 0.44);
    const fluxToY = (wb) => zeroY - clamp(wb / Math.max(0.0005, phi0), -1, 1) * (innerH * 0.36);

    // Flux curve (dashed amber)
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let d = 0; d <= 360; d += 6) {
      const px = degToX(d);
      const py = fluxToY(fluxAtDeg(d, phi0));
      if (d === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Induced EMF curve (solid cyan)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let d = 0; d <= 360; d += 6) {
      const px = degToX(d);
      const py = emfToY(inducedEmfAtDeg(d, nTurns, phi0, freq));
      if (d === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active phase marker
    const curX = degToX(deg);
    const curY = emfToY(emfNowV);
    ctx.fillStyle = "#34d399";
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
      lang === "si" ? "ෆැරඩේ ප්‍රේරණ නියමය" : "FARADAY'S LAW OF INDUCTION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("ε = -N · (dΦ / dt)", cardX + 16, cardY + 62);
    ctx.fillText(`N = ${nTurns}  |  f = ${freq.toFixed(1)} Hz  |  θ = ${deg.toFixed(0)}°`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`ε(θ) = ${emfNowV.toFixed(2)} V   |   Φ(θ) = ${(phiNowWb * 1000).toFixed(2)} mWb`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ස්‍රාව වෙනස් වීමේ වේගය (dΦ/dt) උපරිම වන විට ප්‍රේරිත වි.ගා.බ. උපරිම වේ."
        : "Induced EMF peaks when rate of change of flux (dΦ/dt) is steepest.",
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
