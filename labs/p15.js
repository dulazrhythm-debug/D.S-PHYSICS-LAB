window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p15"] = (function () {
  const state = {
    distCm: 30, // Distance d (cm) from center of mass G to knife-edge pivot
    radiusGyrationCm: 24, // Radius of gyration k about COG (cm)
    gravityMs2: 9.81 // Gravitational acceleration g (m/s^2)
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

    // T = 2 * pi * sqrt((k^2 + d^2) / (g * d))  with k, d in meters
    const dM = Math.max(0.05, state.distCm / 100);
    const kM = state.radiusGyrationCm / 100;
    const periodS =
      2 * Math.PI * Math.sqrt((kM * kM + dM * dM) / ((state.gravityMs2 || 9.81) * dM));
    const equivLenCm = ((kM * kM + dM * dM) / dM) * 100;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ slider එකෙන් d දුර වෙනස් කර ආවර්ත කාලය (T) මැන Auto-Graph වගුවට ඇතුළත් කරන්න"
        : "Drag on the canvas or use the slider to vary pivot distance d, read period T, and log into the graph table";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ආවර්ත කාලය (PERIOD T)" : "PERIOD (T)";
    ui.mainValEl.textContent = `${periodS.toFixed(3)} s`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ආධාරක දුර (PIVOT d)" : "PIVOT DISTANCE (d)"}</small>
        <strong>${state.distCm.toFixed(0)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "භ්‍රමණ අරය (k)" : "RADIUS OF GYRATION (k)"}</small>
        <strong>${state.radiusGyrationCm.toFixed(0)} cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "සමක සරල දිග (L_eq)" : "EQUIV LENGTH (L_eq)"}</small>
        <strong>${equivLenCm.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p15Init) {
      ui.controlsEl.dataset.p15Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "භ්‍රමණ අරය k (cm)" : "Radius of Gyration k (cm)"}</span>
          <select id="p15KSel">
            <option value="20">k = 20 cm</option>
            <option value="24" selected>k = 24 cm</option>
            <option value="28">k = 28 cm</option>
          </select>
        </label>
        <label style="flex:1;min-width:210px;">
          <span>${lang === "si" ? "දුර d (10 – 48 cm)" : "Distance d (10 – 48 cm)"}</span>
          <input id="p15DSlider" type="range" min="10" max="48" step="1" value="${state.distCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p15KSel").addEventListener("change", (e) => {
        state.radiusGyrationCm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p15DSlider").addEventListener("input", (e) => {
        state.distCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const kSel = ui.controlsEl.querySelector("#p15KSel");
    const dSlider = ui.controlsEl.querySelector("#p15DSlider");
    if (kSel) kSel.value = String(state.radiusGyrationCm);
    if (dSlider) dSlider.value = state.distCm;

    // Bar pendulum schematic on left
    const barCenterX = 220;
    const topPivotY = 44;
    const barH = 195;
    const pxPerCm = barH / 52;
    const cogY = topPivotY + state.distCm * pxPerCm;

    // Bracket & knife-edge support
    ctx.fillStyle = "#475569";
    ctx.fillRect(barCenterX - 42, topPivotY - 12, 84, 12);

    // Rigid bar
    ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.fillRect(barCenterX - 12, topPivotY, 24, barH);
    ctx.strokeRect(barCenterX - 12, topPivotY, 24, barH);

    // Pivot pin marker
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(barCenterX, topPivotY + 4, 5, 0, Math.PI * 2);
    ctx.fill();

    // COG (G) marker
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(barCenterX, clamp(cogY, topPivotY + 12, topPivotY + barH - 12), 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Formula summary card on right
    const cardX = 430;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 425, 184);
    ctx.strokeRect(cardX, cardY, 425, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "සංයුක්ත අවලම්බ සූත්‍රය" : "COMPOUND PENDULUM FORMULA",
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "13px monospace";
    ctx.fillText("T = 2π √[(k² + d²) / (g · d)]", cardX + 16, cardY + 64);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`d = ${state.distCm.toFixed(0)} cm  |  k = ${state.radiusGyrationCm.toFixed(0)} cm  |  T = ${periodS.toFixed(3)} s`, cardX + 16, cardY + 96);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "d ට එරෙහිව T ප්‍රස්තාරයේ අවම අගය (T_min) හෝ L_eq = d1 + d2 ඇසුරින් g සොයන්න."
        : "Use T vs d curve or L_eq = d1 + d2 to determine g and k.",
      cardX + 16,
      cardY + 132
    );
    ctx.fillText(
      lang === "si"
        ? "කහ ලක්ෂ්‍යය: ආධාරකය (Pivot) | කොළ ලක්ෂ්‍යය: ගුරුත්ව කේන්ද්‍රය (G)."
        : "Yellow dot: Pivot hole | Green dot: Center of Gravity (G).",
      cardX + 16,
      cardY + 158
    );
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 150) / 240, 0, 1);
    state.distCm = Math.round(clamp(10 + ratio * 38, 10, 48));
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
