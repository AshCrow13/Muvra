#!/usr/bin/env node
/**
 * Script de curación, validación, exportación de auditoría y generación de assets
 * para Proyecto 7 (clean-room, sin dependencias de repositorios externos).
 *
 * Modos:
 *   --build-catalog      Ensambla src/data/exercises.seed.json desde src/data/catalog/*.json
 *   --validate           Valida muscles.seed.json, exercises.seed.json y SVGs base
 *   --export-audit-csv   Exporta docs/auditoria_catalogo.csv con BOM UTF-8
 *   --build-images       Rasteriza SVGs a WebP con sharp (si está instalado) y genera src/data/exerciseImages.ts
 *   (sin flags)          Ejecuta --build-catalog, --validate, --export-audit-csv y genera exerciseImages.ts seguro
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const PATHS = {
  muscles: path.join(ROOT, 'src', 'data', 'muscles.seed.json'),
  catalogDir: path.join(ROOT, 'src', 'data', 'catalog'),
  exercises: path.join(ROOT, 'src', 'data', 'exercises.seed.json'),
  exerciseImagesTs: path.join(ROOT, 'src', 'data', 'exerciseImages.ts'),
  auditCsv: path.join(ROOT, 'docs', 'auditoria_catalogo.csv'),
  silhouettesDir: path.join(ROOT, 'art', 'silhouettes'),
  assetsDir: path.join(ROOT, 'assets', 'exercises'),
};

const REQUIRED_MUSCLES = [
  'abdominals',
  'abductors',
  'adductors',
  'biceps',
  'calves',
  'chest',
  'forearms',
  'glutes',
  'hamstrings',
  'lats',
  'lower back',
  'middle back',
  'neck',
  'quadriceps',
  'shoulders',
  'traps',
  'triceps',
];

const ENUMS = {
  force: new Set(['push', 'pull', 'static']),
  level: new Set(['beginner', 'intermediate', 'expert']),
  mechanic: new Set(['compound', 'isolation']),
  equipment: new Set([
    'barbell',
    'dumbbell',
    'body only',
    'cable',
    'machine',
    'kettlebells',
    'bands',
    'e-z curl bar',
    'exercise ball',
    'medicine ball',
    'foam roll',
    'other',
  ]),
  category: new Set([
    'strength',
    'powerlifting',
    'olympic weightlifting',
    'plyometrics',
    'strongman',
    'stretching',
    'cardio',
  ]),
  tracking_type: new Set([
    'weight_reps',
    'bodyweight_reps',
    'assisted_bodyweight',
    'duration',
  ]),
  movement_pattern: new Set([
    'push_horizontal',
    'push_vertical',
    'pull_horizontal',
    'pull_vertical',
    'hinge',
    'squat',
    'isolation_upper',
    'isolation_lower',
    'core',
    'cardio',
  ]),
  load_input_mode: new Set(['total', 'per_dumbbell', 'per_side']),
};

const FORBIDDEN_CLINICAL_PATTERNS = [
  /\brehabilit/i,
  /\bcurar\b/i,
  /\bpatolog/i,
  /\bdiagn[oó]stic/i,
  /\bprescrip/i,
  /\blesi[oó]n/i,
  /\btratamiento\b/i,
];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function buildCatalog() {
  if (!fs.existsSync(PATHS.catalogDir)) {
    throw new Error(`No existe el directorio ${PATHS.catalogDir}`);
  }
  const files = fs
    .readdirSync(PATHS.catalogDir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (files.length === 0) {
    throw new Error(`No hay archivos .json en ${PATHS.catalogDir}`);
  }

  const allExercises = [];
  for (const file of files) {
    const chunk = readJson(path.join(PATHS.catalogDir, file));
    if (!Array.isArray(chunk)) {
      throw new Error(`${file} debe exportar un arreglo JSON.`);
    }
    allExercises.push(...chunk);
  }

  fs.writeFileSync(
    PATHS.exercises,
    `${JSON.stringify(allExercises, null, 2)}\n`,
    'utf8'
  );
  console.log(`[build-catalog] Ensamblados ${allExercises.length} ejercicios en src/data/exercises.seed.json`);
  return allExercises;
}

function validateSvgFile(svgPath, errors, label) {
  if (!fs.existsSync(svgPath)) {
    errors.push(`Falta SVG requerido: ${label}`);
    return;
  }
  const content = fs.readFileSync(svgPath, 'utf8');
  if (!content.includes('viewBox="0 0 600 600"')) {
    errors.push(`${label}: falta viewBox="0 0 600 600"`);
  }
  if (/<image\b|<text\b|<feGaussianBlur\b/i.test(content)) {
    errors.push(`${label}: contiene etiquetas prohibidas (<image>, <text> o <feGaussianBlur>)`);
  }
  for (const layer of [
    'layer_equipment',
    'layer_body',
    'layer_muscle_secondary',
    'layer_muscle_primary',
    'layer_guides',
  ]) {
    if (!content.includes(`id="${layer}"`)) {
      errors.push(`${label}: falta capa <g id="${layer}">`);
    }
  }
}

function validateCatalog() {
  const errors = [];
  const warnings = [];

  const muscles = readJson(PATHS.muscles);
  if (!Array.isArray(muscles) || muscles.length !== REQUIRED_MUSCLES.length) {
    errors.push(`muscles.seed.json debe tener exactamente ${REQUIRED_MUSCLES.length} músculos.`);
  }

  const muscleSet = new Set();
  for (const m of muscles) {
    if (!m.id || !m.name_es || !m.svg_slug || typeof m.base_recovery_hours !== 'number') {
      errors.push(`Músculo con campos inválidos: ${JSON.stringify(m)}`);
      continue;
    }
    if (muscleSet.has(m.id)) {
      errors.push(`Músculo duplicado en muscles.seed.json: ${m.id}`);
    }
    muscleSet.add(m.id);
  }
  for (const req of REQUIRED_MUSCLES) {
    if (!muscleSet.has(req)) {
      errors.push(`Falta músculo oficial en muscles.seed.json: ${req}`);
    }
  }

  const exercises = readJson(PATHS.exercises);
  if (!Array.isArray(exercises) || exercises.length === 0) {
    errors.push('exercises.seed.json está vacío o no es un arreglo.');
    return { errors, warnings, exercises: [] };
  }

  const seenIds = new Set();
  const coveredMuscles = new Set();
  const coveredTracking = new Set();
  const coveredPatterns = new Set();

  for (const ex of exercises) {
    const id = ex.id;
    if (!id || !/^[a-z0-9_]+$/.test(id)) {
      errors.push(`ID inválido: "${id}"`);
      continue;
    }
    if (seenIds.has(id)) {
      errors.push(`ID duplicado: "${id}"`);
    }
    seenIds.add(id);

    if (!ex.name || typeof ex.name !== 'string' || !ex.name.trim()) {
      errors.push(`${id}: falta "name"`);
    }
    if (!ex.name_es || typeof ex.name_es !== 'string' || !ex.name_es.trim()) {
      errors.push(`${id}: falta "name_es"`);
    }

    for (const [field, allowed] of Object.entries(ENUMS)) {
      if (!allowed.has(ex[field])) {
        errors.push(`${id}: valor inválido en ${field}: "${ex[field]}"`);
      }
    }

    coveredTracking.add(ex.tracking_type);
    coveredPatterns.add(ex.movement_pattern);

    if (!Array.isArray(ex.instructions) || ex.instructions.length < 3) {
      errors.push(`${id}: "instructions" debe tener al menos 3 pasos.`);
    } else if (ex.instructions.some((s) => typeof s !== 'string' || !s.trim())) {
      errors.push(`${id}: "instructions" contiene pasos vacíos.`);
    }

    if (!Array.isArray(ex.common_mistakes) || ex.common_mistakes.length < 2) {
      errors.push(`${id}: "common_mistakes" debe tener al menos 2 ítems.`);
    } else if (ex.common_mistakes.some((s) => typeof s !== 'string' || !s.trim())) {
      errors.push(`${id}: "common_mistakes" contiene ítems vacíos.`);
    }

    const fullText = [ex.name_es, ...(ex.instructions || []), ...(ex.common_mistakes || [])].join(' ');
    for (const pat of FORBIDDEN_CLINICAL_PATTERNS) {
      if (pat.test(fullText)) {
        errors.push(`${id}: texto contiene término clínico prohibido (${pat})`);
      }
    }

    if (typeof ex.fatigue_multiplier !== 'number' || ex.fatigue_multiplier < 0.6 || ex.fatigue_multiplier > 1.5) {
      errors.push(`${id}: fatigue_multiplier fuera de [0.6, 1.5]: ${ex.fatigue_multiplier}`);
    }
    if (typeof ex.default_rest_seconds !== 'number' || ex.default_rest_seconds < 30 || ex.default_rest_seconds > 300) {
      errors.push(`${id}: default_rest_seconds fuera de [30, 300]: ${ex.default_rest_seconds}`);
    }

    const inc = ex.default_weight_increment_kg;
    if (typeof inc !== 'number') {
      errors.push(`${id}: default_weight_increment_kg debe ser numérico.`);
    } else if (ex.tracking_type === 'weight_reps' || ex.tracking_type === 'assisted_bodyweight') {
      if (inc <= 0) errors.push(`${id}: ${ex.tracking_type} requiere default_weight_increment_kg > 0 (actual: ${inc})`);
    } else if (ex.tracking_type === 'bodyweight_reps') {
      if (inc < 0) errors.push(`${id}: bodyweight_reps requiere default_weight_increment_kg >= 0 (actual: ${inc})`);
    } else if (ex.tracking_type === 'duration') {
      if (inc !== 0) errors.push(`${id}: duration requiere default_weight_increment_kg === 0 (actual: ${inc})`);
    }

    if (!Array.isArray(ex.muscles) || ex.muscles.length === 0) {
      errors.push(`${id}: debe tener al menos un músculo.`);
    } else {
      const exMuscles = new Set();
      let hasPrimary = false;
      for (const m of ex.muscles) {
        if (!muscleSet.has(m.muscle_id)) {
          errors.push(`${id}: muscle_id desconocido "${m.muscle_id}"`);
        }
        if (exMuscles.has(m.muscle_id)) {
          errors.push(`${id}: músculo repetido "${m.muscle_id}"`);
        }
        exMuscles.add(m.muscle_id);
        coveredMuscles.add(m.muscle_id);

        if (m.role === 'primary') {
          if (m.activation_factor !== 1.0) {
            errors.push(`${id}: músculo primario "${m.muscle_id}" debe tener activation_factor = 1.0`);
          }
          hasPrimary = true;
        } else if (m.role === 'secondary') {
          if (typeof m.activation_factor !== 'number' || m.activation_factor < 0.25 || m.activation_factor > 0.75) {
            errors.push(`${id}: secundario "${m.muscle_id}" fuera de [0.25, 0.75]: ${m.activation_factor}`);
          }
        } else {
          errors.push(`${id}: role inválido "${m.role}"`);
        }
      }
      if (!hasPrimary) {
        errors.push(`${id}: falta músculo con role === 'primary'`);
      }
    }

    if (!Array.isArray(ex.images) || ex.images.length !== 2) {
      errors.push(`${id}: "images" debe listar exactamente 2 archivos.`);
    }
  }

  for (const m of REQUIRED_MUSCLES) {
    if (!coveredMuscles.has(m)) {
      errors.push(`Cobertura global incompleta: falta músculo "${m}"`);
    }
  }
  for (const tt of ENUMS.tracking_type) {
    if (!coveredTracking.has(tt)) {
      errors.push(`Cobertura global incompleta: falta tracking_type "${tt}"`);
    }
  }
  for (const pat of ENUMS.movement_pattern) {
    if (!coveredPatterns.has(pat)) {
      errors.push(`Cobertura global incompleta: falta movement_pattern "${pat}"`);
    }
    const fbDir = path.join(PATHS.silhouettesDir, '_fallbacks', pat);
    validateSvgFile(path.join(fbDir, '0.svg'), errors, `_fallbacks/${pat}/0.svg`);
    validateSvgFile(path.join(fbDir, '1.svg'), errors, `_fallbacks/${pat}/1.svg`);
  }

  if (fs.existsSync(PATHS.assetsDir)) {
    let totalBytes = 0;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.webp')) {
          const size = fs.statSync(full).size;
          totalBytes += size;
          if (size > 80 * 1024) {
            warnings.push(`WebP supera 80 KB: ${path.relative(ROOT, full)} (${(size / 1024).toFixed(1)} KB)`);
          }
        }
      }
    };
    walk(PATHS.assetsDir);
    if (totalBytes > 12 * 1024 * 1024) {
      errors.push(`Peso total de assets/exercises supera 12 MB (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
    }
  }

  console.log(
    `[validate] Ejercicios: ${exercises.length} | Músculos cubiertos: ${coveredMuscles.size}/17 | Tracking: ${coveredTracking.size}/4 | Patrones: ${coveredPatterns.size}/${ENUMS.movement_pattern.size}`
  );
  if (warnings.length > 0) {
    console.warn(`[validate] Advertencias (${warnings.length}):\n  - ${warnings.join('\n  - ')}`);
  }
  if (errors.length > 0) {
    console.error(`[validate] ERRORES (${errors.length}):\n  - ${errors.join('\n  - ')}`);
    process.exitCode = 1;
  } else {
    console.log('[validate] OK — 0 errores.');
  }

  return { errors, warnings, exercises };
}

function csvEscape(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function exportAuditCsv(exercises) {
  const headers = [
    'id',
    'name_es',
    'category',
    'equipment',
    'mechanic',
    'force',
    'level',
    'tracking_type',
    'load_input_mode',
    'primary_muscles',
    'secondary_muscles',
    'fatigue_multiplier',
    'inc_kg',
    'rest_s',
    'instructions',
    'common_mistakes',
    'revision_estado',
    'comentarios_kinesiologo',
  ];

  const rows = [headers.join(',')];
  for (const ex of exercises) {
    const prim = ex.muscles
      .filter((m) => m.role === 'primary')
      .map((m) => `${m.muscle_id} (${m.activation_factor})`)
      .join('; ');
    const sec = ex.muscles
      .filter((m) => m.role === 'secondary')
      .map((m) => `${m.muscle_id} (${m.activation_factor})`)
      .join('; ');

    const row = [
      ex.id,
      ex.name_es,
      ex.category,
      ex.equipment,
      ex.mechanic,
      ex.force,
      ex.level,
      ex.tracking_type,
      ex.load_input_mode,
      prim,
      sec,
      ex.fatigue_multiplier,
      ex.default_weight_increment_kg,
      ex.default_rest_seconds,
      ex.instructions.join(' | '),
      ex.common_mistakes.join(' | '),
      'pendiente_revision',
      '',
    ].map(csvEscape);

    rows.push(row.join(','));
  }

  fs.writeFileSync(PATHS.auditCsv, `\uFEFF${rows.join('\r\n')}\r\n`, 'utf8');
  console.log(`[export-audit-csv] Generado docs/auditoria_catalogo.csv (${exercises.length} filas).`);
}

async function rasterizeWithSharp(exercises) {
  let sharpMod = null;
  try {
    sharpMod = (await import('sharp')).default;
  } catch {
    console.log(
      '[build-images] "sharp" no está instalado todavía (se instalará en Etapa 2). Generando exerciseImages.ts solo con WebPs existentes.'
    );
    return false;
  }

  let converted = 0;
  const convertPair = async (srcDir, dstDir) => {
    for (const frame of ['0', '1']) {
      const svgPath = path.join(srcDir, `${frame}.svg`);
      if (!fs.existsSync(svgPath)) continue;
      fs.mkdirSync(dstDir, { recursive: true });
      const outPath = path.join(dstDir, `${frame}.webp`);
      await sharpMod(svgPath, { density: 150 })
        .resize(600, 600, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: 80, alphaQuality: 90, nearLossless: true })
        .toFile(outPath);
      converted++;
    }
  };

  for (const pattern of ENUMS.movement_pattern) {
    await convertPair(
      path.join(PATHS.silhouettesDir, '_fallbacks', pattern),
      path.join(PATHS.assetsDir, '_fallbacks', pattern)
    );
  }
  for (const ex of exercises) {
    await convertPair(
      path.join(PATHS.silhouettesDir, ex.id),
      path.join(PATHS.assetsDir, ex.id)
    );
  }

  console.log(`[build-images] Convertidos ${converted} archivos SVG -> WebP en assets/exercises/.`);
  return true;
}

function generateExerciseImagesTs(exercises) {
  const exerciseEntries = [];
  for (const ex of exercises) {
    const f0 = path.join(PATHS.assetsDir, ex.id, '0.webp');
    const f1 = path.join(PATHS.assetsDir, ex.id, '1.webp');
    if (fs.existsSync(f0) && fs.existsSync(f1)) {
      exerciseEntries.push(
        `  ${ex.id}: [\n    require('../../assets/exercises/${ex.id}/0.webp'),\n    require('../../assets/exercises/${ex.id}/1.webp'),\n  ],`
      );
    }
  }

  const fallbackEntries = [];
  for (const pattern of ENUMS.movement_pattern) {
    const f0 = path.join(PATHS.assetsDir, '_fallbacks', pattern, '0.webp');
    const f1 = path.join(PATHS.assetsDir, '_fallbacks', pattern, '1.webp');
    if (fs.existsSync(f0) && fs.existsSync(f1)) {
      fallbackEntries.push(
        `  ${pattern}: [\n    require('../../assets/exercises/_fallbacks/${pattern}/0.webp'),\n    require('../../assets/exercises/_fallbacks/${pattern}/1.webp'),\n  ],`
      );
    }
  }

  const content = `// Archivo autogenerado por scripts/curate-exercises.mjs — NO editar manualmente
import type { ImageSourcePropType } from 'react-native';

export type MovementPattern =
  | 'push_horizontal'
  | 'push_vertical'
  | 'pull_horizontal'
  | 'pull_vertical'
  | 'hinge'
  | 'squat'
  | 'isolation_upper'
  | 'isolation_lower'
  | 'core'
  | 'cardio';

export const EXERCISE_IMAGES: Record<string, ImageSourcePropType[]> = {
${exerciseEntries.join('\n')}
};

export const PATTERN_FALLBACK_IMAGES: Partial<Record<MovementPattern, ImageSourcePropType[]>> = {
${fallbackEntries.join('\n')}
};

export function getExerciseImages(
  id: string,
  pattern: MovementPattern
): ImageSourcePropType[] {
  return EXERCISE_IMAGES[id] ?? PATTERN_FALLBACK_IMAGES[pattern] ?? [];
}
`;

  fs.writeFileSync(PATHS.exerciseImagesTs, content, 'utf8');
  console.log(
    `[codegen] Generado src/data/exerciseImages.ts (ejercicios WebP: ${exerciseEntries.length}, fallbacks WebP: ${fallbackEntries.length}).`
  );
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const runAll = args.size === 0;

  let exercises;
  if (runAll || args.has('--build-catalog')) {
    exercises = buildCatalog();
  } else {
    exercises = readJson(PATHS.exercises);
  }

  if (runAll || args.has('--validate')) {
    const res = validateCatalog();
    exercises = res.exercises;
    if (res.errors.length > 0) return;
  }

  if (runAll || args.has('--export-audit-csv')) {
    exportAuditCsv(exercises);
  }

  if (args.has('--build-images')) {
    await rasterizeWithSharp(exercises);
    generateExerciseImagesTs(exercises);
  } else if (runAll) {
    generateExerciseImagesTs(exercises);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
