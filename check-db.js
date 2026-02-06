/**
 * Script para verificar el contenido de la base de datos
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'mathlearn.db');

console.log('🔍 Verificando base de datos...\n');
console.log(`📁 Ruta: ${dbPath}\n`);

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error('❌ Error al conectar:', err.message);
    console.log('\n💡 Solución: Ejecuta "npm run db:reset" para crear la base de datos');
    process.exit(1);
  }

  console.log('✅ Conectado a la base de datos\n');

  // Verificar usuarios
  db.all('SELECT id, name, email, role FROM users ORDER BY role', [], (err, users) => {
    if (err) {
      console.error('❌ Error al obtener usuarios:', err.message);
      return;
    }

    console.log('👥 USUARIOS:');
    console.log(`   Total: ${users.length}\n`);
    
    users.forEach((user, index) => {
      const roleEmoji = {
        admin: '👑',
        profesor: '👨‍🏫',
        estudiante: '👨‍🎓'
      };
      console.log(`   ${index + 1}. ${roleEmoji[user.role] || '👤'} ${user.name}`);
      console.log(`      Email: ${user.email}`);
      console.log(`      Rol: ${user.role}`);
      console.log(`      ID: ${user.id}\n`);
    });

    // Verificar cursos
    db.all('SELECT id, titulo, nivel, tipo_contenido, video_url FROM courses ORDER BY nivel', [], (err, courses) => {
      if (err) {
        console.error('❌ Error al obtener cursos:', err.message);
        return;
      }

      console.log('🎓 CURSOS:');
      console.log(`   Total: ${courses.length}\n`);
      
      courses.forEach((course, index) => {
        const nivelEmoji = {
          basico: '🟢',
          intermedio: '🟡',
          avanzado: '🔴'
        };
        console.log(`   ${index + 1}. ${nivelEmoji[course.nivel] || '⚪'} ${course.titulo}`);
        console.log(`      Nivel: ${course.nivel}`);
        console.log(`      Tipo: ${course.tipo_contenido}`);
        console.log(`      Video: ${course.video_url ? '✅ Sí' : '❌ No'}\n`);
      });

      // Verificar ejercicios
      db.get('SELECT COUNT(*) as count FROM exercises', [], (err, result) => {
        if (err) {
          console.error('❌ Error al contar ejercicios:', err.message);
          return;
        }

        console.log('📝 EJERCICIOS:');
        console.log(`   Total: ${result.count}\n`);

        // Verificar unidades
        db.get('SELECT COUNT(*) as count FROM units', [], (err, result) => {
          if (err) {
            console.error('❌ Error al contar unidades:', err.message);
            return;
          }

          console.log('📚 UNIDADES:');
          console.log(`   Total: ${result.count}\n`);

          // Verificar lecciones
          db.get('SELECT COUNT(*) as count FROM lessons', [], (err, result) => {
            if (err) {
              console.error('❌ Error al contar lecciones:', err.message);
              return;
            }

            console.log('📖 LECCIONES:');
            console.log(`   Total: ${result.count}\n`);

            // Verificar inscripciones
            db.get('SELECT COUNT(*) as count FROM enrollments', [], (err, result) => {
              if (err) {
                console.error('❌ Error al contar inscripciones:', err.message);
                return;
              }

              console.log('✍️  INSCRIPCIONES:');
              console.log(`   Total: ${result.count}\n`);

              // Verificar intentos
              db.get('SELECT COUNT(*) as count FROM exercise_attempts', [], (err, result) => {
                if (err) {
                  console.error('❌ Error al contar intentos:', err.message);
                  console.log('✅ Verificación completada\n');
                  
                  // Cerrar conexión
                  db.close((err) => {
                    if (err) {
                      console.error('❌ Error al cerrar:', err.message);
                    }
                  });
                  return;
                }

                console.log('🎯 INTENTOS DE EJERCICIOS:');
                console.log(`   Total: ${result.count}\n`);

                console.log('✅ Verificación completada\n');

                // Cerrar conexión
                db.close((err) => {
                  if (err) {
                    console.error('❌ Error al cerrar:', err.message);
                  }
                });
              });
            });
          });
        });
      });
    });
  });
});
