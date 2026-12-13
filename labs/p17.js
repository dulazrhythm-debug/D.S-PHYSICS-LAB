window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p17"] = (function () {
  const state = {
    freqHz: 512, // Tuning fork frequency f (Hz)
    speedOfSoundMs: 344, // Speed of sound v in air (m/s)
    airColCm: 16.2, // Measured air column length l above water level (cm)
    tubeRadiusCm: 1.8 // Inner radius r of resonance tube (cm)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    // End correction e ≈ 0.3 * d = 0.6 * r (cm)
    const endCorrCm = 0.6 * state.tubeRadiusCm;
    const wavelengthCm = (state.speedOfSoundMs * 100) / (state.freqHz || 512);
    const firstResCm = wavelengthCm / 4 - endCorrCm;
    const secondResCm = (3 * wavelengthCm) / 4 - endCorrCm;

    const diff1 = Math.abs(state.airColCm - firstResCm);
    const diff2 = Math.abs(state.airColCm - secondResCm);
    const resonating = diff1 < 1.0 || diff2 < 1.2;
    const modeLabel =
      diff1 < 1.0
        ? lang === "si"
          ? "1 වන අනුනාදය (1st Resonance)"
          : "1st Resonance"
        : diff2 < 1.2
        ? lang === "si"
          ? "2 වන අනුනාදය (2nd Resonance)"
          : "2nd Resonance"
        : lang === "si"
        ? "අනුනාදයක් නැත"
        : "No Resonance";

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් වායු කඳේ දිග (l) වෙනස් කර 1 වන සහ 2 වන අනුනාද සොයන්න"
        : "Drag on the canvas or use the slider to adjust air column length l and find resonance peaks";
    ui.mainTitleEl.textContent =
      lang === "si" ? "වායු කඳේ දිග (AIR COLUMN l)" : "AIR COLUMN LENGTH (l)";
    ui.mainValEl.textContent = `${state.airColCm.toFixed(1)} cm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "1 වන අනුනාදය (l1)" : "1ST RESONANCE (l1)"}</small>
        <strong>${firstResCm.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "2 වන අනුනාදය (l2)" : "2ND RESONANCE (l2)"}</small>
        <strong>${secondResCm.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "අනුනාද තත්ත්වය" : "RESONANCE STATUS"}</small>
        <strong style="color:${resonating ? "#34d399" : "#94a3b8"}">${modeLabel}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p17Init) {
      ui.controlsEl.dataset.p17Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සුසර දFork සංඛ්‍යාතය (f)" : "Tuning Fork (f)"}</span>
          <select id="p17FreqSel">
            <option value="512" selected>512 Hz</option>
            <option value="480">480 Hz</option>
            <option value="384">384 Hz</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "වායු කඳ l (5.0 – 55.0 cm)" : "Air Column l (5.0 – 55.0 cm)"}</span>
          <input id="p17LenSlider" type="range" min="5" max="55" step="0.2" value="${state.airColCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p17FreqSel").addEventListener("change", (e) => {
        state.freqHz = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p17LenSlider").addEventListener("input", (e) => {
        state.airColCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const fSel = ui.controlsEl.querySelector("#p17FreqSel");
    const lSlider = ui.controlsEl.querySelector("#p17LenSlider");
    if (fSel) fSel.value = String(state.freqHz);
    if (lSlider) lSlider.value = state.airColCm;

    // Resonance tube & water level schematic on left
    const tubeX = 185;
    const tubeTopY = 36;
    const tubeW = 64;
    const tubeH = 212;
    const pxPerCm = (tubeH - 20) / 55;
    const airPx = clamp(state.airColCm * pxPerCm, 12, tubeH - 24);
    const waterY = tubeTopY + airPx;

    // Water column below waterY
    ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
    ctx.fillRect(tubeX + 2, waterY, tubeW - 4, tubeTopY + tubeH - waterY - 2);

    // Resonance tube walls
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(tubeX, tubeTopY, tubeW, tubeH);

    // Water surface line
    ctx.strokeStyle = resonating ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tubeX, waterY);
    ctx.lineTo(tubeX + tubeW, waterY);
    ctx.stroke();

    // Formula summary card on right
    const cardX = 395;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 460, 184);
    ctx.strokeRect(cardX, cardY, 460, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "අනුනාද නලය සහ අන්ත විච්ඡේදය (e)" : "RESONANCE TUBE & END CORRECTION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`λ / 4 ≈ (l1 + e) = ${firstResCm.toFixed(1)} + ${endCorrCm.toFixed(1)} = ${(firstResCm + endCorrCm).toFixed(1)} cm`, cardX + 16, cardY + 64);
    ctx.fillText(`3λ / 4 ≈ (l2 + e) = ${secondResCm.toFixed(1)} + ${endCorrCm.toFixed(1)} = ${(secondResCm + endCorrCm).toFixed(1)} cm`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`End Correction e ≈ 0.6r = ${endCorrCm.toFixed(2)} cm  |  v = ${state.speedOfSoundMs} m/s`, cardX + 16, cardY + 126);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "අනුනාද අවස්ථාවලදී ශබ්ද තීව්‍රතාව ඉහළ යයි."
        : "Loudest sound occurs near l1 ≈ λ/4 - e and l2 ≈ 3λ/4 - e.",
      cardX + 16,
      cardY + 160
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 130) / 240, 0, 1);
    state.airColCm = Math.round(clamp(5 + ratio * 50, 5, 55) * 5) / 5;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
