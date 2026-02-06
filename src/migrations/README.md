# Database Migrations

Este directorio contiene las migraciones SQL para la base de datos.

## Estructura

Las migraciones están numeradas secuencialmente:
- `001_create_settings_table.sql` - Crea la tabla de configuraciones
- `002_update_exercise_table.sql` - Actualiza la tabla de ejercicios (difficulty, instructionText, answerType)
- `003_update_exercise_attempt_table.sql` - Actualiza la tabla de intentos de ejercicios (timeSpentSeconds)
- `004_create_lesson_content_table.sql` - Crea la tabla de contenido de lecciones
- `005_create_achievement_table.sql` - Crea la tabla de logros
- `006_create_student_achievement_table.sql` - Crea la tabla de logros de estudiantes
- `007_update_course_table.sql` - Actualiza la tabla de cursos (índices para video content)

## Ejecutar Migraciones

Para ejecutar todas las migraciones:

```bash
npm run migrate
```

## Crear Nueva Migración

1. Crea un nuevo archivo SQL con el siguiente formato:
   - `00X_descripcion_de_la_migracion.sql`
   
2. Escribe el SQL necesario para la migración

3. Agrega la migración al archivo `runMigration.ts` en la función `runAllMigrations()`

## Notas

- Las migraciones se ejecutan en orden numérico
- Cada migración debe ser idempotente (puede ejecutarse múltiples veces sin errores)
- Usa `IF NOT EXISTS` para crear tablas e índices
- Documenta cada migración con comentarios

## Migración 001: Settings Table

Crea la tabla `settings` para almacenar configuraciones de la plataforma:

- **Campos**:
  - `id`: UUID primary key
  - `key`: Clave única de configuración
  - `value`: Valor almacenado como texto
  - `type`: Tipo de dato (string, number, boolean, json)
  - `description`: Descripción de la configuración
  - `category`: Categoría (general, limits, notifications)
  - `created_at`: Fecha de creación
  - `updated_at`: Fecha de última actualización

- **Índices**:
  - Índice único en `key`
  - Índice en `category`

- **Triggers**:
  - Actualización automática de `updated_at`

## Migración 002: Exercise Table Updates

Actualiza la tabla `exercises` para soportar mejoras en el sistema de ejercicios:

- **Nuevos Campos**:
  - `difficulty_new`: Dificultad estandarizada (easy, medium, advanced)
  - `instructionText`: Texto de instrucciones para guiar al estudiante
  - `answerType`: Tipo de respuesta esperada (numeric, alphanumeric, multiple-choice)

- **Índices**:
  - Índice en `difficulty_new` para filtrado eficiente
  - Índice en `answerType` para consultas

## Migración 003: ExerciseAttempt Table Updates

Actualiza la tabla `exercise_attempts` para rastrear tiempo de ejercicios:

- **Nuevos Campos**:
  - `timeSpentSeconds`: Tiempo en segundos que el estudiante pasó en el ejercicio

- **Índices**:
  - Índice en `timeSpentSeconds` para consultas de analytics

## Migración 004: LessonContent Table

Crea la tabla `lesson_content` para contenido de lecciones creado por profesores:

- **Campos**:
  - `id`: UUID primary key
  - `lessonId`: FK a lessons
  - `content`: Contenido de texto/HTML
  - `order_num`: Orden del contenido (debe ser > 0)
  - `createdBy`: FK a users (profesor)
  - `created_at`, `updated_at`: Timestamps

- **Restricciones**:
  - Unique constraint en (lessonId, order_num)
  - Check constraint en order_num > 0

- **Índices**:
  - Índice único en (lessonId, order_num)
  - Índice en lessonId
  - Índice en createdBy

- **Triggers**:
  - Actualización automática de `updated_at`

## Migración 005: Achievement Table

Crea la tabla `achievements` para definiciones de logros:

- **Campos**:
  - `id`: UUID primary key
  - `name`: Nombre del logro
  - `description`: Descripción del logro
  - `criteriaType`: Tipo de criterio (completion_count, accuracy, speed, streak)
  - `criteriaThreshold`: Umbral numérico para obtener el logro
  - `criteriaDifficulty`: Dificultad opcional (easy, medium, advanced)
  - `iconUrl`: URL del icono del logro
  - `created_at`: Timestamp de creación

- **Índices**:
  - Índice en criteriaType
  - Índice en criteriaDifficulty
  - Índice compuesto en (criteriaType, criteriaDifficulty)

## Migración 006: StudentAchievement Table

Crea la tabla `student_achievements` para rastrear logros obtenidos:

- **Campos**:
  - `id`: UUID primary key
  - `studentId`: FK a users
  - `achievementId`: FK a achievements
  - `earnedAt`: Timestamp cuando se obtuvo el logro

- **Restricciones**:
  - Unique constraint en (studentId, achievementId) para prevenir duplicados

- **Índices**:
  - Índice único en (studentId, achievementId)
  - Índice en studentId
  - Índice en achievementId
  - Índice en earnedAt

## Migración 007: Course Table Updates

Actualiza la tabla `courses` para optimizar consultas de contenido de video:

- **Índices**:
  - Índice en `video_url` para filtrar cursos con video
  - Índice en `tipo_contenido` para filtrar por tipo de contenido

- **Nota**: La columna `imagen_url` ya existe y soporta valores NULL, permitiendo almacenar thumbnails auto-obtenidos de YouTube
