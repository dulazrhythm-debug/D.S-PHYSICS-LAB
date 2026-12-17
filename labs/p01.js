window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p01"] = (function () {
  const SPECIMENS = {
    block: {
      A: { labelSi: "සාම්පල A (6.0×4.0×2.0 cm)", labelEn: "Sample A (6.0×4.0×2.0 cm)", l: 6.0, b: 4.0, h: 2.0 },
      B: { labelSi: "සාම්පල B (5.4×3.2×1.8 cm)", labelEn: "Sample B (5.4×3.2×1.8 cm)", l: 5.4, b: 3.2, h: 1.8 }
    },
    pvc: {
      A: { labelSi: "සාම්පල A (d₀=1.8, dᵢ=1.3, l=6.0 cm)", labelEn: "Sample A (d₀=1.8, dᵢ=1.3, l=6.0 cm)", doCm: 1.8, diCm: 1.3, lCm: 6.0 },
      B: { labelSi: "සාම්පල B (d₀=2.5, dᵢ=1.9, l=4.8 cm)", labelEn: "Sample B (d₀=2.5, dᵢ=1.9, l=4.8 cm)", doCm: 2.5, diCm: 1.9, lCm: 4.8 }
    },
    sphere: {
      A: { labelSi: "සාම්පල A (d = 2.00 cm)", labelEn: "Sample A (d = 2.00 cm)", dCm: 2.0 },
      B: { labelSi: "සාම්පල B (d = 2.54 cm)", labelEn: "Sample B (d = 2.54 cm)", dCm: 2.54 }
    },
    cylinder: {
      A: { labelSi: "සාම්පල A (d = 2.40, l = 4.50 cm)", labelEn: "Sample A (d = 2.40, l = 4.50 cm)", dCm: 2.4, lCm: 4.5 },
      B: { labelSi: "සාම්පල B (d = 3.00, l = 3.60 cm)", labelEn: "Sample B (d = 3.00, l = 3.60 cm)", dCm: 3.0, lCm: 3.6 }
    }
  };

  const state = {
    specimen: "block", // "block" | "pvc" | "sphere" | "cylinder"
    sampleKey: "A", // "A" | "B"
    dimMode: "length", // "length" | "outerD" | "innerD" | "depth"
    jawOpenCm: 6.0, // Current jaw / depth opening in cm (0.00 to 7.00 cm)
    leastCountCm: 0.01, // 0.01 cm = 0.1 mm
    zeroErrorMm: 0.0, // Zero error in mm (-0.2, 0.0, +0.3)
    showSideBox: false, // Toggled via top-right canvas button
    lastLayout: { beamX: 110, pxPerCm: 48, scaleFactor: 1 },
    lastToggleRect: null
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function toHundredths(cm) {
    return Math.round(clamp(cm, 0, 7.0) * 100);
  }

  function currentSample() {
    const group = SPECIMENS[state.specimen] || SPECIMENS.block;
    return group[state.sampleKey] || group.A;
  }

  function computeVolumeCm3(sample) {
    if (state.specimen === "block") {
      return sample.l * sample.b * sample.h;
    }
    if (state.specimen === "pvc") {
      const ro = sample.doCm / 2;
      const ri = sample.diCm / 2;
      return Math.PI * (ro * ro - ri * ri) * sample.lCm;
    }
    if (state.specimen === "sphere") {
      const r = sample.dCm / 2;
      return (4 / 3) * Math.PI * r * r * r;
    }
    const r = sample.dCm / 2;
    return Math.PI * r * r * sample.lCm;
  }

  function activeTargetCm(sample) {
    if (state.specimen === "block") {
      if (state.dimMode === "outerD") return sample.b;
      if (state.dimMode === "innerD") return sample.h;
      return sample.l;
    }
    if (state.specimen === "pvc") {
      if (state.dimMode === "outerD") return sample.doCm;
      if (state.dimMode === "innerD") return sample.diCm;
      return sample.lCm;
    }
    if (state.specimen === "sphere") {
      return sample.dCm;
    }
    if (state.dimMode === "depth") return sample.lCm;
    return sample.dCm;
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

  function drawSteelCaliper(ctx, beamX, beamY, beamW, beamH, pxPerCm, jawCm, vernierDiv, compactDepth) {
    const slideX = beamX + jawCm * pxPerCm;

    // 1. Rear Depth Rod (tail strip extending from right end of main scale)
    const rodStartX = beamX + beamW;
    const rodLenPx = compactDepth ? 14 : Math.max(16, (jawCm / 7.0) * 62);
    const rodGrad = ctx.createLinearGradient(rodStartX, beamY + 10, rodStartX + rodLenPx, beamY + 17);
    rodGrad.addColorStop(0, "#94a3b8");
    rodGrad.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = rodGrad;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.1;
    ctx.fillRect(rodStartX, beamY + 10, rodLenPx, 7);
    ctx.strokeRect(rodStartX, beamY + 10, rodLenPx, 7);

    // 2. Fixed Left Jaws (upper internal & lower external with straight inner measuring face at beamX)
    const jawDark = "#334155";
    const jawMid = "#64748b";
    const jawEdge = "#f1f5f9";
    const jawDrop = compactDepth ? 42 : 66;
    const jawLift = compactDepth ? 26 : 42;

    // Fixed upper internal jaw
    ctx.fillStyle = jawMid;
    ctx.strokeStyle = jawEdge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(beamX, beamY);
    ctx.lineTo(beamX - 20, beamY - jawLift * 0.6);
    ctx.lineTo(beamX - 20, beamY - jawLift);
    ctx.lineTo(beamX - 10, beamY - jawLift - 6);
    ctx.lineTo(beamX + 12, beamY - jawLift);
    ctx.lineTo(beamX + 18, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fixed lower external jaw
    ctx.fillStyle = jawDark;
    ctx.beginPath();
    ctx.moveTo(beamX, beamY + beamH);
    ctx.lineTo(beamX, beamY + beamH + jawDrop);
    ctx.lineTo(beamX - 9, beamY + beamH + jawDrop + 7);
    ctx.lineTo(beamX - 15, beamY + beamH + jawDrop - 4);
    ctx.lineTo(beamX - 26, beamY + beamH + jawDrop * 0.36);
    ctx.lineTo(beamX - 26, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Main Scale Beam (0 to 7 cm / 0 to 70 mm)
    const beamGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
    beamGrad.addColorStop(0, "#64748b");
    beamGrad.addColorStop(0.45, "#cbd5e1");
    beamGrad.addColorStop(1, "#475569");
    ctx.fillStyle = beamGrad;
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 1.2;
    ctx.fillRect(beamX, beamY, beamW, beamH);
    ctx.strokeRect(beamX, beamY, beamW, beamH);

    // Main scale graduations (every 1 mm, cm labels above)
    ctx.fillStyle = "#081224";
    ctx.strokeStyle = "#081224";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    for (let mm = 0; mm <= 70; mm++) {
      const xTick = beamX + mm * 0.1 * pxPerCm;
      if (xTick > beamX + beamW - 2) break;
      const isMajorCm = mm % 10 === 0;
      const isHalfCm = mm % 5 === 0;
      const tickLen = isMajorCm ? 12 : isHalfCm ? 8 : 5;
      ctx.lineWidth = isMajorCm ? 1.4 : 0.85;
      ctx.beginPath();
      ctx.moveTo(xTick, beamY + beamH);
      ctx.lineTo(xTick, beamY + beamH - tickLen);
      ctx.stroke();
      if (isMajorCm) {
        ctx.fillText(String(mm / 10), xTick, beamY + beamH - 14);
      }
    }

    // 4. Sliding Vernier Carriage, Thumb Screw & Jaws (zero line at slideX)
    ctx.fillStyle = jawMid;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(slideX, beamY);
    ctx.lineTo(slideX - 9, beamY - jawLift);
    ctx.lineTo(slideX + 11, beamY - jawLift - 6);
    ctx.lineTo(slideX + 20, beamY - jawLift);
    ctx.lineTo(slideX + 20, beamY - jawLift * 0.6);
    ctx.lineTo(slideX + 14, beamY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(slideX, beamY + beamH);
    ctx.lineTo(slideX, beamY + beamH + jawDrop);
    ctx.lineTo(slideX + 7, beamY + beamH + jawDrop + 7);
    ctx.lineTo(slideX + 13, beamY + beamH + jawDrop - 4);
    ctx.lineTo(slideX + 23, beamY + beamH + jawDrop * 0.36);
    ctx.lineTo(slideX + 23, beamY + beamH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Locking thumbscrew
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.1;
    ctx.fillRect(slideX - 2, beamY - 7, 26, 7);
    ctx.strokeRect(slideX - 2, beamY - 7, 26, 7);
    ctx.fillRect(slideX + 8, beamY - 13, 6, 6);
    ctx.beginPath();
    ctx.arc(slideX + 11, beamY - 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vernier scale plate (9 mm spanned by 10 divisions -> LC = 0.1 mm)
    const vernierSpanPx = 0.9 * pxPerCm;
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.5;
    ctx.fillRect(slideX, beamY + beamH, vernierSpanPx, 20);
    ctx.strokeRect(slideX, beamY + beamH, vernierSpanPx, 20);

    ctx.font = "bold 7.5px monospace";
    ctx.textAlign = "center";
    for (let v = 0; v <= 10; v++) {
      const vx = slideX + (v / 10) * vernierSpanPx;
      const isCoinc = v === vernierDiv;
      ctx.lineWidth = v === 0 || v === 10 || isCoinc ? 1.8 : 0.9;
      ctx.strokeStyle = isCoinc ? "#34d399" : "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(vx, beamY + beamH);
      ctx.lineTo(vx, beamY + beamH + (v % 5 === 0 ? 11 : 7));
      ctx.stroke();
      if (v % 2 === 0) {
        ctx.fillStyle = isCoinc ? "#34d399" : "#cbd5e1";
        ctx.fillText(String(v), vx, beamY + beamH + 18.5);
      }
    }
  }

  function render(ctx, canvas, lang, ui) {
    bindCanvasToggleOnce(canvas, lang, ui);

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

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

    const sample = currentSample();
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

    const volCm3 = computeVolumeCm3(sample);
    const targetCm = activeTargetCm(sample);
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
        ? "සාම්පල A / B තෝරා හනු හෝ ගැඹුර මනින කූර මත drag කර මිනුම් ගන්න; ඉහළ දකුණු බොත්තමෙන් පාඨාංක පෙට්ටිය බලන්න"
        : "Select Sample A/B and drag across the jaws or depth rod to measure; toggle top-right button for the readings panel";
    ui.mainTitleEl.textContent =
      lang === "si"
        ? `ශෝධිත පාඨාංකය (${specimenName} · ${state.sampleKey})`
        : `CORRECTED READING (${specimenName} · ${state.sampleKey})`;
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
            <option value="pvc">${lang === "si" ? "PVC නළය (d₀, dᵢ, l)" : "PVC Pipe (d₀, dᵢ, l)"}</option>
            <option value="sphere">${lang === "si" ? "ඝන ගෝලය (d)" : "Solid Sphere (d)"}</option>
            <option value="cylinder">${lang === "si" ? "කුහර සිලින්ඩරය (d, ගැඹුර l)" : "Hollow Cylinder (d, depth l)"}</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "ප්‍රමාණය (Size / Sample)" : "Size / Sample"}</span>
          <select id="p01SampleSel">
            <option value="A">${lang === "si" ? "සාම්පල A" : "Sample A"}</option>
            <option value="B">${lang === "si" ? "සාම්පල B" : "Sample B"}</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "මනින මානය (Dimension)" : "Measure Dim"}</span>
          <select id="p01DimSel">
            <option value="length">${lang === "si" ? "දිග / ප්‍රධාන (cm)" : "Length / Primary (cm)"}</option>
            <option value="outerD">${lang === "si" ? "පළල / බාහිර d₀ (cm)" : "Breadth / Outer d₀ (cm)"}</option>
            <option value="innerD">${lang === "si" ? "උස / අභ්‍යන්තර dᵢ (cm)" : "Height / Inner dᵢ (cm)"}</option>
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
        <label style="flex:1;min-width:150px;">
          <span>${lang === "si" ? "හනු / ගැඹුරු විවරය (0.0–7.0 cm)" : "Opening (0.0–7.0 cm)"}</span>
          <input id="p01JawSlider" type="range" min="0" max="7" step="0.01" value="${jawCm}" />
        </label>
        <button id="p01FitBtn" type="button" style="padding:6px 10px;border-radius:6px;border:1px solid #38bdf8;background:#0f294a;color:#e0f2fe;cursor:pointer;font-size:12px;">
          ${lang === "si" ? "භාණ්ඩයට සවි කරන්න" : "Fit"}
        </button>
      `;

      ui.controlsEl.querySelector("#p01SpecSel").addEventListener("change", (e) => {
        state.specimen = e.target.value;
        if (state.specimen === "cylinder") state.dimMode = "depth";
        else if (state.specimen === "sphere") state.dimMode = "length";
        state.jawOpenCm = clamp(activeTargetCm(currentSample()), 0, 7.0);
        redrawNow(lang, ui);
      });

      ui.controlsEl.querySelector("#p01SampleSel").addEventListener("change", (e) => {
        state.sampleKey = e.target.value;
        state.jawOpenCm = clamp(activeTargetCm(currentSample()), 0, 7.0);
        redrawNow(lang, ui);
      });

      ui.controlsEl.querySelector("#p01DimSel").addEventListener("change", (e) => {
        state.dimMode = e.target.value;
        state.jawOpenCm = clamp(activeTargetCm(currentSample()), 0, 7.0);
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
        state.jawOpenCm = clamp(activeTargetCm(currentSample()), 0, 7.0);
        redrawNow(lang, ui);
      });
    }

    const specSel = ui.controlsEl.querySelector("#p01SpecSel");
    const sampleSel = ui.controlsEl.querySelector("#p01SampleSel");
    const dimSel = ui.controlsEl.querySelector("#p01DimSel");
    const zeroSel = ui.controlsEl.querySelector("#p01ZeroSel");
    const jawSlider = ui.controlsEl.querySelector("#p01JawSlider");
    if (specSel) specSel.value = state.specimen;
    if (sampleSel) sampleSel.value = state.sampleKey;
    if (dimSel) dimSel.value = state.dimMode;
    if (zeroSel) zeroSel.value = String(state.zeroErrorMm);
    if (jawSlider) jawSlider.value = jawCm.toFixed(2);

    // --- TOP-RIGHT TOGGLE BUTTON ---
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
    const cardW = state.showSideBox ? Math.min(345, Math.max(248, Math.floor(w * 0.35))) : 0;
    const rightBound = state.showSideBox ? w - cardW - 22 : w - 22;

    if (isDepthMode) {
      // --- SEPARATED NON-OVERLAPPING DEPTH SETUP (NIE FIG 1.7 STYLE) ---
      const beamX = Math.max(76, Math.min(120, Math.floor(rightBound * 0.12)));
      const maxCaliperW = Math.max(175, Math.min(285, Math.floor((rightBound - beamX) * 0.56)));
      const pxPerCm = maxCaliperW / 7.2;
      const beamW = pxPerCm * 7.2;
      const beamY = 86;
      const beamH = 24;
      state.lastLayout = { beamX, pxPerCm, scaleFactor: 1 };

      drawSteelCaliper(ctx, beamX, beamY, beamW, beamH, pxPerCm, jawCm, vernierDiv, true);

      // Place hollow cylinder cleanly to the right of the caliper with zero jaw overlap
      const cylW = Math.min(144, Math.max(106, rightBound - (beamX + beamW + 46)));
      const cylH = Math.min(118, Math.max(90, h - 135));
      const cylX = Math.min(rightBound - cylW - 10, beamX + beamW + 32);
      const cylTopY = 74;
      const wall = 10;

      const cylGrad = ctx.createLinearGradient(cylX, cylTopY, cylX + cylW, cylTopY);
      cylGrad.addColorStop(0, "#334155");
      cylGrad.addColorStop(0.5, "#64748b");
      cylGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = cylGrad;
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      ctx.fillRect(cylX, cylTopY, cylW, cylH);
      ctx.strokeRect(cylX, cylTopY, cylW, cylH);

      // Inner hollow cavity
      ctx.fillStyle = "#050c18";
      ctx.fillRect(cylX + wall, cylTopY, cylW - wall * 2, cylH - wall);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.1;
      ctx.strokeRect(cylX + wall, cylTopY, cylW - wall * 2, cylH - wall);

      // Top rim datum bar across hollow cylinder opening
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(cylX - 8, cylTopY - 4, cylW + 16, 4);

      // Depth probe descending from top rim to inner floor
      const maxInnerPx = cylH - wall;
      const probePx = clamp((jawCm / Math.max(0.5, targetCm)) * maxInnerPx, 6, maxInnerPx);
      const probeX = cylX + cylW * 0.5;
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(probeX - 2.5, cylTopY, 5, probePx);
    } else {
      // --- STANDARD CALIPER & SPECIMEN BETWEEN JAWS (NIE FIG 1.1–1.6) ---
      const beamX = Math.max(88, Math.min(136, Math.floor(rightBound * 0.14)));
      const maxScaleSpan = Math.max(200, rightBound - beamX - 88);
      const pxPerCm = clamp(maxScaleSpan / 7.0, 26, 62);
      const beamW = pxPerCm * 7.2;
      const beamY = 92;
      const beamH = 26;
      state.lastLayout = { beamX, pxPerCm, scaleFactor: 1 };

      drawSteelCaliper(ctx, beamX, beamY, beamW, beamH, pxPerCm, jawCm, vernierDiv, false);

      const specWpx = clamp(targetCm, 0.3, 7.0) * pxPerCm;
      const jawZoneY = beamY + beamH + 34;

      if (state.specimen === "block") {
        ctx.fillStyle = state.sampleKey === "A" ? "rgba(180, 83, 9, 0.45)" : "rgba(217, 119, 6, 0.32)";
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
        ctx.fillStyle = "rgba(5, 12, 24, 0.78)";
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
        radGrad.addColorStop(0, state.sampleKey === "A" ? "#6ee7b7" : "#93c5fd");
        radGrad.addColorStop(0.65, state.sampleKey === "A" ? "#10b981" : "#3b82f6");
        radGrad.addColorStop(1, "#064e3b");
        ctx.fillStyle = radGrad;
        ctx.strokeStyle = state.sampleKey === "A" ? "#34d399" : "#60a5fa";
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

    // Bottom status bar with exact match highlight
    const matched = diffCm < 0.02;
    ctx.font = "11.5px monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = matched ? "#34d399" : "#94a3b8";
    ctx.fillText(
      lang === "si"
        ? `${lang === "si" ? sample.labelSi : sample.labelEn}  |  මානය: ${targetCm.toFixed(2)} cm  |  විවරය: ${jawCm.toFixed(2)} cm  |  වෙනස: ${diffCm.toFixed(2)} cm${matched ? " ✓" : ""}`
        : `${sample.labelEn}  |  Dim: ${targetCm.toFixed(2)} cm  |  Jaw: ${jawCm.toFixed(2)} cm  |  Delta: ${diffCm.toFixed(2)} cm${matched ? " ✓" : ""}`,
      22,
      h - 14
    );

    // --- OPTIONAL SIDE BOX (ONLY WHEN OPENED VIA TOP-RIGHT BUTTON) ---
    if (state.showSideBox) {
      const cardX = w - cardW - 14;
      const cardY = btnY + btnH + 8;
      const cardH = Math.min(208, h - cardY - 14);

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
          ? `පරීක්ෂණ 01 — සාම්පල ${state.sampleKey} පාඨාංක`
          : `PRACTICAL 01 — SAMPLE ${state.sampleKey} READINGS`,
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
      ctx.fillText(
        lang === "si" ? sample.labelSi : sample.labelEn,
        cardX + 14,
        cardY + 94
      );

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`Volume V = ${volCm3.toFixed(2)} cm³`, cardX + 14, cardY + 120);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px sans-serif";
      ctx.fillText(
        lang === "si"
          ? "සාම්පල A සහ B සසඳා මිනුම් වෙනස්කම් තේරුම් ගන්න."
          : "Compare Sample A and Sample B dimensions & volumes.",
        cardX + 14,
        cardY + 148
      );
    }
  }

  function onDragX(x, lang, ui) {
    const { beamX, pxPerCm, scaleFactor } = state.lastLayout;
    const nextCm = clamp((x - beamX) / (pxPerCm * (scaleFactor || 1)), 0, 7.0);
    state.jawOpenCm = Math.round(nextCm * 100) / 100;
    redrawNow(lang, ui);
  }

  return { render, onDragX };
})();
