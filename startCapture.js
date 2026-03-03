import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { leerDatUsuario } from "./datReader/readUserDat.js";
import { cargarConfig, construirRutasDesdeConfig } from "./config.js";
import { getValueByPath } from "./fieldAccess.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatearFechaHora(fecha) {
  const pad = (n) => String(n).padStart(2, "0");

  const year = fecha.getFullYear();
  const month = pad(fecha.getMonth() + 1);
  const day = pad(fecha.getDate());
  const hours = pad(fecha.getHours());
  const minutes = pad(fecha.getMinutes());
  const seconds = pad(fecha.getSeconds());

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

async function iniciarCapturador(cfg, rutas) {
  if (!fs.existsSync(rutas.playerdataDir)) {
    console.error(
      "La carpeta playerdata no existe. Verifica que el mundo y la ruta sean correctos."
    );
  }

  if (!fs.existsSync(rutas.userlogDir)) {
    fs.mkdirSync(rutas.userlogDir, { recursive: true });
  }

  const dataJsonPath = path.join(rutas.userlogDir, "data.json");

  const fields =
    Array.isArray(cfg.fieldsToLog) && cfg.fieldsToLog.length > 0
      ? cfg.fieldsToLog
      : Array.isArray(cfg.fieldsToRead) && cfg.fieldsToRead.length > 0
      ? cfg.fieldsToRead
      : ["Pos", "Rotation", "Dimension", "Health", "FoodLevel"];

  const intervaloMs = Number(cfg.intervalLog ?? 60000);
  const intervaloValido =
    Number.isFinite(intervaloMs) && intervaloMs > 0 ? intervaloMs : 60000;

  console.log("=== Capturador de datos de Minecraft iniciado ===");
  console.log("Mundo (savename):", cfg.savename);
  console.log("UUID jugador (username):", cfg.username);
  console.log("Intervalo de log (ms):", intervaloValido);
  console.log("Campos a registrar:", fields.join(", "));
  console.log("=======================================\n");

  async function tick() {
    try {
      const datos = await leerDatUsuario(rutas.datPath);
      const values = fields.map((fieldPath) =>
        JSON.stringify(getValueByPath(datos, fieldPath))
      );

      let snapshot;
      if (
        cfg.fieldsToLog === null ||
        cfg.fieldsToRead === null ||
        (Array.isArray(cfg.fieldsToLog) && cfg.fieldsToLog.length === 0) ||
        (Array.isArray(cfg.fieldsToRead) && cfg.fieldsToRead.length === 0)
      ) {
        snapshot = datos;
      } else {
        snapshot = {};
        for (let i = 0; i < fields.length; i++) {
          const fieldPath = fields[i];
          snapshot[fieldPath] = getValueByPath(datos, fieldPath);
        }
      }

      const timestamp = formatearFechaHora(new Date());
      const linea = `${timestamp};${values.join(";")}\n`;
      fs.appendFileSync(rutas.logPath, linea, "utf8");

      fs.writeFileSync(
        dataJsonPath,
        JSON.stringify({ timestamp, data: snapshot }, null, 2),
        "utf8"
      );

      console.log(
        `[${new Date().toLocaleTimeString(
          "es-ES"
        )}] Log -> ${timestamp}; ${fields
          .map((f, i) => `${f}=${values[i]}`)
          .join(" | ")}`
      );
    } catch (err) {
      console.error("Error al registrar posición del jugador:");
      console.error(err.message);
    }
  }

  // Primer log inmediato
  await tick();

  // Logs periódicos
  setInterval(tick, intervaloValido);
}

async function main() {
  const cfg = cargarConfig();
  const rutas = construirRutasDesdeConfig(cfg);

  await iniciarCapturador(cfg, rutas);

  console.log(
    "Capturador de datos activo. Pulsa Ctrl+C para detener."
  );
}

main().catch((err) => {
  console.error("Error al iniciar el sistema:");
  console.error(err.message);
  process.exit(1);
});

