window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p26"] = (function () {
  const state = {
    objFocalCm: 60.0, // Objective lens focal length f_o (cm)
    eyeFocalCm: 5.0, // Eyepiece focal length f_e (cm)
    nearPointCm: 25.0, // Least distance of distinct vision D (cm)
    mode: "infinity" // "infinity" (normal adjustment: M = f_o / f_e, L = f_o + f_e) or "near" (M = (f_o / f_e)*(1 + f_e / D))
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

    const fo = state.objFocalCm;
    const fe = state.eyeFocalCm;
    const d = state.nearPointCm;
    const isNormal = state.mode === "infinity";

    // Normal adjustment (image at infinity): M = f_o / f_e, tube length L = f_o + f_e
    // Near point adjustment (image at D): M = (f_o / f_e) * (1 + f_e / D), u_e = (D * f_e) / (D + f_e)
    const ue = isNormal ? fe : (d * fe) / (d + fe);
    const magPower = isNormal ? fo / fe : (fo / fe) * (1 + fe / d);
    const tubeLengthCm = fo + ue;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර අවනෙත නාභීය දුර (f_o), උපනෙත (f_e) හා සැකසුම අනුව විශාලන බලය (M) බලන්න"
        : "Drag on the canvas or use controls to vary objective focal length f_o, eyepiece f_e, and focus mode to inspect magnifying power M";
    ui.mainTitleEl.textContent =
      lang === "si" ? "විශාලන බලය (MAGNIFYING POWER M)" : "MAGNIFYING POWER (M)";
    ui.mainValEl.textContent = `${magPower.toFixed(1)}×  (L = ${tubeLengthCm.toFixed(1)} cm)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "අවනෙත නාභීය දුර (f_o)" : "OBJECTIVE (f_o)"}</small>
        <strong>${fo.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "උපනෙත නාභීය දුර (f_e)" : "EYEPIECE (f_e)"}</small>
        <strong>${fe.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "නලයේ දිග (TUBE LENGTH L)" : "TUBE LENGTH (L)"}</small>
        <strong>${tubeLengthCm.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p26Init) {
      ui.controlsEl.dataset.p26Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සැකසුම (Adjustment)" : "Focus Mode"}</span>
          <select id="p26ModeSel">
            <option value="infinity" selected>Normal Adjustment (Image at ∞)</option>
            <option value="near">Image at Near Point D</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "උපනෙත f_e (cm)" : "Eyepiece f_e"}</span>
          <select id="p26FeSel">
            <option value="2.5">f_e = 2.5 cm</option>
            <option value="5.0" selected>f_e = 5.0 cm</option>
            <option value="7.5">f_e = 7.5 cm</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "අවනෙත f_o (40 – 100 cm)" : "Objective f_o (40 – 100 cm)"}</span>
          <input id="p26FoSlider" type="range" min="40" max="100" step="5" value="${state.objFocalCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p26ModeSel").addEventListener("change", (e) => {
        state.mode = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p26FeSel").addEventListener("change", (e) => {
        state.eyeFocalCm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p26FoSlider").addEventListener("input", (e) => {
        state.objFocalCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p26ModeSel");
    const feSel = ui.controlsEl.querySelector("#p26FeSel");
    const foSlider = ui.controlsEl.querySelector("#p26FoSlider");
    if (mSel) mSel.value = state.mode;
    if (feSel) feSel.value = String(state.eyeFocalCm);
    if (foSlider) foSlider.value = state.objFocalCm;

    // Astronomical telescope schematic on left
    const axisY = 148;
    const objLensX = 115;
    const eyeLensX = 345;

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(55, axisY);
    ctx.lineTo(425, axisY);
    ctx.stroke();

    // Large aperture objective lens on left
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(objLensX, axisY - 66);
    ctx.lineTo(objLensX, axisY + 66);
    ctx.stroke();

    // Shorter focal length eyepiece lens on right
    const eyePosX = clamp(objLensX + (tubeLengthCm / 108) * 235, objLensX + 120, eyeLensX);
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(eyePosX, axisY - 38);
    ctx.lineTo(eyePosX, axisY + 38);
    ctx.stroke();

    // Parallel rays from distant celestial object
    ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(60, axisY - 36);
    ctx.lineTo(objLensX, axisY - 36);
    ctx.moveTo(60, axisY - 12);
    ctx.lineTo(objLensX, axisY - 12);
    ctx.stroke();

    // Intermediate focus point F_o / F_e
    const focusX = eyePosX - clamp((ue / 10) * 32, 14, 34);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(focusX, axisY + 14, 4, 0, Math.PI * 2);
    ctx.fill();

    // Converging to intermediate image then emerging through eyepiece
    ctx.beginPath();
    ctx.moveTo(objLensX, axisY - 36);
    ctx.lineTo(focusX, axisY + 14);
    ctx.moveTo(objLensX, axisY - 12);
    ctx.lineTo(focusX, axisY + 14);
    ctx.stroke();

    ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
    ctx.beginPath();
    ctx.moveTo(focusX, axisY + 14);
    ctx.lineTo(eyePosX, axisY + 26);
    ctx.lineTo(415, axisY + (isNormal ? 38 : 30));
    ctx.stroke();

    // Formula summary card on right
    const cardX = 445;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 410, 184);
    ctx.strokeRect(cardX, cardY, 410, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "තාරකා දුරේක්ෂ සූත්‍රය" : "ASTRONOMICAL TELESCOPE FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      isNormal ? "Normal (∞): M = f_o / f_e , L = f_o + f_e" : "Near Point D: M = (f_o / f_e)(1 + f_e / D)",
      cardX + 16,
      cardY + 62
    );
    ctx.fillText(`f_o = ${fo.toFixed(1)} cm  |  f_e = ${fe.toFixed(1)} cm  |  L = ${tubeLengthCm.toFixed(1)} cm`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Magnifying Power M = ${magPower.toFixed(1)}×`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "විශාල f_o සහ කුඩා f_e මඟින් ඉහළ විශාලන බලයක් ලැබේ."
        : "Large objective focal length f_o and small f_e give high magnification.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 115) / 230, 0, 1);
    state.objFocalCm = Math.round(clamp(40 + ratio * 60, 40, 100) / 5) * 5;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
