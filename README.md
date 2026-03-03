# Minecraft Data Reader (lector y logger de datos)
Este proyecto es un **lector y registrador configurable** que lee datos del jugador desde los archivos `.dat` de Minecraft Java (formato NBT) y:

- Permite **leer campos concretos** (posición, vida, inventario, etc.) definidos en la configuración.
- Puede **registrar periódicamente** esos campos en un CSV para analizarlos después (por ejemplo, en Excel).

No está ligado a OBS ni a un velocímetro concreto: es una base genérica para cualquier overlay, herramienta o análisis que quieras hacer con los datos del jugador.

---

## Cómo usar (resumen rápido)

- **1. Instalar Node.js** (si aún no lo tienes) desde la página oficial `https://nodejs.org`.
- **2. Abrir una terminal** (PowerShell o CMD) en la carpeta del proyecto:

  ```bash
  cd C:\...\minecraftDataObs
  ```

- **3. Instalar dependencias** (solo la primera vez):

  ```bash
  npm install
  ```

- **4. Configurar `setup.json`**  
  Define el mundo, el jugador y los campos que quieres leer/registrar.

- **5. Leer datos una sola vez** desde la configuración:

  ```bash
  npm run leer:setup
  ```

- **6. (Opcional) Iniciar el capturador periódico a CSV**:

  ```bash
  npm run start:capture
  ```

  Deja la ventana abierta mientras quieras seguir registrando datos.

---

## Requisitos

- **Node.js** (v16 o superior recomendado).
- Minecraft Java instalado (se leen los mundos desde `%APPDATA%\.minecraft\saves`).

---

## Instalación

1. Clonar el repositorio o copiar el proyecto.
2. En una terminal (PowerShell o CMD), ir a la carpeta del proyecto:

```bash
cd C:\...\minecraftDataObs
```

3. Instalar dependencias:

```bash
npm install
```

---

## Configuración (`setup.json`)

El archivo `setup.json` en la raíz del proyecto controla:

- Qué mundo y qué jugador se van a leer.
- Cada cuánto tiempo se registrarán los datos.
- Qué campos concretos se quieren leer y/o registrar.

Ejemplo:

```json
{
  "savename": "Mundo nuevo",
  "username": "946c60ea-d7d2-4b20-831a-3799ad2b234b",
  "saverute": 0,
  "direction": "north",
  "intervalLog": 1000,
  "fieldsToRead": [
    "Pos",
    "Rotation",
    "Dimension",
    "Health",
    "FoodLevel",
    "Inventory[0].id"
  ],
  "fieldsToLog": [
    "Pos[0]",
    "Pos[1]",
    "Pos[2]",
    "Health",
    "FoodLevel"
  ]
}
```

- **`savename`**: nombre de la carpeta del mundo dentro de `%APPDATA%\.minecraft\saves` (tiene que coincidir exactamente).
- **`username`**: UUID del jugador, sin `.dat`.  
  - Por ejemplo, si en `playerdata` hay un archivo `946c60ea-d7d2-4b20-831a-3799ad2b234b.dat`, el `username` debe ser `946c60ea-d7d2-4b20-831a-3799ad2b234b`.
- **`saverute`**: por ahora solo se admite `0`, que significa mundo Java en `%APPDATA%\.minecraft\saves`.
- **`direction`**: campo libre, no usado actualmente (puedes ignorarlo o usarlo para tus propias herramientas).
- **`intervalLog`**: intervalo en **milisegundos** entre logs.  
  - Ejemplo: `60000` = 60 segundos; `1000` = 1 segundo.
- **`fieldsToRead`**: array de rutas de campos que se leerán al ejecutar `leer:setup`.
- **`fieldsToLog`**: array de rutas de campos que se registrarán periódicamente al ejecutar `start:capture`.  
  - Si no se define `fieldsToLog`, se usarán `fieldsToRead`.  
  - Si tampoco hay `fieldsToRead`, se usará un conjunto por defecto.

### Formato de rutas de campos

Puedes acceder a prácticamente cualquier dato del jugador usando rutas tipo:

- Campos simples de nivel superior:  
  - `"Pos"`, `"Rotation"`, `"Dimension"`, `"Health"`, `"FoodLevel"`, `"Inventory"`
- Índices de arrays:  
  - `"Pos[0]"` (x), `"Pos[1]"` (y), `"Pos[2]"` (z)
  - `"Rotation[0]"`, `"Rotation[1]"`
- Campos anidados dentro de arrays/objetos:  
  - `"Inventory[0].id"`  
  - `"Inventory[0].tag.display.Name"`

Internamente, el proyecto convierte el NBT a un objeto JavaScript plano, y luego recorre estas rutas para sacar los valores.

---

## Comandos disponibles (`npm run ...`)

Todos estos comandos se ejecutan desde la carpeta del proyecto.

### 1. Leer datos del jugador desde un `.dat` concreto (sin `setup.json`)

```bash
npm run leer:userdat -- "RUTA_COMPLETA_AL_DAT"
```

Ejemplo:

```bash
npm run leer:userdat -- "%appdata%\.minecraft\saves\Mundo nuevo\playerdata\946c60ea-d7d2-4b20-831a-3799ad2b234b.dat"
```

Muestra por consola información básica del jugador (posición, vida, comida, inventario completo). Es útil para inspeccionar rápidamente un `.dat` concreto.

### 2. Leer datos usando `setup.json` (lector configurable)

```bash
npm run leer:setup
```

- Usa `savename` y `username` de `setup.json` para construir la ruta del `.dat`.
- Lee el archivo y devuelve únicamente los campos definidos en `fieldsToRead`.
- Si no defines `fieldsToRead`, se usan por defecto:  
  `"Pos"`, `"Rotation"`, `"Dimension"`, `"Health"`, `"FoodLevel"`, `"Inventory"`.

Puedes obtener la salida en JSON con:

```bash
npm run leer:setup -- --json
```

Esto es muy útil si quieres que otro programa lea la salida (por ejemplo, una herramienta que consuma JSON).

### 3. Iniciar el capturador continuo a CSV (logger configurable)

```bash
npm run start:capture
```

Hace lo siguiente:

- Lee `setup.json`.
- Construye la ruta al archivo `.dat` del jugador.
- Crea (si no existe) la carpeta `userlog/` en la raíz del proyecto.
- Crea o reutiliza el archivo:

```text
userlog/<savename>_<username>.csv
```

- Si el archivo está vacío, escribe una cabecera con el formato:

```text
timestamp;field1;field2;...
```

- Cada `intervalLog` milisegundos:
  - Vuelve a leer el `.dat`.
  - Extrae los campos definidos en `fieldsToLog` (o `fieldsToRead` / valores por defecto).
  - Añade una línea al CSV con el formato:

```text
AAAA-MM-DD HH:mm:ss;VALOR_FIELD_1;VALOR_FIELD_2;...
```

Mantiene el proceso en ejecución hasta que lo detengas con `Ctrl + C`.

---

## Estructura de carpetas relevante

- **`setup.json`**: configuración principal (mundo, jugador, intervalo de log, campos a leer y registrar).
- **`datReader/`**:
  - `readUserDat.js`: funciones para leer y parsear los archivos `.dat` de Minecraft y convertirlos a objeto JS.
- **`config.js`**:
  - Lógica para leer `setup.json` y construir rutas (`datPath`, `userlog`, etc.).
- **`fieldAccess.js`**:
  - Función utilitaria para resolver rutas como `"Inventory[0].id"` sobre el objeto de datos.
- **`readFromSetup.js`**:
  - Lector configurable: usa `setup.json` y `fieldsToRead` para mostrar datos una sola vez (por consola o JSON).
- **`startCapture.js`**:
  - Capturador periódico: usa `setup.json` y `fieldsToLog` para ir escribiendo un CSV en `userlog/`.
- **`userlog/`**:
  - Archivos CSV generados con los registros de datos del jugador (uno por mundo/jugador).
