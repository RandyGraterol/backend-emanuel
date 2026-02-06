/**
 * Script to verify settings in the database
 */

import { sequelize } from './src/config/database';
import Settings from './src/models/Settings';

async function main() {
  try {
    console.log('🔍 Verifying settings in database...\n');
    
    // Ensure database connection
    await sequelize.authenticate();
    
    // Get all settings
    const settings = await Settings.findAll({
      order: [['category', 'ASC'], ['key', 'ASC']]
    });
    
    console.log(`Found ${settings.length} settings:\n`);
    
    let currentCategory = '';
    for (const setting of settings) {
      if (setting.category !== currentCategory) {
        currentCategory = setting.category;
        console.log(`\n📁 ${currentCategory.toUpperCase()}`);
        console.log('─'.repeat(60));
      }
      
      const parsedValue = setting.getParsedValue();
      console.log(`  ${setting.key}`);
      console.log(`    Value: ${parsedValue} (${setting.type})`);
      console.log(`    Description: ${setting.description}`);
    }
    
    console.log('\n✅ Verification completed!\n');
  } catch (error) {
    console.error('❌ Verification failed:');
    console.error(error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

main();
