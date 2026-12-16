const SYNONYM_GROUPS: string[][] = [
  ['gemelos', 'pantorrillas', 'talones', 'soleo', 'calves'],
  ['press frances', 'rompecraneos', 'skull crusher'],
  ['jalon al pecho', 'polea al pecho', 'lat pulldown'],
  ['zancadas', 'estocadas', 'lunges'],
  ['dominadas', 'barra fija', 'pull-up', 'pullup'],
  ['plancha', 'plank', 'puente abdominal'],
  ['kettlebell', 'pesa rusa', 'pesas rusas'],
  ['banda', 'bandas', 'liga', 'ligas', 'goma', 'gomas', 'band'],
  ['fondos', 'dip', 'dips', 'paralelas'],
  ['comba', 'cuerda', 'soga', 'saltar la cuerda', 'jump rope'],
  ['estiramiento', 'movilidad', 'elongacion', 'stretch', 'stretching'],
  ['hip thrust', 'empuje de cadera', 'puente de gluteo', 'glute bridge'],
  ['peso muerto', 'deadlift', 'rdl'],
  ['sentadilla', 'squat'],
];

/**
 * Normaliza texto eliminando diacríticos y pasando a minúsculas para búsqueda bilingüe.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Verifica si un ejercicio coincide con una consulta considerando español, inglés y sinónimos ES/LATAM.
 */
export function matchesExerciseQuery(
  exercise: { name: string; name_es: string },
  query: string
): boolean {
  const q = normalizeSearchText(query);
  if (!q) return true;

  const haystack = `${normalizeSearchText(exercise.name_es)} ${normalizeSearchText(exercise.name)}`;
  if (haystack.includes(q)) return true;

  for (const group of SYNONYM_GROUPS) {
    const queryMatchesGroup = group.some((term) => term.includes(q) || q.includes(term));
    if (queryMatchesGroup && group.some((term) => haystack.includes(term))) {
      return true;
    }
  }
  return false;
}
