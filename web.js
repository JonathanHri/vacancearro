// web.js
// UI complète avec 4 pages : Accueil / Capteurs / Historique / Controller

(function () {

  const MAX_POINTS = 60;
  let xIndex = 0;
  let sensorChart = null;

  /* ===== CRÉATION D'UNE JAUGE ===== */
  function createGauge(gauges, { labelText, gaugeId, valId, stateId, gaugeClass, defaultValue }) {

    const wrap = document.createElement("div");
    wrap.className = "gaugeWrap";

    const label = document.createElement("div");
    label.className = "label";
    label.textContent = labelText;
    wrap.appendChild(label);

    const gauge = document.createElement("div");
    gauge.className = `gauge ${gaugeClass || ""}`.trim();
    gauge.id = gaugeId;

    const value = document.createElement("div");
    value.className = "value";
    value.id = valId;
    value.textContent = defaultValue;
    gauge.appendChild(value);

    wrap.appendChild(gauge);

    const state = document.createElement("div");
    state.className = "state";
    state.id = stateId;
    state.textContent = "En attente...";
    wrap.appendChild(state);

    gauges.appendChild(wrap);
  }

  /* ===== INITIALISATION DU GRAPHE ===== */
  function initSensorChart(canvas) {
    if (!canvas) return;

    sensorChart = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: [],
        datasets: [
          { label: "Humidité (%)", data: [], tension: 0.25, pointRadius: 0 },
          { label: "Température (°C)", data: [], tension: 0.25, pointRadius: 0 },
          { label: "Batterie (%)", data: [], tension: 0.25, pointRadius: 0 },
          { label: "Débit d'eau (L/min)", data: [], tension: 0.25, pointRadius: 0 },
          { label: "Cuve (%)", data: [], tension: 0.25, pointRadius: 0 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  /* ===== AJOUT DE DONNÉES DANS LE GRAPHE ===== */
  function uiChartPush(humidity, temperature, battery, flow, cuve) {
    if (!sensorChart) return;

    const h = Number(humidity);
    const t = Number(temperature);
    const b = Number(battery);
    const f = Number(flow);
    const p = Number(cuve);

    if (
      Number.isNaN(h) ||
      Number.isNaN(t) ||
      Number.isNaN(b) ||
      Number.isNaN(f) ||
      Number.isNaN(p)
    ) return;

    sensorChart.data.labels.push(String(xIndex++));
    sensorChart.data.datasets[0].data.push(h);
    sensorChart.data.datasets[1].data.push(t);
    sensorChart.data.datasets[2].data.push(b);
    sensorChart.data.datasets[3].data.push(f);
    sensorChart.data.datasets[4].data.push(p);

    if (sensorChart.data.labels.length > MAX_POINTS) {
      sensorChart.data.labels.shift();
      sensorChart.data.datasets.forEach(ds => ds.data.shift());
    }

    sensorChart.update("none");
  }

  /* ===== NAVIGATION ENTRE LES PAGES ===== */
  function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
      page.style.display = "none";
    });

    const target = document.getElementById(pageId);
    if (target) target.style.display = "block";

    document.querySelectorAll(".navBtn").forEach(btn => {
      btn.classList.remove("active");
    });

    const activeBtn = document.querySelector(`[data-page="${pageId}"]`);
    if (activeBtn) activeBtn.classList.add("active");
  }

  /* ===== UI PRINCIPALE ===== */
  function createUI() {

    const card = document.createElement("div");
    card.className = "card";
    document.body.appendChild(card);

    /* ===== MENU ===== */
    const controls = document.createElement("div");
    controls.className = "controls";
    card.appendChild(controls);

    const navTitle = document.createElement("div");
    navTitle.className = "navTitle";
    navTitle.textContent = "Menu";
    controls.appendChild(navTitle);

    const homeBtn = document.createElement("button");
    homeBtn.className = "btn navBtn active";
    homeBtn.textContent = "Accueil";
    homeBtn.dataset.page = "pageHome";
    controls.appendChild(homeBtn);

    const sensorsBtn = document.createElement("button");
    sensorsBtn.className = "btn navBtn";
    sensorsBtn.textContent = "Capteurs";
    sensorsBtn.dataset.page = "pageSensors";
    controls.appendChild(sensorsBtn);

    const historyBtn = document.createElement("button");
    historyBtn.className = "btn navBtn";
    historyBtn.textContent = "Historique";
    historyBtn.dataset.page = "pageHistory";
    controls.appendChild(historyBtn);

    const controllerBtn = document.createElement("button");
    controllerBtn.className = "btn navBtn";
    controllerBtn.textContent = "Controller";
    controllerBtn.dataset.page = "pageController";
    controls.appendChild(controllerBtn);

    /* ===== CONTENU ===== */
    const content = document.createElement("div");
    content.className = "content";
    card.appendChild(content);

    /* ===== PAGE ACCUEIL ===== */
    const pageHome = document.createElement("div");
    pageHome.className = "page";
    pageHome.id = "pageHome";
    content.appendChild(pageHome);

    const homeTitle = document.createElement("div");
    homeTitle.className = "title";
    homeTitle.textContent = "Accueil";
    pageHome.appendChild(homeTitle);

    const goSensors = document.createElement("button");
    goSensors.className = "btn";
    goSensors.textContent = "Voir les capteurs";
    pageHome.appendChild(goSensors);

    /* ===== PAGE CAPTEURS ===== */
    const pageSensors = document.createElement("div");
    pageSensors.className = "page";
    pageSensors.id = "pageSensors";
    pageSensors.style.display = "none";
    content.appendChild(pageSensors);

    const sensorsTitle = document.createElement("div");
    sensorsTitle.className = "title";
    sensorsTitle.textContent = "Capteurs";
    pageSensors.appendChild(sensorsTitle);

    const gauges = document.createElement("div");
    gauges.className = "gauges";
    pageSensors.appendChild(gauges);

    createGauge(gauges, {
      labelText: "Humidité du sol",
      gaugeId: "gaugeHum",
      valId: "valHum",
      stateId: "stateHum",
      defaultValue: "0%"
    });

    createGauge(gauges, {
      labelText: "Température",
      gaugeId: "gaugeTemp",
      valId: "valTemp",
      stateId: "stateTemp",
      gaugeClass: "temp",
      defaultValue: "0°C"
    });

    createGauge(gauges, {
      labelText: "Batterie",
      gaugeId: "gaugeBatt",
      valId: "valBatt",
      stateId: "stateBatt",
      gaugeClass: "batt",
      defaultValue: "0%"
    });

    createGauge(gauges, {
      labelText: "Débit d'eau",
      gaugeId: "gaugeFlow",
      valId: "valFlow",
      stateId: "stateFlow",
      gaugeClass: "flow",
      defaultValue: "0 L/min"
    });

    createGauge(gauges, {
      labelText: "Cuve",
      gaugeId: "gaugePourc",
      valId: "valPourc",
      stateId: "statPourc",
      gaugeClass: "pourc",
      defaultValue: "0%"
    });

    /* ===== PAGE CONTROLLER ===== */
    const pageController = document.createElement("div");
    pageController.className = "page";
    pageController.id = "pageController";
    pageController.style.display = "none";
    content.appendChild(pageController);

    const controllerTitle = document.createElement("div");
    controllerTitle.className = "title";
    controllerTitle.textContent = "Controller";
    pageController.appendChild(controllerTitle);

    const controllerBox = document.createElement("div");
    controllerBox.className = "sectionBox";
    pageController.appendChild(controllerBox);

    const pumpBtn = document.createElement("button");
    pumpBtn.className = "btn";
    pumpBtn.id = "pumpBtn";
    pumpBtn.textContent = "Pompe : OFF";
    controllerBox.appendChild(pumpBtn);

    const modeBtn = document.createElement("button");
    modeBtn.className = "btn";
    modeBtn.id = "modeBtn";
    modeBtn.textContent = "Mode : MANUEL";
    controllerBox.appendChild(modeBtn);

    /* ===== EVENTS CONTROLLER ===== */

    // Changement de mode AUTO / MANUEL
    modeBtn.addEventListener("click", async () => {
      try {
        const currentMode = modeBtn.textContent.includes("manuelle") ? "manuelle" : "automatique";
        const newMode = currentMode === "manuelle" ? "automatique" : "manuelle";

        // Mise à jour visuelle immédiate
        modeBtn.textContent = `Mode : ${newMode}`;

        // Envoi au serveur local, qui transmet à l'API du collègue
        await fetch("http://localhost:3000/api/controller/mode", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            mode: newMode
          })
        });

        console.log("Mode envoyé :", newMode);

      } catch (err) {
        console.error("Erreur changement mode :", err);
      }
    });

    // Changement pompe ON / OFF
    pumpBtn.addEventListener("click", async () => {
      try {
        const currentPump = pumpBtn.textContent.includes("ON");
        const newPump = !currentPump;

        // Mise à jour visuelle immédiate
        pumpBtn.textContent = `Pompe : ${newPump ? "ON" : "OFF"}`;

        // Envoi au serveur local, qui transmet à l'API du collègue
        await fetch("http://localhost:3000/api/controller/pump", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            mode:"manuelle",
            pump: newPump
          })
        });

        console.log("Pompe envoyée :", newPump);

      } catch (err) {
        console.error("Erreur changement pompe :", err);
      }
    });

    /* ===== PAGE HISTORIQUE ===== */
    const pageHistory = document.createElement("div");
    pageHistory.className = "page";
    pageHistory.id = "pageHistory";
    pageHistory.style.display = "none";
    content.appendChild(pageHistory);

    const historyTitle = document.createElement("div");
    historyTitle.className = "title";
    historyTitle.textContent = "Historique";
    pageHistory.appendChild(historyTitle);

    const chartBox = document.createElement("div");
    chartBox.style.height = "280px";
    pageHistory.appendChild(chartBox);

    const canvas = document.createElement("canvas");
    canvas.id = "sensorChart";
    chartBox.appendChild(canvas);

    initSensorChart(canvas);

    /* ===== EVENTS MENU ===== */
    homeBtn.addEventListener("click", () => showPage("pageHome"));
    sensorsBtn.addEventListener("click", () => showPage("pageSensors"));
    historyBtn.addEventListener("click", () => showPage("pageHistory"));
    controllerBtn.addEventListener("click", () => showPage("pageController"));
    goSensors.addEventListener("click", () => showPage("pageSensors"));
  }

  window.createUI = createUI;
  window.uiChartPush = uiChartPush;

})();