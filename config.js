import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function cargarConfig() {
  const setupPath = path.join(__dirname, "setup.json");

  if (!fs.existsSync(setupPath)) {
    throw new Error(`No se encontró el archivo setup.json en: ${setupPath}`);
  }

  const raw = fs.readFileSync(setupPath, "utf8");

  try {
    const cfg = JSON.parse(raw);
    return cfg;
  } catch (err) {
    throw new Error(
      `No se pudo parsear setup.json como JSON. Asegúrate de que tenga comillas en claves y valores. Detalle: ${err.message}`
    );
  }
}

export function construirRutasDesdeConfig(cfg) {
  const savename = cfg.savename;
  const username = cfg.username;
  const saverute = cfg.saverute ?? 0;

  if (!savename || !username) {
    throw new Error(
      "setup.json debe tener al menos 'savename' (nombre del mundo) y 'username' (UUID del jugador)."
    );
  }

  if (saverute !== 0) {
    throw new Error(
      `Valor de 'saverute' no soportado todavía (${saverute}). Usa 0 para Java en %APPDATA%\\.minecraft\\saves.`
    );
  }

  const appdata = process.env.APPDATA;
  if (!appdata) {
    throw new Error(
      "La variable de entorno APPDATA no está definida. No se puede construir la ruta al mundo."
    );
  }

  const worldDir = path.join(appdata, ".minecraft", "saves", savename);
  const playerdataDir = path.join(worldDir, "playerdata");
  const datPath = path.join(playerdataDir, `${username}.dat`);

  const userlogDir = path.join(__dirname, "userlog");
  const logPath = path.join(userlogDir, `${savename}_${username}.csv`);

  return {
    worldDir,
    playerdataDir,
    datPath,
    userlogDir,
    logPath,
  };
}

