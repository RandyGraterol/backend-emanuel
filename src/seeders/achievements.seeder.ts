import { Achievement } from '../models';

/**
 * Seed de logros (achievements)
 * Crea más de 100 logros únicos con diferentes criterios
 */
export async function seedAchievements() {
  console.log('🏆 Seeding achievements...');

  type AchievementSeedData = {
    name: string;
    description: string;
    criteriaType: 'completion_count' | 'accuracy' | 'speed' | 'streak';
    criteriaThreshold: number;
    criteriaDifficulty: 'easy' | 'medium' | 'advanced' | null;
    iconUrl: string;
  };

  const achievements: AchievementSeedData[] = [
    // ============================================
    // LOGROS DE CONTEO DE COMPLETACIÓN (completion_count)
    // ============================================
    
    // Logros generales de completación
    {
      name: 'Primer Paso',
      description: 'Completa tu primer ejercicio',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1,
      criteriaDifficulty: null,
      iconUrl: '/icons/first-step.svg',
    },
    {
      name: 'Aprendiz Dedicado',
      description: 'Completa 5 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: null,
      iconUrl: '/icons/dedicated-learner.svg',
    },
    {
      name: 'Estudiante Comprometido',
      description: 'Completa 10 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: null,
      iconUrl: '/icons/committed-student.svg',
    },
    {
      name: 'Matemático en Entrenamiento',
      description: 'Completa 25 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 25,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-trainee.svg',
    },
    {
      name: 'Maestro de Números',
      description: 'Completa 50 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 50,
      criteriaDifficulty: null,
      iconUrl: '/icons/number-master.svg',
    },
    {
      name: 'Centurión Matemático',
      description: 'Completa 100 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-centurion.svg',
    },
    {
      name: 'Leyenda de las Matemáticas',
      description: 'Completa 200 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 200,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-legend.svg',
    },
    {
      name: 'Genio Matemático',
      description: 'Completa 500 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 500,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-genius.svg',
    },
    {
      name: 'Maestro Supremo',
      description: 'Completa 1000 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1000,
      criteriaDifficulty: null,
      iconUrl: '/icons/supreme-master.svg',
    },

    // Logros por dificultad - Fácil
    {
      name: 'Explorador Novato',
      description: 'Completa 5 ejercicios fáciles',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/novice-explorer.svg',
    },
    {
      name: 'Dominador de Básicos',
      description: 'Completa 10 ejercicios fáciles',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/basics-master.svg',
    },
    {
      name: 'Experto en Fundamentos',
      description: 'Completa 25 ejercicios fáciles',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 25,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/fundamentals-expert.svg',
    },
    {
      name: 'Campeón de lo Simple',
      description: 'Completa 50 ejercicios fáciles',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 50,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/simple-champion.svg',
    },
    {
      name: 'Rey de los Básicos',
      description: 'Completa 100 ejercicios fáciles',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/basics-king.svg',
    },

    // Logros por dificultad - Medio
    {
      name: 'Desafiante Intermedio',
      description: 'Completa 5 ejercicios de dificultad media',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/intermediate-challenger.svg',
    },
    {
      name: 'Guerrero del Medio',
      description: 'Completa 10 ejercicios de dificultad media',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/medium-warrior.svg',
    },
    {
      name: 'Conquistador Intermedio',
      description: 'Completa 25 ejercicios de dificultad media',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 25,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/intermediate-conqueror.svg',
    },
    {
      name: 'Maestro del Equilibrio',
      description: 'Completa 50 ejercicios de dificultad media',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 50,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/balance-master.svg',
    },
    {
      name: 'Emperador Intermedio',
      description: 'Completa 100 ejercicios de dificultad media',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/intermediate-emperor.svg',
    },

    // Logros por dificultad - Avanzado
    {
      name: 'Valiente Avanzado',
      description: 'Completa 5 ejercicios avanzados',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/advanced-brave.svg',
    },
    {
      name: 'Desafiador de Élite',
      description: 'Completa 10 ejercicios avanzados',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/elite-challenger.svg',
    },
    {
      name: 'Conquistador Avanzado',
      description: 'Completa 25 ejercicios avanzados',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 25,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/advanced-conqueror.svg',
    },
    {
      name: 'Titán Matemático',
      description: 'Completa 50 ejercicios avanzados',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 50,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/math-titan.svg',
    },
    {
      name: 'Dios de las Matemáticas',
      description: 'Completa 100 ejercicios avanzados',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/math-god.svg',
    },

    // ============================================
    // LOGROS DE PRECISIÓN (accuracy)
    // ============================================
    
    // Logros generales de precisión
    {
      name: 'Apuntador Preciso',
      description: 'Alcanza 80% de precisión en 10 ejercicios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 80,
      criteriaDifficulty: null,
      iconUrl: '/icons/precise-shooter.svg',
    },
    {
      name: 'Tirador Experto',
      description: 'Alcanza 85% de precisión en 10 ejercicios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 85,
      criteriaDifficulty: null,
      iconUrl: '/icons/expert-shooter.svg',
    },
    {
      name: 'Maestro de la Precisión',
      description: 'Alcanza 90% de precisión en 10 ejercicios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 90,
      criteriaDifficulty: null,
      iconUrl: '/icons/precision-master.svg',
    },
    {
      name: 'Francotirador Matemático',
      description: 'Alcanza 95% de precisión en 10 ejercicios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 95,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-sniper.svg',
    },
    {
      name: 'Perfeccionista',
      description: 'Alcanza 100% de precisión en 10 ejercicios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: null,
      iconUrl: '/icons/perfectionist.svg',
    },

    // Precisión por dificultad - Fácil
    {
      name: 'Preciso en lo Básico',
      description: 'Alcanza 90% de precisión en 10 ejercicios fáciles',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 90,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/basic-precise.svg',
    },
    {
      name: 'Perfecto en lo Simple',
      description: 'Alcanza 100% de precisión en 10 ejercicios fáciles',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/simple-perfect.svg',
    },

    // Precisión por dificultad - Medio
    {
      name: 'Preciso en el Medio',
      description: 'Alcanza 85% de precisión en 10 ejercicios medios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 85,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/medium-precise.svg',
    },
    {
      name: 'Maestro del Equilibrio Perfecto',
      description: 'Alcanza 90% de precisión en 10 ejercicios medios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 90,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/perfect-balance-master.svg',
    },
    {
      name: 'Perfecto en el Medio',
      description: 'Alcanza 100% de precisión en 10 ejercicios medios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/medium-perfect.svg',
    },

    // Precisión por dificultad - Avanzado
    {
      name: 'Preciso en lo Difícil',
      description: 'Alcanza 80% de precisión en 10 ejercicios avanzados',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 80,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/difficult-precise.svg',
    },
    {
      name: 'Experto en Desafíos',
      description: 'Alcanza 85% de precisión en 10 ejercicios avanzados',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 85,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/challenge-expert.svg',
    },
    {
      name: 'Maestro de lo Complejo',
      description: 'Alcanza 90% de precisión en 10 ejercicios avanzados',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 90,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/complex-master.svg',
    },
    {
      name: 'Perfecto en lo Avanzado',
      description: 'Alcanza 100% de precisión en 10 ejercicios avanzados',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/advanced-perfect.svg',
    },

    // ============================================
    // LOGROS DE VELOCIDAD (speed)
    // ============================================
    
    // Logros generales de velocidad
    {
      name: 'Rápido como el Rayo',
      description: 'Completa un ejercicio en menos de 60 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 60,
      criteriaDifficulty: null,
      iconUrl: '/icons/lightning-fast.svg',
    },
    {
      name: 'Velocista Matemático',
      description: 'Completa un ejercicio en menos de 45 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 45,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-sprinter.svg',
    },
    {
      name: 'Supersónico',
      description: 'Completa un ejercicio en menos de 30 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: null,
      iconUrl: '/icons/supersonic.svg',
    },
    {
      name: 'Flash Matemático',
      description: 'Completa un ejercicio en menos de 20 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 20,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-flash.svg',
    },
    {
      name: 'Velocidad de la Luz',
      description: 'Completa un ejercicio en menos de 10 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: null,
      iconUrl: '/icons/light-speed.svg',
    },

    // Velocidad por dificultad - Fácil
    {
      name: 'Rápido en lo Básico',
      description: 'Completa un ejercicio fácil en menos de 30 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/basic-fast.svg',
    },
    {
      name: 'Relámpago Básico',
      description: 'Completa un ejercicio fácil en menos de 15 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 15,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/basic-lightning.svg',
    },
    {
      name: 'Instantáneo en lo Simple',
      description: 'Completa un ejercicio fácil en menos de 10 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/simple-instant.svg',
    },

    // Velocidad por dificultad - Medio
    {
      name: 'Veloz en el Medio',
      description: 'Completa un ejercicio medio en menos de 45 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 45,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/medium-fast.svg',
    },
    {
      name: 'Relámpago Intermedio',
      description: 'Completa un ejercicio medio en menos de 30 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/intermediate-lightning.svg',
    },
    {
      name: 'Rayo del Equilibrio',
      description: 'Completa un ejercicio medio en menos de 20 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 20,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/balance-bolt.svg',
    },

    // Velocidad por dificultad - Avanzado
    {
      name: 'Rápido en lo Complejo',
      description: 'Completa un ejercicio avanzado en menos de 60 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 60,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/complex-fast.svg',
    },
    {
      name: 'Veloz en lo Difícil',
      description: 'Completa un ejercicio avanzado en menos de 45 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 45,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/difficult-fast.svg',
    },
    {
      name: 'Relámpago Avanzado',
      description: 'Completa un ejercicio avanzado en menos de 30 segundos',
      criteriaType: 'speed' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/advanced-lightning.svg',
    },

    // ============================================
    // LOGROS DE RACHA (streak)
    // ============================================
    
    // Logros de racha diaria
    {
      name: 'Constante',
      description: 'Completa ejercicios durante 3 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 3,
      criteriaDifficulty: null,
      iconUrl: '/icons/consistent.svg',
    },
    {
      name: 'Dedicado Semanal',
      description: 'Completa ejercicios durante 7 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 7,
      criteriaDifficulty: null,
      iconUrl: '/icons/weekly-dedicated.svg',
    },
    {
      name: 'Guerrero de Dos Semanas',
      description: 'Completa ejercicios durante 14 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 14,
      criteriaDifficulty: null,
      iconUrl: '/icons/two-week-warrior.svg',
    },
    {
      name: 'Campeón Mensual',
      description: 'Completa ejercicios durante 30 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: null,
      iconUrl: '/icons/monthly-champion.svg',
    },
    {
      name: 'Leyenda de la Constancia',
      description: 'Completa ejercicios durante 60 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 60,
      criteriaDifficulty: null,
      iconUrl: '/icons/consistency-legend.svg',
    },
    {
      name: 'Maestro de la Disciplina',
      description: 'Completa ejercicios durante 90 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 90,
      criteriaDifficulty: null,
      iconUrl: '/icons/discipline-master.svg',
    },
    {
      name: 'Titán de la Perseverancia',
      description: 'Completa ejercicios durante 180 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 180,
      criteriaDifficulty: null,
      iconUrl: '/icons/perseverance-titan.svg',
    },
    {
      name: 'Inmortal Matemático',
      description: 'Completa ejercicios durante 365 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 365,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-immortal.svg',
    },

    // Rachas por dificultad - Fácil
    {
      name: 'Racha Básica',
      description: 'Completa ejercicios fáciles durante 5 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/basic-streak.svg',
    },
    {
      name: 'Constante en lo Simple',
      description: 'Completa ejercicios fáciles durante 10 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/simple-consistent.svg',
    },
    {
      name: 'Maestro de Fundamentos Diarios',
      description: 'Completa ejercicios fáciles durante 30 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: 'easy',
      iconUrl: '/icons/daily-fundamentals-master.svg',
    },

    // Rachas por dificultad - Medio
    {
      name: 'Racha Intermedia',
      description: 'Completa ejercicios medios durante 5 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/intermediate-streak.svg',
    },
    {
      name: 'Constante en el Medio',
      description: 'Completa ejercicios medios durante 10 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/medium-consistent.svg',
    },
    {
      name: 'Guerrero del Equilibrio Diario',
      description: 'Completa ejercicios medios durante 30 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: 'medium',
      iconUrl: '/icons/daily-balance-warrior.svg',
    },

    // Rachas por dificultad - Avanzado
    {
      name: 'Racha Avanzada',
      description: 'Completa ejercicios avanzados durante 3 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 3,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/advanced-streak.svg',
    },
    {
      name: 'Constante en lo Complejo',
      description: 'Completa ejercicios avanzados durante 7 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 7,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/complex-consistent.svg',
    },
    {
      name: 'Titán de Desafíos Diarios',
      description: 'Completa ejercicios avanzados durante 14 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 14,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/daily-challenge-titan.svg',
    },
    {
      name: 'Leyenda de lo Difícil',
      description: 'Completa ejercicios avanzados durante 30 días consecutivos',
      criteriaType: 'streak' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/difficult-legend.svg',
    },

    // ============================================
    // LOGROS ESPECIALES Y CREATIVOS
    // ============================================
    
    // Logros de variedad
    {
      name: 'Explorador Versátil',
      description: 'Completa al menos 5 ejercicios de cada dificultad',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 15,
      criteriaDifficulty: null,
      iconUrl: '/icons/versatile-explorer.svg',
    },
    {
      name: 'Maestro Equilibrado',
      description: 'Completa al menos 20 ejercicios de cada dificultad',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 60,
      criteriaDifficulty: null,
      iconUrl: '/icons/balanced-master.svg',
    },

    // Logros de madrugador
    {
      name: 'Madrugador Matemático',
      description: 'Completa 10 ejercicios antes de las 8 AM',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: null,
      iconUrl: '/icons/early-bird-math.svg',
    },

    // Logros de noche
    {
      name: 'Búho Nocturno',
      description: 'Completa 10 ejercicios después de las 10 PM',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: null,
      iconUrl: '/icons/night-owl.svg',
    },

    // Logros de fin de semana
    {
      name: 'Guerrero de Fin de Semana',
      description: 'Completa 20 ejercicios en fines de semana',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 20,
      criteriaDifficulty: null,
      iconUrl: '/icons/weekend-warrior.svg',
    },

    // Logros de sesión intensa
    {
      name: 'Maratonista',
      description: 'Completa 10 ejercicios en una sola sesión',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 10,
      criteriaDifficulty: null,
      iconUrl: '/icons/marathoner.svg',
    },
    {
      name: 'Ultra Maratonista',
      description: 'Completa 25 ejercicios en una sola sesión',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 25,
      criteriaDifficulty: null,
      iconUrl: '/icons/ultra-marathoner.svg',
    },
    {
      name: 'Máquina Imparable',
      description: 'Completa 50 ejercicios en una sola sesión',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 50,
      criteriaDifficulty: null,
      iconUrl: '/icons/unstoppable-machine.svg',
    },

    // Logros de mejora
    {
      name: 'En Ascenso',
      description: 'Mejora tu precisión en 10% en una semana',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 75,
      criteriaDifficulty: null,
      iconUrl: '/icons/rising-star.svg',
    },
    {
      name: 'Superación Personal',
      description: 'Mejora tu velocidad promedio en 20% en una semana',
      criteriaType: 'speed' as const,
      criteriaThreshold: 50,
      criteriaDifficulty: null,
      iconUrl: '/icons/self-improvement.svg',
    },

    // Logros de primer intento
    {
      name: 'Primera Vez Perfecto',
      description: 'Completa 5 ejercicios correctamente en el primer intento',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: null,
      iconUrl: '/icons/first-time-perfect.svg',
    },

    // Logros de recuperación
    {
      name: 'Fénix Matemático',
      description: 'Vuelve después de 7 días de inactividad y completa 5 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-phoenix.svg',
    },

    // Logros de diversidad de temas
    {
      name: 'Polímata Matemático',
      description: 'Completa ejercicios de al menos 5 temas diferentes',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 25,
      criteriaDifficulty: null,
      iconUrl: '/icons/math-polymath.svg',
    },

    // Logros de ayuda comunitaria
    {
      name: 'Mentor Novato',
      description: 'Ayuda a otros estudiantes respondiendo preguntas',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: null,
      iconUrl: '/icons/novice-mentor.svg',
    },

    // Logros de desafío personal
    {
      name: 'Retador',
      description: 'Intenta un ejercicio avanzado siendo nuevo',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/challenger.svg',
    },

    // Logros de persistencia
    {
      name: 'Nunca se Rinde',
      description: 'Completa un ejercicio después de 5 intentos fallidos',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1,
      criteriaDifficulty: null,
      iconUrl: '/icons/never-gives-up.svg',
    },

    // Logros de velocidad sostenida
    {
      name: 'Velocista Consistente',
      description: 'Completa 10 ejercicios en menos de 60 segundos cada uno',
      criteriaType: 'speed' as const,
      criteriaThreshold: 60,
      criteriaDifficulty: null,
      iconUrl: '/icons/consistent-sprinter.svg',
    },

    // Logros de precisión sostenida
    {
      name: 'Precisión Inquebrantable',
      description: 'Mantén 95% de precisión durante 20 ejercicios',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 95,
      criteriaDifficulty: null,
      iconUrl: '/icons/unwavering-precision.svg',
    },

    // Logros de combinación
    {
      name: 'Triple Amenaza',
      description: 'Completa ejercicios con alta precisión, velocidad y racha',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 30,
      criteriaDifficulty: null,
      iconUrl: '/icons/triple-threat.svg',
    },

    // Logros de inicio
    {
      name: 'Bienvenido a Bordo',
      description: 'Completa tu perfil y primer ejercicio',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1,
      criteriaDifficulty: null,
      iconUrl: '/icons/welcome-aboard.svg',
    },

    // Logros de exploración
    {
      name: 'Explorador Curioso',
      description: 'Visita todas las secciones de la plataforma',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1,
      criteriaDifficulty: null,
      iconUrl: '/icons/curious-explorer.svg',
    },

    // Logros de tiempo total
    {
      name: 'Dedicación de Hierro',
      description: 'Acumula 10 horas de práctica',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 120,
      criteriaDifficulty: null,
      iconUrl: '/icons/iron-dedication.svg',
    },
    {
      name: 'Dedicación de Bronce',
      description: 'Acumula 25 horas de práctica',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 300,
      criteriaDifficulty: null,
      iconUrl: '/icons/bronze-dedication.svg',
    },
    {
      name: 'Dedicación de Plata',
      description: 'Acumula 50 horas de práctica',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 600,
      criteriaDifficulty: null,
      iconUrl: '/icons/silver-dedication.svg',
    },
    {
      name: 'Dedicación de Oro',
      description: 'Acumula 100 horas de práctica',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 1200,
      criteriaDifficulty: null,
      iconUrl: '/icons/gold-dedication.svg',
    },
    {
      name: 'Dedicación de Platino',
      description: 'Acumula 200 horas de práctica',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 2400,
      criteriaDifficulty: null,
      iconUrl: '/icons/platinum-dedication.svg',
    },
    {
      name: 'Dedicación de Diamante',
      description: 'Acumula 500 horas de práctica',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 6000,
      criteriaDifficulty: null,
      iconUrl: '/icons/diamond-dedication.svg',
    },

    // Logros de hitos especiales
    {
      name: 'Número Mágico',
      description: 'Completa exactamente 42 ejercicios',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 42,
      criteriaDifficulty: null,
      iconUrl: '/icons/magic-number.svg',
    },
    {
      name: 'Centenario',
      description: 'Completa tu ejercicio número 100',
      criteriaType: 'completion_count' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: null,
      iconUrl: '/icons/centennial.svg',
    },

    // Logros de desafío extremo
    {
      name: 'Desafío Extremo',
      description: 'Completa 10 ejercicios avanzados con 100% de precisión',
      criteriaType: 'accuracy' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: 'advanced',
      iconUrl: '/icons/extreme-challenge.svg',
    },

    // Logros de velocidad extrema
    {
      name: 'Velocidad Extrema',
      description: 'Completa 5 ejercicios en menos de 5 segundos cada uno',
      criteriaType: 'speed' as const,
      criteriaThreshold: 5,
      criteriaDifficulty: null,
      iconUrl: '/icons/extreme-speed.svg',
    },

    // Logros de racha extrema
    {
      name: 'Racha Legendaria',
      description: 'Mantén una racha de 100 días',
      criteriaType: 'streak' as const,
      criteriaThreshold: 100,
      criteriaDifficulty: null,
      iconUrl: '/icons/legendary-streak.svg',
    },
  ];

  // Crear logros en la base de datos
  let createdCount = 0;
  let existingCount = 0;

  for (const achievementData of achievements) {
    const existing = await Achievement.findOne({
      where: { name: achievementData.name },
    });

    if (!existing) {
      await Achievement.create(achievementData);
      createdCount++;
      console.log(`   ✅ Achievement created: ${achievementData.name}`);
    } else {
      existingCount++;
      console.log(`   ℹ️  Achievement already exists: ${achievementData.name}`);
    }
  }

  const totalAchievements = await Achievement.count();
  console.log(`\n   📊 Total achievements in database: ${totalAchievements}`);
  console.log(`   ✨ New achievements created: ${createdCount}`);
  console.log(`   ℹ️  Existing achievements: ${existingCount}`);

  if (totalAchievements >= 100) {
    console.log(`   🎉 SUCCESS: More than 100 achievements created!`);
  } else {
    console.log(`   ⚠️  WARNING: Less than 100 achievements in database`);
  }
}
