/**
 * Tipos e interfaces para los modelos de Sequelize
 */
// User Model
export interface UserAttributes {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'profesor' | 'estudiante';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserCreationAttributes extends Omit<UserAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Course Model
export interface CourseAttributes {
  id: string;
  titulo: string;
  descripcion: string;
  imagen_url: string | null;
  nivel: 'basico' | 'intermedio' | 'avanzado';
  tipo_contenido: 'video' | 'texto';
  video_url: string | null;
  profesor_id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CourseCreationAttributes extends Omit<CourseAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Unit Model
export interface UnitAttributes {
  id: string;
  titulo: string;
  orden: number;
  course_id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UnitCreationAttributes extends Omit<UnitAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Lesson Model
export interface LessonAttributes {
  id: string;
  titulo: string;
  tipo: string;
  contenido: string;
  duracion: string;
  orden: number;
  unit_id: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LessonCreationAttributes extends Omit<LessonAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// LessonContent Model
export interface LessonContentAttributes {
  id: string;
  lesson_id: string;
  content: string;
  order: number;
  created_by: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LessonContentCreationAttributes extends Omit<LessonContentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Exercise Model
export type ExerciseType = 'multiple_choice' | 'true_false' | 'fill_blank' | 'numeric' | 'equation' | 'graph';
export type MathTopic = 'aritmetica' | 'geometria' | 'fracciones' | 'medidas' | 'numeracion' | 'problemas' | 
                        'funciones' | 'trigonometria' | 'geometria_analitica' | 'logaritmos' | 'matrices' | 
                        'vectores' | 'limites' | 'derivadas';
export type DifficultyLevel = 'basico' | 'facil' | 'intermedio' | 'medio' | 'avanzado' | 'dificil';

export interface ExerciseAttributes {
  id: string;
  title: string;
  description: string;
  type: ExerciseType;
  topic: MathTopic;
  difficulty: DifficultyLevel;
  difficulty_new?: 'easy' | 'medium' | 'advanced'; // New standardized difficulty
  instructionText?: string; // New field for exercise guidance
  answerType?: 'numeric' | 'alphanumeric' | 'multiple-choice'; // New field for answer format
  question: string;
  options: any; // JSON
  correctAnswer: string;
  explanation: string;
  points: number;
  timeLimit: number | null;
  hints: any | null; // JSON
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ExerciseCreationAttributes extends Omit<ExerciseAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Enrollment Model
export interface EnrollmentAttributes {
  id: string;
  user_id: string;
  course_id: string;
  progreso: number;
  estado: 'en_progreso' | 'completado' | 'abandonado';
  enrolled_at: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EnrollmentCreationAttributes extends Omit<EnrollmentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// LessonProgress Model
export interface LessonProgressAttributes {
  id: string;
  user_id: string;
  lesson_id: string;
  completado: boolean;
  completed_at: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LessonProgressCreationAttributes extends Omit<LessonProgressAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// ExerciseAttempt Model
export interface ExerciseAttemptAttributes {
  id: string;
  user_id: string;
  exercise_id: string;
  respuesta: string;
  es_correcto: boolean;
  puntos_obtenidos: number;
  tiempo_usado: number | null;
  attempted_at: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ExerciseAttemptCreationAttributes extends Omit<ExerciseAttemptAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Settings Model
export type SettingType = 'string' | 'number' | 'boolean' | 'json';
export type SettingCategory = 'general' | 'limits' | 'notifications';

export interface SettingsAttributes {
  id: string;
  key: string;
  value: string;
  type: SettingType;
  description: string;
  category: SettingCategory;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SettingsCreationAttributes extends Omit<SettingsAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

// Report Types
export interface StudentReport {
  id: string;
  name: string;
  email: string;
  overallProgress: number;
  averageGrade: number;
  exercisesCompleted: number;
  averageStudyTime: number; // in minutes
  coursesEnrolled: number;
  lastActivity: Date | null;
}

export interface CourseReport {
  id: string;
  title: string;
  nivel: string;
  enrollmentCount: number;
  completionRate: number;
  averageGrade: number;
  activeStudents: number;
  progressDistribution: {
    '0-25': number;
    '26-50': number;
    '51-75': number;
    '76-100': number;
  };
}

export interface ExerciseReport {
  id: string;
  title: string;
  topic: string;
  difficulty: string;
  attemptCount: number;
  successRate: number;
  averageTime: number; // in seconds
  uniqueUsers: number;
}

export interface OverviewStats {
  activeUsersLast7Days: number;
  exercisesCompletedLastMonth: number;
  averageCourseCompletionRate: number;
  newRegistrationsPerWeek: Array<{
    week: string;
    count: number;
  }>;
  totalUsers: number;
  totalCourses: number;
  totalExercises: number;
}

export interface StudentReportFilters {
  courseId?: string;
  sortBy?: 'name' | 'overallProgress' | 'averageGrade' | 'exercisesCompleted' | 'averageStudyTime';
  order?: 'ASC' | 'DESC';
}

export interface ProgressDistribution {
  '0-25': number;
  '26-50': number;
  '51-75': number;
  '76-100': number;
}

export interface SettingUpdate {
  key: string;
  value: any;
}

export interface ExportMetadata {
  generatedAt: Date;
  filters?: Record<string, any>;
  type: string;
}
