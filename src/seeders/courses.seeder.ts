import { Course, Unit, Lesson, User, Enrollment, LessonProgress } from '../models';
import { mediaFetcherService } from '../services/media-fetcher.service';

/**
 * Seed de cursos, unidades y lecciones
 */
export async function seedCourses() {
  console.log('📚 Seeding courses, units, and lessons...');

  // Obtener usuarios
  const profesor = await User.findOne({ where: { email: 'profesor@mathlearn.com' } });
  const estudiante = await User.findOne({ where: { email: 'estudiante@mathlearn.com' } });

  if (!profesor) {
    console.log('   ⚠️  Profesor user not found, skipping course seeding');
    return;
  }

  // Crear cursos - Todos con videos de YouTube
  const cursosData = [
    {
      titulo: 'Matemáticas Básicas',
      descripcion: 'Curso introductorio de matemáticas para estudiantes de secundaria. Aprende los fundamentos de aritmética, fracciones y operaciones básicas.',
      nivel: 'basico' as const,
      tipo_contenido: 'video' as const,
      imagen_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800',
      video_url: 'https://www.youtube.com/watch?v=5Kek3GqbsTk',
      profesor_id: profesor.id,
    },
    {
      titulo: 'Álgebra Avanzada',
      descripcion: 'Curso avanzado de álgebra con funciones, ecuaciones y sistemas. Domina las técnicas algebraicas esenciales para matemáticas superiores.',
      nivel: 'intermedio' as const,
      tipo_contenido: 'video' as const,
      imagen_url: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=800',
      video_url: 'https://www.youtube.com/watch?v=NybHckSEQBI',
      profesor_id: profesor.id,
    },
    {
      titulo: 'Geometría y Trigonometría',
      descripcion: 'Estudio de figuras geométricas y funciones trigonométricas. Incluye videos explicativos y ejercicios prácticos.',
      nivel: 'intermedio' as const,
      tipo_contenido: 'video' as const,
      imagen_url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800',
      video_url: 'https://www.youtube.com/watch?v=mhd9FXYdf4s',
      profesor_id: profesor.id,
    },
    {
      titulo: 'Cálculo Diferencial',
      descripcion: 'Introducción al cálculo diferencial: límites, derivadas y aplicaciones. Curso con videos explicativos paso a paso.',
      nivel: 'avanzado' as const,
      tipo_contenido: 'video' as const,
      imagen_url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800',
      video_url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
      profesor_id: profesor.id,
    },
    {
      titulo: 'Estadística y Probabilidad',
      descripcion: 'Aprende los conceptos fundamentales de estadística descriptiva e inferencial, y probabilidad aplicada.',
      nivel: 'intermedio' as const,
      tipo_contenido: 'video' as const,
      imagen_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800',
      video_url: 'https://www.youtube.com/watch?v=xxpc-HPKN28',
      profesor_id: profesor.id,
    },
    {
      titulo: 'Curso Especial de Matemáticas',
      descripcion: 'Curso especial con contenido educativo seleccionado. Incluye lecciones prácticas y ejercicios interactivos.',
      nivel: 'intermedio' as const,
      tipo_contenido: 'video' as const,
      imagen_url: null, // Will be fetched from YouTube
      video_url: 'https://www.youtube.com/watch?v=UMz7a1KygYM&list=RDQhnT4k_I_Yc&index=27',
      profesor_id: profesor.id,
    },
  ];

  const cursos: any[] = [];
  for (const cursoData of cursosData) {
    let curso = await Course.findOne({ where: { titulo: cursoData.titulo } });
    if (!curso) {
      // Fetch thumbnail from YouTube if imagen_url is null and video_url exists
      let imagenUrl = cursoData.imagen_url;
      if (!imagenUrl && cursoData.video_url) {
        console.log(`   🎬 Fetching thumbnail for: ${cursoData.titulo}`);
        const thumbnail = await mediaFetcherService.fetchYouTubeThumbnail(cursoData.video_url);
        if (thumbnail) {
          imagenUrl = thumbnail;
          console.log(`   ✅ Thumbnail fetched successfully: ${thumbnail}`);
        } else {
          console.log(`   ⚠️  Failed to fetch thumbnail, using default`);
          imagenUrl = 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800';
        }
      }

      curso = await Course.create({
        ...cursoData,
        imagen_url: imagenUrl,
      });
      console.log(`   ✅ Course created: ${cursoData.titulo}`);
    } else {
      console.log(`   ℹ️  Course already exists: ${cursoData.titulo}`);
    }
    cursos.push(curso);
  }

  // Crear unidades para cada curso
  const unidadesData = [
    // Matemáticas Básicas
    { courseId: 0, titulo: 'Aritmética Fundamental', orden: 1 },
    { courseId: 0, titulo: 'Fracciones y Decimales', orden: 2 },
    // Álgebra Avanzada
    { courseId: 1, titulo: 'Funciones Lineales', orden: 1 },
    { courseId: 1, titulo: 'Ecuaciones Cuadráticas', orden: 2 },
    // Geometría y Trigonometría
    { courseId: 2, titulo: 'Geometría Plana', orden: 1 },
    { courseId: 2, titulo: 'Funciones Trigonométricas', orden: 2 },
    // Cálculo Diferencial
    { courseId: 3, titulo: 'Límites y Continuidad', orden: 1 },
    { courseId: 3, titulo: 'Derivadas', orden: 2 },
    // Estadística y Probabilidad
    { courseId: 4, titulo: 'Estadística Descriptiva', orden: 1 },
    { courseId: 4, titulo: 'Probabilidad Básica', orden: 2 },
    // Curso Especial de Matemáticas
    { courseId: 5, titulo: 'Fundamentos Matemáticos', orden: 1 },
    { courseId: 5, titulo: 'Aplicaciones Prácticas', orden: 2 },
  ];

  const unidades: any[] = [];
  for (const unidadData of unidadesData) {
    const curso = cursos[unidadData.courseId];
    if (!curso) continue;

    let unidad = await Unit.findOne({
      where: { titulo: unidadData.titulo, course_id: curso.id },
    });

    if (!unidad) {
      unidad = await Unit.create({
        titulo: unidadData.titulo,
        orden: unidadData.orden,
        course_id: curso.id,
      });
      console.log(`   ✅ Unit created: ${unidadData.titulo}`);
    } else {
      console.log(`   ℹ️  Unit already exists: ${unidadData.titulo}`);
    }
    unidades.push(unidad);
  }

  // Crear lecciones para cada unidad
  const leccionesData = [
    // Aritmética Fundamental
    { unitId: 0, titulo: 'Suma y Resta', contenido: 'Operaciones básicas de suma y resta con números enteros y decimales', orden: 1, duracion: '30', tipo: 'teoria' },
    { unitId: 0, titulo: 'Multiplicación y División', contenido: 'Operaciones de multiplicación y división, propiedades y aplicaciones', orden: 2, duracion: '30', tipo: 'teoria' },
    // Fracciones y Decimales
    { unitId: 1, titulo: 'Introducción a Fracciones', contenido: 'Concepto de fracción, numerador y denominador, fracciones equivalentes', orden: 1, duracion: '45', tipo: 'teoria' },
    { unitId: 1, titulo: 'Operaciones con Fracciones', contenido: 'Suma, resta, multiplicación y división de fracciones con ejercicios prácticos', orden: 2, duracion: '45', tipo: 'practica' },
    // Funciones Lineales
    { unitId: 2, titulo: 'Concepto de Función', contenido: 'Definición de función, dominio, rango y notación funcional', orden: 1, duracion: '40', tipo: 'teoria' },
    { unitId: 2, titulo: 'Gráficas de Funciones Lineales', contenido: 'Representación gráfica, pendiente e intercepto de funciones lineales', orden: 2, duracion: '40', tipo: 'practica' },
    // Ecuaciones Cuadráticas
    { unitId: 3, titulo: 'Forma Estándar', contenido: 'Ecuaciones cuadráticas en forma ax² + bx + c = 0 y sus propiedades', orden: 1, duracion: '50', tipo: 'teoria' },
    { unitId: 3, titulo: 'Fórmula General', contenido: 'Resolución de ecuaciones cuadráticas usando la fórmula general', orden: 2, duracion: '50', tipo: 'practica' },
    // Geometría Plana
    { unitId: 4, titulo: 'Triángulos', contenido: 'Clasificación de triángulos, teorema de Pitágoras y áreas', orden: 1, duracion: '35', tipo: 'teoria' },
    { unitId: 4, titulo: 'Círculos', contenido: 'Circunferencia, área, radio, diámetro y propiedades del círculo', orden: 2, duracion: '35', tipo: 'teoria' },
    // Funciones Trigonométricas
    { unitId: 5, titulo: 'Seno y Coseno', contenido: 'Definición de seno y coseno en el círculo unitario', orden: 1, duracion: '45', tipo: 'teoria' },
    { unitId: 5, titulo: 'Identidades Trigonométricas', contenido: 'Identidades fundamentales: pitagórica, suma y diferencia', orden: 2, duracion: '45', tipo: 'practica' },
    // Límites y Continuidad
    { unitId: 6, titulo: 'Concepto de Límite', contenido: 'Introducción a límites, notación y propiedades básicas', orden: 1, duracion: '60', tipo: 'teoria' },
    { unitId: 6, titulo: 'Continuidad de Funciones', contenido: 'Definición de continuidad y tipos de discontinuidades', orden: 2, duracion: '50', tipo: 'teoria' },
    // Derivadas
    { unitId: 7, titulo: 'Definición de Derivada', contenido: 'Concepto de derivada como razón de cambio instantánea', orden: 1, duracion: '55', tipo: 'teoria' },
    { unitId: 7, titulo: 'Reglas de Derivación', contenido: 'Reglas de la potencia, producto, cociente y cadena', orden: 2, duracion: '60', tipo: 'practica' },
    // Estadística Descriptiva
    { unitId: 8, titulo: 'Medidas de Tendencia Central', contenido: 'Media, mediana y moda: cálculo e interpretación', orden: 1, duracion: '40', tipo: 'teoria' },
    { unitId: 8, titulo: 'Medidas de Dispersión', contenido: 'Varianza, desviación estándar y rango', orden: 2, duracion: '45', tipo: 'practica' },
    // Probabilidad Básica
    { unitId: 9, titulo: 'Conceptos Fundamentales', contenido: 'Experimentos aleatorios, espacio muestral y eventos', orden: 1, duracion: '40', tipo: 'teoria' },
    { unitId: 9, titulo: 'Reglas de Probabilidad', contenido: 'Regla de la suma, producto y probabilidad condicional', orden: 2, duracion: '50', tipo: 'practica' },
    // Fundamentos Matemáticos (Curso Especial)
    { unitId: 10, titulo: 'Introducción a Conceptos Clave', contenido: 'Conceptos fundamentales y principios básicos de matemáticas', orden: 1, duracion: '35', tipo: 'teoria' },
    { unitId: 10, titulo: 'Ejercicios Prácticos Básicos', contenido: 'Aplicación práctica de conceptos fundamentales con ejemplos', orden: 2, duracion: '40', tipo: 'practica' },
    // Aplicaciones Prácticas (Curso Especial)
    { unitId: 11, titulo: 'Resolución de Problemas', contenido: 'Técnicas y estrategias para resolver problemas matemáticos', orden: 1, duracion: '45', tipo: 'practica' },
    { unitId: 11, titulo: 'Casos de Estudio', contenido: 'Análisis de casos prácticos y aplicaciones en la vida real', orden: 2, duracion: '50', tipo: 'practica' },
  ];

  for (const leccionData of leccionesData) {
    const unidad = unidades[leccionData.unitId];
    if (!unidad) continue;

    let leccion = await Lesson.findOne({
      where: { titulo: leccionData.titulo, unit_id: unidad.id },
    });

    if (!leccion) {
      leccion = await Lesson.create({
        titulo: leccionData.titulo,
        contenido: leccionData.contenido,
        orden: leccionData.orden,
        duracion: leccionData.duracion,
        tipo: leccionData.tipo,
        unit_id: unidad.id,
      });
      console.log(`   ✅ Lesson created: ${leccionData.titulo}`);
    } else {
      console.log(`   ℹ️  Lesson already exists: ${leccionData.titulo}`);
    }
  }

  // Inscribir al estudiante en los cursos
  if (estudiante) {
    for (const curso of cursos) {
      const existingEnrollment = await Enrollment.findOne({
        where: { user_id: estudiante.id, course_id: curso.id },
      });

      if (!existingEnrollment) {
        await Enrollment.create({
          user_id: estudiante.id,
          course_id: curso.id,
          enrolled_at: new Date(),
          progreso: 0,
          estado: 'en_progreso',
        });
        console.log(`   ✅ Student enrolled in: ${curso.titulo}`);
      }
    }

    // Crear progreso en algunas lecciones
    const primerasLecciones = await Lesson.findAll({ limit: 3 });
    for (const leccion of primerasLecciones) {
      const existingProgress = await LessonProgress.findOne({
        where: { user_id: estudiante.id, lesson_id: leccion.id },
      });

      if (!existingProgress) {
        await LessonProgress.create({
          user_id: estudiante.id,
          lesson_id: leccion.id,
          completado: true,
          completed_at: new Date(),
        });
        console.log(`   ✅ Progress created for lesson: ${leccion.titulo}`);
      }
    }
  }

  console.log(`   📊 Total courses: ${await Course.count()}`);
  console.log(`   📊 Total units: ${await Unit.count()}`);
  console.log(`   📊 Total lessons: ${await Lesson.count()}`);
  console.log(`   📊 Total enrollments: ${await Enrollment.count()}`);
}
