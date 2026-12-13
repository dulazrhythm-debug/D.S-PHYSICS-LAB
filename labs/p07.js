window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p07"] = (function () {
  const state = {
    trolleyMassKg: 1.0, // Mass M on track
    hangerMassKg: 0.25, // Hanging mass m
    frictionN: 0.2 // Constant opposing friction f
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

    const g = 9.81;
    const totalMass = state.trolleyMassKg + state.hangerMassKg;
    const pullForceN = state.hangerMassKg * g;
    const netForceN = Math.max(0, pullForceN - state.frictionN);
    const accelMs2 = netForceN / totalMass;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් එල්ලෙන ස්කන්ධය (m) වෙනස් කර ත්වරණය (a) බලන්න"
        : "Drag on the canvas or use the slider to vary hanging mass m and observe acceleration a";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ත්වරණය (ACCELERATION a)" : "ACCELERATION (a)";
    ui.mainValEl.textContent = `${accelMs2.toFixed(2)} m/s²`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ඇදීමේ බලය (mg)" : "PULL FORCE (mg)"}</small>
        <strong>${pullForceN.toFixed(2)} N</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ශුද්ධ බලය (F_net)" : "NET FORCE (F_net)"}</small>
        <strong>${netForceN.toFixed(2)} N</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "මුළු ස්කන්ධය (M + m)" : "TOTAL MASS (M + m)"}</small>
        <strong>${totalMass.toFixed(2)} kg</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p07Init) {
      ui.controlsEl.dataset.p07Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ට්‍රොලි ස්කන්ධය M (kg)" : "Trolley Mass M (kg)"}</span>
          <select id="p07MassMSel">
            <option value="0.5">0.50 kg</option>
            <option value="1.0" selected>1.00 kg</option>
            <option value="1.5">1.50 kg</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "එල්ලෙන ස්කන්ධය m (0.05 – 1.00 kg)" : "Hanging Mass m (0.05 – 1.00 kg)"}</span>
          <input id="p07MassMSlider" type="range" min="0.05" max="1.0" step="0.05" value="${state.hangerMassKg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p07MassMSel").addEventListener("change", (e) => {
        state.trolleyMassKg = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p07MassMSlider").addEventListener("input", (e) => {
        state.hangerMassKg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const slider = ui.controlsEl.querySelector("#p07MassMSlider");
    if (slider) slider.value = state.hangerMassKg;

    // Track & pulley diagram on left
    const trackX = 95;
    const trackY = 125;
    const trackW = 340;
    const pulleyX = trackX + trackW;

    // Horizontal bench/track
    ctx.fillStyle = "#334155";
    ctx.fillRect(trackX, trackY, trackW, 12);

    // Pulley wheel
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pulleyX + 12, trackY + 6, 14, 0, Math.PI * 2);
    ctx.stroke();

    // Trolley position along track
    const trolleyOffset = clamp((state.hangerMassKg - 0.05) * 240, 15, 250);
    const tx = trackX + trolleyOffset;

    ctx.fillStyle = "rgba(56, 189, 248, 0.3)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.fillRect(tx, trackY - 34, 68, 34);
    ctx.strokeRect(tx, trackY - 34, 68, 34);

    // String & hanging mass
    const hangDrop = clamp(45 + state.hangerMassKg * 110, 50, 160);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx + 68, trackY - 17);
    ctx.lineTo(pulleyX + 26, trackY + 6);
    ctx.lineTo(pulleyX + 26, trackY + 6 + hangDrop);
    ctx.stroke();

    const massBoxH = clamp(16 + state.hangerMassKg * 26, 18, 42);
    ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
    ctx.strokeStyle = "#34d399";
    ctx.fillRect(pulleyX + 12, trackY + 6 + hangDrop, 28, massBoxH);
    ctx.strokeRect(pulleyX + 12, trackY + 6 + hangDrop, 28, massBoxH);

    // Readout summary box on right
    const boxX = 505;
    const boxY = 56;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(boxX, boxY, 355, 188);
    ctx.strokeRect(boxX, boxY, 355, 188);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "නිව්ටන්ගේ II නියමය (F_net = (M + m)a)" : "NEWTON'S SECOND LAW",
      boxX + 16,
      boxY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Pull F = mg = ${pullForceN.toFixed(2)} N  |  f = ${state.frictionN.toFixed(2)} N`, boxX + 16, boxY + 64);
    ctx.fillText(`Total Mass (M + m) = ${totalMass.toFixed(2)} kg`, boxX + 16, boxY + 94);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Acceleration a = ${accelMs2.toFixed(3)} m/s²`, boxX + 16, boxY + 126);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "පහත වගුවේ F සහ a අගයන් යොදා ප්‍රස්තාරය අඳින්න."
        : "Enter F and a pairs in the table below to plot.",
      boxX + 16,
      boxY + 162
    );
  }

  function onDragX(x, lang, ui) {
    const trackX = 95;
    const ratio = clamp((x - trackX) / 340, 0, 1);
    state.hangerMassKg = Math.round(clamp(0.05 + ratio * 0.95, 0.05, 1.0) * 20) / 20;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
