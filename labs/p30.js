window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p30"] = (function () {
  const state = {
    emf1V: 1.50, // First cell EMF E1 (V), e.g., Leclanche / Dry cell
    emf2V: 1.08, // Second cell EMF E2 (V), e.g., Daniell cell
    wireLenCm: 100.0, // Potentiometer wire length (cm)
    driverDropV: 2.00 // Potential drop across full potentiometer wire (V)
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

    // Potential gradient k = V_wire / L (V/cm); balance length l = E / k
    const kVPerCm = state.driverDropV / state.wireLenCm;
    const l1Cm = clamp(state.emf1V / kVPerCm, 5, state.wireLenCm - 2);
    const l2Cm = clamp(state.emf2V / kVPerCm, 5, state.wireLenCm - 2);
    const ratioE1ToE2 = state.emf1V / (state.emf2V || 1);
    const ratioL1ToL2 = l1Cm / (l2Cm || 1);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර දෙවන කෝෂයේ වි.ගා.බ. (E2) වෙනස් කර සමතුලිත දිග (l1, l2) හා අනුපාතය බලන්න"
        : "Drag on the canvas or use controls to vary second cell EMF E2 and inspect balance lengths l1, l2 and their ratio";
    ui.mainTitleEl.textContent =
      lang === "si" ? "වි.ගා.බ. අනුපාතය (E1 / E2)" : "EMF RATIO (E1 / E2)";
    ui.mainValEl.textContent = `${ratioE1ToE2.toFixed(3)}  (l1/l2 = ${ratioL1ToL2.toFixed(3)})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "1 වන කෝෂය (l1 @ E1)" : "CELL 1 BALANCE (l1)"}</small>
        <strong>${l1Cm.toFixed(1)} cm (${state.emf1V.toFixed(2)} V)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "2 වන කෝෂය (l2 @ E2)" : "CELL 2 BALANCE (l2)"}</small>
        <strong>${l2Cm.toFixed(1)} cm (${state.emf2V.toFixed(2)} V)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "විභව අනුක්‍රමණය (k)" : "POTENTIAL GRADIENT (k)"}</small>
        <strong>${(kVPerCm * 100).toFixed(2)} V/m</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p30Init) {
      ui.controlsEl.dataset.p30Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "1 වන කෝෂය (E1)" : "First Cell EMF (E1)"}</span>
          <select id="p30E1Sel">
            <option value="1.50" selected>E1 = 1.50 V (Dry Cell)</option>
            <option value="1.20">E1 = 1.20 V (NiMH Cell)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "2 වන කෝෂය E2 (0.80 – 1.45 V)" : "Second Cell E2 (0.80 – 1.45 V)"}</span>
          <input id="p30E2Slider" type="range" min="0.80" max="1.45" step="0.02" value="${state.emf2V}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p30E1Sel").addEventListener("change", (e) => {
        state.emf1V = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p30E2Slider").addEventListener("input", (e) => {
        state.emf2V = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const e1Sel = ui.controlsEl.querySelector("#p30E1Sel");
    const e2Slider = ui.controlsEl.querySelector("#p30E2Slider");
    if (e1Sel) e1Sel.value = String(state.emf1V);
    if (e2Slider) e2Slider.value = state.emf2V;

    // Potentiometer balance comparison diagram on left
    const wireStartX = 85;
    const wireLenPx = 280;
    const wireY = 178;

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(wireStartX, wireY);
    ctx.lineTo(wireStartX + wireLenPx, wireY);
    ctx.stroke();

    const xL1 = wireStartX + (l1Cm / state.wireLenCm) * wireLenPx;
    const xL2 = wireStartX + (l2Cm / state.wireLenCm) * wireLenPx;

    // Marker for l1 (Cell 1)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xL1, 102);
    ctx.lineTo(xL1, wireY);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(xL1, wireY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Marker for l2 (Cell 2)
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(xL2, 132);
    ctx.lineTo(xL2, wireY);
    ctx.stroke();

    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(xL2, wireY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`l1=${l1Cm.toFixed(1)}cm`, xL1, 94);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`l2=${l2Cm.toFixed(1)}cm`, xL2, 124);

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
      lang === "si" ? "විභවමාන වි.ගා.බ. සැසඳුම් සූත්‍රය" : "POTENTIOMETER EMF COMPARISON",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("E1 / E2 = l1 / l2", cardX + 16, cardY + 62);
    ctx.fillText(`E1 = ${state.emf1V.toFixed(2)} V (l1 = ${l1Cm.toFixed(1)} cm)   |   E2 = ${state.emf2V.toFixed(2)} V (l2 = ${l2Cm.toFixed(1)} cm)`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Ratio E1 / E2 = ${ratioE1ToE2.toFixed(3)}   (l1 / l2 = ${ratioL1ToL2.toFixed(3)})`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ශුන්‍ය උත්ක්‍රමණයේදී කෝෂවලින් ධාරාවක් නොඇදෙන නිසා නිවැරදි වි.ගා.බ. ලැබේ."
        : "Zero current is drawn from the test cells at null balance, giving true EMFs.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const wireStartX = 85;
    const wireLenPx = 280;
    const ratio = clamp((x - wireStartX) / wireLenPx, 0.2, 0.75);
    const kVPerCm = state.driverDropV / state.wireLenCm;
    const l2Target = ratio * state.wireLenCm;
    state.emf2V = Math.round(clamp(l2Target * kVPerCm, 0.8, 1.45) * 50) / 50;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
