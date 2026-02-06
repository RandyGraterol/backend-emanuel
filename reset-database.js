/**
 * Script para resetear completamente la base de datos
 * Elimina el archivo de base de datos y lo recrea desde cero
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DB_PATH = path.join(__dirname, 'database', 'mathlearn.db');

console.log('🗑️  Reseteando base de datos...\n');

// Eliminar archivo de base de datos si existe
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('✅ Base de datos eliminada');
} else {
  console.log('ℹ️  No existe base de datos previa');
}

// Ejecutar seeder con reset
console.log('\n🌱 Creando nueva base de datos con datos de prueba...\n');

try {
  execSync('npm run seed:reset', { stdio: 'inherit' });
  console.log('\n✅ Base de datos recreada exitosamente!');
  console.log('\n📊 Usuarios creados:');
  console.log('   - admin@test.com / password123 (Administrador)');
  console.log('   - profesor@test.com / password123 (Profesor)');
  console.log('   - estudiante@test.com / password123 (Estudiante)');
  console.log('\n🎓 Datos de prueba cargados:');
  console.log('   - 5 cursos con videos de YouTube');
  console.log('   - 10+ ejercicios de matemáticas');
  console.log('   - Unidades y lecciones');
  console.log('   - Intentos de ejemplo');
} catch (error) {
  console.error('\n❌ Error al recrear la base de datos:', error.message);
  process.exit(1);
}
