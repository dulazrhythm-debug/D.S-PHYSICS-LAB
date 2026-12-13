window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p16"] = (function () {
  const state = {
    lengthCm: 50, // Resonating wire length l between bridges (20 cm to 80 cm)
    tensionN: 40, // Wire tension T (N)
    massPerUnitLenKgM: 0.0025 // Linear mass density m (kg/m)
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

    // f = (1 / (2 * l)) * sqrt(T / m)  with l in meters
    const lenM = Math.max(0.05, state.lengthCm / 100);
    const freqHz = (1 / (2 * lenM)) * Math.sqrt(state.tensionN / state.massPerUnitLenKgM);
    const invLenM = 1 / lenM;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් සේතු අතර දිග (l) වෙනස් කර සංඛ්‍යාතය (f) හා 1/l අගයන් Auto-Graph වගුවට ඇතුළත් කරන්න"
        : "Drag on the canvas or use the slider to vary bridge length l, read frequency f and 1/l, and log into the graph table";
    ui.mainTitleEl.textContent =
      lang === "si" ? "අනුනාද සංඛ්‍යාතය (FREQUENCY f)" : "RESONANT FREQUENCY (f)";
    ui.mainValEl.textContent = `${freqHz.toFixed(1)} Hz`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "කම්බි දිග (LENGTH l)" : "WIRE LENGTH (l)"}</small>
        <strong>${state.lengthCm.toFixed(0)} cm (${lenM.toFixed(2)} m)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "විලෝම දිග (1 / l)" : "INVERSE LENGTH (1/l)"}</small>
        <strong>${invLenM.toFixed(2)} m⁻¹</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ආතතිය (TENSION T)" : "TENSION (T)"}</small>
        <strong>${state.tensionN.toFixed(0)} N</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p16Init) {
      ui.controlsEl.dataset.p16Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "කම්බි ආතතිය T (N)" : "Wire Tension T (N)"}</span>
          <select id="p16TensSel">
            <option value="25">25 N (Light Load)</option>
            <option value="40" selected>40 N (Standard Load)</option>
            <option value="64">64 N (Heavy Load)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "සේතු දිග l (20 – 80 cm)" : "Bridge Length l (20 – 80 cm)"}</span>
          <input id="p16LenSlider" type="range" min="20" max="80" step="2" value="${state.lengthCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p16TensSel").addEventListener("change", (e) => {
        state.tensionN = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p16LenSlider").addEventListener("input", (e) => {
        state.lengthCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const tSel = ui.controlsEl.querySelector("#p16TensSel");
    const lSlider = ui.controlsEl.querySelector("#p16LenSlider");
    if (tSel) tSel.value = String(state.tensionN);
    if (lSlider) lSlider.value = state.lengthCm;

    // Sonometer soundbox & bridges schematic on left
    const boxX = 85;
    const boxY = 148;
    const boxW = 290;
    const boxH = 42;
    const wireY = boxY - 12;

    // Soundbox
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Fixed bridge & movable bridge
    const b1X = boxX + 28;
    const spanPx = clamp((state.lengthCm / 80) * 210, 50, 215);
    const b2X = b1X + spanPx;

    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(b1X - 4, wireY, 8, 12);
    ctx.fillRect(b2X - 4, wireY, 8, 12);

    // Vibrating fundamental loop envelope between b1X and b2X
    const ampPx = clamp(18 - state.lengthCm * 0.12, 6, 16);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boxX + 10, wireY);
    ctx.lineTo(b1X, wireY);
    for (let px = 0; px <= spanPx; px += 4) {
      const env = Math.sin((Math.PI * px) / spanPx);
      ctx.lineTo(b1X + px, wireY - env * ampPx);
    }
    ctx.lineTo(boxX + boxW + 25, wireY);
    ctx.stroke();

    ctx.beginPath();
    for (let px = 0; px <= spanPx; px += 4) {
      const env = Math.sin((Math.PI * px) / spanPx);
      const yPt = wireY + env * ampPx;
      if (px === 0) ctx.moveTo(b1X + px, yPt);
      else ctx.lineTo(b1X + px, yPt);
    }
    ctx.stroke();

    // Formula summary card on right
    const cardX = 430;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 425, 184);
    ctx.strokeRect(cardX, cardY, 425, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "ස්වරමාන සූත්‍රය (f = (1/2l)√(T/m))" : "SONOMETER FUNDAMENTAL LAW",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Length l = ${lenM.toFixed(2)} m  |  1/l = ${invLenM.toFixed(2)} m⁻¹`, cardX + 16, cardY + 64);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`Resonant Frequency f = ${freqHz.toFixed(1)} Hz`, cardX + 16, cardY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "1/l ට එරෙහිව f ප්‍රස්තාරය මූලය හරහා යන සරල රේඛාවකි."
        : "Graph of f vs (1/l) gives a straight line through the origin.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "අනුක්‍රමණය (Slope) = ½ √(T / m) වේ."
        : "Gradient of (f vs 1/l) equals ½ √(T / m).",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const b1X = 113;
    const ratio = clamp((x - b1X) / 215, 0, 1);
    state.lengthCm = Math.round(clamp(20 + ratio * 60, 20, 80) / 2) * 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
