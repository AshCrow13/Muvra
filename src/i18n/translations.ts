import type { AppLanguage } from '@/domain/types';

export const es = {
  // Bootstrap & Tabs
  'app.dbError': 'Error al inicializar la base de datos local: {{error}}',
  'app.loadingOffline': 'Preparando entrenamiento offline...',
  'tabs.routines': 'Rutinas',
  'tabs.calendar': 'Calendario',
  'tabs.library': 'Biblioteca',
  'tabs.progress': 'Progreso',
  'tabs.settings': 'Ajustes',

  // Common
  'common.cancel': 'Cancelar',
  'common.close': 'Cerrar',
  'common.save': 'Guardar',
  'common.delete': 'Eliminar',
  'common.back': 'Volver',
  'common.create': 'Crear',
  'common.edit': 'Editar',
  'common.import': 'Importar',
  'common.add': 'Agregar',
  'common.replace': 'Reemplazar',
  'common.start': 'Iniciar',
  'common.yes': 'Sí',
  'common.no': 'No',
  'common.error': 'Error',
  'common.ok': 'Listo',
  'common.min': 'min',
  'common.sets': 'series',
  'common.reps': 'reps',
  'common.rest': 'descanso',

  // Home / Routines (index.tsx)
  'home.title': 'Entrena hoy',
  'home.subtitle': '100% offline • Tu progreso vive en tu dispositivo',
  'home.activeSessionBadge': 'Sesión en curso',
  'home.resume': 'Reanudar',
  'home.todayPlan': 'Planificado para hoy',
  'home.quickStart': 'Iniciar libre',
  'home.plansBtn': 'Planes y constructor',
  'home.newRoutineBtn': '+ Nueva rutina',
  'home.myRoutines': 'Mis rutinas ({{count}})',
  'home.emptyRoutinesTitle': 'Aún no tienes rutinas creadas',
  'home.emptyRoutinesBody':
    'Explora un plan predefinido o crea tu primera rutina personalizada para empezar a entrenar.',
  'home.explorePlans': 'Explorar planes',
  'home.demoBannerTitle': '¿Quieres probar la app al instante?',
  'home.demoBannerDesc':
    'Carga 3 rutinas (Push/Pull/Legs) y 6 sesiones recientes para ver el mapa muscular, calendario y gráficas.',
  'home.demoBannerBtn': 'Cargar datos demo',
  'home.freeWorkout': 'Entrenamiento libre',
  'home.editRoutine': 'Editar',
  'home.deleteRoutineTitle': 'Eliminar rutina',
  'home.deleteRoutineConfirm': '¿Eliminar "{{name}}"? Tu historial de sesiones se conservará.',
  'home.checkinTitle': 'Check-in rápido',
  'home.checkinSubtitle': 'Adapta volumen y descansos según tu energía y tiempo disponible hoy.',
  'home.checkinEnergy': 'Energía hoy (1 = muy baja, 5 = al máximo)',
  'home.checkinMinutes': 'Tiempo disponible (min)',
  'home.checkinPreview': 'Vista previa ajustada',
  'home.checkinOmitted': '{{count}} aislamiento(s) omitido(s) por tiempo',
  'home.checkinRestTrimmed': 'Descansos de accesorios ajustados a 60s',
  'home.checkinStartAdapted': 'Iniciar sesión adaptada',
  'home.checkinStartOriginal': 'Iniciar sin cambios',

  // Calendar (calendar.tsx)
  'calendar.title': 'Calendario',
  'calendar.subtitle': 'Planificación semanal y sesiones completadas',
  'calendar.weeklySummary': 'Esta semana',
  'calendar.weeklySessions': '{{count}} sesión(es) completadas',
  'calendar.weeklyScheduled': '{{count}} rutina(s) programadas',
  'calendar.legendScheduled': 'Programado',
  'calendar.legendCompleted': 'Completado',
  'calendar.legendToday': 'Hoy',
  'calendar.dayDetailEmpty': 'No hay rutinas programadas ni sesiones registradas este día.',
  'calendar.scheduledRoutines': 'Rutinas programadas',
  'calendar.completedSessions': 'Sesiones completadas',
  'calendar.startRoutine': 'Iniciar rutina',
  'calendar.exercisesCount': '{{count}} ejercicios',
  'calendar.setsCompleted': '{{completed}}/{{total}} series',

  // Library (library.tsx)
  'library.title': 'Biblioteca',
  'library.subtitle': '{{count}} ejercicios disponibles offline',
  'library.newExercise': '+ Nuevo',
  'library.searchPlaceholder': 'Buscar (ej. sentadilla, press, remo, Z2...)',
  'library.filterAll': 'Todos',
  'library.filterStrength': 'Fuerza',
  'library.filterCardio': 'Cardio',
  'library.filterMobility': 'Movilidad',
  'library.emptySearch': 'Sin resultados para estos filtros.',
  'library.customBadge': 'Personalizado',
  'library.createTitle': 'Nuevo ejercicio',
  'library.createNameEs': 'Nombre del ejercicio *',
  'library.createNameEn': 'Nombre en inglés (opcional)',
  'library.createCategory': 'Categoría',
  'library.createEquipment': 'Equipamiento',
  'library.createPrimaryMuscle': 'Músculo principal',
  'library.createTracking': 'Tipo de registro',
  'library.createNameRequired': 'Ingresa un nombre para el ejercicio.',

  // Exercise Detail (exercise/[id].tsx)
  'exercise.notFound': 'Ejercicio no encontrado.',
  'exercise.primaryMuscles': 'Músculos principales',
  'exercise.secondaryMuscles': 'Músculos secundarios',
  'exercise.equipment': 'Equipamiento',
  'exercise.level': 'Nivel',
  'exercise.tracking': 'Registro',
  'exercise.pattern': 'Patrón',
  'exercise.instructions': 'Ejecución paso a paso',
  'exercise.mistakes': 'Errores frecuentes',
  'exercise.cuesEsNote': '',
  'exercise.archive': 'Archivar ejercicio',
  'exercise.unarchive': 'Restaurar ejercicio',

  // Routine Editor (routine/[id].tsx)
  'routine.newTitle': 'Nueva rutina',
  'routine.editTitle': 'Editar rutina',
  'routine.nameLabel': 'Nombre de la rutina *',
  'routine.namePlaceholder': 'Ej. Torso A — Empuje/Tracción',
  'routine.descLabel': 'Descripción (opcional)',
  'routine.descPlaceholder': 'Notas o enfoque principal',
  'routine.minutesLabel': 'Duración estimada (min)',
  'routine.daysLabel': 'Días programados en calendario',
  'routine.exercisesTitle': 'Ejercicios ({{count}})',
  'routine.addExercise': '+ Agregar ejercicio',
  'routine.emptyExercises': 'Agrega al menos un ejercicio a la rutina.',
  'routine.setsLabel': 'Series',
  'routine.repsMinLabel': 'Reps mín',
  'routine.repsMaxLabel': 'Reps máx',
  'routine.durMinLabel': 'Seg mín',
  'routine.durMaxLabel': 'Seg máx',
  'routine.restLabel': 'Descanso (s)',
  'routine.progLabel': 'Progresión',
  'routine.progDouble': 'Doble',
  'routine.progLinear': 'Lineal',
  'routine.progNone': 'Fija',
  'routine.saveBtn': 'Guardar rutina',
  'routine.supersetLink': 'Superserie',
  'routine.supersetUnlink': 'Desvincular',
  'routine.pickerTitle': 'Agregar ejercicio',
  'routine.pickerSearch': 'Buscar ejercicio...',
  'routine.nameRequired': 'Escribe un nombre para la rutina.',
  'routine.itemsRequired': 'Agrega al menos un ejercicio.',

  // Plans & Builder (plans/index.tsx)
  'plans.title': 'Planes y constructor',
  'plans.subtitle': 'Plantillas basadas en evidencia o constructor guiado',
  'plans.tabPredefined': 'Planes predefinidos',
  'plans.tabBuilder': 'Constructor guiado',
  'plans.daysPerWeek': '{{days}} días/sem',
  'plans.includesCardio': 'Incluye cardio ({{min}} min/sem)',
  'plans.strengthOnly': 'Solo fuerza',
  'plans.routinesCount': '{{count}} rutinas',
  'plans.importPlan': 'Importar plan completo',
  'plans.importSuccessTitle': 'Plan importado',
  'plans.importSuccessBody':
    'Se crearon {{count}} rutinas nuevas en tu pantalla principal y calendario.',
  'plans.goalLabel': 'Objetivo principal',
  'plans.goalHypertrophy': 'Hipertrofia',
  'plans.goalStrength': 'Fuerza',
  'plans.goalFatLoss': 'Recomposición / Gasto',
  'plans.goalHealth': 'Salud general',
  'plans.daysLabel': 'Días por semana',
  'plans.levelLabel': 'Nivel',
  'plans.levelBeginner': 'Principiante',
  'plans.levelIntermediate': 'Intermedio',
  'plans.equipLabel': 'Equipamiento disponible',
  'plans.equipFullGym': 'Gimnasio completo',
  'plans.equipDumbbells': 'Mancuernas en casa',
  'plans.equipBandsKb': 'Bandas y Kettlebells',
  'plans.equipBodyweight': 'Peso corporal',
  'plans.includeCardioToggle': 'Incluir bloque aeróbico (Zona 2)',
  'plans.previewTitle': 'Plan recomendado',
  'plans.importGenerated': 'Crear rutinas desde este plan',

  // Active Workout (workout/[sessionId].tsx, RestTimerBanner, ExerciseVisualCard)
  'workout.notFound': 'Sesión no encontrada.',
  'workout.elapsed': 'Tiempo',
  'workout.completedSets': 'Series',
  'workout.finishBtn': 'Finalizar',
  'workout.discardBtn': 'Descartar',
  'workout.addExerciseBtn': '+ Agregar ejercicio',
  'workout.addSetBtn': '+ Serie',
  'workout.substituteBtn': 'Sustituir',
  'workout.substitutedFrom': 'Sustituto aplicado',
  'workout.colSet': '#',
  'workout.colType': 'Tipo',
  'workout.colLoad': 'Carga ({{unit}})',
  'workout.colAssist': 'Asist. ({{unit}})',
  'workout.colReps': 'Reps',
  'workout.colTime': 'Seg',
  'workout.colRir': 'RIR',
  'workout.colDone': 'OK',
  'workout.setWorking': 'Efec.',
  'workout.setWarmup': 'Cal.',
  'workout.setDropset': 'Drop',
  'workout.setFailure': 'Fallo',
  'workout.finishTitle': 'Finalizar entrenamiento',
  'workout.finishBody':
    '¿Guardar esta sesión en tu historial? ({{completed}}/{{total}} series completadas)',
  'workout.finishConfirm': 'Guardar y terminar',
  'workout.discardTitle': 'Descartar sesión',
  'workout.discardBody': 'Se perderán las series registradas en esta sesión activa.',
  'workout.discardConfirm': 'Descartar',
  'workout.subTitle': 'Sustituir ejercicio',
  'workout.subReasonLabel': 'Motivo del cambio',
  'workout.subReasonBusy': 'Máquina ocupada',
  'workout.subReasonDiscomfort': 'Molestia / incomodidad',
  'workout.subReasonEquip': 'Sin equipamiento',
  'workout.subReasonVariety': 'Variar estímulo',
  'workout.subUpdateTemplate': 'Actualizar también en la rutina base',
  'workout.subEmpty': 'No se encontraron alternativas compatibles en el catálogo.',
  'workout.timerResting': 'Descanso en curso',
  'workout.timerSkip': 'Saltar',
  'workout.visualCues': 'Ver técnica',
  'workout.visualHide': 'Ocultar',

  // Progress (progress.tsx)
  'progress.title': 'Progreso y recuperación',
  'progress.subtitle': 'Mapa muscular, e1RM e historial local',
  'progress.modeFatigue': 'Fatiga 96h',
  'progress.modeVolume': 'Volumen 7d',
  'progress.genderMale': 'Hombre',
  'progress.genderFemale': 'Mujer',
  'progress.tapMuscleHint': 'Toca un músculo para ver detalles y series acumuladas.',
  'progress.legendRecovered': 'Recuperado',
  'progress.legendModerate': 'Fatiga media',
  'progress.legendHigh': 'Fatiga alta',
  'progress.legendVolLow': 'Bajo (<10)',
  'progress.legendVolOptimal': 'Óptimo (10-20)',
  'progress.legendVolHigh': 'Alto (>20)',
  'progress.deloadTitle': 'Aviso de recuperación',
  'progress.e1rmTitle': 'Progresión estimada (e1RM)',
  'progress.selectExercise': 'Ejercicio',
  'progress.noE1rmData': 'Completa series con carga y repeticiones para ver la curva e1RM.',
  'progress.weeklyVolumeTitle': 'Series efectivas por semana',
  'progress.noVolumeData': 'Aún no hay sesiones completadas para graficar volumen.',
  'progress.historyTitle': 'Historial de sesiones ({{count}})',
  'progress.historyEmpty': 'Tus sesiones finalizadas aparecerán aquí.',
  'progress.muscleModalFatigue': 'Fatiga estimada: {{pct}}%',
  'progress.muscleModalSets7d': 'Series efectivas (7d): {{sets}}',
  'progress.muscleModalLastHit': 'Último estímulo: hace {{hours}}h',
  'progress.muscleModalNever': 'Sin estímulo reciente en 96h',
  'progress.sessionDetailTitle': 'Detalle de sesión',

  // Settings (settings.tsx, privacy.tsx, licenses.tsx)
  'settings.title': 'Ajustes',
  'settings.subtitle': 'Preferencias locales y respaldo offline',
  'settings.languageTitle': 'Idioma / Language',
  'settings.languageDesc': 'Cambia el idioma de la interfaz y los nombres de ejercicios.',
  'settings.unitsTitle': 'Unidades y descanso',
  'settings.weightUnit': 'Unidad de peso',
  'settings.defaultRest': 'Descanso predeterminado (seg)',
  'settings.bodyweight': 'Peso corporal actual ({{unit}})',
  'settings.recoveryFactor': 'Factor de recuperación (0.7 - 1.4)',
  'settings.bodyMapGender': 'Silueta del mapa muscular',
  'settings.timerAlerts': 'Alertas del temporizador',
  'settings.soundEnabled': 'Sonido al terminar descanso',
  'settings.vibrationEnabled': 'Vibración háptica',
  'settings.equipmentTitle': 'Equipamiento disponible',
  'settings.equipmentDesc':
    'Se usa para priorizar sustitutos compatibles durante el entrenamiento.',
  'settings.backupTitle': 'Respaldo JSON local',
  'settings.backupDesc':
    'Exporta o restaura tus rutinas, historial, ejercicios personalizados y ajustes sin depender de la nube.',
  'settings.backupExportBtn': 'Exportar respaldo JSON',
  'settings.backupImportBtn': 'Importar respaldo JSON',
  'settings.csvExportBtn': 'Exportar historial CSV',
  'settings.csvEmpty': 'Completa al menos una sesión para exportar tu historial en CSV.',
  'settings.csvSuccessTitle': 'Historial CSV exportado',
  'settings.backupPlaceholder': 'Pega aquí el contenido JSON de tu respaldo...',
  'settings.backupPreviewBtn': 'Validar respaldo',
  'settings.backupRestoreBtn': 'Confirmar restauración',
  'settings.backupSuccess': 'Respaldo restaurado correctamente.',
  'settings.backupCopied': 'JSON generado abajo. Puedes copiarlo o guardarlo.',
  'settings.backupPreviewInfo':
    'Válido: {{routines}} rutinas, {{sessions}} sesiones, {{sets}} series, {{custom}} ejercicios custom.',
  'settings.demoTitle': 'Datos de demostración',
  'settings.demoDesc':
    'Carga 3 rutinas Push/Pull/Legs y 6 sesiones recientes para explorar el mapa corporal 96h, volumen y progreso.',
  'settings.demoBtn': 'Cargar datos demo',
  'settings.demoConfirmTitle': 'Cargar datos de demostración',
  'settings.demoConfirmBody':
    'Se reemplazarán tus rutinas y sesiones actuales por 3 rutinas Push/Pull/Legs y 6 sesiones completadas de ejemplo.',
  'settings.demoSuccess': 'Datos de demostración cargados correctamente.',
  'settings.aboutTitle': 'Privacidad y licencias',
  'settings.privacyLink': 'Política de privacidad (100% offline)',
  'settings.licensesLink': 'Licencias open source y créditos',
  'settings.versionLabel': 'Versión {{version}} • Offline-first',

  // Privacy Screen
  'privacy.title': 'Política de privacidad',
  'privacy.badge': '100% Offline • Cero telemetría',
  'privacy.sec1Title': '1. Almacenamiento exclusivamente local',
  'privacy.sec1Body':
    'Todos tus entrenamientos, rutinas, series, pesos, notas y ajustes se almacenan únicamente en la base de datos local de tu dispositivo (SQLite en móvil o localStorage en vista web). No existen cuentas de usuario, servidores remotos ni sincronización en la nube.',
  'privacy.sec2Title': '2. Cero rastreo ni analíticas',
  'privacy.sec2Body':
    'La aplicación no recopila identificadores publicitarios, ubicación, analíticas de uso, reportes de fallos remotos ni datos personales. No requiere permisos de cámara, contactos ni ubicación.',
  'privacy.sec3Title': '3. Notificaciones locales',
  'privacy.sec3Body':
    'Si activas el temporizador de descanso, las alertas se programan localmente en tu dispositivo mediante el sistema operativo, sin enviar datos a servicios externos.',
  'privacy.sec4Title': '4. Portabilidad y control total',
  'privacy.sec4Body':
    'Puedes exportar toda tu información en un archivo JSON legible desde Ajustes → Respaldo JSON local, o borrar tus datos en cualquier momento desinstalando la aplicación.',

  // Licenses Screen
  'licenses.title': 'Licencias y créditos',
  'licenses.subtitle': 'Software open source y contenido original clean-room',
  'licenses.catalogTitle': 'Catálogo de ejercicios e ilustraciones',
  'licenses.catalogBody':
    'Los 120 ejercicios, fichas técnicas, parámetros de carga e ilustraciones vectoriales SVG/WebP fueron redactados y generados desde cero (clean-room) bajo licencia MIT.',
  'licenses.ossTitle': 'Dependencias principales',
  'licenses.ossNote':
    'Expo, React Native, Drizzle ORM, NativeWind, Zustand, Lucide Icons, React Native SVG y React Native Body Highlighter bajo sus respectivas licencias MIT / Apache-2.0 / ISC.',
} as const;

export type TranslationKey = keyof typeof es;

export const en: Record<TranslationKey, string> = {
  // Bootstrap & Tabs
  'app.dbError': 'Failed to initialize local database: {{error}}',
  'app.loadingOffline': 'Preparing offline workout...',
  'tabs.routines': 'Routines',
  'tabs.calendar': 'Calendar',
  'tabs.library': 'Library',
  'tabs.progress': 'Progress',
  'tabs.settings': 'Settings',

  // Common
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.save': 'Save',
  'common.delete': 'Delete',
  'common.back': 'Back',
  'common.create': 'Create',
  'common.edit': 'Edit',
  'common.import': 'Import',
  'common.add': 'Add',
  'common.replace': 'Replace',
  'common.start': 'Start',
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.error': 'Error',
  'common.ok': 'Done',
  'common.min': 'min',
  'common.sets': 'sets',
  'common.reps': 'reps',
  'common.rest': 'rest',

  // Home / Routines
  'home.title': 'Train today',
  'home.subtitle': '100% offline • Your progress stays on your device',
  'home.activeSessionBadge': 'Active session',
  'home.resume': 'Resume',
  'home.todayPlan': 'Scheduled for today',
  'home.quickStart': 'Quick start',
  'home.plansBtn': 'Plans & builder',
  'home.newRoutineBtn': '+ New routine',
  'home.myRoutines': 'My routines ({{count}})',
  'home.emptyRoutinesTitle': 'No routines yet',
  'home.emptyRoutinesBody':
    'Import a predefined plan or create your own custom routine to start training.',
  'home.explorePlans': 'Explore plans',
  'home.demoBannerTitle': 'Want to try the app right away?',
  'home.demoBannerDesc':
    'Load 3 routines (Push/Pull/Legs) and 6 recent sessions to populate the muscle map, calendar, and charts.',
  'home.demoBannerBtn': 'Load demo data',
  'home.freeWorkout': 'Free workout',
  'home.editRoutine': 'Edit',
  'home.deleteRoutineTitle': 'Delete routine',
  'home.deleteRoutineConfirm': 'Delete "{{name}}"? Your workout history will be preserved.',
  'home.checkinTitle': 'Quick check-in',
  'home.checkinSubtitle': 'Adapt volume and rest based on your energy and available time today.',
  'home.checkinEnergy': 'Energy today (1 = very low, 5 = peak)',
  'home.checkinMinutes': 'Available time (min)',
  'home.checkinPreview': 'Adjusted preview',
  'home.checkinOmitted': '{{count}} isolation exercise(s) omitted for time',
  'home.checkinRestTrimmed': 'Accessory rest periods trimmed to 60s',
  'home.checkinStartAdapted': 'Start adapted session',
  'home.checkinStartOriginal': 'Start as planned',

  // Calendar
  'calendar.title': 'Calendar',
  'calendar.subtitle': 'Weekly schedule and completed sessions',
  'calendar.weeklySummary': 'This week',
  'calendar.weeklySessions': '{{count}} completed session(s)',
  'calendar.weeklyScheduled': '{{count}} scheduled routine(s)',
  'calendar.legendScheduled': 'Scheduled',
  'calendar.legendCompleted': 'Completed',
  'calendar.legendToday': 'Today',
  'calendar.dayDetailEmpty': 'No routines scheduled or sessions logged on this day.',
  'calendar.scheduledRoutines': 'Scheduled routines',
  'calendar.completedSessions': 'Completed sessions',
  'calendar.startRoutine': 'Start routine',
  'calendar.exercisesCount': '{{count}} exercises',
  'calendar.setsCompleted': '{{completed}}/{{total}} sets',

  // Library
  'library.title': 'Library',
  'library.subtitle': '{{count}} exercises available offline',
  'library.newExercise': '+ New',
  'library.searchPlaceholder': 'Search (e.g. squat, bench, row, Z2...)',
  'library.filterAll': 'All',
  'library.filterStrength': 'Strength',
  'library.filterCardio': 'Cardio',
  'library.filterMobility': 'Mobility',
  'library.emptySearch': 'No exercises match these filters.',
  'library.customBadge': 'Custom',
  'library.createTitle': 'New exercise',
  'library.createNameEs': 'Exercise name (ES) *',
  'library.createNameEn': 'English name (optional)',
  'library.createCategory': 'Category',
  'library.createEquipment': 'Equipment',
  'library.createPrimaryMuscle': 'Primary muscle',
  'library.createTracking': 'Tracking type',
  'library.createNameRequired': 'Please enter an exercise name.',

  // Exercise Detail
  'exercise.notFound': 'Exercise not found.',
  'exercise.primaryMuscles': 'Primary muscles',
  'exercise.secondaryMuscles': 'Secondary muscles',
  'exercise.equipment': 'Equipment',
  'exercise.level': 'Level',
  'exercise.tracking': 'Tracking',
  'exercise.pattern': 'Pattern',
  'exercise.instructions': 'Step-by-step execution',
  'exercise.mistakes': 'Common mistakes',
  'exercise.cuesEsNote':
    'Technical cues are currently stored in Spanish (bilingual cue pack planned for v1.1).',
  'exercise.archive': 'Archive exercise',
  'exercise.unarchive': 'Restore exercise',

  // Routine Editor
  'routine.newTitle': 'New routine',
  'routine.editTitle': 'Edit routine',
  'routine.nameLabel': 'Routine name *',
  'routine.namePlaceholder': 'e.g. Upper A — Push/Pull',
  'routine.descLabel': 'Description (optional)',
  'routine.descPlaceholder': 'Notes or main focus',
  'routine.minutesLabel': 'Estimated duration (min)',
  'routine.daysLabel': 'Scheduled calendar days',
  'routine.exercisesTitle': 'Exercises ({{count}})',
  'routine.addExercise': '+ Add exercise',
  'routine.emptyExercises': 'Add at least one exercise to this routine.',
  'routine.setsLabel': 'Sets',
  'routine.repsMinLabel': 'Min reps',
  'routine.repsMaxLabel': 'Max reps',
  'routine.durMinLabel': 'Min sec',
  'routine.durMaxLabel': 'Max sec',
  'routine.restLabel': 'Rest (s)',
  'routine.progLabel': 'Progression',
  'routine.progDouble': 'Double',
  'routine.progLinear': 'Linear',
  'routine.progNone': 'Fixed',
  'routine.saveBtn': 'Save routine',
  'routine.supersetLink': 'Superset',
  'routine.supersetUnlink': 'Unlink',
  'routine.pickerTitle': 'Add exercise',
  'routine.pickerSearch': 'Search exercise...',
  'routine.nameRequired': 'Please enter a routine name.',
  'routine.itemsRequired': 'Please add at least one exercise.',

  // Plans & Builder
  'plans.title': 'Plans & builder',
  'plans.subtitle': 'Evidence-based templates or guided builder',
  'plans.tabPredefined': 'Predefined plans',
  'plans.tabBuilder': 'Guided builder',
  'plans.daysPerWeek': '{{days}} days/wk',
  'plans.includesCardio': 'Includes cardio ({{min}} min/wk)',
  'plans.strengthOnly': 'Strength only',
  'plans.routinesCount': '{{count}} routines',
  'plans.importPlan': 'Import full plan',
  'plans.importSuccessTitle': 'Plan imported',
  'plans.importSuccessBody':
    'Created {{count}} new routines on your home screen and calendar.',
  'plans.goalLabel': 'Primary goal',
  'plans.goalHypertrophy': 'Hypertrophy',
  'plans.goalStrength': 'Strength',
  'plans.goalFatLoss': 'Recomp / Expenditure',
  'plans.goalHealth': 'General health',
  'plans.daysLabel': 'Days per week',
  'plans.levelLabel': 'Level',
  'plans.levelBeginner': 'Beginner',
  'plans.levelIntermediate': 'Intermediate',
  'plans.equipLabel': 'Available equipment',
  'plans.equipFullGym': 'Full gym',
  'plans.equipDumbbells': 'Home dumbbells',
  'plans.equipBandsKb': 'Bands & Kettlebells',
  'plans.equipBodyweight': 'Bodyweight only',
  'plans.includeCardioToggle': 'Include aerobic block (Zone 2)',
  'plans.previewTitle': 'Recommended plan',
  'plans.importGenerated': 'Create routines from this plan',

  // Active Workout
  'workout.notFound': 'Session not found.',
  'workout.elapsed': 'Elapsed',
  'workout.completedSets': 'Sets',
  'workout.finishBtn': 'Finish',
  'workout.discardBtn': 'Discard',
  'workout.addExerciseBtn': '+ Add exercise',
  'workout.addSetBtn': '+ Set',
  'workout.substituteBtn': 'Substitute',
  'workout.substitutedFrom': 'Substituted',
  'workout.colSet': '#',
  'workout.colType': 'Type',
  'workout.colLoad': 'Load ({{unit}})',
  'workout.colAssist': 'Assist ({{unit}})',
  'workout.colReps': 'Reps',
  'workout.colTime': 'Sec',
  'workout.colRir': 'RIR',
  'workout.colDone': 'OK',
  'workout.setWorking': 'Work',
  'workout.setWarmup': 'Warm',
  'workout.setDropset': 'Drop',
  'workout.setFailure': 'Fail',
  'workout.finishTitle': 'Finish workout',
  'workout.finishBody':
    'Save this session to your history? ({{completed}}/{{total}} sets completed)',
  'workout.finishConfirm': 'Save & finish',
  'workout.discardTitle': 'Discard session',
  'workout.discardBody': 'All sets logged in this active session will be lost.',
  'workout.discardConfirm': 'Discard',
  'workout.subTitle': 'Substitute exercise',
  'workout.subReasonLabel': 'Reason for swap',
  'workout.subReasonBusy': 'Machine occupied',
  'workout.subReasonDiscomfort': 'Discomfort',
  'workout.subReasonEquip': 'Missing equipment',
  'workout.subReasonVariety': 'Variety',
  'workout.subUpdateTemplate': 'Also update base routine template',
  'workout.subEmpty': 'No compatible alternatives found in the catalog.',
  'workout.timerResting': 'Rest timer',
  'workout.timerSkip': 'Skip',
  'workout.visualCues': 'View form',
  'workout.visualHide': 'Hide',

  // Progress
  'progress.title': 'Progress & recovery',
  'progress.subtitle': 'Muscle map, e1RM & local history',
  'progress.modeFatigue': '96h Fatigue',
  'progress.modeVolume': '7d Volume',
  'progress.genderMale': 'Male',
  'progress.genderFemale': 'Female',
  'progress.tapMuscleHint': 'Tap any muscle to inspect recovery and weekly sets.',
  'progress.legendRecovered': 'Recovered',
  'progress.legendModerate': 'Moderate fatigue',
  'progress.legendHigh': 'High fatigue',
  'progress.legendVolLow': 'Low (<10)',
  'progress.legendVolOptimal': 'Optimal (10-20)',
  'progress.legendVolHigh': 'High (>20)',
  'progress.deloadTitle': 'Recovery advisory',
  'progress.e1rmTitle': 'Estimated strength (e1RM)',
  'progress.selectExercise': 'Exercise',
  'progress.noE1rmData': 'Complete weighted sets with reps to plot your e1RM curve.',
  'progress.weeklyVolumeTitle': 'Weekly working sets',
  'progress.noVolumeData': 'No completed sessions yet to plot weekly volume.',
  'progress.historyTitle': 'Session history ({{count}})',
  'progress.historyEmpty': 'Your finished sessions will appear here.',
  'progress.muscleModalFatigue': 'Estimated fatigue: {{pct}}%',
  'progress.muscleModalSets7d': 'Working sets (7d): {{sets}}',
  'progress.muscleModalLastHit': 'Last stimulated: {{hours}}h ago',
  'progress.muscleModalNever': 'Not stimulated in the last 96h',
  'progress.sessionDetailTitle': 'Session details',

  // Settings
  'settings.title': 'Settings',
  'settings.subtitle': 'Local preferences & offline backup',
  'settings.languageTitle': 'Idioma / Language',
  'settings.languageDesc': 'Switch interface language and exercise titles.',
  'settings.unitsTitle': 'Units & rest',
  'settings.weightUnit': 'Weight unit',
  'settings.defaultRest': 'Default rest (sec)',
  'settings.bodyweight': 'Current bodyweight ({{unit}})',
  'settings.recoveryFactor': 'Recovery factor (0.7 - 1.4)',
  'settings.bodyMapGender': 'Muscle map silhouette',
  'settings.timerAlerts': 'Rest timer alerts',
  'settings.soundEnabled': 'Sound when rest ends',
  'settings.vibrationEnabled': 'Haptic vibration',
  'settings.equipmentTitle': 'Available equipment',
  'settings.equipmentDesc':
    'Used to prioritize compatible substitutes during active workouts.',
  'settings.backupTitle': 'Local JSON backup',
  'settings.backupDesc':
    'Export or restore your routines, workout history, custom exercises, and settings with zero cloud dependency.',
  'settings.backupExportBtn': 'Export JSON backup',
  'settings.backupImportBtn': 'Import JSON backup',
  'settings.csvExportBtn': 'Export CSV history',
  'settings.csvEmpty': 'Complete at least one workout session to export CSV history.',
  'settings.csvSuccessTitle': 'CSV History Exported',
  'settings.backupPlaceholder': 'Paste your JSON backup content here...',
  'settings.backupPreviewBtn': 'Validate backup',
  'settings.backupRestoreBtn': 'Confirm restore',
  'settings.backupSuccess': 'Backup restored successfully.',
  'settings.backupCopied': 'JSON generated below. You can copy or save it.',
  'settings.backupPreviewInfo':
    'Valid: {{routines}} routines, {{sessions}} sessions, {{sets}} sets, {{custom}} custom exercises.',
  'settings.demoTitle': 'Demo data',
  'settings.demoDesc':
    'Load 3 Push/Pull/Legs routines and 6 recent sessions to explore the 96h body map, volume, and progress charts.',
  'settings.demoBtn': 'Load demo data',
  'settings.demoConfirmTitle': 'Load demo data',
  'settings.demoConfirmBody':
    'Your current routines and sessions will be replaced with 3 sample Push/Pull/Legs routines and 6 completed sessions.',
  'settings.demoSuccess': 'Demo data loaded successfully.',
  'settings.aboutTitle': 'Privacy & licenses',
  'settings.privacyLink': 'Privacy policy (100% offline)',
  'settings.licensesLink': 'Open source licenses & credits',
  'settings.versionLabel': 'Version {{version}} • Offline-first',

  // Privacy Screen
  'privacy.title': 'Privacy Policy',
  'privacy.badge': '100% Offline • Zero Telemetry',
  'privacy.sec1Title': '1. Strictly local storage',
  'privacy.sec1Body':
    'All your workouts, routines, sets, weights, notes, and preferences are stored exclusively in your device local database (SQLite on mobile or localStorage on web). There are no user accounts, remote servers, or cloud sync.',
  'privacy.sec2Title': '2. Zero tracking or analytics',
  'privacy.sec2Body':
    'The app never collects advertising IDs, location, usage telemetry, remote crash logs, or personal data. It requires no camera, contacts, or location permissions.',
  'privacy.sec3Title': '3. Local notifications',
  'privacy.sec3Body':
    'When you enable the rest timer, alerts are scheduled locally on your device by the operating system without sending data to external services.',
  'privacy.sec4Title': '4. Portability and full control',
  'privacy.sec4Body':
    'You can export all your data to a human-readable JSON file via Settings → Local JSON backup, or erase everything anytime by uninstalling the app.',

  // Licenses Screen
  'licenses.title': 'Licenses & Credits',
  'licenses.subtitle': 'Open source software and original clean-room content',
  'licenses.catalogTitle': 'Exercise catalog & illustrations',
  'licenses.catalogBody':
    'All 120 exercises, technical cues, load parameters, and SVG/WebP vector illustrations were authored from scratch (clean-room) under the MIT license.',
  'licenses.ossTitle': 'Core dependencies',
  'licenses.ossNote':
    'Expo, React Native, Drizzle ORM, NativeWind, Zustand, Lucide Icons, React Native SVG, and React Native Body Highlighter under their respective MIT / Apache-2.0 / ISC licenses.',
};

export const MUSCLE_NAMES_EN: Record<string, string> = {
  abdominals: 'Abdominals',
  abs: 'Abdominals',
  abductors: 'Abductors',
  adductors: 'Adductors',
  biceps: 'Biceps',
  calves: 'Calves',
  chest: 'Chest',
  forearms: 'Forearms',
  glutes: 'Glutes',
  gluteal: 'Glutes',
  hamstrings: 'Hamstrings',
  lats: 'Lats',
  'lower back': 'Lower Back',
  'lower-back': 'Lower Back',
  'middle back': 'Upper/Mid Back',
  'upper-back': 'Upper/Mid Back',
  neck: 'Neck',
  quadriceps: 'Quadriceps',
  shoulders: 'Shoulders',
  deltoids: 'Shoulders',
  traps: 'Traps',
  trapezius: 'Traps',
  triceps: 'Triceps',
  tibialis: 'Tibialis',
  knees: 'Knees',
};

const EQUIPMENT_LABELS: Record<string, { es: string; en: string }> = {
  barbell: { es: 'Barra', en: 'Barbell' },
  dumbbell: { es: 'Mancuernas', en: 'Dumbbells' },
  machine: { es: 'Máquina', en: 'Machine' },
  cable: { es: 'Polea', en: 'Cable' },
  'body only': { es: 'Peso corporal', en: 'Bodyweight' },
  'e-z curl bar': { es: 'Barra Z', en: 'EZ-Bar' },
  kettlebells: { es: 'Kettlebell', en: 'Kettlebell' },
  bands: { es: 'Bandas', en: 'Bands' },
  other: { es: 'Otro', en: 'Other' },
};

const CATEGORY_LABELS: Record<string, { es: string; en: string }> = {
  strength: { es: 'Fuerza', en: 'Strength' },
  cardio: { es: 'Cardio', en: 'Cardio' },
  stretching: { es: 'Movilidad', en: 'Mobility' },
};

const LEVEL_LABELS: Record<string, { es: string; en: string }> = {
  beginner: { es: 'Principiante', en: 'Beginner' },
  intermediate: { es: 'Intermedio', en: 'Intermediate' },
  expert: { es: 'Avanzado', en: 'Advanced' },
};

const TRACKING_LABELS: Record<string, { es: string; en: string }> = {
  weight_reps: { es: 'Carga × Reps', en: 'Weight × Reps' },
  bodyweight_reps: { es: 'Peso corporal × Reps', en: 'Bodyweight × Reps' },
  assisted_bodyweight: { es: 'Asistido × Reps', en: 'Assisted × Reps' },
  duration: { es: 'Duración (s)', en: 'Duration (s)' },
};

const PATTERN_LABELS: Record<string, { es: string; en: string }> = {
  push_horizontal: { es: 'Empuje horizontal', en: 'Horizontal Push' },
  push_vertical: { es: 'Empuje vertical', en: 'Vertical Push' },
  pull_horizontal: { es: 'Tracción horizontal', en: 'Horizontal Pull' },
  pull_vertical: { es: 'Tracción vertical', en: 'Vertical Pull' },
  hinge: { es: 'Bisagra de cadera', en: 'Hip Hinge' },
  squat: { es: 'Sentadilla / Rodilla', en: 'Squat / Knee-dominant' },
  isolation_upper: { es: 'Aislamiento superior', en: 'Upper Isolation' },
  isolation_lower: { es: 'Aislamiento inferior', en: 'Lower Isolation' },
  core: { es: 'Core / Estabilidad', en: 'Core / Stability' },
  cardio: { es: 'Aeróbico / Cardio', en: 'Aerobic / Cardio' },
};

export function translate(
  lang: AppLanguage,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = lang === 'en' ? en : es;
  let text: string = dict[key] ?? es[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
    }
  }
  return text;
}

export function getExerciseName(
  ex: { name?: string | null; name_es: string },
  lang: AppLanguage
): string {
  if (lang === 'en' && ex.name && ex.name.trim().length > 0) {
    return ex.name;
  }
  return ex.name_es;
}

export function getMuscleName(
  idOrSlug: string,
  nameEs: string,
  lang: AppLanguage
): string {
  if (lang === 'en') {
    return MUSCLE_NAMES_EN[idOrSlug.toLowerCase()] ?? nameEs;
  }
  return nameEs;
}

export function getEquipmentLabel(
  equipment: string | null | undefined,
  lang: AppLanguage
): string {
  if (!equipment) return lang === 'en' ? 'Bodyweight' : 'Peso corporal';
  const entry = EQUIPMENT_LABELS[equipment.toLowerCase()];
  return entry ? entry[lang] : equipment;
}

export function getCategoryLabel(category: string, lang: AppLanguage): string {
  const entry = CATEGORY_LABELS[category.toLowerCase()];
  return entry ? entry[lang] : category;
}

export function getLevelLabel(level: string, lang: AppLanguage): string {
  const entry = LEVEL_LABELS[level.toLowerCase()];
  return entry ? entry[lang] : level;
}

export function getTrackingTypeLabel(
  trackingType: string,
  lang: AppLanguage
): string {
  const entry = TRACKING_LABELS[trackingType.toLowerCase()];
  return entry ? entry[lang] : trackingType;
}

export function getMovementPatternLabel(
  pattern: string,
  lang: AppLanguage
): string {
  const entry = PATTERN_LABELS[pattern.toLowerCase()];
  return entry ? entry[lang] : pattern;
}
