window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p29"] = (function () {
  const state = {
    balanceOpenCm: 62.0, // Balance length l1 (cm) on open circuit (key K2 open)
    loadROhm: 8.0, // Shunt load resistor R (Ohms) connected across test cell with K2 closed
    internalROhm: 1.5, // True internal resistance r (Ohms) of test cell
    wireLenCm: 100.0 // Total potentiometer wire length (cm)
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

    // E / V_terminal = l1 / l2  =>  (E - I*r) / E = l2 / l1
    // Since I = E / (R + r),  l2 / l1 = R / (R + r)  =>  l2 = l1 * R / (R + r)
    const l1 = clamp(state.balanceOpenCm, 20, 95);
    const rLoad = Math.max(1.0, state.loadROhm);
    const l2Closed = l1 * (rLoad / (rLoad + state.internalROhm));
    const calcInternalROhm = rLoad * ((l1 - l2Closed) / Math.max(0.5, l2Closed));

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර විවෘත පරිපථ සමතුලිත දිග (l1) හා පූරණ ප්‍රතිරෝධය (R) අනුව අභ්‍යන්තර ප්‍රතිරෝධය (r) බලන්න"
        : "Drag on the canvas or use controls to vary open-circuit balance length l1 and shunt resistance R to inspect internal resistance r";
    ui.mainTitleEl.textContent =
      lang === "si" ? "අභ්‍යන්තර ප්‍රතිරෝධය (INTERNAL r)" : "INTERNAL RESISTANCE (r)";
    ui.mainValEl.textContent = `${calcInternalROhm.toFixed(2)} Ω  (l2 = ${l2Closed.toFixed(1)} cm)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "විවෘත සමතුලිත දිග (l1)" : "OPEN BALANCE (l1)"}</small>
        <strong>${l1.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සංවෘත සමතුලිත දිග (l2)" : "CLOSED BALANCE (l2)"}</small>
        <strong>${l2Closed.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "පූරණ ප්‍රතිරෝධය (R)" : "SHUNT LOAD (R)"}</small>
        <strong>${rLoad.toFixed(1)} Ω</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p29Init) {
      ui.controlsEl.dataset.p29Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "පූරණ ප්‍රතිරෝධය R" : "Shunt Resistance R"}</span>
          <select id="p29RSel">
            <option value="4.0">R = 4.0 Ω</option>
            <option value="8.0" selected>R = 8.0 Ω</option>
            <option value="12.0">R = 12.0 Ω</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "සමතුලිත දිග l1 (25 – 90 cm)" : "Open Length l1 (25 – 90 cm)"}</span>
          <input id="p29L1Slider" type="range" min="25" max="90" step="1" value="${state.balanceOpenCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p29RSel").addEventListener("change", (e) => {
        state.loadROhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p29L1Slider").addEventListener("input", (e) => {
        state.balanceOpenCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const rSel = ui.controlsEl.querySelector("#p29RSel");
    const l1Slider = ui.controlsEl.querySelector("#p29L1Slider");
    if (rSel) rSel.value = String(state.loadROhm);
    if (l1Slider) l1Slider.value = l1;

    // Potentiometer wire & balance lengths schematic on left
    const wireStartX = 85;
    const wireLenPx = 280;
    const wireY = 178;

    // Potentiometer wire
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(wireStartX, wireY);
    ctx.lineTo(wireStartX + wireLenPx, wireY);
    ctx.stroke();

    // Open-circuit balance point l1 marker
    const xL1 = wireStartX + (l1 / 100) * wireLenPx;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xL1, 105);
    ctx.lineTo(xL1, wireY);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(xL1, wireY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Closed-shunt balance point l2 marker
    const xL2 = wireStartX + (l2Closed / 100) * wireLenPx;
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(xL2, 132);
    ctx.lineTo(xL2, wireY);
    ctx.stroke();

    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(xL2, wireY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Labels for l1 and l2
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`l1=${l1.toFixed(0)}cm`, xL1, 96);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`l2=${l2Closed.toFixed(1)}cm`, xL2, 124);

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
      lang === "si" ? "විභවමාන අභ්‍යන්තර ප්‍රතිරෝධ සූත්‍රය" : "POTENTIOMETER INTERNAL RESISTANCE",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("r = R · (l1 - l2) / l2", cardX + 16, cardY + 62);
    ctx.fillText(`l1 = ${l1.toFixed(1)} cm  |  l2 = ${l2Closed.toFixed(1)} cm  |  R = ${rLoad.toFixed(1)} Ω`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Internal Resistance r ≈ ${calcInternalROhm.toFixed(2)} Ω`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "කෝෂයට සමාන්තරව R සම්බන්ධ කළ විට අග්‍ර විභව අන්තරය (V) අඩු වේ."
        : "Shunting the cell with R lowers terminal p.d., shifting balance from l1 to l2.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const wireStartX = 85;
    const wireLenPx = 280;
    const ratio = clamp((x - wireStartX) / wireLenPx, 0.25, 0.9);
    state.balanceOpenCm = Math.round(ratio * 100);
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
