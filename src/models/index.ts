/**
 * Archivo central de modelos
 * Define todas las asociaciones entre modelos
 */

import User from './User';
import Course from './Course';
import Unit from './Unit';
import Lesson from './Lesson';
import LessonContent from './LessonContent';
import Exercise from './Exercise';
import Enrollment from './Enrollment';
import LessonProgress from './LessonProgress';
import ExerciseAttempt from './ExerciseAttempt';
import Settings from './Settings';
import Achievement from './Achievement';
import StudentAchievement from './StudentAchievement';

// ============================================
// Asociaciones User
// ============================================

// User hasMany Courses (como profesor)
User.hasMany(Course, {
  foreignKey: 'profesor_id',
  as: 'courses',
  onDelete: 'CASCADE',
});

Course.belongsTo(User, {
  foreignKey: 'profesor_id',
  as: 'profesor',
});

// User belongsToMany Courses (a través de Enrollments)
User.belongsToMany(Course, {
  through: Enrollment,
  foreignKey: 'user_id',
  otherKey: 'course_id',
  as: 'enrolledCourses',
});

Course.belongsToMany(User, {
  through: Enrollment,
  foreignKey: 'course_id',
  otherKey: 'user_id',
  as: 'students',
});

// User hasMany Enrollments
User.hasMany(Enrollment, {
  foreignKey: 'user_id',
  as: 'enrollments',
  onDelete: 'CASCADE',
});

Enrollment.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// User hasMany LessonProgress
User.hasMany(LessonProgress, {
  foreignKey: 'user_id',
  as: 'lessonProgress',
  onDelete: 'CASCADE',
});

LessonProgress.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// User hasMany Exercises (como creador)
User.hasMany(Exercise, {
  foreignKey: 'createdBy',
  as: 'createdExercises',
  onDelete: 'CASCADE',
});

Exercise.belongsTo(User, {
  foreignKey: 'createdBy',
  as: 'creator',
});

// User hasMany ExerciseAttempts
User.hasMany(ExerciseAttempt, {
  foreignKey: 'user_id',
  as: 'exerciseAttempts',
  onDelete: 'CASCADE',
});

ExerciseAttempt.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// ============================================
// Asociaciones Course
// ============================================

// Course hasMany Units
Course.hasMany(Unit, {
  foreignKey: 'course_id',
  as: 'units',
  onDelete: 'CASCADE',
});

Unit.belongsTo(Course, {
  foreignKey: 'course_id',
  as: 'course',
});

// Course hasMany Enrollments
Course.hasMany(Enrollment, {
  foreignKey: 'course_id',
  as: 'enrollments',
  onDelete: 'CASCADE',
});

Enrollment.belongsTo(Course, {
  foreignKey: 'course_id',
  as: 'course',
});

// ============================================
// Asociaciones Unit
// ============================================

// Unit hasMany Lessons
Unit.hasMany(Lesson, {
  foreignKey: 'unit_id',
  as: 'lessons',
  onDelete: 'CASCADE',
});

Lesson.belongsTo(Unit, {
  foreignKey: 'unit_id',
  as: 'unit',
});

// ============================================
// Asociaciones Lesson
// ============================================

// Lesson hasMany LessonContent
Lesson.hasMany(LessonContent, {
  foreignKey: 'lesson_id',
  as: 'contents',
  onDelete: 'CASCADE',
});

LessonContent.belongsTo(Lesson, {
  foreignKey: 'lesson_id',
  as: 'lesson',
});

// User hasMany LessonContent (as creator)
User.hasMany(LessonContent, {
  foreignKey: 'created_by',
  as: 'createdLessonContents',
  onDelete: 'CASCADE',
});

LessonContent.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator',
});

// Lesson hasMany LessonProgress
Lesson.hasMany(LessonProgress, {
  foreignKey: 'lesson_id',
  as: 'progress',
  onDelete: 'CASCADE',
});

LessonProgress.belongsTo(Lesson, {
  foreignKey: 'lesson_id',
  as: 'lesson',
});

// ============================================
// Asociaciones Exercise
// ============================================

// Exercise hasMany ExerciseAttempts
Exercise.hasMany(ExerciseAttempt, {
  foreignKey: 'exercise_id',
  as: 'attempts',
  onDelete: 'CASCADE',
});

ExerciseAttempt.belongsTo(Exercise, {
  foreignKey: 'exercise_id',
  as: 'exercise',
});

// ============================================
// Asociaciones Achievement
// ============================================

// User hasMany StudentAchievements
User.hasMany(StudentAchievement, {
  foreignKey: 'student_id',
  as: 'studentAchievements',
  onDelete: 'CASCADE',
});

StudentAchievement.belongsTo(User, {
  foreignKey: 'student_id',
  as: 'student',
});

// Achievement hasMany StudentAchievements
Achievement.hasMany(StudentAchievement, {
  foreignKey: 'achievement_id',
  as: 'studentAchievements',
  onDelete: 'CASCADE',
});

StudentAchievement.belongsTo(Achievement, {
  foreignKey: 'achievement_id',
  as: 'achievement',
});

// User belongsToMany Achievements (through StudentAchievements)
User.belongsToMany(Achievement, {
  through: StudentAchievement,
  foreignKey: 'student_id',
  otherKey: 'achievement_id',
  as: 'achievements',
});

Achievement.belongsToMany(User, {
  through: StudentAchievement,
  foreignKey: 'achievement_id',
  otherKey: 'student_id',
  as: 'students',
});

// ============================================
// Exportar todos los modelos
// ============================================

export {
  User,
  Course,
  Unit,
  Lesson,
  LessonContent,
  Exercise,
  Enrollment,
  LessonProgress,
  ExerciseAttempt,
  Settings,
  Achievement,
  StudentAchievement,
};

export default {
  User,
  Course,
  Unit,
  Lesson,
  LessonContent,
  Exercise,
  Enrollment,
  LessonProgress,
  ExerciseAttempt,
  Settings,
  Achievement,
  StudentAchievement,
};
