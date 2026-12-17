window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p01"] = (function () {
  const state = {
    specimen: "block", // "block" | "pvc" | "sphere" | "cylinder"
    dimMode: "length", // "length" | "outerD" | "innerD" | "depth"
    jawOpenCm: 4.0, // Current jaw / depth opening in cm (0.00 to 6.50 cm)
    leastCountCm: 0.01, // 0.01 cm = 0.1 mm
    zeroErrorMm: 0.0, // Zero error in mm (e.g., +0.3 mm or -0.2 mm)
    // Sample true specimen dimensions (cm)
    blockDims: { l: 6.0, b: 4.0, h: 2.0 },
    pvcDims: { doCm: 1.8, diCm: 1.3, lCm: 6.0 },
    sphereDims: { dCm: 2.0 },
    cylDims: { dCm: 2.4, lCm: 4.5 }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function roundToLc(valCm, lcCm) {
    return Math.round(valCm / lcCm) * lcCm;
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

  function setActiveTargetCm(valCm) {
    const v = clamp(valCm, 0.2, 6.5);
    if (state.specimen === "block") {
      if (state.dimMode === "outerD") state.blockDims.b = v;
      else if (state.dimMode === "innerD") state.blockDims.h = v;
      else state.blockDims.l = v;
    } else if (state.specimen === "pvc") {
      if (state.dimMode === "outerD") state.pvcDims.doCm = v;
      else if (state.dimMode === "innerD") state.pvcDims.diCm = v;
      else state.pvcDims.lCm = v;
    } else if (state.specimen === "sphere") {
      state.sphereDims.dCm = v;
    } else {
      if (state.dimMode === "depth") state.cylDims.lCm = v;
      else state.cylDims.dCm = v;
    }
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Lab bench gradient background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#091529");
    bg.addColorStop(1, "#060d1a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const zeroErrCm = state.zeroErrorMm * 0.1;
    // Observed reading includes zero error offset
    const observedReadingCm = clamp(roundToLc(state.jawOpenCm + zeroErrCm, state.leastCountCm), 0, 7.0);
    // Corrected reading after removing zero error
    const correctedReadingCm = Math.max(0, observedReadingCm - zeroErrCm);

    // Main scale & Vernier coincidence breakdown
    const mainScaleCm = Math.floor(observedReadingCm * 10) / 10;
    const vernierDiv = clamp(Math.round(((observedReadingCm - mainScaleCm) / state.leastCountCm) % 10), 0, 9);
    const volCm3 = computeVolumeCm3();
    const targetCm = activeTargetCm();
    const diffCm = Math.abs(correctedReadingCm - targetCm);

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
        ? "හනු (Jaws) මත drag කර හෝ පාලක වෙනස් කර වර්නියර් කැලිපර පාඨාංකය, මූලාංක ශෝධනය සහ පරිමාව පරීක්ෂා කරන්න"
        : "Drag across the caliper jaws or adjust controls to take Vernier readings, apply zero correction, and compute volume";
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
        <strong style="color:#34d399">#${vernierDiv} (${(vernierDiv * state.leastCountCm).toFixed(2)} cm)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "මූලාංක වරද (ZERO ERR)" : "ZERO ERROR"}</small>
        <strong>${state.zeroErrorMm >= 0 ? "+" : ""}${state.zeroErrorMm.toFixed(1)} mm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p01Init) {
      ui.controlsEl.dataset.p01Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "භාණ්ඩය (Specimen)" : "Specimen"}</span>
          <select id="p01SpecSel">
            <option value="block" selected>Wooden Block (l×b×h)</option>
            <option value="pvc">PVC Pipe (d_o, d_i, l)</option>
            <option value="sphere">Solid Sphere (d)</option>
            <option value="cylinder">Hollow Cylinder (d, l)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "මනින මානය (Dimension)" : "Measure Dim"}</span>
          <select id="p01DimSel">
            <option value="length" selected>Length / Primary (cm)</option>
            <option value="outerD">Breadth / Outer d_o (cm)</option>
            <option value="innerD">Height / Inner d_i (cm)</option>
            <option value="depth">Depth / Length l (cm)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "මූලාංක වරද (mm)" : "Zero Error (mm)"}</span>
          <select id="p01ZeroSel">
            <option value="-0.2">-0.2 mm (Negative)</option>
            <option value="0.0" selected>0.0 mm (None)</option>
            <option value="0.3">+0.3 mm (Positive)</option>
          </select>
        </label>
        <label style="flex:1;min-width:170px;">
          <span>${lang === "si" ? "හනු විවරය (0.0 – 6.5 cm)" : "Jaw Opening (0.0 – 6.5 cm)"}</span>
          <input id="p01JawSlider" type="range" min="0" max="6.5" step="0.01" value="${state.jawOpenCm}" />
        </label>
        <button id="p01FitBtn" type="button" style="padding:6px 10px;border-radius:6px;border:1px solid #38bdf8;background:#0f294a;color:#e0f2fe;cursor:pointer;font-size:12px;">
          ${lang === "si" ? "භාණ්ඩයට සවි කරන්න" : "Fit to Specimen"}
        </button>
      `;

      ui.controlsEl.querySelector("#p01SpecSel").addEventListener("change", (e) => {
        state.specimen = e.target.value;
        state.jawOpenCm = clamp(activeTargetCm(), 0, 6.5);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p01DimSel").addEventListener("change", (e) => {
        state.dimMode = e.target.value;
        state.jawOpenCm = clamp(activeTargetCm(), 0, 6.5);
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
        state.jawOpenCm = clamp(activeTargetCm(), 0, 6.5);
        ui.redraw();
      });
    }

    const specSel = ui.controlsEl.querySelector("#p01SpecSel");
    const dimSel = ui.controlsEl.querySelector("#p01DimSel");
    const zeroSel = ui.controlsEl.querySelector("#p01ZeroSel");
    const jawSlider = ui.controlsEl.querySelector("#p01JawSlider");
    if (specSel) specSel.value = state.specimen;
    if (dimSel) dimSel.value = state.dimMode;
    if (zeroSel) zeroSel.value = String(state.zeroErrorMm);
    if (jawSlider) jawSlider.value = state.jawOpenCm.toFixed(2);

    // --- LEFT: Realistic Steel Vernier Caliper & Specimen Diagram ---
    const pxPerCm = 36;
    const beamX = 115;
    const beamY = 102;
    const beamW = 285;
    const beamH = 26;

    // Fixed left external & internal jaws
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;

    // Fixed upper internal jaw
    ctx.beginPath();
    ctx.moveTo(beamX, beamY);
    ctx.lineTo(beamX - 28, beamY - 24);
    ctx.lineTo(beamX - 28, beamY - 36);
    ctx.lineTo(beamX + 18, beamY - 36);
    ctx.lineTo(beamX + 26, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fixed lower external jaw
    ctx.beginPath();
    ctx.moveTo(beamX, beamY + beamH);
    ctx.lineTo(beamX - 36, beamY + beamH + 68);
    ctx.lineTo(beamX - 22, beamY + beamH + 68);
    ctx.lineTo(beamX + 28, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main beam body (brushed steel)
    const steelGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
    steelGrad.addColorStop(0, "#64748b");
    steelGrad.addColorStop(0.5, "#94a3b8");
    steelGrad.addColorStop(1, "#475569");
    ctx.fillStyle = steelGrad;
    ctx.fillRect(beamX, beamY, beamW, beamH);
    ctx.strokeRect(beamX, beamY, beamW, beamH);

    // Main scale graduations (0 to 7 cm, every 0.1 cm = 1 mm)
    ctx.fillStyle = "#081224";
    ctx.strokeStyle = "#081224";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    for (let mm = 0; mm <= 70; mm++) {
      const xTick = beamX + mm * 0.1 * pxPerCm;
      if (xTick > beamX + beamW - 4) break;
      const isMajorCm = mm % 10 === 0;
      const isHalfCm = mm % 5 === 0;
      const tickLen = isMajorCm ? 12 : isHalfCm ? 8 : 5;
      ctx.lineWidth = isMajorCm ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.moveTo(xTick, beamY + beamH);
      ctx.lineTo(xTick, beamY + beamH - tickLen);
      ctx.stroke();
      if (isMajorCm) {
        ctx.fillText(String(mm / 10), xTick, beamY + beamH - 14);
      }
    }

    // Sliding Vernier carriage & jaws positioned by jawOpenCm
    const slideX = beamX + clamp(state.jawOpenCm, 0, 6.5) * pxPerCm;

    // Sliding upper internal jaw
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(slideX, beamY);
    ctx.lineTo(slideX - 18, beamY - 36);
    ctx.lineTo(slideX + 24, beamY - 36);
    ctx.lineTo(slideX + 24, beamY - 24);
    ctx.lineTo(slideX + 14, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sliding lower external jaw
    ctx.beginPath();
    ctx.moveTo(slideX, beamY + beamH);
    ctx.lineTo(slideX - 16, beamY + beamH + 68);
    ctx.lineTo(slideX - 2, beamY + beamH + 68);
    ctx.lineTo(slideX + 18, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sliding Vernier scale plate (9 mm spanned by 10 vernier divisions -> LC = 0.1 mm)
    const vernierSpanPx = 0.9 * pxPerCm;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.5;
    ctx.fillRect(slideX, beamY + beamH, vernierSpanPx, 18);
    ctx.strokeRect(slideX, beamY + beamH, vernierSpanPx, 18);

    ctx.strokeStyle = "#e2e8f0";
    for (let v = 0; v <= 10; v++) {
      const vx = slideX + (v / 10) * vernierSpanPx;
      ctx.lineWidth = v === 0 || v === 10 || v === vernierDiv ? 1.5 : 0.9;
      ctx.strokeStyle = v === vernierDiv ? "#34d399" : "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(vx, beamY + beamH);
      ctx.lineTo(vx, beamY + beamH + (v % 5 === 0 ? 11 : 7));
      ctx.stroke();
    }

    // Depth rod extending from right end of main scale
    const rodStartX = beamX + beamW;
    const rodY = beamY + 10;
    const rodLen = 28 + clamp(state.jawOpenCm, 0, 6.5) * 10;
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(rodStartX, rodY, rodLen, 5);

    // Specimen preview between external jaws
    const specWpx = clamp(targetCm, 0.4, 6.2) * pxPerCm;
    const specCenterX = beamX + specWpx / 2;
    const specCenterY = beamY + beamH + 34;

    if (state.specimen === "block") {
      ctx.fillStyle = "rgba(217, 119, 6, 0.35)";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.6;
      ctx.fillRect(beamX, specCenterY - 16, specWpx, 32);
      ctx.strokeRect(beamX, specCenterY - 16, specWpx, 32);
    } else if (state.specimen === "pvc") {
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.fillRect(beamX, specCenterY - 18, specWpx, 36);
      ctx.strokeRect(beamX, specCenterY - 18, specWpx, 36);
    } else if (state.specimen === "sphere") {
      const rPx = Math.min(26, specWpx / 2);
      ctx.fillStyle = "rgba(52, 211, 153, 0.28)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(beamX + rPx, specCenterY, rPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(167, 139, 250, 0.25)";
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 1.6;
      ctx.fillRect(beamX, specCenterY - 17, specWpx, 34);
      ctx.strokeRect(beamX, specCenterY - 17, specWpx, 34);
    }

    // Alignment feedback label under caliper
    ctx.font = "11px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = diffCm < 0.03 ? "#34d399" : "#94a3b8";
    ctx.fillText(
      lang === "si"
        ? `භාණ්ඩ මානය: ${targetCm.toFixed(2)} cm  |  වෙනස: ${diffCm.toFixed(2)} cm`
        : `Specimen Dim: ${targetCm.toFixed(2)} cm  |  Delta: ${diffCm.toFixed(2)} cm`,
      78,
      244
    );

    // --- RIGHT: NIE Practical 01 Calculation & Readings Card ---
    const cardX = 435;
    const cardY = 44;
    const cardW = 420;
    const cardH = 198;

    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "පරීක්ෂණ 01 — වර්නියර් පාඨාංක හා පරිමාව"
        : "PRACTICAL 01 — VERNIER READINGS & VOLUME",
      cardX + 16,
      cardY + 26
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "12px monospace";
    ctx.fillText(
      `LC = 0.01 cm (0.1 mm)  |  Obs = ${observedReadingCm.toFixed(2)} cm`,
      cardX + 16,
      cardY + 54
    );
    ctx.fillText(
      `Zero Err = ${state.zeroErrorMm >= 0 ? "+" : ""}${state.zeroErrorMm.toFixed(1)} mm  =>  Corr = ${correctedReadingCm.toFixed(2)} cm`,
      cardX + 16,
      cardY + 78
    );

    ctx.fillStyle = "#34d399";
    if (state.specimen === "block") {
      const { l, b, h: ht } = state.blockDims;
      ctx.fillText(`Block: l=${l.toFixed(1)}cm, b=${b.toFixed(1)}cm, h=${ht.toFixed(1)}cm`, cardX + 16, cardY + 106);
    } else if (state.specimen === "pvc") {
      const { doCm, diCm, lCm } = state.pvcDims;
      ctx.fillText(`PVC: d_o=${doCm.toFixed(1)}cm, d_i=${diCm.toFixed(1)}cm, l=${lCm.toFixed(1)}cm`, cardX + 16, cardY + 106);
    } else if (state.specimen === "sphere") {
      ctx.fillText(`Sphere: diameter d = ${state.sphereDims.dCm.toFixed(2)} cm`, cardX + 16, cardY + 106);
    } else {
      ctx.fillText(`Hollow Cyl: d = ${state.cylDims.dCm.toFixed(2)} cm, depth l = ${state.cylDims.lCm.toFixed(2)} cm`, cardX + 16, cardY + 106);
    }

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 13px monospace";
    ctx.fillText(`Calculated Volume V = ${volCm3.toFixed(2)} cm³`, cardX + 16, cardY + 134);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11.5px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "ශෝධිත පාඨාංකය = නිරීක්ෂිත පාඨාංකය − මූලාංක වරද (ලකුණ සමඟ)."
        : "Corrected reading = Observed reading − signed zero error.",
      cardX + 16,
      cardY + 164
    );
    ctx.fillText(
      lang === "si"
        ? "හනු මත drag කර පහසුවෙන් මිනුම් ලබා ගත හැක."
        : "Drag horizontally across the caliper region to adjust jaw position.",
      cardX + 16,
      cardY + 184
    );
  }

  function onDragX(x, lang, ui) {
    const beamX = 115;
    const pxPerCm = 36;
    const nextCm = clamp((x - beamX) / pxPerCm, 0, 6.5);
    state.jawOpenCm = Math.round(nextCm * 100) / 100;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
