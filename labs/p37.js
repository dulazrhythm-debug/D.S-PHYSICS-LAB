window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p37"] = (function () {
  const state = {
    mode: "inverting", // "inverting" (Gain = -Rf / Rin) or "non-inverting" (Gain = 1 + Rf / Rin)
    feedbackRKOhm: 20.0, // Feedback resistor R_f (kOhm)
    inputRKOhm: 10.0, // Input resistor R_in (kOhm)
    inputVoltageV: 1.5, // Input signal voltage V_in (-3.0 V to +3.0 V)
    railVoltageV: 12.0 // Saturation rail limit (+/- V_sat)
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

    const isInv = state.mode === "inverting";
    const rf = Math.max(1.0, state.feedbackRKOhm);
    const rin = Math.max(1.0, state.inputRKOhm);
    const vin = clamp(state.inputVoltageV, -3.0, 3.0);
    const vsat = state.railVoltageV;

    // Ideal closed-loop voltage gain A_v
    const gain = isInv ? -(rf / rin) : 1 + rf / rin;
    const rawVout = gain * vin;
    const vout = clamp(rawVout, -vsat, vsat);
    const isClipped = Math.abs(rawVout) > vsat;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර යෙදවුම් වෝල්ටීයතාව (V_in), R_f හා මාදිලිය අනුව ප්‍රතිදාන වෝල්ටීයතාව (V_out) සහ ලාභය බලන්න"
        : "Drag on the canvas or use controls to vary V_in, R_f, and amplifier mode to inspect output V_out and gain";
    ui.mainTitleEl.textContent =
      lang === "si"
        ? isInv
          ? "ප්‍රතිවර්තක වර්ධක ප්‍රතිදානය (V_out)"
          : "ප්‍රතිවර්තන නොවන ප්‍රතිදානය (V_out)"
        : isInv
        ? "INVERTING OP-AMP OUTPUT (V_out)"
        : "NON-INVERTING OP-AMP OUTPUT (V_out)";
    ui.mainValEl.textContent = `${vout.toFixed(2)} V  (Gain = ${gain.toFixed(2)}×)${isClipped ? " [SAT]" : ""}`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "යෙදවුම (INPUT V_in)" : "INPUT (V_in)"}</small>
        <strong>${vin.toFixed(2)} V</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "වෝල්ටීයතා ලාභය (GAIN A_v)" : "VOLTAGE GAIN (A_v)"}</small>
        <strong style="color:#34d399">${gain.toFixed(2)}×</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රතිරෝධක අනුපාතය (R_f / R_in)" : "RESISTOR RATIO (R_f/R_in)"}</small>
        <strong>${(rf / rin).toFixed(2)}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p37Init) {
      ui.controlsEl.dataset.p37Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "වර්ධක මාදිලිය" : "Op-Amp Mode"}</span>
          <select id="p37ModeSel">
            <option value="inverting" selected>Inverting (A_v = -R_f / R_in)</option>
            <option value="non-inverting">Non-Inverting (A_v = 1 + R_f / R_in)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "ප්‍රතිපෝෂණ R_f (kΩ)" : "Feedback R_f (kΩ)"}</span>
          <select id="p37RfSel">
            <option value="10">R_f = 10 kΩ</option>
            <option value="20" selected>R_f = 20 kΩ</option>
            <option value="40">R_f = 40 kΩ</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "යෙදවුම V_in (-3.0 to +3.0 V)" : "Input V_in (-3.0 to +3.0 V)"}</span>
          <input id="p37VinSlider" type="range" min="-3" max="3" step="0.1" value="${state.inputVoltageV}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p37ModeSel").addEventListener("change", (e) => {
        state.mode = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p37RfSel").addEventListener("change", (e) => {
        state.feedbackRKOhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p37VinSlider").addEventListener("input", (e) => {
        state.inputVoltageV = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p37ModeSel");
    const rfSel = ui.controlsEl.querySelector("#p37RfSel");
    const vinSlider = ui.controlsEl.querySelector("#p37VinSlider");
    if (mSel) mSel.value = state.mode;
    if (rfSel) rfSel.value = String(state.feedbackRKOhm);
    if (vinSlider) vinSlider.value = vin;

    // Op-amp triangle schematic on left
    const triX = 175;
    const triTopY = 82;
    const triBotY = 214;
    const triTipX = 295;
    const triMidY = (triTopY + triBotY) / 2;

    // Input wire on left
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(75, isInv ? triMidY - 24 : triMidY + 24);
    ctx.lineTo(triX, isInv ? triMidY - 24 : triMidY + 24);
    ctx.stroke();

    // Op-amp triangle body
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(triX, triTopY);
    ctx.lineTo(triTipX, triMidY);
    ctx.lineTo(triX, triBotY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inverting (-) and Non-inverting (+) signs
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "left";
    ctx.fillText("-", triX + 10, triMidY - 19);
    ctx.fillText("+", triX + 10, triMidY + 29);

    // Feedback resistor bridge above triangle
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(triX - 25, triMidY - 24);
    ctx.lineTo(triX - 25, 58);
    ctx.lineTo(triTipX + 45, 58);
    ctx.lineTo(triTipX + 45, triMidY);
    ctx.stroke();

    // Output wire to right
    ctx.strokeStyle = isClipped ? "#fbbf24" : "#34d399";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(triTipX, triMidY);
    ctx.lineTo(395, triMidY);
    ctx.stroke();

    // Formula summary card on right
    const cardX = 425;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 430, 184);
    ctx.strokeRect(cardX, cardY, 430, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(
      lang === "si" ? "ක්‍රියාකාරී වර්ධක සමීකරණය" : "OP-AMP CLOSED-LOOP GAIN",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      isInv ? "Inverting: V_out = -(R_f / R_in) · V_in" : "Non-Inverting: V_out = (1 + R_f / R_in) · V_in",
      cardX + 16,
      cardY + 62
    );
    ctx.fillText(`R_f = ${rf.toFixed(0)} kΩ  |  R_in = ${rin.toFixed(0)} kΩ  |  V_in = ${vin.toFixed(2)} V`, cardX + 16, cardY + 92);

    ctx.fillStyle = isClipped ? "#fbbf24" : "#34d399";
    ctx.fillText(`Gain A_v = ${gain.toFixed(2)}×   |   V_out = ${vout.toFixed(2)} V`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ප්‍රතිවර්තක මාදිලියේදී සංඥාවේ කලාව 180° කින් මාරු වේ."
        : "Inverting mode shifts signal phase by 180°; non-inverting preserves phase.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 80) / 310, 0, 1);
    state.inputVoltageV = Math.round((-3 + ratio * 6) * 10) / 10;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
