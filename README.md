## Proyecto: Lector de datos JSON de Minecraft

Este proyecto lee un dato concreto desde un archivo JSON de Minecraft y lo escribe en un fichero `result.txt` para que otros programas puedan leerlo.  
La lectura se repite automáticamente cada cierto intervalo de tiempo configurado.

### 1. Requisitos

- **Python 3.9 o superior** instalado.  
  Puedes descargar Python 3.9 o una versión superior desde [python.org](https://www.python.org/downloads/).
- Ruta al **archivo JSON de Minecraft** que quieras leer.


### 2. Archivos del proyecto

- **`main.py`**: script principal que hace la lectura periódica.
- **`config.json`**: archivo de configuración donde se indica:
  - **`minecraft_json_path`**: ruta completa al archivo JSON de Minecraft.
  - **`data_path`**: ruta del dato dentro del JSON.
  - **`result_path`**: ruta del archivo de salida (por defecto `result.txt`).
  - **`interval_seconds`**: intervalo en segundos entre lecturas.
- **`result.txt`**: archivo generado automáticamente con el valor leído.

### 3. Configuración (`config.json`)

Ejemplo de `config.json`:

```json
{
  "minecraft_json_path": "C:/ruta/al/archivo/minecraft.json",
  "data_path": "players.0.name",
  "result_path": "result.txt",
  "interval_seconds": 5
}
```

- **`minecraft_json_path`**: cámbialo por la ruta real de tu JSON de Minecraft.  
  - En Windows puedes usar `C:/...` o `C:\\...`.
  - También puedes usar variables de entorno como `%appdata%`, por ejemplo:  
    - `%appdata%\\.minecraft\\saves\\MiMundo\\archivo.json`
- **`data_path`**:
  - Usa puntos (`.`) para bajar por las claves del JSON.  
    - Ejemplo: `level.players` o `stats.deaths.total`.
  - Para listas/arrays puedes usar índices numéricos:  
    - Ejemplo: `players.0.name` (primer jugador, campo `name`).
  - Si pones `null` en `data_path` en el `config.json` (valor JSON `null` o cadena `"null"`), o lo dejas vacío, se escribirá **todo el JSON completo** en `result.txt`.
- **`result_path`**:
  - Archivo donde se escribirá el valor leído.  
  - Puede ser sólo nombre (`result.txt`) o ruta completa (`C:/temp/result.txt`).
- **`interval_seconds`**:
  - Cada cuántos segundos se vuelve a leer el JSON y actualizar `result.txt`.

### 4. Cómo ejecutar

1. Edita `config.json` y ajusta los valores a tu entorno.

A. (Opción A – más fácil en Windows) Haz doble clic en `star.bat`:
   - El `.bat` abre una ventana de consola en la carpeta del proyecto.
   - Ejecuta `python main.py` automáticamente.
   - Deja la ventana abierta para que puedas ver los mensajes y parar el programa cuando quieras.
   
B. (Opción B) Abre una terminal en la carpeta del proyecto (`minecraftDataObs`) y ejecuta:

```bash
python main.py
```

Verás mensajes en la consola cada vez que se lea el valor y se escriba en `result.txt`.

### 5. Formato del JSON y ejemplos de `data_path`

Supón un JSON como este:

```json
{
  "world": {
    "time": 123456,
    "difficulty": "hard"
  },
  "players": [
    {
      "name": "Steve",
      "health": 20
    },
    {
      "name": "Alex",
      "health": 18
    }
  ]
}
```

Ejemplos de rutas válidas en `data_path`:

- **`world.time`** → escribe `123456`
- **`world.difficulty`** → escribe `hard`
- **`players.0.name`** → escribe `Steve`
- **`players.1.health`** → escribe `18`
- **`players.length`** → escribe `2` (número de jugadores en la lista)
- **`world.length`** → escribe el número de claves dentro de `world` (por ejemplo `2` para `time` y `difficulty`)

### 6. Uso por terceros programas

- Cualquier programa externo puede leer el archivo `result.txt` para obtener el último valor capturado del JSON de Minecraft.
- Mientras `main.py` esté ejecutándose, el archivo se actualizará cada `interval_seconds` segundos con el valor más reciente.

### 7. Errores comunes

- **`FileNotFoundError: No se encontró 'config.json'`**  
  - Asegúrate de que el archivo `config.json` existe en la misma carpeta que `main.py`.

- **Errores de ruta en `minecraft_json_path`**  
  - Comprueba que la ruta al JSON es correcta y que el archivo existe.

- **`KeyError` en `data_path`**  
  - Revisa que la ruta interna al dato (`data_path`) corresponde exactamente a la estructura del JSON.
