window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p09"] = (function () {
  const state = {
    fulcrumCm: 50.0, // Pivot position along 0–100 cm meter rule
    leftMassG: 150, // Mass suspended on left side (g)
    leftPosCm: 20.0, // Position of left mass (cm)
    rightMassG: 100, // Mass suspended on right side (g)
    rightPosCm: 80.0 // Position of right mass (cm)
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

    // Moments in g·cm about fulcrum (ignoring uniform rule weight balanced at 50 cm)
    const dLeft = Math.abs(state.fulcrumCm - state.leftPosCm);
    const dRight = Math.abs(state.rightPosCm - state.fulcrumCm);

    const acwMoment = state.leftPosCm < state.fulcrumCm ? state.leftMassG * dLeft : 0;
    const cwMoment = state.rightPosCm > state.fulcrumCm ? state.rightMassG * dRight : 0;
    const netMoment = cwMoment - acwMoment;
    const balanced = Math.abs(netMoment) < 5;

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත drag කර හෝ sliders වෙනස් කර වාමාවර්ත සහ දක්ෂිණාවර්ත ඝූර්ණ සමතුලිත කරන්න"
        : "Drag on the canvas or use sliders to balance anticlockwise and clockwise moments";
    ui.mainTitleEl.textContent =
      lang === "si" ? "ඝූර්ණ සමතුලිතතාව (MOMENTS)" : "MOMENTS BALANCE";
    ui.mainValEl.textContent = balanced
      ? lang === "si"
        ? "සමතුලිතයි (Balanced)"
        : "Balanced"
      : `${lang === "si" ? "ශුද්ධ ඝූර්ණය" : "Net"}: ${netMoment.toFixed(0)} g·cm`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "වාමාවර්ත ඝූර්ණය (ACW)" : "ANTICLOCKWISE MOMENT"}</small>
        <strong>${acwMoment.toFixed(0)} g·cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "දක්ෂිණාවර්ත ඝූර්ණය (CW)" : "CLOCKWISE MOMENT"}</small>
        <strong>${cwMoment.toFixed(0)} g·cm</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ආධාරකය (Fulcrum)" : "FULCRUM"}</small>
        <strong>${state.fulcrumCm.toFixed(1)} cm</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p09Init) {
      ui.controlsEl.dataset.p09Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "වම් ස්කන්ධය (50 – 300 g)" : "Left Mass (50 – 300 g)"}</span>
          <input id="p09LMass" type="range" min="50" max="300" step="10" value="${state.leftMassG}" />
        </label>
        <label>
          <span>${lang === "si" ? "වම් ස්ථානය (5 – 45 cm)" : "Left Pos (5 – 45 cm)"}</span>
          <input id="p09LPos" type="range" min="5" max="45" step="1" value="${state.leftPosCm}" />
        </label>
        <label>
          <span>${lang === "si" ? "දකුණු ස්කන්ධය (50 – 300 g)" : "Right Mass (50 – 300 g)"}</span>
          <input id="p09RMass" type="range" min="50" max="300" step="10" value="${state.rightMassG}" />
        </label>
        <label>
          <span>${lang === "si" ? "දකුණු ස්ථානය (55 – 95 cm)" : "Right Pos (55 – 95 cm)"}</span>
          <input id="p09RPos" type="range" min="55" max="95" step="1" value="${state.rightPosCm}" />
        </label>
      `;
      ui.controlsEl.querySelector("#p09LMass").addEventListener("input", (e) => {
        state.leftMassG = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p09LPos").addEventListener("input", (e) => {
        state.leftPosCm = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p09RMass").addEventListener("input", (e) => {
        state.rightMassG = parseFloat(e.target.value);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p09RPos").addEventListener("input", (e) => {
        state.rightPosCm = parseFloat(e.target.value);
        ui.redraw();
      });
    }

    const lMassEl = ui.controlsEl.querySelector("#p09LMass");
    const lPosEl = ui.controlsEl.querySelector("#p09LPos");
    const rMassEl = ui.controlsEl.querySelector("#p09RMass");
    const rPosEl = ui.controlsEl.querySelector("#p09RPos");
    if (lMassEl) lMassEl.value = state.leftMassG;
    if (lPosEl) lPosEl.value = state.leftPosCm;
    if (rMassEl) rMassEl.value = state.rightMassG;
    if (rPosEl) rPosEl.value = state.rightPosCm;

    // Meter rule beam & wedge fulcrum
    const ruleStartX = 95;
    const ruleW = 710;
    const pxPerCm = ruleW / 100;
    const tiltRad = clamp(netMoment / 25000, -0.14, 0.14);

    const fulX = ruleStartX + state.fulcrumCm * pxPerCm;
    const fulY = 165;

    // Wedge support
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(fulX, fulY);
    ctx.lineTo(fulX - 20, fulY + 42);
    ctx.lineTo(fulX + 20, fulY + 42);
    ctx.closePath();
    ctx.fill();

    // Rotate rule about fulcrum
    ctx.save();
    ctx.translate(fulX, fulY);
    ctx.rotate(tiltRad);

    const relStart = -state.fulcrumCm * pxPerCm;
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = balanced ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 2;
    ctx.fillRect(relStart, -10, ruleW, 20);
    ctx.strokeRect(relStart, -10, ruleW, 20);

    // 10 cm ticks along rule
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "10px monospace";
    ctx.textAlign = "center";
    for (let cm = 0; cm <= 100; cm += 10) {
      const tx = relStart + cm * pxPerCm;
      ctx.beginPath();
      ctx.moveTo(tx, -10);
      ctx.lineTo(tx, -4);
      ctx.stroke();
      ctx.fillText(String(cm), tx, -14);
    }

    // Left mass hanger
    const lx = relStart + state.leftPosCm * pxPerCm;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, 10);
    ctx.lineTo(lx, 46);
    ctx.stroke();
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.strokeStyle = "#38bdf8";
    ctx.fillRect(lx - 18, 46, 36, 26);
    ctx.strokeRect(lx - 18, 46, 36, 26);
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "10px monospace";
    ctx.fillText(`${state.leftMassG}g`, lx, 63);

    // Right mass hanger
    const rx = relStart + state.rightPosCm * pxPerCm;
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(rx, 10);
    ctx.lineTo(rx, 46);
    ctx.stroke();
    ctx.fillStyle = "rgba(52, 211, 153, 0.35)";
    ctx.strokeStyle = "#34d399";
    ctx.fillRect(rx - 18, 46, 36, 26);
    ctx.strokeRect(rx - 18, 46, 36, 26);
    ctx.fillStyle = "#f1f5f9";
    ctx.fillText(`${state.rightMassG}g`, rx, 63);

    ctx.restore();
  }

  function onDragX(x, lang, ui) {
    const ruleStartX = 95;
    const ruleW = 710;
    const cm = clamp((x - ruleStartX) / (ruleW / 100), 5, 95);
    if (cm < state.fulcrumCm) {
      state.leftPosCm = Math.round(clamp(cm, 5, 45));
    } else {
      state.rightPosCm = Math.round(clamp(cm, 55, 95));
    }
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
