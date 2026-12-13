window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p22"] = (function () {
  const state = {
    focalLenCm: 15.0, // Convex lens focal length f (cm)
    objectDistCm: 30.0 // Object distance u in front of lens (cm), u > f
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

    // Thin lens equation: 1/v - 1/u = 1/f  =>  1/v = 1/f - 1/u  =>  v = (u * f) / (u - f)
    const u = Math.max(state.focalLenCm + 1.0, state.objectDistCm);
    const v = (u * state.focalLenCm) / (u - state.focalLenCm);
    const magnification = -(v / u); // negative indicates inverted real image
    const invU = 1 / u;
    const invV = 1 / v;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් වස්තු දුර (u) වෙනස් කර ප්‍රතිබිම්බ දුර (v), 1/u හා 1/v අගයන් Auto-Graph වගුවට ඇතුළත් කරන්න"
        : "Drag on the canvas or use the slider to vary object distance u, read image distance v, 1/u, and 1/v, and log into the graph table";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ප්‍රතිබිම්බ දුර (IMAGE DISTANCE v)" : "IMAGE DISTANCE (v)";
    ui.mainValEl.textContent = `${v.toFixed(1)} cm  (m = ${magnification.toFixed(2)}×)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "වස්තු දුර (u)" : "OBJECT DIST (u)"}</small>
        <strong>${u.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "1/u අගය" : "INVERSE (1/u)"}</small>
        <strong>${invU.toFixed(4)} cm⁻¹</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "1/v අගය" : "INVERSE (1/v)"}</small>
        <strong>${invV.toFixed(4)} cm⁻¹</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p22Init) {
      ui.controlsEl.dataset.p22Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "කාචයේ නාභීය දුර f" : "Lens Focal Length f"}</span>
          <select id="p22FSel">
            <option value="12">f = 12.0 cm</option>
            <option value="15" selected>f = 15.0 cm</option>
            <option value="20">f = 20.0 cm</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "වස්තු දුර u (18 – 60 cm)" : "Object Distance u (18 – 60 cm)"}</span>
          <input id="p22USlider" type="range" min="18" max="60" step="1" value="${state.objectDistCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p22FSel").addEventListener("change", (e) => {
        state.focalLenCm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p22USlider").addEventListener("input", (e) => {
        state.objectDistCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const fSel = ui.controlsEl.querySelector("#p22FSel");
    const uSlider = ui.controlsEl.querySelector("#p22USlider");
    if (fSel) fSel.value = String(state.focalLenCm);
    if (uSlider) uSlider.value = u;

    // Optical bench & principal rays schematic on left
    const lensX = 240;
    const axisY = 148;
    const pxPerCm = 3.2;

    // Principal axis
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(55, axisY);
    ctx.lineTo(425, axisY);
    ctx.stroke();

    // Convex lens vertical line + arrowheads
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lensX, axisY - 68);
    ctx.lineTo(lensX, axisY + 68);
    ctx.stroke();

    // Focal points F and F'
    const fPx = state.focalLenCm * pxPerCm;
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(lensX - fPx, axisY, 3.5, 0, Math.PI * 2);
    ctx.arc(lensX + fPx, axisY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Object arrow on left
    const objX = clamp(lensX - u * pxPerCm, 68, lensX - 24);
    const objH = 34;
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(objX, axisY);
    ctx.lineTo(objX, axisY - objH);
    ctx.stroke();

    // Inverted real image arrow on right
    const imgX = clamp(lensX + v * pxPerCm, lensX + 24, 412);
    const imgH = clamp(objH * Math.abs(magnification), 10, 66);
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(imgX, axisY);
    ctx.lineTo(imgX, axisY + imgH);
    ctx.stroke();

    // Ray 1: parallel to axis -> through F'
    ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(objX, axisY - objH);
    ctx.lineTo(lensX, axisY - objH);
    ctx.lineTo(imgX, axisY + imgH);
    ctx.stroke();

    // Ray 2: through optical center
    ctx.beginPath();
    ctx.moveTo(objX, axisY - objH);
    ctx.lineTo(imgX, axisY + imgH);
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
      lang === "si" ? "කාච සූත්‍රය (1/v - 1/u = 1/f)" : "THIN LENS EQUATION",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`u = ${u.toFixed(1)} cm   |   v = ${v.toFixed(1)} cm   |   f = ${state.focalLenCm.toFixed(1)} cm`, cardX + 16, cardY + 64);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`1/u = ${invU.toFixed(4)} cm⁻¹   |   1/v = ${invV.toFixed(4)} cm⁻¹`, cardX + 16, cardY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "1/u ට එරෙහිව 1/v ප්‍රස්තාරයේ අක්ෂ ඡේදනය (Intercept) = 1/f වේ."
        : "Intercepts of (1/v vs 1/u) straight line equal 1/f.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "u = 2f අවස්ථාවේදී v = 2f සහ විශාලනය |m| = 1 වේ."
        : "At u = 2f, image forms at v = 2f with |m| = 1.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const lensX = 240;
    const distCm = clamp((lensX - x) / 3.2, 18, 60);
    state.objectDistCm = Math.round(distCm);
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
