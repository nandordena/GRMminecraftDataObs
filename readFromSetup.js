import { fileURLToPath } from "url";
import path from "path";
import { leerDatUsuario } from "./datReader/readUserDat.js";
import { cargarConfig, construirRutasDesdeConfig } from "./config.js";
import { getValueByPath } from "./fieldAccess.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const cfg = cargarConfig();
  const rutas = construirRutasDesdeConfig(cfg);

  const outputAsJson = process.argv.includes("--json");

  const datos = await leerDatUsuario(rutas.datPath);

  let resultado;
  let fieldsDescription;

  if (
    cfg.fieldsToRead === null ||
    (Array.isArray(cfg.fieldsToRead) && cfg.fieldsToRead.length === 0)
  ) {
    resultado = datos;
    fieldsDescription = "TODOS LOS CAMPOS (fieldsToRead es null o vacío)";
  } else {
    const fields =
      Array.isArray(cfg.fieldsToRead) && cfg.fieldsToRead.length > 0
        ? cfg.fieldsToRead
        : ["Pos", "Rotation", "Dimension", "Health", "FoodLevel", "Inventory"];

    fieldsDescription = fields.join(", ");

    resultado = {};
    for (const fieldPath of fields) {
      resultado[fieldPath] = getValueByPath(datos, fieldPath);
    }
  }

  console.log("=== Lector de datos de Minecraft desde setup.json ===");
  console.log("Mundo (savename):", cfg.savename);
  console.log("UUID jugador (username):", cfg.username);
  console.log("Archivo .dat:", rutas.datPath);
  console.log("Campos solicitados:", fieldsDescription);
  console.log("==============================================\n");

  if (outputAsJson) {
    console.log(JSON.stringify(resultado, null, 2));
  } else {
    for (const [key, value] of Object.entries(resultado)) {
      console.log(`- ${key}:`, value);
    }
  }
}

main().catch((err) => {
  console.error("Error leyendo datos desde setup.json:");
  console.error(err.message);
  process.exit(1);
});

