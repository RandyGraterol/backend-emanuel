const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'mathlearn.db');
const db = new sqlite3.Database(dbPath);

console.log('🏆 Testing Achievement System\n');
console.log('='.repeat(60));

// 1. Check if achievements exist
console.log('\n1. Checking achievements in database...');
db.all('SELECT COUNT(*) as count FROM achievements', [], (err, rows) => {
  if (err) {
    console.error('   ❌ Error:', err);
    return;
  }
  const count = rows[0].count;
  console.log(`   ✅ Total achievements: ${count}`);
  
  if (count === 0) {
    console.log('   ⚠️  WARNING: No achievements found! Run: npm run seed');
  }
});

// 2. Check achievement types
console.log('\n2. Checking achievement types...');
db.all(`
  SELECT 
    criteria_type,
    COUNT(*) as count
  FROM achievements
  GROUP BY criteria_type
`, [], (err, rows) => {
  if (err) {
    console.error('   ❌ Error:', err);
    return;
  }
  
  console.log('   Achievement types:');
  rows.forEach(row => {
    console.log(`   - ${row.criteria_type}: ${row.count} achievements`);
  });
});

// 3. Check student achievements
console.log('\n3. Checking student achievements...');
db.all(`
  SELECT 
    u.name as student_name,
    u.email,
    COUNT(sa.id) as achievements_earned
  FROM users u
  LEFT JOIN student_achievements sa ON u.id = sa.student_id
  WHERE u.role = 'estudiante'
  GROUP BY u.id
`, [], (err, rows) => {
  if (err) {
    console.error('   ❌ Error:', err);
    return;
  }
  
  if (rows.length === 0) {
    console.log('   ℹ️  No students found');
  } else {
    rows.forEach(row => {
      console.log(`   - ${row.student_name} (${row.email}): ${row.achievements_earned} achievements`);
    });
  }
});

// 4. Check student exercise attempts
console.log('\n4. Checking student exercise attempts...');
db.all(`
  SELECT 
    u.name as student_name,
    u.email,
    COUNT(ea.id) as total_attempts,
    SUM(CASE WHEN ea.es_correcto = 1 THEN 1 ELSE 0 END) as correct_attempts
  FROM users u
  LEFT JOIN exercise_attempts ea ON u.id = ea.user_id
  WHERE u.role = 'estudiante'
  GROUP BY u.id
`, [], (err, rows) => {
  if (err) {
    console.error('   ❌ Error:', err);
    return;
  }
  
  if (rows.length === 0) {
    console.log('   ℹ️  No students found');
  } else {
    rows.forEach(row => {
      const accuracy = row.total_attempts > 0 
        ? Math.round((row.correct_attempts / row.total_attempts) * 100) 
        : 0;
      console.log(`   - ${row.student_name}: ${row.correct_attempts}/${row.total_attempts} correct (${accuracy}%)`);
    });
  }
});

// 5. Check which achievements students should have earned
console.log('\n5. Checking potential achievements (completion_count)...');
db.all(`
  SELECT 
    u.name as student_name,
    a.name as achievement_name,
    a.criteria_threshold,
    COUNT(ea.id) as student_count,
    CASE 
      WHEN COUNT(ea.id) >= a.criteria_threshold THEN '✅ EARNED'
      ELSE '❌ NOT YET'
    END as status
  FROM users u
  CROSS JOIN achievements a
  LEFT JOIN exercise_attempts ea ON u.id = ea.user_id AND ea.es_correcto = 1
  WHERE u.role = 'estudiante' 
    AND a.criteria_type = 'completion_count'
    AND a.criteria_difficulty IS NULL
    AND a.criteria_threshold <= 10
  GROUP BY u.id, a.id
  ORDER BY u.name, a.criteria_threshold
`, [], (err, rows) => {
  if (err) {
    console.error('   ❌ Error:', err);
    return;
  }
  
  if (rows.length === 0) {
    console.log('   ℹ️  No data to analyze');
  } else {
    let currentStudent = '';
    rows.forEach(row => {
      if (row.student_name !== currentStudent) {
        console.log(`\n   ${row.student_name}:`);
        currentStudent = row.student_name;
      }
      console.log(`   ${row.status} ${row.achievement_name} (${row.student_count}/${row.criteria_threshold})`);
    });
  }
});

// 6. Check earned achievements details
console.log('\n6. Checking earned achievements details...');
db.all(`
  SELECT 
    u.name as student_name,
    a.name as achievement_name,
    a.criteria_type,
    a.criteria_threshold,
    sa.earned_at
  FROM student_achievements sa
  JOIN users u ON sa.student_id = u.id
  JOIN achievements a ON sa.achievement_id = a.id
  ORDER BY sa.earned_at DESC
  LIMIT 20
`, [], (err, rows) => {
  if (err) {
    console.error('   ❌ Error:', err);
    db.close();
    return;
  }
  
  if (rows.length === 0) {
    console.log('   ℹ️  No achievements earned yet');
    console.log('\n   💡 TIP: Students need to complete exercises to earn achievements!');
    console.log('   The system automatically evaluates achievements after each exercise submission.');
  } else {
    console.log('   Recent achievements:');
    rows.forEach(row => {
      const date = new Date(row.earned_at).toLocaleString();
      console.log(`   - ${row.student_name}: "${row.achievement_name}" (${date})`);
    });
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('\n✅ Achievement system test complete!\n');
  
  db.close();
});
