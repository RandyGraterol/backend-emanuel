import { sequelize } from '../config/database';
import { User, Course, Unit, Lesson, Enrollment } from './index';

describe('Model Associations', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await User.destroy({ where: {}, truncate: true, cascade: true });
    await Course.destroy({ where: {}, truncate: true, cascade: true });
  });

  /**
   * **Feature: backend-express-api, Property 6: Cascade deletion integrity**
   * 
   * For any deleted course, all associated units, lessons, and enrollments
   * SHALL be removed from the database
   */
  test('Property 6: deleting a course cascades to units and lessons', async () => {
    // Crear profesor
    const profesor = await User.create({
      email: 'profesor@test.com',
      password: 'password123',
      name: 'Profesor Test',
      role: 'profesor',
    });

    // Crear curso
    const course = await Course.create({
      titulo: 'Curso Test',
      descripcion: 'Descripción test',
      imagen_url: null,
      nivel: 'basico',
      tipo_contenido: 'texto',
      video_url: null,
      profesor_id: profesor.id,
    });

    // Crear unidad
    const unit = await Unit.create({
      titulo: 'Unidad 1',
      orden: 1,
      course_id: course.id,
    });

    // Crear lección
    await Lesson.create({
      titulo: 'Lección 1',
      tipo: 'teoria',
      contenido: 'Contenido de prueba',
      duracion: '15',
      orden: 1,
      unit_id: unit.id,
    });

    // Verificar que existen
    expect(await Course.count()).toBe(1);
    expect(await Unit.count()).toBe(1);
    expect(await Lesson.count()).toBe(1);

    // Eliminar curso
    await course.destroy();

    // Verificar que se eliminaron en cascada
    expect(await Course.count()).toBe(0);
    expect(await Unit.count()).toBe(0);
    expect(await Lesson.count()).toBe(0);
  });

  test('Property 6: deleting a course cascades to enrollments', async () => {
    // Crear profesor y estudiante
    const profesor = await User.create({
      email: 'profesor@test.com',
      password: 'password123',
      name: 'Profesor Test',
      role: 'profesor',
    });

    const estudiante = await User.create({
      email: 'estudiante@test.com',
      password: 'password123',
      name: 'Estudiante Test',
      role: 'estudiante',
    });

    // Crear curso
    const course = await Course.create({
      titulo: 'Curso Test',
      descripcion: 'Descripción test',
      imagen_url: null,
      nivel: 'basico',
      tipo_contenido: 'texto',
      video_url: null,
      profesor_id: profesor.id,
    });

    // Crear enrollment
    await Enrollment.create({
      user_id: estudiante.id,
      course_id: course.id,
      progreso: 0,
      estado: 'en_progreso',
      enrolled_at: new Date(),
    });

    // Verificar que existen
    expect(await Course.count()).toBe(1);
    expect(await Enrollment.count()).toBe(1);

    // Eliminar curso
    await course.destroy();

    // Verificar que se eliminó el enrollment en cascada
    expect(await Course.count()).toBe(0);
    expect(await Enrollment.count()).toBe(0);
  });

  test('Property 6: deleting a unit cascades to lessons', async () => {
    // Crear profesor
    const profesor = await User.create({
      email: 'profesor@test.com',
      password: 'password123',
      name: 'Profesor Test',
      role: 'profesor',
    });

    // Crear curso
    const course = await Course.create({
      titulo: 'Curso Test',
      descripcion: 'Descripción test',
      imagen_url: null,
      nivel: 'basico',
      tipo_contenido: 'texto',
      video_url: null,
      profesor_id: profesor.id,
    });

    // Crear unidad
    const unit = await Unit.create({
      titulo: 'Unidad 1',
      orden: 1,
      course_id: course.id,
    });

    // Crear lecciones
    await Lesson.create({
      titulo: 'Lección 1',
      tipo: 'teoria',
      contenido: 'Contenido 1',
      duracion: '15',
      orden: 1,
      unit_id: unit.id,
    });

    await Lesson.create({
      titulo: 'Lección 2',
      tipo: 'practica',
      contenido: 'Contenido 2',
      duracion: '20',
      orden: 2,
      unit_id: unit.id,
    });

    // Verificar que existen
    expect(await Unit.count()).toBe(1);
    expect(await Lesson.count()).toBe(2);

    // Eliminar unidad
    await unit.destroy();

    // Verificar que se eliminaron las lecciones en cascada
    expect(await Unit.count()).toBe(0);
    expect(await Lesson.count()).toBe(0);
  });
});
