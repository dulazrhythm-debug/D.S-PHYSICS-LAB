window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p08"] = (function () {
  const state = {
    pivotIndex: 0 // 0, 1, 2 -> three suspension holes on irregular lamina
  };

  // Lamina coordinates in local canvas space (pivot holes A, B, C and true COG G)
  const lamina = {
    cx: 260,
    cy: 155,
    poly: [
      { x: 155, y: 82 },
      { x: 375, y: 74 },
      { x: 345, y: 228 },
      { x: 175, y: 215 }
    ],
    holes: [
      { label: "A", x: 172, y: 98 },
      { label: "B", x: 356, y: 92 },
      { label: "C", x: 326, y: 210 }
    ],
    cog: { x: 264, y: 146 }
  };

  function rotatePoint(pt, origin, angleRad) {
    const dx = pt.x - origin.x;
    const dy = pt.y - origin.y;
    return {
      x: origin.x + dx * Math.cos(angleRad) - dy * Math.sin(angleRad),
      y: origin.y + dx * Math.sin(angleRad) + dy * Math.cos(angleRad)
    };
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const activeHole = lamina.holes[state.pivotIndex] || lamina.holes[0];

    // Angle so that when suspended from activeHole, COG hangs vertically below activeHole
    const dx = lamina.cog.x - activeHole.x;
    const dy = lamina.cog.y - activeHole.y;
    const currentAngle = Math.atan2(dx, dy);
    const rotAngle = -currentAngle;

    const pinX = 260;
    const pinY = 54;
    const shiftX = pinX - activeHole.x;
    const shiftY = pinY - activeHole.y;

    const toWorld = (pt) => {
      const r = rotatePoint(pt, activeHole, rotAngle);
      return { x: r.x + shiftX, y: r.y + shiftY };
    };

    const worldPoly = lamina.poly.map(toWorld);
    const worldCog = toWorld(lamina.cog);
    const worldHoles = lamina.holes.map((hole) => ({
      label: hole.label,
      pt: toWorld(hole)
    }));

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත click/drag කර හෝ සිදුරු (A, B, C) මාරු කර ලඹ රේඛා ඡේදනය වන ගුරුත්ව කේන්ද්‍රය (COG) බලන්න"
        : "Click/drag on the canvas or switch holes (A, B, C) to see plumb lines intersect at the COG";
    ui.mainTitleEl.textContent =
      lang === "si" ? "එල්ලීමේ සිදුර (PIVOT HOLE)" : "SUSPENSION HOLE";
    ui.mainValEl.textContent = `${lang === "si" ? "සිදුර" : "Hole"} ${activeHole.label}`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "ගුරුත්ව කේන්ද්‍රය (COG)" : "CENTER OF GRAVITY"}</small>
        <strong>G (x: 264, y: 146)</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ලඹ රේඛා (Plumb Lines)" : "PLUMB LINES"}</small>
        <strong>${lang === "si" ? "සියල්ල G හරහා යයි" : "All Pass Through G"}</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p08Init) {
      ui.controlsEl.dataset.p08Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "එල්ලන සිදුර තෝරන්න" : "Select Pivot Hole"}</span>
          <select id="p08HoleSel">
            <option value="0">Hole A (සිදුර A)</option>
            <option value="1">Hole B (සිදුර B)</option>
            <option value="2">Hole C (සිදුර C)</option>
          </select>
        </label>
        <button id="p08CycleBtn" type="button">${
          lang === "si" ? "ඊළඟ සිදුරට මාරු කරන්න →" : "Next Hole →"
        }</button>
      `;
      ui.controlsEl.querySelector("#p08HoleSel").addEventListener("change", (e) => {
        state.pivotIndex = parseInt(e.target.value, 10) || 0;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p08CycleBtn").addEventListener("click", () => {
        state.pivotIndex = (state.pivotIndex + 1) % lamina.holes.length;
        const sel = ui.controlsEl.querySelector("#p08HoleSel");
        if (sel) sel.value = String(state.pivotIndex);
        ui.redraw();
      });
    } else {
      const sel = ui.controlsEl.querySelector("#p08HoleSel");
      if (sel) sel.value = String(state.pivotIndex);
    }

    // Support stand & pivot pin
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pinX, 22);
    ctx.lineTo(pinX, pinY);
    ctx.stroke();

    // Lamina polygon
    ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    worldPoly.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plumb line from pivot pin vertically downward through COG
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pinX, pinY);
    ctx.lineTo(pinX, pinY + 210);
    ctx.stroke();
    ctx.restore();

    // Plumb bob weight at bottom
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.moveTo(pinX, pinY + 224);
    ctx.lineTo(pinX - 7, pinY + 210);
    ctx.lineTo(pinX + 7, pinY + 210);
    ctx.closePath();
    ctx.fill();

    // Holes A, B, C
    worldHoles.forEach((item, idx) => {
      const isActive = idx === state.pivotIndex;
      ctx.fillStyle = isActive ? "#fbbf24" : "#0f172a";
      ctx.strokeStyle = isActive ? "#fbbf24" : "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(item.pt.x, item.pt.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f1f5f9";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "left";
      ctx.fillText(item.label, item.pt.x + 9, item.pt.y + 4);
    });

    // Center of Gravity marker (G)
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(worldCog.x, worldCog.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fda4af";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("COG (G)", worldCog.x + 10, worldCog.y + 4);

    // Notes card on right
    const boxX = 505;
    const boxY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(boxX, boxY, 355, 184);
    ctx.strokeRect(boxX, boxY, 355, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? "ගුරුත්ව කේන්ද්‍ර මූලධර්මය" : "CENTER OF GRAVITY PRINCIPLE",
      boxX + 16,
      boxY + 28
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "12.5px sans-serif";
    ctx.fillText(
      lang === "si"
        ? "1. තහඩුව නිදහසේ එල්ලූ විට COG ලඹ රේඛාව මත පිහිටයි."
        : "1. Freely suspended, the COG lies directly on the plumb line.",
      boxX + 16,
      boxY + 64
    );
    ctx.fillText(
      lang === "si"
        ? "2. අවම වශයෙන් සිදුරු 2–3 කින් එල්ලා ලඹ රේඛා අඳින්න."
        : "2. Suspend from 2–3 holes and trace each plumb line.",
      boxX + 16,
      boxY + 96
    );
    ctx.fillStyle = "#34d399";
    ctx.fillText(
      lang === "si"
        ? "3. රේඛා හමුවන ඡේදන ලක්ෂ්‍යය ගුරුත්ව කේන්ද්‍රය (G) වේ."
        : "3. Their intersection point is the Center of Gravity (G).",
      boxX + 16,
      boxY + 128
    );
  }

  function onDragX(x, lang, ui) {
    if (x < 220) state.pivotIndex = 0;
    else if (x < 330) state.pivotIndex = 1;
    else state.pivotIndex = 2;
    const sel = ui.controlsEl.querySelector("#p08HoleSel");
    if (sel) sel.value = String(state.pivotIndex);
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
