window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p28"] = (function () {
  const state = {
    knownROhm: 10.0, // Known reference resistor R (Ohms) on left gap
    unknownXOhm: 14.5, // Unknown resistor X (Ohms) on right gap
    jockeyCm: 40.8 // Jockey balance position l (cm) along 100 cm wire (0 to 100 cm)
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

    // Balanced meter bridge condition: X / R = (100 - l_bal) / l_bal
    // => l_bal = 100 * R / (R + X)
    const lBalCm = (100 * state.knownROhm) / (state.knownROhm + state.unknownXOhm);
    const l = clamp(state.jockeyCm, 5, 95);
    const calcXOhm = (state.knownROhm * (100 - l)) / l;
    const isBalanced = Math.abs(l - lBalCm) < 0.8;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් Jockey ස්ථානය (l cm) වෙනස් කර ගැල්වනෝමීටර ශුන්‍ය උත්ක්‍රමණය (Null Point) සොයන්න"
        : "Drag on the canvas or use the slider to move jockey position l (cm) and find the null deflection point";
    ui.mainTitleEl.textContent =
      lang === "si" ? "අඥාත ප්‍රතිරෝධය (UNKNOWN X)" : "UNKNOWN RESISTANCE (X)";
    ui.mainValEl.textContent = isBalanced
      ? `${calcXOhm.toFixed(2)} Ω  (Balanced!)`
      : `${calcXOhm.toFixed(2)} Ω  (Null @ ${lBalCm.toFixed(1)} cm)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "Jockey දුර (LENGTH l)" : "JOCKEY LENGTH (l)"}</small>
        <strong>${l.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ඉතිරි කම්බි දිග (100 - l)" : "REMAINING (100 - l)"}</small>
        <strong>${(100 - l).toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සමතුලිත ලක්ෂ්‍යය" : "BALANCE POINT"}</small>
        <strong style="color:${isBalanced ? "#34d399" : "#fbbf24"}">${lBalCm.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p28Init) {
      ui.controlsEl.dataset.p28Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ප්‍රමිති ප්‍රතිරෝධය R" : "Standard Resistor R"}</span>
          <select id="p28RSel">
            <option value="5.0">R = 5.0 Ω</option>
            <option value="10.0" selected>R = 10.0 Ω</option>
            <option value="20.0">R = 20.0 Ω</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "Jockey ස්ථානය l (5 – 95 cm)" : "Jockey Position l (5 – 95 cm)"}</span>
          <input id="p28JSlider" type="range" min="5" max="95" step="0.5" value="${state.jockeyCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p28RSel").addEventListener("change", (e) => {
        state.knownROhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p28JSlider").addEventListener("input", (e) => {
        state.jockeyCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const rSel = ui.controlsEl.querySelector("#p28RSel");
    const jSlider = ui.controlsEl.querySelector("#p28JSlider");
    if (rSel) rSel.value = String(state.knownROhm);
    if (jSlider) jSlider.value = l;

    // Meter bridge wire & jockey schematic on left
    const wireStartX = 85;
    const wireLenPx = 280;
    const wireY = 178;

    // Left gap (R) & Right gap (X)
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(wireStartX + 18, 72, 82, 24);
    ctx.strokeRect(wireStartX + 180, 72, 82, 24);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`R=${state.knownROhm.toFixed(0)}Ω`, wireStartX + 59, 88);
    ctx.fillText(`X=?`, wireStartX + 221, 88);

    // 100 cm resistance wire
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(wireStartX, wireY);
    ctx.lineTo(wireStartX + wireLenPx, wireY);
    ctx.stroke();

    // Jockey marker along wire
    const jockeyX = wireStartX + (l / 100) * wireLenPx;
    ctx.strokeStyle = isBalanced ? "#34d399" : "#fbbf24";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(jockeyX, 122);
    ctx.lineTo(jockeyX, wireY);
    ctx.stroke();

    ctx.fillStyle = isBalanced ? "#34d399" : "#fbbf24";
    ctx.beginPath();
    ctx.arc(jockeyX, wireY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Galvanometer indicator box
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = isBalanced ? "#34d399" : "#64748b";
    ctx.fillRect(wireStartX + 115, 112, 50, 24);
    ctx.strokeRect(wireStartX + 115, 112, 50, 24);
    ctx.fillStyle = isBalanced ? "#34d399" : "#f1f5f9";
    ctx.font = "bold 11px monospace";
    ctx.fillText(isBalanced ? "0" : "G", wireStartX + 140, 128);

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
      lang === "si" ? "මීටර සේතු සමතුලිතතා සූත්‍රය" : "METER BRIDGE BALANCE FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("X = R · (100 - l) / l", cardX + 16, cardY + 62);
    ctx.fillText(`R = ${state.knownROhm.toFixed(1)} Ω  |  l = ${l.toFixed(1)} cm  |  (100 - l) = ${(100 - l).toFixed(1)} cm`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`X ≈ ${calcXOhm.toFixed(2)} Ω  (True X = ${state.unknownXOhm.toFixed(1)} Ω)`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ගැල්වනෝමීටර උත්ක්‍රමණය ශුන්‍ය වූ විට (Null point) අගය කියවන්න."
        : "Read X accurately when galvanometer deflection reaches zero (null point).",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const wireStartX = 85;
    const wireLenPx = 280;
    const ratio = clamp((x - wireStartX) / wireLenPx, 0.05, 0.95);
    state.jockeyCm = Math.round(ratio * 100 * 2) / 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
