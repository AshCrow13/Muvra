export type WeightUnit = 'kg' | 'lb';
export type BodyMapGender = 'male' | 'female';
export type AppLanguage = 'es' | 'en';

export type TrackingType =
  | 'weight_reps'
  | 'bodyweight_reps'
  | 'assisted_bodyweight'
  | 'duration';

export type LoadInputMode = 'total' | 'per_dumbbell' | 'per_side';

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

export type SetType = 'warmup' | 'working' | 'dropset' | 'failure';
export type ProgressionRule = 'double' | 'linear' | 'none';
export type MuscleRole = 'primary' | 'secondary';
export type ExerciseForce = 'push' | 'pull' | 'static';
export type ExerciseMechanic = 'compound' | 'isolation';
export type ExerciseLevel = 'beginner' | 'intermediate' | 'expert';
