window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p11"] = (function () {
  const state = {
    stage: "liquid", // empty | water | liquid
    bottleMassG: 24.5, // m1: Empty dry R.D. bottle + stopper (g)
    waterMassG: 74.5, // m2: Bottle full of water (g) -> water mass = 50.0 g (50 cm^3)
    relDensity: 0.82 // True relative density of test liquid (e.g., 0.82 kerosene/alcohol, 1.26 glycerin)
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

    const waterContentG = state.waterMassG - state.bottleMassG;
    const liquidContentG = waterContentG * state.relDensity;
    const m3LiquidBottleG = state.bottleMassG + liquidContentG;
    const computedRd = liquidContentG / (waterContentG || 1);

    const activeMassG =
      state.stage === "empty"
        ? state.bottleMassG
        : state.stage === "water"
        ? state.waterMassG
        : m3LiquidBottleG;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත click කර හෝ dropdown වලින් m1, m2, m3 අවස්ථා මාරු කර සාපේක්ෂ ඝනත්වය (RD) සොයන්න"
        : "Click on the canvas or use the controls to switch m1, m2, m3 stages and find Relative Density";
    ui.mainTitleEl.textContent =
      lang === "si" ? "සාපේක්ෂ ඝනත්වය (RD = (m3 - m1) / (m2 - m1))" : "RELATIVE DENSITY (RD)";
    ui.mainValEl.textContent = `${computedRd.toFixed(3)}`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "හිස් බෝතලය (m1)" : "EMPTY BOTTLE (m1)"}</small>
        <strong>${state.bottleMassG.toFixed(2)} g</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ජලය සමඟ (m2)" : "WITH WATER (m2)"}</small>
        <strong>${state.waterMassG.toFixed(2)} g</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ද්‍රවය සමඟ (m3)" : "WITH LIQUID (m3)"}</small>
        <strong>${m3LiquidBottleG.toFixed(2)} g</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p11Init) {
      ui.controlsEl.dataset.p11Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "තැබුම් අවස්ථාව (Balance Stage)" : "Weighing Stage"}</span>
          <select id="p11StageSel">
            <option value="empty">1. Empty Bottle (m1)</option>
            <option value="water">2. Bottle + Water (m2)</option>
            <option value="liquid" selected>3. Bottle + Test Liquid (m3)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "පරීක්ෂණ ද්‍රවය (Test Liquid)" : "Test Liquid"}</span>
          <select id="p11LiqSel">
            <option value="0.82" selected>Spirit / Alcohol (RD ≈ 0.82)</option>
            <option value="0.80">Kerosene (RD ≈ 0.80)</option>
            <option value="1.26">Glycerin (RD ≈ 1.26)</option>
          </select>
        </label>
      `;
      ui.controlsEl.querySelector("#p11StageSel").addEventListener("change", (e) => {
        state.stage = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p11LiqSel").addEventListener("change", (e) => {
        state.relDensity = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const stgSel = ui.controlsEl.querySelector("#p11StageSel");
    const liqSel = ui.controlsEl.querySelector("#p11LiqSel");
    if (stgSel) stgSel.value = state.stage;
    if (liqSel) liqSel.value = String(state.relDensity);

    // R.D. Bottle & Stopper illustration on left
    const bx = 165;
    const by = 86;
    const bw = 96;
    const bh = 132;

    // Bottle body
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 18);
    ctx.stroke();

    // Stopper
    ctx.fillStyle = "#64748b";
    ctx.fillRect(bx + bw / 2 - 14, by - 20, 28, 22);

    // Fill level inside bottle
    if (state.stage === "water" || state.stage === "liquid") {
      ctx.fillStyle =
        state.stage === "water" ? "rgba(56, 189, 248, 0.35)" : "rgba(52, 211, 153, 0.35)";
      ctx.beginPath();
      ctx.roundRect(bx + 3, by + 22, bw - 6, bh - 25, 14);
      ctx.fill();
    }

    // Digital / Beam scale readout below bottle
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.fillRect(bx - 22, by + bh + 12, bw + 44, 34);
    ctx.strokeRect(bx - 22, by + bh + 12, bw + 44, 34);

    ctx.fillStyle = "#34d399";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${activeMassG.toFixed(2)} g`, bx + bw / 2, by + bh + 34);

    // Formula card on right
    const cardX = 365;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 485, 184);
    ctx.strokeRect(cardX, cardY, 485, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "සාපේක්ෂ ඝනත්ව බෝතල් ගණනය" : "R.D. BOTTLE CALCULATION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      `m1 (Empty) = ${state.bottleMassG.toFixed(2)} g  |  m2 (Water) = ${state.waterMassG.toFixed(2)} g  |  m3 (Liquid) = ${m3LiquidBottleG.toFixed(2)} g`,
      cardX + 16,
      cardY + 64
    );
    ctx.fillText(
      `Liquid Mass (m3 - m1) = ${liquidContentG.toFixed(2)} g  |  Water Mass (m2 - m1) = ${waterContentG.toFixed(2)} g`,
      cardX + 16,
      cardY + 94
    );

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Relative Density (RD) = (m3 - m1) / (m2 - m1) = ${computedRd.toFixed(3)}`, cardX + 16, cardY + 126);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "බෝතලය පිටත තෙතමනය හොඳින් පිස දමා මිනුම් ගන්න."
        : "Wipe the outside of the R.D. bottle completely dry before weighing.",
      cardX + 16,
      cardY + 160
    );
  }

  function onDragX(x, lang, ui) {
    const stages = ["empty", "water", "liquid"];
    const idx = Math.floor(clamp((x - 120) / 180, 0, 2.99));
    state.stage = stages[idx];
    const stgSel = ui.controlsEl.querySelector("#p11StageSel");
    if (stgSel) stgSel.value = state.stage;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
