window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p23"] = (function () {
  const state = {
    convexFCm: 15.0, // Auxiliary convex lens focal length f1 (> 0, cm)
    concaveFCm: -25.0, // Test concave lens focal length f2 (< 0, cm)
    objectDistCm: 35.0 // Object distance u in front of lens system (cm)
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

    // Combined focal length F: 1/F = 1/f1 + 1/f2  =>  F = (f1 * f2) / (f1 + f2)
    const f1 = state.convexFCm;
    const f2 = state.concaveFCm;
    const combFCm = (f1 * f2) / (f1 + f2);

    const u = Math.max(combFCm + 2.0, state.objectDistCm);
    const vComb = (u * combFCm) / (u - combFCm);
    const vConvexOnly = (u * f1) / (u - f1);

    // Using conjugate / combination relation: 1/f2 = 1/F - 1/f1
    const calcConcaveFCm = 1 / (1 / combFCm - 1 / f1);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ sliders වෙනස් කර වස්තු දුර (u) හා අවතල කාචයේ නාභීය දුර (f2) පරීක්ෂා කරන්න"
        : "Drag on the canvas or use sliders to vary object distance u and concave focal length f2";
    ui.mainTitleEl.textContent =
      lang === "si" ? "අවතල කාච නාභීය දුර (f2)" : "CONCAVE FOCAL LENGTH (f2)";
    ui.mainValEl.textContent = `${calcConcaveFCm.toFixed(1)} cm  (F = ${combFCm.toFixed(1)} cm)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "උත්තල කාචය (f1)" : "CONVEX LENS (f1)"}</small>
        <strong>+${f1.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සංයුක්ත ප්‍රතිබිම්බය (v)" : "COMBINED IMAGE (v)"}</small>
        <strong>${vComb.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "උත්තල කාචයෙන් පමණක් (v1)" : "CONVEX ONLY (v1)"}</small>
        <strong>${vConvexOnly.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p23Init) {
      ui.controlsEl.dataset.p23Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "අවතල කාචය (f2)" : "Concave Lens (f2)"}</span>
          <select id="p23F2Sel">
            <option value="-20">f2 = -20.0 cm</option>
            <option value="-25" selected>f2 = -25.0 cm</option>
            <option value="-30">f2 = -30.0 cm</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "වස්තු දුර u (25 – 60 cm)" : "Object Distance u (25 – 60 cm)"}</span>
          <input id="p23USlider" type="range" min="25" max="60" step="1" value="${state.objectDistCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p23F2Sel").addEventListener("change", (e) => {
        state.concaveFCm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p23USlider").addEventListener("input", (e) => {
        state.objectDistCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const f2Sel = ui.controlsEl.querySelector("#p23F2Sel");
    const uSlider = ui.controlsEl.querySelector("#p23USlider");
    if (f2Sel) f2Sel.value = String(state.concaveFCm);
    if (uSlider) uSlider.value = u;

    // Optical bench schematic on left
    const sysX = 240;
    const axisY = 148;
    const pxPerCm = 3.0;

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(55, axisY);
    ctx.lineTo(425, axisY);
    ctx.stroke();

    // Contact lens doublet line
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sysX, axisY - 64);
    ctx.lineTo(sysX, axisY + 64);
    ctx.stroke();

    // Object arrow
    const objX = clamp(sysX - u * pxPerCm, 68, sysX - 24);
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(objX, axisY);
    ctx.lineTo(objX, axisY - 34);
    ctx.stroke();

    // Combined real image arrow
    const imgX = clamp(sysX + vComb * pxPerCm, sysX + 24, 412);
    const imgH = clamp(34 * (vComb / u), 10, 62);
    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(imgX, axisY);
    ctx.lineTo(imgX, axisY + imgH);
    ctx.stroke();

    // Ray through doublet
    ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(objX, axisY - 34);
    ctx.lineTo(sysX, axisY - 34);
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
      lang === "si" ? "සංයුක්ත කාච සමීකරණය" : "LENS COMBINATION METHOD",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("1 / F = 1 / f1 + 1 / f2", cardX + 16, cardY + 62);
    ctx.fillText(`u = ${u.toFixed(1)} cm  |  v_comb = ${vComb.toFixed(1)} cm  |  F = ${combFCm.toFixed(1)} cm`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Computed f2 = ${calcConcaveFCm.toFixed(1)} cm (Diverging)`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "අවතල කාචය මඟින් කිරණ අපසරණය වන නිසා ප්‍රතිබිම්බ දුර වැඩි වේ."
        : "Diverging lens increases image distance compared to convex lens alone.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const sysX = 240;
    const distCm = clamp((sysX - x) / 3.0, 25, 60);
    state.objectDistCm = Math.round(distCm);
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
