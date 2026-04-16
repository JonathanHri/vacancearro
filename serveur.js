// serveur.js
// Ce serveur sert de relais entre le frontend et l'API distante du collègue

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

// Autorise le frontend à communiquer avec ce serveur
app.use(cors());

// Permet de lire le JSON envoyé dans les requêtes POST
app.use(express.json());

// Sert les fichiers frontend (HTML, CSS, JS)
app.use(express.static(__dirname));

/*
  API distante du collègue
  /data        -> récupération des valeurs capteurs
  /data/sensor -> envoi des commandes du controller
*/
const COLLEAGUE_DATA_URL = "http://46.101.76.48:3000/data";
const COLLEAGUE_SENSOR_URL = "http://46.101.76.48:3000/data/sensor";
const lastKnownSensorData = {
  humidity: 0,
  temperature: 0,
  battery: 0,
  flow: 0,
  cuve: 0,
};

function readNumericValue(...candidates) {
  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) {
      continue;
    }

    const numericValue = Number(candidate);
    if (!Number.isNaN(numericValue)) {
      return numericValue;
    }
  }

  return null;
}

async function fetchRemoteSensorData() {
  const response = await axios.get(COLLEAGUE_DATA_URL, {
    timeout: 5000,
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  });

  const raw = response.data?.last ?? response.data ?? {};
  const nextValues = {
    humidity: readNumericValue(raw.humidity, raw.humidite),
    temperature: readNumericValue(raw.temperature),
    battery: readNumericValue(raw.battery, raw.batterie),
    flow: readNumericValue(raw.flow),
    cuve: readNumericValue(raw.pourcentage),
  };

  Object.entries(nextValues).forEach(([key, value]) => {
    if (value !== null) {
      lastKnownSensorData[key] = value;
    }
  });

  return { ...lastKnownSensorData };
}

async function warmUpRemoteApi() {
  try {
    await axios.get(COLLEAGUE_DATA_URL, { timeout: 5000 });
    console.log("API distante prechargee.");
  } catch (error) {
    console.warn("Prechargement API distante impossible :", error.message);
  }
}

/*
  Route utilisée par main.js pour récupérer les données du collègue
*/
app.get("/api/sensors", async (req, res) => {
  try {
    const sensorData = await fetchRemoteSensorData();

    res.set({
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
      "Surrogate-Control": "no-store",
    });
    res.json(sensorData);

  } catch (error) {
    console.error("Erreur récupération API collègue :", error.message);

    res.status(500).json({
      error: "Impossible de récupérer les données de l'API distante"
    });
  }
});

/*
  Route utilisée par web.js pour envoyer le mode AUTO/MANUEL
*/
app.post("/api/controller/mode", async (req, res) => {
  try {
    const { mode,value } = req.body;

    const response = await axios.post(COLLEAGUE_SENSOR_URL, {
      value:value,
      mode: mode
    });

    res.json({
      success: true,
      sent: { mode,value},
      distantResponse: response.data
    });

  } catch (error) {
    console.error("Erreur envoi mode :", error.message);

    res.status(500).json({
      success: false,
      error: "Impossible d'envoyer le mode à l'API distante"
    });
  }
});

/*
  Route utilisée par web.js pour envoyer l'état ON/OFF de la pompe
*/
app.post("/api/controller/pump", async (req, res) => {
  try {
    const { value } = req.body;
        const normalizedPump = value === true || value === 1 || value === "1" ? 1 : 0;


    const response = await axios.post(COLLEAGUE_SENSOR_URL, {
      value: normalizedPump
    });

    res.json({
      success: true,
      sent: { value: normalizedPump },
      distantResponse: response.data
    });

  } catch (error) {
    console.error("Erreur envoi pompe :", error.message);

    res.status(500).json({
      success: false,
      error: "Impossible d'envoyer la pompe à l'API distante"
    });
  }
});

/*
  Route principale : ouvre le site
*/
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "interface_web.html"));
});

/*
  Lancement du serveur
*/
app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
  warmUpRemoteApi();
});
