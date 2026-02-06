import { ExerciseAttempt, Exercise, User } from '../models';

/**
 * Seed de intentos de ejercicios
 */
export async function seedAttempts() {
  console.log('🎯 Seeding exercise attempts...');

  const estudiante = await User.findOne({ where: { email: 'estudiante@mathlearn.com' } });
  
  if (!estudiante) {
    console.log('   ⚠️  Student user not found, skipping attempts seeding');
    return;
  }

  // Obtener algunos ejercicios
  const ejercicios = await Exercise.findAll({ limit: 8 });

  if (ejercicios.length === 0) {
    console.log('   ⚠️  No exercises found, skipping attempts seeding');
    return;
  }

  // Crear intentos variados (algunos correctos, algunos incorrectos)
  const attemptsData = [
    // Intento correcto
    {
      exerciseId: 0,
      es_correcto: true,
      respuesta: '13',
      tiempo_usado: 45,
      puntos_obtenidos: 10,
    },
    // Intento incorrecto
    {
      exerciseId: 1,
      es_correcto: false,
      respuesta: 'Todos los reales',
      tiempo_usado: 120,
      puntos_obtenidos: 0,
    },
    // Intento correcto
    {
      exerciseId: 2,
      es_correcto: true,
      respuesta: '1/2',
      tiempo_usado: 30,
      puntos_obtenidos: 10,
    },
    // Intento correcto
    {
      exerciseId: 3,
      es_correcto: true,
      respuesta: 'Verdadero',
      tiempo_usado: 60,
      puntos_obtenidos: 15,
    },
    // Intento incorrecto
    {
      exerciseId: 4,
      es_correcto: false,
      respuesta: '4',
      tiempo_usado: 180,
      puntos_obtenidos: 0,
    },
    // Intento correcto
    {
      exerciseId: 5,
      es_correcto: true,
      respuesta: '2',
      tiempo_usado: 90,
      puntos_obtenidos: 15,
    },
    // Intento correcto
    {
      exerciseId: 6,
      es_correcto: true,
      respuesta: '6',
      tiempo_usado: 150,
      puntos_obtenidos: 25,
    },
    // Intento correcto
    {
      exerciseId: 7,
      es_correcto: true,
      respuesta: '100',
      tiempo_usado: 75,
      puntos_obtenidos: 20,
    },
  ];

  let createdCount = 0;
  for (const attemptData of attemptsData) {
    if (attemptData.exerciseId >= ejercicios.length) continue;

    const ejercicio = ejercicios[attemptData.exerciseId];
    
    const existingAttempt = await ExerciseAttempt.findOne({
      where: {
        user_id: estudiante.id,
        exercise_id: ejercicio.id,
      },
    });

    if (!existingAttempt) {
      await ExerciseAttempt.create({
        user_id: estudiante.id,
        exercise_id: ejercicio.id,
        es_correcto: attemptData.es_correcto,
        respuesta: attemptData.respuesta,
        tiempo_usado: attemptData.tiempo_usado,
        puntos_obtenidos: attemptData.puntos_obtenidos,
        attempted_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Últimos 7 días
      });
      createdCount++;
    }
  }

  if (createdCount > 0) {
    console.log(`   ✅ Created ${createdCount} exercise attempts`);
  } else {
    console.log(`   ℹ️  Exercise attempts already exist`);
  }

  console.log(`   📊 Total attempts: ${await ExerciseAttempt.count()}`);
}
