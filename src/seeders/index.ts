import { initializeDatabase, syncDatabase, closeDatabase } from '../config/database';
import { User } from '../models';
import { config } from '../config/environment';
import { seedExercises } from './exercises.seeder';
import { seedCourses } from './courses.seeder';
import { seedAttempts } from './attempts.seeder';
import { seedAchievements } from './achievements.seeder';

/**
 * Seed de usuarios por defecto
 */
async function seedUsers() {
  console.log('👤 Seeding users...');

  // Usuarios de ejemplo - UN USUARIO POR ROL
  const users = [
    {
      email: 'admin@mathlearn.com',
      password: 'admin123',
      name: 'Carlos Administrador',
      role: 'admin' as const,
    },
    {
      email: 'profesor@mathlearn.com',
      password: 'profesor123',
      name: 'Juan García López',
      role: 'profesor' as const,
    },
    {
      email: 'estudiante@mathlearn.com',
      password: 'estudiante123',
      name: 'Luis Estudiante',
      role: 'estudiante' as const,
    },
  ];

  for (const userData of users) {
    const existing = await User.findOne({ where: { email: userData.email } });
    if (!existing) {
      await User.create(userData);
      console.log(`   ✅ User created: ${userData.name} (${userData.email})`);
      console.log(`      Password: ${userData.password}`);
    } else {
      console.log(`   ℹ️  User already exists: ${userData.name} (${userData.email})`);
    }
  }

  console.log('\n   📊 Total users: ' + await User.count());
}

/**
 * Ejecutar seeders
 */
async function runSeeders() {
  try {
    console.log('\n🌱 Starting database seeding...\n');

    // Verificar que no estemos en producción
    if (config.env === 'production' && !process.argv.includes('--force')) {
      console.error('❌ Cannot run seeders in production without --force flag');
      process.exit(1);
    }

    // Inicializar base de datos
    await initializeDatabase();

    // Sincronizar modelos
    const shouldReset = process.argv.includes('--reset');
    if (shouldReset) {
      console.log('⚠️  Resetting database (force sync)...\n');
      await syncDatabase({ force: true });
    } else {
      await syncDatabase({ alter: true });
    }

    // Ejecutar seeders en orden
    console.log('\n=== Starting Users Seeding ===');
    await seedUsers();
    console.log('=== Users Seeding Complete ===\n');
    
    console.log('=== Starting Exercises Seeding ===');
    await seedExercises();
    console.log('=== Exercises Seeding Complete ===\n');
    
    console.log('=== Starting Courses Seeding ===');
    await seedCourses();
    console.log('=== Courses Seeding Complete ===\n');
    
    console.log('=== Starting Attempts Seeding ===');
    await seedAttempts();
    console.log('=== Attempts Seeding Complete ===\n');
    
    console.log('=== Starting Achievements Seeding ===');
    await seedAchievements();
    console.log('=== Achievements Seeding Complete ===\n');

    console.log('\n✅ Seeding completed successfully!\n');

    // Cerrar conexión
    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Ejecutar seeders
runSeeders();
