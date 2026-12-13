window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p10"] = (function () {
  const state = {
    submergedFrac: 0.5, // 0.0 (above liquid) to 1.0 (fully submerged)
    blockMassG: 320, // Mass of solid block in air (g)
    blockVolCm3: 120, // Total volume of solid block (cm^3)
    liquidDensityGCm3: 1.0 // Water = 1.00 g/cm^3, Brine = 1.20 g/cm^3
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

    const frac = clamp(state.submergedFrac, 0, 1);
    const displacedVolCm3 = state.blockVolCm3 * frac;
    const upthrustG = displacedVolCm3 * state.liquidDensityGCm3; // in gram-force equivalent
    const apparentMassG = Math.max(0, state.blockMassG - upthrustG);
    const blockDensityGCm3 = state.blockMassG / state.blockVolCm3;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් වස්තුව ද්‍රවය තුළට ගිල්වන ප්‍රමාණය වෙනස් කර විස්ථාපිත පරිමාව බලන්න"
        : "Drag on the canvas or use the slider to lower the block into the liquid and read displaced volume";
    ui.mainTitleEl.textContent =
      lang === "si" ? "විස්ථාපිත ද්‍රව පරිමාව (DISPLACED V)" : "DISPLACED VOLUME (V)";
    ui.mainValEl.textContent = `${displacedVolCm3.toFixed(1)} cm³`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "වාතයේ ස්කන්ධය (Mass in Air)" : "MASS IN AIR"}</small>
        <strong>${state.blockMassG.toFixed(0)} g</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ද්‍රවයේදී පෙනෙන ස්කන්ධය" : "APPARENT MASS"}</small>
        <strong>${apparentMassG.toFixed(1)} g</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ඝනත්වය (ρ = m / V)" : "DENSITY (ρ = m / V)"}</small>
        <strong>${blockDensityGCm3.toFixed(2)} g/cm³</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p10Init) {
      ui.controlsEl.dataset.p10Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ද්‍රවය (Liquid)" : "Liquid"}</span>
          <select id="p10LiqSel">
            <option value="1.0">Water (ජලය · 1.00 g/cm³)</option>
            <option value="1.2">Salt Water (ලුණු ද්‍රාවණය · 1.20 g/cm³)</option>
            <option value="0.8">Kerosene (භූමිතෙල් · 0.80 g/cm³)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "වස්තුවේ පරිමාව (Volume)" : "Block Volume"}</span>
          <select id="p10VolSel">
            <option value="120">120 cm³ (Mass 320 g)</option>
            <option value="80">80 cm³ (Mass 240 g)</option>
            <option value="150">150 cm³ (Mass 375 g)</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "ගිල්වන ප්‍රමාණය (0% – 100%)" : "Submersion (0% – 100%)"}</span>
          <input id="p10SubSlider" type="range" min="0" max="1" step="0.02" value="${state.submergedFrac}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p10LiqSel").addEventListener("change", (e) => {
        state.liquidDensityGCm3 = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p10VolSel").addEventListener("change", (e) => {
        const v = parseFloat(e.target.value);
        state.blockVolCm3 = v;
        state.blockMassG = v === 120 ? 320 : v === 80 ? 240 : 375;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p10SubSlider").addEventListener("input", (e) => {
        state.submergedFrac = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const liqSel = ui.controlsEl.querySelector("#p10LiqSel");
    const volSel = ui.controlsEl.querySelector("#p10VolSel");
    const subSlider = ui.controlsEl.querySelector("#p10SubSlider");
    if (liqSel) liqSel.value = String(state.liquidDensityGCm3);
    if (volSel) volSel.value = String(state.blockVolCm3);
    if (subSlider) subSlider.value = state.submergedFrac;

    // Eureka Can & Measuring Cylinder on left
    const canX = 140;
    const canY = 95;
    const canW = 140;
    const canH = 150;
    const liquidLevelY = canY + 42;

    // Liquid body
    ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
    ctx.fillRect(canX + 3, liquidLevelY, canW - 6, canY + canH - liquidLevelY - 3);

    // Eureka can walls & spout
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(canX, canY);
    ctx.lineTo(canX, canY + canH);
    ctx.lineTo(canX + canW, canY + canH);
    ctx.lineTo(canX + canW, liquidLevelY);
    // Spout
    ctx.lineTo(canX + canW + 36, liquidLevelY + 22);
    ctx.stroke();

    // Suspended solid block lowering into liquid
    const blockW = 54;
    const blockH = 54;
    const blockX = canX + (canW - blockW) / 2;
    const maxDrop = blockH + 10;
    const blockBottomY = liquidLevelY - 12 + frac * maxDrop;
    const blockTopY = blockBottomY - blockH;

    // String
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(blockX + blockW / 2, 24);
    ctx.lineTo(blockX + blockW / 2, blockTopY);
    ctx.stroke();

    // Block
    ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.fillRect(blockX, blockTopY, blockW, blockH);
    ctx.strokeRect(blockX, blockTopY, blockW, blockH);

    // Overflow measuring cylinder
    const cylX = 335;
    const cylY = 145;
    const cylW = 68;
    const cylH = 100;
    const fillRatio = clamp(displacedVolCm3 / 150, 0, 1);
    const fillH = fillRatio * (cylH - 12);

    ctx.fillStyle = "rgba(52, 211, 153, 0.32)";
    ctx.fillRect(cylX + 2, cylY + cylH - 2 - fillH, cylW - 4, fillH);

    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.strokeRect(cylX, cylY, cylW, cylH);

    // Readout card on right
    const cardX = 465;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 390, 184);
    ctx.strokeRect(cardX, cardY, 390, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "ආකිමිඩීස් මූලධර්මය & ඝනත්වය" : "ARCHIMEDES & DENSITY",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Displaced V = ${displacedVolCm3.toFixed(1)} cm³  |  Upthrust ≈ ${upthrustG.toFixed(1)} gf`, cardX + 16, cardY + 64);
    ctx.fillText(`Apparent Mass = ${apparentMassG.toFixed(1)} g  |  Liquid ρ = ${state.liquidDensityGCm3.toFixed(2)} g/cm³`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Block Density ρ = m / V = ${blockDensityGCm3.toFixed(2)} g/cm³`, cardX + 16, cardY + 126);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "සම්පූර්ණයෙන් ගිලුණු විට විස්ථාපිත පරිමාව වස්තුවේ පරිමාවට සමාන වේ."
        : "When fully submerged, displaced liquid volume equals block volume.",
      cardX + 16,
      cardY + 160
    );
  }

  function onDragX(x, lang, ui) {
    const canX = 140;
    const ratio = clamp((x - canX) / 140, 0, 1);
    state.submergedFrac = Math.round(ratio * 50) / 50;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
