window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p01"] = (function () {
  const state = {
    specimen: "block", // "block" | "pvc" | "sphere" | "cylinder"
    dimMode: "length", // "length" | "outerD" | "innerD" | "depth"
    jawOpenCm: 6.0, // Current jaw / depth opening in cm (0.00 to 7.00 cm)
    leastCountCm: 0.01, // 0.01 cm = 0.1 mm
    zeroErrorMm: 0.0, // Zero error in mm (-0.2, 0.0, +0.3)
    showSideBox: false, // Hidden by default; opened via button to give full width to practical
    blockDims: { l: 6.0, b: 4.0, h: 2.0 },
    pvcDims: { doCm: 1.8, diCm: 1.3, lCm: 6.0 },
    sphereDims: { dCm: 2.0 },
    cylDims: { dCm: 2.4, lCm: 4.5 },
    lastLayout: { beamX: 110, pxPerCm: 48 }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function toHundredths(cm) {
    return Math.round(clamp(cm, 0, 7.0) * 100);
  }

  function computeVolumeCm3() {
    if (state.specimen === "block") {
      return state.blockDims.l * state.blockDims.b * state.blockDims.h;
    }
    if (state.specimen === "pvc") {
      const ro = state.pvcDims.doCm / 2;
      const ri = state.pvcDims.diCm / 2;
      return Math.PI * (ro * ro - ri * ri) * state.pvcDims.lCm;
    }
    if (state.specimen === "sphere") {
      const r = state.sphereDims.dCm / 2;
      return (4 / 3) * Math.PI * r * r * r;
    }
    const r = state.cylDims.dCm / 2;
    return Math.PI * r * r * state.cylDims.lCm;
  }

  function activeTargetCm() {
    if (state.specimen === "block") {
      if (state.dimMode === "outerD") return state.blockDims.b;
      if (state.dimMode === "innerD") return state.blockDims.h;
      return state.blockDims.l;
    }
    if (state.specimen === "pvc") {
      if (state.dimMode === "outerD") return state.pvcDims.doCm;
      if (state.dimMode === "innerD") return state.pvcDims.diCm;
      return state.pvcDims.lCm;
    }
    if (state.specimen === "sphere") {
      return state.sphereDims.dCm;
    }
    if (state.dimMode === "depth") return state.cylDims.lCm;
    return state.cylDims.dCm;
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b182e");
    bg.addColorStop(1, "#060d19");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const jawHund = toHundredths(state.jawOpenCm);
    const jawCm = jawHund / 100;
    const zeroErrHund = Math.round(state.zeroErrorMm * 10);
    const obsHund = clamp(jawHund + zeroErrHund, 0, 700);
    const corrHund = clamp(obsHund - zeroErrHund, 0, 700);

    const observedReadingCm = obsHund / 100;
    const correctedReadingCm = corrHund / 100;

    const mainScaleHund = Math.floor(obsHund / 10) * 10;
    const mainScaleCm = mainScaleHund / 100;
    const vernierDiv = obsHund % 10;

    const volCm3 = computeVolumeCm3();
    const targetCm = activeTargetCm();
    const diffCm = Math.abs(correctedReadingCm - targetCm);
    const isDepthMode = state.specimen === "cylinder" && state.dimMode === "depth";

    const specimenName =
      state.specimen === "block"
        ? lang === "si"
          ? "ලී කුට්ටිය"
          : "Wooden Block"
        : state.specimen === "pvc"
        ? lang === "si"
          ? "PVC නළ කැබැල්ල"
          : "PVC Pipe"
        : state.specimen === "sphere"
        ? lang === "si"
          ? "ඝන ගෝලය"
          : "Solid Sphere"
        : lang === "si"
        ? "කුහර සිලින්ඩරය"
        : "Hollow Cylinder";

    ui.hintEl.textContent =
      lang === "si"
        ? "හනු (Jaws) හෝ ගැඹුර මනින කූර මත drag කර පාඨාංක ලබා ගන්න; විස්තර පෙට්ටිය සඳහා 'පාඨාංක පෙන්වන්න' ඔබන්න"
        : "Drag across the caliper jaws or depth rod to measure; click 'Show Readings' to open the side summary box";
    ui.mainTitleEl.textContent =
      lang === "si"
        ? `ශෝධිත පාඨාංකය (${specimenName})`
        : `CORRECTED READING (${specimenName})`;
    ui.mainValEl.textContent = `${correctedReadingCm.toFixed(2)} cm  (Vol = ${volCm3.toFixed(2)} cm³)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රධාන පරිමාණය (MSR)" : "MAIN SCALE (MSR)"}</small>
        <strong>${mainScaleCm.toFixed(1)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සමපාත වර්නියර් කොටස" : "VERNIER COINCIDENCE"}</small>
        <strong style="color:#34d399">#${vernierDiv} (${(vernierDiv * 0.01).toFixed(2)} cm)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "මූලාංක වරද (ZERO ERR)" : "ZERO ERROR"}</small>
        <strong>${state.zeroErrorMm >= 0 ? "+" : ""}${state.zeroErrorMm.toFixed(1)} mm</strong>
      </div>
    `;

    if (ui.controlsEl.dataset.p01Lang !== lang) {
      ui.controlsEl.dataset.p01Lang = lang;
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "භාණ්ඩය (Specimen)" : "Specimen"}</span>
          <select id="p01SpecSel">
            <option value="block">${lang === "si" ? "ලී කුට්ටිය (l×b×h)" : "Wooden Block (l×b×h)"}</option>
            <option value="pvc">${lang === "si" ? "PVC නළය (d_o, d_i, l)" : "PVC Pipe (d_o, d_i, l)"}</option>
            <option value="sphere">${lang === "si" ? "ඝන ගෝලය (d)" : "Solid Sphere (d)"}</option>
            <option value="cylinder">${lang === "si" ? "කුහර සිලින්ඩරය (d, ගැඹුර l)" : "Hollow Cylinder (d, depth l)"}</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "මනින මානය (Dimension)" : "Measure Dim"}</span>
          <select id="p01DimSel">
            <option value="length">${lang === "si" ? "දිග / ප්‍රධාන (cm)" : "Length / Primary (cm)"}</option>
            <option value="outerD">${lang === "si" ? "පළල / බාහිර d_o (cm)" : "Breadth / Outer d_o (cm)"}</option>
            <option value="innerD">${lang === "si" ? "උස / අභ්‍යන්තර d_i (cm)" : "Height / Inner d_i (cm)"}</option>
            <option value="depth">${lang === "si" ? "ගැඹුර / දිග l (cm)" : "Depth / Length l (cm)"}</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "මූලාංක වරද (mm)" : "Zero Error (mm)"}</span>
          <select id="p01ZeroSel">
            <option value="-0.2">-0.2 mm (${lang === "si" ? "සෘණ" : "Negative"})</option>
            <option value="0.0">0.0 mm (${lang === "si" ? "නැත" : "None"})</option>
            <option value="0.3">+0.3 mm (${lang === "si" ? "ධන" : "Positive"})</option>
          </select>
        </label>
        <label style="flex:1;min-width:155px;">
          <span>${lang === "si" ? "හනු / ගැඹුරු විවරය (0.0–7.0 cm)" : "Opening (0.0–7.0 cm)"}</span>
          <input id="p01JawSlider" type="range" min="0" max="7" step="0.01" value="${jawCm}" />
        </label>
        <button id="p01FitBtn" type="button" style="padding:6px 10px;border-radius:6px;border:1px solid #38bdf8;background:#0f294a;color:#e0f2fe;cursor:pointer;font-size:12px;">
          ${lang === "si" ? "භාණ්ඩයට සවි කරන්න" : "Fit"}
        </button>
        <button id="p01BoxBtn" type="button" style="padding:6px 10px;border-radius:6px;border:1px solid #34d399;background:#062e24;color:#a7f3d0;cursor:pointer;font-size:12px;">
          ${lang === "si" ? "පාඨාංක පෙන්වන්න" : "Show Readings"}
        </button>
      `;

      ui.controlsEl.querySelector("#p01SpecSel").addEventListener("change", (e) => {
        state.specimen = e.target.value;
        if (state.specimen === "cylinder") {
          state.dimMode = "depth";
        } else if (state.specimen === "sphere") {
          state.dimMode = "length";
        }
        state.jawOpenCm = clamp(activeTargetCm(), 0, 7.0);
        ui.redraw();
      });

      ui.controlsEl.querySelector("#p01DimSel").addEventListener("change", (e) => {
        state.dimMode = e.target.value;
        state.jawOpenCm = clamp(activeTargetCm(), 0, 7.0);
        ui.redraw();
      });

      ui.controlsEl.querySelector("#p01ZeroSel").addEventListener("change", (e) => {
        state.zeroErrorMm = parseFloat(e.target.value);
        ui.redraw();
      });

      ui.controlsEl.querySelector("#p01JawSlider").addEventListener("input", (e) => {
        state.jawOpenCm = parseFloat(e.target.value);
        ui.redraw();
      });

      ui.controlsEl.querySelector("#p01FitBtn").addEventListener("click", () => {
        state.jawOpenCm = clamp(activeTargetCm(), 0, 7.0);
        ui.redraw();
      });

      ui.controlsEl.querySelector("#p01BoxBtn").addEventListener("click", () => {
        state.showSideBox = !state.showSideBox;
        ui.redraw();
      });
    }

    const specSel = ui.controlsEl.querySelector("#p01SpecSel");
    const dimSel = ui.controlsEl.querySelector("#p01DimSel");
    const zeroSel = ui.controlsEl.querySelector("#p01ZeroSel");
    const jawSlider = ui.controlsEl.querySelector("#p01JawSlider");
    const boxBtn = ui.controlsEl.querySelector("#p01BoxBtn");
    if (specSel) specSel.value = state.specimen;
    if (dimSel) dimSel.value = state.dimMode;
    if (zeroSel) zeroSel.value = String(state.zeroErrorMm);
    if (jawSlider) jawSlider.value = jawCm.toFixed(2);
    if (boxBtn) {
      boxBtn.textContent = state.showSideBox
        ? lang === "si"
          ? "පාඨාංක සඟවන්න"
          : "Hide Readings"
        : lang === "si"
        ? "පාඨාංක පෙන්වන්න"
        : "Show Readings";
    }

    // --- FULL-WIDTH PRACTICAL AREA WHEN SIDE BOX IS HIDDEN ---
    const cardW = state.showSideBox ? Math.min(340, Math.max(240, Math.floor(w * 0.36))) : 0;
    const rightBound = state.showSideBox ? w - cardW - 24 : w - 24;
    const beamX = Math.max(76, Math.min(130, Math.floor(rightBound * 0.14)));
    // Reserve space on right for depth rod extension
    const maxScaleSpan = Math.max(220, rightBound - beamX - 92);
    const pxPerCm = clamp(maxScaleSpan / 7.0, 28, 66);
    const beamW = pxPerCm * 7.2;
    const beamY = 98;
    const beamH = 26;
    const slideX = beamX + jawCm * pxPerCm;

    state.lastLayout = { beamX, pxPerCm };

    // 1. Depth measuring rod (tail strip) coming out of rear of main beam
    const rodX = beamX + beamW;
    const rodLenPx = Math.max(16, (jawCm / 7.0) * 78);
    const rodGrad = ctx.createLinearGradient(rodX, beamY + 10, rodX + rodLenPx, beamY + 16);
    rodGrad.addColorStop(0, "#94a3b8");
    rodGrad.addColorStop(1, isDepthMode ? "#38bdf8" : "#e2e8f0");
    ctx.fillStyle = rodGrad;
    ctx.strokeStyle = isDepthMode ? "#38bdf8" : "#cbd5e1";
    ctx.lineWidth = isDepthMode ? 1.8 : 1.1;
    ctx.fillRect(rodX, beamY + 10, rodLenPx, 6);
    ctx.strokeRect(rodX, beamY + 10, rodLenPx, 6);

    ctx.font = "10.5px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = isDepthMode ? "#38bdf8" : "#94a3b8";
    ctx.fillText(
      lang === "si" ? `ගැඹුර මනින කූර: ${jawCm.toFixed(2)} cm` : `Depth Bar: ${jawCm.toFixed(2)} cm`,
      Math.min(rodX, rightBound - 150),
      beamY - 6
    );

    // 2. Fixed left jaws (straight vertical inner measuring edge at beamX)
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;

    // Upper fixed internal jaw (outer measuring face on top-right)
    ctx.beginPath();
    ctx.moveTo(beamX, beamY);
    ctx.lineTo(beamX - 24, beamY - 26);
    ctx.lineTo(beamX - 24, beamY - 40);
    ctx.lineTo(beamX + 14, beamY - 40);
    ctx.lineTo(beamX + 20, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower fixed external jaw (straight vertical measuring face at beamX)
    ctx.beginPath();
    ctx.moveTo(beamX, beamY + beamH);
    ctx.lineTo(beamX - 28, beamY + beamH + 68);
    ctx.lineTo(beamX - 10, beamY + beamH + 68);
    ctx.lineTo(beamX + 22, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Main scale beam (0 to 7 cm)
    const steelGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
    steelGrad.addColorStop(0, "#64748b");
    steelGrad.addColorStop(0.5, "#cbd5e1");
    steelGrad.addColorStop(1, "#475569");
    ctx.fillStyle = steelGrad;
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 1.2;
    ctx.fillRect(beamX, beamY, beamW, beamH);
    ctx.strokeRect(beamX, beamY, beamW, beamH);

    // Main scale graduations (every 1 mm, labeled every 1 cm)
    ctx.fillStyle = "#081224";
    ctx.strokeStyle = "#081224";
    ctx.font = "bold 9.5px monospace";
    ctx.textAlign = "center";
    for (let mm = 0; mm <= 70; mm++) {
      const xTick = beamX + mm * 0.1 * pxPerCm;
      if (xTick > beamX + beamW - 2) break;
      const isMajorCm = mm % 10 === 0;
      const isHalfCm = mm % 5 === 0;
      const tickLen = isMajorCm ? 13 : isHalfCm ? 9 : 5;
      ctx.lineWidth = isMajorCm ? 1.5 : 0.9;
      ctx.beginPath();
      ctx.moveTo(xTick, beamY + beamH);
      ctx.lineTo(xTick, beamY + beamH - tickLen);
      ctx.stroke();
      if (isMajorCm) {
        ctx.fillText(String(mm / 10), xTick, beamY + beamH - 15);
      }
    }

    // 4. Sliding Vernier carriage & jaws (zero line at slideX)
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;

    // Sliding upper internal jaw
    ctx.beginPath();
    ctx.moveTo(slideX, beamY);
    ctx.lineTo(slideX - 14, beamY - 40);
    ctx.lineTo(slideX + 24, beamY - 40);
    ctx.lineTo(slideX + 24, beamY - 26);
    ctx.lineTo(slideX + 14, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sliding lower external jaw (vertical face at slideX)
    ctx.beginPath();
    ctx.moveTo(slideX, beamY + beamH);
    ctx.lineTo(slideX - 10, beamY + beamH + 68);
    ctx.lineTo(slideX + 6, beamY + beamH + 68);
    ctx.lineTo(slideX + 18, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vernier scale plate (9 mm spanned by 10 divisions -> LC = 0.1 mm)
    const vernierSpanPx = 0.9 * pxPerCm;
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.5;
    ctx.fillRect(slideX, beamY + beamH, vernierSpanPx, 19);
    ctx.strokeRect(slideX, beamY + beamH, vernierSpanPx, 19);

    ctx.font = "8px monospace";
    ctx.textAlign = "center";
    for (let v = 0; v <= 10; v++) {
      const vx = slideX + (v / 10) * vernierSpanPx;
      const isCoinc = v === vernierDiv;
      ctx.lineWidth = v === 0 || v === 10 || isCoinc ? 1.7 : 0.9;
      ctx.strokeStyle = isCoinc ? "#34d399" : "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(vx, beamY + beamH);
      ctx.lineTo(vx, beamY + beamH + (v % 5 === 0 ? 12 : 8));
      ctx.stroke();
    }

    // 5. Realistic Specimen / Hollow Cylinder Depth Setup
    const specWpx = clamp(targetCm, 0.3, 7.0) * pxPerCm;
    const jawZoneY = beamY + beamH + 34;

    if (isDepthMode) {
      // Hollow cylinder with depth rod measuring from top rim down to inner floor
      const cylLeft = beamX + 28;
      const cylTop = 152;
      const cylW = 108;
      const cylH = 78;

      ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.fillRect(cylLeft, cylTop, cylW, cylH);
      ctx.strokeRect(cylLeft, cylTop, cylW, cylH);

      // Inner cavity floor
      ctx.strokeStyle = "#34d399";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cylLeft + 8, cylTop + cylH - 12);
      ctx.lineTo(cylLeft + cylW - 8, cylTop + cylH - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Depth probe bar going down into the hollow cylinder
      const probeLen = clamp((jawCm / 6.5) * (cylH - 14), 6, cylH - 14);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cylLeft + cylW / 2 - 3, cylTop - 6, 6, probeLen + 6);
    } else if (state.specimen === "block") {
      ctx.fillStyle = "rgba(180, 83, 9, 0.42)";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.6;
      ctx.fillRect(beamX, jawZoneY - 15, specWpx, 30);
      ctx.strokeRect(beamX, jawZoneY - 15, specWpx, 30);
    } else if (state.specimen === "pvc") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.fillRect(beamX, jawZoneY - 16, specWpx, 32);
      ctx.strokeRect(beamX, jawZoneY - 16, specWpx, 32);
      ctx.fillStyle = "rgba(8, 18, 36, 0.72)";
      ctx.fillRect(beamX, jawZoneY - 7, specWpx, 14);
    } else if (state.specimen === "sphere") {
      const rPx = clamp(specWpx / 2, 10, 28);
      const cx = beamX + rPx;
      const radGrad = ctx.createRadialGradient(cx - rPx * 0.35, jawZoneY - rPx * 0.35, rPx * 0.1, cx, jawZoneY, rPx);
      radGrad.addColorStop(0, "#6ee7b7");
      radGrad.addColorStop(0.65, "#10b981");
      radGrad.addColorStop(1, "#064e3b");
      ctx.fillStyle = radGrad;
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, jawZoneY, rPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(167, 139, 250, 0.26)";
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 1.6;
      ctx.fillRect(beamX, jawZoneY - 15, specWpx, 30);
      ctx.strokeRect(beamX, jawZoneY - 15, specWpx, 30);
    }

    // Bottom status bar inside practical area
    ctx.font = "11.5px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = diffCm < 0.03 ? "#34d399" : "#94a3b8";
    ctx.fillText(
      lang === "si"
        ? `භාණ්ඩ මානය: ${targetCm.toFixed(2)} cm  |  හනු විවරය: ${jawCm.toFixed(2)} cm  |  වෙනස: ${diffCm.toFixed(2)} cm`
        : `Specimen Dim: ${targetCm.toFixed(2)} cm  |  Jaw/Rod: ${jawCm.toFixed(2)} cm  |  Delta: ${diffCm.toFixed(2)} cm`,
      24,
      h - 14
    );

    // --- OPTIONAL SIDE BOX (ONLY WHEN OPENED BY BUTTON) ---
    if (state.showSideBox) {
      const cardX = w - cardW - 16;
      const cardY = 28;
      const cardH = Math.min(206, h - 44);

      ctx.fillStyle = "#0f1e36";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 12.5px sans-serif";
      ctx.fillText(
        lang === "si"
          ? "පරීක්ෂණ 01 — පාඨාංක හා පරිමාව"
          : "PRACTICAL 01 — READINGS & VOLUME",
        cardX + 14,
        cardY + 24
      );

      ctx.fillStyle = "#f1f5f9";
      ctx.font = "11px monospace";
      ctx.fillText(
        `LC = 0.01 cm (0.1 mm) | Obs = ${observedReadingCm.toFixed(2)} cm`,
        cardX + 14,
        cardY + 50
      );
      ctx.fillText(
        `Zero = ${state.zeroErrorMm >= 0 ? "+" : ""}${state.zeroErrorMm.toFixed(1)} mm => Corr = ${correctedReadingCm.toFixed(2)} cm`,
        cardX + 14,
        cardY + 72
      );

      ctx.fillStyle = "#34d399";
      if (state.specimen === "block") {
        const { l, b, h: ht } = state.blockDims;
        ctx.fillText(`Block: l=${l.toFixed(1)}cm, b=${b.toFixed(1)}cm, h=${ht.toFixed(1)}cm`, cardX + 14, cardY + 98);
      } else if (state.specimen === "pvc") {
        const { doCm, diCm, lCm } = state.pvcDims;
        ctx.fillText(`PVC: d_o=${doCm.toFixed(1)}cm, d_i=${diCm.toFixed(1)}cm, l=${lCm.toFixed(1)}cm`, cardX + 14, cardY + 98);
      } else if (state.specimen === "sphere") {
        ctx.fillText(`Sphere: diameter d = ${state.sphereDims.dCm.toFixed(2)} cm`, cardX + 14, cardY + 98);
      } else {
        ctx.fillText(`Hollow Cyl: d = ${state.cylDims.dCm.toFixed(2)} cm, l = ${state.cylDims.lCm.toFixed(2)} cm`, cardX + 14, cardY + 98);
      }

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Volume V = ${volCm3.toFixed(2)} cm³`, cardX + 14, cardY + 124);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px sans-serif";
      ctx.fillText(
        lang === "si"
          ? "ශෝධිත පාඨාංකය = නිරීක්ෂිත − මූලාංක වරද."
          : "Corrected = Observed − signed zero error.",
        cardX + 14,
        cardY + 154
      );
    }
  }

  function onDragX(x, lang, ui) {
    const { beamX, pxPerCm } = state.lastLayout;
    const nextCm = clamp((x - beamX) / pxPerCm, 0, 7.0);
    state.jawOpenCm = Math.round(nextCm * 100) / 100;
    if (ui && typeof ui.redraw === "function") {
      ui.redraw();
      return;
    }
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
