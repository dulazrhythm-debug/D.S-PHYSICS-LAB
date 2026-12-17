window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p01"] = (function () {
  const state = {
    specimen: "block", // "block" | "pvc" | "sphere" | "cylinder"
    dimMode: "length", // "length" | "outerD" | "innerD" | "depth"
    jawOpenCm: 6.0, // Current jaw / depth opening in cm (0.00 to 7.00 cm)
    leastCountCm: 0.01, // 0.01 cm = 0.1 mm
    zeroErrorMm: 0.0, // Zero error in mm (-0.2, 0.0, +0.3)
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

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Rich dark workshop backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0b182e");
    bg.addColorStop(1, "#060d19");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const zeroErrCm = state.zeroErrorMm * 0.1;
    const jawCm = clamp(roundToLc(state.jawOpenCm, state.leastCountCm), 0, 7.0);
    const observedReadingCm = clamp(roundToLc(jawCm + zeroErrCm, state.leastCountCm), 0, 7.0);
    const correctedReadingCm = Math.max(0, roundToLc(observedReadingCm - zeroErrCm, state.leastCountCm));

    const mainScaleCm = Math.floor(observedReadingCm * 10) / 10;
    const vernierDiv = clamp(
      Math.round(((observedReadingCm - mainScaleCm) / state.leastCountCm) % 10),
      0,
      9
    );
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
        ? "කැලිපරයේ හනු හෝ ගැඹුර මනින කූර මත drag කර හෝ පාලක වෙනස් කර මිනුම්, මූලාංක ශෝධනය සහ පරිමාව බලන්න"
        : "Drag across the caliper jaws/depth rod or adjust controls to inspect readings, zero correction, and volume";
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
            <option value="cylinder">Hollow Cylinder (d, depth l)</option>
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
          <span>${lang === "si" ? "හනු / ගැඹුරු විවරය (0.0 – 7.0 cm)" : "Opening (0.0 – 7.0 cm)"}</span>
          <input id="p01JawSlider" type="range" min="0" max="7" step="0.01" value="${jawCm}" />
        </label>
        <button id="p01FitBtn" type="button" style="padding:6px 10px;border-radius:6px;border:1px solid #38bdf8;background:#0f294a;color:#e0f2fe;cursor:pointer;font-size:12px;">
          ${lang === "si" ? "භාණ්ඩයට සවි කරන්න" : "Fit to Specimen"}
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
    }

    const specSel = ui.controlsEl.querySelector("#p01SpecSel");
    const dimSel = ui.controlsEl.querySelector("#p01DimSel");
    const zeroSel = ui.controlsEl.querySelector("#p01ZeroSel");
    const jawSlider = ui.controlsEl.querySelector("#p01JawSlider");
    if (specSel) specSel.value = state.specimen;
    if (dimSel) dimSel.value = state.dimMode;
    if (zeroSel) zeroSel.value = String(state.zeroErrorMm);
    if (jawSlider) jawSlider.value = jawCm.toFixed(2);

    // --- LEFT: Detailed Vernier Caliper, Depth Probe & Specimen ---
    const pxPerCm = 34;
    const beamX = 112;
    const beamY = 104;
    const beamW = 252; // 0 to ~7.4 cm visible scale
    const beamH = 26;
    const slideX = beamX + jawCm * pxPerCm;

    // 1. Depth measuring rod (tail strip) extending from right end of main beam
    // Moves with the sliding Vernier carriage (jawCm)
    const tailBaseX = beamX + beamW;
    const tailLenPx = Math.max(8, jawCm * pxPerCm * 0.65);
    const tailGrad = ctx.createLinearGradient(tailBaseX, beamY + 9, tailBaseX + tailLenPx, beamY + 17);
    tailGrad.addColorStop(0, "#94a3b8");
    tailGrad.addColorStop(1, isDepthMode ? "#38bdf8" : "#cbd5e1");
    ctx.fillStyle = tailGrad;
    ctx.strokeStyle = isDepthMode ? "#38bdf8" : "#64748b";
    ctx.lineWidth = isDepthMode ? 1.6 : 1.0;
    ctx.fillRect(tailBaseX, beamY + 9, tailLenPx, 7);
    ctx.strokeRect(tailBaseX, beamY + 9, tailLenPx, 7);

    // Depth rod label
    ctx.font = "10px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = isDepthMode ? "#38bdf8" : "#94a3b8";
    ctx.fillText(
      lang === "si" ? `ගැඹුරු කූර (${jawCm.toFixed(2)} cm)` : `Depth Rod (${jawCm.toFixed(2)} cm)`,
      tailBaseX + 2,
      beamY - 5
    );

    // 2. Fixed left jaws (upper internal & lower external)
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.4;

    // Fixed upper internal jaw
    ctx.beginPath();
    ctx.moveTo(beamX, beamY);
    ctx.lineTo(beamX - 24, beamY - 22);
    ctx.lineTo(beamX - 24, beamY - 34);
    ctx.lineTo(beamX + 16, beamY - 34);
    ctx.lineTo(beamX + 24, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fixed lower external jaw with beveled inner measuring face at beamX
    ctx.beginPath();
    ctx.moveTo(beamX, beamY + beamH);
    ctx.lineTo(beamX - 30, beamY + beamH + 62);
    ctx.lineTo(beamX - 16, beamY + beamH + 62);
    ctx.lineTo(beamX + 24, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Main scale beam (brushed stainless steel)
    const steelGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
    steelGrad.addColorStop(0, "#64748b");
    steelGrad.addColorStop(0.5, "#cbd5e1");
    steelGrad.addColorStop(1, "#475569");
    ctx.fillStyle = steelGrad;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.2;
    ctx.fillRect(beamX, beamY, beamW, beamH);
    ctx.strokeRect(beamX, beamY, beamW, beamH);

    // Main scale graduations (0 to 7 cm)
    ctx.fillStyle = "#081224";
    ctx.strokeStyle = "#081224";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    for (let mm = 0; mm <= 72; mm++) {
      const xTick = beamX + mm * 0.1 * pxPerCm;
      if (xTick > beamX + beamW - 3) break;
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

    // 4. Sliding Vernier carriage & jaws
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;

    // Sliding upper internal jaw
    ctx.beginPath();
    ctx.moveTo(slideX, beamY);
    ctx.lineTo(slideX - 16, beamY - 34);
    ctx.lineTo(slideX + 22, beamY - 34);
    ctx.lineTo(slideX + 22, beamY - 22);
    ctx.lineTo(slideX + 14, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sliding lower external jaw
    ctx.beginPath();
    ctx.moveTo(slideX, beamY + beamH);
    ctx.lineTo(slideX - 14, beamY + beamH + 62);
    ctx.lineTo(slideX - 2, beamY + beamH + 62);
    ctx.lineTo(slideX + 16, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sliding Vernier scale plate (9 mm spanned by 10 divisions -> LC = 0.1 mm)
    const vernierSpanPx = 0.9 * pxPerCm;
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.5;
    ctx.fillRect(slideX, beamY + beamH, vernierSpanPx, 18);
    ctx.strokeRect(slideX, beamY + beamH, vernierSpanPx, 18);

    for (let v = 0; v <= 10; v++) {
      const vx = slideX + (v / 10) * vernierSpanPx;
      ctx.lineWidth = v === 0 || v === 10 || v === vernierDiv ? 1.6 : 0.9;
      ctx.strokeStyle = v === vernierDiv ? "#34d399" : "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(vx, beamY + beamH);
      ctx.lineTo(vx, beamY + beamH + (v % 5 === 0 ? 11 : 7));
      ctx.stroke();
    }

    // 5. Realistic Specimen Rendering (either between jaws or hollow cylinder depth cutaway)
    const specWpx = clamp(targetCm, 0.3, 6.8) * pxPerCm;
    const jawZoneY = beamY + beamH + 30;

    if (isDepthMode) {
      // Hollow cylinder cutaway with depth rod measuring from top rim down to inner base
      const cylLeft = beamX + 28;
      const cylTop = 152;
      const cylW = 86;
      const cylH = 82;
      ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.fillRect(cylLeft, cylTop, cylW, cylH);
      ctx.strokeRect(cylLeft, cylTop, cylW, cylH);

      // Inner cavity floor
      ctx.strokeStyle = "#34d399";
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cylLeft + 6, cylTop + cylH - 12);
      ctx.lineTo(cylLeft + cylW - 6, cylTop + cylH - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Probe bar entering cavity to depth corresponding to jawCm
      const probeLen = clamp((jawCm / 6.0) * (cylH - 14), 6, cylH - 14);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cylLeft + cylW / 2 - 2.5, cylTop - 8, 5, probeLen + 8);
    } else if (state.specimen === "block") {
      // Wooden block with grain lines
      ctx.fillStyle = "rgba(180, 83, 9, 0.38)";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.6;
      ctx.fillRect(beamX, jawZoneY - 15, specWpx, 30);
      ctx.strokeRect(beamX, jawZoneY - 15, specWpx, 30);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(beamX + 2, jawZoneY - 5);
      ctx.lineTo(beamX + specWpx - 2, jawZoneY - 5);
      ctx.moveTo(beamX + 2, jawZoneY + 5);
      ctx.lineTo(beamX + specWpx - 2, jawZoneY + 5);
      ctx.stroke();
    } else if (state.specimen === "pvc") {
      // PVC pipe cross-section / wall thickness
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.fillRect(beamX, jawZoneY - 16, specWpx, 32);
      ctx.strokeRect(beamX, jawZoneY - 16, specWpx, 32);
      ctx.fillStyle = "rgba(8, 18, 36, 0.7)";
      ctx.fillRect(beamX, jawZoneY - 8, specWpx, 16);
    } else if (state.specimen === "sphere") {
      // Shaded metal/ping-pong sphere held between fixed & sliding jaws
      const rPx = clamp(specWpx / 2, 8, 28);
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
      // Hollow cylinder outer width view
      ctx.fillStyle = "rgba(167, 139, 250, 0.25)";
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 1.6;
      ctx.fillRect(beamX, jawZoneY - 15, specWpx, 30);
      ctx.strokeRect(beamX, jawZoneY - 15, specWpx, 30);
    }

    // Alignment status line below caliper
    ctx.font = "11px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = diffCm < 0.03 ? "#34d399" : "#94a3b8";
    ctx.fillText(
      lang === "si"
        ? `භාණ්ඩ මානය: ${targetCm.toFixed(2)} cm  |  වෙනස: ${diffCm.toFixed(2)} cm`
        : `Specimen Dim: ${targetCm.toFixed(2)} cm  |  Delta: ${diffCm.toFixed(2)} cm`,
      74,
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
        ? "'භාණ්ඩයට සවි කරන්න' ඔබා හෝ drag කර නිවැරදි මිනුම ගන්න."
        : "Click 'Fit to Specimen' or drag to match the specimen dimension.",
      cardX + 16,
      cardY + 184
    );
  }

  function onDragX(x, lang, ui) {
    const beamX = 112;
    const pxPerCm = 34;
    const nextCm = clamp((x - beamX) / pxPerCm, 0, 7.0);
    state.jawOpenCm = Math.round(nextCm * 100) / 100;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
