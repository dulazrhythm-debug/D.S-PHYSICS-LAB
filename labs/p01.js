window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p01"] = (function () {
  const state = {
    specimen: "block", // "block" | "pvc" | "sphere" | "cylinder"
    dimMode: "length", // "length" | "outerD" | "innerD" | "depth"
    jawOpenCm: 6.0, // Current jaw / depth opening in cm (0.00 to 7.00 cm)
    leastCountCm: 0.01, // 0.01 cm = 0.1 mm
    zeroErrorMm: 0.0, // Zero error in mm (-0.2, 0.0, +0.3)
    showSideBox: false, // Toggled via top-right canvas button or control button
    blockDims: { l: 6.0, b: 4.0, h: 2.0 },
    pvcDims: { doCm: 1.8, diCm: 1.3, lCm: 6.0 },
    sphereDims: { dCm: 2.0 },
    cylDims: { dCm: 2.4, lCm: 4.5 },
    lastLayout: { beamX: 110, pxPerCm: 48 },
    lastToggleRect: null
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

  function redrawNow(lang, ui) {
    if (ui && typeof ui.redraw === "function") {
      ui.redraw();
      return;
    }
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  function bindCanvasToggleOnce(canvas, lang, ui) {
    if (!canvas || canvas.dataset.p01ToggleBound === "1") return;
    canvas.dataset.p01ToggleBound = "1";
    canvas.addEventListener("pointerdown", (e) => {
      const r = state.lastToggleRect;
      if (!r) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;
      if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
        e.stopPropagation();
        state.showSideBox = !state.showSideBox;
        redrawNow(lang, ui);
      }
    });
  }

  function render(ctx, canvas, lang, ui) {
    bindCanvasToggleOnce(canvas, lang, ui);

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Laboratory slate-navy background with subtle grid lines
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#091528");
    bg.addColorStop(1, "#050b16");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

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
        ? "හනු (Jaws) හෝ ගැඹුර මනින කූර මත drag කර පාඨාංක ගන්න; ඉහළ දකුණු බොත්තමෙන් විස්තර පෙට්ටිය විවෘත/වසන්න"
        : "Drag across the caliper jaws or depth bar to measure; toggle the top-right button to show/hide the readings box";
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
      `;

      ui.controlsEl.querySelector("#p01SpecSel").addEventListener("change", (e) => {
        state.specimen = e.target.value;
        if (state.specimen === "cylinder") {
          state.dimMode = "depth";
        } else if (state.specimen === "sphere") {
          state.dimMode = "length";
        }
        state.jawOpenCm = clamp(activeTargetCm(), 0, 7.0);
        redrawNow(lang, ui);
      });

      ui.controlsEl.querySelector("#p01DimSel").addEventListener("change", (e) => {
        state.dimMode = e.target.value;
        state.jawOpenCm = clamp(activeTargetCm(), 0, 7.0);
        redrawNow(lang, ui);
      });

      ui.controlsEl.querySelector("#p01ZeroSel").addEventListener("change", (e) => {
        state.zeroErrorMm = parseFloat(e.target.value);
        redrawNow(lang, ui);
      });

      ui.controlsEl.querySelector("#p01JawSlider").addEventListener("input", (e) => {
        state.jawOpenCm = parseFloat(e.target.value);
        redrawNow(lang, ui);
      });

      ui.controlsEl.querySelector("#p01FitBtn").addEventListener("click", () => {
        state.jawOpenCm = clamp(activeTargetCm(), 0, 7.0);
        redrawNow(lang, ui);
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

    // --- TOP-RIGHT TOGGLE BUTTON INSIDE PRACTICAL CANVAS ---
    const btnLabel = state.showSideBox
      ? lang === "si"
        ? "✕ සඟවන්න"
        : "✕ Hide"
      : lang === "si"
      ? "☰ පාඨාංක"
      : "☰ Readings";
    ctx.font = "bold 11px sans-serif";
    const btnW = Math.max(82, ctx.measureText(btnLabel).width + 20);
    const btnH = 26;
    const btnX = w - btnW - 14;
    const btnY = 12;
    state.lastToggleRect = { x: btnX, y: btnY, w: btnW, h: btnH };

    ctx.fillStyle = state.showSideBox ? "#0f294a" : "#0b2239";
    ctx.strokeStyle = state.showSideBox ? "#38bdf8" : "#34d399";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f1f5f9";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(btnLabel, btnX + btnW / 2, btnY + btnH / 2 + 0.5);
    ctx.textBaseline = "alphabetic";

    // --- LAYOUT BOUNDS ---
    const cardW = state.showSideBox ? Math.min(340, Math.max(245, Math.floor(w * 0.35))) : 0;
    const rightBound = state.showSideBox ? w - cardW - 22 : w - 22;

    if (isDepthMode) {
      // --- NIE FIG 1.7 STYLE: VERTICAL DEPTH MEASUREMENT ON HOLLOW CYLINDER ---
      // Base of main scale rests flat on top rim of the hollow cylinder; depth rod drops into cavity
      const cylW = Math.min(180, Math.max(120, Math.floor(rightBound * 0.24)));
      const cylH = Math.min(138, Math.max(104, h - 115));
      const cylX = Math.max(86, Math.floor(rightBound * 0.24));
      const cylTopY = 74;
      const cylBotY = cylTopY + cylH;
      const wallT = 12;

      // Hollow cylinder outer body & inner bore
      const cylGrad = ctx.createLinearGradient(cylX, cylTopY, cylX + cylW, cylTopY);
      cylGrad.addColorStop(0, "#334155");
      cylGrad.addColorStop(0.5, "#64748b");
      cylGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = cylGrad;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.6;
      ctx.fillRect(cylX, cylTopY, cylW, cylH);
      ctx.strokeRect(cylX, cylTopY, cylW, cylH);

      // Inner hollow cavity
      const innerLeft = cylX + wallT;
      const innerRight = cylX + cylW - wallT;
      const innerBottom = cylBotY - wallT;
      ctx.fillStyle = "#060e1c";
      ctx.fillRect(innerLeft, cylTopY, innerRight - innerLeft, innerBottom - cylTopY);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(innerLeft, cylTopY, innerRight - innerLeft, innerBottom - cylTopY);

      // Caliper beam resting horizontally across the top rim of the cylinder
      const beamX = cylX - 18;
      const beamY = cylTopY - 22;
      const beamW = Math.min(260, Math.max(180, rightBound - beamX - 45));
      const beamH = 22;
      const pxPerCm = beamW / 7.2;
      state.lastLayout = { beamX, pxPerCm };

      const beamGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
      beamGrad.addColorStop(0, "#64748b");
      beamGrad.addColorStop(0.5, "#cbd5e1");
      beamGrad.addColorStop(1, "#475569");
      ctx.fillStyle = beamGrad;
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 1.2;
      ctx.fillRect(beamX, beamY, beamW, beamH);
      ctx.strokeRect(beamX, beamY, beamW, beamH);

      // Main scale ticks along beam
      ctx.fillStyle = "#081224";
      ctx.strokeStyle = "#081224";
      ctx.font = "bold 8.5px monospace";
      ctx.textAlign = "center";
      for (let mm = 0; mm <= 70; mm += 2) {
        const tx = beamX + mm * 0.1 * pxPerCm;
        if (tx > beamX + beamW - 2) break;
        const major = mm % 10 === 0;
        ctx.lineWidth = major ? 1.3 : 0.8;
        ctx.beginPath();
        ctx.moveTo(tx, beamY + beamH);
        ctx.lineTo(tx, beamY + beamH - (major ? 10 : 5));
        ctx.stroke();
        if (major) ctx.fillText(String(mm / 10), tx, beamY + beamH - 12);
      }

      // Vertical depth rod descending from caliper into cylinder inner bottom
      const rodX = cylX + cylW * 0.52;
      const maxDepthPx = innerBottom - (beamY + beamH);
      const rodLenPx = clamp((jawCm / 6.5) * maxDepthPx, 8, maxDepthPx);
      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 1.1;
      ctx.fillRect(rodX - 3, beamY + beamH, 6, rodLenPx);
      ctx.strokeRect(rodX - 3, beamY + beamH, 6, rodLenPx);

      // Dimension callout
      ctx.font = "11px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(
        lang === "si"
          ? `කුහර ගැඹුර (l): ${jawCm.toFixed(2)} cm  |  සිලින්ඩර ගැඹුර: ${targetCm.toFixed(2)} cm`
          : `Depth Rod: ${jawCm.toFixed(2)} cm  |  Cylinder Depth l: ${targetCm.toFixed(2)} cm`,
        cylX,
        cylBotY + 20
      );
    } else {
      // --- NIE FIG 1.1–1.6 STYLE: AUTHENTIC VERNIER CALIPER WITH JAWS & SPECIMEN ---
      const beamX = Math.max(88, Math.min(136, Math.floor(rightBound * 0.15)));
      const maxScaleSpan = Math.max(210, rightBound - beamX - 88);
      const pxPerCm = clamp(maxScaleSpan / 7.0, 28, 64);
      const beamW = pxPerCm * 7.2;
      const beamY = 96;
      const beamH = 26;
      const slideX = beamX + jawCm * pxPerCm;

      state.lastLayout = { beamX, pxPerCm };

      // 1. Rear depth rod extending from right end of main scale
      const rodX = beamX + beamW;
      const rodLenPx = Math.max(14, (jawCm / 7.0) * 68);
      const rodGrad = ctx.createLinearGradient(rodX, beamY + 10, rodX + rodLenPx, beamY + 16);
      rodGrad.addColorStop(0, "#94a3b8");
      rodGrad.addColorStop(1, "#e2e8f0");
      ctx.fillStyle = rodGrad;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.1;
      ctx.fillRect(rodX, beamY + 10, rodLenPx, 6);
      ctx.strokeRect(rodX, beamY + 10, rodLenPx, 6);

      // 2. Fixed left jaws (upper internal & lower external with straight inner face at beamX)
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#f1f5f9";
      ctx.lineWidth = 1.5;

      // Upper fixed internal jaw
      ctx.beginPath();
      ctx.moveTo(beamX, beamY);
      ctx.lineTo(beamX - 24, beamY - 26);
      ctx.lineTo(beamX - 24, beamY - 40);
      ctx.lineTo(beamX + 12, beamY - 40);
      ctx.lineTo(beamX + 20, beamY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower fixed external jaw (straight vertical measuring face at beamX)
      ctx.beginPath();
      ctx.moveTo(beamX, beamY + beamH);
      ctx.lineTo(beamX - 28, beamY + beamH + 66);
      ctx.lineTo(beamX - 8, beamY + beamH + 66);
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
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 1.2;
      ctx.fillRect(beamX, beamY, beamW, beamH);
      ctx.strokeRect(beamX, beamY, beamW, beamH);

      // Main scale mm/cm graduations
      ctx.fillStyle = "#081224";
      ctx.strokeStyle = "#081224";
      ctx.font = "bold 9.5px monospace";
      ctx.textAlign = "center";
      for (let mm = 0; mm <= 70; mm++) {
        const xTick = beamX + mm * 0.1 * pxPerCm;
        if (xTick > beamX + beamW - 2) break;
        const isMajorCm = mm % 10 === 0;
        const isHalfCm = mm % 5 === 0;
        ctx.lineWidth = isMajorCm ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.moveTo(xTick, beamY + beamH);
        ctx.lineTo(xTick, beamY + beamH - (isMajorCm ? 13 : isHalfCm ? 9 : 5));
        ctx.stroke();
        if (isMajorCm) {
          ctx.fillText(String(mm / 10), xTick, beamY + beamH - 15);
        }
      }

      // 4. Sliding Vernier carriage, lock screw & jaws (zero line at slideX)
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;

      // Sliding upper internal jaw
      ctx.beginPath();
      ctx.moveTo(slideX, beamY);
      ctx.lineTo(slideX - 12, beamY - 40);
      ctx.lineTo(slideX + 24, beamY - 40);
      ctx.lineTo(slideX + 24, beamY - 26);
      ctx.lineTo(slideX + 14, beamY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sliding lower external jaw
      ctx.beginPath();
      ctx.moveTo(slideX, beamY + beamH);
      ctx.lineTo(slideX - 8, beamY + beamH + 66);
      ctx.lineTo(slideX + 8, beamY + beamH + 66);
      ctx.lineTo(slideX + 18, beamY + beamH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top clamp / thumb screw on sliding carriage
      ctx.fillStyle = "#94a3b8";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.1;
      ctx.fillRect(slideX + 8, beamY - 12, 10, 12);
      ctx.strokeRect(slideX + 8, beamY - 12, 10, 12);
      ctx.beginPath();
      ctx.arc(slideX + 13, beamY - 16, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vernier scale plate (9 mm spanned by 10 divisions -> LC = 0.1 mm)
      const vernierSpanPx = 0.9 * pxPerCm;
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.5;
      ctx.fillRect(slideX, beamY + beamH, vernierSpanPx, 19);
      ctx.strokeRect(slideX, beamY + beamH, vernierSpanPx, 19);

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

      // 5. Specimen held between fixed & sliding jaws
      const specWpx = clamp(targetCm, 0.3, 7.0) * pxPerCm;
      const jawZoneY = beamY + beamH + 34;

      if (state.specimen === "block") {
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
        ctx.fillStyle = "rgba(8, 18, 36, 0.75)";
        ctx.fillRect(beamX, jawZoneY - 7, specWpx, 14);
      } else if (state.specimen === "sphere") {
        const rPx = clamp(specWpx / 2, 10, 28);
        const cx = beamX + rPx;
        const radGrad = ctx.createRadialGradient(
          cx - rPx * 0.35,
          jawZoneY - rPx * 0.35,
          rPx * 0.1,
          cx,
          jawZoneY,
          rPx
        );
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
    }

    // Bottom alignment status line inside canvas
    ctx.font = "11.5px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = diffCm < 0.03 ? "#34d399" : "#94a3b8";
    ctx.fillText(
      lang === "si"
        ? `භාණ්ඩ මානය: ${targetCm.toFixed(2)} cm  |  කැලිපර විවරය: ${jawCm.toFixed(2)} cm  |  වෙනස: ${diffCm.toFixed(2)} cm`
        : `Specimen Dim: ${targetCm.toFixed(2)} cm  |  Caliper: ${jawCm.toFixed(2)} cm  |  Delta: ${diffCm.toFixed(2)} cm`,
      22,
      h - 14
    );

    // --- OPTIONAL SIDE BOX (ONLY WHEN OPENED VIA TOP-RIGHT BUTTON) ---
    if (state.showSideBox) {
      const cardX = w - cardW - 14;
      const cardY = btnY + btnH + 8;
      const cardH = Math.min(204, h - cardY - 14);

      ctx.fillStyle = "#0f1e36";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.2;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(
        lang === "si"
          ? "පරීක්ෂණ 01 — පාඨාංක හා පරිමාව"
          : "PRACTICAL 01 — READINGS & VOLUME",
        cardX + 14,
        cardY + 22
      );

      ctx.fillStyle = "#f1f5f9";
      ctx.font = "11px monospace";
      ctx.fillText(
        `LC = 0.01 cm (0.1 mm) | Obs = ${observedReadingCm.toFixed(2)} cm`,
        cardX + 14,
        cardY + 46
      );
      ctx.fillText(
        `Zero = ${state.zeroErrorMm >= 0 ? "+" : ""}${state.zeroErrorMm.toFixed(1)} mm => Corr = ${correctedReadingCm.toFixed(2)} cm`,
        cardX + 14,
        cardY + 68
      );

      ctx.fillStyle = "#34d399";
      if (state.specimen === "block") {
        const { l, b, h: ht } = state.blockDims;
        ctx.fillText(`Block: l=${l.toFixed(1)}cm, b=${b.toFixed(1)}cm, h=${ht.toFixed(1)}cm`, cardX + 14, cardY + 94);
      } else if (state.specimen === "pvc") {
        const { doCm, diCm, lCm } = state.pvcDims;
        ctx.fillText(`PVC: d_o=${doCm.toFixed(1)}cm, d_i=${diCm.toFixed(1)}cm, l=${lCm.toFixed(1)}cm`, cardX + 14, cardY + 94);
      } else if (state.specimen === "sphere") {
        ctx.fillText(`Sphere: diameter d = ${state.sphereDims.dCm.toFixed(2)} cm`, cardX + 14, cardY + 94);
      } else {
        ctx.fillText(`Hollow Cyl: d = ${state.cylDims.dCm.toFixed(2)} cm, l = ${state.cylDims.lCm.toFixed(2)} cm`, cardX + 14, cardY + 94);
      }

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Volume V = ${volCm3.toFixed(2)} cm³`, cardX + 14, cardY + 120);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px sans-serif";
      ctx.fillText(
        lang === "si"
          ? "ශෝධිත පාඨාංකය = නිරීක්ෂිත − මූලාංක වරද."
          : "Corrected = Observed − signed zero error.",
        cardX + 14,
        cardY + 148
      );
    }
  }

  function onDragX(x, lang, ui) {
    const { beamX, pxPerCm } = state.lastLayout;
    const nextCm = clamp((x - beamX) / pxPerCm, 0, 7.0);
    state.jawOpenCm = Math.round(nextCm * 100) / 100;
    redrawNow(lang, ui);
  }

  return { render, onDragX };
})();
