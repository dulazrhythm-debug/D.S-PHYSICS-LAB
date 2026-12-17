window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p42"] = (function () {
  const state = {
    primaryV: 230.0, // Primary AC RMS voltage V_p (V)
    primaryTurns: 500, // Primary coil turns N_p
    secondaryTurns: 1000, // Secondary coil turns N_s (100 to 2000)
    loadROhm: 1000.0 // Secondary load resistance R_L (Ohms)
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

    const np = Math.max(50, state.primaryTurns);
    const ns = clamp(state.secondaryTurns, 100, 2000);
    const vp = state.primaryV;
    const rl = Math.max(50, state.loadROhm);

    // Ideal transformer relations: V_s / V_p = N_s / N_p ; I_p / I_s = N_s / N_p
    const turnsRatio = ns / np;
    const vs = vp * turnsRatio;
    const isAmp = vs / rl;
    const ipAmp = isAmp * turnsRatio;
    const powerW = vs * isAmp;

    const modeLabel =
      ns > np
        ? lang === "si"
          ? "ඉහළ නංවන (Step-Up)"
          : "Step-Up"
        : ns < np
        ? lang === "si"
          ? "පහත හෙළන (Step-Down)"
          : "Step-Down"
        : lang === "si"
        ? "1:1 සමාන (Isolation)"
        : "1:1 Ratio";

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර ද්විතීයික පොට ගණන (N_s) සහ ප්‍රාථමික වෝල්ටීයතාව (V_p) අනුව V_s හා ධාරා බලන්න"
        : "Drag on the canvas or use controls to vary secondary turns N_s and primary voltage V_p to inspect V_s and currents";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ද්විතීයික වෝල්ටීයතාව (SECONDARY V_s)" : "SECONDARY VOLTAGE (V_s)";
    ui.mainValEl.textContent = `${vs.toFixed(1)} V  (${modeLabel})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "පොට අනුපාතය (N_s / N_p)" : "TURNS RATIO (N_s/N_p)"}</small>
        <strong style="color:#34d399">${turnsRatio.toFixed(2)}×</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ද්විතීයික ධාරාව (I_s)" : "SECONDARY (I_s)"}</small>
        <strong>${(isAmp * 1000).toFixed(0)} mA</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රාථමික ධාරාව (I_p)" : "PRIMARY (I_p)"}</small>
        <strong>${(ipAmp * 1000).toFixed(0)} mA</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p42Init) {
      ui.controlsEl.dataset.p42Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ප්‍රාථමික වෝල්ටීයතාව (V_p)" : "Primary Voltage (V_p)"}</span>
          <select id="p42VpSel">
            <option value="120">V_p = 120 V</option>
            <option value="230" selected>V_p = 230 V</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "ද්විතීයික පොට N_s (100 – 2000)" : "Secondary Turns N_s (100 – 2000)"}</span>
          <input id="p42NsSlider" type="range" min="100" max="2000" step="50" value="${state.secondaryTurns}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p42VpSel").addEventListener("change", (e) => {
        state.primaryV = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p42NsSlider").addEventListener("input", (e) => {
        state.secondaryTurns = parseInt(e.target.value, 10);
        ui.redraw();
      });
    }

    const vpSel = ui.controlsEl.querySelector("#p42VpSel");
    const nsSlider = ui.controlsEl.querySelector("#p42NsSlider");
    if (vpSel) vpSel.value = String(vp);
    if (nsSlider) nsSlider.value = ns;

    // Laminated core & primary/secondary winding bars on left
    const coreX = 185;
    const coreY = 66;
    const coreW = 120;
    const coreH = 164;

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 10;
    ctx.strokeRect(coreX, coreY, coreW, coreH);

    // Primary coil indicator (left limb)
    const pBarH = clamp((np / 1000) * 110, 24, 115);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(coreX - 16, coreY + (coreH - pBarH) / 2, 22, pBarH);

    // Secondary coil indicator (right limb)
    const sBarH = clamp((ns / 2000) * 120, 20, 125);
    ctx.fillStyle = "#34d399";
    ctx.fillRect(coreX + coreW - 6, coreY + (coreH - sBarH) / 2, 22, sBarH);

    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`N_p=${np}`, coreX - 5, coreY - 12);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`N_s=${ns}`, coreX + coreW + 5, coreY - 12);

    // Formula summary card on right
    const cardX = 415;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 440, 184);
    ctx.strokeRect(cardX, cardY, 440, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "ට්‍රාන්ස්ෆෝමර පරිවර්තන සූත්‍රය" : "TRANSFORMER EQUATIONS",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("V_s / V_p = N_s / N_p   |   I_p / I_s = N_s / N_p", cardX + 16, cardY + 62);
    ctx.fillText(`V_p = ${vp.toFixed(0)} V  |  N_p = ${np}  |  N_s = ${ns}`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`V_s = ${vs.toFixed(1)} V   |   Load Power ≈ ${powerW.toFixed(1)} W`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ආදර්ශ ට්‍රාන්ස්ෆෝමරයක වෝල්ටීයතාව ඉහළ යන විට ධාරාව අනුරූපව අඩු වේ."
        : "In an ideal transformer, stepping up voltage steps down current proportionally.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 110) / 260, 0, 1);
    state.secondaryTurns = Math.round(clamp(100 + ratio * 1900, 100, 2000) / 50) * 50;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
