window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

window.PRACTICAL_2D_LABS["p33"] = (function () {
  const state = {
    gate: "AND", // "AND", "OR", "NAND", "NOR", "XOR"
    inputA: 1, // 0 or 1
    inputB: 0 // 0 or 1
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function evalGate(gate, a, b) {
    const bitA = a ? 1 : 0;
    const bitB = b ? 1 : 0;
    switch (gate) {
      case "AND":
        return bitA & bitB;
      case "OR":
        return bitA | bitB;
      case "NAND":
        return bitA & bitB ? 0 : 1;
      case "NOR":
        return bitA | bitB ? 0 : 1;
      case "XOR":
        return bitA ^ bitB;
      default:
        return bitA & bitB;
    }
  }

  function render(ctx, canvas, lang, ui) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, w, h);

    const a = state.inputA ? 1 : 0;
    const b = state.inputB ? 1 : 0;
    const outY = evalGate(state.gate, a, b);

    ui.hintEl.textContent =
      lang === "si"
        ? "Canvas එක මත click/drag කර හෝ controls වෙනස් කර A, B යෙදවුම් (0/1) සහ තාර්කික ද්වාරය අනුව ප්‍රතිදානය (Y) බලන්න"
        : "Click/drag on the canvas or use controls to toggle inputs A, B (0/1) and gate type to inspect output Y";
    ui.mainTitleEl.textContent =
      lang === "si" ? `ප්‍රතිදානය (${state.gate} OUTPUT Y)` : `${state.gate} GATE OUTPUT (Y)`;
    ui.mainValEl.textContent = `${outY}  (${outY ? "HIGH / 1" : "LOW / 0"})`;

    ui.subReadingsEl.innerHTML = `
      <div class="reading-box">
        <small>${lang === "si" ? "යෙදවුම A (INPUT A)" : "INPUT A"}</small>
        <strong style="color:${a ? "#34d399" : "#94a3b8"}">${a} (${a ? "HIGH" : "LOW"})</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "යෙදවුම B (INPUT B)" : "INPUT B"}</small>
        <strong style="color:${b ? "#34d399" : "#94a3b8"}">${b} (${b ? "HIGH" : "LOW"})</strong>
      </div>
      <div class="reading-box">
        <small>${lang === "si" ? "ප්‍රතිදානය Y (OUTPUT)" : "OUTPUT Y"}</small>
        <strong style="color:${outY ? "#38bdf8" : "#94a3b8"}">${outY} (${outY ? "HIGH" : "LOW"})</strong>
      </div>
    `;

    if (!ui.controlsEl.dataset.p33Init) {
      ui.controlsEl.dataset.p33Init = "1";
      ui.controlsEl.innerHTML = `
        <label>
          <span>${lang === "si" ? "තාර්කික ද්වාරය (Logic Gate)" : "Logic Gate"}</span>
          <select id="p33GateSel">
            <option value="AND" selected>AND</option>
            <option value="OR">OR</option>
            <option value="NAND">NAND</option>
            <option value="NOR">NOR</option>
            <option value="XOR">XOR</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "යෙදවුම A" : "Input A"}</span>
          <select id="p33ASel">
            <option value="0">0 (LOW)</option>
            <option value="1" selected>1 (HIGH)</option>
          </select>
        </label>
        <label>
          <span>${lang === "si" ? "යෙදවුම B" : "Input B"}</span>
          <select id="p33BSel">
            <option value="0" selected>0 (LOW)</option>
            <option value="1">1 (HIGH)</option>
          </select>
        </label>
      `;
      ui.controlsEl.querySelector("#p33GateSel").addEventListener("change", (e) => {
        state.gate = e.target.value;
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p33ASel").addEventListener("change", (e) => {
        state.inputA = parseInt(e.target.value, 10);
        ui.redraw();
      });
      ui.controlsEl.querySelector("#p33BSel").addEventListener("change", (e) => {
        state.inputB = parseInt(e.target.value, 10);
        ui.redraw();
      });
    }

    const gSel = ui.controlsEl.querySelector("#p33GateSel");
    const aSel = ui.controlsEl.querySelector("#p33ASel");
    const bSel = ui.controlsEl.querySelector("#p33BSel");
    if (gSel) gSel.value = state.gate;
    if (aSel) aSel.value = String(a);
    if (bSel) bSel.value = String(b);

    // Gate block schematic on left
    const inX = 95;
    const topWireY = 108;
    const botWireY = 188;
    const gateX = 185;
    const gateY = 88;
    const gateW = 92;
    const gateH = 120;
    const outWireEndX = 365;
    const midY = 148;

    // Input lines A and B
    ctx.strokeStyle = a ? "#34d399" : "#64748b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(inX, topWireY);
    ctx.lineTo(gateX, topWireY);
    ctx.stroke();

    ctx.strokeStyle = b ? "#34d399" : "#64748b";
    ctx.beginPath();
    ctx.moveTo(inX, botWireY);
    ctx.lineTo(gateX, botWireY);
    ctx.stroke();

    // Input state badges
    ctx.fillStyle = a ? "rgba(52, 211, 153, 0.2)" : "rgba(100, 116, 139, 0.2)";
    ctx.strokeStyle = a ? "#34d399" : "#64748b";
    ctx.lineWidth = 1.5;
    ctx.fillRect(inX - 28, topWireY - 14, 28, 28);
    ctx.strokeRect(inX - 28, topWireY - 14, 28, 28);

    ctx.fillStyle = b ? "rgba(52, 211, 153, 0.2)" : "rgba(100, 116, 139, 0.2)";
    ctx.strokeStyle = b ? "#34d399" : "#64748b";
    ctx.fillRect(inX - 28, botWireY - 14, 28, 28);
    ctx.strokeRect(inX - 28, botWireY - 14, 28, 28);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.fillText(String(a), inX - 14, topWireY + 5);
    ctx.fillText(String(b), inX - 14, botWireY + 5);

    // Gate body box
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.fillRect(gateX, gateY, gateW, gateH);
    ctx.strokeRect(gateX, gateY, gateW, gateH);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(state.gate, gateX + gateW / 2, midY + 5);

    // Output wire & indicator box
    ctx.strokeStyle = outY ? "#38bdf8" : "#64748b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(gateX + gateW, midY);
    ctx.lineTo(outWireEndX, midY);
    ctx.stroke();

    ctx.fillStyle = outY ? "rgba(56, 189, 248, 0.22)" : "rgba(100, 116, 139, 0.2)";
    ctx.strokeStyle = outY ? "#38bdf8" : "#64748b";
    ctx.fillRect(outWireEndX, midY - 16, 34, 32);
    ctx.strokeRect(outWireEndX, midY - 16, 34, 32);

    ctx.fillStyle = outY ? "#38bdf8" : "#f1f5f9";
    ctx.font = "bold 14px monospace";
    ctx.fillText(String(outY), outWireEndX + 17, midY + 5);

    // Truth table summary card on right
    const cardX = 425;
    const cardY = 58;
    ctx.fillStyle = "#0f1e36";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.fillRect(cardX, cardY, 430, 184);
    ctx.strokeRect(cardX, cardY, 430, 184);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      lang === "si" ? `${state.gate} සත්‍යතා වගුව (TRUTH TABLE)` : `${state.gate} TRUTH TABLE`,
      cardX + 16,
      cardY + 28
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px monospace";
    ctx.fillText("A   B   |   Y", cardX + 16, cardY + 54);

    const rows = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1]
    ];
    rows.forEach(([ra, rb], idx) => {
      const ry = evalGate(state.gate, ra, rb);
      const isCurrent = ra === a && rb === b;
      ctx.fillStyle = isCurrent ? "#34d399" : "#e2e8f0";
      ctx.font = isCurrent ? "bold 13px monospace" : "12.5px monospace";
      ctx.fillText(
        `${ra}   ${rb}   |   ${ry}${isCurrent ? "   <-- ACTIVE" : ""}`,
        cardX + 16,
        cardY + 78 + idx * 24
      );
    });
  }

  function onDragX(x, lang, ui) {
    const ratio = clamp((x - 100) / 280, 0, 1);
    const idx = Math.min(3, Math.floor(ratio * 4));
    const combos = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1]
    ];
    state.inputA = combos[idx][0];
    state.inputB = combos[idx][1];
    const canvas = document.getElementById("simCanvas");
    if (canvas) render(canvas.getContext("2d"), canvas, lang, ui);
  }

  return { render, onDragX };
})();
