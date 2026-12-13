window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p21"] = (function () {
  const state = {
    prismAngleDeg: 60, // Prism apex angle A (degrees)
    refractiveIndexN: 1.52, // Glass refractive index n
    incidenceDeg: 48 // Angle of incidence i1 on first face (degrees)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function degToRad(d) {
    return (d * Math.PI) / 180;
  }

  function radToDeg(r) {
    return (r * 180) / Math.PI;
  }

  function computeRayAngles(aDeg, n, i1Deg) {
    const sinR1 = clamp(Math.sin(degToRad(i1Deg)) / n, -0.98, 0.98);
    const r1Deg = radToDeg(Math.asin(sinR1));
    const r2Deg = aDeg - r1Deg;
    const sinI2 = n * Math.sin(degToRad(r2Deg));

    if (Math.abs(sinI2) > 1) {
      return { tir: true, r1Deg, r2Deg, i2Deg: NaN, devDeg: NaN };
    }

    const i2Deg = radToDeg(Math.asin(sinI2));
    const devDeg = i1Deg + i2Deg - aDeg;
    return { tir: false, r1Deg, r2Deg, i2Deg, devDeg };
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const ray = computeRayAngles(state.prismAngleDeg, state.refractiveIndexN, state.incidenceDeg);
    const minDevRad =
      2 *
        Math.asin(
          clamp(
            state.refractiveIndexN * Math.sin(degToRad(state.prismAngleDeg / 2)),
            0,
            0.999
          )
        ) -
      degToRad(state.prismAngleDeg);
    const minDevDeg = Math.max(0, radToDeg(minDevRad));

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් පතන කෝණය (i1) වෙනස් කර අපගමන කෝණය (d) හා අවම අපගමනය (D_min) බලන්න"
        : "Drag on the canvas or use the slider to vary incidence angle i1 and inspect deviation d and minimum deviation D_min";
    ui.mainTitleEl.textContent =
      lang === "si" ? "අපගමන කෝණය (DEVIATION d)" : "ANGLE OF DEVIATION (d)";
    ui.mainValEl.textContent = ray.tir
      ? lang === "si"
        ? "පූර්ණ අභ්‍යන්තර පරාවර්තනය (TIR)"
        : "Total Internal Reflection"
      : `${ray.devDeg.toFixed(1)}°  (D_min = ${minDevDeg.toFixed(1)}°)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "පතන කෝණය (i1)" : "INCIDENCE (i1)"}</small>
        <strong>${state.incidenceDeg.toFixed(0)}°</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "නිර්ගමන කෝණය (i2)" : "EMERGENCE (i2)"}</small>
        <strong>${ray.tir ? "TIR" : `${ray.i2Deg.toFixed(1)}°`}</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "වර්තනාංකය (n)" : "REFRACTIVE INDEX (n)"}</small>
        <strong>${state.refractiveIndexN.toFixed(2)}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p21Init) {
      ui.controlsEl.dataset.p21Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "වීදුරු වර්ගය (Glass n)" : "Glass Type (n)"}</span>
          <select id="p21GlassSel">
            <option value="1.52" selected>Crown Glass (n = 1.52)</option>
            <option value="1.62">Dense Flint Glass (n = 1.62)</option>
            <option value="1.48">Acrylic / Perspex (n = 1.48)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "ප්‍රිස්ම කෝණය A" : "Prism Angle A"}</span>
          <select id="p21AngleSel">
            <option value="60" selected>60° Equilateral</option>
            <option value="45">45° Prism</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "පතන කෝණය i1 (20° – 75°)" : "Incidence i1 (20° – 75°)"}</span>
          <input id="p21IncSlider" type="range" min="20" max="75" step="1" value="${state.incidenceDeg}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p21GlassSel").addEventListener("change", (e) => {
        state.refractiveIndexN = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p21AngleSel").addEventListener("change", (e) => {
        state.prismAngleDeg = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p21IncSlider").addEventListener("input", (e) => {
        state.incidenceDeg = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const gSel = ui.controlsEl.querySelector("#p21GlassSel");
    const aSel = ui.controlsEl.querySelector("#p21AngleSel");
    const iSlider = ui.controlsEl.querySelector("#p21IncSlider");
    if (gSel) gSel.value = String(state.refractiveIndexN);
    if (aSel) aSel.value = String(state.prismAngleDeg);
    if (iSlider) iSlider.value = state.incidenceDeg;

    // Prism cross-section & light ray path on left
    const apexX = 245;
    const apexY = 62;
    const halfBase = state.prismAngleDeg === 60 ? 92 : 76;
    const baseY = 224;
    const leftBaseX = apexX - halfBase;
    const rightBaseX = apexX + halfBase;

    ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(apexX, apexY);
    ctx.lineTo(rightBaseX, baseY);
    ctx.lineTo(leftBaseX, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Entry point on left face
    const hitT = 0.52;
    const hitX = apexX + (leftBaseX - apexX) * hitT;
    const hitY = apexY + (baseY - apexY) * hitT;

    // Incoming ray
    const inLen = 95;
    const incAngleCanvas = degToRad(-25 + (state.incidenceDeg - 48) * 0.55);
    const startX = hitX - inLen * Math.cos(incAngleCanvas);
    const startY = hitY - inLen * Math.sin(incAngleCanvas);

    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(hitX, hitY);
    ctx.stroke();

    // Refracted ray inside prism toward right face
    const exitX = apexX + (rightBaseX - apexX) * 0.56;
    const exitY = apexY + (baseY - apexY) * 0.56;

    ctx.strokeStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(hitX, hitY);
    ctx.lineTo(exitX, exitY);
    ctx.stroke();

    // Emergent ray (if no TIR)
    if (!ray.tir) {
      const outLen = 95;
      const outAngleCanvas = degToRad(18 + (ray.devDeg - minDevDeg) * 0.5);
      const endX = exitX + outLen * Math.cos(outAngleCanvas);
      const endY = exitY + outLen * Math.sin(outAngleCanvas);

      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(exitX, exitY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }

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
      lang === "si" ? "ප්‍රිස්ම වර්තනාංක සූත්‍රය" : "PRISM REFRACTIVE INDEX FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("n = sin[(A + D_min) / 2] / sin(A / 2)", cardX + 16, cardY + 62);
    ctx.fillText(`A = ${state.prismAngleDeg}°  |  i1 = ${state.incidenceDeg}°  |  D_min = ${minDevDeg.toFixed(1)}°`, cardX + 16, cardY + 92);

    ctx.fillStyle = "#34d399";
    ctx.fillText(
      ray.tir
        ? lang === "si"
          ? "i1 වෙනස් කර පූර්ණ අභ්‍යන්තර පරාවර්තනයෙන් මිදෙන්න."
          : "Adjust i1 to exit Total Internal Reflection."
        : `Deviation d = ${ray.devDeg.toFixed(1)}°   |   n = ${state.refractiveIndexN.toFixed(2)}`,
      cardX + 16,
      cardY + 124
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "අවම අපගමනයේදී (D_min) ප්‍රිස්මය තුළ කිරණය භූමියට සමාන්තර වේ."
        : "At minimum deviation (D_min), refracted ray is symmetric inside.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 135) / 240, 0, 1);
    state.incidenceDeg = Math.round(clamp(20 + ratio * 55, 20, 75));
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
