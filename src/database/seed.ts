/**
 * Seed Database Script
 * Populates the database with sample data for testing
 * Run with: npx ts-node src/database/seed.ts
 */

import { sequelize } from '../config/database';
import { User, Course, Unit, Lesson, Exercise, Enrollment, ExerciseAttempt } from '../models';
import { seedSettings } from '../seeders/settings.seeder';

// ============================================
// USUARIOS
// ============================================
const users = [
  // Un administrador
  { email: 'admin@mathlearn.com', password: 'admin123', name: 'Carlos Administrador', role: 'admin' as const },
  
  // Un profesor
  { email: 'profesor@mathlearn.com', password: 'profesor123', name: 'Juan García López', role: 'profesor' as const },
  
  // Un estudiante
  { email: 'estudiante@mathlearn.com', password: 'estudiante123', name: 'Luis Estudiante', role: 'estudiante' as const },
];

// ============================================
// CURSOS
// ============================================
const coursesData = [
  {
    titulo: 'Aritmética Básica para Principiantes',
    descripcion: 'Aprende las operaciones fundamentales: suma, resta, multiplicación y división. Curso ideal para comenzar tu viaje en las matemáticas.',
    imagen_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800',
    nivel: 'basico' as const,
    tipo_contenido: 'video' as const,
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    titulo: 'Geometría: Figuras y Formas',
    descripcion: 'Explora el mundo de las figuras geométricas, aprende sobre perímetros, áreas y volúmenes de manera práctica y visual.',
    imagen_url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800',
    nivel: 'basico' as const,
    tipo_contenido: 'texto' as const,
  },
  {
    titulo: 'Fracciones sin Misterios',
    descripcion: 'Domina las fracciones: suma, resta, multiplicación, división y simplificación. Con ejemplos de la vida real.',
    imagen_url: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=800',
    nivel: 'basico' as const,
    tipo_contenido: 'video' as const,
    video_url: 'https://www.youtube.com/watch?v=abc123xyz',
  },
  {
    titulo: 'Álgebra Intermedia',
    descripcion: 'Ecuaciones lineales, sistemas de ecuaciones y polinomios. Prepárate para matemáticas más avanzadas.',
    imagen_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800',
    nivel: 'intermedio' as const,
    tipo_contenido: 'texto' as const,
  },
  {
    titulo: 'Trigonometría Aplicada',
    descripcion: 'Funciones trigonométricas, identidades y aplicaciones en problemas reales de física e ingeniería.',
    imagen_url: 'https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?w=800',
    nivel: 'intermedio' as const,
    tipo_contenido: 'video' as const,
    video_url: 'https://www.youtube.com/watch?v=trig123',
  },
  {
    titulo: 'Cálculo Diferencial',
    descripcion: 'Límites, derivadas y sus aplicaciones. El fundamento del cálculo moderno explicado paso a paso.',
    imagen_url: 'https://images.unsplash.com/photo-1453733190371-0a9bedd82893?w=800',
    nivel: 'avanzado' as const,
    tipo_contenido: 'video' as const,
    video_url: 'https://www.youtube.com/watch?v=calc123',
  },
  {
    titulo: 'Geometría Analítica',
    descripcion: 'Coordenadas cartesianas, rectas, circunferencias, parábolas, elipses e hipérbolas.',
    imagen_url: 'https://images.unsplash.com/photo-1580894894513-541e068a3e2b?w=800',
    nivel: 'intermedio' as const,
    tipo_contenido: 'texto' as const,
  },
  {
    titulo: 'Estadística y Probabilidad',
    descripcion: 'Medidas de tendencia central, dispersión, distribuciones de probabilidad y análisis de datos.',
    imagen_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
    nivel: 'intermedio' as const,
    tipo_contenido: 'video' as const,
    video_url: 'https://www.youtube.com/watch?v=stats123',
  },
  {
    titulo: 'Matrices y Determinantes',
    descripcion: 'Operaciones con matrices, determinantes, sistemas de ecuaciones lineales y aplicaciones.',
    imagen_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800',
    nivel: 'avanzado' as const,
    tipo_contenido: 'texto' as const,
  },
  {
    titulo: 'Números y Numeración',
    descripcion: 'Sistema decimal, números naturales, enteros, racionales e irracionales. Base de toda matemática.',
    imagen_url: 'https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?w=800',
    nivel: 'basico' as const,
    tipo_contenido: 'video' as const,
    video_url: 'https://www.youtube.com/watch?v=num123',
  },
];

// ============================================
// EJERCICIOS
// ============================================
const exercisesData = [
  // Aritmética - Básico
  {
    title: 'Suma de números naturales',
    description: 'Practica la suma de números de dos cifras',
    type: 'numeric' as const,
    topic: 'aritmetica',
    difficulty: 'basico',
    question: '¿Cuánto es 45 + 37?',
    options: null,
    correctAnswer: '82',
    explanation: 'Para sumar 45 + 37, sumamos las unidades (5+7=12, llevamos 1) y luego las decenas (4+3+1=8). Resultado: 82',
    points: 5,
    timeLimit: 60,
    hints: ['Suma primero las unidades', 'Recuerda llevar si es necesario'],
  },
  {
    title: 'Resta con préstamo',
    description: 'Practica la resta cuando necesitas pedir prestado',
    type: 'numeric' as const,
    topic: 'aritmetica',
    difficulty: 'basico',
    question: '¿Cuánto es 83 - 47?',
    options: null,
    correctAnswer: '36',
    explanation: 'Para restar 83 - 47, como 3 < 7, pedimos prestado: 13-7=6 y 7-4=3. Resultado: 36',
    points: 5,
    timeLimit: 60,
    hints: ['Pide prestado de las decenas'],
  },
  {
    title: 'Multiplicación básica',
    description: 'Tablas de multiplicar del 1 al 10',
    type: 'multiple_choice' as const,
    topic: 'aritmetica',
    difficulty: 'basico',
    question: '¿Cuánto es 7 × 8?',
    options: ['54', '56', '58', '64'],
    correctAnswer: '56',
    explanation: '7 × 8 = 56. Puedes recordarlo como 7×8=56 (5,6,7,8 en orden)',
    points: 5,
    timeLimit: 30,
    hints: ['Piensa en la tabla del 7'],
  },
  {
    title: 'División exacta',
    description: 'Divisiones sin residuo',
    type: 'numeric' as const,
    topic: 'aritmetica',
    difficulty: 'facil',
    question: '¿Cuánto es 144 ÷ 12?',
    options: null,
    correctAnswer: '12',
    explanation: '144 ÷ 12 = 12. También puedes verificar: 12 × 12 = 144',
    points: 10,
    timeLimit: 60,
    hints: ['12 × 12 = ?'],
  },
  // Fracciones
  {
    title: 'Suma de fracciones homogéneas',
    description: 'Suma fracciones con el mismo denominador',
    type: 'multiple_choice' as const,
    topic: 'fracciones',
    difficulty: 'basico',
    question: '¿Cuánto es 2/5 + 1/5?',
    options: ['2/5', '3/5', '3/10', '1/5'],
    correctAnswer: '3/5',
    explanation: 'Cuando las fracciones tienen el mismo denominador, solo sumamos los numeradores: 2/5 + 1/5 = (2+1)/5 = 3/5',
    points: 5,
    timeLimit: 45,
    hints: ['El denominador se mantiene igual'],
  },
  {
    title: 'Resta de fracciones heterogéneas',
    description: 'Resta fracciones con diferente denominador',
    type: 'multiple_choice' as const,
    topic: 'fracciones',
    difficulty: 'intermedio',
    question: '¿Cuánto es 3/4 - 1/2?',
    options: ['1/4', '2/4', '1/2', '2/2'],
    correctAnswer: '1/4',
    explanation: 'Primero igualamos denominadores: 3/4 - 2/4 = 1/4. Convertimos 1/2 a 2/4 multiplicando por 2/2.',
    points: 10,
    timeLimit: 60,
    hints: ['Busca el mínimo común denominador'],
  },
  {
    title: 'Multiplicación de fracciones',
    description: 'Multiplica fracciones y simplifica',
    type: 'multiple_choice' as const,
    topic: 'fracciones',
    difficulty: 'intermedio',
    question: '¿Cuánto es 2/3 × 3/4?',
    options: ['6/12', '1/2', '5/7', '2/4'],
    correctAnswer: '1/2',
    explanation: '2/3 × 3/4 = 6/12 = 1/2. Multiplicamos numeradores (2×3=6) y denominadores (3×4=12), luego simplificamos.',
    points: 10,
    timeLimit: 60,
    hints: ['Multiplica numerador con numerador'],
  },
  // Geometría
  {
    title: 'Perímetro del rectángulo',
    description: 'Calcula el perímetro de figuras rectangulares',
    type: 'numeric' as const,
    topic: 'geometria',
    difficulty: 'basico',
    question: 'Un rectángulo tiene base 8 cm y altura 5 cm. ¿Cuál es su perímetro en cm?',
    options: null,
    correctAnswer: '26',
    explanation: 'Perímetro = 2 × (base + altura) = 2 × (8 + 5) = 2 × 13 = 26 cm',
    points: 5,
    timeLimit: 60,
    hints: ['P = 2(b + h)'],
  },
  {
    title: 'Área del triángulo',
    description: 'Calcula el área de triángulos',
    type: 'numeric' as const,
    topic: 'geometria',
    difficulty: 'facil',
    question: 'Un triángulo tiene base 10 cm y altura 6 cm. ¿Cuál es su área en cm²?',
    options: null,
    correctAnswer: '30',
    explanation: 'Área = (base × altura) / 2 = (10 × 6) / 2 = 60 / 2 = 30 cm²',
    points: 10,
    timeLimit: 60,
    hints: ['A = (b × h) / 2'],
  },
  {
    title: 'Teorema de Pitágoras',
    description: 'Aplica el teorema de Pitágoras en triángulos rectángulos',
    type: 'numeric' as const,
    topic: 'geometria',
    difficulty: 'intermedio',
    question: 'En un triángulo rectángulo, los catetos miden 3 y 4 cm. ¿Cuánto mide la hipotenusa?',
    options: null,
    correctAnswer: '5',
    explanation: 'Por Pitágoras: h² = 3² + 4² = 9 + 16 = 25, entonces h = √25 = 5 cm',
    points: 15,
    timeLimit: 90,
    hints: ['a² + b² = c²'],
  },
  // Trigonometría
  {
    title: 'Seno de ángulos notables',
    description: 'Valores de seno para ángulos especiales',
    type: 'multiple_choice' as const,
    topic: 'trigonometria',
    difficulty: 'intermedio',
    question: '¿Cuál es el valor de sen(30°)?',
    options: ['1/2', '√2/2', '√3/2', '1'],
    correctAnswer: '1/2',
    explanation: 'El seno de 30° es 1/2. Es uno de los valores notables que debes memorizar.',
    points: 10,
    timeLimit: 45,
    hints: ['Recuerda los ángulos notables: 30°, 45°, 60°'],
  },
  {
    title: 'Coseno de 60°',
    description: 'Valores de coseno para ángulos especiales',
    type: 'multiple_choice' as const,
    topic: 'trigonometria',
    difficulty: 'intermedio',
    question: '¿Cuál es el valor de cos(60°)?',
    options: ['1/2', '√2/2', '√3/2', '0'],
    correctAnswer: '1/2',
    explanation: 'El coseno de 60° es 1/2. Nota que cos(60°) = sen(30°).',
    points: 10,
    timeLimit: 45,
    hints: ['cos(60°) = sen(90° - 60°)'],
  },
  {
    title: 'Identidad pitagórica',
    description: 'Aplica la identidad fundamental de trigonometría',
    type: 'true_false' as const,
    topic: 'trigonometria',
    difficulty: 'intermedio',
    question: '¿Es verdadero que sen²(x) + cos²(x) = 1 para cualquier ángulo x?',
    options: ['Verdadero', 'Falso'],
    correctAnswer: 'Verdadero',
    explanation: 'Esta es la identidad pitagórica fundamental, válida para cualquier ángulo.',
    points: 10,
    timeLimit: 30,
    hints: ['Es una identidad fundamental'],
  },
  // Derivadas
  {
    title: 'Derivada de x²',
    description: 'Calcula derivadas de funciones polinómicas',
    type: 'multiple_choice' as const,
    topic: 'derivadas',
    difficulty: 'avanzado',
    question: '¿Cuál es la derivada de f(x) = x²?',
    options: ['x', '2x', '2x²', 'x²'],
    correctAnswer: '2x',
    explanation: 'Usando la regla de la potencia: d/dx(xⁿ) = n·xⁿ⁻¹, entonces d/dx(x²) = 2x¹ = 2x',
    points: 15,
    timeLimit: 45,
    hints: ['Usa la regla de la potencia'],
  },
  {
    title: 'Derivada de sen(x)',
    description: 'Derivadas de funciones trigonométricas',
    type: 'multiple_choice' as const,
    topic: 'derivadas',
    difficulty: 'avanzado',
    question: '¿Cuál es la derivada de f(x) = sen(x)?',
    options: ['cos(x)', '-cos(x)', 'sen(x)', '-sen(x)'],
    correctAnswer: 'cos(x)',
    explanation: 'La derivada del seno es el coseno: d/dx(sen(x)) = cos(x)',
    points: 15,
    timeLimit: 45,
    hints: ['Recuerda las derivadas trigonométricas básicas'],
  },
  {
    title: 'Regla de la cadena',
    description: 'Aplica la regla de la cadena para derivar funciones compuestas',
    type: 'multiple_choice' as const,
    topic: 'derivadas',
    difficulty: 'dificil',
    question: '¿Cuál es la derivada de f(x) = sen(2x)?',
    options: ['cos(2x)', '2cos(2x)', '-2cos(2x)', '2sen(2x)'],
    correctAnswer: '2cos(2x)',
    explanation: 'Por la regla de la cadena: d/dx(sen(2x)) = cos(2x) · 2 = 2cos(2x)',
    points: 20,
    timeLimit: 60,
    hints: ['Deriva la función externa y multiplica por la derivada interna'],
  },
  // Límites
  {
    title: 'Límite de función lineal',
    description: 'Calcula límites de funciones sencillas',
    type: 'numeric' as const,
    topic: 'limites',
    difficulty: 'intermedio',
    question: '¿Cuál es el límite de f(x) = 2x + 3 cuando x tiende a 5?',
    options: null,
    correctAnswer: '13',
    explanation: 'Para funciones continuas, el límite es simplemente f(5) = 2(5) + 3 = 13',
    points: 10,
    timeLimit: 45,
    hints: ['Sustituye directamente'],
  },
  {
    title: 'Límite indeterminado 0/0',
    description: 'Resuelve límites con indeterminación',
    type: 'numeric' as const,
    topic: 'limites',
    difficulty: 'avanzado',
    question: '¿Cuál es el límite de (x² - 4)/(x - 2) cuando x tiende a 2?',
    options: null,
    correctAnswer: '4',
    explanation: 'Factorizamos: (x² - 4)/(x - 2) = (x+2)(x-2)/(x-2) = x + 2. Cuando x→2, el límite es 4.',
    points: 20,
    timeLimit: 90,
    hints: ['Factoriza el numerador'],
  },
  // Problemas
  {
    title: 'Problema de edades',
    description: 'Resuelve problemas de razonamiento con edades',
    type: 'numeric' as const,
    topic: 'problemas',
    difficulty: 'intermedio',
    question: 'Juan tiene el doble de edad que María. Si la suma de sus edades es 36 años, ¿cuántos años tiene María?',
    options: null,
    correctAnswer: '12',
    explanation: 'Si María tiene x años, Juan tiene 2x. Entonces x + 2x = 36, 3x = 36, x = 12 años.',
    points: 15,
    timeLimit: 120,
    hints: ['Plantea una ecuación'],
  },
  {
    title: 'Problema de porcentajes',
    description: 'Calcula porcentajes en situaciones reales',
    type: 'numeric' as const,
    topic: 'problemas',
    difficulty: 'facil',
    question: 'Un producto cuesta $200 y tiene 15% de descuento. ¿Cuánto pagas?',
    options: null,
    correctAnswer: '170',
    explanation: 'Descuento = 200 × 0.15 = 30. Precio final = 200 - 30 = $170',
    points: 10,
    timeLimit: 60,
    hints: ['Calcula primero el descuento'],
  },
  {
    title: 'Problema de velocidad',
    description: 'Problemas de distancia, velocidad y tiempo',
    type: 'numeric' as const,
    topic: 'problemas',
    difficulty: 'intermedio',
    question: 'Un auto viaja a 80 km/h durante 2.5 horas. ¿Cuántos kilómetros recorre?',
    options: null,
    correctAnswer: '200',
    explanation: 'Distancia = Velocidad × Tiempo = 80 × 2.5 = 200 km',
    points: 10,
    timeLimit: 60,
    hints: ['d = v × t'],
  },
  // Matrices
  {
    title: 'Suma de matrices 2x2',
    description: 'Operaciones básicas con matrices',
    type: 'multiple_choice' as const,
    topic: 'matrices',
    difficulty: 'avanzado',
    question: 'Si A = [[1,2],[3,4]] y B = [[5,6],[7,8]], ¿cuál es el elemento (1,1) de A + B?',
    options: ['6', '8', '10', '12'],
    correctAnswer: '6',
    explanation: 'El elemento (1,1) de A+B es a₁₁ + b₁₁ = 1 + 5 = 6',
    points: 15,
    timeLimit: 60,
    hints: ['Suma elemento a elemento'],
  },
  {
    title: 'Determinante 2x2',
    description: 'Calcula determinantes de matrices 2x2',
    type: 'numeric' as const,
    topic: 'matrices',
    difficulty: 'avanzado',
    question: '¿Cuál es el determinante de la matriz [[3,2],[1,4]]?',
    options: null,
    correctAnswer: '10',
    explanation: 'det = ad - bc = (3)(4) - (2)(1) = 12 - 2 = 10',
    points: 15,
    timeLimit: 60,
    hints: ['det = ad - bc'],
  },
  // Logaritmos
  {
    title: 'Logaritmo base 10',
    description: 'Calcula logaritmos decimales',
    type: 'numeric' as const,
    topic: 'logaritmos',
    difficulty: 'intermedio',
    question: '¿Cuánto es log₁₀(1000)?',
    options: null,
    correctAnswer: '3',
    explanation: 'log₁₀(1000) = 3 porque 10³ = 1000',
    points: 10,
    timeLimit: 45,
    hints: ['¿10 elevado a qué potencia da 1000?'],
  },
  {
    title: 'Propiedad de logaritmos',
    description: 'Aplica propiedades de logaritmos',
    type: 'multiple_choice' as const,
    topic: 'logaritmos',
    difficulty: 'avanzado',
    question: '¿Cuál es el valor de log(a) + log(b)?',
    options: ['log(a + b)', 'log(a × b)', 'log(a - b)', 'log(a / b)'],
    correctAnswer: 'log(a × b)',
    explanation: 'La suma de logaritmos es igual al logaritmo del producto: log(a) + log(b) = log(a × b)',
    points: 15,
    timeLimit: 45,
    hints: ['Recuerda las propiedades de los logaritmos'],
  },
  // Funciones
  {
    title: 'Dominio de función racional',
    description: 'Encuentra el dominio de funciones',
    type: 'multiple_choice' as const,
    topic: 'funciones',
    difficulty: 'intermedio',
    question: '¿Cuál es el dominio de f(x) = 1/(x-3)?',
    options: ['Todos los reales', 'x ≠ 3', 'x > 3', 'x < 3'],
    correctAnswer: 'x ≠ 3',
    explanation: 'El denominador no puede ser cero, entonces x - 3 ≠ 0, es decir, x ≠ 3',
    points: 10,
    timeLimit: 60,
    hints: ['El denominador no puede ser cero'],
  },
  {
    title: 'Función inversa',
    description: 'Encuentra la función inversa',
    type: 'multiple_choice' as const,
    topic: 'funciones',
    difficulty: 'avanzado',
    question: 'Si f(x) = 2x + 4, ¿cuál es f⁻¹(x)?',
    options: ['(x-4)/2', '(x+4)/2', '2x - 4', 'x/2 - 4'],
    correctAnswer: '(x-4)/2',
    explanation: 'Para encontrar la inversa: y = 2x + 4, despejamos x: x = (y-4)/2, entonces f⁻¹(x) = (x-4)/2',
    points: 15,
    timeLimit: 90,
    hints: ['Intercambia x e y, luego despeja y'],
  },
  // Medidas
  {
    title: 'Conversión de unidades',
    description: 'Convierte entre diferentes unidades de medida',
    type: 'numeric' as const,
    topic: 'medidas',
    difficulty: 'basico',
    question: '¿Cuántos centímetros hay en 2.5 metros?',
    options: null,
    correctAnswer: '250',
    explanation: '1 metro = 100 centímetros, entonces 2.5 m = 2.5 × 100 = 250 cm',
    points: 5,
    timeLimit: 30,
    hints: ['1 m = 100 cm'],
  },
  {
    title: 'Conversión de tiempo',
    description: 'Convierte unidades de tiempo',
    type: 'numeric' as const,
    topic: 'medidas',
    difficulty: 'basico',
    question: '¿Cuántos minutos hay en 3 horas y 45 minutos?',
    options: null,
    correctAnswer: '225',
    explanation: '3 horas = 3 × 60 = 180 minutos. Total = 180 + 45 = 225 minutos',
    points: 5,
    timeLimit: 45,
    hints: ['1 hora = 60 minutos'],
  },
  // Numeración
  {
    title: 'Números romanos',
    description: 'Convierte números romanos a arábigos',
    type: 'numeric' as const,
    topic: 'numeracion',
    difficulty: 'basico',
    question: '¿Qué número representa XLVII en números arábigos?',
    options: null,
    correctAnswer: '47',
    explanation: 'XL = 40, VII = 7. Total: 40 + 7 = 47',
    points: 5,
    timeLimit: 45,
    hints: ['X=10, L=50, V=5, I=1'],
  },
  {
    title: 'Sistema binario',
    description: 'Convierte números binarios a decimales',
    type: 'numeric' as const,
    topic: 'numeracion',
    difficulty: 'intermedio',
    question: '¿Cuál es el valor decimal del número binario 1101?',
    options: null,
    correctAnswer: '13',
    explanation: '1101₂ = 1×8 + 1×4 + 0×2 + 1×1 = 8 + 4 + 0 + 1 = 13',
    points: 10,
    timeLimit: 60,
    hints: ['Multiplica cada dígito por su potencia de 2'],
  },
  // Vectores
  {
    title: 'Suma de vectores',
    description: 'Suma vectores en el plano',
    type: 'multiple_choice' as const,
    topic: 'vectores',
    difficulty: 'avanzado',
    question: 'Si u = (3, 4) y v = (1, 2), ¿cuál es u + v?',
    options: ['(4, 6)', '(2, 2)', '(3, 8)', '(4, 8)'],
    correctAnswer: '(4, 6)',
    explanation: 'u + v = (3+1, 4+2) = (4, 6). Se suman componente a componente.',
    points: 15,
    timeLimit: 45,
    hints: ['Suma las componentes correspondientes'],
  },
  {
    title: 'Módulo de un vector',
    description: 'Calcula la magnitud de un vector',
    type: 'numeric' as const,
    topic: 'vectores',
    difficulty: 'avanzado',
    question: '¿Cuál es el módulo del vector v = (3, 4)?',
    options: null,
    correctAnswer: '5',
    explanation: '|v| = √(3² + 4²) = √(9 + 16) = √25 = 5',
    points: 15,
    timeLimit: 60,
    hints: ['|v| = √(x² + y²)'],
  },
];


// ============================================
// FUNCIÓN PRINCIPAL DE SEED
// ============================================
async function seed() {
  console.log('🌱 Iniciando seed de la base de datos...\n');

  try {
    // Sincronizar modelos (crear tablas si no existen)
    await sequelize.sync({ force: true });
    console.log('✅ Tablas sincronizadas\n');

    // ============================================
    // 0. CREAR CONFIGURACIONES POR DEFECTO
    // ============================================
    await seedSettings();

    // ============================================
    // 1. CREAR USUARIOS
    // ============================================
    console.log('👥 Creando usuarios...');
    const createdUsers: User[] = [];
    
    for (const userData of users) {
      // NO hashear aquí - el modelo User tiene un hook beforeCreate que lo hace
      const user = await User.create({
        email: userData.email,
        password: userData.password, // El hook beforeCreate hasheará esto
        name: userData.name,
        role: userData.role,
      });
      createdUsers.push(user);
      console.log(`   ✓ ${userData.name} (${userData.role})`);
    }
    console.log(`   Total: ${createdUsers.length} usuarios\n`);

    // Separar usuarios por rol
    const admins = createdUsers.filter(u => u.role === 'admin');
    const profesores = createdUsers.filter(u => u.role === 'profesor');
    const estudiantes = createdUsers.filter(u => u.role === 'estudiante');

    // ============================================
    // 2. CREAR CURSOS
    // ============================================
    console.log('📚 Creando cursos...');
    const createdCourses: Course[] = [];
    
    for (let i = 0; i < coursesData.length; i++) {
      const courseData = coursesData[i];
      const profesor = profesores[i % profesores.length];
      
      const course = await Course.create({
        ...courseData,
        profesor_id: profesor.id,
      });
      createdCourses.push(course);
      console.log(`   ✓ ${courseData.titulo} (${courseData.nivel})`);
    }
    console.log(`   Total: ${createdCourses.length} cursos\n`);

    // ============================================
    // 3. CREAR UNIDADES Y LECCIONES
    // ============================================
    console.log('📖 Creando unidades y lecciones...');
    let totalUnits = 0;
    let totalLessons = 0;

    for (const course of createdCourses) {
      // Crear 2-3 unidades por curso
      const numUnits = Math.floor(Math.random() * 2) + 2;
      
      for (let u = 1; u <= numUnits; u++) {
        const unit = await Unit.create({
          titulo: `Unidad ${u}: ${getUnitTitle(u)}`,
          orden: u,
          course_id: course.id,
        });
        totalUnits++;

        // Crear 3-5 lecciones por unidad
        const numLessons = Math.floor(Math.random() * 3) + 3;
        
        for (let l = 1; l <= numLessons; l++) {
          const duracion = Math.floor(Math.random() * 20) + 10;
          await Lesson.create({
            titulo: `Lección ${l}: ${getLessonTitle(u, l)}`,
            tipo: l % 2 === 0 ? 'video' : 'teoria',
            contenido: `Contenido detallado de la lección ${l}. Aquí va el material educativo completo con ejemplos y explicaciones.`,
            duracion: `${duracion}`,
            orden: l,
            unit_id: unit.id,
          });
          totalLessons++;
        }
      }
    }
    console.log(`   Total: ${totalUnits} unidades, ${totalLessons} lecciones\n`);

    // ============================================
    // 4. CREAR EJERCICIOS
    // ============================================
    console.log('🧮 Creando ejercicios...');
    const createdExercises: Exercise[] = [];
    
    for (const exerciseData of exercisesData) {
      const creator = profesores[Math.floor(Math.random() * profesores.length)];
      
      const exercise = await Exercise.create({
        title: exerciseData.title,
        description: exerciseData.description,
        type: exerciseData.type,
        topic: exerciseData.topic as any,
        difficulty: exerciseData.difficulty as any,
        question: exerciseData.question,
        options: exerciseData.options,
        correctAnswer: exerciseData.correctAnswer,
        explanation: exerciseData.explanation,
        points: exerciseData.points,
        timeLimit: exerciseData.timeLimit,
        hints: exerciseData.hints,
        createdBy: creator.id,
      });
      createdExercises.push(exercise);
      console.log(`   ✓ ${exerciseData.title} (${exerciseData.topic})`);
    }
    console.log(`   Total: ${createdExercises.length} ejercicios\n`);

    // ============================================
    // 5. CREAR INSCRIPCIONES
    // ============================================
    console.log('📝 Creando inscripciones...');
    let totalEnrollments = 0;

    for (const estudiante of estudiantes) {
      // Cada estudiante se inscribe en 2-4 cursos aleatorios
      const numCourses = Math.floor(Math.random() * 3) + 2;
      const shuffledCourses = [...createdCourses].sort(() => Math.random() - 0.5);
      
      for (let i = 0; i < numCourses && i < shuffledCourses.length; i++) {
        const course = shuffledCourses[i];
        const progreso = Math.floor(Math.random() * 100);
        
        await Enrollment.create({
          user_id: estudiante.id,
          course_id: course.id,
          progreso,
          estado: progreso === 100 ? 'completado' : 'en_progreso',
          enrolled_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        });
        totalEnrollments++;
      }
    }
    console.log(`   Total: ${totalEnrollments} inscripciones\n`);

    // ============================================
    // 6. CREAR INTENTOS DE EJERCICIOS
    // ============================================
    console.log('📊 Creando intentos de ejercicios...');
    let totalAttempts = 0;

    for (const estudiante of estudiantes) {
      // Cada estudiante intenta 5-15 ejercicios
      const numAttempts = Math.floor(Math.random() * 11) + 5;
      const shuffledExercises = [...createdExercises].sort(() => Math.random() - 0.5);
      
      for (let i = 0; i < numAttempts && i < shuffledExercises.length; i++) {
        const exercise = shuffledExercises[i];
        const esCorrect = Math.random() > 0.3; // 70% de probabilidad de acertar
        
        await ExerciseAttempt.create({
          user_id: estudiante.id,
          exercise_id: exercise.id,
          respuesta: esCorrect ? exercise.correctAnswer : 'respuesta incorrecta',
          es_correcto: esCorrect,
          puntos_obtenidos: esCorrect ? exercise.points : 0,
          tiempo_usado: Math.floor(Math.random() * 120) + 30,
          attempted_at: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
        });
        totalAttempts++;
      }
    }
    console.log(`   Total: ${totalAttempts} intentos\n`);

    // ============================================
    // RESUMEN FINAL
    // ============================================
    console.log('═══════════════════════════════════════════');
    console.log('✅ SEED COMPLETADO EXITOSAMENTE');
    console.log('═══════════════════════════════════════════');
    console.log(`   👥 Usuarios:      ${createdUsers.length}`);
    console.log(`      - Admins:      ${admins.length}`);
    console.log(`      - Profesores:  ${profesores.length}`);
    console.log(`      - Estudiantes: ${estudiantes.length}`);
    console.log(`   📚 Cursos:        ${createdCourses.length}`);
    console.log(`   📖 Unidades:      ${totalUnits}`);
    console.log(`   📄 Lecciones:     ${totalLessons}`);
    console.log(`   🧮 Ejercicios:    ${createdExercises.length}`);
    console.log(`   📝 Inscripciones: ${totalEnrollments}`);
    console.log(`   📊 Intentos:      ${totalAttempts}`);
    console.log('═══════════════════════════════════════════\n');

    console.log('🔑 CREDENCIALES DE PRUEBA:');
    console.log('   Admin:      admin@mathlearn.com / admin123');
    console.log('   Profesor:   profesor@mathlearn.com / profesor123');
    console.log('   Estudiante: estudiante@mathlearn.com / estudiante123');
    console.log('═══════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================
function getUnitTitle(unitNum: number): string {
  const titles: Record<number, string[]> = {
    1: ['Introducción y Conceptos Básicos', 'Fundamentos', 'Primeros Pasos'],
    2: ['Desarrollo y Práctica', 'Aplicaciones', 'Profundización'],
    3: ['Temas Avanzados', 'Casos Especiales', 'Integración'],
  };
  const options = titles[unitNum] || titles[1];
  return options[Math.floor(Math.random() * options.length)];
}

function getLessonTitle(unitNum: number, lessonNum: number): string {
  const titles = [
    'Conceptos fundamentales',
    'Ejemplos prácticos',
    'Ejercicios guiados',
    'Problemas de aplicación',
    'Repaso y evaluación',
    'Técnicas avanzadas',
    'Casos de estudio',
    'Práctica intensiva',
  ];
  return titles[(unitNum * lessonNum) % titles.length];
}

// Ejecutar seed
seed()
  .then(() => {
    console.log('🎉 Proceso de seed finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });
