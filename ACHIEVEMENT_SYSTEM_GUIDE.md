# Sistema de Logros - Guía Completa

## 📋 Descripción General

El sistema de logros otorga automáticamente insignias y reconocimientos a los estudiantes cuando completan ejercicios. Los logros se evalúan después de cada intento de ejercicio y se otorgan instantáneamente cuando se cumplen los criterios.

## 🏆 Tipos de Logros

### 1. **Completion Count (Conteo de Completación)**
Logros basados en la cantidad de ejercicios completados correctamente.

**Ejemplos:**
- "Primer Paso" - Completa tu primer ejercicio
- "Aprendiz Dedicado" - Completa 5 ejercicios
- "Maestro de Números" - Completa 50 ejercicios
- "Genio Matemático" - Completa 500 ejercicios

**Por dificultad:**
- Fácil: 5, 10, 25, 50, 100 ejercicios
- Medio: 5, 10, 25, 50, 100 ejercicios
- Avanzado: 5, 10, 25, 50, 100 ejercicios

### 2. **Accuracy (Precisión)**
Logros basados en el porcentaje de respuestas correctas.

**Ejemplos:**
- "Apuntador Preciso" - 80% de precisión
- "Maestro de la Precisión" - 90% de precisión
- "Perfeccionista" - 100% de precisión

**Por dificultad:**
- Fácil: 90%, 100%
- Medio: 85%, 90%, 100%
- Avanzado: 80%, 85%, 90%, 100%

### 3. **Speed (Velocidad)**
Logros basados en completar ejercicios rápidamente.

**Ejemplos:**
- "Rápido como el Rayo" - Menos de 60 segundos
- "Supersónico" - Menos de 30 segundos
- "Velocidad de la Luz" - Menos de 10 segundos

**Por dificultad:**
- Fácil: 30s, 15s, 10s
- Medio: 45s, 30s, 20s
- Avanzado: 60s, 45s, 30s

### 4. **Streak (Racha)**
Logros basados en completar ejercicios en días consecutivos.

**Ejemplos:**
- "Constante" - 3 días consecutivos
- "Dedicado Semanal" - 7 días consecutivos
- "Campeón Mensual" - 30 días consecutivos
- "Inmortal Matemático" - 365 días consecutivos

## 🔄 Cómo Funciona

### Flujo Automático

1. **Estudiante completa un ejercicio**
   - El estudiante envía una respuesta a través del endpoint `/api/v1/exercises/:id/submit`

2. **Sistema registra el intento**
   - Se crea un registro en `exercise_attempts`
   - Se guarda: respuesta, corrección, puntos, tiempo usado

3. **Evaluación automática de logros**
   - El controlador llama a `achievementService.evaluateAchievements()`
   - Se evalúan TODOS los logros disponibles
   - Se comparan los criterios con el historial del estudiante

4. **Otorgamiento de logros**
   - Los logros que cumplen criterios se otorgan automáticamente
   - Se crea un registro en `student_achievements`
   - Se evitan duplicados (índice único)

5. **Respuesta al estudiante**
   - La respuesta incluye los nuevos logros obtenidos
   - El frontend puede mostrar notificaciones

### Código Relevante

```typescript
// En exercise.controller.ts
const newAchievements = await achievementService.evaluateAchievements(userId, {
  exerciseId: id,
  isCorrect: esCorrect,
  timeSpentSeconds: tiempo_usado || 0,
  difficulty: exercise.difficulty_new,
});
```

## 🛠️ Scripts Útiles

### 1. Verificar el Sistema de Logros
```bash
cd backend
npm run achievements:test
```

Este script muestra:
- Total de logros en la base de datos
- Tipos de logros disponibles
- Logros obtenidos por estudiantes
- Intentos de ejercicios por estudiante
- Logros potenciales que deberían haberse otorgado

### 2. Forzar Evaluación de Logros
```bash
cd backend
npm run achievements:force
```

Este script:
- Evalúa logros para TODOS los estudiantes
- Otorga logros que deberían haber sido otorgados
- Útil después de agregar nuevos logros o corregir bugs

### 3. Verificar Logros en la Base de Datos
```bash
cd backend
node check-enrollments.js
```

## 📊 Estructura de Base de Datos

### Tabla: `achievements`
```sql
CREATE TABLE achievements (
  id UUID PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  criteria_type ENUM('completion_count', 'accuracy', 'speed', 'streak'),
  criteria_threshold INTEGER NOT NULL,
  criteria_difficulty ENUM('easy', 'medium', 'advanced') NULL,
  icon_url VARCHAR(500),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Tabla: `student_achievements`
```sql
CREATE TABLE student_achievements (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL,
  achievement_id UUID NOT NULL,
  earned_at TIMESTAMP NOT NULL,
  UNIQUE(student_id, achievement_id)
);
```

## 🔍 Verificación y Debugging

### Verificar si hay logros en la base de datos
```sql
SELECT COUNT(*) FROM achievements;
-- Debería retornar más de 100
```

### Ver logros de un estudiante
```sql
SELECT 
  a.name,
  a.description,
  sa.earned_at
FROM student_achievements sa
JOIN achievements a ON sa.achievement_id = a.id
WHERE sa.student_id = 'STUDENT_ID_HERE'
ORDER BY sa.earned_at DESC;
```

### Ver intentos de un estudiante
```sql
SELECT 
  COUNT(*) as total,
  SUM(CASE WHEN es_correcto = 1 THEN 1 ELSE 0 END) as correct
FROM exercise_attempts
WHERE user_id = 'STUDENT_ID_HERE';
```

## 🐛 Solución de Problemas

### Problema: No se otorgan logros

**Verificar:**
1. ¿Hay logros en la base de datos?
   ```bash
   npm run achievements:test
   ```

2. ¿El estudiante tiene intentos de ejercicios?
   ```sql
   SELECT * FROM exercise_attempts WHERE user_id = 'STUDENT_ID';
   ```

3. ¿El servicio de logros se está llamando?
   - Revisar logs del servidor cuando se envía un ejercicio
   - Buscar: "Error evaluating achievements"

**Solución:**
```bash
# 1. Asegurar que hay logros
npm run seed:old

# 2. Forzar evaluación
npm run achievements:force
```

### Problema: Logros duplicados

El sistema previene duplicados con un índice único. Si hay un error:
```sql
-- Limpiar duplicados manualmente
DELETE FROM student_achievements 
WHERE id NOT IN (
  SELECT MIN(id) 
  FROM student_achievements 
  GROUP BY student_id, achievement_id
);
```

### Problema: Logros no aparecen en el frontend

**Verificar:**
1. Endpoint correcto: `/api/v1/achievements/students/:studentId`
2. Token de autenticación válido
3. Respuesta del backend: `{ success: true, data: [...] }`

## 📈 Agregar Nuevos Logros

1. Editar `backend/src/seeders/achievements.seeder.ts`
2. Agregar nuevo logro al array:
```typescript
{
  name: 'Nuevo Logro',
  description: 'Descripción del logro',
  criteriaType: 'completion_count',
  criteriaThreshold: 10,
  criteriaDifficulty: null,
  iconUrl: '/icons/new-achievement.svg',
}
```
3. Ejecutar seeder:
```bash
npm run seed:old
```
4. Forzar evaluación para estudiantes existentes:
```bash
npm run achievements:force
```

## 🎯 Mejores Prácticas

1. **Logros Progresivos**: Crear logros con umbrales incrementales (1, 5, 10, 25, 50, 100)
2. **Variedad**: Incluir logros de todos los tipos (completion, accuracy, speed, streak)
3. **Dificultad**: Ofrecer logros específicos por dificultad para motivar a todos los niveles
4. **Iconos**: Usar iconos descriptivos y atractivos
5. **Descripciones**: Escribir descripciones claras y motivadoras

## 📝 Notas Importantes

- Los logros se evalúan **después de cada ejercicio completado**
- La evaluación es **automática** y no requiere intervención manual
- Los logros **no se pueden perder** una vez obtenidos
- El sistema **previene duplicados** automáticamente
- Los logros se otorgan **instantáneamente** cuando se cumplen los criterios
- El cálculo de rachas considera **días consecutivos** con al menos un ejercicio correcto

## 🔗 Archivos Relacionados

- `backend/src/services/achievement.service.ts` - Lógica de evaluación
- `backend/src/controllers/achievement.controller.ts` - Endpoints API
- `backend/src/controllers/exercise.controller.ts` - Llamada a evaluación
- `backend/src/seeders/achievements.seeder.ts` - Definición de logros
- `backend/src/models/Achievement.ts` - Modelo de datos
- `backend/src/models/StudentAchievement.ts` - Relación estudiante-logro
