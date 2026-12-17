window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p31"] = (function () {
  const MU_0 = 4 * Math.PI * 1e-7; // Permeability of free space (T·m/A)

  const state = {
    currentA: 0.25, // Coil current I (A)
    turnsN: 20, // Number of turns N in coil
    coilRadiusM: 0.10, // Mean radius R of circular coil (m)
    earthBhMicroT: 38.0 // Horizontal component of Earth's magnetic field B_H (microtesla)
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

    // Magnetic field at center of circular coil: B_c = (mu_0 * N * I) / (2 * R)
    const coilFieldT = (MU_0 * state.turnsN * state.currentA) / (2 * state.coilRadiusM);
    const coilFieldMicroT = coilFieldT * 1e6;

    // Tangent law: B_c = B_H * tan(theta)  =>  tan(theta) = B_c / B_H
    const tanTheta = coilFieldMicroT / (state.earthBhMicroT || 1);
    const thetaRad = Math.atan(tanTheta);
    const thetaDeg = (thetaRad * 180) / Math.PI;

    // Inferred B_H from formula: B_H = (mu_0 * N * I) / (2 * R * tan(theta))
    const calcBhMicroT =
      tanTheta > 1e-6 ? coilFieldMicroT / tanTheta : state.earthBhMicroT;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර දඟර ධාරාව (I) හා පොට ගණන (N) අනුව උත්ක්‍රමණ කෝණය (θ) සහ B_H බලන්න"
        : "Drag on the canvas or use controls to vary coil current I and turns N to inspect deflection angle θ and B_H";
    ui.mainTitleEl.textContent =
      lang === "si" ? "උත්ක්‍රමණ කෝණය (DEFLECTION θ)" : "DEFLECTION ANGLE (θ)";
    ui.mainValEl.textContent = `${thetaDeg.toFixed(1)}°  (tan θ = ${tanTheta.toFixed(3)})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "දඟර චුම්බක ක්ෂේත්‍රය (B_c)" : "COIL FIELD (B_c)"}</small>
        <strong>${coilFieldMicroT.toFixed(1)} µT</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "තිරස් සංරචකය (B_H)" : "HORIZONTAL B_H"}</small>
        <strong>${calcBhMicroT.toFixed(1)} µT</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ධාරාව (CURRENT I)" : "CURRENT (I)"}</small>
        <strong>${state.currentA.toFixed(2)} A (${state.turnsN} turns)</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p31Init) {
      ui.controlsEl.dataset.p31Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "දඟර පොට ගණන (N)" : "Coil Turns (N)"}</span>
          <select id="p31NSel">
            <option value="10">N = 10 turns</option>
            <option value="20" selected>N = 20 turns</option>
            <option value="50">N = 50 turns</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "ධාරාව I (0.05 – 0.60 A)" : "Current I (0.05 – 0.60 A)"}</span>
          <input id="p31ISlider" type="range" min="0.05" max="0.60" step="0.01" value="${state.currentA}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p31NSel").addEventListener("change", (e) => {
        state.turnsN = parseInt(e.target.value, 10);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p31ISlider").addEventListener("input", (e) => {
        state.currentA = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const nSel = ui.controlsEl.querySelector("#p31NSel");
    const iSlider = ui.controlsEl.querySelector("#p31ISlider");
    if (nSel) nSel.value = String(state.turnsN);
    if (iSlider) iSlider.value = state.currentA;

    // Compass & coil plane schematic on left
    const cx = 230;
    const cy = 148;
    const compassR = 66;

    // Coil vertical plane reference line (magnetic meridian)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 82);
    ctx.lineTo(cx, cy + 82);
    ctx.stroke();

    // Compass dial
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, compassR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Deflected magnetic needle at angle theta from meridian
    const needleAngle = -Math.PI / 2 + thetaRad;
    const nLen = compassR - 10;
    const nx = cx + nLen * Math.cos(needleAngle);
    const ny = cy + nLen * Math.sin(needleAngle);
    const tx = cx - nLen * Math.cos(needleAngle);
    const ty = cy - nLen * Math.sin(needleAngle);

    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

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
      lang === "si" ? "ස්පර්ශක ගැල්වනෝමීටර සූත්‍රය" : "TANGENT GALVANOMETER LAW",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("B_c = (μ₀ · N · I) / (2 · R) = B_H · tan(θ)", cardX + 16, cardY + 62);
    ctx.fillText(`N = ${state.turnsN}  |  R = ${state.coilRadiusM.toFixed(2)} m  |  I = ${state.currentA.toFixed(2)} A`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`θ = ${thetaDeg.toFixed(1)}°   |   B_H ≈ ${calcBhMicroT.toFixed(1)} µT`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "දඟරය චුම්බක යාම්‍යෝත්තර තලයේ තබා tan(θ) ට එරෙහිව I ප්‍රස්තාර ගන්න."
        : "Align coil plane with magnetic meridian and plot I vs tan(θ) to find B_H.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 130) / 220, 0, 1);
    state.currentA = Math.round(clamp(0.05 + ratio * 0.55, 0.05, 0.6) * 100) / 100;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
