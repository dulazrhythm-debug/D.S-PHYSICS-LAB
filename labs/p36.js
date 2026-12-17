window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p36"] = (function () {
  const state = {
    mode: "charge", // "charge" or "discharge"
    supplyVoltageV: 10.0, // Source voltage V0 (V)
    resistanceKOhm: 10.0, // Series resistance R (kOhm)
    capacitanceUf: 100.0, // Capacitance C (microfarads) -> tau = R * C in seconds (kOhm * uF = ms -> /1000 = s)
    timeSec: 1.0 // Elapsed time t (0 to 5.0 s)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function tauSeconds(rKOhm, cUf) {
    // tau = R (10^3 Ohm) * C (10^-6 F) = R_kOhm * C_uF * 10^-3 s
    return Math.max(0.05, rKOhm * cUf * 1e-3);
  }

  function capacitorVoltageAt(t, tau, v0, mode) {
    const ratio = clamp(t / tau, 0, 12);
    if (mode === "discharge") {
      return v0 * Math.exp(-ratio);
    }
    return v0 * (1 - Math.exp(-ratio));
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const tau = tauSeconds(state.resistanceKOhm, state.capacitanceUf);
    const t = clamp(state.timeSec, 0, 5.0);
    const v0 = state.supplyVoltageV;
    const vcNow = capacitorVoltageAt(t, tau, v0, state.mode);
    const isCharge = state.mode === "charge";

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ controls වෙනස් කර කාලය (t), R හා C අනුව ධාරිත්‍රක වෝල්ටීයතාව (V_C) සහ කාල නියතය (τ = RC) බලන්න"
        : "Drag on the canvas or use controls to vary time t, R, and C to inspect capacitor voltage V_C and time constant τ = RC";
    ui.mainTitleEl.textContent =
      lang === "si"
        ? isCharge
          ? "ආරෝපණ වෝල්ටීයතාව (V_C CHARGE)"
          : "විසර්ජන වෝල්ටීයතාව (V_C DISCHARGE)"
        : isCharge
        ? "CAPACITOR CHARGING (V_C)"
        : "CAPACITOR DISCHARGING (V_C)";
    ui.mainValEl.textContent = `${vcNow.toFixed(2)} V  (τ = ${tau.toFixed(2)} s)`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "කාලය (TIME t)" : "ELAPSED TIME (t)"}</small>
        <strong>${t.toFixed(2)} s (${(t / tau).toFixed(2)} τ)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "කාල නියතය (τ = RC)" : "TIME CONSTANT (τ)"}</small>
        <strong style="color:#34d399">${tau.toFixed(2)} s</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රභව වෝල්ටීයතාව (V_0)" : "SOURCE (V_0)"}</small>
        <strong>${v0.toFixed(1)} V</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p36Init) {
      ui.controlsEl.dataset.p36Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "ක්‍රියාවලිය (Mode)" : "RC Mode"}</span>
          <select id="p36ModeSel">
            <option value="charge" selected>Charging (V_C = V_0[1 - e^(-t/τ)])</option>
            <option value="discharge">Discharging (V_C = V_0·e^(-t/τ))</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "ප්‍රතිරෝධය R (kΩ)" : "Resistance R (kΩ)"}</span>
          <select id="p36RSel">
            <option value="5">R = 5 kΩ</option>
            <option value="10" selected>R = 10 kΩ</option>
            <option value="20">R = 20 kΩ</option>
          </select>
        </label>
        <label style="flex:1;min-width:190px;">
          <span>${lang === "si" ? "කාලය t (0.0 – 5.0 s)" : "Time t (0.0 – 5.0 s)"}</span>
          <input id="p36TSlider" type="range" min="0" max="5" step="0.1" value="${state.timeSec}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p36ModeSel").addEventListener("change", (e) => {
        state.mode = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p36RSel").addEventListener("change", (e) => {
        state.resistanceKOhm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p36TSlider").addEventListener("input", (e) => {
        state.timeSec = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const mSel = ui.controlsEl.querySelector("#p36ModeSel");
    const rSel = ui.controlsEl.querySelector("#p36RSel");
    const tSlider = ui.controlsEl.querySelector("#p36TSlider");
    if (mSel) mSel.value = state.mode;
    if (rSel) rSel.value = String(state.resistanceKOhm);
    if (tSlider) tSlider.value = t;

    // V_C vs time curve plot on left (t = 0 to 5 s)
    const plotX = 85;
    const plotY = 44;
    const plotW = 345;
    const plotH = 195;

    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(plotX, plotY, plotW, plotH);
    ctx.strokeRect(plotX, plotY, plotW, plotH);

    const innerW = plotW - 48;
    const innerH = plotH - 36;
    const originX = plotX + 34;
    const originY = plotY + 12 + innerH;

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(originX, plotY + 12);
    ctx.lineTo(originX, originY);
    ctx.lineTo(plotX + plotW - 14, originY);
    ctx.stroke();

    const tToX = (sec) => originX + (clamp(sec, 0, 5) / 5) * innerW;
    const vToY = (volt) => originY - clamp(volt / v0, 0, 1) * innerH;

    // Exponential curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let step = 0; step <= 60; step++) {
      const tt = (step / 60) * 5;
      const px = tToX(tt);
      const py = vToY(capacitorVoltageAt(tt, tau, v0, state.mode));
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active time point marker
    const curX = tToX(t);
    const curY = vToY(vcNow);
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(curX, curY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Summary card on right
    const cardX = 455;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 400, 184);
    ctx.strokeRect(cardX, cardY, 400, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "RC පරිපථ කාල නියතය (τ = RC)" : "RC TIME CONSTANT (τ = RC)",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText(`R = ${state.resistanceKOhm.toFixed(0)} kΩ  |  C = ${state.capacitanceUf.toFixed(0)} µF  |  τ = ${tau.toFixed(2)} s`, cardX + 16, cardY + 62);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`At t = ${t.toFixed(1)} s  =>  V_C = ${vcNow.toFixed(2)} V`, cardX + 16, cardY + 94);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "t = τ කාලයේදී ආරෝපණය 63.2% දක්වා ඉහළ යයි (හෝ 36.8% දක්වා අඩු වේ)."
        : "At t = τ, voltage reaches 63.2% (charging) or drops to 36.8% (discharging).",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "ln(V) ට එරෙහිව t ප්‍රස්තාරයේ අනුක්‍රමණයෙන් τ සෙවිය හැක."
        : "Time constant τ can be extracted from a semi-log plot against time.",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const plotLeft = 119;
    const plotSpan = 297;
    const ratio = clamp((x - plotLeft) / plotSpan, 0, 1);
    state.timeSec = Math.round(clamp(ratio * 5, 0, 5) * 10) / 10;
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
