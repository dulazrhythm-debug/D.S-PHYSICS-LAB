window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p05"] = (function () {
  const state = {
    f1: 4.0, // Force P (N)
    f2: 3.0, // Force Q (N)
    angleDeg: 60 // Angle between P and Q (degrees)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function computeResultant(p, q, thetaDeg) {
    const rad = (thetaDeg * Math.PI) / 180;
    const r = Math.sqrt(p * p + q * q + 2 * p * q * Math.cos(rad));
    const alphaRad = Math.atan2(q * Math.sin(rad), p + q * Math.cos(rad));
    const alphaDeg = (alphaRad * 180) / Math.PI;
    return { r, alphaDeg };
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width) {
    const headLen = 10;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const { r, alphaDeg } = computeResultant(state.f1, state.f2, state.angleDeg);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර බල දෙක අතර කෝණය (θ) හෝ sliders වෙනස් කර සම්ප්‍රයුක්ත බලය (R) බලන්න"
        : "Drag on the canvas or adjust sliders to vary angle θ and inspect resultant R";
    ui.mainTitleEl.textContent =
      lang === "si" ? "සම්ප්‍රයුක්ත බලය (RESULTANT R)" : "RESULTANT FORCE (R)";
    ui.mainValEl.textContent = `${r.toFixed(2)} N  (α = ${alphaDeg.toFixed(1)}°)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "බලය P (F1)" : "FORCE P (F1)"}</small>
        <strong>${state.f1.toFixed(1)} N</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "බලය Q (F2)" : "FORCE Q (F2)"}</small>
        <strong>${state.f2.toFixed(1)} N</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "කෝණය (θ)" : "ANGLE (θ)"}</small>
        <strong>${state.angleDeg.toFixed(0)}°</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p05Init) {
      ui.controlsEl.dataset.p05Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "බලය P (1.0 – 8.0 N)" : "Force P (1.0 – 8.0 N)"}</span>
          <input id="p05F1Slider" type="range" min="1" max="8" step="0.1" value="${state.f1}" />
        </label>
        <label>
          <span>${lang === "si" ? "බලය Q (1.0 – 8.0 N)" : "Force Q (1.0 – 8.0 N)"}</span>
          <input id="p05F2Slider" type="range" min="1" max="8" step="0.1" value="${state.f2}" />
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "කෝණය θ (15° – 165°)" : "Angle θ (15° – 165°)"}</span>
          <input id="p05AngSlider" type="range" min="15" max="165" step="1" value="${state.angleDeg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p05F1Slider").addEventListener("input", (e) => {
        state.f1 = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p05F2Slider").addEventListener("input", (e) => {
        state.f2 = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p05AngSlider").addEventListener("input", (e) => {
        state.angleDeg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const s1 = ui.controlsEl.querySelector("#p05F1Slider");
    const s2 = ui.controlsEl.querySelector("#p05F2Slider");
    const sa = ui.controlsEl.querySelector("#p05AngSlider");
    if (s1) s1.value = state.f1;
    if (s2) s2.value = state.f2;
    if (sa) sa.value = state.angleDeg;

    // Parallelogram vector diagram on left
    const ox = 210;
    const oy = 225;
    const scale = 22;

    const pVecX = state.f1 * scale;
    const pVecY = 0;

    const thetaRad = (state.angleDeg * Math.PI) / 180;
    const qVecX = state.f2 * scale * Math.cos(thetaRad);
    const qVecY = -state.f2 * scale * Math.sin(thetaRad);

    const rVecX = pVecX + qVecX;
    const rVecY = pVecY + qVecY;

    // Dashed parallelogram sides
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ox + pVecX, oy + pVecY);
    ctx.lineTo(ox + rVecX, oy + rVecY);
    ctx.moveTo(ox + qVecX, oy + qVecY);
    ctx.lineTo(ox + rVecX, oy + rVecY);
    ctx.stroke();
    ctx.restore();

    // Vectors P, Q, and Resultant R
    drawArrow(ctx, ox, oy, ox + pVecX, oy + pVecY, "#38bdf8", 2.5);
    drawArrow(ctx, ox, oy, ox + qVecX, oy + qVecY, "#fbbf24", 2.5);
    drawArrow(ctx, ox, oy, ox + rVecX, oy + rVecY, "#34d399", 3);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`P = ${state.f1.toFixed(1)} N`, ox + pVecX + 8, oy + 4);
    ctx.fillText(`Q = ${state.f2.toFixed(1)} N`, ox + qVecX + 8, oy + qVecY - 6);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`R = ${r.toFixed(2)} N`, ox + rVecX + 8, oy + rVecY - 6);

    // Calculation breakdown card on right
    const cardX = 510;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 345, 184);
    ctx.strokeRect(cardX, cardY, 345, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(
      lang === "si" ? "බල සමාන්තරාස්‍ර නියමය (PARALLELOGRAM LAW)" : "PARALLELOGRAM LAW",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("R = √(P² + Q² + 2PQ cos θ)", cardX + 16, cardY + 62);
    ctx.fillText(`θ = ${state.angleDeg.toFixed(0)}°   |   α = ${alphaDeg.toFixed(1)}°`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(`Resultant R = ${r.toFixed(3)} N`, cardX + 16, cardY + 124);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "සමතුලිතතාවයේදී සිරස්/තිරස් සංරචක සමාන වේ."
        : "At equilibrium, opposing force components balance.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ox = 210;
    const ratio = clamp((x - ox) / 260, 0, 1);
    state.angleDeg = Math.round(clamp(15 + ratio * 150, 15, 165));
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
