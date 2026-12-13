window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p03"] = (function () {
  const state = {
    axis: "x", // x (horizontal traverse) | y (vertical traverse)
    posCm: 4.25,
    boreDiamMm: 1.84,
    edgeLeftCm: 3.33,
    edgeRightCm: 5.17,
    edgeBottomCm: 3.40,
    edgeTopCm: 5.24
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

    const diffMm =
      state.axis === "x"
        ? Math.abs(state.posCm - state.edgeLeftCm) * 10
        : Math.abs(state.posCm - state.edgeBottomCm) * 10;

    ui.hintEl.textContent =
      lang === "si"
        ? "Cross-wire එක කේශනාලිකාවේ දාර මතට drag කර හෝ slider එකෙන් චලනය කරන්න (LC = 0.001 cm)"
        : "Drag on the canvas or use the slider to align cross-hairs with the capillary bore edges";
    ui.mainTitleEl.textContent =
      lang === "si" ? "වර්තමාන පාඨාංකය (STAGE POSITION)" : "STAGE POSITION";
    ui.mainValEl.textContent = `${state.posCm.toFixed(3)} cm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "සැබෑ කුහර විෂ්කම්භය (True Bore)" : "TRUE BORE DIAMETER"}</small>
        <strong>${state.boreDiamMm.toFixed(2)} mm (${(state.boreDiamMm / 10).toFixed(3)} cm)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ආරම්භක දාරයේ සිට දුර" : "OFFSET FROM START EDGE"}</small>
        <strong>${diffMm.toFixed(2)} mm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "චලන අක්ෂය (Traverse Axis)" : "TRAVERSE AXIS"}</small>
        <strong>${state.axis === "x" ? "Horizontal (X)" : "Vertical (Y)"}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p03Init) {
      ui.controlsEl.dataset.p03Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "චලන අක්ෂය (Axis)" : "Traverse Axis"}</span>
          <select id="p03AxisSel">
            <option value="x">Horizontal X (තිරස් මිනුම)</option>
            <option value="y">Vertical Y (සිරස් මිනුම)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "කුහරයේ ප්‍රමාණය (Bore mm)" : "Bore Size (mm)"}</span>
          <select id="p03BoreSel">
            <option value="1.84">1.84 mm (Standard)</option>
            <option value="1.26">1.26 mm (Fine Bore)</option>
            <option value="2.40">2.40 mm (Wide Bore)</option>
          </select>
        </label>
        <label style="flex:1;min-width:200px;">
          <span>${lang === "si" ? "Microscope Stage (2.00 – 7.00 cm)" : "Stage Scale (2.00 – 7.00 cm)"}</span>
          <input id="p03Slider" type="range" min="2" max="7" step="0.005" value="${state.posCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p03AxisSel").addEventListener("change", (e) => {
        state.axis = e.target.value;
        state.posCm = state.axis === "x" ? state.edgeLeftCm : state.edgeBottomCm;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p03BoreSel").addEventListener("change", (e) => {
        state.boreDiamMm = parseFloat(e.target.value);
        const rCm = state.boreDiamMm / 20;
        const cx = 4.25;
        const cy = 4.32;
        state.edgeLeftCm = cx - rCm;
        state.edgeRightCm = cx + rCm;
        state.edgeBottomCm = cy - rCm;
        state.edgeTopCm = cy + rCm;
        state.posCm = state.axis === "x" ? state.edgeLeftCm : state.edgeBottomCm;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p03Slider").addEventListener("input", (e) => {
        state.posCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const slider = ui.controlsEl.querySelector("#p03Slider");
    if (slider) slider.value = state.posCm;

    // Field of view circle
    const fovX = 240;
    const fovY = 150;
    const fovR = 105;

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(fovX, fovY, fovR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glass wall & central capillary bore
    const pxPerCm = 320;
    const boreRadiusPx = Math.max(10, (state.boreDiamMm / 10) * pxPerCm * 0.5);

    ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
    ctx.beginPath();
    ctx.arc(fovX, fovY, boreRadiusPx + 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#020617";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fovX, fovY, boreRadiusPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cross-wire reticle (moves with posCm relative to center 4.25 / 4.32)
    const centerRef = state.axis === "x" ? 4.25 : 4.32;
    const deltaPx = (state.posCm - centerRef) * pxPerCm;
    const rx = state.axis === "x" ? fovX + deltaPx : fovX;
    const ry = state.axis === "y" ? fovY - deltaPx : fovY;

    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fovX - fovR + 6, ry);
    ctx.lineTo(fovX + fovR - 6, ry);
    ctx.moveTo(rx, fovY - fovR + 6);
    ctx.lineTo(rx, fovY + fovR - 6);
    ctx.stroke();

    // Right side Vernier Scale Readout Card
    const panelX = 410;
    const panelY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(panelX, panelY, 430, 185);
    ctx.strokeRect(panelX, panelY, 430, 185);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "සංචාරක අන්වීක්ෂ පරිමාණ සටහන" : "TRAVELLING MICROSCOPE SCALE LOG",
      panelX + 18,
      panelY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(
      `Left Edge  (X1): ${state.edgeLeftCm.toFixed(3)} cm   |   Right Edge (X2): ${state.edgeRightCm.toFixed(3)} cm`,
      panelX + 18,
      panelY + 64
    );
    ctx.fillText(
      `Bottom Edge(Y1): ${state.edgeBottomCm.toFixed(3)} cm   |   Top Edge   (Y2): ${state.edgeTopCm.toFixed(3)} cm`,
      panelX + 18,
      panelY + 94
    );

    const hDiamMm = ((state.edgeRightCm - state.edgeLeftCm) * 10).toFixed(2);
    const vDiamMm = ((state.edgeTopCm - state.edgeBottomCm) * 10).toFixed(2);
    ctx.fillStyle = "#34d399";
    ctx.fillText(
      `Horizontal Bore = ${hDiamMm} mm   |   Vertical Bore = ${vDiamMm} mm`,
      panelX + 18,
      panelY + 132
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ඉඟිය: X1, X2 සහ Y1, Y2 පාඨාංක ගෙන මධ්‍යන්‍ය විෂ්කම්භය සොයන්න."
        : "Tip: Record X1, X2 and Y1, Y2 to compute mean internal diameter.",
      panelX + 18,
      panelY + 164
    );
  }

  function onDragX(x, lang, ui) {
    const fovX = 240;
    const pxPerCm = 320;
    const centerRef = state.axis === "x" ? 4.25 : 4.32;
    const rawCm = centerRef + (x - fovX) / pxPerCm;
    state.posCm = Math.round(clamp(rawCm, 2, 7) * 1000) / 1000;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
