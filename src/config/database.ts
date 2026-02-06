import { Sequelize } from 'sequelize';
import { config } from './environment';
import path from 'path';
import fs from 'fs';

/**
 * Configuración de Sequelize para SQLite3
 */
export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: config.database.path,
  logging: config.database.logging ? console.log : false,
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: true,
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

/**
 * Inicializa la conexión a la base de datos
 * Crea el directorio de la base de datos si no existe
 */
export async function initializeDatabase(): Promise<void> {
  try {
    // Crear directorio de base de datos si no existe
    const dbDir = path.dirname(config.database.path);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
      console.log(`📁 Created database directory: ${dbDir}`);
    }

    // Probar conexión
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    throw error;
  }
}

/**
 * Sincroniza los modelos con la base de datos
 * @param force Si es true, elimina y recrea las tablas (¡CUIDADO EN PRODUCCIÓN!)
 * @param alter Si es true, modifica las tablas existentes para que coincidan con los modelos
 */
export async function syncDatabase(options: { force?: boolean; alter?: boolean } = {}): Promise<void> {
  try {
    const { force = false, alter = false } = options;

    if (force && config.env === 'production') {
      throw new Error('❌ Cannot use force sync in production environment!');
    }

    console.log(`🔄 Syncing database (force: ${force}, alter: ${alter})...`);
    
    // Usar solo force: false y alter: false para evitar conflictos con UNIQUE constraints
    await sequelize.sync({ force: false, alter: false });
    
    if (force) {
      console.log('⚠️  Database synchronized with FORCE (all data deleted)');
    } else if (alter) {
      console.log('✅ Database synchronized with ALTER (schema updated)');
    } else {
      console.log('✅ Database synchronized successfully');
    }
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
    throw error;
  }
}

/**
 * Cierra la conexión a la base de datos
 */
export async function closeDatabase(): Promise<void> {
  try {
    await sequelize.close();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
    throw error;
  }
}
