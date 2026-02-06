import { createApp } from './app';
import { config, validateConfig } from './config/environment';
import { initializeDatabase, syncDatabase } from './config/database';

// Importar modelos para que se registren las asociaciones
import './models';

/**
 * Iniciar el servidor
 */
async function startServer() {
  try {
    console.log('🚀 Starting MathLearn Backend API...\n');

    // 1. Validar configuración
    console.log('📋 Step 1: Validating configuration...');
    validateConfig();

    // 2. Inicializar base de datos
    console.log('\n📋 Step 2: Initializing database...');
    await initializeDatabase();

    // 3. Sincronizar modelos
    console.log('\n📋 Step 3: Synchronizing database models...');
    try {
      await syncDatabase({ alter: config.env === 'development' });
    } catch (error) {
      console.warn('⚠️  Warning: Database sync failed, continuing anyway...');
      console.warn('   Error:', error instanceof Error ? error.message : error);
    }

    // 4. Crear aplicación Express
    console.log('\n📋 Step 4: Creating Express application...');
    const app = createApp();

    // 5. Iniciar servidor
    console.log('\n📋 Step 5: Starting HTTP server...');
    const server = app.listen(config.port, () => {
      console.log('\n✅ Server started successfully!\n');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`🌐 Environment: ${config.env}`);
      console.log(`🚀 Server running on: http://localhost:${config.port}`);
      console.log(`📡 API Base URL: http://localhost:${config.port}/api/v1`);
      console.log(`💚 Health check: http://localhost:${config.port}/api/v1/health`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      console.log('📚 Available endpoints:');
      console.log('   POST   /api/v1/auth/register');
      console.log('   POST   /api/v1/auth/login');
      console.log('   GET    /api/v1/auth/profile');
      console.log('   PUT    /api/v1/auth/profile');
      console.log('\n💡 Press Ctrl+C to stop the server\n');
    });

    // Manejo de señales de terminación
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n\n⚠️  ${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        console.log('✅ HTTP server closed');
        
        try {
          const { closeDatabase } = await import('./config/database');
          await closeDatabase();
          console.log('✅ Database connection closed');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });

      // Forzar cierre después de 10 segundos
      setTimeout(() => {
        console.error('⚠️  Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('\n❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Iniciar servidor
startServer();
