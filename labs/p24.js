window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p24"] = (function () {
  const state = {
    focalLenCm: 5.0, // Magnifying glass focal length f (cm)
    nearPointCm: 25.0, // Least distance of distinct vision D (cm)
    mode: "near" // "near" (image at D: M = 1 + D/f) or "infinity" (normal adjustment: M = D/f)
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

    const f = Math.max(1.0, state.focalLenCm);
    const d = state.nearPointCm;
    const isNear = state.mode === "near";

    // M = 1 + D/f for image at near point D; M = D/f for relaxed eye (infinity)
    const magPower = isNear ? 1 + d / f : d / f;
    // Object distance u: 1/u - 1/v = 1/f with v = -D (near) or v = -inf (infinity)
    const objDistCm = isNear ? (d * f) / (d + f) : f;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර නාභීය දුර (f) හා සැකසුම් ආකාරය (Near / Infinity) අනුව විශාලන බලය (M) බලන්න"
        : "Drag on the canvas or use controls to vary focal length f and focus mode (Near Point vs Infinity) to inspect magnifying power M";
    ui.mainTitleEl.textContent =
      lang === "si" ? "විශාලන බලය (MAGNIFYING POWER M)" : "MAGNIFYING POWER (M)";
    ui.mainValEl.textContent = `${magPower.toFixed(2)}×`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "නාභීය දුර (FOCAL LENGTH f)" : "FOCAL LENGTH (f)"}</small>
        <strong>${f.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "වස්තු දුර (OBJECT u)" : "OBJECT DIST (u)"}</small>
        <strong>${objDistCm.toFixed(2)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රතිබිම්බ ස්ථානය (IMAGE)" : "IMAGE POSITION"}</small>
        <strong>${isNear ? `-${d.toFixed(0)} cm (Near)` : "∞ (Relaxed)"}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p24Init) {
      ui.controlsEl.dataset.p24Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "සැකසුම (Adjustment)" : "Focus Mode"}</span>
          <select id="p24ModeSel">
            <option value="near" selected>Image at Near Point D (M = 1 + D/f)</option>
            <option value="infinity">Image at Infinity (M = D/f)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "නාභීය දුර f (2.0 – 10.0 cm)" : "Focal Length f (2.0 – 10.0 cm)"}</span>
          <input id="p24FSlider" type="range" min="2" max="10" step="0.5" value="${state.focalLenCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p24ModeSel").addEventListener("change", (e) => {
        state.mode = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p24FSlider").addEventListener("input", (e) => {
        state.focalLenCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p24ModeSel");
    const fSlider = ui.controlsEl.querySelector("#p24FSlider");
    if (mSel) mSel.value = state.mode;
    if (fSlider) fSlider.value = state.focalLenCm;

    // Optical ray schematic on left
    const lensX = 225;
    const axisY = 148;

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(55, axisY);
    ctx.lineTo(425, axisY);
    ctx.stroke();

    // Magnifying lens
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lensX, axisY - 62);
    ctx.lineTo(lensX, axisY + 62);
    ctx.stroke();

    // Object inside focal length (u <= f)
    const objPx = clamp(objDistCm * 12, 18, 88);
    const objX = lensX - objPx;
    const objH = 22;
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(objX, axisY);
    ctx.lineTo(objX, axisY - objH);
    ctx.stroke();

    // Virtual magnified image on left side (dashed projection)
    const virtX = isNear ? 82 : 66;
    const virtH = clamp(objH * Math.min(magPower, 3.2), 24, 68);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(virtX, axisY);
    ctx.lineTo(virtX, axisY - virtH);
    ctx.stroke();
    ctx.restore();

    // Diverging rays toward eye on right
    const eyeX = 375;
    ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(objX, axisY - objH);
    ctx.lineTo(lensX, axisY - objH);
    ctx.lineTo(eyeX, axisY - 12);
    ctx.stroke();

    // Eye symbol
    ctx.strokeStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(eyeX + 12, axisY, 10, -0.7, 0.7);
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
      lang === "si" ? "සරල අන්වීක්ෂ විශාලන බලය" : "SIMPLE MICROSCOPE MAGNIFICATION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      isNear ? "Near Point: M = 1 + (D / f)" : "Relaxed Eye: M = D / f",
      cardX + 16,
      cardY + 62
    );
    ctx.fillStyle = "#34d399";
    ctx.fillText(`D = ${d.toFixed(0)} cm  |  f = ${f.toFixed(1)} cm  |  M = ${magPower.toFixed(2)}×`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "කුඩා නාභීය දුරක් (f) සහිත උත්තල කාචයකින් වැඩි විශාලනයක් ලැබේ."
        : "Shorter focal length f gives higher angular magnification M.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "වස්තුව නාභිය ඇතුළත (u < f) තැබූ විට උඩුකුරු අතථ්‍ය ප්‍රතිබිම්බයක් සෑදේ."
        : "Placing object inside focus (u < f) produces an upright virtual image.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 120) / 240, 0, 1);
    state.focalLenCm = Math.round(clamp(2 + ratio * 8, 2, 10) * 2) / 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
