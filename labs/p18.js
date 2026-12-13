window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p18"] = (function () {
  const state = {
    solidSpecHeatJKgK: 900, // Unknown solid specific heat c_s (J/kg·K), e.g., Aluminum ~ 900, Copper ~ 390
    solidMassG: 120, // Hot solid mass m_s (g)
    solidTempC: 95, // Initial hot solid temperature T_s (°C)
    waterMassG: 200, // Cold water mass m_w (g)
    initialTempC: 28, // Initial water & calorimeter temp T_1 (°C)
    calorimeterEqG: 15 // Water equivalent of calorimeter m_c * (c_c / c_w) in grams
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

    const cWater = 4184; // J/(kg·K)
    const mSolidKg = state.solidMassG / 1000;
    const mWaterEffKg = (state.waterMassG + state.calorimeterEqG) / 1000;

    // Heat lost by hot solid = Heat gained by water + calorimeter
    // m_s * c_s * (T_s - T_f) = (m_w * c_w + m_c * c_c) * (T_f - T_1)
    const num = mSolidKg * state.solidSpecHeatJKgK * state.solidTempC + mWaterEffKg * cWater * state.initialTempC;
    const den = mSolidKg * state.solidSpecHeatJKgK + mWaterEffKg * cWater;
    const finalTempC = num / (den || 1);

    const deltaTFall = Math.max(0.01, state.solidTempC - finalTempC);
    const deltaTRise = Math.max(0.01, finalTempC - state.initialTempC);
    const computedCs = (mWaterEffKg * cWater * deltaTRise) / ((mSolidKg || 0.001) * deltaTFall);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ sliders වෙනස් කර රත් කළ ඝනයේ උෂ්ණත්වය (T_s) හෝ ස්කන්ධය වෙනස් කර අවසන් සමතුලිත උෂ්ණත්වය (T_f) බලන්න"
        : "Drag on the canvas or use sliders to vary hot solid temperature T_s or mass and inspect final temperature T_f";
    ui.mainTitleEl.textContent =
      lang === "si" ? "අවසන් උෂ්ණත්වය (FINAL TEMP T_f)" : "EQUILIBRIUM TEMP (T_f)";
    ui.mainValEl.textContent = `${finalTempC.toFixed(1)} °C`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ඝනයේ ආරම්භක උෂ්ණත්වය" : "HOT SOLID (T_s)"}</small>
        <strong>${state.solidTempC.toFixed(0)} °C</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ජලයේ ආරම්භක උෂ්ණත්වය" : "COLD WATER (T_1)"}</small>
        <strong>${state.initialTempC.toFixed(0)} °C</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "විශිෂ්ට තාප ධාරිතාව (c_s)" : "SPECIFIC HEAT (c_s)"}</small>
        <strong>${computedCs.toFixed(0)} J/kg·K</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p18Init) {
      ui.controlsEl.dataset.p18Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ඝන ද්‍රව්‍යය (Solid Sample)" : "Solid Sample"}</span>
          <select id="p18MatSel">
            <option value="900" selected>Aluminum (c ≈ 900 J/kg·K)</option>
            <option value="390">Copper (c ≈ 390 J/kg·K)</option>
            <option value="450">Iron / Steel (c ≈ 450 J/kg·K)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "ඝනයේ උෂ්ණත්වය T_s (60°C – 100°C)" : "Hot Solid T_s (60°C – 100°C)"}</span>
          <input id="p18TempSlider" type="range" min="60" max="100" step="1" value="${state.solidTempC}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p18MatSel").addEventListener("change", (e) => {
        state.solidSpecHeatJKgK = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p18TempSlider").addEventListener("input", (e) => {
        state.solidTempC = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p18MatSel");
    const tSlider = ui.controlsEl.querySelector("#p18TempSlider");
    if (mSel) mSel.value = String(state.solidSpecHeatJKgK);
    if (tSlider) tSlider.value = state.solidTempC;

    // Calorimeter vessel & thermometer schematic on left
    const calX = 140;
    const calY = 98;
    const calW = 150;
    const calH = 140;
    const waterTopY = calY + 34;

    // Water inside calorimeter
    ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
    ctx.fillRect(calX + 4, waterTopY, calW - 8, calY + calH - waterTopY - 4);

    // Calorimeter outer & inner walls
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(calX, calY, calW, calH);

    // Immersed solid block
    ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.fillRect(calX + 47, calY + 64, 56, 48);
    ctx.strokeRect(calX + 47, calY + 64, 56, 48);

    // Thermometer column on right of calorimeter
    const thermX = calX + calW + 28;
    const thermTopY = 58;
    const thermH = 180;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.strokeRect(thermX, thermTopY, 14, thermH);

    const tempFrac = clamp((finalTempC - 20) / 85, 0.08, 0.95);
    const mercuryH = tempFrac * (thermH - 8);
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(thermX + 3, thermTopY + thermH - 4 - mercuryH, 8, mercuryH);

    // Formula summary card on right
    const cardX = 375;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 480, 184);
    ctx.strokeRect(cardX, cardY, 480, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "තාප සමතුලිතතා සමීකරණය (METHOD OF MIXTURES)" : "METHOD OF MIXTURES",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "12.5px monospace";
    ctx.fillText(
      `m_s = ${state.solidMassG} g  |  T_s = ${state.solidTempC}°C  |  m_w = ${state.waterMassG} g  |  T_1 = ${state.initialTempC}°C`,
      cardX + 16,
      cardY + 64
    );
    ctx.fillText(
      `ΔT_fall = ${deltaTFall.toFixed(1)} °C   |   ΔT_rise = ${deltaTRise.toFixed(1)} °C   |   T_f = ${finalTempC.toFixed(1)} °C`,
      cardX + 16,
      cardY + 94
    );

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Specific Heat c_s ≈ ${computedCs.toFixed(0)} J / (kg · K)`, cardX + 16, cardY + 126);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "කැලරිමාපකයේ තාප ධාරිතාව සහ විකිරණ තාප හානිය සැලකිල්ලට ගන්න."
        : "Account for calorimeter heat capacity and minimize heat loss to surroundings.",
      cardX + 16,
      cardY + 160
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 140) / 220, 0, 1);
    state.solidTempC = Math.round(clamp(60 + ratio * 40, 60, 100));
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
