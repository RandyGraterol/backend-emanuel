/**
 * Script to run the settings seeder
 */

import { sequelize } from './src/config/database';
import { seedSettings } from './src/seeders/settings.seeder';

async function main() {
  try {
    console.log('🚀 Starting settings seeder...\n');
    
    // Ensure database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established\n');
    
    // Run seeder
    await seedSettings();
    
    console.log('✅ Settings seeder completed successfully!\n');
  } catch (error) {
    console.error('❌ Seeder failed:');
    console.error(error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

main();
