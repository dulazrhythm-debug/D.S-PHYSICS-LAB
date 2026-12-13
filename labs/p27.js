window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p27"] = (function () {
  const state = {
    voltageV: 6.0, // Applied potential difference V (0.5 V to 12.0 V)
    resistanceOhm: 12.0 // Test wire resistance R (Ohms)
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

    // Ohm's law: I = V / R
    const rOhm = Math.max(1.0, state.resistanceOhm);
    const currentA = state.voltageV / rOhm;
    const powerW = state.voltageV * currentA;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර විභව අන්තරය (V) හා ප්‍රතිරෝධය (R) අනුව ධාරාව (I) බලන්න"
        : "Drag on the canvas or use controls to vary voltage V and resistance R to inspect current I";
    ui.mainTitleEl.textContent =
      lang === "si" ? "පරිපථ ධාරාව (CURRENT I)" : "CIRCUIT CURRENT (I)";
    ui.mainValEl.textContent = `${currentA.toFixed(3)} A  (${(currentA * 1000).toFixed(0)} mA)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "වෝල්ටීයතාව (VOLTAGE V)" : "VOLTAGE (V)"}</small>
        <strong>${state.voltageV.toFixed(1)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රතිරෝධය (RESISTANCE R)" : "RESISTANCE (R)"}</small>
        <strong>${rOhm.toFixed(1)} Ω</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ක්ෂය වන ක්ෂමතාව (P = V·I)" : "POWER (P = V·I)"}</small>
        <strong>${powerW.toFixed(2)} W</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p27Init) {
      ui.controlsEl.dataset.p27Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "කම්බි ප්‍රතිරෝධය R" : "Wire Resistance R"}</span>
          <select id="p27RSel">
            <option value="6.0">R = 6.0 Ω</option>
            <option value="12.0" selected>R = 12.0 Ω</option>
            <option value="24.0">R = 24.0 Ω</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "වෝල්ටීයතාව V (0.5 – 12.0 V)" : "Voltage V (0.5 – 12.0 V)"}</span>
          <input id="p27VSlider" type="range" min="0.5" max="12" step="0.5" value="${state.voltageV}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p27RSel").addEventListener("change", (e) => {
        state.resistanceOhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p27VSlider").addEventListener("input", (e) => {
        state.voltageV = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const rSel = ui.controlsEl.querySelector("#p27RSel");
    const vSlider = ui.controlsEl.querySelector("#p27VSlider");
    if (rSel) rSel.value = String(state.resistanceOhm);
    if (vSlider) vSlider.value = state.voltageV;

    // Circuit loop schematic on left
    const loopX = 95;
    const loopY = 62;
    const loopW = 260;
    const loopH = 165;

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(loopX, loopY, loopW, loopH);

    // DC source mark on left edge
    ctx.fillStyle = "#081224";
    ctx.fillRect(loopX - 8, loopY + 58, 16, 48);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(loopX - 14, loopY + 74);
    ctx.lineTo(loopX + 14, loopY + 74);
    ctx.moveTo(loopX - 8, loopY + 90);
    ctx.lineTo(loopX + 8, loopY + 90);
    ctx.stroke();

    // Resistor block on top edge
    const resX = loopX + 95;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.fillRect(resX, loopY - 12, 70, 24);
    ctx.strokeRect(resX, loopY - 12, 70, 24);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${rOhm.toFixed(0)} Ω`, resX + 35, loopY + 4);

    // Ammeter circle on bottom edge
    const ammX = loopX + 130;
    const ammY = loopY + loopH;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(ammX, ammY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("A", ammX, ammY + 4);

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
      lang === "si" ? "ඕම්ගේ නියමය (V = I · R)" : "OHM'S LAW (V = I · R)",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Voltage V = ${state.voltageV.toFixed(1)} V   |   Resistance R = ${rOhm.toFixed(1)} Ω`, cardX + 16, cardY + 64);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`Current I = V / R = ${currentA.toFixed(3)} A`, cardX + 16, cardY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "නියත උෂ්ණත්වයේදී I ට එරෙහිව V ප්‍රස්තාරයේ අනුක්‍රමණය = R වේ."
        : "At constant temperature, gradient of (V vs I) gives resistance R.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "තාපනය නිසා උෂ්ණත්වය ඉහළ ගියහොත් ප්‍රතිරෝධය වෙනස් විය හැක."
        : "Heating can raise wire temperature and alter resistance during measurements.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 95) / 260, 0, 1);
    state.voltageV = Math.round(clamp(0.5 + ratio * 11.5, 0.5, 12.0) * 2) / 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
