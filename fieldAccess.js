export function getValueByPath(obj, pathStr) {
  if (!pathStr) return undefined;
  const parts = pathStr.split(".").filter(Boolean);
  let current = obj;

  for (const rawPart of parts) {
    if (current == null) return undefined;

    const arrayMatch = rawPart.match(/^(.+)\[(\d+)\]$/);
    if (arrayMatch) {
      const [, key, indexStr] = arrayMatch;
      const index = Number(indexStr);
      current = current[key];
      if (!Array.isArray(current) || index < 0 || index >= current.length) {
        return undefined;
      }
      current = current[index];
      continue;
    }

    const numericIndex = Number(rawPart);
    const idx = Number.isNaN(numericIndex) ? rawPart : numericIndex;
    current = current[idx];
  }

  return current;
}

