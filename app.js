window.PRACTICAL_2D_LABS = window.PRACTICAL_2D_LABS || {};

let lang = "si";
let currentView = "home";
let selectedPracticalId = "p01";
let draggingCanvas = false;
let loadedLabIds = new Set();

const dom = {
  homeView: document.getElementById("homeView"),
  listView: document.getElementById("listView"),
  detailView: document.getElementById("detailView"),
  homeLogoBtn: document.getElementById("homeLogoBtn"),
  goPracticalsTopBtn: document.getElementById("goPracticalsTopBtn"),
  openPracticalsBtn: document.getElementById("openPracticalsBtn"),
  backHomeBtn: document.getElementById("backHomeBtn"),
  backToListBtn: document.getElementById("backToListBtn"),
  languageBtn: document.getElementById("languageBtn"),
  creatorCreditPill: document.getElementById("creatorCreditPill"),
  brandSubtitle: document.getElementById("brandSubtitle"),
  heroEyebrow: document.getElementById("heroEyebrow"),
  heroHeading: document.getElementById("heroHeading"),
  heroDesc: document.getElementById("heroDesc"),
  card1Title: document.getElementById("card1Title"),
  card1Desc: document.getElementById("card1Desc"),
  card2Title: document.getElementById("card2Title"),
  card2Desc: document.getElementById("card2Desc"),
  card3Title: document.getElementById("card3Title"),
  card3Desc: document.getElementById("card3Desc"),
  listHeading: document.getElementById("listHeading"),
  listSubheading: document.getElementById("listSubheading"),
  searchInput: document.getElementById("searchInput"),
  unitFilter: document.getElementById("unitFilter"),
  practicalsGrid: document.getElementById("practicalsGrid"),
  detailBadge: document.getElementById("detailBadge"),
  detailUnit: document.getElementById("detailUnit"),
  detailTitle: document.getElementById("detailTitle"),
  detailAim: document.getElementById("detailAim"),
  simToolbarHint: document.getElementById("simToolbarHint"),
  simCanvas: document.getElementById("simCanvas"),
  mainReadingTitle: document.getElementById("mainReadingTitle"),
  mainReadingVal: document.getElementById("mainReadingVal"),
  subReadings: document.getElementById("subReadings"),
  simControlsTitle: document.getElementById("simControlsTitle"),
  simControls: document.getElementById("simControls"),
  graphSection: document.getElementById("graphSection"),
  graphHeading: document.getElementById("graphHeading"),
  clearTableBtn: document.getElementById("clearTableBtn"),
  thX: document.getElementById("thX"),
  thY: document.getElementById("thY"),
  graphTableBody: document.getElementById("graphTableBody"),
  graphStats: document.getElementById("graphStats"),
  graphCanvas: document.getElementById("graphCanvas"),
  apparatusHeading: document.getElementById("apparatusHeading"),
  apparatusList: document.getElementById("apparatusList"),
  guardHeading: document.getElementById("guardHeading"),
  guardList: document.getElementById("guardList"),
  procedureHeading: document.getElementById("procedureHeading"),
  procedureList: document.getElementById("procedureList"),
  footerText: document.getElementById("footerText")
};

function getText() {
  return typeof UI_TEXT !== "undefined" && UI_TEXT[lang] ? UI_TEXT[lang] : UI_TEXT.en;
}

function getSelectedPractical() {
  return PRACTICALS_43.find((p) => p.id === selectedPracticalId) || PRACTICALS_43[0];
}

function getLabModule(p) {
  return window.PRACTICAL_2D_LABS[p.id] || null;
}

/* ISOLATED DYNAMIC LOADER: Loads only the selected practical's JS file */
function ensureLabLoaded(practicalId, callback) {
  if (window.PRACTICAL_2D_LABS[practicalId] || loadedLabIds.has(practicalId)) {
    if (callback) callback();
    return;
  }
  loadedLabIds.add(practicalId);
  const script = document.createElement("script");
  script.src = `labs/${practicalId}.js`;
  script.onload = () => {
    if (callback) callback();
  };
  script.onerror = () => {
    if (callback) callback();
  };
  document.body.appendChild(script);
}

function showView(viewName) {
  currentView = viewName;
  dom.homeView.classList.toggle("active", viewName === "home");
  dom.listView.classList.toggle("active", viewName === "list");
  dom.detailView.classList.toggle("active", viewName === "detail");
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function populateUnitFilter() {
  const t = getText();
  const prev = dom.unitFilter.value;
  const units = Array.from(new Set(PRACTICALS_43.map((p) => p.unit[lang])));
  dom.unitFilter.innerHTML = `<option value="ALL">${t.allUnits}</option>`;
  units.forEach((u) => {
    const opt = document.createElement("option");
    opt.value = u;
    opt.textContent = u;
    dom.unitFilter.appendChild(opt);
  });
  if (units.includes(prev)) dom.unitFilter.value = prev;
}

function renderListGrid() {
  const t = getText();
  const q = dom.searchInput.value.trim().toLowerCase();
  const unitVal = dom.unitFilter.value;

  const filtered = PRACTICALS_43.filter((p) => {
    const matchUnit = unitVal === "ALL" || p.unit[lang] === unitVal;
    const label = `${String(p.num).padStart(2, "0")} ${p.name.si} ${p.name.en}`.toLowerCase();
    return matchUnit && (!q || label.includes(q));
  });

  dom.practicalsGrid.innerHTML = "";
  filtered.forEach((p) => {
    const card = document.createElement("article");
    card.className = "p-card";
    const hasGraph = p.graphConfig ? "📊 Auto-Graph" : "";
    card.innerHTML = `
      <div>
        <div class="p-card-top">
          <span>#${String(p.num).padStart(2, "0")} · ${p.unit[lang]}</span>
          <span class="tag-ready">${hasGraph}</span>
        </div>
        <h3>${p.name[lang]}</h3>
      </div>
      <button type="button" class="p-card-btn">${t.openBtn}</button>
    `;
    card.querySelector(".p-card-btn").addEventListener("click", () => {
      selectedPracticalId = p.id;
      showView("detail");
    });
    dom.practicalsGrid.appendChild(card);
  });
}

function getLabUiBridge() {
  return {
    hintEl: dom.simToolbarHint,
    mainTitleEl: dom.mainReadingTitle,
    mainValEl: dom.mainReadingVal,
    subReadingsEl: dom.subReadings,
    controlsEl: dom.simControls,
    redraw: () => renderActiveLab()
  };
}

function drawFallbackCanvas(p) {
  const ctx = dom.simCanvas.getContext("2d");
  const w = dom.simCanvas.width;
  const h = dom.simCanvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#0b1628";
  ctx.fillRect(0, 0, w, h);

  dom.simToolbarHint.textContent =
    lang === "si" ? "2D LAB MODULE සූදානම් වෙමින්..." : "2D LAB MODULE READY FOR SETUP";
  dom.mainReadingTitle.textContent = lang === "si" ? "තත්ත්වය" : "STATUS";
  dom.mainReadingVal.textContent = `labs/${p.id}.js`;
  dom.subReadings.innerHTML = "";
  dom.simControls.innerHTML = "";

  ctx.fillStyle = "#38bdf8";
  ctx.font = "600 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`#${String(p.num).padStart(2, "0")} · ${p.name[lang]}`, w / 2, h / 2 - 10);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText(
    lang === "si"
      ? `මෙම පරීක්ෂණයේ 2D simulation එක labs/${p.id}.js ගොනුවට ඇතුළත් කළ හැක.`
      : `Add the interactive 2D simulation for this practical in labs/${p.id}.js.`,
    w / 2,
    h / 2 + 18
  );
}

function renderActiveLab() {
  const p = getSelectedPractical();
  ensureLabLoaded(p.id, () => {
    const mod = getLabModule(p);
    if (mod && typeof mod.render === "function") {
      try {
        mod.render(dom.simCanvas.getContext("2d"), dom.simCanvas, lang, getLabUiBridge());
      } catch (err) {
        console.error(`Error in ${p.id}:`, err);
        drawFallbackCanvas(p);
      }
    } else {
      drawFallbackCanvas(p);
    }
  });
}

/* AUTO-GRAPH ENGINE */
const tableStore = {};

function renderAutoGraph(p) {
  if (!p.graphConfig) {
    dom.graphSection.style.display = "none";
    return;
  }
  dom.graphSection.style.display = "block";
  const cfg = p.graphConfig;
  dom.thX.textContent = cfg.xLabel;
  dom.thY.textContent = cfg.yLabel;

  if (!tableStore[p.id]) {
    tableStore[p.id] = Array.from({ length: cfg.rows || 6 }, () => ({ x: "", y: "" }));
  }
  const rows = tableStore[p.id];

  dom.graphTableBody.innerHTML = "";
  rows.forEach((row, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><input type="number" step="any" value="${row.x}" placeholder="0.0" data-axis="x" data-idx="${idx}" /></td>
      <td><input type="number" step="any" value="${row.y}" placeholder="0.0" data-axis="y" data-idx="${idx}" /></td>
    `;
    tr.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const i = Number(e.target.dataset.idx);
        const ax = e.target.dataset.axis;
        tableStore[p.id][i][ax] = e.target.value;
        drawGraphCanvas(p);
      });
    });
    dom.graphTableBody.appendChild(tr);
  });

  drawGraphCanvas(p);
}

function drawGraphCanvas(p) {
  const cfg = p.graphConfig;
  if (!cfg) return;
  const ctx = dom.graphCanvas.getContext("2d");
  const w = dom.graphCanvas.width;
  const h = dom.graphCanvas.height;
  const pad = { left: 54, right: 22, top: 22, bottom: 44 };

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#08101f";
  ctx.fillRect(0, 0, w, h);

  const pts = (tableStore[p.id] || [])
    .map((r) => ({ x: parseFloat(r.x), y: parseFloat(r.y) }))
    .filter((pt) => !Number.isNaN(pt.x) && !Number.isNaN(pt.y));

  const maxX = pts.length ? Math.max(...pts.map((pt) => pt.x), 1) * 1.15 : 10;
  const maxY = pts.length ? Math.max(...pts.map((pt) => pt.y), 1) * 1.15 : 10;
  const minX = pts.length ? Math.min(0, ...pts.map((pt) => pt.x)) : 0;
  const minY = pts.length ? Math.min(0, ...pts.map((pt) => pt.y)) : 0;

  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  // Grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const gx = pad.left + (plotW * i) / 5;
    const gy = pad.top + (plotH * i) / 5;
    ctx.beginPath();
    ctx.moveTo(gx, pad.top);
    ctx.lineTo(gx, h - pad.bottom);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pad.left, gy);
    ctx.lineTo(w - pad.right, gy);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, h - pad.bottom);
  ctx.lineTo(w - pad.right, h - pad.bottom);
  ctx.stroke();

  // Labels
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(cfg.xLabel, pad.left + plotW / 2, h - 10);

  ctx.save();
  ctx.translate(16, pad.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(cfg.yLabel, 0, 0);
  ctx.restore();

  if (pts.length === 0) {
    dom.graphStats.textContent =
      lang === "si"
        ? "ප්‍රස්තාරය ඇඳීමට වගුවේ X සහ Y අගයන් ඇතුළත් කරන්න."
        : "Enter X and Y values in the table to auto-plot.";
    return;
  }

  const toPxX = (val) => pad.left + ((val - minX) / (maxX - minX || 1)) * plotW;
  const toPxY = (val) => h - pad.bottom - ((val - minY) / (maxY - minY || 1)) * plotH;

  // Plot Points
  ctx.fillStyle = "#38bdf8";
  pts.forEach((pt) => {
    ctx.beginPath();
    ctx.arc(toPxX(pt.x), toPxY(pt.y), 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Best-fit line (Linear Regression) when >= 2 points
  if (pts.length >= 2) {
    const n = pts.length;
    const sumX = pts.reduce((s, pt) => s + pt.x, 0);
    const sumY = pts.reduce((s, pt) => s + pt.y, 0);
    const sumXY = pts.reduce((s, pt) => s + pt.x * pt.y, 0);
    const sumXX = pts.reduce((s, pt) => s + pt.x * pt.x, 0);
    const denom = n * sumXX - sumX * sumX;

    if (Math.abs(denom) > 1e-9) {
      const m = (n * sumXY - sumX * sumY) / denom;
      const c = (sumY - m * sumX) / n;

      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(toPxX(minX), toPxY(m * minX + c));
      ctx.lineTo(toPxX(maxX), toPxY(m * maxX + c));
      ctx.stroke();

      dom.graphStats.textContent =
        lang === "si"
          ? `අනුක්‍රමණය (Gradient m) = ${m.toFixed(4)} | අන්තඃඛණ්ඩය (Intercept c) = ${c.toFixed(4)}`
          : `Gradient (m) = ${m.toFixed(4)} | Y-Intercept (c) = ${c.toFixed(4)}`;
    }
  } else {
    dom.graphStats.textContent =
      lang === "si"
        ? "අනුක්‍රමණය ගණනය කිරීමට අවම වශයෙන් ලක්ෂ්‍ය 2ක් ඇතුළත් කරන්න."
        : "Enter at least 2 points to calculate gradient.";
  }
}

function renderDetail() {
  const t = getText();
  const p = getSelectedPractical();

  dom.backToListBtn.textContent = t.backToList;
  dom.detailBadge.textContent = `PRACTICAL #${String(p.num).padStart(2, "0")}`;
  dom.detailUnit.textContent = p.unit[lang];
  dom.detailTitle.textContent = p.name[lang];
  dom.detailAim.textContent = p.aim[lang];
  dom.apparatusHeading.textContent = t.apparatusHeading;
  dom.guardHeading.textContent = t.guardHeading;
  dom.procedureHeading.textContent = t.procedureHeading;
  dom.simControlsTitle.textContent = t.simControlsTitle;
  dom.graphHeading.textContent = t.graphHeading;
  dom.clearTableBtn.textContent = t.clearTableBtn;

  dom.apparatusList.innerHTML = p.apparatus[lang].map((i) => `<li>${i}</li>`).join("");
  dom.guardList.innerHTML = p.guards[lang].map((i) => `<li>${i}</li>`).join("");
  dom.procedureList.innerHTML = p.procedure[lang].map((i) => `<li>${i}</li>`).join("");

  renderActiveLab();
  renderAutoGraph(p);
}

function render() {
  const t = getText();
  document.documentElement.lang = lang;
  dom.creatorCreditPill.textContent = t.creatorBadge;
  dom.languageBtn.textContent = t.langBtn;
  dom.brandSubtitle.textContent = t.brandSub;
  dom.goPracticalsTopBtn.textContent = t.navPracticals;
  dom.heroEyebrow.textContent = t.heroEyebrow;
  dom.heroHeading.innerHTML = t.heroHeading;
  dom.heroDesc.textContent = t.heroDesc;
  dom.openPracticalsBtn.textContent = t.openPracticalsBtn;
  dom.card1Title.textContent = t.card1Title;
  dom.card1Desc.textContent = t.card1Desc;
  dom.card2Title.textContent = t.card2Title;
  dom.card2Desc.textContent = t.card2Desc;
  dom.card3Title.textContent = t.card3Title;
  dom.card3Desc.textContent = t.card3Desc;
  dom.backHomeBtn.textContent = t.backHome;
  dom.listHeading.textContent = t.listHeading;
  dom.listSubheading.textContent = t.listSubheading;
  dom.searchInput.placeholder = t.searchPlaceholder;
  dom.footerText.textContent = t.footerText;

  populateUnitFilter();
  if (currentView === "list") renderListGrid();
  if (currentView === "detail") renderDetail();
}

/* CANVAS DRAG HANDLER */
function handleCanvasPointer(clientX) {
  const p = getSelectedPractical();
  const mod = getLabModule(p);
  if (!mod || typeof mod.onDragX !== "function") return;
  const rect = dom.simCanvas.getBoundingClientRect();
  if (!rect.width) return;
  const x = (clientX - rect.left) * (dom.simCanvas.width / rect.width);
  mod.onDragX(x, lang, getLabUiBridge());
}

dom.simCanvas.addEventListener("pointerdown", (e) => {
  draggingCanvas = true;
  try {
    dom.simCanvas.setPointerCapture(e.pointerId);
  } catch (_) {}
  handleCanvasPointer(e.clientX);
});
dom.simCanvas.addEventListener("pointermove", (e) => {
  if (draggingCanvas) handleCanvasPointer(e.clientX);
});
dom.simCanvas.addEventListener("pointerup", () => {
  draggingCanvas = false;
});

dom.clearTableBtn.addEventListener("click", () => {
  const p = getSelectedPractical();
  if (p.graphConfig) {
    tableStore[p.id] = Array.from({ length: p.graphConfig.rows || 6 }, () => ({ x: "", y: "" }));
    renderAutoGraph(p);
  }
});

dom.homeLogoBtn.addEventListener("click", () => showView("home"));
dom.backHomeBtn.addEventListener("click", () => showView("home"));
dom.goPracticalsTopBtn.addEventListener("click", () => showView("list"));
dom.openPracticalsBtn.addEventListener("click", () => showView("list"));
dom.backToListBtn.addEventListener("click", () => showView("list"));
dom.searchInput.addEventListener("input", renderListGrid);
dom.unitFilter.addEventListener("change", renderListGrid);

dom.languageBtn.addEventListener("click", () => {
  lang = lang === "si" ? "en" : "si";
  render();
});

render();
