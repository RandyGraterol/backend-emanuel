/**
 * Settings Seeder
 * Populates the settings table with default configuration values
 */

import Settings from '../models/Settings';

/**
 * Default settings for the platform
 * These values will be inserted into the database if they don't exist
 */
export const DEFAULT_SETTINGS = [
  // ============================================
  // GENERAL SETTINGS
  // ============================================
  {
    key: 'platform.name',
    value: 'MathLearn',
    type: 'string' as const,
    description: 'Nombre de la plataforma educativa',
    category: 'general' as const,
  },
  {
    key: 'platform.description',
    value: 'Plataforma educativa de matemáticas',
    type: 'string' as const,
    description: 'Descripción breve de la plataforma',
    category: 'general' as const,
  },
  {
    key: 'platform.contact_email',
    value: 'admin@mathlearn.com',
    type: 'string' as const,
    description: 'Correo electrónico de contacto de la plataforma',
    category: 'general' as const,
  },

  // ============================================
  // LIMITS SETTINGS
  // ============================================
  {
    key: 'limits.max_exercise_attempts',
    value: '3',
    type: 'number' as const,
    description: 'Número máximo de intentos permitidos por ejercicio',
    category: 'limits' as const,
  },
  {
    key: 'limits.max_session_time',
    value: '7200',
    type: 'number' as const,
    description: 'Tiempo máximo de sesión en segundos (2 horas por defecto)',
    category: 'limits' as const,
  },
  {
    key: 'limits.max_enrollments_per_student',
    value: '10',
    type: 'number' as const,
    description: 'Número máximo de inscripciones simultáneas por estudiante',
    category: 'limits' as const,
  },

  // ============================================
  // NOTIFICATIONS SETTINGS
  // ============================================
  {
    key: 'notifications.new_registrations',
    value: 'true',
    type: 'boolean' as const,
    description: 'Habilitar notificaciones para nuevos registros de usuarios',
    category: 'notifications' as const,
  },
  {
    key: 'notifications.course_completions',
    value: 'true',
    type: 'boolean' as const,
    description: 'Habilitar notificaciones cuando un estudiante completa un curso',
    category: 'notifications' as const,
  },
  {
    key: 'notifications.exercise_completions',
    value: 'false',
    type: 'boolean' as const,
    description: 'Habilitar notificaciones cuando un estudiante completa un ejercicio',
    category: 'notifications' as const,
  },
];

/**
 * Seeds the settings table with default values
 * Only inserts settings that don't already exist (based on key)
 */
export async function seedSettings(): Promise<void> {
  console.log('⚙️  Seeding settings...');

  let created = 0;
  let skipped = 0;

  for (const settingData of DEFAULT_SETTINGS) {
    // Check if setting already exists
    const existing = await Settings.findOne({ where: { key: settingData.key } });

    if (existing) {
      console.log(`   ⏭️  Skipped: ${settingData.key} (already exists)`);
      skipped++;
    } else {
      await Settings.create(settingData);
      console.log(`   ✓ Created: ${settingData.key} = ${settingData.value}`);
      created++;
    }
  }

  console.log(`   Total: ${created} created, ${skipped} skipped\n`);
}

/**
 * Resets all settings to default values
 * WARNING: This will delete all existing settings and recreate them
 */
export async function resetSettings(): Promise<void> {
  console.log('🔄 Resetting settings to defaults...');

  // Delete all existing settings
  await Settings.destroy({ where: {}, truncate: true });
  console.log('   ✓ Deleted all existing settings');

  // Create default settings
  for (const settingData of DEFAULT_SETTINGS) {
    await Settings.create(settingData);
    console.log(`   ✓ Created: ${settingData.key} = ${settingData.value}`);
  }

  console.log(`   Total: ${DEFAULT_SETTINGS.length} settings created\n`);
}

/**
 * Gets a setting value by key
 * Returns the parsed value according to its type
 */
export async function getSetting(key: string): Promise<any> {
  const setting = await Settings.findOne({ where: { key } });
  if (!setting) {
    throw new Error(`Setting not found: ${key}`);
  }
  return setting.getParsedValue();
}

/**
 * Updates a setting value by key
 * Automatically converts the value to string for storage
 */
export async function updateSetting(key: string, value: any): Promise<Settings> {
  const setting = await Settings.findOne({ where: { key } });
  if (!setting) {
    throw new Error(`Setting not found: ${key}`);
  }
  
  setting.setParsedValue(value);
  await setting.save();
  
  return setting;
}
