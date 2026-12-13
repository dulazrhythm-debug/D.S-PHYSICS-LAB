window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p02"] = (function () {
  const state = {
    specimen: "wire", // wire | plate
    readingMm: 3.68,
    zeroErrorMm: 0.0 // e.g., +0.03 or -0.02 if testing zero error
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

    const msr = Math.floor(state.readingMm * 2) / 2; // 0.5 mm step
    const remMm = Math.max(0, state.readingMm - msr);
    const csd = Math.round(remMm / 0.01) % 50;
    const correctedMm = state.readingMm - state.zeroErrorMm;

    ui.hintEl.textContent =
      lang === "si"
        ? "Thimble පරිමාණය Canvas එක මත drag කර හෝ slider එකෙන් චලනය කරන්න (LC = 0.01 mm)"
        : "Drag on the canvas or use the slider to rotate the thimble (LC = 0.01 mm)";
    ui.mainTitleEl.textContent =
      lang === "si" ? "නිවැරදි පාඨාංකය (CORRECTED READING)" : "CORRECTED READING";
    ui.mainValEl.textContent = `${correctedMm.toFixed(2)} mm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "Sleeve පාඨාංකය (MSR)" : "SLEEVE SCALE (MSR)"}</small>
        <strong>${msr.toFixed(1)} mm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "Thimble කොටස (CSD × 0.01)" : "THIMBLE DIV (CSD × 0.01)"}</small>
        <strong>${csd} × 0.01 = ${(csd * 0.01).toFixed(2)} mm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "දළ පාඨාංකය (Observed)" : "OBSERVED READING"}</small>
        <strong>${state.readingMm.toFixed(2)} mm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p02Init) {
      ui.controlsEl.dataset.p02Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "වස්තුව (Specimen)" : "Specimen"}</span>
          <select id="p02SpecSel">
            <option value="wire">Wire Diameter (කම්බියේ විෂ්කම්භය)</option>
            <option value="plate">Glass Plate (වීදුරු තහඩුවේ ඝනකම)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "ශුන්‍ය දෝෂය (Zero Error mm)" : "Zero Error (mm)"}</span>
          <select id="p02ZeroSel">
            <option value="0">0.00 mm (No Error)</option>
            <option value="0.03">+0.03 mm (Positive)</option>
            <option value="-0.02">-0.02 mm (Negative)</option>
          </select>
        </label>
        <label style="flex:1;min-width:200px;">
          <span>${lang === "si" ? "Spindle චලනය (0 – 15 mm)" : "Spindle Opening (0 – 15 mm)"}</span>
          <input id="p02Slider" type="range" min="0" max="15" step="0.01" value="${state.readingMm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p02SpecSel").addEventListener("change", (e) => {
        state.specimen = e.target.value;
        state.readingMm = state.specimen === "wire" ? 3.68 : 4.25;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p02ZeroSel").addEventListener("change", (e) => {
        state.zeroErrorMm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p02Slider").addEventListener("input", (e) => {
        state.readingMm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const slider = ui.controlsEl.querySelector("#p02Slider");
    if (slider) slider.value = state.readingMm;

    // Frame & Anvil
    const frameX = 120;
    const axisY = 150;

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(frameX + 85, axisY, 72, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();

    // Anvil
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(frameX + 70, axisY - 18, 22, 36);

    // Specimen between anvil & spindle
    const gapPx = Math.max(4, state.readingMm * 14);
    const specX = frameX + 92;
    if (state.specimen === "wire") {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(specX, axisY - 14, Math.min(gapPx, 180), 28);
    } else {
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.fillRect(specX, axisY - 36, Math.min(gapPx, 180), 72);
      ctx.strokeRect(specX, axisY - 36, Math.min(gapPx, 180), 72);
    }

    // Sleeve (Datum barrel)
    const sleeveX = 360;
    const sleeveW = 240;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.fillRect(sleeveX, axisY - 26, sleeveW, 52);
    ctx.strokeRect(sleeveX, axisY - 26, sleeveW, 52);

    // Datum line
    ctx.strokeStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(sleeveX, axisY);
    ctx.lineTo(sleeveX + sleeveW, axisY);
    ctx.stroke();

    // Sleeve mm & 0.5 mm ticks
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    const pxPerMm = 14;
    for (let mm = 0; mm <= 15; mm++) {
      const tx = sleeveX + 12 + mm * pxPerMm;
      if (tx < sleeveX + sleeveW - 6) {
        ctx.strokeStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(tx, axisY);
        ctx.lineTo(tx, axisY - 12);
        ctx.stroke();
        if (mm % 2 === 0) ctx.fillText(String(mm), tx, axisY - 15);

        // 0.5 mm lower tick
        const halfX = tx + pxPerMm * 0.5;
        if (halfX < sleeveX + sleeveW - 6) {
          ctx.beginPath();
          ctx.moveTo(halfX, axisY);
          ctx.lineTo(halfX, axisY + 10);
          ctx.stroke();
        }
      }
    }

    // Sliding Thimble
    const thimbleX = sleeveX + 12 + state.readingMm * pxPerMm;
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.fillRect(thimbleX, axisY - 34, 175, 68);
    ctx.strokeRect(thimbleX, axisY - 34, 175, 68);

    // Thimble circular divisions indicator
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`CSD: ${csd} / 50`, thimbleX + 16, axisY - 10);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px sans-serif";
    ctx.fillText(lang === "si" ? "Thimble (කොටස් 50)" : "Thimble (50 div)", thimbleX + 16, axisY + 14);
  }

  function onDragX(x, lang, ui) {
    const sleeveX = 360;
    const pxPerMm = 14;
    const rawMm = (x - (sleeveX + 12)) / pxPerMm;
    state.readingMm = Math.round(clamp(rawMm, 0, 15) * 100) / 100;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
