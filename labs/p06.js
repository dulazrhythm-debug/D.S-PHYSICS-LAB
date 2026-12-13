window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p06"] = (function () {
  const state = {
    muStatic: 0.36, // coefficient of static friction
    angleDeg: 18, // inclined plane angle (0 to 45 deg)
    blockMassKg: 1.5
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

    const rad = (state.angleDeg * Math.PI) / 180;
    const tanTheta = Math.tan(rad);
    const sliding = tanTheta > state.muStatic;
    const limitingDeg = (Math.atan(state.muStatic) * 180) / Math.PI;

    const downSlopeN = state.blockMassKg * 9.81 * Math.sin(rad);
    const maxFrictionN = state.muStatic * state.blockMassKg * 9.81 * Math.cos(rad);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් ආනත තලයේ කෝණය (θ) වැඩි කර ලිස්සා යන ආරම්භක කෝණය බලන්න"
        : "Drag on the canvas or use the slider to increase plane angle θ until sliding begins";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ඝර්ෂණ සංගුණකය (μ = tan θ_c)" : "COEFFICIENT OF FRICTION (μ)";
    ui.mainValEl.textContent = `μ = ${state.muStatic.toFixed(2)}  (θ_c = ${limitingDeg.toFixed(1)}°)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "වත්මන් කෝණය (θ)" : "CURRENT ANGLE (θ)"}</small>
        <strong>${state.angleDeg.toFixed(1)}°</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "තත්ත්වය (STATE)" : "STATE"}</small>
        <strong style="color:${sliding ? "#fbbf24" : "#34d399"}">${
          sliding
            ? lang === "si"
              ? "ලිස්සා යයි (Sliding)"
              : "Sliding"
            : lang === "si"
            ? "සමතුලිතයි (At Rest)"
            : "At Rest"
        }</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "mg sin θ  vs  μ mg cos θ" : "mg sin θ  vs  μ mg cos θ"}</small>
        <strong>${downSlopeN.toFixed(2)} N / ${maxFrictionN.toFixed(2)} N</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p06Init) {
      ui.controlsEl.dataset.p06Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "පෘෂ්ඨ ඝර්ෂණය (Surface μ)" : "Surface Friction (μ)"}</span>
          <select id="p06MuSel">
            <option value="0.36">Wood on Wood (μ ≈ 0.36)</option>
            <option value="0.25">Metal on Wood (μ ≈ 0.25)</option>
            <option value="0.48">Rubber on Wood (μ ≈ 0.48)</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "ආනත කෝණය θ (0° – 45°)" : "Plane Angle θ (0° – 45°)"}</span>
          <input id="p06AngSlider" type="range" min="0" max="45" step="0.5" value="${state.angleDeg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p06MuSel").addEventListener("change", (e) => {
        state.muStatic = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p06AngSlider").addEventListener("input", (e) => {
        state.angleDeg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const slider = ui.controlsEl.querySelector("#p06AngSlider");
    if (slider) slider.value = state.angleDeg;

    // Draw Inclined Plane on left
    const pivotX = 110;
    const pivotY = 235;
    const planeLen = 340;
    const endX = pivotX + planeLen * Math.cos(rad);
    const endY = pivotY - planeLen * Math.sin(rad);

    // Base & incline
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(endX, pivotY);
    ctx.moveTo(endX, pivotY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Block along incline (slides down slightly when sliding = true)
    const slideDist = sliding ? Math.min(95, (state.angleDeg - limitingDeg) * 6) : 0;
    const along = Math.max(70, planeLen * 0.58 - slideDist);
    const bx = pivotX + along * Math.cos(rad);
    const by = pivotY - along * Math.sin(rad);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-rad);
    ctx.fillStyle = sliding ? "rgba(251, 191, 36, 0.35)" : "rgba(52, 211, 153, 0.35)";
    ctx.strokeStyle = sliding ? "#fbbf24" : "#34d399";
    ctx.lineWidth = 2;
    ctx.fillRect(-24, -36, 48, 36);
    ctx.strokeRect(-24, -36, 48, 36);
    ctx.restore();

    // Info panel on right
    const panelX = 505;
    const panelY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(panelX, panelY, 350, 184);
    ctx.strokeRect(panelX, panelY, 350, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "ආනත තල ඝර්ෂණ විශ්ලේෂණය" : "INCLINED PLANE FRICTION",
      panelX + 16,
      panelY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`Angle θ = ${state.angleDeg.toFixed(1)}°  |  tan θ = ${tanTheta.toFixed(3)}`, panelX + 16, panelY + 64);
    ctx.fillText(`Critical θ_c = ${limitingDeg.toFixed(1)}°  |  μ = ${state.muStatic.toFixed(2)}`, panelX + 16, panelY + 94);

    ctx.fillStyle = "#34d399";
    ctx.fillText(
      sliding
        ? lang === "si"
          ? "θ > θ_c : කුට්ටිය ලිස්සා යයි"
          : "θ > θ_c : Block begins to slide"
        : lang === "si"
        ? "θ ≤ θ_c : කුට්ටිය සමතුලිතයි"
        : "θ ≤ θ_c : Block remains at rest",
      panelX + 16,
      panelY + 128
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ලිස්සා යන්නට ආසන්න කෝණයේ tan θ_c = μ වේ."
        : "At impending slip, μ = tan(θ_c).",
      panelX + 16,
      panelY + 160
    );
  }

  function onDragX(x, lang, ui) {
    const pivotX = 110;
    const ratio = clamp((x - pivotX) / 340, 0, 1);
    state.angleDeg = Math.round(ratio * 45 * 2) / 2;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
