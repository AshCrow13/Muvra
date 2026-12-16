/**
 * Utilidades puras para agrupar y etiquetar superseries (A1/A2, B1/B2...) sin duplicar lógica entre rutina y sesión.
 */

export function normalizeSupersetGroups<T extends { superset_group: string | null }>(
  items: T[]
): T[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.superset_group) {
      counts.set(item.superset_group, (counts.get(item.superset_group) ?? 0) + 1);
    }
  }

  const letterMap = new Map<string, string>();
  let nextCode = 65; // 'A'

  return items.map((item) => {
    const raw = item.superset_group;
    if (!raw || (counts.get(raw) ?? 0) < 2) {
      return { ...item, superset_group: null };
    }
    let normalized = letterMap.get(raw);
    if (!normalized) {
      normalized = String.fromCharCode(nextCode++);
      letterMap.set(raw, normalized);
    }
    return { ...item, superset_group: normalized };
  });
}

/**
 * Asigna etiquetas visuales tipo "A1", "A2", "B1", "B2" a ítems que compartan un superset_group con >= 2 ejercicios.
 */
export function assignSupersetLabels(
  items: { superset_group: string | null }[]
): (string | null)[] {
  const normalized = normalizeSupersetGroups(items);
  const counters = new Map<string, number>();

  return normalized.map((item) => {
    const grp = item.superset_group;
    if (!grp) return null;
    const nextIdx = (counters.get(grp) ?? 0) + 1;
    counters.set(grp, nextIdx);
    return `${grp}${nextIdx}`;
  });
}

/**
 * Vincula o desvincula el ejercicio en `index` con el ejercicio siguiente (`index + 1`) formando o disolviendo una superserie.
 */
export function toggleSupersetWithNext<T extends { superset_group: string | null }>(
  items: T[],
  index: number
): T[] {
  if (index < 0 || index >= items.length - 1) return items;

  const curr = items[index];
  const next = items[index + 1];
  const copy = items.map((it) => ({ ...it }));

  if (curr.superset_group && curr.superset_group === next.superset_group) {
    // Desvincular el ejercicio siguiente (y si curr queda solo, normalizeSupersetGroups lo limpiará)
    copy[index + 1].superset_group = null;
    return normalizeSupersetGroups(copy);
  }

  // Vincular curr y next con la letra existente de curr, o una nueva letra temporal única
  const used = new Set(
    copy.map((it) => it.superset_group).filter((g): g is string => Boolean(g))
  );
  let targetGroup = curr.superset_group;
  if (!targetGroup) {
    let code = 65;
    while (used.has(String.fromCharCode(code))) {
      code++;
    }
    targetGroup = String.fromCharCode(code);
  }

  copy[index].superset_group = targetGroup;
  copy[index + 1].superset_group = targetGroup;
  return normalizeSupersetGroups(copy);
}
