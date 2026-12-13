window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p25"] = (function () {
  const state = {
    objFocalCm: 2.0, // Objective lens focal length f_o (cm)
    eyeFocalCm: 5.0, // Eyepiece focal length f_e (cm)
    objDistCm: 2.4, // Object distance u_o in front of objective (cm), u_o > f_o
    nearPointCm: 25.0, // Least distance of distinct vision D (cm)
    mode: "near" // "near" (final image at D) or "infinity" (normal adjustment)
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
    const uo = Math.max(fo + 0.2, state.objDistCm);

    // Objective image distance v_o: 1/v_o = 1/f_o - 1/u_o
    const vo = (uo * fo) / (uo - fo);
    const mo = vo / uo; // Objective lateral magnification magnitude

    const isNear = state.mode === "near";
    const ue = isNear ? (d * fe) / (d + fe) : fe;
    const me = isNear ? 1 + d / fe : d / fe;

    const totalMag = mo * me;
    const tubeLengthCm = vo + ue;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර වස්තු දුර (u_o) හා සැකසුම (Near / Infinity) අනුව මුළු විශාලන බලය (M) බලන්න"
        : "Drag on the canvas or use controls to vary object distance u_o and focus mode to inspect total magnifying power M";
    ui.mainTitleEl.textContent =
      lang === "si" ? "මුළු විශාලන බලය (MAGNIFICATION M)" : "TOTAL MAGNIFICATION (M)";
    ui.mainValEl.textContent = `${totalMag.toFixed(1)}×  (L = ${tubeLengthCm.toFixed(1)} cm)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "අවනෙත විශාලනය (m_o)" : "OBJECTIVE (m_o = v_o/u_o)"}</small>
        <strong>${mo.toFixed(2)}×</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "උපනෙත විශාලනය (m_e)" : "EYEPIECE (m_e)"}</small>
        <strong>${me.toFixed(2)}×</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "නලයේ දිග (L = v_o + u_e)" : "TUBE LENGTH (L)"}</small>
        <strong>${tubeLengthCm.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p25Init) {
      ui.controlsEl.dataset.p25Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සැකසුම (Adjustment)" : "Focus Mode"}</span>
          <select id="p25ModeSel">
            <option value="near" selected>Final Image at Near Point D</option>
            <option value="infinity">Normal Adjustment (Image at ∞)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "අවනෙත f_o (cm)" : "Objective f_o"}</span>
          <select id="p25FoSel">
            <option value="1.5">f_o = 1.5 cm</option>
            <option value="2.0" selected>f_o = 2.0 cm</option>
            <option value="2.5">f_o = 2.5 cm</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "වස්තු දුර u_o (2.2 – 3.5 cm)" : "Object Dist u_o (2.2 – 3.5 cm)"}</span>
          <input id="p25UoSlider" type="range" min="2.2" max="3.5" step="0.05" value="${state.objDistCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p25ModeSel").addEventListener("change", (e) => {
        state.mode = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p25FoSel").addEventListener("change", (e) => {
        state.objFocalCm = parseFloat(e.target.value);
        state.objDistCm = Math.max(state.objFocalCm + 0.2, state.objDistCm);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p25UoSlider").addEventListener("input", (e) => {
        state.objDistCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p25ModeSel");
    const foSel = ui.controlsEl.querySelector("#p25FoSel");
    const uoSlider = ui.controlsEl.querySelector("#p25UoSlider");
    if (mSel) mSel.value = state.mode;
    if (foSel) foSel.value = String(state.objFocalCm);
    if (uoSlider) {
      uoSlider.min = (state.objFocalCm + 0.2).toFixed(2);
      uoSlider.max = (state.objFocalCm + 1.6).toFixed(2);
      uoSlider.value = uo;
    }

    // Compound microscope two-lens optical diagram on left
    const axisY = 148;
    const objLensX = 145;
    const eyeLensX = 335;

    // Principal axis
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(55, axisY);
    ctx.lineTo(425, axisY);
    ctx.stroke();

    // Objective lens (short focal length, smaller aperture)
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(objLensX, axisY - 42);
    ctx.lineTo(objLensX, axisY + 42);
    ctx.stroke();

    // Eyepiece lens (larger aperture)
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(eyeLensX, axisY - 64);
    ctx.lineTo(eyeLensX, axisY + 64);
    ctx.stroke();

    // Small object in front of objective
    const objX = objLensX - 36;
    const objH = 14;
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(objX, axisY);
    ctx.lineTo(objX, axisY - objH);
    ctx.stroke();

    // Real inverted intermediate image inside tube just inside F_e
    const interX = clamp(eyeLensX - 38, objLensX + 60, eyeLensX - 24);
    const interH = clamp(objH * Math.min(mo, 3.2), 20, 44);
    ctx.strokeStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(interX, axisY);
    ctx.lineTo(interX, axisY + interH);
    ctx.stroke();

    // Principal rays through objective to intermediate image
    ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(objX, axisY - objH);
    ctx.lineTo(objLensX, axisY - objH);
    ctx.lineTo(interX, axisY + interH);
    ctx.stroke();

    // Rays emerging from eyepiece toward eye
    ctx.strokeStyle = "rgba(52, 211, 153, 0.8)";
    ctx.beginPath();
    ctx.moveTo(interX, axisY + interH);
    ctx.lineTo(eyeLensX, axisY + interH);
    ctx.lineTo(405, axisY + (isNear ? 24 : 36));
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
      lang === "si" ? "සංයුක්ත අන්වීක්ෂ සූත්‍රය (M = m_o × m_e)" : "COMPOUND MICROSCOPE FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      isNear ? "M = (v_o / u_o) × (1 + D / f_e)" : "M = (v_o / u_o) × (D / f_e)",
      cardX + 16,
      cardY + 62
    );
    ctx.fillText(`u_o = ${uo.toFixed(2)} cm  |  v_o = ${vo.toFixed(1)} cm  |  u_e = ${ue.toFixed(2)} cm`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`M = ${mo.toFixed(2)} × ${me.toFixed(2)} = ${totalMag.toFixed(1)}×`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "අවනෙත සහ උපනෙත යන දෙකම කුඩා නාභීය දුර (f_o, f_e) සහිත කාච වේ."
        : "Both objective and eyepiece use short focal lengths for high power.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 100) / 260, 0, 1);
    const minU = state.objFocalCm + 0.2;
    state.objDistCm = Math.round((minU + ratio * 1.4) * 20) / 20;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
