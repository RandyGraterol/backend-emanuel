import { Exercise, User } from '../models';

/**
 * Seed de ejercicios de ejemplo
 */
export async function seedExercises() {
  console.log('📝 Seeding exercises...');

  // Obtener el usuario admin para asignar como creador
  const admin = await User.findOne({ where: { email: 'admin@mathlearn.com' } });
  
  if (!admin) {
    console.log('   ⚠️  Admin user not found, skipping exercise seeding');
    return;
  }

  const exercises = [
    // Funciones - Básico
    {
      title: 'Evaluación de Función Lineal',
      description: 'Evaluar una función lineal en un punto específico',
      type: 'numeric' as const,
      topic: 'funciones' as const,
      difficulty: 'basico' as const,
      question: 'Si f(x) = 2x + 3, ¿cuál es el valor de f(5)?',
      options: null,
      correctAnswer: '13',
      explanation: 'Para evaluar f(5), sustituimos x por 5: f(5) = 2(5) + 3 = 10 + 3 = 13',
      points: 10,
      timeLimit: 120,
      hints: ['Sustituye x por 5 en la función', 'Primero multiplica 2 × 5', 'Luego suma 3 al resultado'],
      createdBy: admin.id,
    },
    {
      title: 'Dominio de Función',
      description: 'Identificar el dominio de una función',
      type: 'multiple_choice' as const,
      topic: 'funciones' as const,
      difficulty: 'intermedio' as const,
      question: '¿Cuál es el dominio de la función f(x) = 1/(x-2)?',
      options: ['Todos los reales', 'Todos los reales excepto x=2', 'x > 2', 'x < 2'],
      correctAnswer: 'Todos los reales excepto x=2',
      explanation: 'El dominio excluye x=2 porque haría el denominador igual a cero, lo cual no está definido.',
      points: 15,
      timeLimit: 180,
      hints: ['¿Qué valor de x haría el denominador igual a cero?', 'Una división por cero no está definida'],
      createdBy: admin.id,
    },

    // Trigonometría - Básico
    {
      title: 'Valor de Seno',
      description: 'Calcular el valor del seno de un ángulo especial',
      type: 'multiple_choice' as const,
      topic: 'trigonometria' as const,
      difficulty: 'basico' as const,
      question: '¿Cuál es el valor de sen(30°)?',
      options: ['1/2', '√3/2', '1', '√2/2'],
      correctAnswer: '1/2',
      explanation: 'El seno de 30° es uno de los valores especiales: sen(30°) = 1/2',
      points: 10,
      timeLimit: 90,
      hints: ['Recuerda los ángulos especiales: 30°, 45°, 60°', 'sen(30°) es la mitad de sen(90°)'],
      createdBy: admin.id,
    },
    {
      title: 'Identidad Trigonométrica Fundamental',
      description: 'Aplicar la identidad pitagórica',
      type: 'true_false' as const,
      topic: 'trigonometria' as const,
      difficulty: 'intermedio' as const,
      question: '¿Es verdadero que sen²(x) + cos²(x) = 1 para todo x?',
      options: ['Verdadero', 'Falso'],
      correctAnswer: 'Verdadero',
      explanation: 'Esta es la identidad trigonométrica fundamental o identidad pitagórica, válida para cualquier ángulo x.',
      points: 15,
      timeLimit: 120,
      hints: ['Esta es una de las identidades más importantes', 'Se deriva del teorema de Pitágoras'],
      createdBy: admin.id,
    },

    // Geometría Analítica - Intermedio
    {
      title: 'Distancia entre Puntos',
      description: 'Calcular la distancia entre dos puntos en el plano',
      type: 'numeric' as const,
      topic: 'geometria_analitica' as const,
      difficulty: 'intermedio' as const,
      question: '¿Cuál es la distancia entre los puntos A(1,2) y B(4,6)?',
      options: null,
      correctAnswer: '5',
      explanation: 'Usando la fórmula d = √[(x₂-x₁)² + (y₂-y₁)²] = √[(4-1)² + (6-2)²] = √[9 + 16] = √25 = 5',
      points: 20,
      timeLimit: 240,
      hints: ['Usa la fórmula de distancia: d = √[(x₂-x₁)² + (y₂-y₁)²]', 'Calcula (4-1)² y (6-2)²', 'Suma los cuadrados y saca la raíz'],
      createdBy: admin.id,
    },
    {
      title: 'Ecuación de la Recta',
      description: 'Encontrar la pendiente de una recta',
      type: 'numeric' as const,
      topic: 'geometria_analitica' as const,
      difficulty: 'basico' as const,
      question: '¿Cuál es la pendiente de la recta que pasa por (2,3) y (6,11)?',
      options: null,
      correctAnswer: '2',
      explanation: 'La pendiente m = (y₂-y₁)/(x₂-x₁) = (11-3)/(6-2) = 8/4 = 2',
      points: 15,
      timeLimit: 180,
      hints: ['Usa la fórmula m = (y₂-y₁)/(x₂-x₁)', 'Resta las coordenadas y', 'Divide por la resta de las coordenadas x'],
      createdBy: admin.id,
    },

    // Logaritmos - Avanzado
    {
      title: 'Propiedades de Logaritmos',
      description: 'Aplicar propiedades de logaritmos',
      type: 'multiple_choice' as const,
      topic: 'logaritmos' as const,
      difficulty: 'avanzado' as const,
      question: 'Si log₂(8) = 3, ¿cuál es el valor de log₂(64)?',
      options: ['4', '5', '6', '8'],
      correctAnswer: '6',
      explanation: 'Como 64 = 8 × 8 = 2⁶, entonces log₂(64) = 6. También: log₂(64) = log₂(8²) = 2·log₂(8) = 2·3 = 6',
      points: 25,
      timeLimit: 300,
      hints: ['64 es una potencia de 2', '64 = 2⁶', 'Puedes usar que 64 = 8 × 8'],
      createdBy: admin.id,
    },
    {
      title: 'Ecuación Logarítmica',
      description: 'Resolver una ecuación logarítmica simple',
      type: 'numeric' as const,
      topic: 'logaritmos' as const,
      difficulty: 'intermedio' as const,
      question: 'Resuelve: log₁₀(x) = 2. ¿Cuál es el valor de x?',
      options: null,
      correctAnswer: '100',
      explanation: 'Si log₁₀(x) = 2, entonces x = 10² = 100',
      points: 20,
      timeLimit: 180,
      hints: ['Recuerda que logₐ(x) = b significa a^b = x', '10 elevado a 2 es...'],
      createdBy: admin.id,
    },

    // Matrices - Intermedio
    {
      title: 'Suma de Matrices',
      description: 'Sumar dos matrices 2x2',
      type: 'multiple_choice' as const,
      topic: 'matrices' as const,
      difficulty: 'basico' as const,
      question: 'Si A = [[1,2],[3,4]] y B = [[5,6],[7,8]], ¿cuál es A + B?',
      options: [
        '[[6,8],[10,12]]',
        '[[5,12],[21,32]]',
        '[[6,7],[8,9]]',
        '[[1,2],[3,4]]'
      ],
      correctAnswer: '[[6,8],[10,12]]',
      explanation: 'Para sumar matrices, sumamos elemento por elemento: (1+5, 2+6, 3+7, 4+8) = [[6,8],[10,12]]',
      points: 15,
      timeLimit: 180,
      hints: ['Suma cada elemento correspondiente', '1+5=6, 2+6=8, 3+7=10, 4+8=12'],
      createdBy: admin.id,
    },

    // Vectores - Intermedio
    {
      title: 'Magnitud de Vector',
      description: 'Calcular la magnitud de un vector',
      type: 'numeric' as const,
      topic: 'vectores' as const,
      difficulty: 'intermedio' as const,
      question: '¿Cuál es la magnitud del vector v = (3, 4)?',
      options: null,
      correctAnswer: '5',
      explanation: 'La magnitud se calcula como ||v|| = √(3² + 4²) = √(9 + 16) = √25 = 5',
      points: 15,
      timeLimit: 180,
      hints: ['Usa la fórmula ||v|| = √(x² + y²)', 'Es similar al teorema de Pitágoras'],
      createdBy: admin.id,
    },

    // Aritmética - Básico
    {
      title: 'Operaciones Básicas',
      description: 'Resolver operación con orden de operaciones',
      type: 'numeric' as const,
      topic: 'aritmetica' as const,
      difficulty: 'basico' as const,
      question: 'Calcula: 5 + 3 × 2',
      options: null,
      correctAnswer: '11',
      explanation: 'Siguiendo el orden de operaciones (PEMDAS), primero multiplicamos: 3 × 2 = 6, luego sumamos: 5 + 6 = 11',
      points: 10,
      timeLimit: 90,
      hints: ['Recuerda el orden de operaciones: PEMDAS', 'Primero multiplica, luego suma'],
      createdBy: admin.id,
    },

    // Fracciones - Básico
    {
      title: 'Suma de Fracciones',
      description: 'Sumar fracciones con diferente denominador',
      type: 'multiple_choice' as const,
      topic: 'fracciones' as const,
      difficulty: 'basico' as const,
      question: '¿Cuánto es 1/2 + 1/3?',
      options: ['2/5', '5/6', '3/5', '1/6'],
      correctAnswer: '5/6',
      explanation: 'Para sumar fracciones con diferente denominador, buscamos el MCM(2,3)=6: 1/2 = 3/6 y 1/3 = 2/6, entonces 3/6 + 2/6 = 5/6',
      points: 10,
      timeLimit: 120,
      hints: ['Encuentra el mínimo común múltiplo de 2 y 3', 'Convierte ambas fracciones al mismo denominador'],
      createdBy: admin.id,
    },

    // Geometría - Intermedio
    {
      title: 'Área de Triángulo',
      description: 'Calcular el área de un triángulo',
      type: 'numeric' as const,
      topic: 'geometria' as const,
      difficulty: 'basico' as const,
      question: 'Un triángulo tiene base 8 cm y altura 5 cm. ¿Cuál es su área en cm²?',
      options: null,
      correctAnswer: '20',
      explanation: 'El área de un triángulo es A = (base × altura) / 2 = (8 × 5) / 2 = 40 / 2 = 20 cm²',
      points: 10,
      timeLimit: 120,
      hints: ['Usa la fórmula A = (b × h) / 2', 'Multiplica base por altura', 'Divide el resultado entre 2'],
      createdBy: admin.id,
    },

    // Problemas - Intermedio
    {
      title: 'Problema de Edad',
      description: 'Resolver un problema de edades',
      type: 'numeric' as const,
      topic: 'problemas' as const,
      difficulty: 'intermedio' as const,
      question: 'María tiene el doble de la edad de Juan. Si Juan tiene 12 años, ¿cuántos años tiene María?',
      options: null,
      correctAnswer: '24',
      explanation: 'Si Juan tiene 12 años y María tiene el doble, entonces María tiene 12 × 2 = 24 años',
      points: 15,
      timeLimit: 180,
      hints: ['El doble significa multiplicar por 2', '12 × 2 = ?'],
      createdBy: admin.id,
    },
  ];

  // Crear ejercicios
  for (const exerciseData of exercises) {
    const existing = await Exercise.findOne({ where: { title: exerciseData.title } });
    if (!existing) {
      await Exercise.create(exerciseData);
      console.log(`   ✅ Exercise created: ${exerciseData.title}`);
    } else {
      console.log(`   ℹ️  Exercise already exists: ${exerciseData.title}`);
    }
  }

  console.log(`   📊 Total exercises in database: ${await Exercise.count()}`);
}
