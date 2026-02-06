const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'mathlearn.db');
const db = new sqlite3.Database(dbPath);

console.log('Checking enrollments in database...\n');

db.all(`
  SELECT 
    e.id,
    e.user_id,
    e.course_id,
    u.name as student_name,
    u.email as student_email,
    c.titulo as course_name,
    e.progreso,
    e.estado,
    e.enrolled_at
  FROM enrollments e
  LEFT JOIN users u ON e.user_id = u.id
  LEFT JOIN courses c ON e.course_id = c.id
  ORDER BY e.enrolled_at DESC
`, [], (err, rows) => {
  if (err) {
    console.error('Error querying enrollments:', err);
    db.close();
    return;
  }

  if (rows.length === 0) {
    console.log('No enrollments found in database.');
  } else {
    console.log(`Found ${rows.length} enrollment(s):\n`);
    rows.forEach((row, index) => {
      console.log(`${index + 1}. Enrollment ID: ${row.id}`);
      console.log(`   Student: ${row.student_name} (${row.student_email})`);
      console.log(`   Course: ${row.course_name}`);
      console.log(`   Progress: ${row.progreso}%`);
      console.log(`   Status: ${row.estado}`);
      console.log(`   Enrolled: ${row.enrolled_at}`);
      console.log('');
    });
  }

  db.close();
});
