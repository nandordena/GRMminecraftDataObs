import json
import os
import time
from pathlib import Path
from typing import Any, Dict, List


def load_config(config_path: Path) -> Dict[str, Any]:
    with config_path.open("r", encoding="utf-8") as f:
        return json.load(f)


def _resolve_path(data: Any, path: str) -> Any:
    """Resuelve una ruta tipo 'a.b.0.c' dentro de un JSON ya cargado."""
    keys: List[str] = [k for k in path.split(".") if k]
    current: Any = data
    for key in keys:
        if isinstance(current, dict) and key in current:
            current = current[key]
        elif isinstance(current, list):
            # Permitir índices de lista: ejemplo "players.0.name"
            try:
                index = int(key)
            except ValueError:
                raise KeyError(f"Clave '{key}' no encontrada en lista dentro de la ruta '{path}'")
            try:
                current = current[index]
            except IndexError:
                raise KeyError(f"Índice '{key}' fuera de rango en la ruta '{path}'")
        else:
            raise KeyError(f"Clave '{key}' no encontrada en la ruta '{path}'")
    return current


def read_json_value(json_path: Path, key_path: Any) -> Any:
    with json_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    # Si no se da ruta (None, cadena vacía o "null"), devolver todo el JSON
    if key_path is None:
        return data

    if isinstance(key_path, str) and key_path.strip().lower() in ("", "null"):
        return data

    if not isinstance(key_path, str):
        raise TypeError(f"'data_path' debe ser cadena, null o vacío, no {type(key_path)!r}")

    # Soporte para ".length" → longitud del elemento al que apunta la ruta base
    if key_path.endswith(".length"):
        base_path = key_path[: -len(".length")]
        # Si la ruta es sólo ".length", aplicamos sobre la raíz
        target = data if base_path.strip() == "" else _resolve_path(data, base_path)
        if isinstance(target, (list, dict)):
            return len(target)
        raise TypeError(f"La ruta '{base_path}' no apunta a una lista ni a un objeto, no se puede calcular .length")

    return _resolve_path(data, key_path)


def write_result(result_path: Path, value: Any) -> None:
    result_path.parent.mkdir(parents=True, exist_ok=True)
    with result_path.open("w", encoding="utf-8") as f:
        # Si el valor es un objeto o lista, escribirlo como JSON formateado
        if isinstance(value, (dict, list)):
            json.dump(value, f, ensure_ascii=False, indent=2)
        else:
            f.write(str(value))


def main() -> None:
    config_file = Path("config.json")
    if not config_file.exists():
        raise FileNotFoundError(
            "No se encontró 'config.json'. Crea el archivo siguiendo las instrucciones del README."
        )

    config = load_config(config_file)

    # Expandir variables de entorno (%APPDATA%, etc.) y ~ en la ruta
    raw_json_path = os.path.expandvars(str(config["minecraft_json_path"]))
    json_path = Path(raw_json_path).expanduser()
    key_path = config["data_path"]
    result_path = Path(config.get("result_path", "result.txt"))
    interval_seconds = float(config.get("interval_seconds", 5))

    print("Iniciando lector de datos de Minecraft...")
    print(f"JSON: {json_path}")
    print(f"Ruta de dato: {key_path}")
    print(f"Fichero resultado: {result_path}")
    print(f"Intervalo: {interval_seconds} segundos")

    while True:
        try:
            value = read_json_value(json_path, key_path)
            write_result(result_path, value)
            print(f"Valor leído y escrito en '{result_path}': {value}")
        except Exception as e:
            print(f"Error al leer/escribir dato: {e}")
        time.sleep(interval_seconds)


if __name__ == "__main__":
    main()

