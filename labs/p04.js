window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p04"] = (function () {
  const state = {
    surface: "convex", // convex | concave
    legDistanceCm: 3.5, // distance between outer legs (a)
    sagittaMm: 1.82 // vertical displacement h between plane & curved surface
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function computeRadiusCm(aCm, hMm) {
    const hCm = Math.max(0.005, hMm / 10);
    // R = (a^2) / (6h) + h / 2  (equilateral triangle leg spacing a)
    return (aCm * aCm) / (6 * hCm) + hCm / 2;
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const discDiv = Math.round((state.sagittaMm % 1) * 100);
    const radiusCm = computeRadiusCm(state.legDistanceCm, state.sagittaMm);

    ui.hintEl.textContent =
      lang === "si"
        ? "මධ්‍ය ඉස්කුරුප්පුව Canvas එක මත drag කර හෝ slider එකෙන් sagitta (h) වෙනස් කරන්න"
        : "Drag on the canvas or use the slider to adjust central screw sagitta (h)";
    ui.mainTitleEl.textContent =
      lang === "si" ? "වක්‍රතා අරය (RADIUS OF CURVATURE R)" : "RADIUS OF CURVATURE (R)";
    ui.mainValEl.textContent = `${radiusCm.toFixed(2)} cm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "Sagitta (h)" : "SAGITTA (h)"}</small>
        <strong>${state.sagittaMm.toFixed(2)} mm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "කවාකාර පරිමාණය (Disc Div)" : "DISC SCALE DIV"}</small>
        <strong>${discDiv} / 100</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "පාද දුර (a)" : "LEG SPACING (a)"}</small>
        <strong>${state.legDistanceCm.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p04Init) {
      ui.controlsEl.dataset.p04Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "පෘෂ්ඨ වර්ගය (Surface)" : "Surface Type"}</span>
          <select id="p04SurfSel">
            <option value="convex">Convex Surface (උත්තල පෘෂ්ඨය)</option>
            <option value="concave">Concave Surface (අවතල පෘෂ්ඨය)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "පාද දුර a (cm)" : "Leg Distance a (cm)"}</span>
          <select id="p04LegSel">
            <option value="3.5">3.5 cm</option>
            <option value="4.0">4.0 cm</option>
            <option value="4.5">4.5 cm</option>
          </select>
        </label>
        <label style="flex:1;min-width:200px;">
          <span>${lang === "si" ? "Sagitta h (0.20 – 4.00 mm)" : "Sagitta h (0.20 – 4.00 mm)"}</span>
          <input id="p04Slider" type="range" min="0.2" max="4" step="0.01" value="${state.sagittaMm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p04SurfSel").addEventListener("change", (e) => {
        state.surface = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p04LegSel").addEventListener("change", (e) => {
        state.legDistanceCm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p04Slider").addEventListener("input", (e) => {
        state.sagittaMm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const slider = ui.controlsEl.querySelector("#p04Slider");
    if (slider) slider.value = state.sagittaMm;

    // Cross-section view of Spherometer on curved surface
    const baseY = 175;
    const leftLegX = 200;
    const centerScrewX = 330;
    const rightLegX = 460;
    const curveDipPx = clamp(state.sagittaMm * 14, 4, 56);

    // Reference plane dashed line
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
    ctx.beginPath();
    ctx.moveTo(leftLegX - 30, baseY);
    ctx.lineTo(rightLegX + 30, baseY);
    ctx.stroke();
    ctx.restore();

    // Curved surface profile
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (state.surface === "convex") {
      ctx.moveTo(leftLegX - 40, baseY + curveDipPx);
      ctx.quadraticCurveTo(centerScrewX, baseY - curveDipPx, rightLegX + 40, baseY + curveDipPx);
    } else {
      ctx.moveTo(leftLegX - 40, baseY - curveDipPx);
      ctx.quadraticCurveTo(centerScrewX, baseY + curveDipPx, rightLegX + 40, baseY - curveDipPx);
    }
    ctx.stroke();

    // Spherometer bridge & outer legs
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(leftLegX, baseY);
    ctx.lineTo(rightLegX, baseY);
    ctx.moveTo(leftLegX, baseY);
    ctx.lineTo(leftLegX, baseY + 26);
    ctx.moveTo(rightLegX, baseY);
    ctx.lineTo(rightLegX, baseY + 26);
    ctx.stroke();

    // Central screw & circular disc
    const tipY = state.surface === "convex" ? baseY - curveDipPx : baseY + curveDipPx;
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerScrewX, baseY - 68);
    ctx.lineTo(centerScrewX, tipY);
    ctx.stroke();

    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.fillRect(centerScrewX - 45, baseY - 54, 90, 14);
    ctx.strokeRect(centerScrewX - 45, baseY - 54, 90, 14);

    // Formula summary box on right
    const boxX = 530;
    const boxY = 64;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(boxX, boxY, 320, 172);
    ctx.strokeRect(boxX, boxY, 320, 172);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "ගෝලමාන සූත්‍රය (SPHEROMETER FORMULA)" : "SPHEROMETER FORMULA",
      boxX + 16,
      boxY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("R = (a² / 6h) + (h / 2)", boxX + 16, boxY + 62);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`R = ${radiusCm.toFixed(2)} cm`, boxX + 16, boxY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "කවාකාර පරිමාණය මඟින් h නිවැරදිව කියවා R ගණනය කරන්න."
        : "Read sagitta h from the circular scale and compute R.",
      boxX + 16,
      boxY + 134
    );
  }

  function onDragX(x, lang, ui) {
    const baseLeft = 200;
    const span = 260;
    const ratio = clamp((x - baseLeft) / span, 0, 1);
    state.sagittaMm = Math.round(clamp(0.2 + ratio * 3.8, 0.2, 4) * 100) / 100;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
