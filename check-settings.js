/**
 * Script para verificar los settings en la base de datos
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'mathlearn.db');
const db = new sqlite3.Database(dbPath);

console.log('🔍 Verificando settings en la base de datos...\n');

db.all('SELECT * FROM settings ORDER BY category, key', [], (err, rows) => {
  if (err) {
    console.error('❌ Error:', err.message);
    return;
  }

  if (rows.length === 0) {
    console.log('⚠️  No se encontraron settings en la base de datos');
    return;
  }

  console.log(`✅ Total de settings: ${rows.length}\n`);

  let currentCategory = '';
  rows.forEach((row) => {
    if (row.category !== currentCategory) {
      currentCategory = row.category;
      console.log(`\n📁 ${currentCategory.toUpperCase()}`);
      console.log('═'.repeat(50));
    }
    console.log(`   ${row.key}`);
    console.log(`   └─ Valor: ${row.value}`);
    console.log(`   └─ Tipo: ${row.type}`);
    console.log(`   └─ Descripción: ${row.description}`);
    console.log('');
  });

  db.close();
});
