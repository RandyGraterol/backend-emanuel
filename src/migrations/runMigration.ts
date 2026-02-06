/**
 * Migration Runner
 * Executes SQL migrations for the database
 */

import { sequelize } from '../config/database';
import * as fs from 'fs';
import * as path from 'path';

async function runMigration(migrationFile: string) {
  console.log(`\n🔄 Running migration: ${migrationFile}`);
  
  try {
    const migrationPath = path.join(__dirname, migrationFile);
    const sql = fs.readFileSync(migrationPath, 'utf-8');
    
    // Remove comments
    const cleanedSql = sql
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n');
    
    // Split statements more intelligently
    // Handle triggers which have BEGIN...END blocks
    const statements: string[] = [];
    let currentStatement = '';
    let inTrigger = false;
    
    for (const line of cleanedSql.split('\n')) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.toUpperCase().includes('CREATE TRIGGER')) {
        inTrigger = true;
      }
      
      currentStatement += line + '\n';
      
      if (trimmedLine.toUpperCase() === 'END;') {
        inTrigger = false;
        statements.push(currentStatement.trim());
        currentStatement = '';
      } else if (!inTrigger && trimmedLine.endsWith(';')) {
        statements.push(currentStatement.trim());
        currentStatement = '';
      }
    }
    
    // Add any remaining statement
    if (currentStatement.trim()) {
      statements.push(currentStatement.trim());
    }
    
    // Execute each statement separately to handle errors gracefully
    for (const statement of statements) {
      if (!statement) continue;
      
      try {
        await sequelize.query(statement);
      } catch (error: any) {
        // Ignore "duplicate column" and "already exists" errors for idempotency
        if (error.message && (
          error.message.includes('duplicate column') ||
          error.message.includes('already exists')
        )) {
          console.log(`   ⚠️  Already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }
    
    console.log(`✅ Migration completed: ${migrationFile}\n`);
  } catch (error) {
    console.error(`❌ Migration failed: ${migrationFile}`);
    console.error(error);
    throw error;
  }
}

async function runAllMigrations() {
  console.log('🚀 Starting database migrations...\n');
  
  try {
    // Ensure database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established\n');
    
    // Run migrations in order
    await runMigration('001_create_settings_table.sql');
    await runMigration('002_update_exercise_table.sql');
    await runMigration('003_update_exercise_attempt_table.sql');
    await runMigration('004_create_lesson_content_table.sql');
    await runMigration('005_create_achievement_table.sql');
    await runMigration('006_create_student_achievement_table.sql');
    await runMigration('007_update_course_table.sql');
    
    console.log('✅ All migrations completed successfully!\n');
  } catch (error) {
    console.error('❌ Migration process failed');
    console.error(error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Run if executed directly
if (require.main === module) {
  runAllMigrations();
}

export { runMigration, runAllMigrations };
