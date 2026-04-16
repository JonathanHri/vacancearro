window.createUI();

const API_URL = "/api/sensors";

function setSensorValue({ gaugeId, valueId, stateId, rawValue, suffix = "", transform = (value) => value }) {
  if (rawValue === undefined || rawValue === null) {
    return null;
  }

  const numericValue = Number(rawValue);
  if (Number.isNaN(numericValue)) {
    return null;
  }

  const gauge = document.getElementById(gaugeId);
  const value = document.getElementById(valueId);
  const state = document.getElementById(stateId);

  if (!gauge || !value || !state) {
    return numericValue;
  }

  gauge.style.setProperty("--v", transform(numericValue));
  value.textContent = `${numericValue}${suffix}`;
  state.textContent = "Recu";

  return numericValue;
}

function setErrorState(message) {
  ["stateHum", "stateTemp", "stateBatt", "stateFlow", "stateCuv"].forEach((id) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = message;
    }
  });
}

async function updateUI() {
  try {
    const res = await fetch(API_URL, {
      cache: "no-store"
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    console.log("Donnees recues :", data);

    const humidity = setSensorValue({
      gaugeId: "gaugeHum",
      valueId: "valHum",
      stateId: "stateHum",
      rawValue: data.humidity,
      suffix: "%"
    });

    const temperature = setSensorValue({
      gaugeId: "gaugeTemp",
      valueId: "valTemp",
      stateId: "stateTemp",
      rawValue: data.temperature,
      suffix: "°C",
      transform: (value) => Math.max(0, Math.min(100, (value / 50) * 100))
    });

    const battery = setSensorValue({
      gaugeId: "gaugeBatt",
      valueId: "valBatt",
      stateId: "stateBatt",
      rawValue: data.battery,
      suffix: "%"
    });

    const flow = setSensorValue({
      gaugeId: "gaugeFlow",
      valueId: "valFlow",
      stateId: "stateFlow",
      rawValue: data.flow,
      suffix: " L/min"
    });

    const cuve = setSensorValue({
      gaugeId: "gaugeCuv",
      valueId: "valCuv",
      stateId: "stateCuv",
      rawValue: data.cuve,
      suffix: "%"
    });

    if (
      typeof window.uiChartPush === "function" &&
      [humidity, temperature, battery, flow, cuve].every((value) => value !== null)
    ) {
      window.uiChartPush(humidity, temperature, battery, flow, cuve);
    }
  } catch (err) {
    console.error("Erreur recuperation donnees :", err);
    setErrorState("Erreur API");
  }
}

updateUI();
setInterval(updateUI, 2000);
